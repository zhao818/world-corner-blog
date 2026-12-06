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
