/* 循循善诱 AI 数学助教（复用世界一隅主站流式接口 + 当前题目上下文感知 + 离线兜底） */
(function (global) {
  'use strict';

  var AI_API = 'https://api.worldcorner.xyz/community/api/ai';
  var history = [];
  var isBusy = false;
  var activeQuestion = null;
  var cancelRequest = null;
  var contextProvider = null;

  function $(id) { return document.getElementById(id); }

  function stripHtml(html) {
    var source = String(html || '').replace(/<svg[\s\S]*?<\/svg>/gi, ' [图解] ')
      .replace(/<br\s*\/?>|<\/(?:p|div|li)>/gi, ' ');
    var plain = global.MathEngine ? global.MathEngine.mathPlainText(source) : source.replace(/<[^>]+>/g, ' ');
    return plain.replace(/\s+/g, ' ').trim();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Parse delimited formulas before Markdown, so line breaks and bold cannot break TeX.
  // Also accept common bare commands in model replies that forgot to add delimiters.
  var texTokens = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$|(^|[^\\$])\$([^$\r\n]+)\$(?!\$)|(\\(?:d?frac|tfrac)\s*\{(?:[^{}]|\{[^{}]*\})*\}\s*\{(?:[^{}]|\{[^{}]*\})*\}|\\sqrt(?:\[[^\]]*\])?\s*\{(?:[^{}]|\{[^{}]*\})*\})/g;

  var unfinishedTex = /\\[([]|\$\$|(?<![\\$])\$(?=[a-z\\0-9]|$)|\\(?:[a-z]+)?(?=\{|$)/i;

  function renderReply(node, text, partial) {
    var formulas = [];
    var source = String(text || '');
    var marker = '\ue000';
    while (source.indexOf(marker) !== -1) marker += '\ue000';
    var end = 0;
    var tokens = source.replace(texTokens, function (all, inline, block, dollars, prefix, money, bare, index) {
      if (bare && partial && /\\[([]|\$\$/.test(source.slice(end, index))) return all;
      if (money && !/[\\_^=+\-*/<>]|^\s*[a-zA-Z0-9.]+\s*$/.test(money)) return all;
      var expression = inline || block || dollars || money || bare;
      if (!expression || expression.length > 1600) return all;
      end = index + all.length;
      var n = formulas.push({ expression: expression, display: block != null || dollars != null }) - 1;
      return (prefix || '') + marker + n + '\ue001';
    });
    if (partial) {
      // The server may split "\(" or "\frac{…}{…}" across chunks.
      // Keep the unfinished formula out of the bubble until the next chunk.
      var tail = source.slice(end);
      var open = unfinishedTex.exec(tail);
      if (open) tokens = tokens.slice(0, tokens.length - tail.length + open.index);
    }
    // Reuse the native fraction renderer for plain replies and math inside prose.
    var safe = escapeHtml(tokens.replace(/(^|[^\d.])([−-]?\d+)[ \t]+(\d+)[ \t]*\/[ \t]*(\d+)(?![\d./])/g,
      function (all, prefix, whole, n, d) { return +n > 0 && +n < +d ? prefix + whole + '又' + n + '/' + d : all; }));
    safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/\x60([^\x60]+)\x60/g, function (all, code) {
      if (code.indexOf(marker) !== -1 || /^[\dxyz() .+−\-*/^=]+$/.test(code) && /[\/^=]/.test(code)) return code;
      return '<code class="tutor-code">' + code + '</code>';
    });
    safe = safe.replace(/\r?\n/g, '<br>');
    safe = safe.replace(new RegExp(marker + '(\\d+)\\ue001', 'g'), '<span class="tutor-math" data-tutor-math="$1"></span>');
    node.innerHTML = safe;
    node.querySelectorAll('[data-tutor-math]').forEach(function (slot) {
      var formula = formulas[Number(slot.getAttribute('data-tutor-math'))];
      slot.removeAttribute('data-tutor-math');
      if (!formula) return;
      slot.classList.toggle('tutor-math-block', formula.display);
      try {
        global.katex.render(formula.expression, slot, {
          output: 'mathml', displayMode: formula.display, trust: false, throwOnError: true, maxExpand: 300, maxSize: 12
        });
      } catch (e) {
        // Keep a readable text fallback instead of exposing TeX delimiters or error markup.
        slot.textContent = formula.expression
          .replace(/\\(?:d?frac|tfrac)\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, function (all, n, d) {
            return (/^[−-]?\w+$/.test(n) ? n : '(' + n + ')') + '/' + (/^[−-]?\w+$/.test(d) ? d : '(' + d + ')');
          })
          .replace(/\\(times|div|cdot|leq?|geq?|neq|pm|pi|theta|rightarrow)\b/g, function (all, cmd) {
            return {times:'×',div:'÷',cdot:'·',le:'≤',leq:'≤',ge:'≥',geq:'≥',neq:'≠',pm:'±',pi:'π',theta:'θ',rightarrow:'→'}[cmd];
          })
          .replace(/\\(?:left|right)\b|\\[,;!]/g, '');
      }
    });
    if (global.MathEngine) global.MathEngine.typesetFractions(node);
  }


  function getCtx() {
    if (typeof contextProvider === 'function') {
      try { return contextProvider() || {}; } catch (e) { return {}; }
    }
    return {};
  }

  function resetConversation() {
    if (cancelRequest) cancelRequest();
    history = [];
    var log = $('tutor-messages');
    if (log) log.textContent = '';
  }

  function syncConversation(ctx) {
    var question = ctx.question || null;
    if (activeQuestion !== question) {
      activeQuestion = question;
      resetConversation();
    }
  }

  function labelOf(list, id, key) {
    var hit = (list || []).find(function (x) { return x[key || 'id'] === id; });
    return hit ? stripHtml(hit.labelHtml) : String(id);
  }

  function renderQuickChips(ctx) {
    var wrap = $('tutor-quick-chips');
    if (!wrap) return;
    var chips = ctx.question
      ? [
        '这道题第一步该怎么想？',
        '用生活中的例子给我讲讲这个知识点',
        '帮我看看我哪里容易踩坑',
        '给我一步步拆解，但先别直接说最终答案'
      ]
      : [
        '按可汗学院顺序，我现在应该怎么学最顺？',
        '为什么负数乘负数等于正数？',
        '勾股定理 a²+b²=c² 怎么直观记住？',
        '一次函数 y=kx+b 的斜率和截距怎么理解？'
      ];

    var ctxBar = $('tutor-context-bar');
    if (ctxBar) {
      if (ctx.question) {
        ctxBar.innerHTML = '📌 <strong>已关联当前题</strong>（' + escapeHtml(ctx.levelTitle || '闯关中') + '）：<span class="tutor-question-math"></span>';
        renderReply(ctxBar.querySelector('.tutor-question-math'), stripHtml(ctx.question.promptHtml), false);
        ctxBar.hidden = false;
      } else if (ctx.nextLevelTitle) {
        ctxBar.innerHTML = '🧭 <strong>当前进度</strong>：' + escapeHtml(ctx.nextLevelTitle) + '（随时问我任何初高中数学问题）';
        ctxBar.hidden = false;
      } else {
        ctxBar.hidden = true;
      }
    }

    wrap.innerHTML = chips.map(function (c) {
      return '<button type="button" class="tutor-chip" data-q="' + escapeHtml(c) + '">' + escapeHtml(c) + '</button>';
    }).join('');

    wrap.querySelectorAll('.tutor-chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sendQuestion(btn.getAttribute('data-q'));
      });
    });
  }

  function appendMessage(role, html, extraClass) {
    var log = $('tutor-messages');
    if (!log) return null;
    var row = document.createElement('div');
    row.className = 'tutor-msg ' + role + (extraClass ? (' ' + extraClass) : '');
    row.innerHTML =
      '<div class="tutor-msg-avatar">' + (role === 'user' ? '🙂' : '🦊') + '</div>' +
      '<div class="tutor-msg-bubble">' + html + '</div>';
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
    return row;
  }

  // 把题目的交互结构转成文字，助教才能针对选项、配对项或网格作答
  function describeQuestion(q) {
    var extra = [];
    var letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    if ((q.type === 'choice' || q.type === 'multi_select') && q.options) {
      extra.push('【选项】' + q.options.map(function (o, i) { return letters[i] + '. ' + stripHtml(o.labelHtml); }).join('　'));
    } else if (q.type === 'match' && q.left) {
      extra.push('【左列】' + q.left.map(function (l) { return stripHtml(l.labelHtml); }).join('、') +
        '；【右列】' + q.right.map(function (r) { return stripHtml(r.labelHtml); }).join('、'));
    } else if (q.type === 'point') {
      extra.push('【网格】x 从 ' + q.xMin + ' 到 ' + q.xMax + '，y 从 ' + q.yMin + ' 到 ' + q.yMax + '，在整数格点上点击');
      if (q.marks && q.marks.length) extra.push('【图中已标出的点】' + q.marks.map(function (m) { return '(' + m.x + ', ' + m.y + ')' + (m.label || ''); }).join(' '));
    } else if (q.type === 'number_line') {
      extra.push('【数轴】刻度范围 ' + q.min + ' 到 ' + q.max);
    } else if (q.type === 'visual_bar') {
      extra.push('【涂色条】共 ' + q.totalCells + ' 格，每格表示 ' + q.cellStepValue + (q.unitLabel || ''));
    } else if (q.type === 'step_blocks' && q.chips) {
      extra.push('【可选步骤块】' + q.chips.map(function (c) { return stripHtml(c.labelHtml); }).join('｜'));
    }
    return extra.length ? '\n' + extra.join('\n') : '';
  }

  function describeAnswer(q, raw) {
    if (raw === null || raw === undefined || raw === '') return '';
    if (q.type === 'point' && raw && typeof raw === 'object') return '(' + raw.x + ', ' + raw.y + ')';
    if (q.type === 'match' && raw && typeof raw === 'object') {
      return (q.left || []).filter(function (l) { return raw[l.id]; }).map(function (l) {
        var right = (q.right || []).filter(function (r) { return r.id === raw[l.id]; })[0];
        return stripHtml(l.labelHtml) + '→' + (right ? stripHtml(right.labelHtml) : '?');
      }).join('；');
    }
    if (Array.isArray(raw)) {
      if (q.type === 'step_blocks') return raw.map(function (id) { return labelOf(q.chips, id); }).join(' → ');
      if (q.type === 'multi_select') return raw.map(function (v) { return labelOf(q.options, v, 'value'); }).join('、');
      return raw.join('、');
    }
    return String(raw);
  }

  function buildPromptPayload(userText, ctx) {
    var lines = [
      '【角色与教学原则】你是「数学冒险」里的 AI 数学助教（小狐数老师）。请称呼我“同学”，严格做到：',
      '1. 循循善诱、答有所问：先直接回应我问的疑惑，再用生活化的直观比喻讲透底层原理。',
      '2. 启发式引导：如果我在做题，先带我迈出第一步，并抛出一个简单的小问题让我自己思考，除非我明确要求“直接给答案和完整步骤”，否则先不直接泄底最终答案。',
      '3. 表达简练清晰，适合手机竖屏阅读（分段短、重点加粗、每次控制在 180 字以内）。',
      '4. 答当前题时，必须使用以下【当前题目】给出的数字、符号和选项，不得把前一题或举例里的数字当成本题。举例时明确说“举个例子”。',
      '5. 行内公式用 \\(…\\)，独立公式用 \\[…\\]；分数用 \\frac{分子}{分母}，不要把公式放在代码块里。'
    ];
    if (ctx.levelTitle) lines.push('【当前关卡】' + ctx.levelTitle + (ctx.unitTitle ? ('（' + ctx.unitTitle + '）') : ''));
    if (ctx.lessonFormula) lines.push('【本关核心公式】' + stripHtml(ctx.lessonFormula));
    if (ctx.question) {
      lines.push('【当前题目】' + stripHtml(ctx.question.promptHtml) + describeQuestion(ctx.question));
      if (ctx.question.hint) lines.push('【题目提示】' + stripHtml(ctx.question.hint));
      var answerText = describeAnswer(ctx.question, ctx.userAnswer);
      if (answerText) lines.push('【我刚才的作答】' + answerText + (ctx.wasWrong ? '（答错了）' : ''));
    }
    lines.push('【我的问题】' + userText);
    return lines.join('\n');
  }

  function buildOfflineFallback(userText, ctx) {
    var parts = ['（当前云端助教暂忙，切换为本地离线苏格拉底引导）\n'];
    if (ctx.question) {
      parts.push('同学，我们先盯住这道题的**已知条件**：' + stripHtml(ctx.question.promptHtml));
      if (ctx.question.hint) {
        parts.push('\n💡 **第一步线索**：' + stripHtml(ctx.question.hint));
      }
      if (/答案|怎么算|步骤|直接/.test(userText) && ctx.question.explanationHtml) {
        parts.push('\n✅ **分步拆解**：' + stripHtml(ctx.question.explanationHtml));
      } else {
        parts.push('\n🤔 **小问题考考你**：顺着上面那条线索，你能先把第一步算出来发给我看看吗？如果想直接看完整拆解，点“直接告诉我步骤”即可。');
      }
    } else {
      parts.push('同学好！关于「' + userText + '」，建议从**最简单的数字代入**或**画图（数轴/坐标系/图形）**开始建立直觉。你也可以打开任意一关，在题目里点「🦊 问助教」，我就能结合具体题目一步步带你推导！');
    }
    return parts.join('\n');
  }

  function sendQuestion(rawText) {
    var text = String(rawText || '').trim();
    if (!text) return;
    var ctx = getCtx();
    var question = ctx.question || null;
    syncConversation(ctx);
    if (isBusy) return;
    renderQuickChips(ctx);

    var input = $('tutor-input');
    if (input) input.value = '';
    var sendBtn = $('btn-tutor-send');

    if (typeof global.wcMathTrack === 'function') {
      var trackCtx = ctx;
      global.wcMathTrack('ai_tutor_ask', {
        levelTitle: trackCtx.levelTitle || trackCtx.nextLevelTitle || '',
        qLen: text.length
      });
    }

    var userRow = appendMessage('user', '');
    renderReply(userRow.querySelector('.tutor-msg-bubble'), text, false);
    isBusy = true;
    if (sendBtn) sendBtn.disabled = true;

    var aiRow = appendMessage(
      'assistant',
      '<div class="tutor-thought-slot"></div>' +
      '<div class="tutor-stream-body"><span class="tutor-typing">🦊 正在结合本题构思引导思路…</span></div>'
    );
    var thoughtSlot = aiRow.querySelector('.tutor-thought-slot');
    var bodyEl = aiRow.querySelector('.tutor-stream-body');
    var log = $('tutor-messages');

    var messagesToSend = history.slice(-6);
    messagesToSend.push({ role: 'user', content: buildPromptPayload(text, ctx) });

    var fullReply = '';
    var fullThought = '';
    var thoughtBox = null;
    var thoughtBody = null;
    var finished = false;

    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer;

    function endRequest(abort) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      cancelRequest = null;
      isBusy = false;
      if (sendBtn) sendBtn.disabled = false;
      if (abort && controller) controller.abort();
    }

    cancelRequest = function () { endRequest(true); };

    function currentRequest() {
      if (finished) return false;
      var latest = getCtx();
      if ((latest.question || null) === question) return true;
      syncConversation(latest);
      renderQuickChips(latest);
      return false;
    }

    function finalize(replyText) {
      if (!currentRequest()) return;
      endRequest(false);
      if (thoughtBox) {
        thoughtBox.removeAttribute('open');
        if (thoughtBody) renderReply(thoughtBody, fullThought, false);
      }
      var finalOut = replyText && replyText.trim() ? replyText : buildOfflineFallback(text, ctx);
      renderReply(bodyEl, finalOut, false);
      history.push({ role: 'user', content: text });
      history.push({ role: 'assistant', content: finalOut });
      if (history.length > 10) history = history.slice(-10);
      if (log) log.scrollTop = log.scrollHeight;
    }

    timer = setTimeout(function () {
      finalize(fullReply);
      if (controller) controller.abort();
    }, 28000);

    fetch(AI_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller ? controller.signal : undefined,
      body: JSON.stringify({
        messages: messagesToSend,
        stream: true,
        tab: 'ai',
        lang: 'zh'
      })
    }).then(function (res) {
      if (!currentRequest()) return;
      if (!res.ok || !res.body) throw new Error('HTTP ' + res.status);
      var reader = res.body.getReader();
      var decoder = new TextDecoder('utf-8');
      var buf = '';

      function pump() {
        return reader.read().then(function (chunk) {
          if (!currentRequest()) return;
          buf += chunk.done ? decoder.decode() : decoder.decode(chunk.value, { stream: true });
          if (chunk.done && buf) buf += '\n';
          var lines = buf.split('\n');
          buf = lines.pop();
          for (var i = 0; i < lines.length; i++) {
            var line = lines[i].trim();
            if (!line.startsWith('data:')) continue;
            var raw = line.replace(/^data:\s*/, '');
            if (!raw) continue;
            try {
              var obj = JSON.parse(raw);
              if (obj.t) {
                if (!thoughtBox) {
                  thoughtBox = document.createElement('details');
                  thoughtBox.className = 'tutor-thought';
                  thoughtBox.innerHTML = '<summary>💭 助教思考过程 ▾</summary><div class="tutor-thought-body"></div>';
                  thoughtSlot.appendChild(thoughtBox);
                  thoughtBody = thoughtBox.querySelector('.tutor-thought-body');
                }
                fullThought += obj.t;
                if (thoughtBody) renderReply(thoughtBody, fullThought, true);
              }
              if (obj.d) {
                fullReply += obj.d;
                renderReply(bodyEl, fullReply, true);
                if (log) log.scrollTop = log.scrollHeight;
              }
              if (obj.done) {
                clearTimeout(timer);
                finalize(fullReply);
                return;
              }
            } catch (e) {}
          }
          if (chunk.done) { finalize(fullReply); return; }
          return pump();
        });
      }
      return pump();
    }).catch(function () {
      clearTimeout(timer);
      finalize(fullReply);
    });
  }

  function open(autoPrompt) {
    var drawer = $('tutor-backdrop');
    if (!drawer) return;
    var ctx = getCtx();
    syncConversation(ctx);
    drawer.hidden = false;
    renderQuickChips(ctx);
    var log = $('tutor-messages');
    if (log && log.children.length === 0) {
      appendMessage(
        'assistant',
        '你好同学！我是你的 <strong>AI 数学助教</strong> 🦊<br>做题卡壳时别慌，我不会冷冰冰甩答案，而是会顺着你的思路<strong>循循善诱、答有所问</strong>，一步步带你把原理想通。点下方问题，或直接打字问我吧！'
      );
    }
    if (autoPrompt) {
      sendQuestion(autoPrompt);
    } else {
      var input = $('tutor-input');
      if (input) setTimeout(function () { input.focus(); }, 180);
    }
  }

  function close() {
    var drawer = $('tutor-backdrop');
    if (drawer) drawer.hidden = true;
  }

  function clearHistory() {
    resetConversation();
    appendMessage('assistant', '对话已清空，随时可以把当前题目或不懂的概念发给我 🦊');
  }

  var FAB_STORAGE_KEY = 'wc_math_tutor_fab_v1';

  function loadFabPrefs() {
    try {
      var raw = global.localStorage && global.localStorage.getItem(FAB_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return { collapsed: false, side: 'right', yPct: 0.78 };
  }

  function saveFabPrefs(prefs) {
    try {
      if (global.localStorage) global.localStorage.setItem(FAB_STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  function initFabBehavior() {
    var wrap = $('tutor-fab-wrap');
    var fab = $('btn-tutor-fab');
    var toggle = $('btn-tutor-fab-toggle');
    if (!fab) return;
    if (!wrap) {
      fab.addEventListener('click', function () { open(); });
      return;
    }

    var prefs = loadFabPrefs();
    var justDragged = false;

    function applyPrefs() {
      var collapsed = !!prefs.collapsed;
      wrap.classList.toggle('is-collapsed', collapsed);
      wrap.classList.toggle('is-left', prefs.side === 'left');
      if (toggle) {
        toggle.textContent = collapsed ? '＋' : '−';
        toggle.setAttribute('aria-label', collapsed ? '展开 AI 助教按钮' : '收起 AI 助教按钮');
        toggle.setAttribute('title', collapsed ? '展开 AI 助教' : '收起按钮');
      }
      var vh = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 800;
      var yPct = typeof prefs.yPct === 'number' && isFinite(prefs.yPct) ? Math.max(0.14, Math.min(0.84, prefs.yPct)) : 0.78;
      var topPx = Math.round(Math.max(66, Math.min(vh - 130, yPct * vh)));
      wrap.style.top = topPx + 'px';
      wrap.style.bottom = 'auto';
      if (prefs.side === 'left') {
        wrap.style.left = 'max(10px, calc(50% - var(--max-w) / 2 + 10px))';
        wrap.style.right = 'auto';
      } else {
        wrap.style.right = 'max(10px, calc(50% - var(--max-w) / 2 + 10px))';
        wrap.style.left = 'auto';
      }
    }

    applyPrefs();

    var drag = null;
    wrap.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      drag = {
        id: e.pointerId,
        sx: e.clientX,
        sy: e.clientY,
        rect: wrap.getBoundingClientRect(),
        moved: false
      };
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.hypot(dx, dy) >= 8) {
        drag.moved = true;
        wrap.classList.add('is-dragging');
      }
      if (!drag.moved) return;
      var vw = window.innerWidth || 400;
      var vh = window.innerHeight || 800;
      var nx = Math.max(6, Math.min(vw - drag.rect.width - 6, drag.rect.left + dx));
      var ny = Math.max(60, Math.min(vh - 120, drag.rect.top + dy));
      wrap.style.left = nx + 'px';
      wrap.style.right = 'auto';
      wrap.style.top = ny + 'px';
      wrap.style.bottom = 'auto';
    });
    window.addEventListener('pointerup', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var wasMoved = drag.moved;
      wrap.classList.remove('is-dragging');
      if (wasMoved) {
        justDragged = true;
        setTimeout(function () { justDragged = false; }, 0);
        var r = wrap.getBoundingClientRect();
        var vw = window.innerWidth || 400;
        var vh = window.innerHeight || 800;
        prefs.side = (r.left + r.width / 2 < vw / 2) ? 'left' : 'right';
        prefs.yPct = Math.max(0.14, Math.min(0.84, r.top / Math.max(1, vh)));
        saveFabPrefs(prefs);
        applyPrefs();
      }
      drag = null;
    });
    window.addEventListener('pointercancel', function () {
      drag = null;
      wrap.classList.remove('is-dragging');
    });
    window.addEventListener('resize', applyPrefs);

    fab.addEventListener('click', function () {
      if (justDragged) return;
      if (prefs.collapsed) {
        prefs.collapsed = false;
        saveFabPrefs(prefs);
        applyPrefs();
        return;
      }
      open();
    });

    if (toggle) {
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        if (justDragged) return;
        prefs.collapsed = !prefs.collapsed;
        saveFabPrefs(prefs);
        applyPrefs();
      });
    }
  }

  function init(opts) {
    contextProvider = opts && opts.getContext ? opts.getContext : null;
    initFabBehavior();

    var closeBtn = $('btn-tutor-close');
    if (closeBtn) closeBtn.addEventListener('click', close);

    var clearBtn = $('btn-tutor-clear');
    if (clearBtn) clearBtn.addEventListener('click', clearHistory);

    var backdrop = $('tutor-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) close();
      });
    }

    var form = $('tutor-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = $('tutor-input');
        if (input && input.value.trim()) {
          sendQuestion(input.value);
        }
      });
    }
  }

  global.MathTutor = {
    init: init,
    open: open,
    close: close,
    sendQuestion: sendQuestion
  };
})(window);
