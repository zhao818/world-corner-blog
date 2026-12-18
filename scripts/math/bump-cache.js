#!/usr/bin/env node
'use strict';
/* 缓存戳唯一真源：按文件内容重算全部 ?v=，并写回 index.html、app.js party 列表、
   content-core.js 的逐课程戳表。跑完必须让 stamp-check.js 通过。
   用法：node scripts/math/bump-cache.js */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '../..');
const MATH_DIR = path.join(ROOT, 'static', 'math');
const INDEX_PATH = path.join(MATH_DIR, 'index.html');
const SW_PATH = path.join(MATH_DIR, 'sw.js');
const CORE_PATH = path.join(MATH_DIR, 'js/content-core.js');
const APP_PATH = path.join(MATH_DIR, 'js/app.js');

const digest = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const fileHash = (abs) => digest(fs.readFileSync(abs)).slice(0, 8);

// 1. 课程文件逐个盖章：某一门课改动只影响它自己的 URL，未改的课程继续命中缓存
const courseDir = path.join(MATH_DIR, 'js/content');
const courseFiles = fs.readdirSync(courseDir).filter((f) => f.endsWith('.js')).sort();
const courseStamps = {};
for (const f of courseFiles) courseStamps[f.slice(0, -3)] = fileHash(path.join(courseDir, f));

const combined = crypto.createHash('sha256');
for (const id of Object.keys(courseStamps).sort()) combined.update(courseStamps[id]);
const version = combined.digest('hex').slice(0, 8);

// 1b. 按课程拆分出的关卡索引文件：与课程文件分开盖章，互不拖累
const levelDir = path.join(MATH_DIR, 'js/content-levels');
const levelFiles = fs.existsSync(levelDir) ? fs.readdirSync(levelDir).filter((f) => f.endsWith('.js')).sort() : [];
const levelStamps = {};
for (const f of levelFiles) levelStamps[f.slice(0, -3)] = fileHash(path.join(levelDir, f));

let core = fs.readFileSync(CORE_PATH, 'utf8');
// 同时吃掉首跑的裸 VERSION 行和已注入的三行块，保证重复运行只有一份声明
core = core.replace(
  /var COURSE_STAMPS = \{[^}]*\};\r?\n\s*var VERSION = '[^']*';[^\r\n]*(?:\r?\n\s*var LEVEL_STAMPS = \{[^}]*\};[^\r\n]*)?|var VERSION = '[^']*';[^\r\n]*(?:\r?\n\s*var LEVEL_STAMPS = \{[^}]*\};[^\r\n]*)?/,
  'var COURSE_STAMPS = ' + JSON.stringify(courseStamps) + ';\n'
  + '  var VERSION = \'' + version + '\'; // 全部课程文件的组合指纹，由 bump-cache.js 生成\n'
  + '  var LEVEL_STAMPS = ' + JSON.stringify(levelStamps) + '; // 按课程拆分后的关卡索引戳，由 bump-cache.js 生成'
);
core = core.replace(
  /script\.src = 'js\/content\/' \+ courseId \+ '\.js\?v=' \+ VERSION;/,
  "script.src = 'js/content/' + courseId + '.js?v=' + (COURSE_STAMPS[courseId] || VERSION);"
);
fs.writeFileSync(CORE_PATH, core, 'utf8');

// 2. app.js 里的 party 懒加载列表
const partyRels = [];
let app = fs.readFileSync(APP_PATH, 'utf8');
app = app.replace(/'(js\/party\/[a-z-]+\.js)\?v=([^']+)'/g, (m, rel) => {
  partyRels.push(rel);
  return "'" + rel + '?v=' + fileHash(path.join(MATH_DIR, rel)) + "'";
});
fs.writeFileSync(APP_PATH, app, 'utf8');

// 3. index.html 全部本地 js/css（/js/ 下的资源在 static/js，前导斜杠必须保留）
const html = fs.readFileSync(INDEX_PATH, 'utf8');
const shellAssets = [];
const outsideHashes = [];
const nextHtml = html.replace(/<(?:script|link)\b[^>]*>/gi, (tag) => {
  const attr = /((?:src|href)\s*=\s*")([^"']+)(")/i.exec(tag);
  if (!attr || !/\.(js|css)(\?[^"']*)?$/i.test(attr[2])) return tag;
  const ref = attr[2];
  const absolute = ref.startsWith('/');
  const rel = ref.replace(/^\/+/, '').split('?')[0];
  const abs = absolute ? path.join(ROOT, 'static', rel) : path.join(MATH_DIR, rel);
  if (!fs.existsSync(abs)) return tag;
  const stamp = fileHash(abs);
  if (absolute) outsideHashes.push(rel + '=' + stamp);
  else shellAssets.push(rel);
  return tag.replace(attr[0], attr[1] + (absolute ? '/' : '') + rel + '?v=' + stamp + attr[3]);
});
fs.writeFileSync(INDEX_PATH, nextHtml, 'utf8');

// 4. sw.js 预热列表必须带最终戳：无 query 的 URL 和页面请求不是同一缓存键，以前全部落空
const sw = fs.readFileSync(SW_PATH, 'utf8');
const levelTag = crypto.createHash('sha256');
for (const id of Object.keys(levelStamps).sort()) levelTag.update(levelStamps[id]);
const levelDigest = levelTag.digest('hex').slice(0, 8);
const shellTag = digest(Buffer.from(
  shellAssets.map((rel) => fileHash(path.join(MATH_DIR, rel)))
    .concat(outsideHashes).concat(version).concat(levelDigest).join('|')
)).slice(0, 10);
const precached = shellAssets.map((rel) => "'" + rel + '?v=' + fileHash(path.join(MATH_DIR, rel)) + "'");
let nextSw = sw.replace(
  /const PRECACHE_URLS = \[[\s\S]*?\];/,
  'const PRECACHE_URLS = [\n' + precached.map((u) => '  ' + u + ',').join('\n').replace(/,$/, '') + '\n];'
);
nextSw = nextSw.replace(/const CACHE_NAME = '[^']+';/, "const CACHE_NAME = 'wc-math-shell-" + shellTag + "';");
fs.writeFileSync(SW_PATH, nextSw, 'utf8');

console.log('content-core VERSION=' + version + ' · 课程 ' + courseFiles.length
  + ' 门逐个盖章 · 关卡索引 ' + levelFiles.length + ' 门逐个盖章 · index.html ' + shellAssets.length
  + ' 个资源 · party ' + partyRels.length + ' 个 · CACHE_NAME=wc-math-shell-' + shellTag);
