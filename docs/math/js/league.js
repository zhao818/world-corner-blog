/* Public rows contain only generated aliases, awarded titles and league scores. */
(function(w){
  'use strict';
  var tab='week', serial=0, syncProgress;
  var el=id=>document.getElementById(id);
  function node(parent,tag,txt,cls){
    var n=document.createElement(tag);
    if(cls)n.className=cls;
    n.textContent=txt;
    parent.appendChild(n);
    return n;
  }
  function button(parent,text,click,cls){
    var b=node(parent,'button',text,cls||'league-action');
    b.type='button'; b.onclick=click;
    return b;
  }
  function account(){return w.WorldCornerAuth?.getCurrentUser()?.id;}
  var draft='', owner;
  function friends(panel,data){
    var box=node(panel,'section','','league-friends');
    var mine=node(box,'div','','league-contact');
    node(mine,'span','我的好友码');
    var code=node(mine,'strong',data.invite,'friend-own-code');
    button(mine,'复制',async function(){
      try{
        await navigator.clipboard.writeText(data.invite);
        status.textContent='已复制我的好友码';
      }catch(e){
        status.textContent='请长按上方的 12 位好友码复制';
      }
    });
    var editor=node(box,'fieldset','','friend-editor');
    node(editor,'label','输入对方的 12 位好友码').htmlFor='friend-entry';
    var input=node(editor,'input','');
    input.id='friend-entry';
    input.placeholder='点下方按键或长按粘贴';
    input.autocomplete='off';
    input.spellcheck=false;
    input.inputMode='none';
    input.value=draft;
    var status=node(editor,'div','','friend-status');
    status.setAttribute('role','status');
    function update(value){
      var normalized=value.normalize('NFKC').trim().replace(/^(?:我的)?好友码\s*:?\s*/,'').replace(/[\s-]/g,'').toUpperCase();
      if(input.value!==normalized)input.value=normalized;
      draft=normalized;
      status.textContent=/[^0-9A-F]/.test(draft)?'只能输入数字和 A 到 F':
        draft.length>12?'超过 12 位，请核对好友码':
        draft===data.invite?'这是你自己的好友码':
        draft.length===8?'8 / 12 位，请确认没有使用榜单代号':draft.length+' / 12 位';
    }
    update(draft);
    input.oninput=e=>{if(!e.isComposing)update(input.value);};
    input.oncompositionend=()=>update(input.value);
    input.onfocus=()=>editor.scrollIntoView({block:'start'});
    var pad=node(editor,'div','','friend-pad');
    for(const key of '1234567890ABCDEF'){
      button(pad,key,()=>{
        var start=input.selectionStart,end=input.selectionEnd;
        if(input.value.length-(end-start)>=12){status.textContent='已满 12 位，请先退格或清空';return;}
        input.setRangeText(key,start,end,'end');
        update(input.value);
      });
    }
    var tools=node(editor,'div','','friend-tools');
    button(tools,'退格',()=>{
      var start=input.selectionStart,end=input.selectionEnd;
      input.setRangeText('',start===end?Math.max(0,start-1):start,end,'end');
      update(input.value);
    });
    button(tools,'清空',()=>update(''));
    button(tools,'粘贴',async function(){
      try{
        var text=await navigator.clipboard.readText();
        if(editor.isConnected&&!editor.disabled)update(text);
      }catch(e){status.textContent='请长按输入框，选择粘贴';}
    });
    var allowKeyboard=!w.WorldCornerNativeSso;
    try{
      if(!allowKeyboard)allowKeyboard=JSON.parse(w.WorldCornerNativeSso.getAppInfo()).versionCode>=10;
    }catch(e){ /* Older shells can only use the inline keypad safely. */ }
    if(allowKeyboard){
      button(tools,'键盘',()=>{
        input.blur();
        input.inputMode='text';
        input.focus();
      });
    }
    button(editor,'申请添加',async function(){
      update(input.value);
      if(!/^[0-9A-F]{12}$/.test(draft)||draft===data.invite){
        if(/^[0-9A-F]{0,11}$/.test(draft))status.textContent='请再输入 '+(12-draft.length)+' 位好友码';
        return;
      }
      var id=serial, uid=account();
      editor.disabled=true;
      status.textContent='正在申请…';
      try{
        var r=await w.WorldCornerAuth.mathLeague('request','friends',draft);
        if(id!==serial||uid!==account())return;
        if(!r.ok||!r.data)throw new Error(r.data?.error||'申请失败，请重试');
        draft='';
        panel.textContent='';
        display(r.data,panel);
        panel.querySelector('.friend-status').textContent='申请已提交，请查看下方好友列表';
      }catch(e){
        editor.disabled=false;
        status.textContent=e.message==='Failed to fetch'?'暂时无法联网，请重试':e.message;
      }
    },'btn-3d btn-green full-btn');
    var outgoing=data.links.filter(r=>r.sender===data.alias).map(r=>r.receiver);
    var incoming=data.links.filter(r=>r.receiver===data.alias).map(r=>r.sender);
    new Set(incoming.concat(outgoing)).forEach(function(id){
      var sent=outgoing.includes(id), received=incoming.includes(id);
      var row=node(box,'div',(sent?(received?'好友 ':'已申请 '):'收到申请 ')+id,'league-contact');
      if(!sent)button(row,'同意',()=>load('accept',id));
      button(row,sent?(received?'移除':'撤回'):'拒绝',function(){
        if(!received || !sent || w.confirm('解除与 '+id+' 的好友关系？'))load('remove',id);
      });
    });
  }
  function display(data,panel){
    if(!data.joined){
      node(panel,'p','自愿加入。用随机代号展示你的分数和佩戴称号，不展示邮箱。好友需要双方确认。');
      button(panel,'加入真人榜',()=>load('join'), 'btn-3d btn-green full-btn');
      return;
    }
    var me=data.rows.find(r=>r.alias===data.alias);
    el('league-my-rank').textContent=me?'#'+me.pos:'—';
    var line=node(panel,'div','我的代号 '+data.alias,'league-contact');
    button(line,'刷新',()=>load('board'));
    if(tab==='friends')friends(panel,data);
    node(panel,'p',tab==='week'?'本周自 '+data.week+' 起 · 按新增榜单分排名':tab==='friends'?'仅显示自己与已确认的好友':'包含历史通关分和满分奖励','league-note');
    var list=node(panel,'div','','league-list');
    list.id='league-list';
    data.rows.forEach(function(r){
      var mine=r.alias===data.alias;
      var row=node(list,'div','','league-row'+(mine?' is-me':'')+(r.pos<=3?' top-'+r.pos:''));
      node(row,'span',['','🥇','🥈','🥉'][r.pos]||String(r.pos),'league-pos');
      var user=node(row,'div','','league-user');
      node(user,'div',mine?'我 · '+r.alias:'学员 '+r.alias,'league-name');
      node(user,'div',r.title||'未佩戴称号','league-sub');
      node(row,'strong',r.points+' 分','league-xp');
    });
    if(data.rows.length===1)node(panel,'p',tab==='friends'?'分享好友码，和朋友一起学习。':'目前只有你加入，等待新伙伴。','league-note');
    button(panel,'退出真人榜',function(){
      if(w.confirm('退出后移除排名和好友关系。学习记录仍保留。确定退出？'))load('leave');
    });
  }
  async function load(action,code){
    var id=++serial, auth=w.WorldCornerAuth, uid=account(), panel=el('league-panel');
    if(uid!==owner||action==='leave')draft='';
    owner=uid;
    panel.textContent='';
    el('league-title').textContent={week:'本周进步榜',all:'累计总榜',friends:'好友总榜'}[tab];
    el('league-my-rank').textContent='—';
    document.querySelectorAll('[data-board]').forEach(function(b){
      b.setAttribute('aria-pressed',String(b.dataset.board===tab));
      b.onclick=function(){tab=b.dataset.board;load('board');};
    });
    if(!uid){
      node(panel,'p','登录后可自愿加入真人榜。未登录也可以继续闯关和解锁称号。');
      if(auth)button(panel,'登录后查看',()=>auth.openModal({app:'math',onSuccess:async function(){
        await syncProgress();load('board');
      }}),'btn-3d btn-green full-btn');
      return;
    }
    panel.textContent='正在读取云端成绩…';
    try{
      if(action==='join'){
        if(!await syncProgress())throw new Error('请先完成进度同步，再加入榜单。');
        if(uid!==account() || id!==serial)return;
      }
      var r=await auth.mathLeague(action,tab,code);
      if(uid!==account()||id!==serial)return;
      if(!r.ok||!r.data)throw new Error(r.data?.error||'榜单暂时不可用');
      panel.textContent='';
      display(r.data,panel);
    }catch(e){
      if(id!==serial||uid!==account())return;
      panel.textContent='';
      node(panel,'p',e.message==='Failed to fetch'?'暂时无法联网，学习进度仍保存在本机。':e.message);
      button(panel,'重新读取',()=>load('board'));
    }
  }
  w.addEventListener('wc-auth-change',function(){
    if(account()!==owner)draft='';
    if(!el('tab-league').classList.contains('active')){
      serial++;
      el('league-panel').textContent='';
      el('league-my-rank').textContent='—';
    }
  });
  function revealInput(){
    var input=el('friend-entry');
    if(input && document.activeElement===input)input.scrollIntoView({block:'center'});
  }
  w.addEventListener('resize',revealInput);
  w.visualViewport?.addEventListener('resize',revealInput);
  w.MathLeague={
    open:function(sync){syncProgress=sync;load('board');},
    synced:function(){
      var auth=w.WorldCornerAuth;
      if(account() && auth.mathLeague)auth.mathLeague('sync','week').catch(function(){});
    }
  };
})(window);
