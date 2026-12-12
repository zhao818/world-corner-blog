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
  function friends(panel,data){
    var box=node(panel,'details','','league-friends');
    node(box,'summary','我的好友码与申请');
    var code=node(box,'p','好友码 '+data.invite);
    code.style.userSelect='all';
    var input=node(box,'input','');
    input.placeholder='输入对方的 12 位好友码';
    input.setAttribute('aria-label','好友码');
    input.maxLength=12;
    button(box,'申请添加',()=>load('request',input.value));
    var outgoing=data.links.filter(r=>r.sender===data.alias).map(r=>r.receiver);
    var incoming=data.links.filter(r=>r.receiver===data.alias).map(r=>r.sender);
    var pending=false;
    new Set(incoming.concat(outgoing)).forEach(function(id){
      var sent=outgoing.includes(id), received=incoming.includes(id);
      var row=node(box,'div',(sent?(received?'好友 ':'已申请 '):'收到申请 ')+id,'league-contact');
      if(!sent){pending=true;button(row,'同意',()=>load('accept',id));}
      button(row,sent?(received?'移除':'撤回'):'拒绝',function(){
        if(!received || !sent || w.confirm('解除与 '+id+' 的好友关系？'))load('remove',id);
      });
    });
    box.open=pending||!data.links.length;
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
    if(!el('tab-league').classList.contains('active')){
      serial++;
      el('league-panel').textContent='';
      el('league-my-rank').textContent='—';
    }
  });
  w.MathLeague={
    open:function(sync){syncProgress=sync;load('board');},
    synced:function(){
      var auth=w.WorldCornerAuth;
      if(account() && auth.mathLeague)auth.mathLeague('sync','week').catch(function(){});
    }
  };
})(window);
