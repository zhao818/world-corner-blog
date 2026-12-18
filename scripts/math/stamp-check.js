#!/usr/bin/env node
'use strict';
/* 缓存戳一致性校验：改过的文件若没换 ?v=，客户端会永久停留在旧版本。
   校验 index.html、app.js 的 party 懒加载列表、以及 content-core.js 的 VERSION。
   用法：node scripts/math/stamp-check.js  （不一致时 exit 1，供 CI 拦截） */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '../..');
const MATH_DIR = path.join(ROOT, 'static', 'math');
const hash = (rel) => crypto.createHash('sha256')
  .update(fs.readFileSync(path.join(MATH_DIR, rel))).digest('hex').slice(0, 8);

const problems = [];

function checkTag(rel, stamp, where) {
  const full = path.join(MATH_DIR, rel);
  if (!fs.existsSync(full)) {
    problems.push(`${where}: 引用了不存在的 ${rel}`);
    return;
  }
  if (!/^[0-9a-f]{8}$/.test(stamp || '')) {
    problems.push(`${where}: ${rel} 的戳 "${stamp}" 不是内容哈希（手填 token 无法证明内容已刷新）`);
    return;
  }
  const want = hash(rel);
  if (stamp !== want) problems.push(`${where}: ${rel} 戳为 ${stamp}，内容实际是 ${want}`);
}

// 1. index.html 的本地脚本与样式（/js/... 在 static/js 下，其余在 static/math 下）
const html = fs.readFileSync(path.join(MATH_DIR, 'index.html'), 'utf8');
for (const m of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
  const tag = m[0];
  const src = /(?:src|href)\s*=\s*["']([^"']+)["']/i.exec(tag);
  if (!src || !/\.(js|css)(\?|$)/i.test(src[1])) continue;
  const absolute = src[1].startsWith('/');
  const url = new URL(src[1], 'https://math.local/');
  if (url.origin !== 'https://math.local') continue;
  const rel = decodeURIComponent(url.pathname).replace(/^\//, '');
  if (absolute) {
    const full = path.join(ROOT, 'static', rel);
    const stamp = url.searchParams.get('v');
    if (!fs.existsSync(full)) {
      problems.push(`index.html: 引用了不存在的 /${rel}`);
    } else if (!/^[0-9a-f]{8}$/.test(stamp || '')) {
      problems.push(`index.html: /${rel} 的戳 "${stamp}" 不是内容哈希`);
    } else {
      const want = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex').slice(0, 8);
      if (stamp !== want) problems.push(`index.html: /${rel} 戳为 ${stamp}，内容实际是 ${want}`);
    }
    continue;
  }
  checkTag(rel, url.searchParams.get('v'), 'index.html');
}

// 2. app.js 里的 party 懒加载列表
const app = fs.readFileSync(path.join(MATH_DIR, 'js/app.js'), 'utf8');
for (const m of app.matchAll(/'(js\/party\/[a-z-]+\.js)\?v=([^']+)'/g)) {
  checkTag(m[1], m[2], 'app.js party 列表');
}

// 3. content-core.js 的 VERSION 必须是全部课程文件的内容哈希
const core = fs.readFileSync(path.join(MATH_DIR, 'js/content-core.js'), 'utf8');
const version = /var VERSION = '([^']+)'/.exec(core);
if (!version) {
  problems.push('content-core.js: 找不到 VERSION 常量');
} else {
  const dir = path.join(MATH_DIR, 'js/content');
  const courses = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort();
  const digest = crypto.createHash('sha256');
  for (const f of courses) digest.update(hash('js/content/' + f));
  const want = digest.digest('hex').slice(0, 8);
  if (version[1] !== want) {
    problems.push(`content-core.js: VERSION 为 "${version[1]}"，课程文件实际指纹是 "${want}"`
      + ` — 跑 node scripts/math/bump-cache.js 重算（${courses.length} 个课程文件）`);
  }
}

// 4. content-core.js 的 LEVEL_STAMPS 必须与 js/content-levels/*.js 一一对应且为内容哈希
const levelStampsMatch = /var LEVEL_STAMPS = (\{[^}]*\});/.exec(core);
if (!levelStampsMatch) {
  problems.push('content-core.js: 找不到 LEVEL_STAMPS 常量 — 跑 node scripts/math/bump-cache.js 生成');
} else {
  let stamps = null;
  try {
    stamps = JSON.parse(levelStampsMatch[1]);
  } catch (_) {
    problems.push('content-core.js: LEVEL_STAMPS 不是合法 JSON');
  }
  if (stamps) {
    const levelDir = path.join(MATH_DIR, 'js/content-levels');
    const files = fs.existsSync(levelDir) ? fs.readdirSync(levelDir).filter((f) => f.endsWith('.js')).sort() : [];
    const ids = new Set(files.map((f) => f.slice(0, -3)));
    for (const id of Object.keys(stamps).sort()) {
      const stamp = stamps[id];
      const rel = 'js/content-levels/' + id + '.js';
      if (!ids.has(id)) {
        problems.push(`content-core.js: LEVEL_STAMPS 指向不存在的 ${rel}`);
        continue;
      }
      if (!/^[0-9a-f]{8}$/.test(stamp || '')) {
        problems.push(`content-core.js: LEVEL_STAMPS["${id}"] 的戳 "${stamp}" 不是内容哈希`);
        continue;
      }
      const want = hash(rel);
      if (stamp !== want) {
        problems.push(`content-core.js: LEVEL_STAMPS["${id}"] 为 ${stamp}，${rel} 实际是 ${want}`);
      }
    }
    for (const f of files) {
      const id = f.slice(0, -3);
      if (!Object.prototype.hasOwnProperty.call(stamps, id)) {
        problems.push(`content-core.js: LEVEL_STAMPS 缺少 js/content-levels/${f}`);
      }
    }
  }
}

if (problems.length) {
  console.error('缓存戳不一致，共 ' + problems.length + ' 处：');
  for (const p of problems) console.error('  ✗ ' + p);
  console.error('\n手填的共享 token（如 adv-review-1212c）无法证明内容已刷新，一律改为内容哈希。');
  process.exit(1);
}
console.log('✓ 缓存戳与内容一致');
