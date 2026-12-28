'use strict';
(function () {
  const STORE = 'mq_stories_progress_v1';
  const THEME = 'mq_theme_v1';
  const REQUIRED = ['pythagorean','fractions','negatives','probability','calculus'];
  const KINDS = {fiction:'虚构情境 · 为解释数学而设置',history:'历史线索 · 可查资料',math:'数学推导 · 理解为什么',application:'实际应用 · 连接今天'};
  const PALETTE={light:'#58CC02',dark:'#0f172a',sepia:'#f7f0dd'};
  const doc = document;
  const $ = id=>doc.getElementById(id);
  function node(tag,cls,value){const e=doc.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e}
  let progress;
  let lessons=[];
  let selected=null;
  let current=0;
  let transient={};
  let storageOK=true;
  const media=window.matchMedia('(prefers-color-scheme: dark)');
  function theme(){let choice='light';try{choice=localStorage.getItem(THEME)||'light'}catch{};if(!['light','dark','sepia','system'].includes(choice))choice='light';const actual=choice==='system'?(media.matches?'dark':'light'):choice;doc.documentElement.dataset.theme=actual;doc.documentElement.dataset.themeChoice=choice;doc.querySelector('meta[name="theme-color"]').content=PALETTE[actual]}
  theme();media.addEventListener?.('change',theme);window.addEventListener('storage',e=>{if(e.key===THEME||e.key===null)theme()});
  // All mutations are operations against fresh storage, serialized per origin where Web Locks is available.
  // A per-story epoch is a tombstone: a pre-clear operation never revives cleared progress.
  let pendingOps=[];
  function cleanProgress(raw){
    const out={active:null,stories:{}};
    if(raw&&typeof raw==='object'&&!Array.isArray(raw)){
      if(REQUIRED.includes(raw.active))out.active=raw.active;
      if(raw.stories&&typeof raw.stories==='object'){
        for(const id of REQUIRED){
          const r=raw.stories[id];if(!r||typeof r!=='object')continue;
          const story=lessons.find(x=>x.id===id);const known=story?new Set(story.chapters.map(c=>c.id)):null;
          const valid=x=>typeof x==='string'&&(!known||known.has(x));
          out.stories[id]={last:valid(r.last)?r.last:'',completed:Array.isArray(r.completed)?[...new Set(r.completed.filter(valid))].slice(0,50):[],epoch:Number.isSafeInteger(r.epoch)&&r.epoch>=0?r.epoch:0};
        }
      }
    }return out;
  }
  function readLatest(){
    let value;
    try{value=localStorage.getItem(STORE)}catch{return null}
    // A corrupt JSON value is not a denied storage access; the next successful operation repairs it.
    try{return cleanProgress(JSON.parse(value||'null'))}catch{return cleanProgress(null)}
  }
  function rec(p,id){return p.stories[id]||(p.stories[id]={last:'',completed:[],epoch:0})}
  function applyOp(p,o){
    const r=rec(p,o.id);
    if(o.type==='clear'){
      p.stories[o.id]={last:'',completed:[],epoch:r.epoch===Number.MAX_SAFE_INTEGER?0:r.epoch+1};return true;
    }
    if(o.type==='active'){p.active=o.id;return true}
    // The value is refreshed before writing; an operation captured before a clear is obsolete.
    if(o.epoch!==r.epoch)return false;
    if(o.complete)r.completed=[...new Set([...r.completed,o.complete])];
    if(o.last)r.last=o.last;
    p.active=o.id;return true;
  }
  async function commit(op){
    const transaction=()=>{
      const disk=readLatest();const next=disk||cleanProgress(progress);
      if(disk)for(const o of pendingOps)applyOp(next,o);
      const applied=applyOp(next,op);progress=cleanProgress(next);
      try{localStorage.setItem(STORE,JSON.stringify(progress));storageOK=true;pendingOps=[]}
      catch{storageOK=false;if(applied)pendingOps.push(op)}
      return applied;
    };
    if(navigator.locks?.request){
      try{return await navigator.locks.request(STORE,{mode:'exclusive'},transaction)}
      catch{/* file/older WebViews can deny the lock API; safe sequential read-modify-write fallback */}
    }
    return transaction();
  }
  progress=readLatest();if(!progress){progress=cleanProgress(null);storageOK=false}
  window.addEventListener('storage',e=>{
    if(e.key!==STORE&&e.key!==null)return;const disk=readLatest();if(!disk)return;
    const previous=selected?rec(progress,selected.id).epoch:null;
    for(const op of pendingOps)applyOp(disk,op);
    progress=disk;
    if(selected){
      const r=rec(progress,selected.id);
      if(r.epoch!==previous){current=selected.chapters.findIndex(c=>c.id===r.last);if(current<0)current=0;Object.keys(transient).filter(k=>k.startsWith(selected.id+':')).forEach(k=>delete transient[k])}
      render();
    }
  });
  const idPattern=/^[a-z][a-z0-9_-]{0,64}$/i;
  const str=(s,max=3000)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
  const unique=arr=>new Set(arr).size===arr.length;
  function safeUrl(input){
    if(!str(input,1000))return null;
    try{const u=new URL(input);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}
  }
  function validate(raw){
    if(!raw||raw.schema!==1||!Array.isArray(raw.stories)||raw.stories.length!==5)throw Error('故事数据版本或目录不完整');
    if(raw.stories.some(s=>!s||!REQUIRED.includes(s.id))||!unique(raw.stories.map(x=>x.id)))throw Error('故事编号无效');
    return raw.stories.map(s=>{
      if(!str(s.title,100)||!str(s.subtitle,180)||!str(s.summary,500)||!Array.isArray(s.chapters)||s.chapters.length>30||!Array.isArray(s.sources)||s.sources.length>40||!Array.isArray(s.quiz)||s.quiz.length>20||!Array.isArray(s.learningGoals)||!s.learningGoals.every(x=>str(x,500)))throw Error('故事结构无效：'+s.id);
      const sources=s.sources.map(r=>{
        if(!r||!idPattern.test(r.id||'')||!str(r.title,250)||!safeUrl(r.url)||!str(r.description,1500))throw Error('引用资料无效：'+s.id);
        return {...r,url:safeUrl(r.url)};
      });
      if(!unique(sources.map(x=>x.id)))throw Error('资料编号重复：'+s.id);
      const sourceIds=new Set(sources.map(x=>x.id));
      const chapters=s.chapters.map(c=>{
        if(!c||!idPattern.test(c.id||'')||!str(c.title,150)||!Object.hasOwn(KINDS,c.kind)||!Array.isArray(c.paragraphs)||!c.paragraphs.length||c.paragraphs.length>50||!c.paragraphs.every(x=>str(x,5000)))throw Error('章节结构无效：'+s.id);
        const refs=c.sources??[];
        if(!Array.isArray(refs)||!refs.every(x=>sourceIds.has(x))||!unique(refs))throw Error('章节引用未对应资料：'+s.id);
        if(c.kind==='history'&&!refs.length)throw Error('史实章节缺少出处：'+s.id);
        return {...c,sources:refs};
      });
      if(!unique(chapters.map(x=>x.id)))throw Error('章节编号重复：'+s.id);
      const quiz=s.quiz.map(q=>{if(!q||!idPattern.test(q.id||'')||!str(q.question,1000)||!Array.isArray(q.options)||q.options.length<2||q.options.length>6||!q.options.every(x=>str(x,500))||!unique(q.options)||!Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>=q.options.length||!str(q.explanation,3000))throw Error('练习结构无效：'+s.id);return q});
      if(!unique(quiz.map(x=>x.id)))throw Error('练习编号重复：'+s.id);
      // The existing math shell has no validated direct lesson URL; only course landing is permitted.
      const label=s.related&&str(s.related.label,200)?s.related.label:'返回数学冒险 · 课程选择';
      return {...s,sources,chapters,quiz,related:{label,href:'../'}};
    });
  }
  function record(s){return rec(progress,s.id)}
  function validCompleted(s){const known=new Set(s.chapters.map(c=>c.id));return new Set(record(s).completed.filter(id=>known.has(id)))}
  function shelf(){
    const list=$('story-list');list.replaceChildren();
    for(const s of lessons){const b=node('button','story-button');b.type='button';b.setAttribute('aria-current',selected?.id===s.id?'true':'false');
      b.append(node('span','story-title',s.title),node('span','story-desc',s.subtitle));
      b.append(node('span','story-progress',s.chapters.length?('已完成 '+validCompleted(s).size+'/'+s.chapters.length+' 章'):'样板编写中'));
      b.addEventListener('click',()=>openStory(s.id,true));list.append(b);
    }
  }
  function section(title){const d=node('section','quiz');d.append(node('h3','',title));return d}
  function renderQuiz(s){
    if(!s.quiz.length)return null;
    const box=section('读完，来挑战一下');box.append(node('p','notes','这些题帮助你检验理解，不扣生命值、不计现有学习积分。可以重试。'));
    for(const q of s.quiz){const card=node('article','q-card');card.append(node('p','question',q.question));const opts=node('div','q-options');const feedback=node('p','feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');const arr=[];
      const update=(i)=>{const correct=i===q.correctIndex;arr.forEach((b,j)=>b.setAttribute('aria-pressed',j===i?'true':'false'));feedback.className='feedback'+(correct?'':' wrong');feedback.textContent=(correct?'回答正确。':'再想一想。')+q.explanation};
      q.options.forEach((o,i)=>{const b=node('button','',o);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{transient[s.id+':'+q.id]=i;update(i)});arr.push(b);opts.append(b)});
      card.append(opts,feedback);box.append(card);const prev=transient[s.id+':'+q.id];if(Number.isInteger(prev))update(prev);
    }return box;
  }
  let busy=false;
  async function switchChap(i,mark=false){
    if(busy||!selected||!selected.chapters.length)return;busy=true;
    const story=selected,index=Math.max(0,Math.min(i,story.chapters.length-1));
    const op={type:'chapter',id:story.id,epoch:record(story).epoch,last:story.chapters[index].id,complete:mark?story.chapters[current]?.id:null};
    try{
      const applied=await commit(op);
      if(selected?.id!==story.id)return;
      const r=record(story);
      current=applied?index:Math.max(0,story.chapters.findIndex(c=>c.id===r.last));
      render();doc.getElementById('chapter-title')?.focus({preventScroll:true});doc.getElementById('chapter-title')?.scrollIntoView({block:'start'});
    }finally{busy=false}
  }
  function render(){
    shelf();const s=selected;const r=$('reader');r.replaceChildren();
    if(!s){r.append(node('p','pending','请选择一个故事。'));return}
    r.append(node('h2','',s.title),node('p','subtitle',s.subtitle),node('p','summary',s.summary));
    if(s.learningGoals.length){const d=node('details','notes');d.append(node('summary','','学习目标'));const ul=node('ul');for(const g of s.learningGoals)ul.append(node('li','',g));d.append(ul);r.append(d)}
    if(!s.chapters.length){r.append(node('p','pending','样板正在编写和校核中。发布前会补充完整故事、史实出处、严谨推导及互动题。'))}
    else{
      const completed=validCompleted(s);const span=node('div','progress',`已完成 ${completed.size} / ${s.chapters.length} 章`);const bar=node('progress','progressbar');bar.max=s.chapters.length;bar.value=completed.size;bar.setAttribute('aria-label','故事阅读完成进度');r.append(span,bar);
      const label=node('label','chapter-label','跳到一个章节');label.htmlFor='chapter-index';const sel=node('select','chapter-index');sel.id='chapter-index';s.chapters.forEach((c,i)=>{const opt=node('option','',`${i+1}. ${c.title}${completed.has(c.id)?'（已完成）':''}`);opt.value=String(i);opt.selected=i===current;sel.append(opt)});sel.addEventListener('change',()=>switchChap(Number(sel.value)));r.append(label,sel);
      const c=s.chapters[current];const chapter=node('article','chapter');const kind=node('span','kind kind-'+c.kind,KINDS[c.kind]);const h=node('h3','',c.title);h.id='chapter-title';h.tabIndex=-1;chapter.append(kind,h);for(const p of c.paragraphs)chapter.append(node('p','',p));
      if(c.sources.length){const cites=node('p','source-cite','本章依据：');for(const id of c.sources){const src=s.sources.find(x=>x.id===id);const a=node('a','',src.title);a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';cites.append(a,doc.createTextNode('　'))};chapter.append(cites)};r.append(chapter);
      const nav=node('nav','chapter-controls');nav.setAttribute('aria-label','章节导航');let prev=node('button','','← 上一章');prev.disabled=current===0;prev.addEventListener('click',()=>switchChap(current-1));let next=node('button','primary',current===s.chapters.length-1?(completed.has(c.id)?'本章已完成':'完成最后一章'):'完成本章 → 下一章');next.disabled=current===s.chapters.length-1&&completed.has(c.id);next.addEventListener('click',()=>switchChap(current+1,true));nav.append(prev,next);r.append(nav);
      if(current===s.chapters.length-1){const q=renderQuiz(s);if(q)r.append(q)}
    }
    if(s.sources.length){const details=node('details','sources');details.append(node('summary','','查看全部史实资料与阅读参考'));const ul=node('ul');for(const src of s.sources){const li=node('li');const a=node('a','',src.title);a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a,node('span','source-desc',src.description));ul.append(li)}details.append(ul);r.append(details)}
    const related=node('div','related');const a=node('a','',s.related.label+' →');a.href=s.related.href;related.append(a,node('p','notes','原数学冒险的课程、闯关与定级测进度不受影响。'));const clear=node('button','reset','清除本故事阅读记录');clear.type='button';clear.disabled=!s.chapters.length;clear.addEventListener('click',async()=>{if(!confirm('只清除本故事的阅读位置和完成记录，其他闯关进度不会改变。'))return;const storyId=s.id;await commit({type:'clear',id:storyId});if(selected?.id===storyId){current=0;Object.keys(transient).filter(k=>k.startsWith(storyId+':')).forEach(k=>delete transient[k]);render();$('reader').focus({preventScroll:true})}});related.append(clear);if(!storageOK)related.append(node('p','notes','此浏览器不可保存故事位置，本次阅读仍可使用。'));r.append(related);
  }
  function openStory(id,interact=false){
    const s=lessons.find(x=>x.id===id);if(!s)return;
    selected=s;const last=record(s).last;const idx=s.chapters.findIndex(c=>c.id===last);current=idx>=0?idx:0;
    if(interact){
      commit({type:'active',id:s.id}).then(()=>{if(selected?.id===s.id)render()});
      history.replaceState(null,'','#'+encodeURIComponent(s.id));
    }
    render();if(interact){$('reader').focus({preventScroll:true});if(innerWidth<=720)$('reader').scrollIntoView({block:'start'})}
  }
  async function init(){try{const response=await fetch('./stories.json',{cache:'no-cache',credentials:'omit'});if(!response.ok)throw Error('HTTP '+response.status);lessons=validate(await response.json());progress=cleanProgress(progress);$('status').textContent='';$('layout').hidden=false;let hash='';try{hash=decodeURIComponent(location.hash.slice(1))}catch{/* malformed bookmark is ignored */}openStory(REQUIRED.includes(hash)?hash:progress.active||REQUIRED[0]);}catch(e){$('status').textContent='暂时无法读取故事目录，请联网重试。原数学冒险课程入口仍可正常返回。';const retry=node('button','','重新加载');retry.type='button';retry.addEventListener('click',()=>location.reload());$('status').append(doc.createTextNode(' '),retry);console.warn('故事目录未通过校验');}}
  init();
})();
