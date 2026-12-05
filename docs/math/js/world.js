/* 世界地形地图（书山飞升 / 星系远征双皮肤）+ 七阶双维段位 + 多人联赛排行榜 */
(function (global) {
  'use strict';

  /* ====== 七阶双维段位体系（竞技段位 × 修行境界） ====== */
  var RANKS = [
    {
      id: 'bronze', tier: 1, name: '青铜', realm: '学海渡客',
      minXp: 0, color: '#cd7f32', dark: '#8c4f1a', bg: '#fff4e6',
      icon: '🥉', motto: '学海无涯苦作舟，起航第一桨！'
    },
    {
      id: 'silver', tier: 2, name: '白银', realm: '书山行者',
      minXp: 75, color: '#64748b', dark: '#475569', bg: '#f1f5f9',
      icon: '🥈', motto: '书山有路勤为径，步步踩实！'
    },
    {
      id: 'gold', tier: 3, name: '黄金', realm: '泰山登峰',
      minXp: 175, color: '#eab308', dark: '#a16207', bg: '#fefce8',
      icon: '🥇', motto: '会当凌绝顶，一览众题小！'
    },
    {
      id: 'platinum', tier: 4, name: '铂金', realm: '云海问津',
      minXp: 300, color: '#06b6d4', dark: '#0e7490', bg: '#ecfeff',
      icon: '💎', motto: '拨云见日，方程与几何渐通！'
    },
    {
      id: 'diamond', tier: 5, name: '钻石', realm: '凌霄仙途',
      minXp: 460, color: '#3b82f6', dark: '#1d4ed8', bg: '#eff6ff',
      icon: '💠', motto: '御剑凌霄，逻辑锋芒初现！'
    },
    {
      id: 'star', tier: 6, name: '星耀', realm: '星河织梦',
      minXp: 680, color: '#a855f7', dark: '#7e22ce', bg: '#faf5ff',
      icon: '🌟', motto: '漫游函数星海，洞见变化法则！'
    },
    {
      id: 'mythic', tier: 7, name: '王者神界', realm: '宇宙真解',
      minXp: 950, color: '#f59e0b', dark: '#b45309', bg: '#fffbeb',
      icon: '👑', motto: '万法归一，已登数学神界之巅！'
    },
    // 课程扩展后总经验大幅增加（每门课几十关），在神界之上续开四阶
    {
      id: 'sage', tier: 8, name: '贤者', realm: '太虚问道',
      minXp: 1350, color: '#10b981', dark: '#047857', bg: '#ecfdf5',
      icon: '🧙', motto: '代数与几何之上，仍有大道可问。'
    },
    {
      id: 'grandmaster', tier: 9, name: '宗师', realm: '万象归宗',
      minXp: 1900, color: '#f43f5e', dark: '#be123c', bg: '#fff1f2',
      icon: '🗡️', motto: '千题归一，万法由心。'
    },
    {
      id: 'legend', tier: 10, name: '传说', realm: '星河著说',
      minXp: 2700, color: '#8b5cf6', dark: '#6d28d9', bg: '#f5f3ff',
      icon: '🔥', motto: '你的解题传说，正在星河间流传。'
    },
    {
      id: 'eternal', tier: 11, name: '永恒', realm: '大道至简',
      minXp: 3600, color: '#0ea5e9', dark: '#0369a1', bg: '#f0f9ff',
      icon: '♾️', motto: '学无止境，至此方知至简。'
    }
  ];

  function getRankInfo(xp) {
    var val = Number(xp) || 0;
    var current = RANKS[0];
    var next = RANKS[1];
    for (var i = 0; i < RANKS.length; i++) {
      if (val >= RANKS[i].minXp) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    var progressPct = 100;
    var xpToNext = 0;
    if (next) {
      var span = Math.max(1, next.minXp - current.minXp);
      progressPct = Math.min(100, Math.max(0, Math.round(((val - current.minXp) / span) * 100)));
      xpToNext = Math.max(0, next.minXp - val);
    }
    return {
      current: current,
      next: next,
      progressPct: progressPct,
      xpToNext: xpToNext
    };
  }

  function rankEmblemSvg(rank) {
    var r = rank || RANKS[0];
    return (
      '<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="rg_' + r.id + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="' + r.color + '"/>' +
          '<stop offset="100%" stop-color="' + r.dark + '"/>' +
        '</linearGradient></defs>' +
        '<path d="M32 4 L56 14 V33 C56 47 45 56 32 61 C19 56 8 47 8 33 V14 Z" fill="url(#rg_' + r.id + ')" stroke="#ffffff" stroke-width="3"/>' +
        '<path d="M32 10 L50 18 V33 C50 43 42 50 32 54 C22 50 14 43 14 33 V18 Z" fill="rgba(255,255,255,0.16)"/>' +
        '<text x="32" y="38" text-anchor="middle" font-size="22">' + r.icon + '</text>' +
      '</svg>'
    );
  }

  /* ====== 双世界观皮肤：书山飞升（山水仙界） vs 星系远征（科幻星图） ====== */
  var SKINS = {
    ascend: {
      id: 'ascend',
      label: '🏔️ 书山飞升',
      shortLabel: '书山仙境',
      units: {
        u1_ratios: {
          zoneTag: '第一境 · 🌊 苦海扁舟',
          zoneLore: '学海无涯苦作舟 · 乘风破浪启航',
          rankHint: '青铜 → 白银试炼域',
          bgClass: 'terrain-sea',
          trailColor: 'rgba(255,255,255,0.55)',
          trailDone: '#ffe066',
          landmarks: [
            { top: '12%', side: 'right', emoji: '⛵', text: '启航扁舟' },
            { top: '44%', side: 'left', emoji: '🗼', text: '比例灯塔' },
            { top: '76%', side: 'right', emoji: '🏝️', text: '百分群岛' }
          ],
          svgBg:
            '<svg class="terrain-svg" viewBox="0 0 420 960" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
              '<defs><linearGradient id="seaSky" x1="0" y1="0" x2="0" y2="1">' +
                '<stop offset="0%" stop-color="#0f4c81"/><stop offset="38%" stop-color="#1976a5"/><stop offset="100%" stop-color="#0b3a53"/>' +
              '</linearGradient></defs>' +
              '<rect width="420" height="960" fill="url(#seaSky)"/>' +
              '<circle cx="340" cy="86" r="34" fill="#fde68a" opacity="0.28"/>' +
              '<circle cx="340" cy="86" r="22" fill="#fef08a" opacity="0.72"/>' +
              '<path d="M0 175 Q105 140 210 170 T420 165 V960 H0 Z" fill="#1e88b8" opacity="0.35"/>' +
              '<path d="M0 320 Q120 285 240 325 T420 310 V960 H0 Z" fill="#136a94" opacity="0.45"/>' +
              '<path d="M0 520 Q95 488 210 524 T420 512 V960 H0 Z" fill="#0f567a" opacity="0.5"/>' +
              '<path d="M0 730 Q130 692 260 735 T420 720 V960 H0 Z" fill="#093f5c" opacity="0.6"/>' +
              '<path d="M295 168 L355 110 L420 172 Z" fill="#0b4f6c" opacity="0.55"/>' +
              '<path d="M-10 475 L72 395 L155 478 Z" fill="#0a4663" opacity="0.5"/>' +
              '<path d="M270 745 L350 660 L430 748 Z" fill="#07344d" opacity="0.65"/>' +
              '<g stroke="#bae6fd" stroke-width="2" fill="none" opacity="0.32">' +
                '<path d="M35 230 Q60 220 85 230 T135 230"/>' +
                '<path d="M265 405 Q295 395 325 405 T385 405"/>' +
                '<path d="M50 630 Q80 618 110 630 T170 630"/>' +
                '<path d="M245 845 Q275 833 305 845 T365 845"/>' +
              '</g>' +
            '</svg>'
        },
        u2_negatives: {
          zoneTag: '第二境 · ❄️ 寒渊冰阶',
          zoneLore: '零度分界极光谷 · 正负两极试炼',
          rankHint: '白银 → 黄金试炼域',
          bgClass: 'terrain-glacier',
          trailColor: 'rgba(224,242,254,0.55)',
          trailDone: '#7dd3fc',
          landmarks: [
            { top: '16%', side: 'left', emoji: '🏔️', text: '零度冰峰' },
            { top: '52%', side: 'right', emoji: '🌌', text: '极光裂谷' },
            { top: '82%', side: 'left', emoji: '🌉', text: '数轴寒桥' }
          ],
          svgBg:
            '<svg class="terrain-svg" viewBox="0 0 420 680" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
              '<defs><linearGradient id="iceSky" x1="0" y1="0" x2="0" y2="1">' +
                '<stop offset="0%" stop-color="#1e293b"/><stop offset="45%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#0f3460"/>' +
              '</linearGradient></defs>' +
              '<rect width="420" height="680" fill="url(#iceSky)"/>' +
              '<path d="M0 95 Q110 30 225 90 T420 68 L420 140 Q290 105 180 148 T0 135 Z" fill="#34d399" opacity="0.22"/>' +
              '<path d="M0 130 Q140 72 280 128 T420 110 L420 175 Q270 145 140 185 T0 165 Z" fill="#38bdf8" opacity="0.22"/>' +
              '<polygon points="-10,360 95,180 195,360" fill="#1e40af" opacity="0.45"/>' +
              '<polygon points="75,215 95,180 118,218" fill="#e0f2fe" opacity="0.65"/>' +
              '<polygon points="225,440 340,220 435,440" fill="#1d3b8b" opacity="0.5"/>' +
              '<polygon points="315,268 340,220 365,268" fill="#e0f2fe" opacity="0.6"/>' +
              '<polygon points="0,680 115,470 250,680" fill="#0f2957" opacity="0.6"/>' +
              '<g fill="#ffffff" opacity="0.55">' +
                '<circle cx="48" cy="60" r="2"/><circle cx="156" cy="42" r="1.5"/><circle cx="310" cy="55" r="2.2"/>' +
                '<circle cx="378" cy="148" r="1.8"/><circle cx="62" cy="275" r="2"/><circle cx="352" cy="510" r="2"/>' +
              '</g>' +
            '</svg>'
        },
        u3_equations: {
          zoneTag: '第三境 · ⛰️ 泰山之巅',
          zoneLore: '书山石阶登云梯 · 绝顶平衡悟方程',
          rankHint: '黄金 → 铂金登顶域',
          bgClass: 'terrain-taishan',
          trailColor: 'rgba(254,240,138,0.52)',
          trailDone: '#fde047',
          landmarks: [
            { top: '14%', side: 'right', emoji: '🌅', text: '金顶日出' },
            { top: '48%', side: 'left', emoji: '🪜', text: '十八盘云梯' },
            { top: '80%', side: 'right', emoji: '⛩️', text: '南天门碑' }
          ],
          svgBg:
            '<svg class="terrain-svg" viewBox="0 0 420 680" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
              '<defs><linearGradient id="taiSky" x1="0" y1="0" x2="0" y2="1">' +
                '<stop offset="0%" stop-color="#3b1d5e"/><stop offset="42%" stop-color="#7c2d6e"/><stop offset="78%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a38"/>' +
              '</linearGradient></defs>' +
              '<rect width="420" height="680" fill="url(#taiSky)"/>' +
              '<circle cx="330" cy="96" r="46" fill="#fbbf24" opacity="0.22"/>' +
              '<circle cx="330" cy="96" r="28" fill="#fde68a" opacity="0.72"/>' +
              '<path d="M-10 310 L95 190 L195 270 L305 145 L430 295 V680 H-10 Z" fill="#4c1d59" opacity="0.52"/>' +
              '<path d="M-10 460 L125 320 L255 425 L360 310 L430 430 V680 H-10 Z" fill="#351445" opacity="0.6"/>' +
              '<g fill="#fff7ed" opacity="0.16">' +
                '<ellipse cx="95" cy="245" rx="88" ry="18"/><ellipse cx="325" cy="395" rx="95" ry="20"/><ellipse cx="140" cy="560" rx="115" ry="22"/>' +
              '</g>' +
            '</svg>'
        }
      },
      futureRealms: [
        { icon: '☁️', rank: '铂金 · 钻石域', title: '第四境：凌霄仙界（几何 · 代数 I）', desc: '御云跨过勾股天桥与函数仙宫，突破高中数学第一重天门' },
        { icon: '🌌', rank: '星耀 · 王者神界', title: '终极境：万象神界（代数 II · 预备微积分）', desc: '漫游三角单位圆、复数星云与极限神殿，登顶数学宇宙真解' }
      ]
    },
    galaxy: {
      id: 'galaxy',
      label: '🌌 星系远征',
      shortLabel: '星际星图',
      units: {
        u1_ratios: {
          zoneTag: '星域 I · 🪐 启明星港',
          zoneLore: '比例星环跃迁航道 · 初入数理星海',
          rankHint: '青铜 → 白银航段',
          bgClass: 'terrain-galaxy-1',
          trailColor: 'rgba(134,239,172,0.48)',
          trailDone: '#4ade80',
          landmarks: [
            { top: '12%', side: 'right', emoji: '🚀', text: '跃迁星港' },
            { top: '44%', side: 'left', emoji: '🪐', text: '比例土星环' },
            { top: '76%', side: 'right', emoji: '🛰️', text: '百分空间站' }
          ],
          svgBg:
            '<svg class="terrain-svg" viewBox="0 0 420 960" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
              '<defs><linearGradient id="gal1" x1="0" y1="0" x2="1" y2="1">' +
                '<stop offset="0%" stop-color="#091124"/><stop offset="50%" stop-color="#0f2942"/><stop offset="100%" stop-color="#06283d"/>' +
              '</linearGradient></defs>' +
              '<rect width="420" height="960" fill="url(#gal1)"/>' +
              '<circle cx="330" cy="140" r="95" fill="#10b981" opacity="0.14"/>' +
              '<circle cx="95" cy="540" r="110" fill="#0ea5e9" opacity="0.16"/>' +
              '<ellipse cx="82" cy="435" rx="68" ry="16" transform="rotate(-18 82 435)" fill="none" stroke="#7dd3fc" stroke-width="3" opacity="0.35"/>' +
              '<circle cx="82" cy="435" r="24" fill="#38bdf8" opacity="0.35"/>' +
              '<g fill="#ffffff" opacity="0.7">' +
                '<circle cx="42" cy="55" r="1.8"/><circle cx="160" cy="92" r="1.4"/><circle cx="280" cy="70" r="2.2"/>' +
                '<circle cx="370" cy="240" r="1.6"/><circle cx="64" cy="310" r="2"/><circle cx="340" cy="520" r="1.9"/>' +
                '<circle cx="95" cy="740" r="2.1"/><circle cx="290" cy="830" r="1.6"/><circle cx="380" cy="895" r="2.2"/>' +
              '</g>' +
            '</svg>'
        },
        u2_negatives: {
          zoneTag: '星域 II · ☄️ 零度星渊',
          zoneLore: '正负双星引力场 · 穿越零点虫洞',
          rankHint: '白银 → 黄金航段',
          bgClass: 'terrain-galaxy-2',
          trailColor: 'rgba(125,211,252,0.52)',
          trailDone: '#38bdf8',
          landmarks: [
            { top: '16%', side: 'left', emoji: '☄️', text: '零点虫洞' },
            { top: '52%', side: 'right', emoji: '🌑', text: '反物质星' },
            { top: '82%', side: 'left', emoji: '✨', text: '双星航标' }
          ],
          svgBg:
            '<svg class="terrain-svg" viewBox="0 0 420 680" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
              '<defs><linearGradient id="gal2" x1="0" y1="0" x2="0" y2="1">' +
                '<stop offset="0%" stop-color="#0b1026"/><stop offset="55%" stop-color="#172554"/><stop offset="100%" stop-color="#0c1e3e"/>' +
              '</linearGradient></defs>' +
              '<rect width="420" height="680" fill="url(#gal2)"/>' +
              '<circle cx="330" cy="230" r="95" fill="#3b82f6" opacity="0.18"/>' +
              '<circle cx="80" cy="500" r="85" fill="#06b6d4" opacity="0.18"/>' +
              '<line x1="55" y1="120" x2="365" y2="120" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.35"/>' +
              '<g fill="#e0f2fe" opacity="0.72">' +
                '<circle cx="65" cy="70" r="2"/><circle cx="205" cy="48" r="1.5"/><circle cx="360" cy="95" r="2.2"/>' +
                '<circle cx="48" cy="340" r="1.8"/><circle cx="348" cy="450" r="2"/><circle cx="170" cy="610" r="1.7"/>' +
              '</g>' +
            '</svg>'
        },
        u3_equations: {
          zoneTag: '星域 III · ✨ 银河枢机',
          zoneLore: '代数星座圣殿 · 点亮未知数核心',
          rankHint: '黄金 → 铂金航段',
          bgClass: 'terrain-galaxy-3',
          trailColor: 'rgba(216,180,254,0.52)',
          trailDone: '#facc15',
          landmarks: [
            { top: '14%', side: 'right', emoji: '🌟', text: '平衡星核' },
            { top: '48%', side: 'left', emoji: '🛸', text: '方程舰桥' },
            { top: '80%', side: 'right', emoji: '🌌', text: '星门祭坛' }
          ],
          svgBg:
            '<svg class="terrain-svg" viewBox="0 0 420 680" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
              '<defs><linearGradient id="gal3" x1="0" y1="0" x2="1" y2="1">' +
                '<stop offset="0%" stop-color="#1a0b2e"/><stop offset="50%" stop-color="#3b0764"/><stop offset="100%" stop-color="#1e1b4b"/>' +
              '</linearGradient></defs>' +
              '<rect width="420" height="680" fill="url(#gal3)"/>' +
              '<circle cx="310" cy="145" r="110" fill="#a855f7" opacity="0.2"/>' +
              '<circle cx="105" cy="490" r="105" fill="#ec4899" opacity="0.14"/>' +
              '<polyline points="42,90 120,145 92,240 175,280" fill="none" stroke="#e9d5ff" stroke-width="1.5" opacity="0.28"/>' +
              '<g fill="#ffffff" opacity="0.76">' +
                '<circle cx="42" cy="90" r="2.4"/><circle cx="120" cy="145" r="2"/><circle cx="92" cy="240" r="2.2"/>' +
                '<circle cx="175" cy="280" r="1.8"/><circle cx="350" cy="360" r="2"/><circle cx="290" cy="590" r="2.2"/>' +
              '</g>' +
            '</svg>'
        }
      },
      futureRealms: [
        { icon: '🌠', rank: '铂金 · 钻石星域', title: '星域 IV：几何与代数 I 星团', desc: '开启平面几何、线性函数与二次抛物线星际跃迁' },
        { icon: '🌌', rank: '星耀 · 王者神界星系', title: '终极星域：微积分神界主星系', desc: '征服多项式、对数、三角单位圆与极限奇点' }
      ]
    }
  };

  function getSkin(skinId) {
    return SKINS[skinId] || SKINS.ascend;
  }

  /* ====== 融合多人竞技感的每周段位联赛榜 ====== */
  var RIVAL_POOL = [
    { name: '泰山刷题侠', avatar: '⛰️', tag: '泰山登峰' },
    { name: '苦海划桨王', avatar: '🚣', tag: '学海渡客' },
    { name: '欧拉不掉发', avatar: '🧠', tag: '数理狂人' },
    { name: '高斯的小徒弟', avatar: '📐', tag: '心算大师' },
    { name: '星系解方程', avatar: '🚀', tag: '银河旅人' },
    { name: '零下五度猫', avatar: '🐱', tag: '数轴达人' },
    { name: '书山小青蛙', avatar: '🐸', tag: '每日连胜' },
    { name: '函数御剑客', avatar: '⚔️', tag: '凌霄仙途' },
    { name: '比例炼金师', avatar: '⚗️', tag: '配比专家' },
    { name: '圆周率背诵机', avatar: '🥧', tag: '稳扎稳打' },
    { name: '勾股星航员', avatar: '🛰️', tag: '几何控' }
  ];

  function getWeekSeed() {
    var now = new Date();
    var oneJan = new Date(now.getFullYear(), 0, 1);
    var weekNum = Math.ceil((((now - oneJan) / 86400000) + oneJan.getDay() + 1) / 7);
    return now.getFullYear() * 100 + weekNum;
  }

  function seededRand(seed) {
    var x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  function getLeagueStandings(userState) {
    var xp = Number(userState && userState.xp) || 0;
    var streak = Number(userState && userState.streak) || 0;
    var rankInfo = getRankInfo(xp);
    var curRank = rankInfo.current;
    var weekSeed = getWeekSeed();

    // 以玩家当前段位为基准生成 11 位同段位活跃对手，既有可超越的、也有领跑的标杆
    var baseMin = curRank.minXp;
    var nextMin = rankInfo.next ? rankInfo.next.minXp : (curRank.minXp + 300);
    var span = Math.max(80, nextMin - baseMin);

    var entries = RIVAL_POOL.map(function (r, idx) {
      var frac = 0.08 + (idx / (RIVAL_POOL.length - 1)) * 0.98;
      var jitter = (seededRand(weekSeed + idx * 17 + curRank.tier * 31) - 0.5) * 0.14;
      var rivalXp = Math.max(10, Math.round(baseMin + span * Math.max(0.05, frac + jitter)));
      var rivalStreak = 1 + Math.floor(seededRand(weekSeed + idx * 29) * 12);
      return {
        id: 'rival_' + idx,
        name: r.name,
        avatar: r.avatar,
        tag: r.tag,
        xp: rivalXp,
        streak: rivalStreak,
        isMe: false
      };
    });

    entries.push({
      id: 'me',
      name: '我（当前挑战者）',
      avatar: curRank.icon,
      tag: curRank.name + ' · ' + curRank.realm,
      xp: xp,
      streak: streak,
      isMe: true
    });

    entries.sort(function (a, b) {
      if (b.xp !== a.xp) return b.xp - a.xp;
      return a.isMe ? -1 : 1;
    });

    var myIndex = entries.findIndex(function (e) { return e.isMe; });
    var above = myIndex > 0 ? entries[myIndex - 1] : null;
    return {
      leagueName: curRank.name + '段位赛 · ' + curRank.realm + '组',
      rankInfo: rankInfo,
      entries: entries,
      myRank: myIndex + 1,
      totalPlayers: entries.length,
      inPromotionZone: myIndex < 3,
      abovePlayer: above,
      xpToOvertake: above ? Math.max(1, above.xp - xp + 1) : 0
    };
  }

  global.MathWorld = {
    RANKS: RANKS,
    SKINS: SKINS,
    getRankInfo: getRankInfo,
    rankEmblemSvg: rankEmblemSvg,
    getSkin: getSkin,
    getLeagueStandings: getLeagueStandings
  };
})(window);
