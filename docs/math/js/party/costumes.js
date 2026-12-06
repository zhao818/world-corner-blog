/* 数学派对：原创「小狐蛋 / 数学蛋」8 款段位皮肤 + 4 款 AI 陪练蛋 SVG 引擎 */
(function (root) {
  'use strict';

  var COSTUMES = [
    {
      id: 'S0', name: '青果小狐蛋', minXp: 0, rankName: '青铜 · 初始蛋',
      body: '#58CC02', bodyDark: '#46A302', earInner: '#D9F99D', dot: '#FFC800', badgeColor: '#46A302',
      desc: '小狐数进入数学派对的默认果冻形态，弹力十足！'
    },
    {
      id: 'S1', name: '苦海扁舟蛋', minXp: 75, rankName: '白银 · 75 点经验',
      body: '#1976A5', bodyDark: '#0F4C81', earInner: '#BAE6FD', dot: '#FDE68A', badgeColor: '#0F4C81',
      desc: '系着海蓝水手领巾，背着小木桨乘风破浪。'
    },
    {
      id: 'S2', name: '寒渊冰晶蛋', minXp: 175, rankName: '黄金 · 175 点经验',
      body: '#38BDF8', bodyDark: '#0284C7', earInner: '#E0F2FE', dot: '#E0F2FE', badgeColor: '#0369A1',
      desc: '半透明极光冰晶壳，头顶三枚冰晶，冷静算得准！'
    },
    {
      id: 'S3', name: '泰山日出蛋', minXp: 300, rankName: '铂金 · 300 点经验',
      body: '#F59E0B', bodyDark: '#B45309', earInner: '#FEF3C7', dot: '#FDE68A', badgeColor: '#92400E',
      desc: '头顶日出光环，腰系云梯纹腰带，一步登顶！'
    },
    {
      id: 'S4', name: '凌霄云阶蛋', minXp: 460, rankName: '钻石 · 460 点经验',
      body: '#3B82F6', bodyDark: '#1D4ED8', earInner: '#EFF6FF', dot: '#FDE047', badgeColor: '#1E40AF',
      desc: '脚踏轻盈小云朵，冲刺时拖出云雾尾迹。'
    },
    {
      id: 'S5', name: '银河枢机蛋', minXp: 680, rankName: '星耀 · 680 点经验',
      body: '#A855F7', bodyDark: '#7E22CE', earInner: '#F3E8FF', dot: '#E9D5FF', badgeColor: '#6B21A8',
      desc: '肚皮 π 徽化作发光星核，周身环绕细腻星环。'
    },
    {
      id: 'S6', name: '王者神界蛋', minXp: 950, rankName: '王者神界 · 950 点经验',
      body: '#F59E0B', bodyDark: '#B45309', earInner: '#FFF7ED', dot: '#FEF08A', badgeColor: '#92400E',
      desc: '鎏金蛋壳佩戴小王冠，背后闪耀 π 形神界光轮。'
    },
    {
      id: 'S7', name: '满分金榜蛋', minXp: -1, hidden: true, rankName: '隐藏成就款',
      body: '#14532D', bodyDark: '#052E16', earInner: '#BBF7D0', dot: '#F8FAFC', badgeColor: '#F8FAFC',
      desc: '???（派对单局 8 题全对并获胜 1 次即可解锁）'
    }
  ];

  var AI_COSTUMES = {
    ai_blaze: { id: 'ai_blaze', name: '风火蛋', body: '#FF4B4B', bodyDark: '#DC2626', earInner: '#FECACA', dot: '#FDE047', badgeColor: '#DC2626', noEars: true },
    ai_steady: { id: 'ai_steady', name: '稳稳蛋', body: '#1CB0F6', bodyDark: '#0284C7', earInner: '#BAE6FD', dot: '#FFFFFF', badgeColor: '#0284C7', noEars: true },
    ai_sleepy: { id: 'ai_sleepy', name: '睡醒蛋', body: '#A855F7', bodyDark: '#7E22CE', earInner: '#E9D5FF', dot: '#FDE68A', badgeColor: '#7E22CE', noEars: true },
    ai_coach: { id: 'ai_coach', name: '小狐教练蛋', body: '#FFC800', bodyDark: '#D97706', earInner: '#FEF3C7', dot: '#58CC02', badgeColor: '#B45309', noEars: false }
  };

  function getById(id) {
    if (AI_COSTUMES[id]) return AI_COSTUMES[id];
    for (var i = 0; i < COSTUMES.length; i++) {
      if (COSTUMES[i].id === id) return COSTUMES[i];
    }
    return COSTUMES[0];
  }

  function isUnlocked(costume, xp, partyState) {
    if (!costume) return false;
    if (costume.hidden) {
      var list = (partyState && partyState.hiddenUnlocked) || [];
      if (list.indexOf(costume.id) !== -1) return true;
    } else if (Number(xp || 0) >= costume.minXp) {
      return true;
    }
    var trials = (partyState && partyState.trials) || {};
    return Number(trials[costume.id] || 0) > Date.now();
  }

  function isPermanent(costume, xp, partyState) {
    if (!costume) return false;
    if (costume.hidden) {
      var list = (partyState && partyState.hiddenUnlocked) || [];
      return list.indexOf(costume.id) !== -1;
    }
    return Number(xp || 0) >= costume.minXp;
  }

  function getLockedIds(xp, partyState) {
    var out = [];
    for (var i = 0; i < COSTUMES.length; i++) {
      if (!isPermanent(COSTUMES[i], xp, partyState)) out.push(COSTUMES[i].id);
    }
    return out;
  }

  function renderEggSvg(costumeId, mood, opts) {
    opts = opts || {};
    var c = getById(costumeId);
    var m = mood || 'idle';

    var ears = c.noEars ? '' : (
      '<polygon points="18,40 27,13 43,29" fill="' + c.body + '"/>' +
      '<polygon points="82,40 73,13 57,29" fill="' + c.body + '"/>' +
      '<polygon points="23,35 29,19 39,29" fill="' + c.earInner + '"/>' +
      '<polygon points="77,35 71,19 61,29" fill="' + c.earInner + '"/>'
    );

    var backDecor = '';
    var frontDecor = '';
    if (c.id === 'S1') {
      backDecor = '<rect x="67" y="28" width="6" height="44" rx="3" transform="rotate(24 70 50)" fill="#B45309"/><ellipse cx="77" cy="27" rx="7" ry="12" transform="rotate(24 77 27)" fill="#D97706"/>';
      frontDecor = '<path d="M26 61 Q50 70 74 61 L69 69 Q50 76 31 69 Z" fill="#E0F2FE"/><path d="M46 66 L50 75 L54 66 Z" fill="#FDE68A"/>';
    } else if (c.id === 'S2') {
      frontDecor = '<polygon points="43,19 50,7 57,19" fill="#E0F2FE"/><polygon points="34,23 38,13 43,21" fill="#BAE6FD"/><polygon points="57,21 62,13 66,23" fill="#BAE6FD"/>';
    } else if (c.id === 'S3') {
      backDecor = '<circle cx="50" cy="18" r="14" fill="none" stroke="#FDE68A" stroke-width="3" stroke-dasharray="5 3"/>';
      frontDecor = '<rect x="22" y="61" width="56" height="6" rx="3" fill="#B45309"/>';
    } else if (c.id === 'S4') {
      frontDecor = '<ellipse cx="50" cy="88" rx="28" ry="8" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="2"/>';
    } else if (c.id === 'S5') {
      frontDecor = '<ellipse cx="50" cy="54" rx="40" ry="11" transform="rotate(-14 50 54)" fill="none" stroke="#E9D5FF" stroke-width="2.5"/>';
    } else if (c.id === 'S6') {
      backDecor = '<circle cx="50" cy="52" r="41" fill="none" stroke="#FDE68A" stroke-width="3" opacity="0.7"/>';
      frontDecor = '<polygon points="36,24 41,10 50,19 59,10 64,24" fill="#FDE047" stroke="#B45309" stroke-width="2"/>';
    } else if (c.id === 'S7') {
      frontDecor = '<rect x="34" y="10" width="32" height="14" rx="7" fill="#F8FAFC" stroke="#22C55E" stroke-width="2"/><text x="50" y="21" text-anchor="middle" font-size="10" font-weight="900" fill="#14532D">100</text>';
    }

    var eyes = '<circle cx="38" cy="45" r="4.4" fill="#1F2937"/><circle cx="62" cy="45" r="4.4" fill="#1F2937"/>' +
               '<circle cx="39.5" cy="43.5" r="1.5" fill="#FFFFFF"/><circle cx="63.5" cy="43.5" r="1.5" fill="#FFFFFF"/>';
    var mouth = '<path d="M44 55 Q50 61 56 55" stroke="#1F2937" stroke-width="2.8" stroke-linecap="round" fill="none"/>';

    if (m === 'happy' || m === 'celebrate' || m === 'dash') {
      eyes = '<path d="M33 46 Q38 39 43 46" stroke="#1F2937" stroke-width="3" stroke-linecap="round" fill="none"/>' +
             '<path d="M57 46 Q62 39 67 46" stroke="#1F2937" stroke-width="3" stroke-linecap="round" fill="none"/>';
      mouth = '<path d="M42 53 Q50 64 58 53 Z" fill="#FF4B4B"/>';
    } else if (m === 'dizzy') {
      eyes = '<path d="M34 42 L42 49 M42 42 L34 49" stroke="#1F2937" stroke-width="2.6" stroke-linecap="round"/>' +
             '<path d="M58 42 L66 49 M66 42 L58 49" stroke="#1F2937" stroke-width="2.6" stroke-linecap="round"/>';
      mouth = '<ellipse cx="50" cy="57" rx="4.5" ry="3.2" fill="#1F2937"/>';
    } else if (c.id === 'ai_sleepy' && m === 'idle') {
      eyes = '<path d="M33 46 Q38 49 43 46" stroke="#1F2937" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
             '<path d="M57 46 Q62 49 67 46" stroke="#1F2937" stroke-width="2.6" stroke-linecap="round" fill="none"/>';
    }

    var crown = opts.crown ? '<polygon points="36,18 41,5 50,13 59,5 64,18" fill="#FACC15" stroke="#B45309" stroke-width="2"/>' : '';
    var badgeText = c.id === 'S5' ? '✦' : 'π';

    return (
      '<svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
        backDecor +
        ears +
        '<ellipse cx="50" cy="55" rx="34" ry="35" fill="' + c.body + '" stroke="' + c.bodyDark + '" stroke-width="2.5"/>' +
        '<ellipse cx="38" cy="36" rx="10" ry="5" transform="rotate(-25 38 36)" fill="rgba(255,255,255,0.28)"/>' +
        '<rect x="24" y="34" width="52" height="33" rx="16.5" fill="#FFFFFF"/>' +
        '<circle cx="50" cy="22" r="6" fill="' + c.dot + '"/>' +
        eyes + mouth +
        '<text x="50" y="81" text-anchor="middle" font-size="13" font-weight="900" fill="' + (c.id === 'S7' ? '#F8FAFC' : '#FFFFFF') + '">' + badgeText + '</text>' +
        frontDecor +
        crown +
      '</svg>'
    );
  }

  root.MathPartyCostumes = {
    COSTUMES: COSTUMES,
    AI_COSTUMES: AI_COSTUMES,
    getById: getById,
    isUnlocked: isUnlocked,
    isPermanent: isPermanent,
    getLockedIds: getLockedIds,
    renderEggSvg: renderEggSvg
  };
})(typeof window !== 'undefined' ? window : globalThis);
