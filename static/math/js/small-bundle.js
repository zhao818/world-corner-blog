/* 首屏小包合并（#8）：peer-hints + forum-entry + feedback-viewport + retry-insight，顺序与原 index.html 一致。改任一模块后直接改本文件并跑 bump-cache.js。 */

/* ===== peer-hints.js ===== */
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

/* ===== forum-entry.js ===== */
(function (win) {
  'use strict';
  var check;
  var row=document.getElementById('math-forum-question-row');
  var link=document.getElementById('math-forum-question');
  var general=document.getElementById('math-forum-link');
  function ready(){
    if(!win.WorldCornerAuth || !win.WorldCornerAuth.mathForum)return Promise.resolve(false);
    if(!check)check=fetch('https://site.worldcorner.xyz/api/math-forum/v1/list',{
      credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
      signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(5000):undefined
    }).then(r=>r.ok).catch(()=>false);
    return check;
  }
  var mineBox=document.getElementById('math-forum-mine');
  var mineList=document.getElementById('math-forum-mine-list');
  var jumpMine=document.getElementById('btn-jump-forum-mine');
  var jumpHome=document.getElementById('btn-jump-forum-home');
  var mineRequest;
  var mineHeading=mineBox?.querySelector('summary small');
  function syncMineShortcut(){if(jumpMine&&mineBox)jumpMine.hidden=mineBox.hidden;}
  if(jumpMine&&mineBox){
    jumpMine.addEventListener('click',function(){
      mineBox.open=true;
      var reduce=win.matchMedia&&win.matchMedia('(prefers-reduced-motion: reduce)').matches;
      mineBox.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
    });
  }
  function add(tag,text,root){
    var el=document.createElement(tag); el.textContent=text; root.append(el); return el;
  }
  async function loadMine(){
    var auth=win.WorldCornerAuth;
    if(!mineBox||!mineList||!auth||!auth.mathForum)return;
    if(mineRequest)mineRequest.abort();
    var current=new AbortController();
    mineRequest=current;
    var timeout=setTimeout(()=>current.abort(),6500);
    var developer=auth.isDeveloper && auth.isDeveloper();
    mineList.replaceChildren();
    if(mineHeading)mineHeading.textContent='数学互助区';
    if(developer){mineBox.hidden=false;add('p','正在读取你的投稿…',mineList);}
    else mineBox.hidden=true;
    syncMineShortcut();
    try {
      var r=await auth.mathForum('mine',{},current.signal);
      if(mineRequest!==current)return;
      mineList.replaceChildren();
      if(!r.ok||!Array.isArray(r.data?.items)){
        if(developer)add('p',r.status===401?'请用投稿时的账号登录后查看。':'暂时无法读取投稿，请稍后再试。',mineList);
        syncMineShortcut();
        return;
      }
      mineBox.hidden=false;
      syncMineShortcut();
      var rows=r.data.items.filter(x=>x&&(x.status==='pending'||x.status==='approved'));
      if(!rows.length){add('p','你还没有在数学互助区投稿。',mineList);return;}
      if(mineHeading)mineHeading.textContent=rows.length+' 条投稿';
      rows.forEach(function(item){
        var article=add('article','',mineList);
        add('strong',item.parent_id?'我的回复':(item.title||'我的思路'),article);
        var status=add('p',item.status==='pending'?'待审核 · 仅你和审核人员可见':'审核通过 · 已公开',article);
        status.className='review-post-state '+item.status;
      });
    } catch (_) {
      if(mineRequest===current && developer){
        mineList.replaceChildren();
        add('p','暂时无法读取投稿，请稍后再试。',mineList);
      }
    } finally {clearTimeout(timeout);}
  }
  win.MathForumEntry={
    check: function(){loadMine();ready().then(ok=>{if(general)general.hidden=!ok;if(jumpHome)jumpHome.hidden=!ok;});},
    reset: function(){if(row)row.hidden=true;if(link)link.onclick=null;},
    question:function(course,prompt,valid){
      ready().then(ok=>{
        if(!ok||!valid()||!row||!link)return;
        row.hidden=false;
        link.onclick=function(){
          var a=win.WorldCornerAuth;
          link.href=a&&typeof a.isDeveloper==='function'&&a.isDeveloper()?'/math/forum/?mode=editor':'/math/forum/';
          var match=/^g([1-9]|1[0-2])$/.exec(course||'');
          try{
            sessionStorage.setItem('wc-math-forum-intent',JSON.stringify({
              grade:match?match[1]:'',body:String(prompt||'').trim().slice(0,320),time:Date.now()
            }));
          }catch(_){}
        };
      });
    }
  };
})(window);

