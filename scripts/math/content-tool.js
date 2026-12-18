#!/usr/bin/env node
'use strict';
/* Math Quest content pipeline (run from anywhere).
   node scripts/math/content-tool.js outline [rawDir]  trim Khan course outlines into scripts/math/khan-outline/
   node scripts/math/content-tool.js build             regenerate content-index.js + js/content-levels/*.js
   node scripts/math/content-tool.js check [id ...]    validate course files: structure, Khan coverage, question harness
   node scripts/math/content-tool.js sample [id ...]   print random questions (type, prompt, answer) for manual review
   Options for check: --runs=<n> (default 30)  --allow-missing (coverage gaps only warn).  Options for sample: --n=<count>
   Executable code is limited to the literal modules below; outlines are read-only data. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const MATH = path.join(ROOT, 'static', 'math');
const CONTENT_DIR = path.join(MATH, 'js', 'content');
const LEVELS_DIR = path.join(MATH, 'js', 'content-levels');
const OUTLINE_DIR = path.join(__dirname, 'khan-outline');
const INDEX_FILE = path.join(MATH, 'js', 'content-index.js');
const SAFE_SLUG = /^[a-z0-9-]{1,80}$/;
// 可汗单元 slug 可能带冒号前缀（如 x7a9f3c1:unit-name），用于目录数据比对
const UNIT_SLUG = /^[a-z0-9:-]{1,90}$/;
const TYPES = ['choice', 'keypad', 'visual_bar', 'number_line', 'step_blocks', 'multi_select', 'match', 'point'];

// Explicit whitelist of course modules. Add one line per new js/content/<id>.js.
const COURSE_FILES = {
  advanced: () => require('../../static/math/js/content/advanced.js'),
  trig: () => require('../../static/math/js/content/trig.js'),
  alg2: () => require('../../static/math/js/content/alg2.js'),
  bgeo: () => require('../../static/math/js/content/bgeo.js'),
  hgeo: () => require('../../static/math/js/content/hgeo.js'),
  prealg: () => require('../../static/math/js/content/prealg.js'),
  algb: () => require('../../static/math/js/content/algb.js'),
  alg1: () => require('../../static/math/js/content/alg1.js'),
  g6: () => require('../../static/math/js/content/g6.js'),
  g7: () => require('../../static/math/js/content/g7.js'),
  g8: () => require('../../static/math/js/content/g8.js'),
  // 下一批（2026-12-05 登记）：还没写出来的课，check 标「not written yet」，build 跳过
  gk: () => require('../../static/math/js/content/gk.js'),
  g1: () => require('../../static/math/js/content/g1.js'),
  g2: () => require('../../static/math/js/content/g2.js'),
  g3: () => require('../../static/math/js/content/g3.js'),
  g4: () => require('../../static/math/js/content/g4.js'),
  g5: () => require('../../static/math/js/content/g5.js'),
  arith: () => require('../../static/math/js/content/arith.js')
};

function insideDir(dir, target) {
  const resolved = path.resolve(dir, target);
  if (resolved !== dir && !resolved.startsWith(dir + path.sep)) throw new Error('path escapes ' + dir + ': ' + target);
  return resolved;
}

function outline(rawDir) {
  fs.mkdirSync(OUTLINE_DIR, { recursive: true });
  const source = path.resolve(rawDir);
  const files = fs.readdirSync(source).filter((f) => SAFE_SLUG.test(f.replace(/\.json$/, '')) && f.endsWith('.json'));
  let written = 0;
  files.forEach((file) => {
    const raw = JSON.parse(fs.readFileSync(insideDir(source, file), 'utf8'));
    if (!raw.slug || !Array.isArray(raw.units) || !SAFE_SLUG.test(raw.slug)) return;
    const exercises = (items) => items.reduce((acc, it) => acc.concat(it.i ? exercises(it.i) : (it.k === 'Exercise' ? [it] : [])), []);
    const out = {
      slug: raw.slug, title: raw.title || '', url: raw.url || '', source: 'zh.khanacademy.org',
      units: raw.units.map((u) => ({
        slug: UNIT_SLUG.test(u.s || '') ? u.s : '', title: u.t || '',
        lessons: (u.l || []).filter((l) => l.i).map((l) => ({
          title: l.t || '',
          exercises: exercises(l.i).map((e) => ({ slug: e.s || '', title: e.t || '' }))
        })).filter((l) => l.exercises.length > 0)
      }))
    };
    out.units.forEach((u) => { u.exercises = u.lessons.reduce((n, l) => n + l.exercises.length, 0); });
    if (!out.units.some((u) => u.exercises > 0)) return;
    fs.writeFileSync(insideDir(OUTLINE_DIR, raw.slug + '.json'), JSON.stringify(out, null, 1) + '\n');
    written += 1;
  });
  console.log('outline: wrote ' + written + ' course outlines to ' + OUTLINE_DIR);
}

let runtime = null;
function loadRuntime() {
  if (runtime) return runtime;
  global.window = global.window || global; // browser-style IIFEs attach to `window`
  require('../../static/math/js/html-utils.js');
  require('../../static/math/js/engine.js');
  require('../../static/math/js/content-core.js');
  runtime = { MathEngine: global.MathEngine, helpers: global.MathQuestHelpers, content: global.MathContent };
  return runtime;
}

function unregisteredFiles() {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  return fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.js') && !COURSE_FILES[f.slice(0, -3)]);
}

function loadCourses() {
  const rt = loadRuntime();
  return Object.keys(COURSE_FILES).sort().map((id) => {
    try {
      COURSE_FILES[id]();
    } catch (err) {
      // 已登记但还没写出来的课程文件（派单中）：单独标记为待交付，不算校验失败
      const pending = err.code === 'MODULE_NOT_FOUND' && err.message.indexOf(id + '.js') !== -1;
      return { id, error: 'load failed: ' + err.message, def: null, rt, pending };
    }
    return { id, def: rt.content.get(id), rt };
  });
}

// 可汗单元的中文名，写进索引用于“对应可汗课程”标注
function khanTitles(def) {
  const titles = Object.create(null);
  if (!def.slug || !SAFE_SLUG.test(def.slug)) return titles;
  const file = insideDir(OUTLINE_DIR, def.slug + '.json');
  if (!fs.existsSync(file)) return titles;
  JSON.parse(fs.readFileSync(file, 'utf8')).units.forEach((u) => { titles[u.slug] = u.title; });
  return titles;
}

function build() {
  // 只收录通过校验的课程。语法完整但没通过校验的半成品（例如写到一半的 alg1）不能进索引，
  // 否则课程选择条上会出现一门残缺的课。收录标准和验收标准用同一段代码：对每门课跑一次 check。
  const loaded = loadCourses().filter((c) => c.def);
  const accepted = [], rejected = [];
  loaded.forEach((c) => {
    const run = require('child_process').spawnSync(process.execPath, [__filename, 'check', c.id, '--runs=30'], { encoding: 'utf8' });
    const text = (run.stdout || '') + (run.stderr || '');
    const ok = run.status === 0 && new RegExp('^✓ ' + c.id + ': .*0 problem\\(s\\), 0 warning\\(s\\)', 'm').test(text);
    if (ok) accepted.push(c.def);
    else {
      const summary = (text.split('\n').find((l) => l.indexOf(c.id + ':') !== -1 && /^[✓✗…]/.test(l)) || '').trim();
      rejected.push(c.id + ' (' + summary + ')');
    }
  });
  const courses = accepted.sort((a, b) => (a.order || 999) - (b.order || 999));
  const entries = courses.map((def) => {
    const khanTitle = khanTitles(def);
    return {
    id: def.id, slug: def.slug || '', title: def.title, khanRef: def.khanRef || '', khanUrl: def.khanUrl || '',
    order: def.order || 0, realm: def.realm || null,
    ...(def.optional ? {optional:true} : {}),
    levelCount: def.units.reduce((n, u) => n + u.levels.length, 0),
    units: def.units.map((u) => ({
      id: u.id, khan: u.khan || '', khanTitle: khanTitle[u.khan] || '', icon: u.icon || '', title: u.title, subtitle: u.subtitle || '',
      theme: u.theme || '', realm: u.realm || null, landmarks: u.landmarks || null, badgeName: u.badgeName || '',
      levelCount: u.levels.length,
      levelTitles: u.levels.map((l) => l.title)
    }))
    };
  });
  // 首屏只留课程/单元骨架；关卡明细按课程拆到 js/content-levels/<id>.js，由地图/复习按需加载
  const body = '/* Generated by scripts/math/content-tool.js build - do not edit by hand. */\n' +
    'window.MathContentIndex = ' + JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), courses: entries }) + ';\n';
  fs.writeFileSync(INDEX_FILE, body);
  fs.mkdirSync(LEVELS_DIR, { recursive: true });
  const acceptedIds = new Set(courses.map((def) => def.id));
  for (const def of courses) {
    const map = {};
    def.units.forEach((u) => {
      map[u.id] = u.levels.map((l, i) => ({
        id: l.id, index: i + 1, title: l.title, icon: l.icon || (l.isBoss ? '🏆' : '📘'), isBoss: !!l.isBoss,
        skills: l.skills.slice(), questionCount: l.questionCount || (l.isBoss ? 6 : 4)
      }));
    });
    const levelBody = '/* Generated by scripts/math/content-tool.js build - do not edit by hand. */\n' +
      '(function (global) {\n' +
      "  'use strict';\n" +
      '  if (global.MathContentLevels) global.MathContentLevels.register(' +
      JSON.stringify(def.id) + ', ' + JSON.stringify(map) + ');\n' +
      "})(typeof window !== 'undefined' ? window : globalThis);\n";
    fs.writeFileSync(path.join(LEVELS_DIR, def.id + '.js'), levelBody);
  }
  for (const f of fs.readdirSync(LEVELS_DIR).filter((f) => f.endsWith('.js'))) {
    if (!acceptedIds.has(f.slice(0, -3))) fs.unlinkSync(path.join(LEVELS_DIR, f));
  }
  const bump = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'bump-cache.js')], { stdio: 'inherit' });
  if (bump.status !== 0) process.exitCode = bump.status || 1;
  console.log('build: ' + entries.length + ' course(s), ' + entries.reduce((n, c) => n + c.levelCount, 0)
    + ' level(s) -> static/math/js/content-index.js + js/content-levels/ (' + courses.length + ' files), stamps refreshed');
  rejected.forEach((r) => console.log('  skipped (did not pass check): ' + r));
  const notLoaded = loadCourses().filter((c) => !c.def);
  notLoaded.forEach((c) => console.log('  skipped (' + (c.pending ? 'not written yet' : 'incomplete file') + '): ' + c.id));
}

