/* 数学派对：主控制器（大厅 + 陪练冲刺 + 好友 1v1/2v2 房间 + 幽灵挑战 + 蛋蛋衣橱 + 糖果盲盒） */
(function (root) {
  'use strict';

  var initialized = false;
  var overlayEl = null;
  var bodyEl = null;
  var voBubbleTimer = null;

  var lobbyState = {
    tab: 'ai', // 'ai' | 'room' | 'ghost' | 'wardrobe'
    personaId: 'coach',
    unitId: 'u1_ratios',
    roomMode: '1v1',
    roomRated: false,
    room: null,
    pollTimer: null,
    leaderboardLadder: '1v1',
    leaderboardRows: null
  };

  var race = null;

  function isOnlineRace(active) {
    return active && (active.mode === 'pvp1v1' || active.mode === 'pvp2v2');
  }

  function isCurrentRace(active) {
    return race === active && !active.ended;
  }

  function advanceRaceAfter(delay) {
    var active = race;
    active.advanceTimer = setTimeout(function () {
      if (isCurrentRace(active)) showCurrentQuestion();
    }, delay);
  }

  function $(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function track(ev, meta) {
    if (root.MathAppBridge && typeof root.MathAppBridge.trackEvent === 'function') {
      root.MathAppBridge.trackEvent(ev, meta || {});
    }
  }

  function toast(msg) {
    if (root.MathAppBridge && typeof root.MathAppBridge.showToast === 'function') {
      root.MathAppBridge.showToast(msg);
    }
  }

  function syncAppUI() {
    if (root.MathAppBridge && typeof root.MathAppBridge.syncTopbar === 'function') {
      root.MathAppBridge.syncTopbar();
    }
  }

  function showVoSubtitle(text) {
    var el = $('party-vo-bubble');
    if (!el) return;
    el.textContent = '🦊 ' + text;
    el.hidden = false;
    clearTimeout(voBubbleTimer);
    voBubbleTimer = setTimeout(function () {
      el.hidden = true;
    }, 1600);
  }

  function ensureOverlay() {
    if (overlayEl) return;
    var div = document.createElement('div');
    div.id = 'party-overlay';
    div.className = 'party-overlay';
    div.hidden = true;
    div.innerHTML =
      '<div class="party-topbar">' +
        '<div class="party-topbar-left">' +
          '<button type="button" class="party-close-btn" id="btn-party-close" aria-label="退出数学派对">✕</button>' +
          '<span class="party-brand-title">🎉 数学派对</span>' +
        '</div>' +
        '<button type="button" class="party-candy-pill" id="btn-party-candy-pill">🍬 <span id="party-candy-stars">0</span></button>' +
      '</div>' +
      '<div class="party-vo-bubble" id="party-vo-bubble" hidden></div>' +
      '<div class="party-body" id="party-body"></div>';
    document.body.appendChild(div);
    overlayEl = div;
    bodyEl = $('party-body');

    $('btn-party-close').addEventListener('click', function () {
      root.MathSound.tap();
      if (race && !race.ended) {
        cleanupRace(true);
      }
      close();
    });

    $('btn-party-candy-pill').addEventListener('click', function () {
      root.MathSound.tap();
      if (race && !race.ended) return;
      lobbyState.tab = 'wardrobe';
      renderLobby();
    });
  }

  function updateCandyPill() {
    var p = root.MathStorage.getParty();
    var el = $('party-candy-stars');
    if (el) {
      el.textContent = p.candyPending > 0 ? (p.candyStars + ' · 待拆' + p.candyPending) : String(p.candyStars);
    }
  }

  function open(opts) {
    opts = opts || {};
    ensureOverlay();
    root.MathSound.unlock();
    root.MathPartyVO.unlock();
    root.MathPartyVO.preload();
    var st = root.MathStorage.get();
    root.MathPartyVO.setEnabled(st.settings.voiceOver !== false);
    root.MathPartyVO.setSubtitleHandler(showVoSubtitle);

    if (root.MathAppBridge && typeof root.MathAppBridge.getCurrentUnitId === 'function') {
      lobbyState.unitId = root.MathAppBridge.getCurrentUnitId() || 'u1_ratios';
    }
    overlayEl.hidden = false;
    updateCandyPill();
    track('party_lobby_enter', {});

    if (opts.ghostId) {
      lobbyState.tab = 'ghost';
      renderLobby();
      startRemoteGhost(opts.ghostId);
      return;
    }
    renderLobby();
  }

  function close() {
    stopRoomPoll();
    cleanupRace(false);
    if (overlayEl) overlayEl.hidden = true;
    if (root.WCMathTiming && root.MathAppBridge && root.MathAppBridge.getActiveTab) root.WCMathTiming(root.MathAppBridge.getActiveTab());
    root.MathPartyVO.stop();
    syncAppUI();
  }

  function stopRoomPoll() {
    if (lobbyState.pollTimer) {
      clearInterval(lobbyState.pollTimer);
      lobbyState.pollTimer = null;
    }
  }

  /* ====== 大厅渲染 ====== */
  function renderLobby() {
    if (root.WCMathTiming) root.WCMathTiming("party-lobby");
    if (bodyEl) {
      bodyEl.classList.remove('in-race');
      bodyEl.style.padding = '';
    }
    updateCandyPill();
    var st = root.MathStorage.get();
    var party = root.MathStorage.getParty();
    var Costumes = root.MathPartyCostumes;
    var curCostume = Costumes.getById(party.costumeId);
    if (!Costumes.isUnlocked(curCostume, st.xp, party)) curCostume = Costumes.COSTUMES[0];

    var subtabs = [
      { id: 'ai', label: '🤖 陪练冲刺' },
      { id: 'room', label: '⚔️ 好友 PK' },
      { id: 'ghost', label: '👻 幽灵挑战' },
      { id: 'wardrobe', label: '👕 衣橱盲盒' }
    ];

    var html =
      '<div class="party-subtabs">' +
      subtabs.map(function (t) {
        return '<button type="button" class="party-subtab ' + (lobbyState.tab === t.id ? 'active' : '') + '" data-ptab="' + t.id + '">' + t.label + '</button>';
      }).join('') +
      '</div>';

    if (lobbyState.tab !== 'wardrobe') {
      html +=
        '<div class="party-hero-card">' +
          '<div class="party-hero-avatar">' + Costumes.renderEggSvg(curCostume.id, 'happy') + '</div>' +
          '<div class="party-hero-meta">' +
            '<h3>' + esc(curCostume.name) + ' · ' + esc(root.MathWorld.getRankInfo(st.xp).current.name) + '</h3>' +
            '<p>今日派对经验：<strong>' + party.xpToday + ' / 30</strong> · 今日盲盒胜场：<strong>' + party.candyWinsToday + ' / 3</strong></p>' +
          '</div>' +
        '</div>';
    }

    if (lobbyState.tab === 'ai') {
      html += renderAiLobbySection();
    } else if (lobbyState.tab === 'room') {
      html += renderRoomLobbySection();
    } else if (lobbyState.tab === 'ghost') {
      html += renderGhostLobbySection(party);
    } else if (lobbyState.tab === 'wardrobe') {
      html += renderWardrobeSection(st, party);
    }

    bodyEl.innerHTML = html;
    bindLobbyEvents();
    // Redrawing the readiness state must not stop the guest from seeing the host start.
    if (lobbyState.tab === 'room' && lobbyState.room && lobbyState.room.state === 'waiting') {
      if (!lobbyState.pollTimer) startRoomLobbyPoll(lobbyState.room.roomId);
    } else {
      stopRoomPoll();
    }
  }

  function renderUnitSelectorHtml() {
    // 派对题库（ai-eggs.js 的题目池）目前按原来的 5 个单元准备；新课程的单元等题库接入后再开放
    var units = root.MathCurriculum.UNITS.filter(function (u) { return u.courseId === 'core'; });
    return '<div class="party-unit-select">' + units.map(function (u, i) {
      return '<button type="button" class="party-unit-chip ' + (lobbyState.unitId === u.id ? 'active' : '') + '" data-punit="' + u.id + '">第' + (i + 1) + '单元</button>';
    }).join('') + '</div>';
  }

  function renderAiLobbySection() {
    var personas = root.MathPartyAI.PERSONAS;
    var Costumes = root.MathPartyCostumes;
    var cards = personas.map(function (p) {
      var active = lobbyState.personaId === p.id;
      return (
        '<button type="button" class="party-persona-card ' + (active ? 'active' : '') + '" data-persona="' + p.id + '">' +
          '<div class="party-persona-svg">' + Costumes.renderEggSvg(p.costumeId, 'idle') + '</div>' +
          '<div class="party-persona-name">' + esc(p.name) + '</div>' +
          '<span class="party-persona-tag">' + esc(p.tag) + '</span>' +
          '<div class="party-persona-desc">' + esc(p.desc) + '</div>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="party-card">' +
        '<h4>1️⃣ 选择出题单元（8 题混编 · 5 种互动题型）</h4>' +
        renderUnitSelectorHtml() +
        '<h4>2️⃣ 选择陪练对手（本地零等待 · 随时开跑）</h4>' +
        '<div class="party-persona-grid">' + cards + '</div>' +
        '<button type="button" class="btn-3d btn-green full-btn" id="btn-start-ai-race">🚀 立刻开始陪练冲刺！</button>' +
      '</div>'
    );
  }

  function renderRoomLobbySection() {
    if (lobbyState.room) {
      var r = lobbyState.room;
      var Costumes = root.MathPartyCostumes;
      var mySlot = r.mySlot;
      var slotsHtml = (r.members || []).map(function (m) {
        var teamCls = m.team === 'red' ? 'red' : 'blue';
        var teamIcon = m.team === 'red' ? '🔥 红队' : '💧 蓝队';
        if (!m.occupied) {
          return '<div class="party-slot-box ' + teamCls + '"><div style="font-size:20px;">⏳</div><div><div style="font-weight:800;font-size:13px;">空位等待加入</div><div style="font-size:11px;color:#64748b;">' + teamIcon + '</div></div></div>';
        }
        return (
          '<div class="party-slot-box ' + teamCls + '">' +
            '<div style="width:40px;height:40px;flex-shrink:0;">' + Costumes.renderEggSvg(m.costumeId || 'S0', m.ready ? 'happy' : 'idle') + '</div>' +
            '<div style="min-width:0;">' +
              '<div style="font-weight:900;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(m.nickname) + (m.slot === mySlot ? ' (我)' : '') + '</div>' +
              '<div style="font-size:11px;color:#475569;">' + teamIcon + ' · ' + (m.ready ? '✅ 已准备' : '⌛ 准备中') + '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      var me = (r.members || []).find(function (m) { return m.slot === mySlot; });
      var allReady = (r.members || []).length === r.capacity && r.members.every(function (m) { return m.occupied && m.ready; });
      var isHost = mySlot === (r.hostSlot != null ? r.hostSlot : 0);

      return (
        '<div class="party-card">' +
          '<h4>' + (r.mode === '2v2' ? '👥 2v2 红蓝组队房' : '⚡ 1v1 好友单挑房') + (r.rated ? ' · 🏆 排位' : ' · 🎈 休闲') + '</h4>' +
          '<div class="party-room-code-big">' + esc(r.code || '----') + '</div>' +
          '<div style="display:flex;gap:8px;margin-bottom:10px;">' +
            '<button type="button" class="btn-3d btn-outline" style="flex:1;" id="btn-copy-room-code">📋 复制房间码</button>' +
            '<button type="button" class="btn-3d btn-outline" style="flex:1;" id="btn-leave-room">退出房间</button>' +
          '</div>' +
          '<div class="party-slots-grid">' + slotsHtml + '</div>' +
          '<div style="display:flex;gap:8px;">' +
            '<button type="button" class="btn-3d btn-blue" style="flex:1;" id="btn-toggle-ready">' + (me && me.ready ? '取消准备' : '✋ 准备好了') + '</button>' +
            (isHost ? '<button type="button" class="btn-3d btn-green" style="flex:1;" id="btn-host-start" ' + (allReady ? '' : 'disabled') + '>🚀 房主开赛</button>' : '') +
          '</div>' +
          (!isHost ? '<p style="margin:8px 0 0;font-size:12px;color:#64748b;text-align:center;">全员准备后由房主点击开赛，系统每 2 秒自动同步状态</p>' : '') +
        '</div>'
      );
    }

    var isLoggedIn = !!(root.WorldCornerAuth && root.WorldCornerAuth.getCurrentUser());
    var boardRowsHtml = '<p style="font-size:12px;color:#64748b;margin:6px 0 0;">加载周榜中…</p>';
    if (Array.isArray(lobbyState.leaderboardRows)) {
      if (lobbyState.leaderboardRows.length === 0) {
        boardRowsHtml = '<p style="font-size:12px;color:#64748b;margin:6px 0 0;">本周暂无排位战绩，快登录邮箱账号打响第一局！</p>';
      } else {
        boardRowsHtml = lobbyState.leaderboardRows.slice(0, 10).map(function (row, idx) {
          return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:13px;">' +
            '<span><strong>#' + (idx + 1) + '</strong> ' + esc(row.name || row.nickname || '小队') + '</span>' +
            '<span style="font-weight:800;color:#b45309;">' + (row.points || 0) + ' 分 · ' + (row.wins || 0) + ' 胜</span>' +
          '</div>';
        }).join('');
      }
    }

    return (
      '<div class="party-card">' +
        '<h4>🏠 创建好友 PK 房</h4>' +
        renderUnitSelectorHtml() +
        '<div style="display:flex;gap:8px;margin-bottom:8px;">' +
          '<button type="button" class="party-subtab ' + (lobbyState.roomMode === '1v1' ? 'active' : '') + '" style="flex:1;" data-rmode="1v1">⚡ 1v1 单挑</button>' +
          '<button type="button" class="party-subtab ' + (lobbyState.roomMode === '2v2' ? 'active' : '') + '" style="flex:1;" data-rmode="2v2">👥 2v2 组队狂飙</button>' +
        '</div>' +
        '<label style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:10px;">' +
          '<input type="checkbox" id="chk-room-rated" ' + (lobbyState.roomRated ? 'checked' : '') + (isLoggedIn ? '' : ' disabled') + '> ' +
          '<span>记入真人段位与 2v2 小队周榜' + (isLoggedIn ? '' : '（需在档案页邮箱登录解锁）') + '</span>' +
        '</label>' +
        '<button type="button" class="btn-3d btn-green full-btn" id="btn-create-room">✨ 生成 4 位房间码开房</button>' +
      '</div>' +
      '<div class="party-card">' +
        '<h4>🔑 输入 4 位房间码加入</h4>' +
        '<div style="display:flex;gap:8px;">' +
          '<input type="tel" inputmode="numeric" maxlength="4" id="input-room-code" placeholder="4位数字码" style="flex:1;padding:10px 12px;border:2px solid #cbd5e1;border-radius:12px;font-size:18px;font-weight:900;letter-spacing:4px;text-align:center;">' +
          '<button type="button" class="btn-3d btn-blue" id="btn-join-room">加入</button>' +
        '</div>' +
      '</div>' +
      '<div class="party-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<h4 style="margin:0;">🏆 本周排位榜</h4>' +
          '<div style="display:flex;gap:4px;">' +
            '<button type="button" class="party-unit-chip ' + (lobbyState.leaderboardLadder === '1v1' ? 'active' : '') + '" data-lb="1v1">1v1</button>' +
            '<button type="button" class="party-unit-chip ' + (lobbyState.leaderboardLadder === '2v2' ? 'active' : '') + '" data-lb="2v2">2v2</button>' +
            '<button type="button" class="party-unit-chip ' + (lobbyState.leaderboardLadder === 'squad' ? 'active' : '') + '" data-lb="squad">小队</button>' +
          '</div>' +
        '</div>' +
        boardRowsHtml +
      '</div>'
    );
  }

  function renderGhostLobbySection(party) {
    var ghosts = party.ghosts || [];
    var listHtml = ghosts.length === 0
      ? '<p style="font-size:13px;color:#64748b;margin:6px 0 0;">还没有本地幽灵蛋记录。先打一局陪练或好友 PK，结算页就能点「生成幽灵蛋」分享给朋友追赶！</p>'
      : ghosts.map(function (g, idx) {
          return '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f1f5f9;">' +
            '<div><div style="font-weight:800;font-size:13px;">👻 ' + esc(g.owner && g.owner.nick ? g.owner.nick : '我的幽灵蛋') + ' · ' + (g.result ? g.result.score : 0) + '分</div>' +
            '<div style="font-size:11px;color:#64748b;">答对 ' + (g.result ? g.result.correctCount : 0) + '/8 题 · 连击 ' + (g.result ? g.result.maxCombo : 0) + '</div></div>' +
            '<button type="button" class="btn-3d btn-blue" style="padding:6px 12px;font-size:12px;" data-local-ghost="' + idx + '">开跑追击</button>' +
          '</div>';
        }).join('');

    return (
      '<div class="party-card">' +
        '<h4>🔗 输入好友幽灵码挑战</h4>' +
        '<div style="display:flex;gap:8px;">' +
          '<input type="text" id="input-ghost-id" placeholder="输入幽灵ID或分享链接" style="flex:1;padding:10px 12px;border:2px solid #cbd5e1;border-radius:12px;font-size:13px;">' +
          '<button type="button" class="btn-3d btn-blue" id="btn-fetch-ghost">挑战</button>' +
        '</div>' +
      '</div>' +
      '<div class="party-card">' +
        '<h4>👻 本地幽灵录像库（最多保留 20 条）</h4>' +
        listHtml +
      '</div>'
    );
  }

  function renderWardrobeSection(st, party) {
    var Costumes = root.MathPartyCostumes;
    var cards = Costumes.COSTUMES.map(function (c) {
      var unlocked = Costumes.isUnlocked(c, st.xp, party);
      var perm = Costumes.isPermanent(c, st.xp, party);
      var equipped = party.costumeId === c.id;
      var tag = equipped ? '✅ 已穿戴' : (perm ? '点击穿戴' : (unlocked ? '⏳ 24h 试用中' : (c.hidden ? '🔒 隐藏成就' : ('🔒 ' + c.minXp + ' 点经验解锁'))));
      return (
        '<button type="button" class="party-costume-card ' + (equipped ? 'equipped' : '') + ' ' + (!unlocked ? 'locked' : '') + '" data-costume="' + c.id + '">' +
          '<div style="width:64px;height:64px;margin:0 auto;">' + Costumes.renderEggSvg(c.id, equipped ? 'happy' : 'idle') + '</div>' +
          '<div style="font-weight:900;font-size:14px;margin-top:4px;">' + esc(c.name) + '</div>' +
          '<div style="font-size:11px;font-weight:800;color:' + (equipped ? '#16a34a' : '#64748b') + ';margin:2px 0;">' + tag + '</div>' +
          '<div style="font-size:11px;color:#64748b;line-height:1.3;">' + esc(c.hidden && !perm ? '???（隐藏款：单局8题全对获胜解锁）' : c.desc) + '</div>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="party-card" style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border-color:#fbbf24;">' +
        '<h4>🍬 糖果盲盒罐（每日赢前 3 局各送 1 颗 · 免费零付费）</h4>' +
        '<p style="margin:0 0 8px;font-size:12px;color:#78350f;">概率公示：80% 开出星星糖（×1~3 颗收集），20% 开出未解锁皮肤 24 小时试用券！</p>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
          '<div><strong>⭐ 已收集星星糖：' + party.candyStars + '</strong><div style="font-size:12px;color:#92400e;">待拆盲盒：' + party.candyPending + ' 颗</div></div>' +
          '<button type="button" class="btn-3d btn-green" id="btn-open-candy-box" ' + (party.candyPending > 0 ? '' : 'disabled') + '>🎁 剥糖纸拆盲盒</button>' +
        '</div>' +
        '<div id="candy-box-result" style="margin-top:8px;font-size:13px;font-weight:800;color:#b45309;"></div>' +
      '</div>' +
      '<div class="party-card">' +
        '<h4>🥚 小狐蛋衣橱（8 款随段位免费解锁 · 点任意款可预览）</h4>' +
        '<div class="party-costume-grid">' + cards + '</div>' +
      '</div>'
    );
  }

  function bindLobbyEvents() {
    bodyEl.querySelectorAll('[data-ptab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.MathSound.tap();
        lobbyState.tab = btn.getAttribute('data-ptab');
        renderLobby();
        if (lobbyState.tab === 'room' && !lobbyState.room) loadLeaderboard();
      });
    });

    bodyEl.querySelectorAll('[data-punit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.MathSound.tap();
        lobbyState.unitId = btn.getAttribute('data-punit');
        renderLobby();
      });
    });

    bodyEl.querySelectorAll('[data-persona]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.MathSound.boing();
        lobbyState.personaId = btn.getAttribute('data-persona');
        renderLobby();
      });
    });

    var startAiBtn = $('btn-start-ai-race');
    if (startAiBtn) {
      startAiBtn.addEventListener('click', function () {
        root.MathSound.tap();
        startAiRace(lobbyState.personaId, lobbyState.unitId);
      });
    }

    bodyEl.querySelectorAll('[data-rmode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.MathSound.tap();
        lobbyState.roomMode = btn.getAttribute('data-rmode');
        renderLobby();
      });
    });

    var ratedChk = $('chk-room-rated');
    if (ratedChk) {
      ratedChk.addEventListener('change', function (e) {
        lobbyState.roomRated = !!e.target.checked;
      });
    }

    var createRoomBtn = $('btn-create-room');
    if (createRoomBtn) createRoomBtn.addEventListener('click', handleCreateRoom);

    var joinRoomBtn = $('btn-join-room');
    if (joinRoomBtn) joinRoomBtn.addEventListener('click', handleJoinRoom);

    var copyCodeBtn = $('btn-copy-room-code');
    if (copyCodeBtn && lobbyState.room) {
      copyCodeBtn.addEventListener('click', function () {
        var txt = '来「数学派对」组队冲刺！房间码：' + lobbyState.room.code;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { toast('✅ 房间码已复制！'); });
        } else {
          toast(txt);
        }
      });
    }

    var leaveRoomBtn = $('btn-leave-room');
    if (leaveRoomBtn) {
      leaveRoomBtn.addEventListener('click', function () {
        stopRoomPoll();
        lobbyState.room = null;
        renderLobby();
      });
    }

    var readyBtn = $('btn-toggle-ready');
    if (readyBtn && lobbyState.room) {
      readyBtn.addEventListener('click', function () {
        var my = (lobbyState.room.members || []).find(function (m) { return m.slot === lobbyState.room.mySlot; });
        root.MathPartyAPI.setReady(lobbyState.room.roomId, !(my && my.ready)).then(function (res) {
          lobbyState.room = Object.assign({}, lobbyState.room, res.room);
          renderLobby();
        }).catch(function (e) { toast('❌ ' + e.message); });
      });
    }

    var hostStartBtn = $('btn-host-start');
    if (hostStartBtn && lobbyState.room) {
      hostStartBtn.addEventListener('click', function () {
        root.MathPartyAPI.startRoom(lobbyState.room.roomId).then(function (res) {
          startOnlineRoomRace(res.room, res.question);
        }).catch(function (e) { toast('❌ ' + e.message); });
      });
    }

    bodyEl.querySelectorAll('[data-lb]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        lobbyState.leaderboardLadder = btn.getAttribute('data-lb');
        loadLeaderboard();
      });
    });

    bodyEl.querySelectorAll('[data-local-ghost]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-local-ghost'));
        var g = root.MathStorage.getParty().ghosts[idx];
        if (g) startGhostRace(g, true);
      });
    });

    var fetchGhostBtn = $('btn-fetch-ghost');
    if (fetchGhostBtn) {
      fetchGhostBtn.addEventListener('click', function () {
        var raw = ($('input-ghost-id').value || '').trim();
        var m = raw.match(/ghost=([a-zA-Z0-9_-]+)/);
        var gid = m ? m[1] : raw;
        if (!gid) { toast('请输入幽灵 ID'); return; }
        startRemoteGhost(gid);
      });
    }

    bodyEl.querySelectorAll('[data-costume]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-costume');
        var st = root.MathStorage.get();
        var party = root.MathStorage.getParty();
        var c = root.MathPartyCostumes.getById(cid);
        if (root.MathPartyCostumes.isUnlocked(c, st.xp, party)) {
          root.MathSound.boing();
          root.MathStorage.setPartyCostume(cid);
          track('party_costume_unlock', { costumeId: cid });
          toast('✅ 已换上「' + c.name + '」！');
          renderLobby();
        } else {
          root.MathSound.tap();
          toast(c.hidden ? '🔒 隐藏成就款：单局8题全对并获胜解锁！' : ('🔒 还差 ' + Math.max(0, c.minXp - st.xp) + ' 点经验解锁，也可以拆糖果盲盒抽 24h 试用券！'));
        }
      });
    });

    var candyBtn = $('btn-open-candy-box');
    if (candyBtn) {
      candyBtn.addEventListener('click', function () {
        var st = root.MathStorage.get();
        var party = root.MathStorage.getParty();
        var locked = root.MathPartyCostumes.getLockedIds(st.xp, party);
        var res = root.MathStorage.openCandyBox(locked);
        if (!res) return;
        root.MathSound.candyPop();
        renderLobby();
        var box = $('candy-box-result');
        if (box) {
          box.textContent = res.kind === 'trial'
            ? ('🎉 哇！剥开糖纸开出「' + root.MathPartyCostumes.getById(res.costumeId).name + '」24 小时试用券！')
            : ('⭐ 剥开糖纸得到 ' + res.stars + ' 颗星星糖！');
        }
      });
    }
  }

  function loadLeaderboard() {
    root.MathPartyAPI.fetchLeaderboard(lobbyState.leaderboardLadder).then(function (res) {
      lobbyState.leaderboardRows = res.entries || [];
      if (lobbyState.tab === 'room' && !lobbyState.room && !race) renderLobby();
    }).catch(function () {
      lobbyState.leaderboardRows = [];
      if (lobbyState.tab === 'room' && !lobbyState.room && !race) renderLobby();
    });
  }

  function handleCreateRoom() {
    var st = root.MathStorage.get();
    var party = root.MathStorage.getParty();
    var rankId = root.MathWorld.getRankInfo(st.xp).current.id;
    root.MathPartyAPI.createRoom({
      mode: lobbyState.roomMode,
      rated: lobbyState.roomRated,
      unitId: lobbyState.unitId,
      costumeId: party.costumeId,
      rankId: rankId
    }).then(function (res) {
      lobbyState.room = Object.assign({ myActorId: res.actorId || (res.room && res.room.myActorId) }, res.room, { code: res.code, roomId: res.roomId });
      track('party_room_create', { mode: lobbyState.roomMode });
      renderLobby();
    }).catch(function (e) { toast('❌ ' + e.message); });
  }

  function handleJoinRoom() {
    var code = ($('input-room-code').value || '').trim();
    if (!/^\d{4}$/.test(code)) { toast('请输入 4 位数字房间码'); return; }
    var st = root.MathStorage.get();
    var party = root.MathStorage.getParty();
    var rankId = root.MathWorld.getRankInfo(st.xp).current.id;
    root.MathPartyAPI.joinRoom(code, {
      costumeId: party.costumeId,
      rankId: rankId
    }).then(function (res) {
      lobbyState.room = Object.assign({ myActorId: res.actorId || (res.room && res.room.myActorId) }, res.room, { code: code, roomId: res.roomId });
      track('party_room_join', { mode: res.room && res.room.mode, result: 'ok' });
      renderLobby();
    }).catch(function (e) {
      track('party_room_join', { result: e.message });
      toast('❌ ' + e.message);
    });
  }

  function startRoomLobbyPoll(roomId) {
    stopRoomPoll();
    lobbyState.pollTimer = setInterval(function () {
      if (!lobbyState.room || (race && !race.ended)) { stopRoomPoll(); return; }
      root.MathPartyAPI.pollState(roomId, lobbyState.room.version).then(function (res) {
        if (res.notModified || !lobbyState.room || roomId !== lobbyState.room.roomId ||
            lobbyState.tab !== 'room' || !overlayEl || overlayEl.hidden || (race && !race.ended)) return;
        if (res.room && res.room.version >= lobbyState.room.version) {
          lobbyState.room = Object.assign({}, lobbyState.room, res.room);
          if (res.room.state === 'playing' && res.currentQuestion) {
            stopRoomPoll();
            startOnlineRoomRace(res.room, res.currentQuestion);
          } else {
            renderLobby();
          }
        }
      }).catch(function () {});
    }, 2000);
  }

  /* ====== 赛前与赛中引擎 ====== */
  function startAiRace(personaId, unitId) {
    var party = root.MathStorage.getParty();
    var seed = Math.floor(Math.random() * 900000) + 100000;
    var questions = root.MathPartyAI.generatePartyQuestions(unitId);
    var aiSession = root.MathPartyAI.createSession(personaId, seed, questions.map(function (q) { return q.type; }));

    race = {
      mode: 'ai',
      unitId: unitId,
      seed: seed,
      persona: aiSession.persona,
      aiSession: aiSession,
      questions: questions,
      seq: 0,
      red: [{ slot: 0, name: '我', costumeId: party.costumeId, score: 0, progress: 0, combo: 0, maxCombo: 0, state: 'idle', isMe: true }],
      blue: [{ slot: 1, name: aiSession.persona.name + ' [AI]', costumeId: aiSession.persona.costumeId, score: 0, progress: 0, combo: 0, maxCombo: 0, state: 'idle', isAI: true }],
      timeline: [],
      userAnswer: null,
      locked: true,
      ended: false,
      suspiciousCount: 0,
      lastOvertakeSide: 'draw',
      lastOvertakeAt: 0,
      pendingOvertakeSide: null,
      pendingOvertakeSince: 0,
      qStartAt: 0,
      qTimerId: null,
      aiTimers: [],
      startedAt: Date.now()
    };

    track('party_match_start', { mode: 'ai', persona: personaId });
    beginRaceWithCountdown('VO-K01');
  }

  function startGhostRace(ghost, isOwnLocal) {
    var party = root.MathStorage.getParty();
    var questions = root.MathPartyAI.generatePartyQuestions(ghost.unitId || 'u1_ratios');
    race = {
      mode: 'ghost',
      unitId: ghost.unitId || 'u1_ratios',
      ghost: ghost,
      isOwnGhost: !!isOwnLocal,
      questions: questions,
      seq: 0,
      red: [{ slot: 0, name: '我', costumeId: party.costumeId, score: 0, progress: 0, combo: 0, maxCombo: 0, state: 'idle', isMe: true }],
      blue: [{ slot: 1, name: (ghost.owner && ghost.owner.nick ? ghost.owner.nick : '幽灵蛋'), costumeId: (ghost.owner && ghost.owner.costumeId) || 'S0', score: 0, progress: 0, combo: 0, maxCombo: 0, state: 'idle', isGhost: true }],
      timeline: [],
      userAnswer: null,
      locked: true,
      ended: false,
      suspiciousCount: 0,
      lastOvertakeSide: 'draw',
      lastOvertakeAt: 0,
      pendingOvertakeSide: null,
      pendingOvertakeSince: 0,
      qStartAt: 0,
      qTimerId: null,
      aiTimers: [],
      startedAt: Date.now()
    };
    track('party_match_start', { mode: 'ghost' });
    beginRaceWithCountdown('VO-K03');
  }

  function startRemoteGhost(ghostId) {
    root.MathPartyAPI.fetchGhost(ghostId).then(function (res) {
      if (res && res.ghost) startGhostRace(res.ghost, false);
      else toast('❌ 未找到该幽灵蛋录像');
    }).catch(function (e) { toast('❌ ' + e.message); });
  }

  function startOnlineRoomRace(room, firstQuestion) {
    stopRoomPoll();
    var mySlot = room.mySlot != null ? room.mySlot : (lobbyState.room ? lobbyState.room.mySlot : 0);
    var firstSeq = firstQuestion && Number.isInteger(firstQuestion.seq) ? firstQuestion.seq : 0;
    var questions = [];
    questions[firstSeq] = firstQuestion;
    var red = [];
    var blue = [];
    (room.members || []).forEach(function (m) {
      var runner = {
        slot: m.slot,
        name: m.nickname || '数学蛋',
        costumeId: m.costumeId || 'S0',
        score: m.score || 0,
        progress: m.nextSeq || 0,
        combo: m.streak || 0,
        maxCombo: m.maxCombo || 0,
        state: 'idle',
        isMe: m.slot === mySlot
      };
      if (m.team === 'red') red.push(runner);
      else blue.push(runner);
    });

    race = {
      mode: room.mode === '2v2' ? 'pvp2v2' : 'pvp1v1',
      roomId: room.roomId,
      roomVersion: room.version || 1,
      unitId: room.unitId || 'u1_ratios',
      questions: questions,
      seq: firstSeq,
      red: red,
      blue: blue,
      myTeam: (red.some(function (r) { return r.isMe; })) ? 'red' : 'blue',
      timeline: [],
      userAnswer: null,
      locked: true,
      ended: false,
      suspiciousCount: 0,
      lastOvertakeSide: 'draw',
      lastOvertakeAt: 0,
      pendingOvertakeSide: null,
      pendingOvertakeSince: 0,
      qStartAt: 0,
      qTimerId: null,
      aiTimers: [],
      pollTimer: null,
      startedAt: Date.now()
    };
    track('party_match_start', { mode: 'pvp' });
    beginRaceWithCountdown('VO-K02');
  }

  function beginRaceWithCountdown(voId) {
    root.MathPartyVO.resetCooldowns();
    renderArenaShell();
    var mask = $('party-countdown-mask');
    var count = 3;
    mask.hidden = false;
    mask.textContent = '3';
    root.MathSound.countdown(3);

    var active = race;
    active.countdownTimer = setInterval(function () {
      count -= 1;
      if (!isCurrentRace(active)) { clearInterval(active.countdownTimer); return; }
      if (count > 0) {
        mask.textContent = String(count);
        root.MathSound.countdown(count);
      } else {
        clearInterval(active.countdownTimer);
        mask.hidden = true;
        root.MathSound.countdown(0);
        root.MathPartyVO.play(voId, { force: true });
        race.locked = false;
        scheduleNonCoachOpponent();
        if (race.mode === 'pvp1v1' || race.mode === 'pvp2v2') {
          startOnlineRacePoll();
        }
        showCurrentQuestion();
      }
    }, 850);
  }

  function scheduleNonCoachOpponent() {
    if (!race) return;
    if (race.mode === 'ai' && !race.aiSession.isCoach) {
      var accTime = 0;
      race.aiSession.events.forEach(function (ev, idx) {
        accTime += Math.round(ev.seconds * 1000);
        var tid = setTimeout(function () {
          if (!race || race.ended) return;
          applyOpponentStep(race.blue[0], ev, idx + 1);
        }, accTime);
        race.aiTimers.push(tid);
      });
    } else if (race.mode === 'ghost' && race.ghost && Array.isArray(race.ghost.timeline)) {
      var gAcc = 0;
      race.ghost.timeline.forEach(function (ev, idx) {
        gAcc += Math.round((Number(ev.seconds) || 4) * 1000);
        var tid = setTimeout(function () {
          if (!race || race.ended) return;
          applyOpponentStep(race.blue[0], {
            correct: !!ev.correct,
            scoreDelta: Number(ev.scoreDelta) || 0,
            totalScore: Number(ev.totalScore) || ((race.blue[0].score || 0) + (Number(ev.scoreDelta) || 0)),
            comboAfter: Number(ev.comboAfter) || 0
          }, idx + 1);
        }, gAcc);
        race.aiTimers.push(tid);
      });
    }
  }

  function applyOpponentStep(runner, ev, nextProgress) {
    if (!runner || !ev) return;
    runner.score = ev.totalScore;
    runner.combo = ev.comboAfter;
    runner.maxCombo = Math.max(runner.maxCombo || 0, ev.comboAfter || 0);
    if (ev.correct) {
      runner.progress = Math.min(8, nextProgress);
      setRunnerAnim(runner, ev.comboAfter >= 3 && ev.comboAfter % 3 === 0 ? 'roll' : 'dash', '+' + ev.scoreDelta);
    } else {
      setRunnerAnim(runner, 'stun');
    }
    updateArenaHud();
  }

  function renderArenaShell() {
    if (root.WCMathTiming) root.WCMathTiming("party-race");
    var topTeam = race.myTeam === 'blue' ? race.red : race.blue;
    var bottomTeam = race.myTeam === 'blue' ? race.blue : race.red;
    var topCls = race.myTeam === 'blue' ? 'red' : 'blue';
    var botCls = race.myTeam === 'blue' ? 'blue' : 'red';

    function runnersHtml(list) {
      return list.map(function (r, idx) {
        var mateCls = list.length > 1 ? (idx === 0 ? ' left-mate' : ' right-mate') : '';
        var ghostCls = r.isGhost ? ' ghost' : '';
        return (
          '<div class="party-runner' + mateCls + ghostCls + '" id="runner-' + r.slot + '" style="bottom:6px;">' +
            '<div class="party-runner-inner state-idle" id="runner-inner-' + r.slot + '">' +
              root.MathPartyCostumes.renderEggSvg(r.costumeId, 'idle') +
              '<span class="party-runner-tag">' + esc(r.name) + '</span>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    bodyEl.innerHTML = '';
    bodyEl.classList.add('in-race');
    bodyEl.style.padding = '0';
    bodyEl.innerHTML =
      '<div class="party-race-wrap" id="party-race-wrap">' +
        '<div class="party-hud">' +
          '<span id="party-hud-q">第 1/8 题</span>' +
          '<div class="party-hud-scores">' +
            '<span class="party-team-badge red" id="party-score-red">🔥 0</span>' +
            '<span class="party-team-badge blue" id="party-score-blue">💧 0</span>' +
          '</div>' +
          '<span id="party-hud-timer">⏱ 10s</span>' +
        '</div>' +
        '<div class="party-arena-row">' +
          '<div class="party-tracks-col">' +
            '<div class="party-track ' + topCls + '" id="party-track-' + topCls + '">' +
              '<span class="party-track-label">' + (topCls === 'blue' ? '💧 蓝方跑道' : '🔥 红方跑道') + '</span>' +
              '<span class="party-finish-flag" id="party-flag-top">🏁</span>' +
              runnersHtml(topTeam) +
            '</div>' +
            '<div class="party-diff-bar-wrap">' +
              '<div class="party-diff-fill" id="party-diff-fill" style="width:0%;left:50%;"></div>' +
              '<span class="party-diff-text" id="party-diff-text">势均力敌 0 : 0</span>' +
            '</div>' +
            '<div class="party-track ' + botCls + '" id="party-track-' + botCls + '">' +
              '<span class="party-track-label">' + (botCls === 'red' ? '🔥 红方跑道（我方）' : '💧 蓝方跑道（我方）') + '</span>' +
              '<span class="party-finish-flag" id="party-flag-bot">🏁</span>' +
              runnersHtml(bottomTeam) +
            '</div>' +
          '</div>' +
          '<div class="party-ladder" id="party-ladder">' +
            '<div class="party-ladder-dot red" id="ladder-dot-red" style="bottom:6%;"></div>' +
            '<div class="party-ladder-dot blue" id="ladder-dot-blue" style="bottom:6%;"></div>' +
          '</div>' +
          '<div class="party-overtake-banner" id="party-overtake-banner" hidden></div>' +
        '</div>' +
        '<div class="party-quiz-area" id="party-quiz-area">' +
          '<div class="quiz-meta-row">' +
            '<span class="quiz-type-tag" id="pq-type">选择题</span>' +
            '<span class="quiz-combo-tag" id="pq-combo" hidden>🔥 2 连击</span>' +
          '</div>' +
          '<h3 class="quiz-prompt" id="pq-prompt"></h3>' +
          '<div class="quiz-visual" id="pq-visual" hidden></div>' +
          '<div class="quiz-interact" id="pq-interact"></div>' +
          '<div class="party-mistake-flash" id="pq-mistake" hidden></div>' +
        '</div>' +
        '<div class="party-race-footer">' +
          '<div class="math-keypad" id="pq-keypad" hidden>' +
            '<div class="keypad-row">' +
              '<button type="button" class="k-btn" data-pkey="1">1</button>' +
              '<button type="button" class="k-btn" data-pkey="2">2</button>' +
              '<button type="button" class="k-btn" data-pkey="3">3</button>' +
              '<button type="button" class="k-btn k-op" data-pkey="-" aria-label="负号，切换正负">−</button>' +
              '<button type="button" class="k-btn k-del" data-pkey="BACK">⌫</button>' +
            '</div>' +
            '<div class="keypad-row">' +
              '<button type="button" class="k-btn" data-pkey="4">4</button>' +
              '<button type="button" class="k-btn" data-pkey="5">5</button>' +
              '<button type="button" class="k-btn" data-pkey="6">6</button>' +
              '<button type="button" class="k-btn k-op k-fraction" data-pkey="/" aria-label="分数线，接着输入分母">分数线</button>' +
              '<button type="button" class="k-btn k-op" data-pkey=":">:</button>' +
            '</div>' +
            '<div class="keypad-row">' +
              '<button type="button" class="k-btn" data-pkey="7">7</button>' +
              '<button type="button" class="k-btn" data-pkey="8">8</button>' +
              '<button type="button" class="k-btn" data-pkey="9">9</button>' +
              '<button type="button" class="k-btn k-op" data-pkey=".">.</button>' +
              '<button type="button" class="k-btn k-op" data-pkey="%">%</button>' +
            '</div>' +
            '<div class="keypad-row">' +
              '<button type="button" class="k-btn k-wide" data-pkey="0">0</button>' +
              '<button type="button" class="k-btn k-op k-mixed" data-pkey="MIXED" aria-label="带分数，输完整数后按此键">带分数</button>' +
              '<button type="button" class="k-btn k-clear" data-pkey="CLEAR">清空</button>' +
            '</div>' +
          '</div>' +
          '<div class="party-quiz-actions">' +
            '<button type="button" class="btn-3d btn-green full-btn" id="btn-pq-submit" disabled>冲刺提交！</button>' +
          '</div>' +
        '</div>' +
        '<div class="party-countdown-mask" id="party-countdown-mask" hidden>3</div>' +
      '</div>';

    bindPartyKeypad();
    $('btn-pq-submit').addEventListener('click', function () {
      submitPartyAnswer(false);
    });
  }

  function bindPartyKeypad() {
    var kp = $('pq-keypad');
    if (!kp) return;
    kp.querySelectorAll('[data-pkey]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!race || race.locked || race.pendingAnswer) return;
        root.MathSound.tap();
        var key = btn.getAttribute('data-pkey');
        var q = race.questions[race.seq];
        var val = root.MathEngine.nextKeypadValue(String(race.userAnswer || ''), key, 15, q);
        race.userAnswer = val;
        var unit = $('pq-keypad-display').querySelector('.keypad-unit');
        if (unit) unit.hidden = val.endsWith('%');
        var disp = $('pq-keypad-display');
        var textEl = $('pq-keypad-value');
        if (disp && textEl) {
          disp.classList.toggle('empty', !val);
          root.MathEngine.renderKeypadValue(textEl, val || '请点击下方数字输入');
        }
        var issue = root.MathEngine.keypadIssue(val, q);
        $('pq-keypad-note').textContent = val ? issue : '';
        $('btn-pq-submit').disabled = !!issue;
      });
    });
  }

  function setRunnerAnim(runner, stateName, popText) {
    if (!runner) return;
    runner.state = stateName;
    var el = $('runner-' + runner.slot);
    var inner = $('runner-inner-' + runner.slot);
    if (el) {
      var trackEl = el.parentElement;
      var maxBottom = trackEl ? Math.max(10, trackEl.clientHeight - 58) : 34;
      var pct = Math.min(1, (runner.progress || 0) / 8);
      el.style.bottom = Math.round(6 + pct * maxBottom) + 'px';
    }
    if (inner) {
      var mood = stateName === 'stun' ? 'dizzy' : (stateName === 'dash' || stateName === 'roll' || stateName === 'podium' ? 'dash' : 'idle');
      var svgWrap = inner.querySelector('svg');
      if (svgWrap) {
        var tmp = document.createElement('div');
        tmp.innerHTML = root.MathPartyCostumes.renderEggSvg(runner.costumeId, mood);
        if (tmp.firstChild) inner.replaceChild(tmp.firstChild, svgWrap);
      }
      inner.className = 'party-runner-inner state-' + stateName;

      if (popText) {
        var pop = document.createElement('div');
        pop.className = 'party-score-pop';
        pop.textContent = popText;
        inner.appendChild(pop);
        setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 950);
      }
      if (stateName === 'stun') {
        var stars = document.createElement('div');
        stars.className = 'party-dizzy-stars';
        stars.textContent = '⭐⭐⭐';
        inner.appendChild(stars);
        setTimeout(function () { if (stars.parentNode) stars.parentNode.removeChild(stars); }, 800);
      }
      if (stateName !== 'idle' && stateName !== 'podium') {
        var dur = stateName === 'roll' ? 700 : (stateName === 'stun' ? 800 : 520);
        setTimeout(function () {
          if (race && !race.ended && runner.state === stateName) {
            runner.state = 'idle';
            if (inner) inner.className = 'party-runner-inner state-reading';
          }
        }, dur);
      }
    }
  }

  function sumScore(list) {
    return list.reduce(function (acc, r) { return acc + (Number(r.score) || 0); }, 0);
  }

  function maxProg(list) {
    return list.reduce(function (m, r) { return Math.max(m, Number(r.progress) || 0); }, 0);
  }

  function updateArenaHud() {
    if (!race) return;
    var redScore = sumScore(race.red);
    var blueScore = sumScore(race.blue);
    var rs = $('party-score-red');
    var bs = $('party-score-blue');
    if (rs) rs.textContent = '🔥 ' + redScore;
    if (bs) bs.textContent = '💧 ' + blueScore;

    var myScore = race.myTeam === 'blue' ? blueScore : redScore;
    var oppScore = race.myTeam === 'blue' ? redScore : blueScore;
    var diff = myScore - oppScore;
    var fill = $('party-diff-fill');
    var diffTxt = $('party-diff-text');
    if (fill && diffTxt) {
      var ratio = Math.min(50, Math.round((Math.abs(diff) / 400) * 50));
      if (diff === 0) {
        fill.style.width = '0%';
        diffTxt.textContent = '势均力敌 ' + myScore + ' : ' + oppScore;
      } else if (diff > 0) {
        fill.style.left = '50%';
        fill.style.width = ratio + '%';
        fill.style.background = '#fb7185';
        diffTxt.textContent = '我方领先 +' + diff;
      } else {
        fill.style.left = (50 - ratio) + '%';
        fill.style.width = ratio + '%';
        fill.style.background = '#60a5fa';
        diffTxt.textContent = '落后 ' + Math.abs(diff) + ' 分，冲呀！';
      }
    }

    var rDot = $('ladder-dot-red');
    var bDot = $('ladder-dot-blue');
    if (rDot) rDot.style.bottom = (6 + (maxProg(race.red) / 8) * 84) + '%';
    if (bDot) bDot.style.bottom = (6 + (maxProg(race.blue) / 8) * 84) + '%';

    // 反超防抖检测（1.5s 稳定 + 5s 冷却）
    var side = myScore > oppScore ? 'ahead' : (myScore < oppScore ? 'behind' : 'draw');
    var now = Date.now();
    if (side !== 'draw' && side !== race.lastOvertakeSide) {
      if (race.pendingOvertakeSide !== side) {
        race.pendingOvertakeSide = side;
        race.pendingOvertakeSince = now;
      } else if (now - race.pendingOvertakeSince >= 1500 && now - race.lastOvertakeAt >= 5000) {
        race.lastOvertakeSide = side;
        race.lastOvertakeAt = now;
        triggerOvertakeBanner(side === 'ahead');
      }
    } else {
      race.pendingOvertakeSide = null;
    }

    if (race.seq >= 7 && myScore > oppScore) {
      var fb = $('party-flag-bot');
      if (fb) fb.classList.add('final-lap');
    }
  }

  function triggerOvertakeBanner(isAhead) {
    var b = $('party-overtake-banner');
    if (!b) return;
    b.className = 'party-overtake-banner ' + (isAhead ? 'ahead' : 'behind');
    b.textContent = isAhead ? '⚡ 反超成功！' : '💨 被对手反超啦！';
    b.hidden = false;
    root.MathSound.overtake(isAhead);
    root.MathPartyVO.play(isAhead ? 'VO-O01' : 'VO-O02');
    var me = race.red.concat(race.blue).find(function (r) { return r.isMe; });
    if (me) setRunnerAnim(me, 'overtake');
    setTimeout(function () { if (b) b.hidden = true; }, 950);
  }

  function showCurrentQuestion() {
    if (!race || race.ended) return;
    if (isOnlineRace(race) && race.serverResult) { finishRace(); return; }
    if (race.seq >= 8 || !race.questions[race.seq]) {
      if (!isOnlineRace(race)) {
        finishRace();
        return;
      }
      race.locked = true;
      race.waitingForQuestion = race.seq < 8;
      clearInterval(race.qTimerId);
      $('party-hud-timer').textContent = race.waitingForQuestion ? '等待题目' : '等待结算';
      $('pq-prompt').textContent = race.waitingForQuestion ? '正在同步下一题…' : '你已答完，等待本局其他选手和结算。';
      $('pq-visual').hidden = true;
      $('pq-interact').innerHTML = '';
      $('pq-mistake').hidden = true;
      $('pq-keypad').hidden = true;
      $('btn-pq-submit').disabled = true;
      return;
    }
    var q = race.questions[race.seq];
    race.waitingForQuestion = false;
    $('btn-pq-submit').textContent = '冲刺提交！';

    var limit = root.MathPartyScoring.TIME_LIMIT[q.type] || 12;
    race.userAnswer = q.type === 'step_blocks' ? [] : (q.type === 'visual_bar' ? 0 : '');
    race.locked = false;
    race.qStartAt = Date.now();

    $('party-hud-q').textContent = '第 ' + (race.seq + 1) + '/8 题';
    $('pq-type').textContent = q.typeLabel || '闯关题';
    $('pq-prompt').innerHTML = q.promptHtml;
    var vis = $('pq-visual');
    if (q.visualHtml) { vis.innerHTML = q.visualHtml; vis.hidden = false; } else { vis.hidden = true; }
    $('pq-mistake').hidden = true;
    $('pq-keypad').hidden = q.type !== 'keypad';
    $('btn-pq-submit').disabled = true;

    var me = race.red.concat(race.blue).find(function (r) { return r.isMe; });
    var comboEl = $('pq-combo');
    if (me && me.combo >= 2) {
      comboEl.textContent = '🔥 ' + me.combo + ' 连击';
      comboEl.hidden = false;
    } else {
      comboEl.hidden = true;
    }

    renderPartyInteract(q);
    root.MathEngine.typesetFractions($('pq-prompt'));
    $('pq-interact').querySelectorAll('button').forEach(root.MathEngine.typesetFractions);
    $('party-quiz-area').scrollTop = 0;

    if (race.seq === 7) {
      var myScore = sumScore(race.myTeam === 'blue' ? race.blue : race.red);
      var oppScore = sumScore(race.myTeam === 'blue' ? race.red : race.blue);
      if (myScore >= oppScore) root.MathPartyVO.play('VO-O03');
    }

    clearInterval(race.qTimerId);
    var endAt = race.qStartAt + limit * 1000;
    $('party-hud-timer').textContent = '⏱ ' + limit + 's';
    race.qTimerId = setInterval(function () {
      if (!race || race.ended || race.locked) return;
      var rem = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      $('party-hud-timer').textContent = '⏱ ' + rem + 's';
      if (Date.now() >= endAt) {
        clearInterval(race.qTimerId);
        submitPartyAnswer(true);
      }
    }, 200);
  }

  function renderPartyInteract(q) {
    var box = $('pq-interact');
    box.innerHTML = '';

    if (q.type === 'choice') {
      var grid = document.createElement('div');
      grid.className = 'choice-grid two-col';
      var letters = ['A', 'B', 'C', 'D'];
      q.options.forEach(function (opt, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.innerHTML = '<span class="choice-idx">' + letters[idx] + '</span><span>' + opt.labelHtml + '</span>';
        btn.addEventListener('click', function () {
          if (race.locked || race.pendingAnswer) return;
          root.MathSound.tap();
          grid.querySelectorAll('.choice-btn').forEach(function (b) { b.classList.remove('selected'); });
          btn.classList.add('selected');
          race.userAnswer = opt.value;
          $('btn-pq-submit').disabled = false;
        });
        grid.appendChild(btn);
      });
      box.appendChild(grid);
      return;
    }

    if (q.type === 'keypad') {
      var wrap = document.createElement('div');
      wrap.className = 'keypad-display-wrap';
      wrap.innerHTML =
        '<div class="keypad-display empty" id="pq-keypad-display">' +
          '<span id="pq-keypad-value">请用下方数字小键盘输入</span>' +
          (q.unit ? '<span class="keypad-unit">' + esc(q.unit) + '</span>' : '') +
        '</div>';
      var note = document.createElement('div');
      note.id = 'pq-keypad-note';
      note.className = 'keypad-note';
      note.setAttribute('role', 'status');
      wrap.appendChild(note);
      root.MathEngine.configureKeypad($('pq-keypad'), 'data-pkey', q);
      box.appendChild(wrap);
      return;
    }

    if (q.type === 'visual_bar') {
      var total = q.totalCells || 10;
      var stepVal = q.cellStepValue || 10;
      var vwrap = document.createElement('div');
      vwrap.className = 'vbar-wrap';
      vwrap.innerHTML =
        '<div class="vbar-readout"><span>点击格子涂色</span><span class="val" id="pq-vbar-val">0%</span></div>' +
        '<div class="vbar-cells" id="pq-vbar-cells" style="grid-template-columns:repeat(5,1fr)"></div>';
      box.appendChild(vwrap);
      var cells = $('pq-vbar-cells');
      for (var i = 0; i < total; i++) {
        (function (index) {
          var cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'vbar-cell';
          cell.addEventListener('click', function () {
            if (race.locked || race.pendingAnswer) return;
            root.MathSound.tap();
            var cnt = race.userAnswer === index + 1 ? index : index + 1;
            race.userAnswer = cnt;
            $('pq-vbar-val').textContent = (cnt * stepVal) + '%（' + cnt + '/' + total + ' 格）';
            cells.querySelectorAll('.vbar-cell').forEach(function (c, k) { c.classList.toggle('filled', k < cnt); });
            $('btn-pq-submit').disabled = cnt === 0;
          });
          cells.appendChild(cell);
        })(i);
      }
      return;
    }

    if (q.type === 'number_line') {
      var min = typeof q.min === 'number' ? q.min : -6;
      var max = typeof q.max === 'number' ? q.max : 6;
      var nwrap = document.createElement('div');
      nwrap.className = 'nline-wrap';
      nwrap.innerHTML =
        '<div class="nline-readout" id="pq-nl-readout">' + (typeof q.startVal === 'number' ? ('起点：' + q.startVal + ' · 点击刻度') : '点击下方刻度选出位置') + '</div>' +
        '<div class="nline-ticks-grid" id="pq-nl-ticks"></div>';
      box.appendChild(nwrap);
      var ticks = $('pq-nl-ticks');
      for (var t = min; t <= max; t++) {
        (function (val) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'nline-tick-btn';
          b.textContent = String(val);
          b.addEventListener('click', function () {
            if (race.locked || race.pendingAnswer) return;
            root.MathSound.tap();
            ticks.querySelectorAll('.nline-tick-btn').forEach(function (x) { x.classList.remove('selected'); });
            b.classList.add('selected');
            race.userAnswer = val;
            $('pq-nl-readout').textContent = '已选：' + val;
            $('btn-pq-submit').disabled = false;
          });
          ticks.appendChild(b);
        })(t);
      }
      return;
    }

    if (q.type === 'step_blocks') {
      var sw = document.createElement('div');
      sw.innerHTML =
        '<div class="blocks-answer-zone" id="pq-blocks-zone"><div class="blocks-placeholder">按顺序点击下方步骤块 👇</div></div>' +
        '<div class="blocks-bank" id="pq-blocks-bank"></div>';
      box.appendChild(sw);
      var chipLabelHtml = function (chip) {
        return chip.labelHtml || esc(chip.label);
      };
      var renderBlocks = function () {
        var zone = $('pq-blocks-zone');
        var bank = $('pq-blocks-bank');
        var picked = race.userAnswer;
        var required = q.answerOrder ? q.answerOrder.length : q.chips.length;
        var progress = document.createElement('div');
        progress.className = 'step-progress';
        progress.textContent = '已选 ' + picked.length + ' / ' + required + '，点已选项可撤回';
        zone.innerHTML = picked.length ? '' : '<div class="blocks-placeholder">按顺序点击下方步骤块 👇</div>';
        picked.forEach(function (cid, idx) {
          var chip = q.chips.find(function (c) { return c.id === cid; });
          if (!chip) return;
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'step-chip in-answer';
          btn.innerHTML = '<span><span class="step-idx">' + (idx + 1) + '.</span> ' + chipLabelHtml(chip) + '</span><span aria-hidden="true">✕</span>';
          btn.addEventListener('click', function () {
            if (race.locked || race.pendingAnswer) return;
            race.userAnswer = race.userAnswer.filter(function (id) { return id !== cid; });
            renderBlocks();
          });
          zone.appendChild(btn);
        });
        zone.appendChild(progress);
        bank.innerHTML = '';
        q.chips.forEach(function (chip) {
          var used = picked.indexOf(chip.id) !== -1;
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'step-chip' + (used ? ' used' : '');
          btn.innerHTML = chipLabelHtml(chip);
          btn.disabled = used || picked.length >= required;
          btn.addEventListener('click', function () {
            if (race.locked || race.pendingAnswer || used) return;
            root.MathSound.tap();
            race.userAnswer.push(chip.id);
            renderBlocks();
          });
          bank.appendChild(btn);
        });
        root.MathEngine.typesetFractions(zone);
        root.MathEngine.typesetFractions(bank);
        $('btn-pq-submit').disabled = picked.length !== required;
      };
      renderBlocks();
    }
  }

  function submitPartyAnswer(isTimeout) {
    if (!race || race.locked || race.ended) return;
    var q = race.questions[race.seq];
    if (!isTimeout && !race.pendingAnswer && q.type === 'keypad' &&
        !root.MathEngine.keypadValueReady(race.userAnswer, q)) return;
    race.locked = true;
    clearInterval(race.qTimerId);
    var elapsedMs = Math.max(50, Date.now() - race.qStartAt);
    var seconds = isTimeout ? (root.MathPartyScoring.TIME_LIMIT[q.type] || 12) : Number((elapsedMs / 1000).toFixed(2));
    var active = race;
    var answeredSeq = active.seq;
    if (!active.pendingAnswer && !isTimeout && seconds < 0.35) active.suspiciousCount += 1;

    if (isOnlineRace(active)) {
      var pending = active.pendingAnswer || {
        seconds: seconds,
        payload: {
          seq: answeredSeq,
          requestId: 'r_' + answeredSeq + '_' + Date.now(),
          answer: isTimeout ? null : root.MathEngine.answerForTransport(active.userAnswer, q),
          elapsedMs: isTimeout ? 99999 : elapsedMs
        },
      };
      active.pendingAnswer = pending;
      active.answerInFlight = true;
      $('btn-pq-submit').disabled = true;
      root.MathPartyAPI.submitAnswer(active.roomId, pending.payload).then(function (res) {
        if (!isCurrentRace(active) || active.seq !== answeredSeq) return;
        active.answerInFlight = false;
        active.pendingAnswer = null;
        if (res.nextQuestion && res.nextQuestion.seq === answeredSeq + 1) {
          active.questions[answeredSeq + 1] = res.nextQuestion;
        }
        if (res.result) active.serverResult = res.result;
        handleGradedStep(q, {
          correct: !!res.correct,
          scoreDelta: res.scoreDelta || 0,
          comboAfter: res.comboAfter || 0,
          surge: (res.surgeBonus || 0) > 0,
          feedbackHtml: res.explanationHtml || ''
        }, pending.seconds);
      }).catch(function (e) {
        if (!isCurrentRace(active) || active.seq !== answeredSeq) return;
        active.answerInFlight = false;
        if (active.serverResult) { finishRace(); return; }
        toast('⚠️ 提交未确认，请点「重试提交」：' + e.message);
        active.locked = false;
        var retry = $('btn-pq-submit');
        retry.textContent = '重试提交';
        retry.disabled = false;
      });
      return;
    }

    var check = isTimeout ? { correct: false, feedbackHtml: q.explanationHtml || '时间到！' } : root.MathEngine.checkAnswer(q, race.userAnswer);
    var me = race.red[0];
    var prevCombo = me.combo;
    var nextCombo = check.correct ? prevCombo + 1 : 0;
    var sc = root.MathPartyScoring.questionScore({
      correct: check.correct,
      type: q.type,
      seconds: seconds,
      comboAfter: nextCombo
    });

    handleGradedStep(q, {
      correct: check.correct,
      scoreDelta: sc.total,
      comboAfter: nextCombo,
      surge: false,
      feedbackHtml: check.feedbackHtml,
      prevCombo: prevCombo
    }, seconds);

    if (race.mode === 'ai' && race.aiSession.isCoach) {
      var aiEv = active.aiSession.stepForQuestion(answeredSeq, q.type, check.correct, seconds);
      var tid = setTimeout(function () {
        if (isCurrentRace(active)) applyOpponentStep(active.blue[0], aiEv, answeredSeq + 1);
      }, 320);
      race.aiTimers.push(tid);
    }
  }

  function handleGradedStep(q, res, seconds) {
    if (!race || race.ended) return;
    var me = race.red.concat(race.blue).find(function (r) { return r.isMe; });
    var prevCombo = res.prevCombo != null ? res.prevCombo : me.combo;

    me.combo = res.comboAfter;
    me.maxCombo = Math.max(me.maxCombo || 0, res.comboAfter);
    me.score += res.scoreDelta;
    if (res.correct) {
      me.progress = Math.min(8, me.progress + 1);
    } else {
      // Preserve already-graded mistakes even when the player leaves before settlement.
      root.MathStorage.recordMistake(q.skillId, '数学派对', q.promptHtml, root.MathEngine.mathPlainText(res.feedbackHtml));
    }

    race.timeline.push({
      seq: race.seq,
      type: q.type,
      skillId: q.skillId,
      correct: res.correct,
      seconds: seconds,
      scoreDelta: res.scoreDelta,
      totalScore: me.score,
      comboAfter: me.combo
    });

    if (res.correct) {
      if (res.surge) {
        var tr = $('party-track-' + race.myTeam);
        if (tr) tr.classList.add('surging');
        root.MathPartyVO.play('VO-T01');
      }
      if (me.combo >= 3 && me.combo % 3 === 0) {
        root.MathSound.roll();
        setRunnerAnim(me, 'roll', '+' + res.scoreDelta + (res.surge ? ' 狂飙!' : ''));
        if (me.combo === 3) {
          root.MathPartyVO.play('VO-C02');
          if (root.MathStorage.get().settings.screenShake !== false) {
            var wrap = $('party-race-wrap');
            if (wrap) {
              wrap.classList.add('shake');
              setTimeout(function () { wrap.classList.remove('shake'); }, 140);
            }
          }
        }
      } else {
        root.MathSound.dash(me.combo);
        setRunnerAnim(me, 'dash', '+' + res.scoreDelta);
        if (me.combo === 2) root.MathPartyVO.play('VO-C01');
        else if (me.combo === 5) root.MathPartyVO.play('VO-C03');
        else if (me.combo >= 8 && me.combo % 4 === 0) root.MathPartyVO.play('VO-C04');
      }
      updateArenaHud();
      race.seq += 1;
      advanceRaceAfter(300);
    } else {
      root.MathSound.stun();
      setRunnerAnim(me, 'stun');
      if (prevCombo >= 3) root.MathPartyVO.play('VO-E02');
      else root.MathPartyVO.play('VO-E01');

      var flash = $('pq-mistake');
      if (flash) {
        flash.innerHTML = '<strong>再稳一下：</strong>' + (res.feedbackHtml || '注意检查运算符号与步骤');
        root.MathEngine.typesetFractions(flash);
        flash.hidden = false;
      }
      updateArenaHud();
      race.seq += 1;
      advanceRaceAfter(1050);
    }
  }

  function startOnlineRacePoll() {
    if (!race || !race.roomId) return;
    var active = race;
    var intervalMs = active.seq >= 6 ? 1500 : 2000;
    active.pollTimer = setInterval(function () {
      if (!isCurrentRace(active)) { clearInterval(active.pollTimer); return; }
      if (active.pollInFlight) return;
      active.pollInFlight = true;
      root.MathPartyAPI.pollState(active.roomId, active.waitingForQuestion ? null : active.roomVersion).then(function (res) {
        if (res.notModified || !isCurrentRace(active)) return;
        active.roomVersion = res.version || active.roomVersion;
        if (res.room && Array.isArray(res.room.members)) {
          res.room.members.forEach(function (m) {
            var runner = race.red.concat(race.blue).find(function (r) { return r.slot === m.slot; });
            if (runner && !runner.isMe) {
              var jumped = (m.nextSeq || 0) > runner.progress;
              runner.score = m.score || 0;
              runner.progress = m.nextSeq || 0;
              runner.combo = m.streak || 0;
              runner.maxCombo = Math.max(runner.maxCombo || 0, m.maxCombo || 0);
              if (jumped) setRunnerAnim(runner, runner.combo >= 3 && runner.combo % 3 === 0 ? 'roll' : 'dash');
            }
          });
          updateArenaHud();
        }
        if (res.result) {
          active.serverResult = res.result;
          if (!active.answerInFlight) finishRace();
        } else if (active.waitingForQuestion && res.currentQuestion && res.currentQuestion.seq === active.seq) {
          active.questions[active.seq] = res.currentQuestion;
          showCurrentQuestion();
        }
      }).catch(function () {}).finally(function () { active.pollInFlight = false; });
    }, intervalMs);
  }

  function cleanupRace(isAbort) {
    if (!race) return;
    clearInterval(race.qTimerId);
    clearInterval(race.pollTimer);
    clearInterval(race.countdownTimer);
    clearTimeout(race.advanceTimer);
    (race.aiTimers || []).forEach(clearTimeout);
    if (isAbort && !race.ended) {
      track('party_match_end', { mode: race.mode, result: 'abort' });
    }
    race.ended = true;
  }

  /* ====== 结算领奖台 ====== */
  function finishRace() {
    if (!race || race.ended) return;
    race.ended = true;
    clearInterval(race.qTimerId);
    clearInterval(race.pollTimer);
    clearInterval(race.countdownTimer);
    clearTimeout(race.advanceTimer);
    (race.aiTimers || []).forEach(clearTimeout);

    // Live animations can lag settlement. Compare completed, not partially animated, runs.
    var redScore = sumScore(race.red);
    var blueScore = sumScore(race.blue);
    if (race.mode === 'ai') {
      var events = race.aiSession.events;
      if (events.length) blueScore = events[events.length - 1].totalScore;
    } else if (race.mode === 'ghost' && race.ghost && race.ghost.result) {
      var recordedScore = Number(race.ghost.result.score);
      if (Number.isFinite(recordedScore)) blueScore = recordedScore;
    }

    var myIsRed = race.myTeam !== 'blue';
    var mySide = myIsRed ? race.red : race.blue;
    var oppSide = myIsRed ? race.blue : race.red;
    var me = mySide.find(function (r) { return r.isMe; });
    var opp = oppSide[0];
    var serverResult = isOnlineRace(race) && race.serverResult;
    if (serverResult && serverResult.teams) {
      redScore = serverResult.teams.red.score;
      blueScore = serverResult.teams.blue.score;
    }
    var myScore = myIsRed ? redScore : blueScore;
    var oppScore = myIsRed ? blueScore : redScore;
    var winner = serverResult ? serverResult.winnerTeam : null;
    var resultStr = winner ? (winner === 'draw' ? 'draw' : winner === race.myTeam ? 'win' : 'lose') :
      (myScore > oppScore ? 'win' : (myScore < oppScore ? 'lose' : 'draw'));

    var correctCount = race.timeline.filter(function (t) { return t.correct; }).length;
    var durationSec = Math.max(1, Math.round((Date.now() - race.startedAt) / 1000));

    var reward = root.MathStorage.recordPartyResult({
      mode: race.mode,
      result: resultStr,
      correctCount: correctCount,
      totalQuestions: 8,
      isOwnGhost: race.isOwnGhost,
      suspicious: race.suspiciousCount >= 3
    });

    track('party_match_end', {
      mode: race.mode,
      result: resultStr,
      score: myScore,
      maxCombo: me ? me.maxCombo : 0,
      correctCount: correctCount,
      durationSec: durationSec
    });

    if (resultStr === 'win') {
      root.MathSound.podium(true);
      root.MathPartyVO.play(race.mode === 'pvp2v2' ? 'VO-W02' : 'VO-W01', { force: true });
    } else if (resultStr === 'lose') {
      root.MathSound.podium(false);
      root.MathPartyVO.play('VO-L01', { force: true });
    }

    renderPodiumPage(resultStr, myScore, oppScore, me, opp, correctCount, durationSec, reward);
  }

  function renderPodiumPage(resultStr, myScore, oppScore, me, opp, correctCount, durationSec, reward) {
    if (root.WCMathTiming) root.WCMathTiming("party-result");
    updateCandyPill();
    syncAppUI();
    if (bodyEl) bodyEl.classList.remove('in-race');
    var Costumes = root.MathPartyCostumes;
    var isDraw = resultStr === 'draw';
    var firstIsMe = isDraw && isOnlineRace(race) ? race.myTeam === 'red' : resultStr !== 'lose';
    var firstRunner = firstIsMe ? me : opp;
    var secondRunner = firstIsMe ? opp : me;
    var firstScore = firstIsMe ? myScore : oppScore;
    var secondScore = firstIsMe ? oppScore : myScore;
    var firstPlace = isDraw ? '🤝 并列 ' : '🥇 ';
    var secondPlace = isDraw ? '🤝 并列 ' : '🥈 ';
    var titleTxt = resultStr === 'win' ? '🏆 派对冲线夺冠！' : (resultStr === 'draw' ? '🤝 旗鼓相当平局！' : '💨 就差一点，再来冲刺！');

    var ghostRecord = {
      v: 1,
      ghostId: 'g_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      owner: {
        nick: (root.WorldCornerAuth && root.WorldCornerAuth.getCurrentUser() && root.WorldCornerAuth.getCurrentUser().nickname) || root.MathPartyAI.generateNick(Date.now()),
        rankId: root.MathWorld.getRankInfo(root.MathStorage.get().xp).current.id,
        costumeId: me ? me.costumeId : 'S0'
      },
      unitId: race.unitId,
      mode: race.mode,
      timeline: race.timeline,
      result: { score: myScore, maxCombo: me ? me.maxCombo : 0, correctCount: correctCount, durationSec: durationSec },
      createdAt: new Date().toISOString()
    };

    bodyEl.style.padding = '14px';
    bodyEl.innerHTML =
      '<div class="party-podium-stage">' +
        '<div class="party-podium-col">' +
          '<div class="party-podium-egg first"><div class="party-runner-inner state-podium">' + Costumes.renderEggSvg(firstRunner ? firstRunner.costumeId : 'S0', 'celebrate', { crown: resultStr !== 'draw' }) + '</div></div>' +
          '<div class="party-podium-step first' + (isDraw ? ' tied' : '') + '"><div class="party-podium-name">' + firstPlace + esc(firstRunner ? firstRunner.name : '选手') + '</div><div class="party-podium-score">' + firstScore + '</div></div>' +
        '</div>' +
        '<div class="party-podium-col">' +
          '<div class="party-podium-egg"><div class="party-runner-inner state-idle">' + Costumes.renderEggSvg(secondRunner ? secondRunner.costumeId : 'S0', 'idle') + '</div></div>' +
          '<div class="party-podium-step second' + (isDraw ? ' tied' : '') + '"><div class="party-podium-name">' + secondPlace + esc(secondRunner ? secondRunner.name : '选手') + '</div><div class="party-podium-score">' + secondScore + '</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="party-card" style="text-align:center;">' +
        '<h3 style="margin:0 0 6px;">' + titleTxt + '</h3>' +
        '<p style="margin:0 0 10px;font-size:13px;color:#475569;">答对 <strong>' + correctCount + '/8</strong> 题 · 最高连击 <strong>' + (me ? me.maxCombo : 0) + '</strong> · 用时 <strong>' + durationSec + 's</strong></p>' +
        '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;font-size:13px;font-weight:800;">' +
          '<span style="background:#dcfce7;color:#166534;padding:4px 10px;border-radius:999px;">⚡ +' + reward.xpEarned + ' 点经验</span>' +
          (reward.candyEarned > 0 ? '<span style="background:#fef3c7;color:#92400e;padding:4px 10px;border-radius:999px;">🍬 获得 1 颗糖果盲盒！</span>' : '') +
          (reward.unlockedHidden ? '<span style="background:#14532d;color:#f8fafc;padding:4px 10px;border-radius:999px;">🏅 解锁隐藏款「满分金榜蛋」！</span>' : '') +
        '</div>' +
      '</div>' +
      (reward.candyPending > 0 ? '<button type="button" class="btn-3d btn-green full-btn" style="margin-bottom:10px;" id="btn-podium-candy">🎁 剥糖纸拆开盲盒（待拆 ' + reward.candyPending + '）</button>' : '') +
      '<div id="podium-candy-out" style="text-align:center;font-size:13px;font-weight:800;color:#b45309;margin-bottom:8px;"></div>' +
      '<div class="party-podium-actions">' +
        '<button type="button" class="btn-3d btn-blue" id="btn-save-ghost">👻 分享幽灵蛋</button>' +
        '<button type="button" class="btn-3d btn-outline" id="btn-party-again">🔁 再来一局</button>' +
      '</div>' +
      '<div id="ghost-share-panel" class="party-share-panel" hidden>' +
        '<div id="ghost-share-link-row" hidden>' +
          '<label for="ghost-share-url">挑战链接</label>' +
          '<input id="ghost-share-url" class="party-share-url" type="text" readonly>' +
          '<div class="party-share-btns">' +
            '<button type="button" class="btn-3d btn-outline" id="btn-copy-ghost">复制链接</button>' +
            '<button type="button" class="btn-3d btn-outline" id="btn-share-ghost" hidden>分享</button>' +
          '</div>' +
        '</div>' +
        '<div id="ghost-share-status" role="status" aria-live="polite" style="font-size:13px;"></div>' +
      '</div>' +
      '<button type="button" class="btn-3d btn-outline full-btn" id="btn-back-lobby">返回派对大厅</button>';

    var candyBtn = $('btn-podium-candy');
    if (candyBtn) {
      candyBtn.addEventListener('click', function () {
        var st = root.MathStorage.get();
        var party = root.MathStorage.getParty();
        var res = root.MathStorage.openCandyBox(Costumes.getLockedIds(st.xp, party));
        if (!res) return;
        root.MathSound.candyPop();
        updateCandyPill();
        candyBtn.disabled = root.MathStorage.getParty().candyPending <= 0;
        $('podium-candy-out').textContent = res.kind === 'trial'
          ? ('🎉 拆出「' + Costumes.getById(res.costumeId).name + '」24 小时试用券！')
          : ('⭐ 拆出 ' + res.stars + ' 颗星星糖！');
      });
    }

    var ghostButton = $('btn-save-ghost');
    var sharePanel = $('ghost-share-panel');
    var linkRow = $('ghost-share-link-row');
    var linkField = $('ghost-share-url');
    var shareStatus = $('ghost-share-status');
    var shareButton = $('btn-share-ghost');
    var shareText = '我跑出了 ' + myScore + ' 分！敢来追我的数学派对幽灵蛋吗？';
    var savedLocally = false;

    ghostButton.addEventListener('click', async function () {
      if (ghostButton.disabled) return;
      root.MathSound.tap();
      ghostButton.disabled = true;
      sharePanel.hidden = false;
      shareStatus.textContent = '正在生成挑战链接…';
      try {
        if (!savedLocally) {
          root.MathStorage.saveLocalGhost(ghostRecord);
          savedLocally = true;
          track('party_ghost_share', {});
        }
        var up = await root.MathPartyAPI.uploadGhost(ghostRecord);
        if (!up || typeof up.ghostId !== 'string' || !up.ghostId.trim()) {
          throw new Error('Missing published ghost ID');
        }
        linkField.value = location.origin + '/math/?ghost=' + encodeURIComponent(up.ghostId);
        linkRow.hidden = false;
        shareButton.hidden = typeof navigator.share !== 'function';
        shareStatus.textContent = '挑战链接已生成，可复制发给朋友。';
        ghostButton.textContent = '挑战链接已生成';
      } catch (err) {
        shareStatus.textContent = savedLocally
          ? '录像已保存在本机，但挑战链接未生成。可点上方按钮重试。'
          : '未能保存录像。可点上方按钮重试。';
        ghostButton.disabled = false;
        ghostButton.textContent = '重试生成链接';
      }
    });

    $('btn-copy-ghost').addEventListener('click', async function () {
      if (!linkField.value) return;
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(linkField.value);
        shareStatus.textContent = '挑战链接已复制。';
      } catch (err) {
        linkField.focus();
        linkField.select();
        shareStatus.textContent = '无法自动复制，长按或选中上方链接即可手动复制。';
      }
    });

    shareButton.addEventListener('click', async function () {
      if (!linkField.value || typeof navigator.share !== 'function') return;
      try {
        await navigator.share({ title: '数学派对 · 幽灵蛋挑战', text: shareText, url: linkField.value });
      } catch (err) {
        if (!err || err.name !== 'AbortError') shareStatus.textContent = '暂时无法调起分享，可复制链接发送。';
      }
    });

    $('btn-party-again').addEventListener('click', function () {
      root.MathSound.tap();
      if (race.mode === 'ai') startAiRace(lobbyState.personaId, race.unitId);
      else renderLobby();
    });

    $('btn-back-lobby').addEventListener('click', function () {
      root.MathSound.tap();
      renderLobby();
    });
  }

  function init() {
    if (initialized) return;
    initialized = true;
    var params = new URLSearchParams(location.search || '');
    var ghostId = params.get('ghost');
    if (ghostId) {
      setTimeout(function () { open({ ghostId: ghostId }); }, 400);
    }
  }

  root.MathPartyApp = {
    init: init,
    open: open,
    close: close
  };
})(typeof window !== 'undefined' ? window : globalThis);
