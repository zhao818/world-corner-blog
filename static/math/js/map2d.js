/* Math Quest: dependency-free illustrated 2D map. */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var REALMS = {
    ascend: ['苦海扁舟', '寒渊冰阶', '泰山之巅', '凌霄仙桥', '凌霄仙宫'],
    galaxy: ['启明星港', '零度星渊', '银河枢机', '几何星团', '函数星云']
  };
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function getBossTitle(level, unitIndex, skin, legacy) {
    if (!level.isBoss) return level.title || '数学关卡';
    var names = skin === 'galaxy'
      ? ['比率星门', '负数双星', '代数核心', '勾股星环', '函数枢纽']
      : ['比与百分数', '负数试炼', '代数试炼', '几何勾股', '代数 I'];
    return '🏆 ' + ((legacy && names[unitIndex]) || (level.title || '终极试炼').replace(/^单元\s*BOSS[：:]?\s*/, ''));
  }

  function artSvg(skin, unitIndex, height) {
    var galaxy = skin === 'galaxy';
    var id = 'm2d-' + skin + '-' + unitIndex;
    var defs = '<defs>' +
      '<linearGradient id="' + id + '-sky" x2="0" y2="1"><stop stop-color="' + (galaxy ? '#08142e' : '#12395a') + '"/><stop offset=".52" stop-color="' + (galaxy ? '#30205d' : '#438b9a') + '"/><stop offset="1" stop-color="' + (galaxy ? '#17223f' : '#f0b978') + '"/></linearGradient>' +
      '<radialGradient id="' + id + '-glow"><stop stop-color="' + (galaxy ? '#d9a9ff' : '#fff0b7') + '" stop-opacity=".8"/><stop offset="1" stop-color="' + (galaxy ? '#9a74ff' : '#ffd896') + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + '-sea" x2="0" y2="1"><stop stop-color="#1c999a"/><stop offset="1" stop-color="#0b3d68"/></linearGradient>' +
      '</defs>';
    var out = '<svg class="m2d-art" viewBox="0 0 390 ' + height + '" preserveAspectRatio="none" aria-hidden="true">' + defs +
      '<rect width="390" height="' + height + '" fill="url(#' + id + '-sky)"/>';
    for (var i = 0; i < 34; i++) {
      var sx = (i * 83 + unitIndex * 47) % 390;
      var sy = 36 + ((i * 131 + 53) % Math.max(80, height - 40));
      var sr = i % 7 === 0 ? 2.2 : (i % 3 === 0 ? 1.5 : 0.8);
      out += '<circle cx="' + sx + '" cy="' + sy + '" r="' + sr + '" fill="' + (galaxy ? '#d9edff' : '#fff5d6') + '" opacity="' + (0.18 + (i % 5) * 0.1).toFixed(2) + '"/>';
    }
    if (!galaxy && unitIndex === 0) {
      out += '<path d="M0 92 Q70 40 142 104 T290 92 T430 105 V' + height + ' H0Z" fill="url(#' + id + '-sea)" opacity=".96"/>';
      for (var row = 0; row < Math.ceil(height / 68); row++) {
        var y = 112 + row * 68;
        for (var col = 0; col < 5; col++) {
          var x = col * 96 - (row % 2) * 44;
          out += '<path d="M' + x + ' ' + y + ' l48 -19 47 23 -49 25Z" fill="' + ((row + col) % 2 ? '#51c4b3' : '#267e91') + '" opacity=".24" stroke="#a3f6e0" stroke-opacity=".32"/>';
        }
      }
      out += '<path d="M0 215 Q70 196 140 216 T280 212 T420 224" fill="none" stroke="#a9f9dc" stroke-width="3" opacity=".45"/><path d="M0 470 Q76 448 148 473 T292 469 T420 478" fill="none" stroke="#9bdff4" stroke-width="2" opacity=".4"/>';
      for (var isl = 0; isl < 5; isl++) {
        var ix = 53 + isl * 76, iy = 245 + isl * 167 % Math.max(180, height - 220);
        out += '<path d="M' + (ix - 29) + ' ' + iy + ' l18 -20 37 2 19 18 -15 16 -46 4Z" fill="#55d0ae" stroke="#c4ffe5" stroke-opacity=".6"/><path d="M' + (ix - 11) + ' ' + (iy + 16) + ' l47 0 -15 19 -38 -2Z" fill="#146a75"/><path d="M' + (ix + 4) + ' ' + (iy - 20) + ' v-23 l15 23Z" fill="#fff2d0"/><path d="M' + (ix + 4) + ' ' + (iy - 20) + ' h-16 l16 -18Z" fill="#f8bb68"/>';
      }
      out += '<path d="M315 208 v-77 m-11 77 h22 m-18 -62 7 -14 7 14Z" fill="none" stroke="#a9ffe7" stroke-width="4"/><circle cx="315" cy="126" r="25" fill="url(#' + id + '-glow)"/><text x="298" y="226" fill="#d6fff3" font-size="11" font-family="sans-serif">比例灯塔</text>';
    } else if (!galaxy && unitIndex === 1) {
      for (var m = 0; m < 4; m++) {
        var mx = 28 + m * 108, my = 180 + m * 193;
        out += '<path d="M' + (mx - 79) + ' ' + (my + 47) + ' L' + (mx - 36) + ' ' + (my - 32 - m * 3) + ' L' + (mx - 4) + ' ' + (my + 8) + ' L' + (mx + 25) + ' ' + (my - 77) + ' L' + (mx + 84) + ' ' + (my + 48) + 'Z" fill="#bfeeff" opacity=".63"/><path d="M' + (mx - 36) + ' ' + (my - 32) + ' L' + (mx - 4) + ' ' + (my + 8) + ' L' + (mx + 25) + ' ' + (my - 77) + ' L' + (mx + 18) + ' ' + (my + 48) + ' L' + (mx - 54) + ' ' + (my + 48) + 'Z" fill="#658eb4" opacity=".8"/><path d="M0 ' + (my + 47) + ' H390" stroke="#ddf8ff" stroke-width="2" opacity=".16"/>';
      }
      out += '<path d="M-12 271 Q85 177 206 231 T410 169" fill="none" stroke="#9ff9ff" stroke-width="15" opacity=".07"/><path d="M-12 271 Q85 177 206 231 T410 169" fill="none" stroke="#d7ffff" stroke-width="2" opacity=".25"/>';
    } else if (!galaxy && unitIndex === 2) {
      out += '<circle cx="310" cy="74" r="100" fill="url(#' + id + '-glow)"/>';
      for (var peak = 0; peak < 5; peak++) {
        var px = 10 + peak * 92, py = 198 + peak * 149;
        out += '<path d="M' + (px - 86) + ' ' + (py + 90) + ' L' + px + ' ' + (py - 75 - peak * 4) + ' L' + (px + 86) + ' ' + (py + 90) + 'Z" fill="' + (peak % 2 ? '#725b9c' : '#564b83') + '"/><path d="M' + px + ' ' + (py - 75 - peak * 4) + ' L' + (px + 86) + ' ' + (py + 90) + ' H' + (px + 5) + 'Z" fill="#d3a66e" opacity=".67"/><path d="M' + (px - 13) + ' ' + (py - 46) + ' l13 -29 14 29Z" fill="#fff1ce" opacity=".86"/>';
      }
      out += '<path d="M20 0 Q185 106 95 225 T295 461 T117 800 T295 ' + height + '" fill="none" stroke="#ffd989" stroke-width="11" opacity=".12"/><path d="M20 0 Q185 106 95 225 T295 461 T117 800 T295 ' + height + '" fill="none" stroke="#ffeab4" stroke-width="2" opacity=".36"/><ellipse cx="200" cy="72" rx="190" ry="48" fill="url(#' + id + '-glow)" opacity=".8"/>';
    } else if (!galaxy && unitIndex === 3) {
      // 第四境：凌霄仙桥（翠青云海 + 勾股三角悬峰 + 天桥）
      out += '<rect width="390" height="' + height + '" fill="#0c3c4c" opacity=".68"/>';
      for (var tri = 0; tri < 4; tri++) {
        var tx2 = 52 + tri * 98, ty2 = 210 + tri * 150;
        out += '<polygon points="' + (tx2 - 58) + ',' + (ty2 + 54) + ' ' + (tx2 - 58) + ',' + (ty2 - 42) + ' ' + (tx2 + 64) + ',' + (ty2 + 54) + '" fill="#14b8a6" fill-opacity=".28" stroke="#99f6e4" stroke-opacity=".55" stroke-width="2"/>' +
          '<rect x="' + (tx2 - 58) + '" y="' + (ty2 + 40) + '" width="14" height="14" fill="none" stroke="#fde68a" stroke-opacity=".75" stroke-width="1.6"/>';
      }
      out += '<path d="M-10 340 Q195 270 400 340" fill="none" stroke="#99f6e4" stroke-width="8" opacity=".24"/><ellipse cx="110" cy="190" rx="110" ry="24" fill="#ccfbf1" opacity=".16"/><ellipse cx="295" cy="520" rx="125" ry="26" fill="#ccfbf1" opacity=".15"/>';
    } else if (!galaxy && unitIndex === 4) {
      // 第五境：凌霄仙宫（星蓝金阙 + 坐标星格 + 飞檐宫殿剪影）
      out += '<rect width="390" height="' + height + '" fill="#172554" opacity=".76"/>';
      for (var fx = 30; fx < 390; fx += 44) out += '<path d="M' + fx + ' 0 V' + height + '" stroke="#93c5fd" stroke-opacity=".1"/>';
      for (var fy = 60; fy < height; fy += 44) out += '<path d="M0 ' + fy + ' H390" stroke="#93c5fd" stroke-opacity=".1"/>';
      out += '<path d="M25 ' + (height - 90) + ' L365 180" stroke="#fcd34d" stroke-width="3" stroke-dasharray="8 6" opacity=".48"/>' +
        '<circle cx="195" cy="96" r="88" fill="url(#' + id + '-glow)"/>' +
        '<path d="M125 220 L195 168 L265 220 H244 V262 H146 V220 Z" fill="#1e3a8a" stroke="#fde68a" stroke-width="2" opacity=".75"/>';
    } else if (!galaxy) {
      // 程序化境域（第 6 境起）：按单元序号循环配色的山峦底图
      var HILLS = [['#12395a', '#2f7f8f', '#a9e8d8'], ['#1d2a5c', '#5b6fc7', '#c9d4ff'], ['#3a1f57', '#8b5fa8', '#e9c8ff'],
        ['#0c3c4c', '#1f8a7a', '#bdf5e6'], ['#4a1d2e', '#b4546a', '#ffd3dd'], ['#2a2f12', '#7a8f2f', '#e2f3a5'], ['#3b2a12', '#a8742a', '#ffe2a8']];
      var HP = HILLS[(unitIndex - 5) % HILLS.length];
      out += '<rect width="390" height="' + height + '" fill="' + HP[0] + '" opacity=".82"/>' +
        '<circle cx="300" cy="110" r="130" fill="url(#' + id + '-glow)"/>';
      for (var hk = 0; hk < Math.ceil(height / 150) + 1; hk++) {
        var hy = 150 + hk * 150, hx = 45 + ((hk * 137 + unitIndex * 53) % 300);
        out += '<path d="M' + (hx - 115) + ' ' + (hy + 62) + ' L' + hx + ' ' + (hy - 72) + ' L' + (hx + 115) + ' ' + (hy + 62) + 'Z" fill="' + HP[1] + '" opacity=".5"/>' +
          '<path d="M' + (hx - 25) + ' ' + (hy - 41) + ' L' + hx + ' ' + (hy - 72) + ' L' + (hx + 25) + ' ' + (hy - 41) + 'Z" fill="' + HP[2] + '" opacity=".7"/>';
      }
    }
    if (galaxy && unitIndex === 0) {
      out += '<circle cx="290" cy="102" r="58" fill="url(#' + id + '-glow)"/><circle cx="290" cy="102" r="26" fill="#4c80cb" stroke="#b3eaff" stroke-width="3"/><ellipse cx="290" cy="102" rx="52" ry="15" transform="rotate(-24 290 102)" fill="none" stroke="#ffd991" stroke-width="7" opacity=".9"/><ellipse cx="290" cy="102" rx="58" ry="19" transform="rotate(-24 290 102)" fill="none" stroke="#ad9df8" stroke-width="2"/><path d="M0 250 Q80 226 160 251 T320 250 T430 267" fill="none" stroke="#71dbff" stroke-width="2" opacity=".32"/>';
      for (var ast = 0; ast < 12; ast++) { var ax = 20 + (ast * 67) % 350, ay = 175 + (ast * 117) % Math.max(200, height - 180); out += '<path d="M' + ax + ' ' + ay + ' l6 -8 8 5 -3 9 -9 2Z" fill="#b1bbeb" opacity=".55"/>'; }
    } else if (galaxy && unitIndex === 1) {
      for (var twin = 0; twin < 4; twin++) {
        var tx = twin % 2 ? 286 : 102, ty = 205 + twin * 245;
        out += '<circle cx="' + tx + '" cy="' + ty + '" r="52" fill="url(#' + id + '-glow)"/><circle cx="' + tx + '" cy="' + ty + '" r="25" fill="' + (twin % 2 ? '#71d7ff' : '#8569dc') + '" stroke="#d8f7ff" stroke-width="2"/><path d="M' + (tx - 38) + ' ' + (ty + 8) + ' Q195 ' + (ty - 68) + ' ' + (tx + 38) + ' ' + (ty + 8) + ' M' + (tx - 42) + ' ' + (ty + 14) + ' Q195 ' + (ty + 83) + ' ' + (tx + 42) + ' ' + (ty + 14) + '" fill="none" stroke="#9a9cff" stroke-width="3" opacity=".75"/>';
      }
      for (var gx = 0; gx <= 390; gx += 48) out += '<path d="M' + gx + ' 0 V' + height + '" stroke="#91ccff" stroke-opacity=".07"/>';
      for (var gy = 40; gy < height; gy += 48) out += '<path d="M0 ' + gy + ' H390" stroke="#91ccff" stroke-opacity=".07"/>';
    } else if (galaxy) {
      out += '<circle cx="197" cy="108" r="165" fill="url(#' + id + '-glow)"/><circle cx="197" cy="108" r="39" fill="#f0c67f" opacity=".85"/><circle cx="197" cy="108" r="25" fill="#fff3c7"/><path d="M0 110 Q97 13 190 116 T390 102 M0 154 Q107 48 206 157 T390 136 M16 55 L110 206 198 108 287 40 366 173" fill="none" stroke="#d9a8ff" stroke-width="2" opacity=".62"/>';
      for (var gate = 0; gate < 3; gate++) { var yy = 350 + gate * 310; out += '<ellipse cx="' + (gate % 2 ? 118 : 277) + '" cy="' + yy + '" rx="51" ry="78" fill="none" stroke="#e1c1ff" stroke-width="5" opacity=".56"/><ellipse cx="' + (gate % 2 ? 118 : 277) + '" cy="' + yy + '" rx="36" ry="64" fill="none" stroke="#8ae8ff" stroke-width="2" opacity=".65"/>'; }
    }
    out += '<rect width="390" height="' + height + '" fill="none" stroke="#fff" stroke-opacity=".09"/>';
    return out + '</svg>';
  }

  function styles() {
    return '<style>' +
      '.m2d-root{--m2d-ink:#f4f8ff;--m2d-muted:#d4e6fa;color:var(--m2d-ink);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;padding:0 0 22px;overflow:hidden}' +
      '.m2d-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 auto 12px;width:min(100%,620px);padding:8px 12px;border-radius:14px;background:rgba(15,23,42,.86);border:1px solid rgba(186,230,253,.28);color:#e2e8f0;font-size:12px;font-weight:750}' +
      '.m2d-locate-btn{border:1px solid rgba(167,243,208,.55);background:rgba(16,185,129,.22);color:#d1fae5;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap}' +
      '.m2d-locate-btn:active{transform:scale(.96)}' +
      '.m2d-unit{position:relative;isolation:isolate;margin:0 auto 20px;width:min(100%,620px);min-height:420px;overflow:hidden;border:1px solid rgba(220,241,255,.24);border-radius:24px;background:#10233d;box-shadow:0 16px 42px rgba(3,8,26,.3)}' +
      '.m2d-art{position:absolute;inset:0;width:100%;height:100%;z-index:-2;pointer-events:none}' +
      '.m2d-unit:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(6,15,34,.32),rgba(7,16,34,.06) 30%,rgba(7,16,34,.3))}' +
      '.m2d-header{position:absolute;z-index:5;top:12px;left:12px;right:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 13px;border:1px solid rgba(235,247,255,.27);border-radius:17px;background:rgba(11,23,43,.66);backdrop-filter:blur(13px);box-shadow:0 7px 24px rgba(0,0,0,.15)}' +
      '.m2d-head-main{min-width:0}.m2d-realm{font-size:10px;font-weight:800;letter-spacing:.09em;color:#bce9fa;text-transform:uppercase}.m2d-title{margin:3px 0 2px;font-size:16px;line-height:1.25;font-weight:850;text-shadow:0 2px 9px #10152a}.m2d-meta{font-size:10px;color:#e1edfb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.m2d-guide{flex:none;display:flex;align-items:center;gap:5px;border:1px solid rgba(220,243,255,.32);border-radius:12px;padding:9px 11px;background:rgba(225,246,255,.12);color:#f6fbff;font:700 12px system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer}.m2d-guide:active,.m2d-node:active,.m2d-syllabus:active{transform:scale(.96)}' +
      '.m2d-rank{position:absolute;z-index:4;top:111px;left:50%;transform:translateX(-50%);padding:5px 11px;border:1px solid rgba(255,255,255,.18);border-radius:20px;background:rgba(8,18,36,.42);font-size:10px;color:#e9f4ff;white-space:nowrap}' +
      '.m2d-landmark{position:absolute;z-index:0;top:var(--m2d-y);left:var(--m2d-x);width:48px;min-height:46px;box-sizing:border-box;padding:5px 3px;text-align:center;border:1px solid rgba(223,241,255,.25);border-radius:11px;background:rgba(14,28,48,.35);color:rgba(238,248,255,.73);font-size:9px;line-height:1.2;box-shadow:0 3px 12px rgba(0,0,0,.08);pointer-events:none;backdrop-filter:blur(3px)}.m2d-landmark b{display:block;font-size:17px;margin-bottom:2px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.4))}' +
      '.m2d-road{position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:1;pointer-events:none}.m2d-route-glow{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:12;opacity:.34;filter:drop-shadow(0 0 7px currentColor)}.m2d-route{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:3.4}.m2d-route-cleared{stroke:#ffe49a;color:#ffd66c}.m2d-route-current{stroke:#75ffd0;color:#65ffc5;stroke-dasharray:2 9;animation:m2d-flow 1.3s linear infinite}.m2d-route-locked{stroke:#d5e6ff;stroke-opacity:.42;stroke-dasharray:3 9}.m2d-glow-cleared{stroke:#ffdc7b}.m2d-glow-current{stroke:#60fbc8;animation:m2d-pulse 1.8s ease-in-out infinite}.m2d-glow-locked{stroke:#b6dfff;stroke-opacity:.24;stroke-dasharray:4 10}' +
      '.m2d-nodes{position:absolute;inset:0;z-index:3;pointer-events:none}.m2d-stop{position:absolute;left:var(--m2d-x);top:var(--m2d-y);width:0;height:0;pointer-events:auto}.m2d-node{position:absolute;left:-27px;top:-27px;width:54px;height:54px;border:1px solid rgba(232,248,255,.6);border-radius:18px;display:grid;place-items:center;background:linear-gradient(145deg,#91a9bd,#465e78 58%,#293e5d);color:#f2f8ff;font-size:22px;cursor:pointer;box-shadow:0 9px 15px rgba(0,0,0,.35),inset 0 2px 3px rgba(255,255,255,.42);transition:transform .16s,box-shadow .16s}.m2d-node:hover{transform:translateY(-3px) scale(1.06)}.m2d-node-cleared{background:linear-gradient(145deg,#fff0ba,#dcae55 58%,#8b6129);border-color:#fff0bb;box-shadow:0 0 0 5px rgba(255,218,122,.19),0 9px 18px rgba(0,0,0,.32),inset 0 2px 3px #fff8d8}.m2d-node-current{background:linear-gradient(145deg,#a5ffe1,#2bc594 60%,#117568);border:2px solid #d5ffef;box-shadow:0 0 0 5px rgba(97,255,193,.22),0 0 25px rgba(66,255,189,.55),0 9px 16px rgba(0,0,0,.3);animation:m2d-current 1.7s ease-in-out infinite}.m2d-node-boss{border-radius:50% 50% 17px 17px;width:60px;height:60px;left:-30px;top:-30px;background:linear-gradient(145deg,#fff0bc,#dba847 56%,#83549a);border-color:#fff1bc}.m2d-node-lock{color:#d7e4f2;font-size:19px}.m2d-node-icon{filter:drop-shadow(0 2px 3px rgba(0,0,0,.38))}.m2d-node-crown{position:absolute;top:-10px;right:-8px;font-size:14px;filter:drop-shadow(0 2px 2px #27314a)}' +
      '.m2d-node-label{position:absolute;top:32px;left:50%;transform:translateX(-50%);max-width:162px;min-width:86px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:4px 8px;border:1px solid rgba(226,242,255,.22);border-radius:9px;background:rgba(8,19,37,.78);color:#eef6ff;text-align:center;font-size:12px;font-weight:700;line-height:1.28;text-shadow:0 1px 4px #0a1427;box-shadow:0 3px 8px rgba(0,0,0,.16)}.m2d-node-boss+.m2d-node-label{top:35px}.m2d-start{position:absolute;top:-56px;left:50%;transform:translateX(-50%);padding:4px 9px;border-radius:10px;background:#dcfff2;color:#145d4a;font-size:10px;font-weight:900;box-shadow:0 0 14px rgba(102,255,194,.62);white-space:nowrap}.m2d-start:after{content:"";position:absolute;left:50%;bottom:-5px;width:9px;height:9px;transform:translateX(-50%) rotate(45deg);background:#dcfff2}' +
      '.m2d-bottom{position:relative;margin:18px auto 0;width:min(100%,620px);box-sizing:border-box;padding:18px;border:1px solid rgba(220,241,255,.23);border-radius:20px;background:linear-gradient(135deg,rgba(36,35,82,.96),rgba(16,34,64,.96));box-shadow:0 14px 34px rgba(3,8,26,.3);text-align:left}.m2d-bottom.galaxy{background:linear-gradient(135deg,rgba(55,34,94,.97),rgba(12,32,65,.97))}.m2d-bottom.ascend{background:linear-gradient(135deg,rgba(71,51,94,.97),rgba(19,48,75,.97))}.m2d-bottom-kicker{font-size:10px;letter-spacing:.1em;color:#d2d9ff;font-weight:800}.m2d-bottom h3{margin:5px 0;font-size:17px}.m2d-bottom p{margin:0 0 14px;font-size:12px;line-height:1.55;color:#dce8f7}.m2d-syllabus{width:100%;border:1px solid rgba(255,231,174,.65);border-radius:13px;padding:12px 14px;background:linear-gradient(100deg,#f6d88d,#d5b5ff);color:#252743;font-size:12px;font-weight:850;cursor:pointer;box-shadow:0 5px 16px rgba(3,8,26,.25)}' +
      '@keyframes m2d-current{50%{box-shadow:0 0 0 9px rgba(97,255,193,.09),0 0 28px rgba(66,255,189,.63),0 9px 16px rgba(0,0,0,.3)}}@keyframes m2d-pulse{50%{opacity:.55}}@keyframes m2d-flow{to{stroke-dashoffset:-22}}' +
      '@media(max-width:440px){.m2d-unit{border-radius:18px}.m2d-header{left:9px;right:9px;padding:10px}.m2d-title{font-size:15px}.m2d-landmark{width:43px}.m2d-node-label{max-width:154px;font-size:11px}.m2d-rank{top:108px}}' +
      '@media(prefers-reduced-motion:reduce){.m2d-root *, .m2d-root *:before,.m2d-root *:after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important}}' +
      '</style>';
  }

  function render(containerEl, options) {
    if (!containerEl) throw new TypeError('MathMap2D.render requires a container element');
    options = options || {};
    var units = Array.isArray(options.units) ? options.units : [];
    var completed = options.completed || {};
    var nextLevelId = options.nextLevelId || '';
    var skin = options.skin === 'galaxy' ? 'galaxy' : 'ascend';
    var onSelect = typeof options.onSelectLevel === 'function' ? options.onSelectLevel : function () {};
    var onGuide = typeof options.onOpenGuide === 'function' ? options.onOpenGuide : function () {};
    var onSyllabus = typeof options.onOpenSyllabus === 'function' ? options.onOpenSyllabus : function () {};
    var flat = [];
    units.forEach(function (unit) {
      (unit.levels || []).forEach(function (level) { flat.push({ level: level, unit: unit }); });
    });
    var globalIndex = Object.create(null);
    flat.forEach(function (entry, index) { globalIndex[entry.level.id] = index; });

    function state(level) {
      var record = completed[level.id];
      var index = globalIndex[level.id];
      var previous = index > 0 ? completed[flat[index - 1].level.id] : true;
      var cleared = !!record;
      return { record: record || null, cleared: cleared, perfect: !!(record && record.perfect),
        unlocked: !!(cleared || previous || level.id === nextLevelId || level.index === 1), isCurrent: level.id === nextLevelId && !cleared };
    }

    var html = styles() + '<div class="m2d-root ' + skin + '">' +
      '<div class="m2d-toolbar"><span>🗺️ 2D 地形画卷 · 共 ' + units.length + ' 单元</span>' +
      '<button type="button" class="m2d-locate-btn" data-m2d-locate>🎯 定位当前关卡</button></div>';
    // 只有原来的“书山五境”沿用逐境手绘的名称与地标；其它课程使用单元自带的境域名，或退回单元标题
    var legacy = units.length === 5 && units[0] && units[0].id === 'u1_ratios';
    units.forEach(function (unit, unitIndex) {
      var levels = Array.isArray(unit.levels) ? unit.levels : [];
      var step = 110;
      var headerSpace = 165;
      var height = Math.max(360, headerSpace + Math.max(1, levels.length) * step + 42);
      var points = levels.map(function (level, index) {
        return { x: 195 + Math.sin(index * 1.23 + unitIndex * 0.9) * 59, y: headerSpace + 30 + index * step };
      });
      var clearedCount = levels.filter(function (level) { return !!completed[level.id]; }).length;
      var realm = /^adv_/.test(unit.id) ? "大学数学" : (unit.realm && unit.realm[skin]) || (legacy ? (REALMS[skin] || REALMS.ascend)[unitIndex] : '') || unit.title;
      var hints = skin === 'galaxy'
        ? ['引力弹弓 · 入港校准', '正负双星 · 轨道稳定', '星云核心 · 能量汇流', '勾股星团 · 几何测绘', '函数星云 · 代数跃迁']
        : ['初境 · 百分启航', '中境 · 寒渊破冰', '高境 · 踏阶登峰', '仙境 · 凌霄勾股', '天宫 · 函数初悟'];
      var hint = legacy
        ? (hints[unitIndex] || (skin === 'galaxy' ? '高阶星域 · 深度探索' : '高阶仙域 · 持续飞升'))
        : ((options.courseRealm || (skin === 'galaxy' ? '高阶星域' : '高阶仙域')) + ' · 第 ' + (unitIndex + 1) + ' / ' + units.length + ' 单元');
      html += '<section class="m2d-unit" data-m2d-unit="' + esc(unit.id) + '" style="height:' + height + 'px">' + artSvg(skin, unitIndex, height) +
        '<header class="m2d-header"><div class="m2d-head-main"><div class="m2d-realm">' + esc(realm) + ' · 第 ' + (unitIndex + 1) + (legacy ? ' 境' : ' 单元') + '</div>' +
        '<h2 class="m2d-title">' + esc(String(unit.title || '数学单元').replace(/^第\s*\d+\s*单元[：:]\s*/, '')) + '</h2><div class="m2d-meta">' + clearedCount + ' / ' + levels.length + ' 关 · ' + esc(unit.khanRef || '数学探索') + '</div></div>' +
        '<button type="button" class="m2d-guide" data-m2d-guide="' + esc(unit.id) + '" aria-label="打开' + esc(unit.title) + '速览"><span>📖</span><span>速览</span></button></header>' +
        '<div class="m2d-rank">✦ ' + esc(hint) + '</div>';

      var routePaths = '';
      for (var s = 0; s < points.length - 1; s++) {
        var p0 = points[Math.max(0, s - 1)], p1 = points[s], p2 = points[s + 1], p3 = points[Math.min(points.length - 1, s + 2)];
        var c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
        var c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
        var d = 'M' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1) + ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ' ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
        var startState = state(levels[s]), endState = state(levels[s + 1]);
        var segment = startState.cleared ? 'cleared' : (startState.isCurrent || endState.isCurrent ? 'current' : 'locked');
        routePaths += '<path class="m2d-route-glow m2d-glow-' + segment + '" d="' + d + '"/><path class="m2d-route m2d-route-' + segment + '" d="' + d + '"/>';
      }
      html += '<svg class="m2d-road" viewBox="0 0 390 ' + height + '" preserveAspectRatio="none" aria-hidden="true">' + routePaths + '</svg>';

      // 每个单元配一套专属地标（3 套皮肤 × 2 套世界观），避免第 3 单元复用他人的标签
      var landmarkSets = skin === 'galaxy'
        ? [
          [{ ico: '🪐', text: '星港' }, { ico: '🚀', text: '跃迁站' }],
          [{ ico: '☄️', text: '虫洞' }, { ico: '🌑', text: '反物质星' }],
          [{ ico: '🌟', text: '平衡星核' }, { ico: '🛸', text: '方程舰桥' }],
          [{ ico: '🌠', text: '勾股星门' }, { ico: '📐', text: '棱镜星云' }],
          [{ ico: '💫', text: '坐标光网' }, { ico: '🛰️', text: '函数主舰' }]
        ]
        : [
          [{ ico: '⛵', text: '启航扁舟' }, { ico: '🗼', text: '比例灯塔' }],
          [{ ico: '🏔️', text: '零度冰峰' }, { ico: '🌌', text: '极光裂谷' }],
          [{ ico: '🌅', text: '金顶日出' }, { ico: '⛩️', text: '南天门' }],
          [{ ico: '☁️', text: '凌霄天桥' }, { ico: '🔺', text: '勾股仙峰' }],
          [{ ico: '🏯', text: '函数金阙' }, { ico: '📈', text: '斜率玉阶' }]
        ];
      var lm = /^adv_/.test(unit.id) ? [{ico:'📖',text:'概念'},{ico:'🏆',text:'综合挑战'}] : (unit.landmarks && unit.landmarks.length >= 2) ? unit.landmarks
        : (legacy ? (landmarkSets[unitIndex] || landmarkSets[0])
          : [{ ico: unit.icon || '📍', text: (unit.title || '').split(/与|、|，/)[0].slice(0, 5) || '数学境域' }, { ico: '🏆', text: 'BOSS 试炼' }]);
      html += '<div class="m2d-landmark" style="--m2d-x:6px;--m2d-y:180px"><b>' + lm[0].ico + '</b>' + esc(lm[0].text) + '</div>' +
        '<div class="m2d-landmark" style="--m2d-x:calc(100% - 54px);--m2d-y:' + Math.min(height - 70, 350 + unitIndex * 10) + 'px"><b>' + lm[1].ico + '</b>' + esc(lm[1].text) + '</div>';
      html += '<div class="m2d-nodes">';
      levels.forEach(function (level, index) {
        var p = points[index], st = state(level);
        var cls = st.cleared ? 'm2d-node-cleared' : (st.isCurrent ? 'm2d-node-current' : (st.unlocked ? 'm2d-node-ready' : 'm2d-node-lock'));
        if (level.isBoss) cls += ' m2d-node-boss';
        var icon = st.cleared ? '⭐' : (st.unlocked ? (level.icon || '✦') : '🔒');
        var label = getBossTitle(level, unitIndex, skin, legacy);
        html += '<div class="m2d-stop" style="--m2d-x:' + (p.x / 390 * 100).toFixed(3) + '%;--m2d-y:' + p.y + 'px">' +
          (st.isCurrent ? '<span class="m2d-start">出发</span>' : '') +
          '<button type="button" class="m2d-node ' + cls + '" data-m2d-level="' + esc(level.id) + '" aria-label="' + esc(label) + (st.unlocked ? '，已解锁' : '，未解锁') + '"><span class="m2d-node-icon">' + icon + '</span>' +
          (st.cleared && st.perfect ? '<span class="m2d-node-crown">👑</span>' : '') + '</button>' +
          '<div class="m2d-node-label" title="' + esc(level.title) + '">' + esc(label) + '</div></div>';
      });
      html += '</div></section>';
    });
    // 书山五境之后是“前方高阶境域”预告；其它课程显示课程世界名与进度
    var courseDone = units.reduce(function (n, u) { return n + u.levels.filter(function (l) { return !!completed[l.id]; }).length; }, 0);
    var courseTotal = units.reduce(function (n, u) { return n + u.levels.length; }, 0);
    var futureTitle = legacy ? (skin === 'galaxy' ? '几何星团 · 微积分神界星系' : '凌霄仙界 · 万象神界')
      : ((options.courseRealm || (skin === 'galaxy' ? '星际星图' : '书山仙境')) + ' · 已闯过 ' + courseDone + ' / ' + courseTotal + ' 关');
    var futureDesc = legacy
      ? (skin === 'galaxy'
        ? '新的星域仍在绘制：高中几何、函数、三角、预备微积分与更多星图将逐步开启。'
        : '新的山海正在绘制：高中几何、函数、三角与预备微积分的高阶山境即将展开。')
      : '每个单元的 BOSS 通关后可获得徽章；切换单元或课程随时可以回来重刷冲满分。';
    html += '<section class="m2d-bottom ' + skin + '"><div class="m2d-bottom-kicker">' + (legacy ? '✧ 前方高阶境域预告 ✧' : '✧ 本课程进度 ✧') + '</div><h3>' + esc(futureTitle) + '</h3><p>' + esc(futureDesc) + '</p>' +
      '<button type="button" class="m2d-syllabus" data-m2d-syllabus>查看完整初高中可汗星图大纲　→</button></section></div>';
    containerEl.innerHTML = html;
    containerEl.onclick = function (event) {
      var target = event.target && event.target.closest ? event.target : null;
      if (!target) return;
      var guide = target.closest('[data-m2d-guide]');
      if (guide) { onGuide(guide.getAttribute('data-m2d-guide')); return; }
      var syllabus = target.closest('[data-m2d-syllabus]');
      if (syllabus) { onSyllabus(); return; }
      var locate = target.closest('[data-m2d-locate]');
      if (locate) {
        var cur = containerEl.querySelector('.m2d-node-current') || containerEl.querySelector('.m2d-node-ready');
        if (cur && typeof cur.scrollIntoView === 'function') {
          cur.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }
      var node = target.closest('[data-m2d-level]');
      if (!node) return;
      var id = node.getAttribute('data-m2d-level');
      var entry = flat.filter(function (item) { return item.level.id === id; })[0];
      if (!entry) return;
      var st = state(entry.level);
      onSelect(entry.level, { unit: entry.unit, unlocked: st.unlocked, cleared: st.cleared,
        perfect: st.perfect, isCurrent: st.isCurrent });
    };
    return { destroy: function () { containerEl.onclick = null; containerEl.innerHTML = ''; } };
  }

  global.MathMap2D = { render: render };
})(window);
