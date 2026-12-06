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
