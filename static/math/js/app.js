/* 数学冒险主控应用：多邻国风蛇形闯关地图 + 5种互动题型 + 错题回炉 + 吉祥物 + 备份 */
(function (global) {
  'use strict';

  // 防点框架劫持缓解：GitHub Pages 无法下发 HTTP frame-ancestors，若被第三方 iframe 嵌套则跳出或隐藏界面
  try {
    if (global.top && global.top !== global.self) {
      try {
        global.top.location.replace(global.location.href);
      } catch (e) {
        if (global.document && global.document.documentElement) {
          global.document.documentElement.style.display = 'none';
        }
      }
    }
  } catch (e) {}

  var Sound = global.MathSound;
  var Storage = global.MathStorage;

  var activeTab = 'map';
  var session = null; // 当前闯关或错题特训状态
  var map3dCtrl = null;
  var selected3dLevel = null;
  var justClearedLevelId = null;

  /* ====== 原创 SVG 吉祥物（小狐数：4种表情状态） ====== */
  function mascotSvg(mood) {
    var eyes = '<circle cx="37" cy="44" r="4.5" fill="#1f2937"/><circle cx="63" cy="44" r="4.5" fill="#1f2937"/><circle cx="38.5" cy="42.5" r="1.5" fill="#fff"/><circle cx="64.5" cy="42.5" r="1.5" fill="#fff"/>';
    var mouth = '<path d="M44 55 Q50 61 56 55" stroke="#1f2937" stroke-width="3" stroke-linecap="round" fill="none"/>';
    var extra = '';
    if (mood === 'celebrate') {
      eyes = '<path d="M32 45 Q37 38 42 45" stroke="#1f2937" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M58 45 Q63 38 68 45" stroke="#1f2937" stroke-width="3.2" stroke-linecap="round" fill="none"/>';
      mouth = '<path d="M41 53 Q50 65 59 53 Z" fill="#ff4b4b"/>';
      extra = '<text x="14" y="24" font-size="16">✨</text><text x="74" y="22" font-size="16">⭐</text>';
    } else if (mood === 'encourage') {
      mouth = '<path d="M44 58 Q50 53 56 58" stroke="#1f2937" stroke-width="3" stroke-linecap="round" fill="none"/>';
      extra = '<circle cx="29" cy="52" r="4" fill="#fca5a5" opacity="0.65"/><circle cx="71" cy="52" r="4" fill="#fca5a5" opacity="0.65"/>';
    } else if (mood === 'thinking') {
      extra = '<text x="74" y="24" font-size="17" font-weight="900" fill="#1cb0f6">?</text>';
    }
    return (
      '<svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
        '<polygon points="18,40 28,12 45,30" fill="#58cc02"/>' +
        '<polygon points="82,40 72,12 55,30" fill="#58cc02"/>' +
        '<polygon points="23,35 29,18 40,29" fill="#d9f99d"/>' +
        '<polygon points="77,35 71,18 60,29" fill="#d9f99d"/>' +
        '<rect x="16" y="24" width="68" height="62" rx="26" fill="#58cc02"/>' +
        '<rect x="24" y="34" width="52" height="44" rx="20" fill="#ffffff"/>' +
        '<circle cx="50" cy="20" r="7" fill="#ffc800"/>' +
        eyes + mouth +
        '<text x="50" y="75" text-anchor="middle" font-size="12" font-weight="900" fill="#46a302">π</text>' +
        extra +
      '</svg>'
    );
  }

  /* ====== 工具函数 ====== */
  function $(id) { return document.getElementById(id); }

  var toastTimer = null;
  function showToast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.hidden = true;
    }, 2400);
  }

  // 保存失败（空间不足/高版本存档保护）由 storage 统一去重后通知，这里只负责提示。
  if (Storage && typeof Storage.onPersistError === 'function') {
    Storage.onPersistError(function (info) {
      showToast('⚠️ ' + ((info && info.text) || '进度未保存，请前往「我的」页备份。'));
    });
  }

  var escapeHtml = global.MathHtml.escapeHtml;

  function formatDuration(ms) {
    var sec = Math.max(1, Math.round(ms / 1000));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  /* ====== 顶部状态栏 & 导航同步 ====== */
  function syncTopbar() {
    var st = Storage.get();
    $('stat-streak').textContent = st.streak;
    $('stat-xp').textContent = st.xp;
    $('stat-hearts').textContent = st.settings.unlimitedHearts ? '∞' : st.hearts;
    Sound.setEnabled(st.settings.sound);

    var dot = $('nav-mistake-dot');
    if (st.mistakes.length > 0) {
      dot.textContent = st.mistakes.length > 9 ? '9+' : st.mistakes.length;
      dot.hidden = false;
    } else {
      dot.hidden = true;
    }
  }

  function switchTab(tabName) {
    if (activeTab === 'map' && tabName !== 'map' && map3dCtrl) {
      map3dCtrl.destroy();
      map3dCtrl = null;
    }
    activeTab = tabName;
    if (global.WCMathTiming) global.WCMathTiming(tabName);
    document.querySelectorAll('.tab-panel').forEach(function (sec) {
      sec.classList.toggle('active', sec.getAttribute('data-tab') === tabName);
    });
    document.querySelectorAll('.nav-item').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-target') === tabName);
    });
    if (tabName === 'map') renderMapTab();
    if (tabName === 'league') renderLeagueTab();
    if (tabName === 'review') renderReviewTab();
    if (tabName === 'syllabus') renderSyllabusTab();
    if (tabName === 'profile') renderProfileTab();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ====== 计算当前推荐关卡 ====== */
  // 以「已通关的最靠后一关」为基准往后找第一关未通关的关卡；跳关学习的用户不会被新插入的内容拉回去。
  function getNextPlayableLevel() {
    var C = global.MathCurriculum;
    var st = Storage.get();
    if (typeof C.getNextPlayableLevel === 'function') {
      var pick = C.getNextPlayableLevel(st.completed);
      if (pick) return C.getLevelById(pick.id) || pick;
    }
    var all = C.getAllLevels();
    return all[all.length - 1] || null;
  }

  function unitsOfCourse(courseId) {
    return global.MathCurriculum.UNITS.filter(function (u) { return u.courseId === courseId; });
  }

  function unitLevelStats(u, completed) {
    if (Array.isArray(u.levels) && u.levels.length) {
      return {
        total: u.levels.length,
        done: u.levels.filter(function (l) { return !!completed[l.id]; }).length
      };
    }
    var total = Number(u.levelCount) || 0;
    var done = 0;
    for (var i = 1; i <= total; i++) {
      if (completed[u.id + (i === total ? '_boss' : '_l' + i)]) done++;
    }
    return { total: total, done: done };
  }

  /* ====== 课程选择条：按可汗目录顺序切换不同课程的世界地图 ====== */
  function currentCourseId(nextLevel) {
    var C = global.MathCurriculum;
    var st = Storage.get();
    var saved = st.settings && st.settings.mapCourse;
    if (saved && C.getCourse(saved)) return saved;
    var c = C.getCourseOfLevel(nextLevel.id);
    return c ? c.id : C.COURSES[0].id;
  }

  /* 横向滚动的条（课程选择条、3D 单元条）：滚不到头的一侧做渐隐，后面还有内容时能看出来；
     被裁掉的那个 chip 是“淡出”，而不是贴着屏幕边缘被硬切 */
  function refreshScrollFade(el) {
    var max = el.scrollWidth - el.clientWidth;
    el.classList.toggle('fade-left', max > 4 && el.scrollLeft > 4);
    el.classList.toggle('fade-right', max > 4 && el.scrollLeft < max - 4);
    var shell = el.closest ? el.closest('.map3d-shell') : null;
    if (shell) shell.classList.toggle('hud-more', el.classList.contains('fade-right'));
  }

  function watchScrollFade(el) {
    if (!el) return;
    if (!el.getAttribute('data-fade-bound')) {
      el.setAttribute('data-fade-bound', '1');
      el.addEventListener('scroll', function () { refreshScrollFade(el); }, { passive: true });
    }
    refreshScrollFade(el);
  }

  function renderCourseRail(activeId) {
    var C = global.MathCurriculum;
    var st = Storage.get();
    var rail = $('course-rail');
    if (!rail) return;
    rail.innerHTML = C.COURSES.filter(function (c) { return !c.optional || c.id === activeId; }).map(function (course) {
      var stats = unitsOfCourse(course.id).reduce(function (acc, u) {
        var s = unitLevelStats(u, st.completed);
        acc.done += s.done; acc.total += s.total;
        return acc;
      }, { done: 0, total: 0 });
      var done = stats.done, total = stats.total;
      var cls = 'course-chip' + (course.id === activeId ? ' active' : '') + (total && done === total ? ' done' : '');
      // 初中核心的全名太长，会占掉小半个屏幕；年级信息挪到第二行
      var core = course.id === 'core';
      return '<button type="button" class="' + cls + '" data-course="' + course.id + '" aria-pressed="' + (course.id === activeId ? 'true' : 'false') + '">' +
        '<span class="course-chip-name">' + escapeHtml(core ? '初中核心' : course.title) + '</span>' +
        '<span class="course-chip-meta">' + (core ? '六至八年级 · ' : '') + done + '/' + total + ' 关</span></button>';
    }).join('') +
      '<button type="button" class="course-chip more" data-course="__more"><span class="course-chip-name">🗺️ 更多课程规划中</span><span class="course-chip-meta">看大纲</span></button>';
    rail.querySelectorAll('[data-course]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Sound.tap();
        var id = btn.getAttribute('data-course');
        if (id === '__more') { switchTab('syllabus'); return; }
        Storage.setSetting('mapCourse', id);
        renderMapTab();
        var bar = document.querySelector('.map-mode-bar');
        if (bar && bar.scrollIntoView) bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    // 当前课程滚到选择条中间（只动选择条自己，不带动页面）
    var active = rail.querySelector('.course-chip.active');
    if (active) {
      var railRect = rail.getBoundingClientRect();
      var activeRect = active.getBoundingClientRect();
      rail.scrollLeft = Math.max(0, activeRect.left - railRect.left + rail.scrollLeft - (rail.clientWidth - activeRect.width) / 2);
    }
    watchScrollFade(rail);
  }

  function isLevelUnlocked(level, allLevels, completed) {
    // 每个单元的第 1 关默认开放（和可汗一样可以从任意单元开始），单元内逐关解锁，已通关的始终可重玩
    if (level.index === 1) return true;
    var idx = allLevels.findIndex(function (l) { return l.id === level.id; });
    if (idx <= 0) return true;
    // 允许顺序解锁，且已通关的始终可重玩
    if (completed[level.id]) return true;
    return !!completed[allLevels[idx - 1].id];
  }

  /* ====== 动态绘制关卡节点之间的 SVG 蜿蜒路径 ====== */
  function drawUnitTrails(container, skin) {
    requestAnimationFrame(function () {
      container.querySelectorAll('.unit-terrain-card').forEach(function (card) {
        var unitId = card.getAttribute('data-unit');
        var stage = card.querySelector('.terrain-stage');
        var svg = card.querySelector('.trail-svg');
        if (!stage || !svg) return;
        var nodes = Array.from(stage.querySelectorAll('.node-btn'));
        if (nodes.length < 2) return;

        var stageRect = stage.getBoundingClientRect();
        var w = Math.max(1, Math.round(stageRect.width));
        var h = Math.max(1, Math.round(stageRect.height));
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);

        var zoneCfg = (skin && skin.units && skin.units[unitId]) || {};
        var pendingColor = zoneCfg.trailColor || 'rgba(255,255,255,0.5)';
        var doneColor = zoneCfg.trailDone || '#ffe066';

        var pts = nodes.map(function (btn) {
          var r = btn.getBoundingClientRect();
          return {
            x: Math.round(r.left - stageRect.left + r.width / 2),
            y: Math.round(r.top - stageRect.top + r.height / 2),
            cleared: btn.classList.contains('state-cleared')
          };
        });

        var segs = [];
        for (var i = 0; i < pts.length - 1; i++) {
          var p1 = pts[i];
          var p2 = pts[i + 1];
          var midY = Math.round((p1.y + p2.y) / 2);
          var d = 'M ' + p1.x + ' ' + p1.y + ' C ' + p1.x + ' ' + midY + ', ' + p2.x + ' ' + midY + ', ' + p2.x + ' ' + p2.y;
          if (p1.cleared) {
            segs.push('<path d="' + d + '" fill="none" stroke="' + doneColor + '" stroke-width="7" stroke-linecap="round" opacity="0.88"/>');
            segs.push('<path d="' + d + '" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="6 8" opacity="0.85"/>');
          } else {
            segs.push('<path d="' + d + '" fill="none" stroke="' + pendingColor + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="7 9"/>');
          }
        }
        svg.innerHTML = segs.join('');
      });
    });
  }

  /* ====== Tab 1: 渲染沉浸式地形闯关地图 ====== */
  var refreshAdvanced;
  function renderMapTab() {
    if(refreshAdvanced)refreshAdvanced();
    var C = global.MathCurriculum;
    var W = global.MathWorld;
    var st = Storage.get();
    var recommendation = getNextPlayableLevel();
    var courseId = currentCourseId(recommendation);
    var course = C.getCourse(courseId);
    $('tab-map').classList.toggle('advanced-map', courseId==='advanced');
    var courseUnits = unitsOfCourse(courseId);
    renderCourseRail(courseId);
    var seq = (renderMapTab._seq = (renderMapTab._seq || 0) + 1);
    // 除 core 外，关卡明细在按需加载的 js/content-levels/<id>.js 里；只加载当前激活课程
    if (!C.isLevelsReady(courseId)) {
      var stageEl = $('hero-stage-badge');
      if (stageEl) stageEl.textContent = '正在加载课程地图…';
      var nextTitleEl = $('hero-next-title');
      if (nextTitleEl) nextTitleEl.textContent = '正在加载「' + (course ? course.title : courseId) + '」…';
      var nextSubEl = $('hero-next-sub');
      if (nextSubEl) nextSubEl.textContent = '首次进入该课程需要加载关卡索引';
      var loadCta = $('btn-continue-play');
      if (loadCta) { loadCta.textContent = '加载中…'; loadCta.onclick = null; }
      C.ensureLevels(courseId, function (err) {
        if (renderMapTab._seq !== seq) return;
        if (err || !C.isLevelsReady(courseId)) {
          showToast('课程地图加载失败，请检查网络后重试');
          if (nextTitleEl) nextTitleEl.textContent = '课程地图加载失败，请检查网络后重试';
          if (loadCta) {
              loadCta.textContent = '点击重试 →';
              loadCta.onclick = function () {
                if (renderMapTab._seq === seq) renderMapTab();
              };
            }
          return;
        }
        renderMapTab();
      });
      return;
    }
    var allLevels = courseUnits.reduce(function (a,u) { return a.concat(u.levels); },[]);
    var clearedCount = allLevels.filter(function (l) { return !!st.completed[l.id]; }).length;
    var nextLevel = allLevels.some(function (l) { return l.id === recommendation.id; }) ? recommendation
      : (allLevels.find(function (l) { return !st.completed[l.id]; }) || allLevels[allLevels.length-1] || recommendation);
    var nextUnit = C.getUnitByLevelId(nextLevel.id);

    // 段位与联赛状态
    var rankInfo = W.getRankInfo(st.xp);
    var curSkinId = (st.settings && st.settings.mapSkin) || 'ascend';
    var skin = W.getSkin(curSkinId);

    $('hero-rank-icon').textContent = rankInfo.current.icon;
    $('hero-rank-name').textContent = rankInfo.current.name + ' · ' + rankInfo.current.realm;
    $('hero-rank-emblem').innerHTML = W.rankEmblemSvg(rankInfo.current);
    $('hero-rank-motto').textContent = rankInfo.current.motto;
    $('btn-hero-league').textContent = '🏆 真人榜';
    $('hero-rank-fill').style.width = rankInfo.progressPct + '%';
    $('hero-rank-next').textContent = rankInfo.next
      ? ('距' + rankInfo.next.name + '还差 ' + rankInfo.xpToNext + ' 点经验')
      : '已达最高段位 👑';

    document.querySelectorAll('.skin-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-skin') === skin.id);
    });

    $('hero-mascot').innerHTML = mascotSvg(clearedCount > 0 ? 'happy' : 'thinking');
    renderHeroOutfit();
    $('hero-stage-badge').textContent = courseId==='advanced' ? '大学数学 · 选修导览' : '课程 · ' + course.title + '（可汗顺序 · ' + skin.shortLabel + '）';
    $('hero-next-title').textContent = (clearedCount === allLevels.length)
      ? ('🎉 已通关全部 ' + allLevels.length + ' 关！可任意重刷挑战满分')
      : ('下一关：' + nextLevel.title);
    $('hero-next-sub').textContent = (nextUnit ? nextUnit.title + ' · ' : '') + '每关 3–5 分钟';
    var pct = allLevels.length ? Math.round((clearedCount / allLevels.length) * 100) : 0;
    $('hero-progress-fill').style.width = pct + '%';
    $('hero-progress-text').textContent = clearedCount + ' / ' + allLevels.length + ' 关';

    var cta = $('btn-continue-play');
    cta.textContent = clearedCount === 0 ? '开始第 1 关 →' : '继续闯关：' + nextLevel.title + ' →';
    cta.onclick = function () {
      Sound.tap();
      startLevel(nextLevel.id);
    };

    var partyEggEl = $('party-map-egg-ico');
    if (partyEggEl && global.MathPartyCostumes) {
      var pCostumeId = (st.party && st.party.costumeId) || 'S0';
      partyEggEl.innerHTML = global.MathPartyCostumes.renderEggSvg(pCostumeId, 'happy');
    }

    // 今日小任务简条
    var dailyTarget = 25;
    var xpToday = st.daily.xpToday || 0;
    var doneDaily = xpToday >= dailyTarget;
    $('daily-strip').innerHTML =
      '<div class="daily-strip-left">' +
        '<span>' + (doneDaily ? '✅' : '🎯') + '</span>' +
        '<span>' + (doneDaily ? '今日经验目标已达成！' : '今日目标：获得 25 点经验（过 1 关新课即可）') + '</span>' +
      '</div>' +
      '<span class="daily-strip-prog">' + xpToday + ' / ' + dailyTarget + ' 点经验</span>';

    if (global.MathSandboxAnim && typeof global.MathSandboxAnim.renderGallery === 'function') {
      global.MathSandboxAnim.renderGallery($('sandbox-anim-rail'), { unit: nextUnit, level: nextLevel });
    }

    // 更新 3D 境域快捷飞跃按钮文案（5 境全覆盖，随皮肤切换）
    var hudZones = $('map3d-zones-hud');
    if (hudZones) {
      var LEGACY_HUD = {
        ascend: ['🌊 苦海', '❄️ 寒渊', '⛰️ 泰山', '☁️ 仙桥', '🏯 仙宫'],
        galaxy: ['🪐 启明', '☄️ 零度', '✨ 银河', '🌠 几何', '💫 函数']
      };
      var allBtn = courseUnits.length > 1
        ? '<button type="button" class="hud-chip" data-open-layers="1">📚 全部单元</button>'
        : '';
      hudZones.innerHTML = allBtn + courseUnits.map(function (u, i) {
        var legacy = courseId === 'core' ? LEGACY_HUD[skin.id][i] : '';
        var realm = courseId==='advanced' ? u.title : (u.realm && u.realm[skin.id]) || u.title;
        // 没有专属境域名时，用标题里“与/、”之前的短语作短标签；仍太长就取“……的”后面的中心词
        var short = realm.split(/与|、|，|：/)[0];
        if (short.length > 6) short = short.replace(/^.*的(?=\S{2,4}$)/, '');
        short = short.slice(0, 6) || realm.slice(0, 4);
        return '<button type="button" class="hud-chip" data-fly-unit="' + u.id + '">' +
          (legacy || ((u.icon || '📍') + ' ' + short)) + '</button>';
      }).join('');
      hudZones.querySelectorAll('[data-open-layers]').forEach(function (b) {
        b.addEventListener('click', function () {
          Sound.tap();
          toggleLayerSheet({ units: courseUnits });
        });
      });
      hudZones.querySelectorAll('[data-fly-unit]').forEach(function (b) {
        b.addEventListener('click', function () {
          Sound.tap();
          closeLayerSheet();
          if (map3dCtrl && map3dCtrl.focusUnit) {
            map3dCtrl.focusUnit(b.getAttribute('data-fly-unit'));
          }
        });
      });
    }

    // 3D 沙盘 / 2D 画卷模式切换
    var mapView = (st.settings && st.settings.mapView) || '3d';
    var has3d = !!(global.MathMap3D && typeof global.MathMap3D.mount === 'function');
    var use3d = (mapView === '3d' && has3d);
    document.querySelectorAll('.view-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-view') === (use3d ? '3d' : '2d'));
    });
    $('map-mode-label').textContent = use3d
      ? '3D 立体世界沙盘 · 拖拽旋转/点击灯塔'
      : '2D 分层地形画卷 · 纵向逐关推进';

    var shell3d = $('map3d-shell');
    var path2d = $('path-container');
    shell3d.hidden = !use3d;
    path2d.hidden = use3d;

    // 每门课程各自标出自己的下一关：全局「下一关」落在别的课程里时，这门课也要有出发点
    var courseNext = nextLevel;

    if (use3d) {
      mountOrUpdate3DMap(courseUnits, st.completed, courseNext.id, skin.id);
      // 沙盘显示出来之后再量，隐藏状态下量不出滚动宽度
      watchScrollFade($('map3d-zones-hud'));
    } else if (map3dCtrl) {
      map3dCtrl.destroy();
      map3dCtrl = null;
    }

    var container = $('path-container');
    if (global.MathMap2D && typeof global.MathMap2D.render === 'function') {
      global.MathMap2D.render(container, {
        units: courseUnits,
        completed: st.completed,
        nextLevelId: courseNext.id,
        skin: skin.id,
        courseRealm: (course.realm && course.realm[skin.id]) || '',
        onSelectLevel: function (lvl, meta) {
          Sound.tap();
          if (meta && !meta.unlocked && !meta.cleared) {
            openUnlockConfirmModal(lvl.id);
          } else {
            startLevel(lvl.id);
          }
        },
        onOpenGuide: function (unitId) {
          Sound.tap();
          openUnitGuideModal(unitId);
        },
        onOpenSyllabus: function () {
          Sound.tap();
          switchTab('syllabus');
        }
      });
      return;
    }

    // 兜底：若 map2d.js 未加载则使用内置 2D 渲染
    // 渲染所有单元为沉浸式 2D 地形图画卷（2D 模式直接可见）
    var offsets = [0, 1, 2, 3, 0, 4, 5, 6, 4, 0];
    var html = '';
    courseUnits.forEach(function (unit) {
      var unitCleared = unit.levels.filter(function (l) { return !!st.completed[l.id]; }).length;
      var zone = (skin.units && skin.units[unit.id]) || {};
      var landmarksHtml = (zone.landmarks || []).map(function (lm) {
        return '<div class="landmark-chip side-' + lm.side + '" style="top:' + lm.top + '"><span>' + lm.emoji + '</span><span>' + escapeHtml(lm.text) + '</span></div>';
      }).join('');

      html +=
        '<section class="unit-terrain-card ' + (zone.bgClass || '') + '" data-unit="' + unit.id + '">' +
          (zone.svgBg || '') +
          '<div class="unit-banner">' +
            '<div>' +
              '<div class="unit-zone-badge">' + escapeHtml(zone.zoneTag || unit.khanRef) + ' · ' + unitCleared + '/' + unit.levels.length + '</div>' +
              '<h2 class="unit-banner-title">' + escapeHtml(unit.title) + '</h2>' +
              '<p class="unit-banner-sub">' + escapeHtml(zone.zoneLore || unit.subtitle) + '</p>' +
              '<div class="unit-rank-hint">⚔️ ' + escapeHtml(zone.rankHint || '') + ' · ' + escapeHtml(unit.khanRef) + '</div>' +
            '</div>' +
            '<button type="button" class="unit-guide-btn" data-guide-unit="' + unit.id + '">' +
              '<span>📖</span><span>速览</span>' +
            '</button>' +
          '</div>' +
          '<div class="terrain-stage">' +
            '<div class="terrain-landmarks">' + landmarksHtml + '</div>' +
            '<svg class="trail-svg" aria-hidden="true"></svg>' +
            '<div class="nodes-path">';

      unit.levels.forEach(function (lvl, i) {
        var rec = st.completed[lvl.id];
        var unlocked = isLevelUnlocked(lvl, allLevels, st.completed);
        var isCurrent = (lvl.id === nextLevel.id && !rec);
        var stateCls = rec ? 'state-cleared' : (isCurrent ? ('state-current theme-' + unit.theme) : (unlocked ? 'state-unlocked' : 'state-locked'));
        var offsetCls = 'node-offset-' + offsets[i % offsets.length];
        var labelCls = (!unlocked && !rec) ? 'node-label muted' : 'node-label';
        var crown = rec && rec.perfect ? '<span class="node-crown" title="满分皇冠">👑</span>' : (rec ? '<span class="node-crown" title="已通关">⭐</span>' : '');
        var bubble = isCurrent ? '<div class="node-start-bubble">出发</div>' : '';

        html +=
          '<div class="path-node-row ' + offsetCls + '">' +
            bubble +
            '<button type="button" class="node-btn ' + stateCls + '" data-level-id="' + lvl.id + '" data-unlocked="' + (unlocked ? '1' : '0') + '" aria-label="' + escapeHtml(lvl.title) + '">' +
              crown +
              '<span>' + (unlocked || rec ? lvl.icon : '🔒') + '</span>' +
            '</button>' +
            '<div class="' + labelCls + '">' + (lvl.isBoss ? '🏆 ' : '') + escapeHtml(lvl.title) + '</div>' +
          '</div>';
      });

      html += '</div></div></section>';
    });

    // 仙界 / 神界星系后续预告画卷
    html += '<div class="future-realm-stack">';
    (skin.futureRealms || []).forEach(function (fr) {
      html +=
        '<div class="future-realm-card">' +
          '<div class="future-realm-top">' +
            '<span style="font-size:22px;">' + fr.icon + '</span>' +
            '<span class="future-realm-rank">' + escapeHtml(fr.rank) + '</span>' +
          '</div>' +
          '<h4>' + escapeHtml(fr.title) + '</h4>' +
          '<p>' + escapeHtml(fr.desc) + '</p>' +
        '</div>';
    });
    html +=
      '<button type="button" class="btn-3d btn-outline full-btn" id="btn-view-full-syllabus">查看完整初高中可汗星图大纲 →</button>' +
    '</div>';

    var container = $('path-container');
    container.innerHTML = html;

    // 绘制各单元 SVG 发光蜿蜒路径（仅 2D 可见时计算）
    if (!path2d.hidden) {
      drawUnitTrails(container, skin);
    }

    // 绑定节点点击与速览按钮
    container.querySelectorAll('.node-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lvlId = btn.getAttribute('data-level-id');
        var unlocked = btn.getAttribute('data-unlocked') === '1';
        Sound.tap();
        if (!unlocked) {
          openUnlockConfirmModal(lvlId);
        } else {
          startLevel(lvlId);
        }
      });
    });

    container.querySelectorAll('.unit-guide-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Sound.tap();
        openUnitGuideModal(btn.getAttribute('data-guide-unit'));
      });
    });

    var viewSylBtn = $('btn-view-full-syllabus');
    if (viewSylBtn) {
      viewSylBtn.addEventListener('click', function () {
        Sound.tap();
        switchTab('syllabus');
      });
    }
  }

  /* ====== V3: 3D 地图挂载、联动与选中关卡浮卡 ====== */
  function closeLayerSheet() {
    var sheet = $('map3d-layer-sheet');
    if (sheet) sheet.hidden = true;
  }

  function toggleLayerSheet(meta) {
    var sheet = $('map3d-layer-sheet');
    var list = $('map3d-layer-list');
    if (!sheet || !list) return;
    if (!sheet.hidden) {
      sheet.hidden = true;
      return;
    }
    var units = (meta && meta.units) || [];
    var st = Storage.get();
    var currentIdx = meta && typeof meta.currentIndex === 'number' ? meta.currentIndex : -1;
    list.innerHTML = units.map(function (u, idx) {
      var stats = unitLevelStats(u, st.completed);
      return '<button type="button" class="map3d-layer-item' + (idx === currentIdx ? ' is-current' : '') + '" data-layer-unit="' + escapeHtml(u.id) + '">' +
        '<span>第 ' + (idx + 1) + ' 层 · ' + escapeHtml(u.title) + '</span>' +
        '<span class="map3d-layer-meta">' + stats.done + '/' + stats.total + ' 关</span>' +
      '</button>';
    }).join('');
    list.querySelectorAll('[data-layer-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Sound.tap();
        closeLayerSheet();
        if (map3dCtrl && map3dCtrl.focusUnit) map3dCtrl.focusUnit(btn.getAttribute('data-layer-unit'));
      });
    });
    sheet.hidden = false;
  }

  function hide3dPop() {
    selected3dLevel = null;
    var pop = $('map3d-pop');
    if (pop) pop.hidden = true;
    var hint = $('map3d-hint');
    if (hint) hint.hidden = false;
  }

  function show3dLevelPop(level, meta) {
    selected3dLevel = { level: level, meta: meta || {} };
    var unit = (meta && meta.unit) || global.MathCurriculum.getUnitByLevelId(level.id);
    $('pop3d-ico').textContent = level.icon || '⭐';
    var statusTxt = meta && meta.perfect ? '👑 已满分' : (meta && meta.cleared ? '⭐ 已通关' : (meta && meta.unlocked ? '🟢 可闯关' : '🔒 可跳关挑战'));
    $('pop3d-kicker').textContent = (unit ? unit.title + ' · ' : '') + '第 ' + level.index + ' 关 · ' + statusTxt;
    $('pop3d-title').textContent = (level.isBoss ? '🏆 ' : '') + level.title;
    var btn = $('btn-pop3d-play');
    if (meta && !meta.unlocked && !meta.cleared) {
      btn.className = 'btn-3d btn-blue full-btn';
      btn.textContent = '🔓 跳关直接挑战 →';
    } else {
      btn.className = 'btn-3d btn-green full-btn';
      btn.textContent = (meta && meta.cleared) ? '重刷冲满分 →' : '进入本关闯关 →';
    }
    var animBtn = $('btn-pop3d-anim');
    if (animBtn) {
      animBtn.hidden = !global.MathSandboxAnim ||
        !global.MathSandboxAnim.matchForContext({ unit: unit, level: level });
    }
    $('map3d-hint').hidden = true;
    $('map3d-pop').hidden = false;
  }

  function mountOrUpdate3DMap(units, completed, nextLevelId, skinId) {
    var canvas = $('map3d-canvas');
    if (!canvas || !global.MathMap3D) return;
    if (!map3dCtrl) {
      map3dCtrl = global.MathMap3D.mount(canvas, {
        units: units,
        completed: completed,
        nextLevelId: nextLevelId,
        skin: skinId,
        onSelectLevel: function (level, meta) {
          Sound.tap();
          closeLayerSheet();
          show3dLevelPop(level, meta);
        },
        onToggleLayerMenu: function (meta) {
          Sound.tap();
          hide3dPop();
          toggleLayerSheet(meta);
        }
      });
    } else {
      map3dCtrl.setSkin(skinId);
      map3dCtrl.updateData({ units: units, completed: completed, nextLevelId: nextLevelId });
      map3dCtrl.resize();
    }
  }

  /* ====== Tab 2: 段位与联赛排行榜 ====== */
  function renderLeagueTab() {
    var W = global.MathWorld;
    var st = Storage.get();
    var rankInfo = W.getRankInfo(st.xp);
    $('league-my-tier-tag').textContent = rankInfo.current.icon+' '+rankInfo.current.name+' · '+st.xp+' 经验';
    $('rank-ladder').innerHTML = W.RANKS.map(function (r) {
      var reached = st.xp >= r.minXp;
      var isCur = r.id === rankInfo.current.id;
      return (
        '<div class="ladder-step ' + (isCur ? 'current' : (reached ? 'reached' : '')) + '" title="' + escapeHtml(r.name + ' · ' + r.realm + '（' + r.minXp + ' 点经验）') + '">' +
          '<div class="ladder-ico">' + r.icon + '</div>' +
          '<div class="ladder-name">' + escapeHtml(r.name.replace('神界', '')) + '</div>' +
          '<div class="ladder-xp">' + r.minXp + '</div>' +
        '</div>'
      );
    }).join('');

    global.MathLeague.open(function(){
      return syncMathWithCloud(false);
    });
  }

  /* ====== 弹窗：单元速览 & 跳关确认 ====== */
  function openModal(title, bodyHtml) {
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = bodyHtml;
    $('modal-backdrop').hidden = false;
  }

  function closeModal() {
    $('modal-backdrop').hidden = true;
  }

  function openUnitGuideModal(unitId, retried) {
    var unit = global.MathCurriculum.getUnitById(unitId);
    if (!unit) return;
    if (!global.MathCurriculum.isCourseReady(unit.courseId)) {
      if (retried) { showToast('课程内容加载失败，请检查网络后再试'); return; }
      global.MathCurriculum.ensureCourse(unit.courseId, function (err) {
        if (err || !global.MathCurriculum.isCourseReady(unit.courseId)) {
          showToast('课程内容加载失败，请检查网络后再试');
          return;
        }
        openUnitGuideModal(unitId, true);
      });
      return;
    }
    var html = '<p style="margin-top:0;color:#64748b;font-size:13px;">对应可汗课程：<strong>' + escapeHtml(unit.khanRef) + '</strong></p>';
    (unit.guidebook || []).forEach(function (item) {
      html +=
        '<div class="guide-block">' +
          '<h4>' + escapeHtml(item.title) + '</h4>' +
          '<p>' + item.body + '</p>' +
        '</div>';
    });
    if (unit.courseId==='advanced') {
      var boss=(unit.levels||[]).find(l=>l.isBoss);
      if(boss)html+='<div class="guide-block"><h4>🏆 '+escapeHtml(boss.title)+'</h4><p>综合挑战 · '+boss.questionCount+' 题。'+escapeHtml(boss.lesson && boss.lesson.intro || '')+'</p></div>';
    }
    if (unit.khanUrl) {
      html +=
        '<a href="' + unit.khanUrl + '" target="_blank" rel="noopener noreferrer" class="btn-3d btn-blue full-btn" style="text-decoration:none;margin-top:6px;">' +
          '前往 Khan Academy 原版视频课程 ↗' +
        '</a>';
    }
    openModal('📖 ' + unit.title + ' · 概念速览', html);
    $('modal-body').querySelectorAll('.guide-block').forEach(global.MathEngine.typesetFractions);
  }

  function openUnlockConfirmModal(levelId) {
    var lvl = global.MathCurriculum.getLevelById(levelId);
    if (!lvl) return;
    var html =
      '<p style="margin-top:0;">「<strong>' + escapeHtml(lvl.title) + '</strong>」排在后面的顺序中。正常建议逐关解锁，但如果你已经掌握前面的内容，也可以直接跳关挑战！</p>' +
      '<button type="button" class="btn-3d btn-green full-btn" id="btn-confirm-jump">直接进入本关挑战 →</button>';
    openModal('🔓 跳关挑战', html);
    $('btn-confirm-jump').addEventListener('click', function () {
      closeModal();
      startLevel(levelId);
    });
  }

  /* ====== Tab 2: 错题复盘与每日任务 ====== */
  var reviewRemovalSync = Promise.resolve();
  var reviewRemovalRevision = 0;
  function removeReviewedMistake(skillId) {
    if (!Storage.get().mistakes.some(function(m){ return m.skillId === skillId; })) return;
    if (!global.confirm('移出这道错题？不会改动学习进度，再做错时它会重新加入。')) return;
    var rev = ++reviewRemovalRevision;
    Storage.resolveMistakeSkill(skillId);
    syncTopbar();
    renderReviewTab();
    var status = $('mistake-remove-status');
    var auth = global.WorldCornerAuth;
    status.hidden = false;
    if (!auth || !auth.getCurrentUser()) {
      status.textContent = '已从本机错题本移出。登录后可同步。';
      return;
    }
    status.textContent = '已移出，正在同步到云端…';
    reviewRemovalSync = reviewRemovalSync.catch(function(){}).then(function(){
      return pushMathToCloud(true);
    }).then(function(ok){
      if (rev !== reviewRemovalRevision) return;
      status.textContent = ok ? '已移出，并已同步到云端。' : '已在本机移出。云端暂未确认，联网后可点「立即同步」。';
    });
  }

  function renderReviewTab() {
    if (global.MathRetryInsight) global.MathRetryInsight.notes();
    if (global.MathPeerHints) global.MathPeerHints.mine();
    if (global.MathForumEntry) global.MathForumEntry.check();
    var C = global.MathCurriculum;
    var st = Storage.get();
    var mistakes = (st.mistakes || []).slice();
    var hasSched = typeof Storage.reviewSchedule === 'function';
    var dueCount = 0;
    if (hasSched) {
      mistakes.sort(function (a, b) {
        var sa = Storage.reviewSchedule(a.skillId);
        var sb = Storage.reviewSchedule(b.skillId);
        if (sa.isDue !== sb.isDue) return sa.isDue ? -1 : 1;
        return (sa.dueAt || 0) - (sb.dueAt || 0);
      });
      mistakes.forEach(function (m) { if (Storage.reviewSchedule(m.skillId).isDue) dueCount++; });
    } else {
      dueCount = mistakes.length;
    }

    $('review-count-num').textContent = mistakes.length;
    var dailyTasks=C.DAILY_QUESTS;
    $('daily-date-label').textContent = dailyTasks.filter(function(task){ return (st.daily[task.metric] || 0) >= task.target; }).length + '/' + dailyTasks.length + ' 完成';
    var startBtn = $('btn-start-review');
    if (mistakes.length > 0) {
      $('review-hero-title').textContent = '发现 ' + mistakes.length + ' 个薄弱知识点' + (dueCount > 0 ? '（' + dueCount + ' 项今日应巩固）' : '');
      $('review-hero-sub').textContent = '按艾宾浩斯间隔优先安排到期错题，连续独立答对两道不同的题会自动移出。';
      startBtn.disabled = false;
    } else {
      $('review-hero-title').textContent = '太棒了，目前没有积压错题！';
      $('review-hero-sub').textContent = '继续推进新关卡，做错的知识点会自动收进这里，随时可换新数重练。';
      startBtn.disabled = true;
    }

    // 今日小任务
    var qHtml = '';
    C.DAILY_QUESTS.forEach(function (q) {
      var cur = st.daily[q.metric] || 0;
      var pct = Math.min(100, Math.round((cur / q.target) * 100));
      var done = cur >= q.target;
      qHtml +=
        '<div class="quest-item ' + (done ? 'done' : '') + '">' +
          '<div class="quest-top">' +
            '<span>' + (done ? '✅ ' : '🎯 ') + escapeHtml(q.title) + '</span>' +
            '<span>' + Math.min(cur, q.target) + ' / ' + q.target + '</span>' +
          '</div>' +
          '<div class="quest-bar"><div class="quest-bar-fill" style="width:' + pct + '%"></div></div>' +
        '</div>';
    });
    $('daily-quests-list').innerHTML = qHtml;

    // 错题列表
    if (mistakes.length === 0) {
      $('mistake-list').innerHTML = '<div class="empty-state">目前干干净净，还没有错题记录 ✨</div>';
    } else {
      var mHtml = '';
      mistakes.forEach(function (m, index) {
        var sched = hasSched ? Storage.reviewSchedule(m.skillId) : { isDue: true, daysLeft: 0 };
        var dueTag = sched.isDue
          ? '<span class="mistake-due-badge">今天应复习</span>'
          : '<span class="mistake-due-badge later">' + sched.daysLeft + '天后复查</span>';
        mHtml +=
          '<div class="mistake-item">' +
            '<div class="mistake-head">' +
              '<div class="mistake-head-meta">' +
                '<span class="mistake-skill">' + escapeHtml(m.levelTitle || m.skillId) + '</span>' +
                '<span class="pill-tag">已巩固 ' + Storage.reviewProgress(m.skillId) + '/2</span>' +
                dueTag +
              '</div>' +
              '<button type="button" class="text-btn" data-remove-mistake="' + index + '" aria-label="移出错题：' +
                escapeHtml(m.levelTitle || m.skillId) + '">移出</button>' +
            '</div>' +
            '<div class="mistake-q">' + escapeHtml(m.promptText) + '</div>' +
            (m.tip ? '<div class="mistake-tip">' + escapeHtml(m.tip) + '</div>' : '') +
          '</div>';
      });
      var list = $('mistake-list');
      list.innerHTML = mHtml;
      list.querySelectorAll('.mistake-q, .mistake-tip').forEach(global.MathEngine.typesetFractions);
      list.querySelectorAll('[data-remove-mistake]').forEach(function(btn){
        var row=mistakes[Number(btn.dataset.removeMistake)];
        if(row)btn.addEventListener('click',function(){removeReviewedMistake(row.skillId);});
      });
    }
  }

  /* ====== Tab 3: 可汗学院初高中完整大纲 ====== */
  function renderSyllabusTab() {
    var C = global.MathCurriculum;
    var html = '';
    C.STAGES.forEach(function (stg) {
      var live = stg.status === 'live';
      var partial = stg.status === 'partial';
      html +=
        '<div class="stage-card ' + (live || partial ? 'active-stage' : '') + '">' +
          '<div class="stage-head">' +
            '<div>' +
              '<span class="stage-tag ' + (live ? 'live' : (partial ? 'partial' : 'soon')) + '">' +
                (live ? '🟢 已上线可闯关' : (partial ? '🟡 核心已上线 · 补全中' : '🗺️ 路线图规划中')) + ' · ' + escapeHtml(stg.grades) +
              '</span>' +
              '<h3 class="stage-title">阶段 ' + stg.order + '：' + escapeHtml(stg.title) + '</h3>' +
            '</div>' +
            '<a class="stage-khan-link" href="' + stg.khanUrl + '" target="_blank" rel="noopener noreferrer">可汗原课 ↗</a>' +
          '</div>' +
          '<p class="stage-desc">' + escapeHtml(stg.desc) + '</p>' +
          '<div class="stage-topics">' +
            stg.topics.map(function (t) {
              return '<span class="topic-chip ' + (t.playable ? 'playable' : '') + '">' +
                (t.playable ? '✓ ' : '') + escapeHtml(t.name) + '</span>';
            }).join('') +
          '</div>' +
        '</div>';
    });
    $('syllabus-container').innerHTML = html;
  }

  /* ====== Tab 4: 成就与设置 ====== */
  function renderHeroOutfit() {
    var st = Storage.get();
    var badge = global.MathRewards.active(st, 'badge'), skin = global.MathRewards.active(st, 'skin');
    $('hero-outfit').dataset.skin = skin ? skin.palette : '';
    $('hero-outfit-badge').hidden = $('hero-outfit-title').hidden = !badge;
    $('hero-outfit-badge').textContent = badge ? badge.icon : '';
    $('hero-outfit-title').textContent = badge ? '佩戴称号 · '+badge.name : '';
  }

  function equipOutfit(slot, id, name) {
    if (!Storage.equipReward(slot, id)) return false;
    renderHeroOutfit();
    pushMathToCloud(true);
    showToast(id ? '已佩戴：' + name : '已恢复默认');
    return true;
  }

  function renderOutfitOptions(focusedSlot, focusedId) {
    var st = Storage.get(), rewards = global.MathRewards;
    var badge = rewards.active(st, 'badge'), skin = rewards.active(st, 'skin');
    $('outfit-current').textContent = (badge ? badge.icon + ' ' + badge.name : '未佩戴称号') +
      ' · ' + (skin ? skin.name : '经典外观');
    var focused = document.activeElement;
    if (!focusedSlot && focused && $('outfit-options').contains(focused)) {
      focusedSlot = focused.dataset.outfitSlot;
      focusedId = focused.dataset.outfitId;
    }
    var total = 0, pending = 0;
    ['badge','skin'].forEach(function (slot) {
      var prefix = 'outfit-' + slot + '-';
      var ready = $(prefix+'ready'), locked = $(prefix+'list'), count = 0;
      ready.textContent = locked.textContent = '';
      var current = slot === 'badge' ? badge : skin;
      var items = rewards.catalog(st, slot);
      total += items.length;
      [{ id:'', icon:'◯', name:slot === 'badge' ? '不佩戴' : '经典外观', unlocked:true }]
        .concat(items).forEach(function (item) {
          var button = document.createElement('button'), note = document.createElement('small');
          var selected = item.id === (current ? current.id : '');
          button.type = 'button';
          button.className = 'outfit-option';
          button.dataset.outfitSlot = slot;
          button.dataset.outfitId = item.id;
          button.setAttribute('aria-pressed', String(selected));
          if (slot === 'skin') button.dataset.skin = item.palette || '';
          button.disabled = !item.unlocked;
          button.textContent = item.icon + ' ' + item.name;
          note.textContent = selected ? '使用中' : (item.unlocked ? '点击佩戴' : item.desc);
          button.append(note);
          button.onclick = function () {
            if (equipOutfit(slot,item.id,item.name)) renderOutfitOptions(slot,item.id);
          };
          (item.unlocked ? ready : locked).append(button);
          if (!item.unlocked) count++;
          if (slot === focusedSlot && item.id === focusedId) button.focus({ preventScroll:true });
        });
      $(prefix+'count').textContent = '（' + count + '）';
      $(prefix+'locked').hidden = !count;
      pending += count;
    });
    $('outfit-progress').textContent = '已获得 ' + (total - pending) + ' / ' + total + ' · 未解锁 ' + pending;
  }

  function unlockedOutfit() {
    return ['badge','skin'].flatMap(function (slot) {
      return global.MathRewards.catalog(Storage.get(), slot).filter(function (item) { return item.unlocked; })
        .map(function (item) { return Object.assign({ slot:slot },item); });
    });
  }

  function renderCompleteOutfit(items) {
    var root = $('complete-outfit');
    root.textContent = '';
    root.hidden = !items.length;
    items.forEach(function (item) {
      var row = document.createElement('div'), button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn-outline';
      button.textContent = '立即佩戴';
      button.setAttribute('aria-label', '佩戴' + item.name);
      button.onclick = function () {
        if (equipOutfit(item.slot,item.id,item.name)) {
          button.textContent = '已佩戴';
          button.setAttribute('aria-label', item.name + '已佩戴');
          button.disabled = true;
        }
      };
      row.append(item.icon + ' 解锁' + (item.slot === 'badge' ? '称号：' : '皮肤：') + item.name + ' ',button);
      root.append(row);
    });
  }

  function renderChapterBadges(C, st) {
    var card = $('chapter-badges-card'), locked = $('chapter-badge-locked');
    var ids = new Set(st.badges);
    // Some older saves retained boss records without the associated badge IDs.
    global.MathRewards.catalog(st,'badge').forEach(function(b){if(b.unlocked) ids.add(b.id);});
    var earned = C.BADGES.filter(function (b) { return ids.has(b.id); });
    var pending = C.BADGES.filter(function (b) { return !ids.has(b.id); });
    var signature = C.BADGES.length + ':' + earned.map(function (b) { return b.id; }).join(',');
    if (card.dataset.badgeSignature === signature) return;
    card.dataset.badgeSignature = signature;
    $('chapter-badge-count').textContent = '已获得 ' + earned.length + ' / ' + C.BADGES.length;
    $('chapter-badge-empty').hidden = earned.length > 0;
    $('chapter-badge-more').hidden = earned.length <= 6;
    $('chapter-badge-more-label').textContent = '更多已获得（' + Math.max(0, earned.length - 6) + '）';
    $('chapter-badge-locked-label').textContent = '未获得（' + pending.length + '） · 按课程查看';
    locked.hidden = !pending.length;

    function badgeItem(b, isEarned) {
      return '<div class="badge-item' + (isEarned ? ' earned' : '') + '">' +
        '<div class="badge-ico">' + escapeHtml(b.icon) + '</div>' +
        '<div class="badge-name">' + escapeHtml(b.name) + '</div>' +
        '<div class="badge-desc">' + escapeHtml(b.desc) + '</div></div>';
    }
    $('badges-grid').innerHTML = earned.slice(0, 6).map(function (b) { return badgeItem(b, true); }).join('');
    $('chapter-badge-more-grid').innerHTML = earned.slice(6).map(function (b) { return badgeItem(b, true); }).join('');

    var wrap = $('chapter-badge-courses');
    var opened = new Set(Array.from(wrap.querySelectorAll('details[open]')).map(function (d) { return d.dataset.course; }));
    wrap.textContent = '';
    function renderCourses() {
      if (!locked.open || !pending.length || wrap.childElementCount) return;
      var courseByBadge = new Map(C.UNITS.map(function (u) { return [u.badgeId, u.courseId]; }));
      var groups = [{ id: '', title: '通用成就' }].concat(C.COURSES);
      var grouped = new Map(groups.map(function (g) { return [g.id, []]; }));
      pending.forEach(function (b) { (grouped.get(courseByBadge.get(b.id)) || grouped.get('')).push(b); });
      groups.forEach(function (g) {
        var items = grouped.get(g.id);
        if (!items.length) return;
        var details = document.createElement('details');
        details.className = 'outfit-locked profile-fold-group';
        details.dataset.course = g.id;
        details.open = opened.has(g.id);
        var summary = document.createElement('summary');
        summary.textContent = g.title + '（' + items.length + '）';
        var grid = document.createElement('div');
        grid.className = 'badges-grid';
        function renderGroup() {
          if (details.open && !grid.childElementCount) {
            grid.innerHTML = items.map(function (b) { return badgeItem(b, false); }).join('');
          }
        }
        details.append(summary, grid);
        details.addEventListener('toggle', renderGroup);
        renderGroup();
        wrap.append(details);
      });
    }
    locked.ontoggle = renderCourses;
    renderCourses();
  }


  /* ===== 学习会员：独立于 XP，按学习证据免费解锁 ===== */
  var study = global.MathStudyMembership;
  function ensureCoursesLevels(ids, done) {
    var C = global.MathCurriculum;
    var left = ids.filter(function (id) { return id && C.getCourse(id) && !C.isLevelsReady(id); });
    if (!left.length || typeof C.ensureLevels !== 'function') { done(true); return; }
    var pending = left.length, ok = true;
    left.forEach(function (id) {
      C.ensureLevels(id, function (err) {
        if (err || !C.isLevelsReady(id)) ok = false;
        if (--pending === 0) done(ok);
      });
    });
  }
  function studyRequiredCourses(st) {
    var C = global.MathCurriculum, ids = new Set(), data = st.studyMembership;
    if (data.plan && data.plan.unit) {
      var u = C.getUnitById(data.plan.unit);
      if (u) ids.add(u.courseId);
    }
    Object.keys(data.skills || {}).forEach(function (skill) {
      var cid = C.getCourseIdOfSkill(skill);
      if (cid) ids.add(cid);
    });
    return Array.from(ids);
  }
  function updateStudyChoices(source) {
    var C = global.MathCurriculum, p = Storage.get().studyMembership.plan;
    var course = $('study-course'), unit = $('study-unit'), level = $('study-level');
    function fill(el, values, selected) {
      el.replaceChildren();
      values.forEach(function (v) { el.add(new Option(v[1],v[0])); });
      if (values.some(function (v) { return v[0] === selected; })) el.value = selected;
    }
    var chosen = p && C.getUnitById(p.unit);
    if (!source) {
      fill(course, C.COURSES.map(function (c) { return [c.id,c.title]; }), chosen && chosen.courseId);
      $('study-minutes').value = String(p ? p.minutes : 10);
      $('study-view').value = p ? p.view : 'quest';
    }
    if (source !== 'unit') {
      fill(unit,C.UNITS.filter(function (u) { return u.courseId === course.value && (u.levels.length || Number(u.levelCount) > 0); })
        .map(function (u) { return [u.id,u.title]; }), !source && chosen && chosen.id);
    }
    var actual = C.getUnitById(unit.value);
    var picked = !source && p && p.level;
    function fillLevels() {
      fill(level,[['','整章 · 优先练薄弱处']].concat(actual ? (actual.levels || []).filter(function (l) { return !l.isBoss; })
        .map(function (l) { return [l.id,l.title]; }) : []), picked);
    }
    if (actual && !C.isLevelsReady(actual.courseId) && typeof C.ensureLevels === 'function') {
      var expectCourse = course.value, expectUnit = unit.value;
      fillLevels();
      C.ensureLevels(actual.courseId, function (err) {
        if (err || !C.isLevelsReady(actual.courseId)) return;
        if ($('study-course').value !== expectCourse || $('study-unit').value !== expectUnit) return;
        fillLevels();
      });
    } else fillLevels();
  }
  function challengeStudyTopics(st) {
    var list = [], used = new Set();
    global.MathCurriculum.UNITS.forEach(function (u) {
      if (list.length >= 4) return;
      var levels = u.levels || [];
      for (var i = 0; i < levels.length; i++) {
        var l = levels[i];
        var skill = (l.skills || []).find(function (s) {
          var v = st.studyMembership.skills[s];
          return !used.has(s) && v && v.answers.length >= 2;
        });
        if (skill) { list.push({unit:u, skill:skill, level:l}); used.add(skill); break; }
      }
    });
    return list;
  }
  function getStudyRoute(st) {
    var p = st.studyMembership.plan, C = global.MathCurriculum;
    var u = p && C.getUnitById(p.unit);
    if (!u) return null;
    var l = p.level && (u.levels || []).find(function (v) { return v.id === p.level && !v.isBoss; });
    var today = Storage.todayStr(), dayNumber = study.routeDay(p.since || today,today);
    return {p:p, unit:u, key:l ? 'l_'+l.id : 'u_'+u.id, dayNumber:dayNumber,
      items:study.practiceSteps(st.studyMembership,u,l,today,dayNumber)};
  }
  function renderStudyMembership(st) {
    var s = study.summary(st.studyMembership), p = st.studyMembership.plan;
    $('study-member-status').textContent = s.unlocked ? '已开通 · ' + s.points + ' 分' : s.points + ' / ' + study.target + ' 分';
    $('study-member-progress').value = Math.min(s.points,study.target);
    $('study-member-note').textContent = s.unlocked ? '已免费开通，不扣积分，也不设到期。' :
      '再得 ' + (study.target - s.points) + ' 分自动开通。免费，不用领取。';
    $('study-plan-settings').hidden = !s.unlocked;
    if (!s.unlocked) return;
    var config = p ? JSON.stringify(p) : '';
    if ($('study-course').options.length === 0 || renderStudyMembership.config !== config) {
      renderStudyMembership.config = config;
      updateStudyChoices();
    }
    var route = getStudyRoute(st), topics = challengeStudyTopics(st);
    $('study-assess').hidden = $('study-begin').hidden = !route || !route.items.length;
    $('study-challenge').hidden = topics.length < 3;
    $('study-challenge-tip').textContent = topics.length < 3 ? '掌握来自 3 个不同章节的知识点，就能开始跨章节挑战。' :
      (topics.length + ' 个章节可挑战 · 不计排名，独立全对可获称号。');
    var panel = $('study-plan-preview');
    panel.replaceChildren();
    if (!route || !route.items.length) return;
    var today = st.studyMembership.done[route.key] === Storage.todayStr();
    var heading = document.createElement('p');
    var lead = route.items[0];
    heading.className = 'study-route-heading';
    heading.textContent = '第 ' + route.dayNumber + ' / 7 天 · ' + (today ? '今日已完成 · 可继续巩固' : '今日优先 · ') +
      (today ? '「' + lead.level.title + '」' : '「' + lead.level.title + '」' +
        (lead.priority === 0 ? '（先补错题）' : lead.priority === 3 || lead.priority === 4 ? '（巩固复习）' : ''));
    panel.append(heading);
    var list = document.createElement('ol');
    ['第 1 天：先测一测，或直接看讲解并开始练习。',
      '第 2–3 天：优先复练卡住的知识点。',
      '第 4–6 天：按答题结果补新内容，已掌握的先略过。',
      '第 7 天：回练薄弱点，核对是否能独立做对。'].forEach(function (line) {
      var li = document.createElement('li'); li.textContent = line; list.append(li);
    });
    panel.append(list);
  }
  var studyStarting = false;
  async function startPersonalStudy(mode) {
    if (studyStarting) return;
    var st = Storage.get();
    if (!study.summary(st.studyMembership).unlocked) return;
    var C = global.MathCurriculum, E = global.MathEngine, route = getStudyRoute(st);
    var challenge = mode === 'challenge', diagnostic = mode === 'diagnostic';
    if (!challenge && (!route || !route.items.length)) return;
    var topics = challenge ? challengeStudyTopics(st) : route.items;
    if (challenge && topics.length < 3) return;
    var count = challenge ? topics.length : diagnostic ? 3 : ({5:3,10:5,15:8})[route.p.minutes];
    var planView = st.studyMembership.plan && st.studyMembership.plan.view;
    if (!challenge) {
      // Repeat the weakest point before introducing more topics; for short sessions keep it narrow.
      var active = topics.slice(0, diagnostic ? 3 : Math.max(1,Math.floor(count/2)));
      topics = Array.from({length:count},function (_,i) { return active[i % active.length]; });
    }
    studyStarting = true;
    var button = $(challenge ? 'study-challenge' : diagnostic ? 'study-assess' : 'study-begin');
    button.disabled = true;
    try {
      var courses = Array.from(new Set(topics.map(function (t) { return C.getCourseIdOfSkill(t.skill); })));
      for (var cid of courses) {
        if (!cid) continue;
        if (!C.isCourseReady(cid)) {
          await new Promise(function (resolve) { C.ensureCourse(cid,resolve); });
          if (!C.isCourseReady(cid)) throw new Error('课程未加载');
        }
        if (!C.isLevelsReady(cid)) {
          await new Promise(function (resolve) { C.ensureLevels(cid,resolve); });
          if (!C.isLevelsReady(cid)) throw new Error('关卡未加载');
        }
      }
      if (activeTab !== 'profile' || !$('play-overlay').hidden) return;
      var title = challenge ? '跨章节挑战' : diagnostic ? '学习诊断' : '专属学习 · ' + topics[0].level.title;
      var questions = topics.map(function (t) { return E.generateSkillQuestion(t.skill); });
      session = {mode:'personal', personalKind:mode, personalKey:!challenge && !diagnostic ? route.key : '',
        focus:planView === 'focus', level:{title:title}, unit:null, queue:questions,
        totalGoal:questions.length, answeredFirstPass:0, firstPassErrors:0, independentCount:0, correctCount:0,
        combo:0, startedAt:Date.now(), retrySkillsQueued:Object.create(null), beforeStudyOutfit:unlockedOutfit()};
      $('play-overlay').classList.toggle('study-focus',session.focus);
      $('play-overlay').hidden = false;
      updatePlayHeader();
      var lead = topics[0].level;
      if (!challenge && !diagnostic && lead.lesson && topics[0].priority < 3) {
        renderLessonCard(lead,route.unit);
        showPlayStage('stage-lesson');
      } else beginQuizPhase();
    } catch (_) { showToast('这组课程暂时未加载，请再试一次。'); }
    finally { studyStarting = false; button.disabled = false; }
  }

  function renderProfileProgress(st) {
    var cleared = Object.keys(st.completed).length;
    var perfect = Object.keys(st.completed).filter(function (k) { return st.completed[k].perfect; }).length;

    $('prof-streak').textContent = st.streak;
    $('prof-xp').textContent = st.xp;
    $('prof-cleared').textContent = cleared;
    $('prof-perfect').textContent = perfect;
    renderChapterBadges(global.MathCurriculum, st);
    renderStudyMembership(st);
  }

  /* 存档码导入：个人页按钮与损坏存档提示共用同一条 MQ1: 恢复路径 */
  function openImportModal(tipHtml) {
    openModal(
      '📥 导入存档码',
      '<p style="margin-top:0;font-size:13px;color:#64748b;">' +
        (tipHtml || '粘贴之前导出的 <code>MQ1:...</code> 存档码：') +
      '</p>' +
      '<textarea id="import-code-input" style="width:100%;height:110px;padding:10px;border:2px solid #cbd5e1;border-radius:12px;font-size:12px;" placeholder="MQ1:..."></textarea>' +
      '<button type="button" class="btn-3d btn-green full-btn" style="margin-top:10px;" id="btn-do-import">确认导入</button>'
    );
    $('btn-do-import').addEventListener('click', function () {
      try {
        Storage.importCode($('import-code-input').value);
        closeModal();
        syncTopbar();
        renderProfileTab();
        showToast('✅ 进度恢复成功！');
      } catch (err) {
        showToast('❌ ' + err.message);
      }
    });
  }

  // 崩溃留下的坏档无法被本机解析，只能提示用户用之前复制的存档码找回进度。
  function renderCorruptSaveNotice() {
    var section = $('tab-profile');
    if (!section) return;
    var existing = $('profile-corrupt-note');
    var corrupt = '';
    try {
      corrupt = typeof Storage.corruptBackup === 'function' ? String(Storage.corruptBackup() || '') : '';
    } catch (e) {
      corrupt = '';
    }
    if (!corrupt) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }
    if (existing) return;

    var parked = true;
    try {
      if (typeof Storage.corruptParked === 'function') parked = Storage.corruptParked() !== false;
    } catch (e) {}
    var box = document.createElement('div');
    box.id = 'profile-corrupt-note';
    box.className = 'card';
    box.style.cssText = 'border:2px solid #f59e0b;background:#fffbeb;';
    box.innerHTML =
      '<h3 style="margin-top:0;">⚠️ 发现损坏的旧存档，可尝试恢复</h3>' +
      '<p class="backup-tip">' + (parked
        ? '上次退出时本机存档没有写完，原始内容已单独备份，不会被覆盖。'
        : '上次退出时本机存档没有写完，且本机空间不足无法另存备份；为保护原始内容，本次进度暂不写入本机，请先恢复或清除。') +
        '可粘贴之前复制的 <code>MQ1:...</code> 存档码恢复进度。</p>' +
      '<div class="backup-actions">' +
        '<button type="button" class="btn-3d btn-outline" id="btn-corrupt-import">用存档码恢复</button>' +
        '<button type="button" class="text-btn" id="btn-corrupt-dismiss">清除损坏备份</button>' +
      '</div>';
    var head = section.querySelector('.section-head');
    if (head && head.parentNode === section) head.parentNode.insertBefore(box, head.nextSibling);
    else section.insertBefore(box, section.firstChild);

    $('btn-corrupt-import').addEventListener('click', function () {
      Sound.tap();
      openImportModal('检测到损坏存档，粘贴之前导出的 <code>MQ1:...</code> 存档码：');
    });
    $('btn-corrupt-dismiss').addEventListener('click', function () {
      Sound.tap();
      try {
        Storage.dismissCorruptBackup();
      } catch (e) {}
      if (box.parentNode) box.parentNode.removeChild(box);
      showToast('已清除本机损坏备份');
    });
  }

  function renderProfileTab() {
    var st = Storage.get();
    if (study && study.summary(st.studyMembership).unlocked) {
      var needed = studyRequiredCourses(st).filter(function (id) { return !global.MathCurriculum.isLevelsReady(id); }).sort();
      if (needed.length) {
        var key = needed.join(',');
        if (renderProfileTab.pendingKey !== key) {
          renderProfileTab.pendingKey = key;
          ensureCoursesLevels(needed, function (ok) {
            if (renderProfileTab.pendingKey === key) renderProfileTab.pendingKey = '';
            if (ok && activeTab === 'profile') renderProfileTab();
          });
        }
      }
    }
    renderProfileProgress(st);
    renderCorruptSaveNotice();
    $('toggle-sound').checked = !!st.settings.sound;
    if ($('toggle-voiceover')) $('toggle-voiceover').checked = st.settings.voiceOver !== false;
    if ($('toggle-lesson-voice')) $('toggle-lesson-voice').checked = st.settings.lessonVoice !== false;
    $('toggle-unlimited-hearts').checked = !!st.settings.unlimitedHearts;
    $('toggle-skip-lesson').checked = !!st.settings.skipLessonOnReplay;

    renderOutfitOptions();
    renderCloudCard();
    renderFeedbackHistory();
  }

  /* ====== V5: 全平台统一邮箱账号云同步 ====== */
  var cloudSyncState = {
    version: null,
    syncing: false,
    lastSyncText: ''
  };

  function renderCloudCard() {
    var box = $('math-cloud-card');
    if (!box) return;
    var Auth = global.WorldCornerAuth;
    if (!Auth) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    var user = Auth.getCurrentUser();
    if (user && user.email) {
      box.innerHTML =
        '<h3>☁️ 统一账号云同步</h3>' +
        '<p class="backup-tip" style="margin-bottom:10px;">已登录：<strong>' + escapeHtml(user.email) + '</strong>' +
          (cloudSyncState.lastSyncText ? (' · ' + escapeHtml(cloudSyncState.lastSyncText)) : ' · 通关后自动云端备份') +
        '</p>' +
        '<div class="backup-btns">' +
          '<button type="button" class="btn-outline" id="btn-cloud-sync-now"' + (cloudSyncState.syncing ? ' disabled' : '') + '>' +
            (cloudSyncState.syncing ? '正在同步…' : '🔄 立即同步') +
          '</button>' +
          '<button type="button" class="btn-outline" id="btn-cloud-logout">退出账号</button>' +
        '</div>';
      var syncBtn = $('btn-cloud-sync-now');
      if (syncBtn) {
        syncBtn.addEventListener('click', function () {
          Sound.tap();
          syncMathWithCloud(true);
        });
      }
      var logoutBtn = $('btn-cloud-logout');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
          Sound.tap();
          Auth.logout().then(function () {
            cloudSyncState.version = null;
            cloudSyncState.lastSyncText = '';
            renderCloudCard();
            showToast('已退出账号，本地进度仍保留');
          });
        });
      }
    } else {
      box.innerHTML =
        '<h3>☁️ 邮箱登录 · 跨端云同步</h3>' +
        '<p class="backup-tip">用邮箱收 6 位验证码即可登录（自动注册），网页、安卓 App 与 iPhone 之间自动同步关卡进度，不登录也能正常闯关。</p>' +
        '<button type="button" class="btn-3d btn-green full-btn" id="btn-cloud-login">✉️ 邮箱验证码登录 / 同步进度</button>';
      var loginBtn = $('btn-cloud-login');
      if (loginBtn) {
        loginBtn.addEventListener('click', function () {
          Sound.tap();
          Auth.openModal({
            app: 'math',
            title: '数学冒险 · 邮箱云同步',
            subtitle: '输入常用邮箱收 6 位验证码，与世界一隅全平台账号互通',
            onSuccess: function () {
              syncMathWithCloud(true);
            }
          });
        });
      }
    }
  }

  async function pushMathToCloud(silent) {
    var Auth = global.WorldCornerAuth;
    if (!Auth || !Auth.getCurrentUser()) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      try { localStorage.setItem('wc_math_pending_sync', '1'); } catch (_) {}
      if (!silent) showToast('离线模式：进度已存本机，联网后自动同步');
      return false;
    }
    try {
      var res = await Auth.pushSync('math', Storage.get(), cloudSyncState.version);
      if (res && typeof res.version === 'number') cloudSyncState.version = res.version;
      try { localStorage.removeItem('wc_math_pending_sync'); } catch (_) {}
      cloudSyncState.lastSyncText = '刚刚已同步';
      renderCloudCard();
      if (global.MathLeague) global.MathLeague.synced();
      if (!silent) showToast('☁️ 进度已同步到云端！');
      return true;
    } catch (err) {
      if (err && err.status === 409 && err.serverState) {
        Storage.mergeFromCloud(err.serverState);
        cloudSyncState.version = typeof err.serverVersion === 'number' ? err.serverVersion : null;
        try {
          var retry = await Auth.pushSync('math', Storage.get(), cloudSyncState.version);
          if (retry && typeof retry.version === 'number') cloudSyncState.version = retry.version;
          cloudSyncState.lastSyncText = '刚刚已合并同步';
          syncTopbar();
          if (activeTab === 'review') renderReviewTab();
          renderMapTab();
          if ($('tab-profile').classList.contains('active')) {
            renderProfileProgress(Storage.get());
            renderOutfitOptions();
          }
          renderCloudCard();
          if (global.MathLeague) global.MathLeague.synced();
          if (!silent) showToast('☁️ 已合并云端与本地进度！');
          return true;
        } catch (_) {}
      } else {
        try { localStorage.setItem('wc_math_pending_sync', '1'); } catch (_) {}
        if (!silent) showToast('云同步暂未完成：' + ((err && err.message) || '网络异常'));
      }
    }
    return false;
  }

  async function syncMathWithCloud(showFeedback) {
    var Auth = global.WorldCornerAuth;
    if (!Auth || !Auth.getCurrentUser() || cloudSyncState.syncing) return;
    cloudSyncState.syncing = true;
    renderCloudCard();
    try {
      var pulled = await Auth.pullSync('math');
      if (pulled && pulled.state) {
        Storage.mergeFromCloud(pulled.state);
        syncTopbar();
        if (activeTab === 'review') renderReviewTab();
        renderMapTab();
        if ($('tab-profile').classList.contains('active')) {
          renderProfileProgress(Storage.get());
          renderOutfitOptions();
        }
      }
      cloudSyncState.version = pulled && typeof pulled.version === 'number' ? pulled.version : 0;
      return await pushMathToCloud(!showFeedback);
    } catch (err) {
      if (showFeedback) {
        showToast('云同步失败：' + ((err && err.message) || '请稍后重试'));
      }
    } finally {
      cloudSyncState.syncing = false;
      renderCloudCard();
    }
  }

  /* ====== V4.1: 用户反馈与题目纠错 ====== */
  var FB_KEY = 'wc_math_feedback_v1';
  var FB_DRAFT_KEY = 'wc_math_feedback_draft_v1';
  var feedbackDraft = null;
  var feedbackInFlight = false;
  var MATH_TELEMETRY_EP = 'https://site.worldcorner.xyz/api/analytics/collect';

  function trackMathEvent(eventName, meta) {
    try {
      if (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/i.test(location.hostname)) return;
      var sid = '';
      try {
        sid = sessionStorage.getItem('wc_math_sid');
        if (!sid) {
          sid = (Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 24);
          sessionStorage.setItem('wc_math_sid', sid);
        }
      } catch (_) {}
      var params = new URLSearchParams(location.search);
      var src = params.get('from') || params.get('utm_source') || params.get('src') || '';
      var refHost = '';
      if (document.referrer) {
        try {
          var rh = new URL(document.referrer).hostname.toLowerCase();
          if (rh && !/(^|\.)worldcorner\.xyz$/.test(rh)) refHost = rh;
        } catch (_) {}
      }
      var shell = global.Capacitor ? 'android_apk' : ((global.navigator.standalone || (global.matchMedia && global.matchMedia('(display-mode: standalone)').matches)) ? 'ios_pwa' : 'web');
      var body = JSON.stringify({
        app: 'math',
        event: eventName,
        path: location.pathname || '/math/',
        sid: sid,
        device: global.innerWidth <= 768 ? 'mobile' : 'desktop',
        shell: shell,
        lang: 'zh',
        src: src,
        ref_host: refHost,
        meta: meta || {}
      });
      if (navigator.sendBeacon && navigator.sendBeacon(MATH_TELEMETRY_EP, new Blob([body], { type: 'text/plain;charset=UTF-8' }))) return;
      fetch(MATH_TELEMETRY_EP, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: body,
        keepalive: true
      }).catch(function () {});
    } catch (_) {}
  }
  global.wcMathTrack = trackMathEvent;

  function loadFeedbackList() {
    try {
      var raw = global.localStorage.getItem(FB_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveFeedbackItem(item) {
    var list = loadFeedbackList();
    list.unshift(item);
    if (list.length > 20) list = list.slice(0, 20);
    try { global.localStorage.setItem(FB_KEY, JSON.stringify(list)); } catch (e) {}
    renderFeedbackHistory();
  }

  function renderFeedbackHistory() {
    var wrap = $('feedback-history-list');
    if (!wrap) return;
    var list = loadFeedbackList();
    $('profile-feedback-history').hidden = !list.length;
    if (list.length === 0) {
      wrap.innerHTML = '';
      return;
    }
    wrap.innerHTML = list.slice(0, 5).map(function (it) {
      return (
        '<div class="fb-hist-item">' +
          '<div class="fb-hist-head"><span>' + escapeHtml(it.category) + '</span><span>' + escapeHtml(it.time) + '</span></div>' +
          '<div>' + escapeHtml(it.text) + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function openFeedbackModal(defaultCategory) {
    var cats = ['🐛 题目纠错', '💡 功能建议', '🗺️ 3D/2D 地图', '📚 想学的新章节'];
    var activeCat = defaultCategory || cats[0];
    var ctxLine = '';
    if (session && session.currentQ && !$('play-overlay').hidden) {
      var cleanQ = global.MathEngine.mathPlainText(session.currentQ.promptHtml).replace(/\s+/g, ' ').trim();
      ctxLine = '当前关卡：' + (session.level ? session.level.title : '') + ' | 题干：' + cleanQ.slice(0, 80);
    } else {
      var st = Storage.get();
      ctxLine = '当前进度：已通 ' + Object.keys(st.completed).length + ' 关 · 视图：' + (st.settings.mapView || '3d') + ' · 屏幕：' + window.innerWidth + '×' + window.innerHeight;
    }

    try {
      feedbackDraft = feedbackDraft || JSON.parse(global.localStorage.getItem(FB_DRAFT_KEY) || 'null');
    } catch (_) {}
    var restored = feedbackDraft && typeof feedbackDraft.text === 'string' &&
      typeof feedbackDraft.context === 'string' && cats.indexOf(feedbackDraft.category) !== -1;
    if (restored) {
      activeCat = feedbackDraft.category;
      ctxLine = feedbackDraft.context;
    }

    var html =
      '<div class="fb-cat-row" id="fb-cat-row">' +
        cats.map(function (c) {
          return '<button type="button" class="fb-cat-btn' + (c === activeCat ? ' active' : '') + '" data-cat="' + escapeHtml(c) + '">' + escapeHtml(c) + '</button>';
        }).join('') +
      '</div>' +
      '<div class="fb-ctx-preview">📌 自动附带上下文：' + escapeHtml(ctxLine) + '</div>' +
      '<p class="backup-tip">提交需登录。已验证邮箱仅供开发者跟进，不会公开。</p>' +
      '<textarea id="fb-text" class="fb-textarea" maxlength="300" aria-label="反馈内容" placeholder="写下你遇到的问题或建议（最多 300 字）"></textarea>' +
      '<button type="button" class="btn-3d btn-green full-btn" id="btn-fb-submit">提交反馈</button>' +
      '<p id="fb-status" role="status" aria-live="polite" hidden></p>';

    openModal('📮 用户反馈与题目纠错', html);

    $('fb-cat-row').querySelectorAll('.fb-cat-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Sound.tap();
        activeCat = btn.getAttribute('data-cat');
        $('fb-cat-row').querySelectorAll('.fb-cat-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
      });
    });

    var field = $('fb-text');
    var submit = $('btn-fb-submit');
    var status = $('fb-status');
    if (restored) field.value = feedbackDraft.text;
    function setStatus(message) {
      status.textContent = message;
      status.hidden = !message;
    }

    submit.addEventListener('click', async function () {
      if (feedbackInFlight) {
        setStatus('上一条反馈正在提交，请稍候。');
        return;
      }
      var content = (field.value || '').trim();
      if (!content) {
        setStatus('请先填写反馈内容。');
        field.focus();
        return;
      }
      var previous = feedbackDraft;
      var data = {
        category: activeCat, text: content.slice(0, 300),
        context: ctxLine.slice(0, 200),
        time: new Date().toLocaleString('zh-CN', { hour12: false })
      };
      var same = previous && previous.category === data.category && previous.text === data.text && previous.context === data.context;
      data.requestId = same && previous.requestId || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (n) {
        return (Number(n) ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> Number(n) / 4).toString(16);
      });
      feedbackDraft = data;
      var savedOnDevice = false;
      try {
        global.localStorage.setItem(FB_DRAFT_KEY, JSON.stringify(data));
        savedOnDevice = true;
      } catch (_) {}

      feedbackInFlight = true;
      submit.disabled = true;
      field.readOnly = true;
      var categoryButtons = Array.from($('fb-cat-row').querySelectorAll('.fb-cat-btn'));
      categoryButtons.forEach(function (button) { button.disabled = true; });
      submit.textContent = '提交中…';
      setStatus('');
      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 12000);
      try {
        var Auth = global.WorldCornerAuth;
        if (!Auth || !Auth.submitMathFeedback) throw new Error('feedback transport unavailable');
        var response = await Auth.submitMathFeedback({
          requestId: data.requestId, category: data.category, text: data.text, context: data.context
        }, controller.signal);
        if (response.status === 401 && $('btn-fb-submit') === submit) {
          closeModal();
          Auth.openModal({
            app: 'math', title: '登录后提交反馈', submitLabel: '登录并返回反馈',
            subtitle: '登录后会回到反馈草稿，开发者可通过验证过的邮箱联系你。',
            onSuccess: function () {
              if (feedbackDraft) openFeedbackModal(feedbackDraft.category);
            }
          });
          return;
        }
        if (response.status === 429) {
          setStatus('近 24 小时提交已满 10 条，草稿仍在，可稍后再试。');
          submit.textContent = '重试提交';
          return;
        }
        if (!response.ok || response.data?.ok !== true) throw new Error('feedback not confirmed');
        feedbackDraft = null;
        try { global.localStorage.removeItem(FB_DRAFT_KEY); } catch (_) {}
        saveFeedbackItem({ category: data.category, text: data.text, time: data.time });
        if ($('btn-fb-submit') === submit) closeModal();
        else if ($('fb-text') && $('fb-text').value === data.text) $('fb-text').value = '';
        showToast('✅ 提交成功，后台已收到反馈。');
      } catch (_) {
        setStatus(savedOnDevice ? '未能确认收到，内容已保存在本机，可重试。' : '未能确认收到，请保留此窗口并重试。');
        submit.textContent = '重试提交';
      } finally {
        clearTimeout(timer);
        feedbackInFlight = false;
        submit.disabled = false;
        field.readOnly = false;
        categoryButtons.forEach(function (button) { button.disabled = false; });
      }
    });
  }

  /* ====== 闯关主流程 ====== */
  function showPlayStage(stageId) {
    if (global.WCMathTiming) global.WCMathTiming(stageId.slice(6));
    ['stage-lesson', 'stage-quiz', 'stage-complete', 'stage-out-of-hearts'].forEach(function (id) {
      $(id).hidden = (id !== stageId);
    });
  }

  function updatePlayHeader() {
    var st = Storage.get();
    $('play-hearts-num').textContent = st.settings.unlimitedHearts ? '∞' : st.hearts;
    if (!session) return;
    var total = Math.max(1, session.totalGoal);
    var comboEl = $('quiz-combo-tag');
    if (session.combo >= 2) {
      comboEl.textContent = '🔥 ' + session.combo + ' 连击';
      comboEl.hidden = false;
    } else {
      comboEl.hidden = true;
    }

    var done = Math.min(total, session.answeredCount || 0);
    if (session.mode === 'review') {
      total = Math.max(1, session.reviewSkillCount);
      done = session.resolvedSkills.length;
    }
    $('play-progress-fill').style.width = Math.round((done / total) * 100) + '%';
  }

  function startLevel(levelId, retried) {
    var C = global.MathCurriculum;
    var E = global.MathEngine;
    var st = Storage.get();
    var unit = C.getUnitByLevelId(levelId);
    if (!unit) return;
    var level = C.getLevelById(levelId);

    // 课程正文与关卡索引分别按需加载（core 随首屏就绪）
    if (!C.isCourseReady(unit.courseId) || !C.isLevelsReady(unit.courseId) || !level) {
      if (retried) { showToast('课程加载失败，请检查网络后再试'); return; }
      showToast('正在加载课程内容…');
      var finish = function () {
        if (C.isCourseReady(unit.courseId) && C.isLevelsReady(unit.courseId) && C.getLevelById(levelId)) {
          startLevel(levelId, true);
        } else {
          showToast('课程加载失败，请检查网络后再试');
        }
      };
      if (!C.isCourseReady(unit.courseId)) {
        C.ensureCourse(unit.courseId, function (err) {
          if (err || !C.isCourseReady(unit.courseId)) {
            showToast('课程加载失败，请检查网络后再试');
            return;
          }
          if (!C.isLevelsReady(unit.courseId) && typeof C.ensureLevels === 'function') C.ensureLevels(unit.courseId, finish);
          else finish();
        });
      } else {
        C.ensureLevels(unit.courseId, finish);
      }
      return;
    }

    if (!st.settings.unlimitedHearts && st.hearts <= 0) {
      $('play-overlay').hidden = false;
      $('hearts-mascot').innerHTML = mascotSvg('encourage');
      showPlayStage('stage-out-of-hearts');
      updatePlayHeader();
      return;
    }

    var questions = E.generateLevelQuestions(level);
    trackMathEvent('lesson_start', { levelId: level.id, title: level.title });
    session = {
      mode: 'level',
      level: level,
      unit: unit,
      queue: questions,
      totalGoal: questions.length,
      answeredFirstPass: 0,
      firstPassErrors: 0,
      correctCount: 0,
      combo: 0,
      startedAt: Date.now(),
      currentQ: null,
      userAnswer: null,
      checked: false,
      retrySkillsQueued: {}
    };

    $('play-overlay').hidden = false;
    updatePlayHeader();

    var alreadyCleared = !!st.completed[level.id];
    if (alreadyCleared && st.settings.skipLessonOnReplay) {
      beginQuizPhase();
    } else {
      renderLessonCard(level, unit);
      showPlayStage('stage-lesson');
    }
  }

  function makeReviewVariant(skillId) {
    var E=global.MathEngine, Study=global.MathStudyMembership;
    var known=Storage.reviewFingerprints(skillId), q=E.generateSkillQuestion(skillId);
    if(!Study||!Study.fingerprint)return q;
    for(var i=0;i<16&&known.indexOf(Study.fingerprint(q))!==-1;i++)q=E.generateSkillQuestion(skillId);
    return q;
  }

  function queueReviewFollowUp(q) {
    var skill = q._reviewSkill || q.skillId;
    if (session.queue.some(function (pending) {
      return (pending._reviewSkill || pending.skillId) === skill;
    })) return;
    var next = makeReviewVariant(skill);
    var Study = global.MathStudyMembership;
    // If the question bank cannot supply a new variant, preserve progress without a loop.
    if (Study && Storage.reviewFingerprints(skill).indexOf(Study.fingerprint(next)) !== -1) return;
    next._reviewSkill = skill;
    next._reviewLevelTitle = q._reviewLevelTitle;
    next._isRetry = true;
    session.queue.push(next);
    session.totalGoal += 1;
  }
  function startReviewSession() {
    var E = global.MathEngine;
    var st = Storage.get();
    var mistakes = (st.mistakes || []).slice();
    if (mistakes.length === 0) return;
    if (typeof Storage.reviewSchedule === 'function') {
      mistakes.sort(function (a, b) {
        var sa = Storage.reviewSchedule(a.skillId);
        var sb = Storage.reviewSchedule(b.skillId);
        if (sa.isDue !== sb.isDue) return sa.isDue ? -1 : 1;
        return (sa.dueAt || 0) - (sb.dueAt || 0);
      });
    }

    // 错题可能来自尚未加载的课程，先把它加载好再出题（失败时最多重试几次）
    var pendingCourse = null;
    mistakes.slice(0, 5).forEach(function (m) {
      var cid = global.MathCurriculum.getCourseIdOfSkill(m.skillId);
      if (cid && !pendingCourse && (!global.MathCurriculum.isCourseReady(cid) || !global.MathCurriculum.isLevelsReady(cid))) pendingCourse = cid;
    });
    startReviewSession._tries = (startReviewSession._tries || 0) + 1;
    if (pendingCourse) {
      if (startReviewSession._tries > 6) { showToast('课程加载失败，请检查网络后再试'); return; }
      showToast('正在加载错题所属课程…');
      var C = global.MathCurriculum;
      if (!C.isCourseReady(pendingCourse)) {
        C.ensureCourse(pendingCourse, function (err) {
          if (!err && C.isCourseReady(pendingCourse) && !C.isLevelsReady(pendingCourse) && typeof C.ensureLevels === 'function') {
            C.ensureLevels(pendingCourse, function () { startReviewSession(); });
          } else startReviewSession();
        });
      } else {
        C.ensureLevels(pendingCourse, function () { startReviewSession(); });
      }
      return;
    }
    startReviewSession._tries = 0;

    var picked = mistakes.slice(0, 5);
    var questions = picked.map(function (m) {
      var q = makeReviewVariant(m.skillId);
      q._reviewSkill = m.skillId;
      q._reviewLevelTitle = m.levelTitle;
      return q;
    });

    session = {
      mode: 'review',
      level: { id: 'review', title: '错题特训', isBoss: false },
      unit: null,
      queue: questions,
      totalGoal: questions.length,
      answeredFirstPass: 0,
      firstPassErrors: 0,
      correctCount: 0,
      combo: 0,
      startedAt: Date.now(),
      currentQ: null,
      userAnswer: null,
      checked: false,
      resolvedSkills: [],
      reviewSkillCount: picked.length,
      reviewAnswered: 0
    };

    $('play-overlay').hidden = false;
    updatePlayHeader();
    beginQuizPhase();
  }

  function mountPrismInside(container) {
    if (!container || !global.MathSandboxAnim || typeof global.MathSandboxAnim.mountPrismWidget !== 'function') return;
    var marker = container.querySelector('[data-prism-sides]');
    if (marker) {
      global.MathSandboxAnim.mountPrismWidget(container, Number(marker.getAttribute('data-prism-sides')));
    }
  }

  function renderLessonCard(level, unit) {
    var les = level.lesson;
    var qCount = session && session.totalGoal ? session.totalGoal : 4;
    var canAppendPractice = session && (session.mode === 'level' || (session.mode === 'personal' && session.personalKind === 'practice'));
    $('btn-start-quiz').textContent = session && session.mode === 'personal' ? '明白了，开始练习' : '明白了，开始闯关！';
    $('lesson-kicker').textContent = (unit ? unit.title + ' · ' : '') + '第 ' + level.index + ' 关' + (level.isBoss ? ' · 🏆 BOSS 试炼' : '');
    $('lesson-title').textContent = level.icon + ' ' + level.title;
    var ov = $('lesson-overview-bar');
    if (ov) {
      ov.textContent = '📌 本关学什么：' + (level.title || '核心概念') + ' · ' + (canAppendPractice ? '基础题 ' + qCount + ' 道；答错后可能追加同类练习' : '共 ' + qCount + ' 题') + ' · 看完下方原理即可开始闯关';
    }
    $('lesson-mascot').innerHTML = mascotSvg('happy');
    $('lesson-intro').classList.remove('adv-speaking');
    $('lesson-intro').innerHTML = les.intro;
    var visEl = $('lesson-visual');
    if (visEl) {
      if (les.visualHtml) {
        visEl.innerHTML = les.visualHtml;
        visEl.hidden = false;
        mountPrismInside(visEl);
        var graph = visEl.querySelector('[data-advanced-graph]');
        if (graph && global.MathAdvancedExplore) global.MathAdvancedExplore.mountGraph(graph);
      } else {
        visEl.innerHTML = '';
        visEl.hidden = true;
      }
    }
    $('lesson-formula').innerHTML = les.formulaHtml + (les.notationHtml || '');
    $('lesson-example').innerHTML =
      '<div class="ex-head">✏️ ' + escapeHtml(les.exampleTitle || '看一个例子') + '</div>' +
      les.exampleSteps.map(function (s) {
        return '<div style="margin-bottom:4px;">' + s + '</div>';
      }).join('');
    $('lesson-tip').innerHTML = '💡 ' + les.tip;
    ['lesson-intro', 'lesson-formula', 'lesson-example', 'lesson-tip'].forEach(function (id) {
      global.MathEngine.typesetFractions($(id));
    });
    var animBtn = $('btn-lesson-anim');
    if (animBtn && global.MathSandboxAnim) {
      var matchedId = global.MathSandboxAnim.matchForContext({ unit: unit, level: level });
      if (!matchedId) {
        // 本关没有真正匹配的沙盘动画：藏起按钮，不把人带到无关的动画
        animBtn.hidden = true;
        animBtn.onclick = null;
      } else {
        animBtn.hidden = false;
        animBtn.onclick = function () {
          Sound.tap();
          global.MathSandboxAnim.open(matchedId, { unit: unit, level: level });
        };
      }
    }
    var speechBar = $('lesson-speech-bar');
    if (speechBar && global.MathSandboxAnim && typeof global.MathSandboxAnim.bindLessonSpeech === 'function') {
      var sentences = [les.intro, les.formulaHtml].concat(les.exampleSteps || []).concat([les.tip]);
      global.MathSandboxAnim.bindLessonSpeech(speechBar, sentences, function () {
        return Storage.get().settings.lessonVoice !== false;
      }, level && level.id);
    }
  }

  function beginQuizPhase() {
    if (global.MathSandboxAnim && typeof global.MathSandboxAnim.stopSpeech === 'function') {
      global.MathSandboxAnim.stopSpeech();
    }
    showPlayStage('stage-quiz');
    nextQuestion();
  }

  function nextQuestion() {
    if (global.MathScratchpad) global.MathScratchpad.reset();
    if (global.MathForumEntry) global.MathForumEntry.reset();
    if (global.MathRetryInsight) global.MathRetryInsight.reset();
    if (global.MathPeerHints) global.MathPeerHints.reset();
    $('feedback-drawer').hidden = true;
    $('quiz-hint-box').hidden = true;
    $('quiz-footer').hidden = false;

    if (!session || session.queue.length === 0) {
      finishSession();
      return;
    }

    var q = session.queue.shift();
    session.currentQ = q;
    session.userAnswer = null;
    session.checked = false;
    session.lastWasWrong = false;
    session.questionAssisted = false;

    updatePlayHeader();

    $('quiz-type-tag').textContent = q._isRetry ? (session.mode === 'level' ? '🔁 关末加练题' : session.mode === 'personal' ? '🔁 加练题' : '🔁 错题再战') : (q.typeLabel || '互动练习');
    $('btn-quiz-hint').hidden = !q.hint;
    $('quiz-prompt').innerHTML = q.promptHtml;

    var vis = $('quiz-visual');
    if (q.visualHtml) {
      vis.innerHTML = q.visualHtml;
      vis.hidden = false;
      mountPrismInside(vis);
    } else {
      vis.innerHTML = '';
      vis.hidden = true;
    }

    $('math-keypad').hidden = (q.type !== 'keypad');
    var checkBtn = $('btn-check-answer');
    checkBtn.disabled = true;

    renderQuestionInteract(q);
    global.MathEngine.typesetFractions($('quiz-prompt'));
    if (q.type !== 'match') $('quiz-interact').querySelectorAll('button').forEach(global.MathEngine.typesetFractions);
    $('quiz-scroll').scrollTop = 0;
  }

  /* ====== 5 种互动题型渲染器 ====== */
  function renderQuestionInteract(q) {
    var box = $('quiz-interact');
    box.innerHTML = '';

    if (q.type === 'choice') {
      var grid = document.createElement('div');
      grid.className = 'choice-grid' + (q.twoCol ? ' two-col' : '');
      var letters = ['A', 'B', 'C', 'D'];
      q.options.forEach(function (opt, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.innerHTML = '<span class="choice-idx">' + letters[idx] + '</span><span>' + opt.labelHtml + '</span>';
        btn.addEventListener('click', function () {
          if (session.checked) return;
          Sound.tap();
          grid.querySelectorAll('.choice-btn').forEach(function (b) { b.classList.remove('selected'); });
          btn.classList.add('selected');
          session.userAnswer = opt.value;
          $('btn-check-answer').disabled = false;
        });
        grid.appendChild(btn);
      });
      box.appendChild(grid);
      return;
    }

    if (q.type === 'keypad') {
      session.userAnswer = '';
      var wrap = document.createElement('div');
      wrap.className = 'keypad-display-wrap';
      wrap.innerHTML =
        '<div class="keypad-display empty" id="keypad-display">' +
          '<span id="keypad-value">' + escapeHtml(q.placeholder || '请用下方数学小键盘输入') + '</span>' +
          (q.unit ? '<span class="keypad-unit">' + escapeHtml(q.unit) + '</span>' : '') +
        '</div>';
      var note = document.createElement('div');
      note.id = 'keypad-note';
      note.className = 'keypad-note';
      note.setAttribute('role', 'status');
      wrap.appendChild(note);
      global.MathEngine.configureKeypad($('math-keypad'), 'data-key', q);
      box.appendChild(wrap);
      return;
    }

    if (q.type === 'visual_bar') {
      var total = q.totalCells || 10;
      var stepVal = q.cellStepValue || 10;
      var unitLbl = q.unitLabel || '%';
      session.userAnswer = 0;

      var cols = total <= 10 ? 5 : 10;
      var vwrap = document.createElement('div');
      vwrap.className = 'vbar-wrap';
      vwrap.innerHTML =
        '<div class="vbar-readout">' +
          '<span>点击格子涂色（共 ' + total + ' 格）</span>' +
          '<span class="val" id="vbar-val">0' + escapeHtml(unitLbl) + '</span>' +
        '</div>' +
        '<div class="vbar-cells" id="vbar-cells" style="grid-template-columns:repeat(' + cols + ',1fr)"></div>' +
        '<div class="vbar-controls">' +
          '<button type="button" class="vbar-step-btn" id="vbar-minus">− 1 格</button>' +
          '<button type="button" class="vbar-step-btn" id="vbar-plus">+ 1 格</button>' +
        '</div>';
      box.appendChild(vwrap);

      var cellsEl = $('vbar-cells');
      function paintBar(count) {
        count = Math.max(0, Math.min(total, count));
        session.userAnswer = count;
        $('vbar-val').textContent = (count * stepVal) + unitLbl + '（' + count + '/' + total + ' 格）';
        cellsEl.querySelectorAll('.vbar-cell').forEach(function (c, i) {
          c.classList.toggle('filled', i < count);
        });
        $('btn-check-answer').disabled = (count === 0);
      }

      for (var i = 0; i < total; i++) {
        (function (index) {
          var cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'vbar-cell';
          cell.setAttribute('aria-label', '第 ' + (index + 1) + ' 格');
          cell.addEventListener('click', function () {
            if (session.checked) return;
            Sound.tap();
            var nextCount = (session.userAnswer === index + 1) ? index : (index + 1);
            paintBar(nextCount);
          });
          cellsEl.appendChild(cell);
        })(i);
      }

      $('vbar-minus').addEventListener('click', function () {
        if (session.checked) return;
        Sound.tap();
        paintBar(session.userAnswer - 1);
      });
      $('vbar-plus').addEventListener('click', function () {
        if (session.checked) return;
        Sound.tap();
        paintBar(session.userAnswer + 1);
      });
      return;
    }

    if (q.type === 'number_line') {
      var min = typeof q.min === 'number' ? q.min : -6;
      var max = typeof q.max === 'number' ? q.max : 6;
      var span = max - min;
      var wrapNl = document.createElement('div');
      wrapNl.className = 'nline-wrap';
      wrapNl.innerHTML =
        '<div class="nline-readout" id="nline-readout">请点击下方刻度选出位置</div>' +
        '<svg class="nline-svg" id="nline-svg" viewBox="0 0 360 100"></svg>' +
        '<div class="nline-ticks-grid" id="nline-ticks"></div>';
      box.appendChild(wrapNl);

      function drawNumberLine(selectedVal) {
        var svg = $('nline-svg');
        var pad = 22;
        var w = 360 - pad * 2;
        function xOf(v) { return pad + ((v - min) / span) * w; }

        var parts = [];
        parts.push('<line x1="12" y1="56" x2="348" y2="56" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/>');
        parts.push('<polygon points="352,56 344,51 344,61" fill="#94a3b8"/>');
        parts.push('<polygon points="8,56 16,51 16,61" fill="#94a3b8"/>');

        for (var v = min; v <= max; v++) {
          var x = xOf(v);
          var isZero = v === 0;
          parts.push('<line x1="' + x + '" y1="' + (isZero ? 44 : 49) + '" x2="' + x + '" y2="' + (isZero ? 68 : 63) + '" stroke="' + (isZero ? '#1f2937' : '#64748b') + '" stroke-width="' + (isZero ? 3 : 2) + '"/>');
          if (v % 2 === 0 || span <= 10) {
            parts.push('<text x="' + x + '" y="84" text-anchor="middle" font-size="11" font-weight="' + (isZero ? '900' : '700') + '" fill="' + (isZero ? '#1f2937' : '#64748b') + '">' + v + '</text>');
          }
        }

        if (typeof q.startVal === 'number') {
          var sx = xOf(q.startVal);
          parts.push('<circle cx="' + sx + '" cy="56" r="7" fill="#ffc800" stroke="#b45309" stroke-width="2.5"/>');
          parts.push('<text x="' + sx + '" y="30" text-anchor="middle" font-size="11" font-weight="900" fill="#b45309">起点 ' + q.startVal + '</text>');
        }

        if (typeof selectedVal === 'number') {
          var tx = xOf(selectedVal);
          if (typeof q.startVal === 'number' && selectedVal !== q.startVal) {
            var sx2 = xOf(q.startVal);
            var midX = (sx2 + tx) / 2;
            parts.push('<path d="M ' + sx2 + ' 46 Q ' + midX + ' 14 ' + tx + ' 46" stroke="#1cb0f6" stroke-width="2.5" stroke-dasharray="4 3" fill="none"/>');
          }
          parts.push('<circle cx="' + tx + '" cy="56" r="9" fill="#1cb0f6" stroke="#ffffff" stroke-width="2.5"/>');
          parts.push('<text x="' + tx + '" y="20" text-anchor="middle" font-size="12" font-weight="900" fill="#0369a1">' + selectedVal + '</text>');
        }

        svg.innerHTML = parts.join('');
      }

      drawNumberLine(null);

      var ticksEl = $('nline-ticks');
      for (var t = min; t <= max; t++) {
        (function (val) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'nline-tick-btn';
          btn.textContent = String(val);
          btn.addEventListener('click', function () {
            if (session.checked) return;
            Sound.tap();
            ticksEl.querySelectorAll('.nline-tick-btn').forEach(function (b) { b.classList.remove('selected'); });
            btn.classList.add('selected');
            session.userAnswer = val;
            $('nline-readout').textContent = '已选择：' + val;
            drawNumberLine(val);
            $('btn-check-answer').disabled = false;
          });
          ticksEl.appendChild(btn);
        })(t);
      }
      return;
    }

    if (q.type === 'multi_select') {
      session.userAnswer = [];
      var mgrid = document.createElement('div');
      mgrid.className = 'choice-grid two-col multi-grid';
      q.options.forEach(function (opt, idx) {
        var mbtn = document.createElement('button');
        mbtn.type = 'button';
        mbtn.className = 'choice-btn multi-btn';
        mbtn.innerHTML = '<span class="choice-idx">' + String.fromCharCode(9312 + idx) + '</span><span>' + opt.labelHtml + '</span>';
        mbtn.addEventListener('click', function () {
          if (session.checked) return;
          Sound.tap();
          var pos = session.userAnswer.indexOf(opt.value);
          if (pos === -1) session.userAnswer.push(opt.value); else session.userAnswer.splice(pos, 1);
          mbtn.classList.toggle('selected', pos === -1);
          $('btn-check-answer').disabled = session.userAnswer.length === 0;
        });
        mgrid.appendChild(mbtn);
      });
      box.appendChild(mgrid);
      return;
    }

    if (q.type === 'match') {
      session.userAnswer = {};
      session.matchPick = null;
      var MATCH_COLORS = ['#1cb0f6', '#ff9600', '#ef4444', '#a560e8', '#14b8a6', '#ec4899'];
      var mwrap = document.createElement('div');
      mwrap.className = 'match-wrap';
      mwrap.innerHTML = '<div class="match-col" id="match-left"></div><div class="match-col" id="match-right"></div>' +
        '<div class="match-readout" id="match-readout"></div>';
      box.appendChild(mwrap);
      var pairs = session.userAnswer;

      function drawMatch() {
        var leftEl = $('match-left'), rightEl = $('match-right'), ro = $('match-readout');
        if (!leftEl || !rightEl) return;
        leftEl.innerHTML = ''; rightEl.innerHTML = '';
        var doneCount = Object.keys(pairs).length;
        function ownerOf(rightId) {
          for (var k = 0; k < q.left.length; k++) if (pairs[q.left[k].id] === rightId) return k;
          return -1;
        }
        q.left.forEach(function (item, i) {
          var rid = pairs[item.id];
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'match-item left' + (rid ? ' paired' : '') + (session.matchPick === item.id ? ' picking' : '');
          btn.style.setProperty('--pair', MATCH_COLORS[i % MATCH_COLORS.length]);
          btn.innerHTML = (rid ? '<span class="match-badge">' + String.fromCharCode(9312 + i) + '</span>' : '') + item.labelHtml;
          btn.addEventListener('click', function () {
            if (session.checked) return;
            Sound.tap();
            // 已配对的左项：点一下解除配对并立即重选
            if (rid) delete pairs[item.id];
            session.matchPick = (session.matchPick === item.id && !rid) ? null : item.id;
            drawMatch();
          });
          leftEl.appendChild(btn);
        });
        q.right.forEach(function (item) {
          var owner = ownerOf(item.id);
          var rbtn = document.createElement('button');
          rbtn.type = 'button';
          rbtn.className = 'match-item right' + (owner >= 0 ? ' paired' : '');
          if (owner >= 0) rbtn.style.setProperty('--pair', MATCH_COLORS[owner % MATCH_COLORS.length]);
          rbtn.innerHTML = (owner >= 0 ? '<span class="match-badge">' + String.fromCharCode(9312 + owner) + '</span>' : '') + item.labelHtml;
          rbtn.addEventListener('click', function () {
            if (session.checked || owner >= 0) return;
            if (!session.matchPick) { ro.textContent = '先点左边一项，再点右边对应项'; return; }
            Sound.tap();
            Object.keys(pairs).forEach(function (k) { if (pairs[k] === item.id) delete pairs[k]; });
            pairs[session.matchPick] = item.id;
            session.matchPick = null;
            drawMatch();
          });
          rightEl.appendChild(rbtn);
        });
        global.MathEngine.typesetFractions(mwrap);
        ro.textContent = doneCount === q.left.length ? '全部配对完成，点「检查」验证 ✅'
          : ('已配对 ' + doneCount + ' / ' + q.left.length + (session.matchPick ? ' · 再点右侧对应项' : ' · 点左侧一项开始'));
        $('btn-check-answer').disabled = doneCount !== q.left.length;
      }
      drawMatch();
      return;
    }

    if (q.type === 'point') {
      session.userAnswer = null;
      var pwrap = document.createElement('div');
      pwrap.className = 'point-wrap';
      pwrap.innerHTML = '<svg class="point-svg" id="point-svg" viewBox="0 0 300 300" role="img" aria-label="可点击的坐标网格"></svg>' +
        '<div class="point-readout" id="point-readout">点击格点标出位置</div>';
      box.appendChild(pwrap);

      function drawPoint(sel) {
        var svg = $('point-svg');
        if (!svg) return;
        var size = 300, pad = 20;
        var cell = (size - pad * 2) / Math.max(q.xMax - q.xMin, q.yMax - q.yMin);
        var ox = (size - cell * (q.xMax - q.xMin)) / 2, oy = (size - cell * (q.yMax - q.yMin)) / 2;
        var axisX = (q.xMin < 0 && q.xMax > 0) ? 0 : q.xMin;
        var axisY = (q.yMin < 0 && q.yMax > 0) ? 0 : q.yMin;
        function px(x) { return ox + (x - q.xMin) * cell; }
        function py(y) { return size - oy - (y - q.yMin) * cell; }
        var parts = [];
        var gx, gy;
        for (gx = q.xMin; gx <= q.xMax; gx++) parts.push('<path d="M' + px(gx) + ' ' + py(q.yMin) + ' V' + py(q.yMax) + '" stroke="#e2e8f0" stroke-width="1"/>');
        for (gy = q.yMin; gy <= q.yMax; gy++) parts.push('<path d="M' + px(q.xMin) + ' ' + py(gy) + ' H' + px(q.xMax) + '" stroke="#e2e8f0" stroke-width="1"/>');
        if (axisX === 0 && q.xMin < 0) parts.push('<path d="M' + px(0) + ' ' + py(q.yMin) + ' V' + py(q.yMax) + '" stroke="#475569" stroke-width="2"/>');
        if (axisY === 0 && q.yMin < 0) parts.push('<path d="M' + px(q.xMin) + ' ' + py(0) + ' H' + px(q.xMax) + '" stroke="#475569" stroke-width="2"/>');
        if (axisX === 0 && axisY === 0) (q.rings || []).forEach(function (rad) {
          parts.push('<circle cx="' + px(0) + '" cy="' + py(0) + '" r="' + (rad * cell) + '" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3"/>');
        });
        var stepN = Math.max(q.xMax - q.xMin, q.yMax - q.yMin) > 12 ? 2 : 1;
        for (gx = q.xMin; gx <= q.xMax; gx += stepN) {
          if (gx === axisX && axisX === 0) continue;
          parts.push('<text x="' + px(gx) + '" y="' + (py(axisY) + 13) + '" text-anchor="middle" font-size="10" fill="#64748b">' + gx + '</text>');
        }
        for (gy = q.yMin; gy <= q.yMax; gy += stepN) {
          if (gy === axisY && axisY === 0) continue;
          parts.push('<text x="' + (px(axisX) - 5) + '" y="' + (py(gy) + 4) + '" text-anchor="end" font-size="10" fill="#64748b">' + gy + '</text>');
        }
        q.marks.forEach(function (m) {
          parts.push('<circle cx="' + px(m.x) + '" cy="' + py(m.y) + '" r="5.5" fill="' + m.color + '" stroke="#fff" stroke-width="1.5"/>' +
            (m.label ? '<text x="' + (px(m.x) + 8) + '" y="' + (py(m.y) - 6) + '" font-size="12" font-weight="700" fill="#0f172a">' + escapeHtml(m.label) + '</text>' : ''));
        });
        if (sel) {
          parts.push('<circle cx="' + px(sel.x) + '" cy="' + py(sel.y) + '" r="14" fill="none" stroke="#1cb0f6" stroke-width="1.5" opacity=".5"/>' +
            '<circle cx="' + px(sel.x) + '" cy="' + py(sel.y) + '" r="7.5" fill="#1cb0f6" stroke="#fff" stroke-width="2.5"/>');
        }
        svg.innerHTML = parts.join('');
        svg.onclick = function (ev) {
          if (session.checked) return;
          var rect = svg.getBoundingClientRect();
          if (!rect.width) return;
          var k = size / rect.width;
          var cx = Math.round((ev.clientX - rect.left) * k);
          var cy = Math.round((ev.clientY - rect.top) * k);
          if (cx < px(q.xMin) - cell / 2 || cx > px(q.xMax) + cell / 2 || cy < py(q.yMax) - cell / 2 || cy > py(q.yMin) + cell / 2) return;
          var lx = Math.round((cx - ox) / cell + q.xMin);
          var ly = Math.round((size - cy - oy) / cell + q.yMin);
          lx = Math.max(q.xMin, Math.min(q.xMax, lx));
          ly = Math.max(q.yMin, Math.min(q.yMax, ly));
          Sound.tap();
          session.userAnswer = { x: lx, y: ly };
          drawPoint(session.userAnswer);
          $('point-readout').textContent = '已选择：(' + lx + ', ' + ly + ') · 可重新点击修改';
          $('btn-check-answer').disabled = false;
        };
      }
      drawPoint(null);
      return;
    }

    if (q.type === 'step_blocks') {
      session.userAnswer = [];
      var swrap = document.createElement('div');
      swrap.innerHTML =
        '<div class="blocks-answer-zone" id="blocks-answer-zone">' +
          '<div class="blocks-placeholder">' + (q.zonePrompt || '按正确解题顺序，依次点击下方步骤块 👇') + '</div>' +
        '</div>' +
        '<div class="blocks-bank" id="blocks-bank"></div>';
      box.appendChild(swrap);

      function renderBlocks() {
        var zone = $('blocks-answer-zone');
        var bank = $('blocks-bank');
        var picked = session.userAnswer;
        var required = q.answerOrder.length;
        var progress = document.createElement('div');
        progress.className = 'step-progress';
        progress.textContent = '已选 ' + picked.length + ' / ' + required + '，点已选项可撤回';

        if (picked.length === 0) {
          zone.innerHTML = '<div class="blocks-placeholder">' + (q.zonePrompt || '按正确解题顺序，依次点击下方步骤块 👇') + '</div>';
        } else {
          zone.innerHTML = '';
          picked.forEach(function (cid, idx) {
            var chip = q.chips.find(function (c) { return c.id === cid; });
            if (!chip) return;
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'step-chip in-answer';
            btn.innerHTML = '<span>' + (q.itemPrefix || '第 {n} 步：').replace('{n}', idx + 1) + chip.labelHtml + '</span><span>✕</span>';
            btn.addEventListener('click', function () {
              if (session.checked) return;
              Sound.tap();
              session.userAnswer = session.userAnswer.filter(function (id) { return id !== cid; });
              renderBlocks();
            });
            zone.appendChild(btn);
          });
        }

        zone.appendChild(progress);
        bank.innerHTML = '';
        q.chips.forEach(function (chip) {
          var used = picked.indexOf(chip.id) !== -1;
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'step-chip' + (used ? ' used' : '');
          btn.innerHTML = chip.labelHtml;
          btn.disabled = used || picked.length >= required;
          btn.addEventListener('click', function () {
            if (session.checked || used) return;
            Sound.tap();
            session.userAnswer.push(chip.id);
            renderBlocks();
          });
          bank.appendChild(btn);
        });

        global.MathEngine.typesetFractions(zone);
        global.MathEngine.typesetFractions(bank);
        $('btn-check-answer').disabled = picked.length !== required;
      }

      renderBlocks();
    }
  }

  /* ====== 小键盘输入处理 ====== */
  function handleKeypadPress(key) {
    if (!session || session.checked || !session.currentQ || session.currentQ.type !== 'keypad') return;
    Sound.tap();
    var cur = global.MathEngine.nextKeypadValue(String(session.userAnswer || ''), key, 15, session.currentQ);
    session.userAnswer = cur;
    var disp = $('keypad-display');
    var valEl = $('keypad-value');
    if (!disp || !valEl) return;
    var unit = disp.querySelector && disp.querySelector('.keypad-unit');
    if (unit) unit.hidden = cur.endsWith('%');
    var issue = global.MathEngine.keypadIssue(cur, session.currentQ);
    var note = $('keypad-note');
    if (note) note.textContent = cur ? issue : '';
    if (cur.length === 0) {
      disp.classList.add('empty');
      valEl.textContent = session.currentQ.placeholder || '请用下方数学小键盘输入';
      $('btn-check-answer').disabled = true;
    } else {
      disp.classList.remove('empty');
      global.MathEngine.renderKeypadValue(valEl, cur);
      $('btn-check-answer').disabled = !!issue;
    }
  }

  /* ====== 校验答案 + 多邻国反馈抽屉 + 错题回炉 ====== */
  function checkCurrentAnswer() {
    if (!session || session.checked || !session.currentQ) return;
    var q = session.currentQ;
    var res = global.MathEngine.checkAnswer(q, session.userAnswer);
    if (res.invalid) return;
    session.checked = true;
    if (session.mode === 'review') session.reviewAnswered += 1;
    var independent = !q._isRetry && !session.questionAssisted;
    if (!session.beforeStudyOutfit && !session.answeredFirstPass) session.beforeStudyOutfit = unlockedOutfit();
    var award = Storage.recordStudyAnswer(q,res.correct,independent);
    if (award) {
      session.studyPoints = (session.studyPoints || 0) + award.earned;
      session.studyUnlocked = session.studyUnlocked || award.unlocked;
    }
    if (res.correct && independent && session.mode === 'personal') session.independentCount++;

    session.answeredCount = (session.answeredCount || 0) + 1;
    if (!q._isRetry) {
      session.answeredFirstPass += 1;
    }

    var drawer = $('feedback-drawer');
    var nextBtn = $('btn-next-question');
    $('quiz-footer').hidden = true;
    $('math-keypad').hidden = true;

    if (res.correct) {
      session.correctCount += 1;
      session.combo += 1;
      Sound.correct(session.combo);

      var mastery = null;
      // A fresh retry without help counts for mastery, not for the separate learning-points rules.
      if (!session.questionAssisted && (session.mode === 'review' || session.mode === 'level') && global.MathStudyMembership) {
        var skill = q._reviewSkill || q.skillId;
        mastery = Storage.recordReviewCorrect(skill, global.MathStudyMembership.fingerprint(q));
        if (mastery && mastery.fresh) {
          session.reviewMasteryChanged = true;
          if (session.mode === 'review' && mastery.cleared) session.resolvedSkills.push(skill);
        }
      }

      if (session.mode === 'review' && ((mastery && !mastery.cleared) ||
          (session.questionAssisted && global.MathStudyMembership && Storage.get().mistakes.some(function (m) {
            return m.skillId === (q._reviewSkill || q.skillId);
          })))) {
        queueReviewFollowUp(q);
      }
      var praises = ['太棒了！', '漂亮，完全正确！', '思路很清晰！', '干得漂亮！'];
      drawer.className = 'feedback-drawer is-correct';
      $('feedback-ico').textContent = '✓';
      $('feedback-title').textContent = session.combo >= 3
        ? ('🔥 ' + session.combo + ' 连击！' + praises[session.combo % praises.length])
        : praises[session.correctCount % praises.length];
      $('feedback-detail').innerHTML = res.feedbackHtml || q.explanationHtml || '';
      global.MathEngine.typesetFractions($('feedback-detail'));
      if ($('btn-feedback-tutor')) $('btn-feedback-tutor').hidden = true;
      if (session.mode === 'review' && session.questionAssisted) {
        var assisted = document.createElement('p');
        assisted.textContent = '这道题使用了提示，不计入独立巩固。继续试一道同类型题。';
        $('feedback-detail').append(assisted);
      }
      if (mastery) {
        var progress = document.createElement('p');
        progress.textContent = mastery.cleared ? '已独立答对两道不同的题，自动移出错题本。' :
          '该知识点巩固 ' + mastery.count + '/2，继续独立做对一道不同的题。';
        $('feedback-detail').append(progress);
      }
      nextBtn.className = 'btn-3d btn-green full-btn';
      nextBtn.textContent = session.queue.length ? '继续' :
        (session.mode === 'review' && session.resolvedSkills.length < session.reviewSkillCount
          ? '查看练习进度 →' : '查看通关结算 →');
    } else {
      session.combo = 0;
      if (!q._isRetry) {
        session.firstPassErrors += 1;
      }
      session.lastWasWrong = true;
      Sound.wrong();
      if (session.mode !== 'personal') Storage.loseHeart();

      // 记入错题本；提前退出时也要保存本次巩固重置。
      if (session.mode === 'review' || session.mode === 'level') session.reviewMasteryChanged = true;
      var mistake = Storage.recordMistake(
        q._reviewSkill || q.skillId,
        q._reviewLevelTitle || (session.level && session.level.title) || '综合练习',
        q.promptHtml,
        global.MathEngine.mathPlainText(res.feedbackHtml || q.explanationHtml).slice(0, 110)
      );

      // 本关末尾自动追加一道同知识点重练题，只有实际追加时才提示。
      var addedPracticeRetry = false;
      if (session.mode === 'review') {
        queueReviewFollowUp(q);
      } else if (session.personalKind !== 'challenge' && session.personalKind !== 'diagnostic' && !session.retrySkillsQueued[q.skillId]) {
        session.retrySkillsQueued[q.skillId] = true;
        var retryQ = global.MathEngine.generateSkillQuestion(q.skillId);
        retryQ._isRetry = true;
        retryQ._reviewLevelTitle = q._reviewLevelTitle || (session.level && session.level.title);
        session.queue.push(retryQ);
        session.totalGoal += 1;
        addedPracticeRetry = session.mode === 'level' || (session.mode === 'personal' && session.personalKind === 'practice');
      }

      drawer.className = 'feedback-drawer is-wrong';
      $('feedback-ico').textContent = '!';
      $('feedback-title').textContent = '差一点点，看看解析：';
      $('feedback-detail').innerHTML = res.feedbackHtml || q.explanationHtml || '';
      global.MathEngine.typesetFractions($('feedback-detail'));
      if (mistake) {
        var recorded = document.createElement('p');
        recorded.className = 'mistake-record-status';
        recorded.textContent = mistake.saved
          ? (mistake.updated ? '已更新错题本：同一知识点合并记录，已放到最上方。' : '已记入错题本。')
          : '错题暂未能保存到本机，刷新后可能会丢失。';
        $('feedback-detail').append(recorded);
      }
      if (addedPracticeRetry) {
        var retryNotice = document.createElement('p');
        retryNotice.textContent = (session.mode === 'level' ? '关末已追加' : '已追加') + ' 1 道同类练习；还剩 ' + session.queue.length + ' 道题。';
        $('feedback-detail').append(retryNotice);
      }
      if ($('btn-feedback-tutor')) $('btn-feedback-tutor').hidden = false;
      nextBtn.className = 'btn-3d btn-red full-btn';
      nextBtn.textContent = '明白了，继续';
    }

    updatePlayHeader();
    syncTopbar();
    drawer.hidden = false;
    if (global.MathRetryInsight && res.correct &&
        (session.mode === 'review' || (session.mode === 'level' && q._isRetry)) &&
        (q._reviewSkill || q._isRetry)) {
      var insightSkill = q._reviewSkill || q.skillId;
      if (insightSkill) {
        if (!session.retryInsightSeen) session.retryInsightSeen = Object.create(null);
        if (!session.retryInsightSeen[insightSkill]) {
          session.retryInsightSeen[insightSkill] = true;
          global.MathRetryInsight.show(insightSkill, q, session);
        }
      }
    }
    if (global.MathForumEntry && session.mode === 'review' && !res.correct) {
      var skill = q._reviewSkill || q.skillId;
      global.MathForumEntry.question(global.MathCurriculum.getCourseIdOfSkill(skill),
        $('quiz-prompt').textContent, function () { return session && session.currentQ === q && !$('play-overlay').hidden; });
    }
    if (global.MathPeerHints && session.mode === 'review') {
      var activeSession = session;
      global.MathPeerHints.show(q._reviewSkill || q.skillId, res.correct, function () {
        return session === activeSession && session.currentQ === q && !$('play-overlay').hidden;
      });
    }
  }

  function proceedAfterFeedback() {
    var st = Storage.get();
    if (session.mode !== 'personal' && !st.settings.unlimitedHearts && st.hearts <= 0) {
      $('feedback-drawer').hidden = true;
      $('hearts-mascot').innerHTML = mascotSvg('encourage');
      showPlayStage('stage-out-of-hearts');
      return;
    }
    nextQuestion();
  }

  /* ====== 通关结算与撒花（含段位晋升检测） ====== */
  function finishSession() {
    if (!session || session.finished) return;
    session.finished = true;
    var W = global.MathWorld;
    var beforeXp = Storage.get().xp;
    var beforeRank = W ? W.getRankInfo(beforeXp).current : null;

    var elapsed = Date.now() - session.startedAt;
    var acc = session.answeredFirstPass > 0
      ? Math.round(((session.answeredFirstPass - session.firstPassErrors) / session.answeredFirstPass) * 100)
      : 100;
    if (session.mode === 'review' && session.reviewAnswered) {
      acc = Math.round(100 * session.correctCount / session.reviewAnswered);
    }
    acc = Math.max(0, Math.min(100, acc));
    var reviewPending = session.mode === 'review'
      ? session.reviewSkillCount - session.resolvedSkills.length : 0;
    $('btn-complete-done').textContent = session.mode === 'review' ? '返回错题本' : '返回闯关地图';

    var result;
    var priorOutfit = session.beforeStudyOutfit || unlockedOutfit();
    if (session.mode === 'personal') {
      var isChallenge = session.personalKind === 'challenge';
      var diagnostic = session.personalKind === 'diagnostic';
      var passed = isChallenge && session.answeredFirstPass === session.totalGoal && session.independentCount === session.totalGoal;
      Storage.completePersonalStudy(session.personalKey, passed ? session.totalGoal : 0);
      result = { xpEarned:0, xpNote:'', unlockedBadges:[] };
      $('complete-title').textContent = isChallenge ? (passed ? '🏆 跨章节挑战完成！' : '跨章节挑战结束') :
        diagnostic ? '学习诊断完成' : '今日专属练习完成！';
      $('complete-sub').textContent = isChallenge ? (passed ? '本次全对且未使用提示，可到我的装扮查看新称号。' : '独立全对才会获得称号，准备好再来。') :
        diagnostic ? '路线已根据答题结果调整，下次先练容易卡住的地方。' : '回到专属路线查看下一步，或调整学习重点。';
    } else if (session.mode === 'review') {
      result = reviewPending ? { xpEarned:0, xpNote:'', unlockedBadges:[] } : Storage.completeReviewSession(acc);
      $('complete-title').textContent = reviewPending ? '还有错题待巩固' : '错题特训完成！';
      $('complete-sub').textContent = reviewPending
        ? '已巩固 ' + session.resolvedSkills.length + ' 个知识点，另有 ' + reviewPending + ' 个留在错题本。'
        : '已巩固 ' + session.resolvedSkills.length + ' 个知识点，自动移出了错题本。';
    } else {
      result = Storage.completeLevel(
        session.level.id,
        acc,
        !!session.level.isBoss,
        session.unit ? session.unit.badgeId : null
      );
      justClearedLevelId = session.level.id;
      trackMathEvent('lesson_complete', { levelId: session.level.id, title: session.level.title, acc: acc });
      $('complete-title').textContent = acc === 100 ? '👑 满分通关！' : '🎉 关卡完成！';
      $('complete-sub').textContent = '「' + session.level.title + '」已掌握，继续向更高境界飞升！';
    }
    pushMathToCloud(true);

    var afterRank = W ? W.getRankInfo(Storage.get().xp).current : null;
    var rankUpEl = $('complete-rankup');
    if (beforeRank && afterRank && afterRank.tier > beforeRank.tier) {
      rankUpEl.textContent = '⚔️ 段位飞升！晋级 ' + afterRank.icon + ' ' + afterRank.name + ' · ' + afterRank.realm;
      rankUpEl.hidden = false;
    } else {
      rankUpEl.hidden = true;
    }

    $('complete-mascot').innerHTML = mascotSvg(reviewPending ? 'encourage' : 'celebrate');
    $('comp-xp').textContent = session.mode === 'personal' ? '专属学习' : '+' + result.xpEarned + ' 点经验';
    var points = $('complete-study-points');
    points.hidden = !session.studyPoints && !session.studyUnlocked;
    points.textContent = (session.studyPoints ? '+' + session.studyPoints + ' 学习积分' : '') +
      (session.studyUnlocked ? ' · 学习会员已自动开通！' : '');
    $('complete-open-study').hidden = !session.studyUnlocked && session.mode !== 'personal';
    $('comp-acc').textContent = acc + '%';
    var accLabel = $('comp-acc-label');
    if (accLabel) accLabel.textContent = session.mode === 'review' ? '本次答题正确率' : '首答正确率';
    var accNote = $('complete-accuracy-note');
    if (accNote) {
      var isReview = session.mode === 'review';
      var denominator = isReview ? session.reviewAnswered : session.answeredFirstPass;
      var numerator = isReview ? session.correctCount : session.answeredFirstPass - session.firstPassErrors;
      accNote.hidden = !denominator;
      accNote.textContent = denominator ? (numerator + '/' + denominator + (isReview ? '，含本次全部作答' : '，不含加练')) + '。' : '';
    }
    var rewardNote = $('complete-reward-note');
    if (rewardNote) {
      rewardNote.hidden = session.mode === 'personal' && !session.studyPoints && !session.studyUnlocked;
      rewardNote.textContent = session.mode === 'personal' || reviewPending ? '学习积分用于开通学习会员。' : '经验提升段位；学习积分用于开通学习会员。';
    }
    $('comp-time').textContent = formatDuration(elapsed);

    var noteEl = $('complete-xp-note');
    if (result.xpNote) {
      noteEl.textContent = result.xpNote;
      noteEl.hidden = false;
    } else {
      noteEl.hidden = true;
    }

    var fresh = unlockedOutfit().filter(function (item) {
      return !priorOutfit.some(function (old) { return old.slot === item.slot && old.id === item.id; });
    });
    renderCompleteOutfit(fresh);
    // A badge and a skin can unlock together; play only the highest milestone.
    var cue = fresh.some(function (item) { return item.slot === 'skin'; }) ? 'skin'
      : (fresh.length ? 'badge' : 'clear');
    if (!reviewPending) Sound.campaignComplete(cue);
    var badgeBox = $('complete-badge-unlock');
    var other = (result.unlockedBadges || []).filter(function (id) {
      return !fresh.some(function (item) { return item.slot === 'badge' && item.id === id; });
    });
    if (other.length) {
      var names = other.map(function (bid) {
        var b = global.MathCurriculum.getBadgeById(bid);
        return b ? (b.icon + ' ' + b.name) : bid;
      });
      badgeBox.textContent = '🏅 解锁新徽章：' + names.join('、');
      badgeBox.hidden = false;
    } else {
      badgeBox.hidden = true;
    }

    if (session.mode==='level' && activeTab==='map') renderMapTab();
    if (!reviewPending) spawnConfetti();
    showPlayStage('stage-complete');
    syncTopbar();
  }

  function spawnConfetti() {
    var layer = $('confetti-layer');
    layer.innerHTML = '';
    var colors = ['#58cc02', '#1cb0f6', '#ffc800', '#ff4b4b', '#a855f7'];
    for (var i = 0; i < 28; i++) {
      var p = document.createElement('span');
      p.className = 'confetti-piece';
      p.style.left = Math.round(Math.random() * 96) + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.6).toFixed(2) + 's';
      layer.appendChild(p);
    }
  }

  function closePlayOverlay() {
    if (global.MathScratchpad) global.MathScratchpad.reset();
    if (global.MathSandboxAnim && typeof global.MathSandboxAnim.stopSpeech === 'function') {
      global.MathSandboxAnim.stopSpeech();
    }
    var exitToast = '';
    var celebrateId = null;
    if (session && !session.finished) {
      if (session.reviewMasteryChanged) pushMathToCloud(true);
      if (session.mode === 'review') {
        exitToast = '已保留巩固进度，没巩固的题可回错题本继续。';
      } else if (session.mode === 'level') {
        exitToast = '本关未完成，下次从微课重新开始。退出不会退还已扣的心，通关后才结算经验。';
      }
    } else if (session && session.finished && session.mode === 'level' && justClearedLevelId) {
      celebrateId = justClearedLevelId;
      justClearedLevelId = null;
    }
    $('play-overlay').hidden = true;
    $('play-overlay').classList.remove('study-focus');
    session = null;
    syncTopbar();
    switchTab(activeTab);
    if (celebrateId && activeTab === 'map' && map3dCtrl && typeof map3dCtrl.celebrateLevel === 'function') {
      setTimeout(function () {
        if (map3dCtrl) map3dCtrl.celebrateLevel(celebrateId);
        showToast('✨ 岛屿灯塔已点亮！你的闯关改变了数学世界');
      }, 220);
    } else if (exitToast) {
      showToast(exitToast);
    }
  }

  var partyLoaderPromise = null;
  function ensurePartyLoaded() {
    if (global.MathPartyApp) return Promise.resolve(global.MathPartyApp);
    if (partyLoaderPromise) return partyLoaderPromise;
    var files = [
      'js/party/vo.js?v=84f02563',
      'js/party/ai-eggs.js?v=a32a77c4',
      'js/party/api.js?v=75681964',
      'js/party/party-app.js?v=bdbba291'
    ];
    partyLoaderPromise = files.reduce(function (chain, src) {
      return chain.then(function () {
        return new Promise(function (resolve, reject) {
          var s = document.createElement('script');
          s.src = src;
          s.onload = resolve;
          s.onerror = function () { reject(new Error('load failed: ' + src)); };
          document.body.appendChild(s);
        });
      });
    }, Promise.resolve()).then(function () {
      if (global.MathPartyApp && typeof global.MathPartyApp.init === 'function') {
        global.MathPartyApp.init();
      }
      return global.MathPartyApp;
    }).catch(function (err) {
      partyLoaderPromise = null;
      throw err;
    });
    return partyLoaderPromise;
  }

  /* ====== 事件绑定与启动 ====== */
  function bindEvents() {
    $('adv-tutor').onclick=function(){global.MathTutor.open();};
    var advanced = $('advanced-explore-entry');
    // advanced.js 按需加载：入口依据课程骨架立即显示，内容由 bindWarmup 自行加载，失败才隐藏。
    if (advanced && global.MathAdvancedExplore && global.MathCurriculum.getCourse('advanced')) {
      advanced.hidden = false;
      refreshAdvanced=global.MathAdvancedExplore.bindWarmup(advanced, function () {
        Storage.setSetting('mapCourse', 'advanced');
        renderMapTab();
        var bar = document.querySelector('.map-mode-bar');
        if (bar && bar.scrollIntoView) bar.scrollIntoView({block:'start'});
      }, startLevel, function () {
        advanced.hidden = true;
      });
    }
    if (global.MathScratchpad) global.MathScratchpad.bind($('btn-quiz-scratch'));
    var placementBtn = $('btn-placement-test');
    if (placementBtn && global.MathPlacement) {
      placementBtn.addEventListener('click', function () {
        Sound.tap();
        global.MathPlacement.open({
          onExploreAdvanced: advanced && !advanced.hidden ? function () {
            Sound.tap();
            advanced.open = true;
            var summary = advanced.querySelector('summary');
            if (summary) summary.focus({preventScroll:true});
            advanced.scrollIntoView({block:'start'});
            advanced.dispatchEvent(new Event('toggle'));
          } : null,
          onJumpLevel: function (levelId) {
            var unit = global.MathCurriculum.getUnitByLevelId(levelId);
            if (!unit || unit.courseId !== 'advanced') return;
            Storage.setSetting('mapCourse', unit.courseId);
            renderMapTab();
            startLevel(levelId);
          },
          onJumpCourse: function (courseId) {
            Storage.setSetting('mapCourse', courseId);
            renderMapTab();
            showToast('🎯 已为你切换至推荐起步课程');
          }
        });
      });
    }
    var reviewAI = $('btn-review-ai');
    if (reviewAI) reviewAI.addEventListener('click', function () {
      if (global.MathTutor) global.MathTutor.open();
    });
    document.querySelectorAll('.nav-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Sound.tap();
        switchTab(btn.getAttribute('data-target'));
      });
    });

    $('btn-hero-rank').addEventListener('click', function () {
      Sound.tap();
      switchTab('league');
    });

    $('btn-hero-league').addEventListener('click', function () {
      Sound.tap();
      switchTab('league');
    });

    document.querySelectorAll('.skin-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextSkin = btn.getAttribute('data-skin');
        Sound.tap();
        Storage.setSetting('mapSkin', nextSkin);
        renderMapTab();
        showToast(nextSkin === 'galaxy' ? '🌌 已切换至「星系远征」星图皮肤' : '🏔️ 已切换至「书山飞升」山水仙境皮肤');
      });
    });

    document.querySelectorAll('.view-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextView = btn.getAttribute('data-view');
        Sound.tap();
        hide3dPop();
        closeLayerSheet();
        $('map3d-shell').classList.remove('fullscreen');
        document.body.classList.remove('map3d-fullscreen-open');
        $('btn-3d-expand').textContent = '⛶';
        Storage.setSetting('mapView', nextView);
        renderMapTab();
      });
    });

    $('btn-3d-focus').addEventListener('click', function () {
      Sound.tap();
      closeLayerSheet();
      if (map3dCtrl) map3dCtrl.focusCurrent();
    });
    $('btn-3d-zoom-in').addEventListener('click', function () {
      Sound.tap();
      if (map3dCtrl) map3dCtrl.zoomBy(0.2);
    });
    $('btn-3d-zoom-out').addEventListener('click', function () {
      Sound.tap();
      if (map3dCtrl) map3dCtrl.zoomBy(-0.2);
    });
    $('btn-3d-reset').addEventListener('click', function () {
      Sound.tap();
      hide3dPop();
      closeLayerSheet();
      if (map3dCtrl) map3dCtrl.resetCamera();
    });
    $('btn-3d-expand').addEventListener('click', function () {
      Sound.tap();
      var shell = $('map3d-shell');
      shell.classList.toggle('fullscreen');
      var isFs = shell.classList.contains('fullscreen');
      document.body.classList.toggle('map3d-fullscreen-open', isFs);
      $('btn-3d-expand').textContent = isFs ? '✕' : '⛶';
      if (map3dCtrl) {
        requestAnimationFrame(function () { map3dCtrl.resize(); });
      }
    });
    if ($('btn-layer-sheet-close')) {
      $('btn-layer-sheet-close').addEventListener('click', function () {
        Sound.tap();
        closeLayerSheet();
      });
    }
    $('btn-pop3d-close').addEventListener('click', function () {
      Sound.tap();
      hide3dPop();
    });
    if ($('btn-pop3d-anim')) {
      $('btn-pop3d-anim').addEventListener('click', function () {
        Sound.tap();
        if (!global.MathSandboxAnim || !selected3dLevel) return;
        var ctx = { unit: selected3dLevel.meta && selected3dLevel.meta.unit, level: selected3dLevel.level };
        var id = global.MathSandboxAnim.matchForContext(ctx);
        global.MathSandboxAnim.open(id, ctx);
      });
    }
    if ($('btn-open-all-anims')) {
      $('btn-open-all-anims').addEventListener('click', function () {
        Sound.tap();
        if (!global.MathSandboxAnim) return;
        var nextLvl = getNextPlayableLevel();
        var unit = nextLvl && global.MathCurriculum ? global.MathCurriculum.getUnitByLevelId(nextLvl.id) : null;
        // “全部动画”是浏览入口：无匹配时默认打开第一个动画（只作初始选中页，不是按本关推荐）
        var firstId = global.MathSandboxAnim.list()[0].id;
        var id = global.MathSandboxAnim.matchForContext({ unit: unit, level: nextLvl }) || firstId;
        global.MathSandboxAnim.open(id, { unit: unit, level: nextLvl });
      });
    }
    $('btn-pop3d-play').addEventListener('click', function () {
      if (!selected3dLevel) return;
      var lvlId = selected3dLevel.level.id;
      Sound.tap();
      hide3dPop();
      closeLayerSheet();
      $('map3d-shell').classList.remove('fullscreen');
      document.body.classList.remove('map3d-fullscreen-open');
      $('btn-3d-expand').textContent = '⛶';
      startLevel(lvlId);
    });

    window.addEventListener('resize', function () {
      if (activeTab === 'map' && global.MathWorld) {
        if (map3dCtrl) map3dCtrl.resize();
        watchScrollFade($('course-rail'));
        watchScrollFade($('map3d-zones-hud'));
        var curSkinId = (Storage.get().settings && Storage.get().settings.mapSkin) || 'ascend';
        if (!$('path-container').hidden) {
          drawUnitTrails($('path-container'), global.MathWorld.getSkin(curSkinId));
        }
      }
    });

    $('btn-streak').addEventListener('click', function () {
      var st = Storage.get();
      showToast('已连续学习 ' + st.streak + ' 天，每天过 1 关就能续上火苗！');
    });
    $('btn-xp').addEventListener('click', function () {
      showToast('经验提升个人段位。真人榜按通关和满分计分，学习积分另算。');
    });
    $('btn-hearts').addEventListener('click', function () {
      var st = Storage.get();
      if (st.settings.unlimitedHearts) {
        showToast('当前已开启「无限生命自习模式」');
      } else if (st.hearts < 5) {
        Storage.refillHearts();
        syncTopbar();
        showToast('❤️ 已为你免费补满 5 颗红心！');
      } else {
        showToast('当前红心已满（5/5），可在成就页切换无限生命');
      }
    });

    $('btn-play-close').addEventListener('click', function () {
      Sound.tap();
      closePlayOverlay();
    });

    $('btn-start-quiz').addEventListener('click', function () {
      Sound.tap();
      beginQuizPhase();
    });

    $('btn-quiz-hint').addEventListener('click', function () {
      if (!session || !session.currentQ || !session.currentQ.hint) return;
      Sound.tap();
      session.questionAssisted = true;
      var box = $('quiz-hint-box');
      box.innerHTML = '💡 提示：' + session.currentQ.hint;
      global.MathEngine.typesetFractions(box);
      box.hidden = false;
    });

    if ($('btn-quiz-tutor')) {
      $('btn-quiz-tutor').addEventListener('click', function () {
        if (session) session.questionAssisted = true;
        Sound.tap();
        if (global.MathTutor) global.MathTutor.open();
      });
    }

    if ($('btn-quiz-report')) {
      $('btn-quiz-report').addEventListener('click', function () {
        Sound.tap();
        openFeedbackModal('🐛 题目纠错');
      });
    }

    if ($('btn-open-feedback')) {
      $('btn-open-feedback').addEventListener('click', function () {
        Sound.tap();
        openFeedbackModal('💡 功能建议');
      });
    }

    if ($('btn-feedback-tutor')) {
      $('btn-feedback-tutor').addEventListener('click', function () {
        Sound.tap();
        if (global.MathTutor) {
          global.MathTutor.open('我刚才这题做错了，请用循循善诱的方式帮我找出哪里想偏了，带我重新理解一下！');
        }
      });
    }

    $('math-keypad').addEventListener('click', function (e) {
      var btn = e.target.closest('.k-btn');
      if (!btn) return;
      handleKeypadPress(btn.getAttribute('data-key'));
    });

    // Physical keyboard shortcuts are scoped to the game, not an open sheet or its text fields.
    document.addEventListener('keydown', function (e) {
      if ($('play-overlay').hidden || !session || $('stage-quiz').hidden ||
          e.defaultPrevented || e.isComposing || e.keyCode === 229 ||
          e.ctrlKey || e.metaKey || e.altKey ||
          !$('tutor-backdrop').hidden || !$('modal-backdrop').hidden) return;
      var target = e.target;
      if (target && (target.isContentEditable ||
          (target.closest && target.closest('input, textarea, select, [role="textbox"]')))) return;
      if (e.key === 'Enter') {
        // Other focused controls keep native activation (hint, tutor, exit, check, continue).
        if (target && target.closest && target.closest('button, a[href], summary') &&
            !target.closest('.choice-btn, .k-btn')) return;
        if (!$('feedback-drawer').hidden || !$('btn-check-answer').disabled) {
          e.preventDefault();
          if (e.repeat) return;
          if (!$('feedback-drawer').hidden) proceedAfterFeedback();
          else checkCurrentAnswer();
        }
        return;
      }
      if (session.currentQ && session.currentQ.type === 'keypad' && !session.checked) {
        if (/^[0-9\-−－\/\.:%]$/.test(e.key)) {
          e.preventDefault();
          handleKeypadPress(e.key === '−' || e.key === '－' ? '-' : e.key);
        } else if (e.key === ' ' && (!target || !target.closest || !target.closest('button, a, summary'))) {
          e.preventDefault();
          handleKeypadPress('MIXED');
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          handleKeypadPress('BACK');
        }
      }
    });

    $('btn-check-answer').addEventListener('click', checkCurrentAnswer);
    $('btn-next-question').addEventListener('click', function () {
      if (session && session.queue.length) Sound.tap();
      proceedAfterFeedback();
    });
    $('complete-open-study').addEventListener('click', function () {
      closePlayOverlay();
      switchTab('profile');
      $('study-member-card').open = true;
      $('study-member-card').scrollIntoView({block:'start'});
    });
    $('study-course').addEventListener('change',function () { updateStudyChoices('course'); });
    $('study-unit').addEventListener('change',function () { updateStudyChoices('unit'); });
    $('study-build').addEventListener('click',function () {
      if (!Storage.setStudyPlan({unit:$('study-unit').value, level:$('study-level').value,
        minutes:Number($('study-minutes').value), view:$('study-view').value})) return;
      renderStudyMembership(Storage.get());
      pushMathToCloud(true);
    });
    $('study-begin').addEventListener('click',function () { startPersonalStudy('practice'); });
    $('study-assess').addEventListener('click',function () { startPersonalStudy('diagnostic'); });
    $('study-challenge').addEventListener('click',function () { startPersonalStudy('challenge'); });
    $('btn-complete-done').addEventListener('click', function () {
      Sound.tap();
      closePlayOverlay();
    });

    $('btn-refill-hearts').addEventListener('click', function () {
      Sound.tap();
      Storage.refillHearts();
      syncTopbar();
      updatePlayHeader();
      if (session && session.queue.length > 0) {
        showPlayStage('stage-quiz');
        nextQuestion();
      } else {
        closePlayOverlay();
      }
    });

    $('btn-enable-unlimited-now').addEventListener('click', function () {
      Sound.tap();
      Storage.setSetting('unlimitedHearts', true);
      Storage.refillHearts();
      syncTopbar();
      updatePlayHeader();
      showToast('已开启无限生命自习模式！');
      if (session && session.queue.length > 0) {
        showPlayStage('stage-quiz');
        nextQuestion();
      } else {
        closePlayOverlay();
      }
    });

    $('btn-hearts-exit').addEventListener('click', closePlayOverlay);

    $('btn-start-review').addEventListener('click', function () {
      Sound.tap();
      startReviewSession();
    });

    $('toggle-sound').addEventListener('change', function (e) {
      Storage.setSetting('sound', e.target.checked);
      Sound.setEnabled(e.target.checked);
      if (e.target.checked) Sound.tap();
    });

    if ($('toggle-voiceover')) {
      $('toggle-voiceover').addEventListener('change', function (e) {
        Storage.setSetting('voiceOver', e.target.checked);
        if (global.MathPartyVO) global.MathPartyVO.setEnabled(e.target.checked);
      });
    }
    if ($('toggle-lesson-voice')) {
      $('toggle-lesson-voice').addEventListener('change', function (e) {
        Storage.setSetting('lessonVoice', e.target.checked);
        if (!e.target.checked && global.MathSandboxAnim) global.MathSandboxAnim.stopSpeech();
      });
    }

    var openPartyBtn = $('btn-open-party');
    if (openPartyBtn) {
      openPartyBtn.addEventListener('click', function () {
        Sound.tap();
        if (global.MathPartyApp) {
          global.MathPartyApp.open({});
          return;
        }
        showToast('正在开启数学派对…');
        ensurePartyLoaded().then(function (app) {
          if (app) app.open({});
        }).catch(function () {
          showToast('派对组件加载失败，请检查网络');
        });
      });
    }

    $('toggle-unlimited-hearts').addEventListener('change', function (e) {
      Storage.setSetting('unlimitedHearts', e.target.checked);
      syncTopbar();
    });

    $('toggle-skip-lesson').addEventListener('change', function (e) {
      Storage.setSetting('skipLessonOnReplay', e.target.checked);
    });

    $('btn-export-save').addEventListener('click', function () {
      var code = Storage.exportCode();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () {
          showToast('✅ 存档码已复制到剪贴板！');
        }).catch(function () {
          openModal('💾 复制存档码', '<textarea style="width:100%;height:120px;font-size:12px;">' + escapeHtml(code) + '</textarea>');
        });
      } else {
        openModal('💾 复制存档码', '<textarea style="width:100%;height:120px;font-size:12px;">' + escapeHtml(code) + '</textarea>');
      }
    });

    $('btn-import-save').addEventListener('click', function () {
      openImportModal();
    });

    $('btn-reset-save').addEventListener('click', function () {
      openModal(
        '⚠️ 确认重置进度？',
        '<p style="margin-top:0;">这会清空通关记录、闯关经验、学习积分等本机进度，且无法撤销。</p>' +
        '<button type="button" class="btn-3d btn-red full-btn" id="btn-confirm-reset">确认清空全部进度</button>'
      );
      $('btn-confirm-reset').addEventListener('click', function () {
        Storage.reset();
        closeModal();
        syncTopbar();
        renderProfileTab();
        showToast('进度已重置');
      });
    });

    $('btn-modal-close').addEventListener('click', closeModal);
    $('modal-backdrop').addEventListener('click', function (e) {
      if (e.target === $('modal-backdrop')) closeModal();
    });
  }

  function init() {
    if (!global.MathCurriculum || !global.MathEngine) {
      document.body.innerHTML = '<div style="padding:24px;text-align:center;">题库模块加载失败，请刷新重试。</div>';
      return;
    }
    bindEvents();
    if (global.MathTutor && typeof global.MathTutor.init === 'function') {
      global.MathTutor.init({
        getContext: function () {
          var nextLvl = getNextPlayableLevel();
          if (session && session.currentQ && !$('play-overlay').hidden) {
            return {
              unitTitle: session.unit ? session.unit.title : '',
              levelTitle: session.level ? session.level.title : '',
              lessonFormula: session.level && session.level.lesson ? session.level.lesson.formulaHtml : '',
              question: session.currentQ,
              userAnswer: session.userAnswer,
              wasWrong: !!session.lastWasWrong
            };
          }
          return { nextLevelTitle: nextLvl ? nextLvl.title : '' };
        }
      });
    }
    syncTopbar();
    renderMapTab();
    renderCloudCard();
    trackMathEvent('pv', {});
    global.MathAppBridge = {
      getActiveTab: function () { return activeTab; },
      syncTopbar: syncTopbar,
      showToast: showToast,
      trackEvent: trackMathEvent,
      getCurrentUnitId: function () {
        var nextLvl = getNextPlayableLevel();
        var u = nextLvl && global.MathCurriculum ? global.MathCurriculum.getUnitByLevelId(nextLvl.id) : null;
        return (u && u.id) || 'u1_ratios';
      }
    };
    if (global.MathPartyApp && typeof global.MathPartyApp.init === 'function') {
      global.MathPartyApp.init();
    }
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('/math/sw.js', { scope: '/math/' }).then(function (reg) { if (reg && reg.update) reg.update(); }).catch(function () {});
    }
    global.addEventListener('online', function () {
      try {
        if (localStorage.getItem('wc_math_pending_sync') === '1') {
          pushMathToCloud(true);
        }
      } catch (_) {}
    });
    if (global.WorldCornerAuth) {
      global.addEventListener('wc-auth-change', function () {
        if (activeTab === 'league') renderLeagueTab();
        renderCloudCard();
      });
      global.WorldCornerAuth.getSession().then(function (u) {
        renderCloudCard();
        if (u) syncMathWithCloud(false);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
