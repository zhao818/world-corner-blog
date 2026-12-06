(function (global) {
  'use strict';
  var turn = 0;
  var abort;
  var pilot = /^g7_u3_l[1-5]_s[12]$/;
  function byId(id) { return document.getElementById(id); }
  function node(tag, content) {
    var el = document.createElement(tag);
    if (content) el.textContent = content;
    return el;
  }
  function reset() {
    turn++;
    if (abort) abort.abort();
    abort = null;
    var box = byId('math-peer-hints');
    if (box) { box.hidden = true; box.open = false; }
    var body = byId('math-peer-hints-content');
    if (body) body.replaceChildren();
  }

  async function show(skill, correct, stillCurrent) {
    reset();
    var auth = global.WorldCornerAuth;
    var box = byId('math-peer-hints'), body = byId('math-peer-hints-content');
    if (!pilot.test(skill || '') || !box || !body || !auth || !auth.mathPeerHints) return;
    var version = turn;
    var active = function () { return version === turn && stillCurrent(); };
    var signal = (abort = new AbortController()).signal;
    // Navigation cancels reads only. A write already submitted may still commit.
    var listTimer = setTimeout(function () { if (version === turn && abort) abort.abort(); }, 5500);
    var initial;
    try {
      initial = await auth.mathPeerHints('list', {skill:skill}, signal);
    } catch (_) { return; }
    finally { clearTimeout(listTimer); }
    if (!active() || !initial.ok || !initial.data || !initial.data.ok) return;
    box.hidden = false;

    var state = initial.data;
    var notice = '';
    var paint = function () {
      body.replaceChildren();
      body.append(node('p','这是同一类题的思路，题目里的数字可能不同。'));
      if (state.notes.length === 0) body.append(node('p','还没有通过审核的同学分享，可以先看本题解析。'));
      state.notes.forEach(function (note) {
        var item = node('article');
        item.append(node('p', '卡在：' + note.stuck), node('p', '想通了：' + note.insight));
        body.append(item);
      });
      var status = node('p',notice);
      status.setAttribute('role','status');
      body.append(status);

      async function mutate(action, payload, btn) {
        btn.disabled = true;
        status.textContent = action === 'submit' ? '正在提交…' : '正在撤回…';
        var c = new AbortController();
        var timer = setTimeout(function () { c.abort(); }, 8500);
        try {
          var r = await auth.mathPeerHints(action,payload,c.signal);
          if (!active()) return;
          if (!r.ok || !r.data || !r.data.ok) {
            status.textContent = (r.data && r.data.error) || '暂时没成功，请稍后再试。';
            return;
          }
          notice = action === 'submit' ? '已提交，审核通过后才会匿名展示。' : '已撤回你的分享。';
          if (action === 'submit') state.mine = 'pending';
          else {
            state.mine = null;
            // Refresh anonymous approved entries so a withdrawn card disappears immediately.
            state.notes = [];
            try {
              var list = await auth.mathPeerHints('list',{skill:skill},c.signal);
              if (list.ok && list.data && list.data.ok) state = list.data;
            } catch (_) {}
          }
          if (active()) paint();
        } catch (_) {
          if (active()) status.textContent = '暂时无法确认结果。重新进入这类错题，可查看是否已提交。';
        } finally { clearTimeout(timer); if (active()) btn.disabled = false; }
      }

      if (state.mine) {
        body.append(node('p',state.mine === 'pending' ? '我的分享：待审核' : '我的分享：已公开（不显示账号）'));
        var withdraw = node('button','撤回我的分享');
        withdraw.className = 'btn-outline';
        withdraw.type = 'button';
        withdraw.addEventListener('click',function () { mutate('withdraw',{skill:skill},withdraw); });
        body.append(withdraw);
      } else if (correct && !state.signedIn) {
        body.append(node('p','想把思路留给下一位？在「我的」里登录后，再来分享。'));
      } else if (correct) {
        var form = node('form');
        var stuck = node('textarea'), insight = node('textarea');
        function input(el, title, tip, min, max) {
          var label = node('label',title);
          el.required = true; el.minLength = min; el.maxLength = max; el.placeholder = tip; el.rows = 2;
          label.append(el);
          form.append(label);
        }
        input(stuck,'我卡在哪一步？','例：移项时总记不住符号',3,80);
        input(insight,'后来我是怎么想通的？','例：不要想着搬过去，想成等式两边同时减去同一项。',6,160);
        form.append(node('p','只说思路，不贴完整答案，不填姓名、学校或联系方式。审核后匿名展示，最多 90 天，可随时撤回。'));
        var submit = node('button','提交思路供审核');
        submit.type = 'submit'; submit.className = 'btn-outline';
        form.append(submit);
        form.addEventListener('submit',function (event) {
          event.preventDefault();
          mutate('submit',{skill:skill,stuck:stuck.value,insight:insight.value},submit);
        });
        body.append(form);
      } else {
        body.append(node('p','看完试试下一道同类题，做通了也可以留下自己的想法。'));
      }
    };
    paint();
  }

  var mineTurn = 0;
  var mineAbort;
  async function mine(message) {
    var box = byId('math-peer-mine'), list = byId('math-peer-mine-list'), auth = global.WorldCornerAuth;
    if (!box || !list || !auth || !auth.mathPeerHints) return;
    var seq = ++mineTurn;
    if (mineAbort) mineAbort.abort();
    var c = (mineAbort = new AbortController());
    var timer = setTimeout(function () { c.abort(); },6000);
    try {
      var r = await auth.mathPeerHints('mine',{},c.signal);
      if (seq !== mineTurn) return;
      if (!r.ok || !r.data || !r.data.ok) { box.hidden = true; list.replaceChildren(); return; }
      box.hidden = false;
      list.replaceChildren();
      var status = node('p', message || (r.data.notes.length ? '此处可撤回待审核或已展示的思路。' : '你还没有在同题型互助里提交提示。'));
      status.setAttribute('role','status');
      list.append(status);
      r.data.notes.forEach(function (note) {
        var row = node('article');
        var title = global.MathCurriculum && global.MathCurriculum.getSkillTitle &&
            global.MathCurriculum.getSkillTitle(note.skill);
        row.append(node('p',(title || '七年级 · 一元一次方程') + ' · ' + (note.status === 'approved' ? '已公开' : '待审核')),
          node('p','卡在：'+note.stuck),node('p','想通了：'+note.insight));
        var b = node('button','撤回这条思路');
        b.type = 'button';
        b.className = 'btn-outline';
        b.addEventListener('click',async function () {
          b.disabled = true;
          var request = new AbortController();
          var timeout = setTimeout(function () { request.abort(); },8500);
          try {
            var result = await auth.mathPeerHints('withdraw',{skill:note.skill},request.signal);
            if (seq !== mineTurn) return;
            if (result.ok) { mine('已撤回。'); return; }
            status.textContent = '撤回未成功，请稍后重试。';
          } catch (_) { if (seq === mineTurn) status.textContent = '暂时无法确认结果，请刷新后查看。'; }
          finally { clearTimeout(timeout); if (seq === mineTurn) b.disabled = false; }
        });
        row.append(b);
        list.append(row);
      });
    } catch (_) { if (seq === mineTurn) { box.hidden = true; list.replaceChildren(); } }
    finally { clearTimeout(timer); }
  }
  global.MathPeerHints = { reset:reset, show:show, mine:mine };

})(window);
