#!/usr/bin/env node
'use strict';
/* 自动计算 static/math/ 核心资源 SHA-256 并同步更新 index.html ?v= 与 sw.js CACHE_NAME */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '../..');
const MATH_DIR = path.join(ROOT, 'static', 'math');
const INDEX_PATH = path.join(MATH_DIR, 'index.html');
const SW_PATH = path.join(MATH_DIR, 'sw.js');

function shortHash(relPath) {
  const full = path.join(MATH_DIR, relPath);
  const buf = fs.readFileSync(full);
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
}

const tracked = [
  'styles.css',
  'party.css',
  'js/storage.js',
  'js/content-core.js',
  'js/content-index.js',
  'js/map3d.js',
  'js/map2d.js',
  'js/scratchpad.js',
  'js/placement.js',
  'js/sandbox-anim.js',
  'js/tutor.js',
  'js/app.js'
];

let html = fs.readFileSync(INDEX_PATH, 'utf8');
const combined = crypto.createHash('sha256');
for (const rel of tracked) {
  const h = shortHash(rel);
  combined.update(h);
  const escaped = rel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(${escaped})(?:\\?v=[^"']+)?`, 'g');
  html = html.replace(re, `$1?v=${h}`);
}
fs.writeFileSync(INDEX_PATH, html, 'utf8');

const swTag = combined.digest('hex').slice(0, 10);
let sw = fs.readFileSync(SW_PATH, 'utf8');
sw = sw.replace(/const CACHE_NAME = '[^']+';/, `const CACHE_NAME = 'wc-math-shell-${swTag}';`);
fs.writeFileSync(SW_PATH, sw, 'utf8');

console.log(`Updated cache hashes in index.html and sw.js (CACHE_NAME=wc-math-shell-${swTag})`);