function stringsOf(value, out) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => stringsOf(v, out));
  else if (value && typeof value === 'object') Object.keys(value).forEach((k) => stringsOf(value[k], out));
  return out;
}

function rightAnswer(q) {
  if (q.type === 'visual_bar') return q.targetCells;
  return q.type === 'step_blocks' ? q.answerOrder : q.answer;
}

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function checkQuestion(q, E, problems) {
  const where = (q.skillId || '?') + '/' + (q.id || '?') + ': ';
  if (TYPES.indexOf(q.type) === -1) { problems.push(where + 'unsupported type ' + q.type); return; }
  if (!q.promptHtml || !String(q.promptHtml).trim()) problems.push(where + 'empty prompt');
  stringsOf(q, []).forEach((s) => {
    if (/undefined|NaN|Infinity|\[object |&amp;lt;|&amp;gt;/.test(s)) problems.push(where + 'bad token in "' + s.slice(0, 70) + '"');
    // 标签被当成文字显示（如配对题的选项里写 <sup>，被 formatMath 转义成 &lt;sup&gt;）。
    // 只认「转义的尖括号 + 标签名」这种形态，不会误伤合法转义的大于号、小于号（x &gt; 4、x &lt; 4）。
    else if (/&lt;\/?[a-zA-Z]|&gt;[^;]*&lt;\//.test(s)) problems.push(where + 'tag shown as literal text in "' + s.slice(0, 70) + '"');
    else if (/\d\.\d{7,}/.test(s)) problems.push(where + 'unrounded float in "' + s.slice(0, 70) + '"');
  });
  if (!E.checkAnswer(q, rightAnswer(q)).correct) problems.push(where + 'reference answer rejected');
  if (q.type === 'choice' || q.type === 'multi_select') {
    const values = q.options.map((o) => o.value);
    if (new Set(values).size !== values.length) problems.push(where + 'duplicate option values');
    if (q.options.length < 2 || q.options.length > 4) problems.push(where + 'option count ' + q.options.length);
    q.options.forEach((o) => {
      if (!o.labelHtml) problems.push(where + 'blank option label');
      const alone = q.type === 'choice' ? o.value : [o.value];
      const shouldPass = q.type === 'choice' ? o.value === String(q.answer) : (q.answer.length === 1 && o.value === q.answer[0]);
      if (E.checkAnswer(q, alone).correct !== shouldPass) problems.push(where + 'option "' + String(o.labelHtml).slice(0, 30) + '" verdict wrong');
    });
    if (q.type === 'choice' && values.some((v) => v !== String(q.answer) && new RegExp('^' + escapeRegExp(String(q.answer)) + '\\d$').test(v))) {
      problems.push(where + 'padded fallback option (distractors collided)');
    }
    if (q.type === 'multi_select' && q.answer.length >= 2 && E.checkAnswer(q, q.answer.slice(1)).correct) problems.push(where + 'partial selection accepted');
  }
  if (q.type === 'keypad') {
    if (E.checkAnswer(q, 'abc').correct) problems.push(where + 'garbage accepted');
    // A JS decimal approximation to 1/3 is not a valid exact fraction.
    if (typeof q.numericValue === 'number' && E.parseNumeric(q.answer) !== q.numericValue) problems.push(where + 'numericValue differs from reference');
    if (q.answerFormat === 'reduced' && q.answer.includes('/')) {
      const unreduced = q.answer.split('/').map(v => Number(v) * 2).join('/');
      if (!E.checkAnswer(q, unreduced).invalid) problems.push(where + 'unreduced fraction accepted for grading');
    }
    if (q.answerFormat === 'any' && /^-?\d+$/.test(q.answer)) {
      if (E.checkAnswer(q, q.answer + '.00001').correct) problems.push(where + 'near miss accepted');
      if (!E.checkAnswer(q, (Number(q.answer) * 2) + '/2').correct) problems.push(where + 'equivalent fraction rejected');
    }
    let typed = '';
    for (const key of String(q.answer)) typed = E.nextKeypadValue(typed, key === ' ' ? 'MIXED' : key, 15, q);
    if (!E.keypadValueReady(typed, q) || !E.checkAnswer(q, typed).correct) problems.push(where + 'reference cannot be typed: ' + q.answer + ' / ' + q.answerFormat);
  }
  if (q.type === 'number_line' && (q.answer < q.min || q.answer > q.max || q.answer !== Math.round(q.answer))) problems.push(where + 'answer off the number line');
  if (q.type === 'step_blocks') {
    const ids = q.chips.map((c) => c.id);
    if (q.chips.some(c => !String(c.labelHtml || '').trim())) problems.push(where + 'empty step label');
    if (new Set(q.answerOrder).size !== q.answerOrder.length) problems.push(where + 'step requires reusing a chip');
    if (new Set(ids).size !== ids.length || ids.length < q.answerOrder.length || q.answerOrder.some((id) => ids.indexOf(id) === -1)) problems.push(where + 'bad chips/order');
  }
  if (q.type === 'match') {
    if (Object.keys(q.answer).length !== q.left.length) problems.push(where + 'answer map size mismatch');
    if (q.left.length < 2) problems.push(where + 'needs at least 2 pairs');
  }
  if (q.type === 'point') {
    const inside = (p) => p.x >= q.xMin && p.x <= q.xMax && p.y >= q.yMin && p.y <= q.yMax && p.x === Math.round(p.x) && p.y === Math.round(p.y);
    if (!inside(q.answer)) problems.push(where + 'answer outside grid');
    q.marks.forEach((m) => { if (!inside(m)) problems.push(where + 'mark outside grid'); });
    if (q.marks.some((m) => m.x === q.answer.x && m.y === q.answer.y)) problems.push(where + 'answer already marked');
  }
}

function check(ids, opts) {
  const courses = loadCourses();
  let failed = false;
  const seenIds = { unit: new Set(), level: new Set(), skill: new Set() };
    courses.forEach(({ id, def, error, rt, pending }) => {
      if (ids.length && ids.indexOf(id) === -1) return;
      if (!def) {
        console.log((pending ? '… ' : '✗ ') + id + ' ' + (pending ? 'course file not written yet' : error));
        if (!pending) failed = true;
        return;
      }
    const problems = [], warnings = [];
    const E = rt.MathEngine, h = rt.helpers;
    const claim = (set, value, label) => { if (set.has(value)) problems.push('duplicate ' + label + ' id ' + value); set.add(value); };
    (def.units || []).forEach((u) => {
      claim(seenIds.unit, u.id, 'unit');
      if (!u.title) problems.push('unit ' + u.id + ' has no title');
      if (!u.guidebook || !u.guidebook.length) warnings.push('unit ' + u.id + ' has no guidebook');
      // 地图用的主题命名：每单元两套境域名（书山 / 星系）+ 两个地标，课程内不重复
      if (!u.realm || !u.realm.ascend || !u.realm.galaxy) warnings.push('unit ' + u.id + ' has no realm names');
      else if (!/^[\u4e00-\u9fa5]{4}$/.test(u.realm.ascend) || !/^[\u4e00-\u9fa5]{4}$/.test(u.realm.galaxy)) warnings.push('unit ' + u.id + ' realm names should be 4 Chinese characters');
      if (!Array.isArray(u.landmarks) || u.landmarks.length < 2) warnings.push('unit ' + u.id + ' has fewer than 2 landmarks');
      else if (u.landmarks.some((m) => !m.ico || !m.text || m.text.length > 5)) warnings.push('unit ' + u.id + ' landmark text should be 1~5 characters');
      if (!u.levels || !u.levels.length) problems.push('unit ' + u.id + ' has no levels');
      (u.levels || []).forEach((l, i) => {
        claim(seenIds.level, l.id, 'level');
        if (l.id.indexOf(u.id + '_') !== 0) problems.push('level id ' + l.id + ' should start with ' + u.id + '_');
        // 懒加载索引按这个确定性规则推导未加载关卡的 ID/title；id 不符合会让地图与存档对不上
        const expectedId = u.id + (l.isBoss ? '_boss' : '_l' + (i + 1));
        if (l.id !== expectedId) problems.push('level id ' + l.id + ' should be ' + expectedId + ' for the lazy level index');
        if (!l.title || !l.icon) problems.push('level ' + l.id + ' missing title/icon');
        const les = l.lesson || {};
        if (!les.intro || !les.formulaHtml || !les.exampleTitle || !Array.isArray(les.exampleSteps) || !les.exampleSteps.length || !les.tip) problems.push('level ' + l.id + ' has an incomplete lesson card');
        if (!Array.isArray(l.skills) || !l.skills.length) problems.push('level ' + l.id + ' lists no skills');
        (l.skills || []).forEach((s) => { if (!(def.skills || {})[s]) problems.push('level ' + l.id + ' uses unknown skill ' + s); });
        if (!l.isBoss && i === u.levels.length - 1) warnings.push('unit ' + u.id + ' does not end with a boss level');
        stringsOf(les, []).forEach((s) => { if (/undefined|NaN|\[object /.test(s)) problems.push('level ' + l.id + ' lesson has a bad token'); });
      });
    });
    const usedSkills = new Set(def.units.reduce((a, u) => a.concat(u.levels.reduce((b, l) => b.concat(l.skills), [])), []));
    Object.keys(def.skills || {}).forEach((sid) => {
      claim(seenIds.skill, sid, 'skill');
      if (!usedSkills.has(sid)) warnings.push('skill ' + sid + ' is not used by any level');
      if (!def.skills[sid].title) warnings.push('skill ' + sid + ' has no title');
    });
    // Khan coverage: every exercise of the course must be taught by at least one level.
    let outlineData = null;
    if (def.slug) {
      if (!SAFE_SLUG.test(def.slug)) problems.push('invalid course slug "' + def.slug + '"');
      else {
        const file = insideDir(OUTLINE_DIR, def.slug + '.json');
        if (!fs.existsSync(file)) problems.push('missing outline scripts/math/khan-outline/' + def.slug + '.json');
        else outlineData = JSON.parse(fs.readFileSync(file, 'utf8'));
      }
    }
    if (outlineData) {
      const byUnit = Object.create(null);
      outlineData.units.forEach((u) => { byUnit[u.slug] = u; });
      const titleOf = Object.create(null);
      const courseSet = new Set();
      outlineData.units.forEach((u) => u.lessons.forEach((l) => l.exercises.forEach((e) => { courseSet.add(e.slug); titleOf[e.slug] = e.title; })));
      const exercisesOf = (khanUnit) => khanUnit.lessons.reduce((a, l) => a.concat(l.exercises), []);
      const taught = (unit) => new Set(unit.levels.reduce((a, l) => a.concat(l.khan || []), []));
      // 大纲里的每个单元都必须有我们自己的一个单元，slug 一一对应且顺序一致。
      // 只看覆盖率是不够的：可汗有些单元只有视频、没有练习（如六年级「扇形统计图」），漏掉它们覆盖率仍是 N/N。
      const outlineSlugs = outlineData.units.map((u) => u.slug);
      const oursSlugs = def.units.map((u) => u.khan || '');
      outlineSlugs.forEach((slug, i) => {
        if (oursSlugs.indexOf(slug) === -1) problems.push('outline unit ' + (i + 1) + ' (' + outlineData.units[i].title + ', khan "' + slug + '") has no unit of ours');
      });
      oursSlugs.forEach((slug, i) => {
        if (!byUnit[slug]) problems.push('unit ' + def.units[i].id + ' has a khan slug that is not a unit of this course: "' + slug + '"');
        else if (outlineSlugs.indexOf(slug) !== i) problems.push('unit ' + def.units[i].id + ' is out of order: it is outline unit ' + (outlineSlugs.indexOf(slug) + 1) + ' but sits at position ' + (i + 1));
      });
      def.units.forEach((u) => {
        const got = taught(u);
        got.forEach((slug) => { if (!courseSet.has(slug)) problems.push('unit ' + u.id + ' claims unknown Khan exercise "' + slug + '"'); });
        if (!byUnit[u.khan || '']) return; // 上面已经报过
        const want = exercisesOf(byUnit[u.khan]);
        if (!want.length) {
          // 没有练习的可汗单元：仍然要讲，至少一关普通关（讲解卡）+ 一关 BOSS
          if ((u.levels || []).length < 2) problems.push('unit ' + u.id + ' (' + byUnit[u.khan].title + ') has no Khan exercises but needs at least a lesson level and a boss');
          return;
        }
        want.filter((e) => !got.has(e.slug)).forEach((e) => (opts.allowMissing ? warnings : problems).push('unit ' + u.id + ' misses Khan exercise "' + e.slug + '" (' + e.title + ')'));
      });
      const covered = new Set(def.units.reduce((a, u) => a.concat(Array.from(taught(u))), []));
      const missing = Array.from(courseSet).filter((s) => !covered.has(s));
      console.log('  coverage ' + def.id + ': ' + (courseSet.size - missing.length) + '/' + courseSet.size + ' exercises covered' + (missing.length ? ', missing: ' + missing.map((s) => titleOf[s] || s).slice(0, 12).join(' / ') : ''));
    }
    // Question harness
    Object.keys(def.skills || {}).forEach((sid) => {
      const skill = def.skills[sid];
      if (typeof skill.make !== 'function') { problems.push('skill ' + sid + ' has no make()'); return; }
      const signatures = new Set();
      for (let i = 0; i < opts.runs; i += 1) {
        let q;
        // 走页面真实使用的出题入口，而不是直接调用 make(h)，这样注册方式的问题也能暴露出来
        try { q = E.generateSkillQuestion(sid); checkQuestion(q, E, problems); } catch (err) { problems.push('skill ' + sid + ' broke the harness: ' + err.message); break; }
        signatures.add(String(q.promptHtml) + '|' + String(q.visualHtml || '') + '|' + JSON.stringify(rightAnswer(q)));
        if (problems.length > 60) break;
      }
      if (signatures.size < Math.min(8, opts.runs)) warnings.push('skill ' + sid + ' has only ' + signatures.size + ' distinct question(s) in ' + opts.runs + ' runs');
    });
    // 境域名、地标名在课程内不能重名（地图上要靠它们区分单元）
    const names = new Map();
    def.units.forEach((u) => {
      (u.realm ? [u.realm.ascend, u.realm.galaxy] : []).concat((u.landmarks || []).map((m) => m.text)).filter(Boolean).forEach((n) => {
        if (names.has(n)) warnings.push('name "' + n + '" is used by both unit ' + names.get(n) + ' and unit ' + u.id);
        else names.set(n, u.id);
      });
    });
    if (!def.realm || !def.realm.ascend || !def.realm.galaxy) warnings.push('course ' + def.id + ' has no realm names');
    const levelCount = def.units.reduce((n, u) => n + u.levels.length, 0);
    const uniq = (list) => Array.from(new Set(list));
    const shown = uniq(problems).slice(0, 25);
    console.log((shown.length ? '✗ ' : '✓ ') + def.id + ': ' + def.units.length + ' units, ' + levelCount + ' levels, ' + Object.keys(def.skills || {}).length + ' skills, ' + uniq(problems).length + ' problem(s), ' + uniq(warnings).length + ' warning(s)');
    shown.forEach((p) => console.log('   - ' + p));
    if (uniq(problems).length > shown.length) console.log('   … ' + (uniq(problems).length - shown.length) + ' more');
    uniq(warnings).slice(0, 12).forEach((w) => console.log('   ~ ' + w));
    if (problems.length) failed = true;
  });
  const stray = unregisteredFiles();
  if (stray.length) console.log('! not in COURSE_FILES (unchecked): ' + stray.join(', '));
  process.exit(failed ? 1 : 0);
}

// 人工抽审用：随机打印若干道题（题型、题干、正确答案）
function answerText(q) {
  const first = (list) => (list[0] || {}).labelHtml || '';
  if (q.type === 'choice') return first(q.options.filter((o) => o.value === String(q.answer))) || String(q.answer);
  if (q.type === 'multi_select') return q.answer.join(' + ');
  if (q.type === 'match') return q.left.map((l) => l.labelHtml + '→' + first(q.right.filter((r) => r.id === q.answer[l.id]))).join('  ');
  if (q.type === 'step_blocks') return q.answerOrder.map((x) => first(q.chips.filter((c) => c.id === x))).join(' → ');
  return JSON.stringify(q.answer === undefined ? q.targetCells : q.answer);
}

// 人工抽审用：把题目的 HTML 转成可读文本。
// 先把分数、上标、下标转成 1/30、x^20、x_1 这样的写法，再删其余标签——
// 直接删标签会把 1/30 粘成「130」、x²⁰ 粘成「x20」，抽查时像是在报错。
function readable(html) {
  return String(html)
    .replace(/<span class="m-frac"><span class="m-num">([\s\S]*?)<\/span><span class="m-den">([\s\S]*?)<\/span><\/span>/g, '($1/$2)')
    .replace(/<span class="m-var">([\s\S]*?)<\/span>/g, '$1')
    .replace(/<sup>([\s\S]*?)<\/sup>/g, '^($1)')
    .replace(/<sub>([\s\S]*?)<\/sub>/g, '_($1)')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '[图]')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function sample(ids, opts) {
  const plain = readable;
  loadCourses().forEach(({ id, def, rt }) => {
    if (!def || (ids.length && ids.indexOf(id) === -1)) return;
    const E = rt.MathEngine;
    const list = Object.keys(def.skills || {});
    console.log('# ' + def.id + ' ' + def.title);
    for (let i = 0; i < opts.n; i += 1) {
      const sid = list[Math.floor(Math.random() * list.length)];
      let q;
      try { q = E.generateSkillQuestion(sid); } catch (err) { console.log((i + 1) + '. ' + sid + ' threw: ' + err.message); continue; }
      console.log((i + 1) + '. [' + q.type + '] ' + plain(q.promptHtml).slice(0, 116) + ' ⇒ ' + plain(answerText(q)).slice(0, 96));
    }
  });
}

const [cmd, ...rest] = process.argv.slice(2);
const opts = { runs: 30, allowMissing: false, n: 18 };
rest.filter((a) => a.startsWith('--')).forEach((a) => {
  if (a === '--allow-missing') opts.allowMissing = true;
  const m = a.match(/^--runs=(\d+)$/);
  if (m) opts.runs = Number(m[1]);
  const m2 = a.match(/^--n=(\d+)$/);
  if (m2) opts.n = Number(m2[1]);
});
if (cmd === 'outline') outline(rest.find((a) => !a.startsWith('--')) || 'H:/khan-catalog/raw');
else if (cmd === 'build') build();
else if (cmd === 'check') check(rest.filter((a) => !a.startsWith('--')), opts);
else if (cmd === 'sample') sample(rest.filter((a) => !a.startsWith('--')), opts);
else console.log('usage: content-tool.js outline [rawDir] | build | check [id ...] [--runs=n] [--allow-missing] | sample [id ...] [--n=18]');
