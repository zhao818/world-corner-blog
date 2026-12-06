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
  win.MathForumEntry={
    check: function(){ready().then(ok=>{if(general)general.hidden=!ok;});},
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