/* ===== feedback-viewport.js ===== */
(function () {
  'use strict';

  var overlay = document.getElementById('play-overlay');
  var drawer = document.getElementById('feedback-drawer');
  if (!overlay || !drawer) return;
  var viewport = window.visualViewport;
  var frame = 0;

  function activeField() {
    var field = document.activeElement;
    return field && drawer.contains(field) && field.matches('textarea');
  }

  function reveal(field) {
    var drawerRect = drawer.getBoundingClientRect();
    var fieldRect = field.getBoundingClientRect();
    var room = drawerRect.height;
    var label = field.closest('label');
    var start = label ? label.getBoundingClientRect().top : fieldRect.top;
    if (fieldRect.bottom - start + 24 > room) start = fieldRect.top;
    if (fieldRect.bottom > drawerRect.bottom - 12 || start < drawerRect.top + 12) {
      drawer.scrollTop += room < fieldRect.height + 24
        ? fieldRect.top - drawerRect.top - 12
        : start - drawerRect.top - 12;
    }
  }

  function adjust() {
    frame = 0;
    var normalZoom = !viewport || Math.abs(viewport.scale - 1) <= 0.02;
    if (!overlay.hidden && normalZoom) {
      var vvHeight = viewport ? viewport.height : innerHeight;
      var vvTop = viewport ? viewport.offsetTop : 0;
      var kbdOpen = Boolean(viewport && vvHeight < innerHeight - 60);
      var compact = vvHeight <= 520;
      overlay.classList.toggle('vv-active', kbdOpen);
      overlay.classList.toggle('vv-compact', compact);
      if (kbdOpen) {
        overlay.style.setProperty('--vv-height', vvHeight + 'px');
        overlay.style.setProperty('--vv-top', vvTop + 'px');
      } else {
        overlay.style.removeProperty('--vv-height');
        overlay.style.removeProperty('--vv-top');
      }
    } else {
      overlay.classList.remove('vv-active', 'vv-compact');
      overlay.style.removeProperty('--vv-height');
      overlay.style.removeProperty('--vv-top');
    }

    var field = document.activeElement;
    // Do not treat user zoom as a keyboard, or move non-editor quiz screens.
    if (!activeField() || overlay.hidden || drawer.hidden || !normalZoom) {
      overlay.classList.remove('feedback-editing');
      overlay.style.removeProperty('--feedback-visible-height');
      overlay.style.removeProperty('--feedback-visible-top');
      return;
    }
    overlay.classList.add('feedback-editing');
    overlay.style.setProperty('--feedback-visible-height', (viewport ? viewport.height : innerHeight) + 'px');
    overlay.style.setProperty('--feedback-visible-top', (viewport ? viewport.offsetTop : 0) + 'px');
    reveal(field);
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(adjust);
  }

  // Run before the native focus scroll, and again as the keyboard animates.
  drawer.addEventListener('focusin', adjust);
  drawer.addEventListener('focusout', queue);
  // Keep the keyboard/layout steady between pressing a form action and its click.
  drawer.addEventListener('pointerdown', function (event) {
    if (activeField() && event.isPrimary && event.button === 0 &&
        event.target.closest('button')) event.preventDefault();
  });
  window.addEventListener('resize', queue, { passive: true });
  if (viewport) {
    viewport.addEventListener('resize', queue, { passive: true });
    viewport.addEventListener('scroll', queue, { passive: true });
  }
  // Saving/canceling can remove the focused field without a blur event.
  new MutationObserver(function () {
    if (overlay.classList.contains('feedback-editing')) queue();
  }).observe(drawer, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(queue).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
})();

/* ===== retry-insight.js ===== */
(function(global){
  'use strict';
  var KEY='wc_math_retry_insights_v1';
  var byId=id=>document.getElementById(id);
  var revision=0;
  var groups=[
    ['functions',/函数|抛物线|斜率/],['equations',/方程|去分母|移项|未知数|不等式/],
    ['geometry',/角度|三角形|几何|面积|图形|体积/],['fractions',/分数|小数|分母|分子/],
    ['data',/概率|统计|平均数|频数/],['problems',/应用题|相遇|工程问题/],
    ['numbers',/四则|加法|减法|乘法|除法|有理数|整数|负数|温度/]
  ];
  function node(tag,text,parent){
    var el=document.createElement(tag);
    if(text!==undefined)el.textContent=text;
    if(parent)parent.append(el);
    return el;
  }
  function button(parent,text){
    var b=node('button',text,parent);b.type='button';b.className='btn-outline';return b;
  }
  function read(){
    try{var data=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(data)?data:[];}
    catch(_){return [];}
  }
  function write(data){try{localStorage.setItem(KEY,JSON.stringify(data.slice(0,30)));return true;}catch(_){return false;}}
  function reset(){
    revision++;
    var root=byId('math-retry-insight');
    if(root){root.hidden=true;root.replaceChildren();}
  }
  function notes(){
    var box=byId('math-retry-notes'), body=byId('math-retry-notes-list'), jump=byId('btn-jump-retry-notes');
    if(!box||!body)return;
    var rows=read();
    box.hidden=!rows.length;body.replaceChildren();
    if(jump){
      jump.hidden=box.hidden;
      if(!jump.dataset.bound){
        jump.dataset.bound='1';
        jump.addEventListener('click',function(){
          box.open=true;
          var reduce=global.matchMedia&&global.matchMedia('(prefers-reduced-motion: reduce)').matches;
          box.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
        });
      }
    }
    rows.forEach(function(r){
      if(!r||typeof r.id!=='string'||typeof r.note!=='string')return;
      var item=node('article',undefined,body);
      node('strong',r.where,item);
      node('p',r.prompt,item);node('p',r.note,item);
      button(item,'删除这条本机思路').onclick=function(){
        if(write(read().filter(x=>x&&x.id!==r.id)))notes();
      };
    });
  }
  function info(skill,q,current){
    var c=global.MathCurriculum;
    var courseId=c.getCourseIdOfSkill(skill);
    var course=c.getCourse(courseId);
    var level=null;
    if(current.mode==='level'&&current.level&&current.level.id)level=current.level;
    if(!level)level=c.getLevelById(skill.replace(/_s\d+$/,''));
    if(!level){
      var levels=c.getAllLevels();
      level=levels.find(l=>l.skills&&l.skills.indexOf(skill)!==-1&&(!courseId||c.getCourseOfLevel(l.id)?.id===courseId));
    }
    var unit=(level&&c.getUnitByLevelId(level.id))||current.unit;
    var steps=[course&&(course.name||course.title),unit&&unit.title,level&&level.title||q._reviewLevelTitle];
    var where=steps.filter(Boolean).filter((s,i,a)=>i===0||s!==a[i-1]).join(' · ')||'错题重练';
    var match=/^g(1[0-2]|[1-9])$/.exec(courseId||'');
    var grade=match?match[1]:'';
    var prompt=(byId('quiz-prompt').textContent||'').replace(/\s+/g,' ').trim().slice(0,320);
    var group=groups.find(g=>g[1].test(where+' '+prompt));
    return {where:where,grade:grade,prompt:prompt,topic:group?group[0]:'other',title:(level&&level.title)||q._reviewLevelTitle||'错题重练'};
  }
  function show(skill,q,current){
    reset();
    var root=byId('math-retry-insight');
    if(!root)return;
    var rev=revision, ctx=info(skill,q,current);
    var auth=global.WorldCornerAuth;
    var canShare=Boolean(ctx.grade&&auth&&auth.isDeveloper&&auth.isDeveloper()&&auth.mathForum);
    root.hidden=false;
    var header=node('div',undefined,root);header.className='insight-head';
    node('strong','把思路记下来',header);
    node('p',canShare?'给后来卡在这类题上的同学一个提示。':'为下次遇到同类题留个提示。',header);
    var open=button(root,canShare?'写下解题思路':'记下我的思路');
    open.onclick=function(){
      open.remove();
      var form=node('form',undefined,root);
      var recap=node('div',undefined,form);recap.className='insight-recap';
      node('small',ctx.where,recap);
      node('p',ctx.prompt,recap);
      var label=node('label','我是怎么想通的？',form);
      var entry=node('textarea','',label);
      entry.name='insight';entry.rows=2;entry.required=true;entry.minLength=3;entry.maxLength=150;
      entry.placeholder='例：我一开始以为……后来发现……，所以改用……';
      node('p',canShare?'写数学思路即可，不填姓名、学校或联系方式；审核通过才会公开。':'这条思路只保存在当前设备，不会发到互助区。',form);
      var actions=node('div',undefined,form);actions.className='insight-actions';
      var save=node('button',canShare?'提交思路审核':'保存到本机',actions);
      save.type='submit';save.className='btn-outline insight-primary';
      button(actions,'暂不写').onclick=reset;
      var status=node('p','',form);status.setAttribute('role','status');
      form.onsubmit=async function(e){
        e.preventDefault();
        var text=entry.value.trim();
        if(text.length<3){status.textContent='写一句你是怎么想通的。';return;}
        if(canShare){
          save.disabled=true;status.textContent='提交中…';
          try{
            var res=await auth.mathForum('post',{grade:ctx.grade,board:'methods',topic:ctx.topic,
              title:('纠错思路：'+ctx.title).slice(0,60),
              body:(ctx.where+'。重练题：'+ctx.prompt).slice(0,320),
              tried:'这类题之前做错了，重练后做对。',stuck:text},
              typeof AbortSignal.timeout==='function'?AbortSignal.timeout(8500):undefined);
            if(revision!==rev)return;
            if(!res.ok){status.textContent=res.data?.error||'暂时无法提交，思路仍在编辑框内。';return;}
            root.replaceChildren(node('p','思路已提交，审核通过后才会公开。'));
            var submitted=node('a','查看我的投稿',root);
            submitted.href='/math/forum/?mode=editor#mine';
          }catch(_){if(revision===rev)status.textContent='暂时无法确认是否提交成功，请查看我的帖子。';}
          finally{if(revision===rev)save.disabled=false;}
        }else{
          var list=read(), id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
          list.unshift({id:id,where:ctx.where,prompt:ctx.prompt,note:text});
          if(!write(list)){status.textContent='这个浏览器暂时不能保存，内容仍在编辑框里。';return;}
          root.replaceChildren(node('p','已保存在本机，可到「错题记录本」查看。'));
        }
      };
      entry.focus({preventScroll:true});
    };
  }
  global.MathRetryInsight={reset:reset,show:show,notes:notes};
})(window);
