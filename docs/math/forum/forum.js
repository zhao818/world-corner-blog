(function(){
'use strict';
var $=id=>document.getElementById(id);
var grades=['','一年级','二年级','三年级','四年级','五年级','六年级','七年级','八年级','九年级','高一','高二','高三'];
var boards={help:'求思路',methods:'分享解法',correction:'题目纠错'};
var topics={numbers:'数与运算',fractions:'分数与小数',problems:'应用题',geometry:'图形与几何',equations:'方程与不等式',functions:'函数',data:'统计与概率',other:'其他'};
var next=0,view='browse',activeThread=null,readController, stamp=0;
var auth=window.WorldCornerAuth, suggestedTopic='';
var editor=new URLSearchParams(location.search).get('mode')==='editor', canWrite=false;
var message=text=>$('status').textContent=text||'';
function make(tag,text,parent){
 var el=document.createElement(tag);
 if(text!==undefined)el.textContent=text;
 if(parent)parent.append(el);
 return el;
}
function button(parent,text,action){
 var el=make('button',text,parent);el.type='button';el.addEventListener('click',action);return el;
}
function options(id, map, prompt){
 var select=$(id), option=make('option',prompt,select);option.value='';
 Object.entries(map).forEach(([key,label])=>{if(!label)return;var o=make('option',label,select);o.value=key;});
}
options('grade',grades,'全部年级');options('board',boards,'全部板块');options('topic',topics,'全部知识点');
options('post-grade',grades,'请选择');options('post-board',boards,'请选择');options('post-topic',topics,'请选择');
function switchTo(to){
 view=to;
 [['home','browse'],['compose','writing'],['my','mine']].forEach(([id,tab])=>{
  if(to===tab || (id==='home' && to==='details'))$(id).setAttribute('aria-current','page');
  else $(id).removeAttribute('aria-current');
 });
 ['browse','details','writing','mine'].forEach(v=>$(v).hidden=v!==to);
}
async function request(action,payload,signal) {
 if(!auth || !auth.mathForum) return {ok:false,error:'暂时无法连接互助区'};
 try{
  var timeout=signal||(typeof AbortSignal.timeout==='function'?AbortSignal.timeout(9000):undefined);
  var r;
  if (!editor && (action==='list'||action==='thread')) {
    var res=await fetch('https://site.worldcorner.xyz/api/math-forum/v1/'+action+'?'+new URLSearchParams(payload),
      {credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:timeout});
    r={ok:res.ok,status:res.status,data:await res.json()};
  } else r=await auth.mathForum(action,payload,timeout);
  if(!r.ok||!r.data||!r.data.ok)return {ok:false,error:r.data && r.data.error || '暂时无法连接互助区',status:r.status};
  return r.data;
 }catch(_){return {ok:false,error:'网络暂不可用，请稍后重试'};}
}
function beginRead(){
 if(readController)readController.abort();
 readController=new AbortController();
 var id=++stamp,c=readController;
 setTimeout(()=>c.abort(),9000);
 return {id:id,signal:c.signal};
}
function meta(root,item){
 make('p',[grades[item.grade],boards[item.board],topics[item.topic],item.replies===undefined?'':item.replies+' 条回复'].filter(Boolean).join(' · '),root).className='muted';
 if(item.solved)make('p','已有同学帮忙想通',root).className='solved';
}
async function search(reset=true){
 switchTo('browse');
 var rs=$('results');
 if(reset){next=0;rs.replaceChildren();}
 var gate=beginRead();
 message('正在找题…');
 var r=await request('list',{grade:$('grade').value,board:$('board').value,topic:$('topic').value,q:$('search').value.trim(),offset:String(next)},gate.signal);
 if(gate.id!==stamp||view!=='browse')return;
 if(!r.ok){message(r.error);return;}
 message(''); $('grade').value=r.grade || '';
 canWrite=editor&&r.signedIn;
 $('compose').hidden=!canWrite; $('my').hidden=!canWrite;
 if(editor&&!canWrite)button(rs,'使用开发者账号登录',()=>byLogin(()=>search()));
 var old=$('more');if(old)old.remove();
 function card(item){
  var art=make('article','',rs);
  button(make('h3','',art),item.title,()=>thread(item.id));
  art.className='topic-card';
  meta(art,item);
 }
 if(!r.topics.length && reset){
  make('p',$('search').value.trim()?'没找到符合条件的帖子。换个关键词，或把你卡住的地方发出来。':'这个筛选下还没有帖子。可以换个年级或板块。',rs);
  if(suggestedTopic && $('search').value.trim()!==suggestedTopic) {
    button(rs,'换成知识点「'+suggestedTopic+'」搜索',()=>{$('search').value=suggestedTopic;search();});
  }
  if(canWrite)button(rs,'写下我的卡点',openWrite);
  if(r.similar && r.similar.length){
    make('h3','同知识点参考（不是原题）',rs);
    r.similar.forEach(card);
  }
 }
 r.topics.forEach(card);
 if(r.more){next+=20;var more=button(rs,'再看更多',()=>{more.disabled=true;search(false).finally(()=>{more.disabled=false;});});more.id='more';}
}
function byLogin(nextStep){
 if(!auth||!auth.openModal){message('登录暂不可用');return;}
 auth.openModal({app:'math',title:'登录数学冒险',subtitle:'登录后才能发帖、回复和管理投稿，公开内容不显示账号。',onSuccess:nextStep});
}
function openWrite(){
 if(!canWrite){message('试运行期间仅开发者可发帖。');return;}
 ++stamp;switchTo('writing');message('');
 var g=$('grade').value; if(g && !$('post-grade').value) $('post-grade').value=g;
 if($('board').value && !$('post-board').value)$('post-board').value=$('board').value;
 if($('topic').value && !$('post-topic').value)$('post-topic').value=$('topic').value;
 $('post-grade').focus();
}
function suggest(explicit){
 var s=['title','body','tried','stuck'].map(id=>$(id).value).join(' ');
 if(!s.trim()){if(explicit)message('先写几句题目或卡点，再推荐分类。');return;}
 var cat=/题目有误|答案错|题目错误|选项有误|纠错/.test(s)?'correction':/我的方法|分享|另一种解法|我是这样/.test(s)?'methods':'help';
 var map=[['functions',/函数|抛物线|斜率/],['equations',/方程|去分母|移项|未知数|不等式/],['geometry',/角度|三角形|圆|平行|面积|图形|矩形/],['fractions',/分数|小数|分母|分子/],['data',/概率|统计|平均数|频数/],['problems',/应用题|相遇|工程问题/],['numbers',/四则|加法|减法|乘法|除法|整数/]];
 var match=map.find(row=>row[1].test(s));
 if(explicit||!$('post-board').value)$('post-board').value=cat;
 if(explicit||!$('post-topic').value)$('post-topic').value=match?match[0]:'other';
 if(explicit)message('已填入建议分类，你可以直接修改。');
}
function output(parent,label,text){
 if(!text)return;
 var section=make('div','',parent);section.className='forum-copy';
 make('strong',label,section);make('p',text,section);
}
function report(container,id){
 var wrap=make('div','',container);
 button(wrap,'举报',()=>{
  wrap.replaceChildren();
  var select=make('select',undefined,wrap);
  select.setAttribute('aria-label','举报原因');
  [['privacy','含隐私或不宜公开'],['incorrect','数学错误'],['other','其他不当内容']].forEach(([v,l])=>{var o=make('option',l,select);o.value=v;});
  var done=button(wrap,'确认举报',async()=>{done.disabled=true;var v=await request('report',{id:id,reason:select.value});done.disabled=false;message(v.ok?'已提交举报，等待人工处理。':v.error);if(v.ok)wrap.replaceChildren();});
 });
}
async function thread(id,success){
 activeThread=id;switchTo('details');var viewNode=$('details');viewNode.replaceChildren();
 var gate=beginRead();message('正在打开帖子…');
 var r=await request('thread',{id},gate.signal);
 if(gate.id!==stamp||view!=='details')return;
 if(!r.ok){button(viewNode,'返回搜索',()=>search());message(r.error);return;}
 var post=r.post;message(success||'');
 button(viewNode,'← 返回搜索',()=>search());
 make('h2',post.title,viewNode);meta(viewNode,post);
 output(viewNode,'题目',post.body);output(viewNode,'我试过',post.tried);output(viewNode,'卡点或发现',post.stuck);
 if(r.signedIn&&!post.own)report(viewNode,id);
 make('h3','大家的思路',viewNode);
 if(!r.replies.length)make('p','还没有通过审核的回复。',viewNode);
 var ordered=r.replies.slice().sort((a,b)=>Number(b.accepted)-Number(a.accepted));
 ordered.forEach(reply=>{
  var article=make('article','',viewNode);
  if(reply.accepted)make('p','这条帮楼主想通了',article).className='solved';
  output(article,post.title.startsWith('【官方示例】')?'示例提示':'匿名回复',reply.body);
  var actions=make('div','',article);actions.className='row-actions';
  if(post.own&&!reply.own){
   var btn=button(actions,reply.accepted?'取消标记':'这条帮我想通了',async()=>{
    btn.disabled=true;var z=await request('resolve',{id:id,reply:reply.accepted?null:reply.id});
    btn.disabled=false;
    if(activeThread!==id||view!=='details')return;
    if(z.ok)thread(id,'标记已更新。');else message(z.error);
   });
  }
  if(r.signedIn&&!reply.own)report(actions,reply.id);
 });
 if(!r.signedIn||!editor){make('p','试运行期间仅开发者可回复。',viewNode);return;}
 var form=make('form','',viewNode);
 var label=make('label','给一个能接着想的提示',form), body=make('textarea','',label);
 body.minLength=5;body.maxLength=300;body.required=true;body.rows=3;
 var send=make('button','提交回复供审核',form);send.type='submit';send.className='primary';
 form.addEventListener('submit',async e=>{
  e.preventDefault();send.disabled=true;var x=await request('reply',{id,body:body.value});send.disabled=false;
  if(activeThread!==id||view!=='details')return;
  if(x.ok)body.value='';
  message(x.ok?'回复已提交，通过审核后才会匿名显示。':x.error);
 });
}
async function mine(success){
 switchTo('mine');var list=$('mine-list');list.replaceChildren();
 var gate=beginRead();message('正在查找我的投稿…');
 var r=await request('mine',{},gate.signal);
 if(gate.id!==stamp||view!=='mine')return;
 if(!r.ok){if(r.status===401)button(list,'登录并查看',()=>byLogin(()=>mine()));message(r.error);return;}
 message(success||'');
 if(!r.items.length)make('p','你还没有需要管理的帖子或回复。',list);
 r.items.forEach(item=>{
  var article=make('article','',list);
  make('h3',item.parent_id?'我的回复':item.title,article);
  meta(article,item);
  make('p',item.status==='pending'?'待审核':'已匿名公开',article).className='muted';
  make('p',item.body,article);
  if(!item.parent_id&&item.stuck)make('p','我的卡点或思路：'+item.stuck,article);
  if(item.status==='approved')button(article,'打开帖子',()=>thread(item.parent_id||item.id));
  var btn=button(article,'撤回',async()=>{
   if(!window.confirm(item.parent_id?'撤回这条回复？':'撤回帖子也会移除该帖下的回复，确定吗？'))return;
   btn.disabled=true;var z=await request('withdraw',{id:item.id});btn.disabled=false;
   if(view!=='mine')return;
   if(z.ok)mine('已撤回。');else message(z.error);
  });
 });
}
$('home').onclick=()=>search();$('compose').onclick=openWrite;$('my').onclick=()=>mine();
$('search-form').onsubmit=e=>{e.preventDefault();search();};
['grade','board','topic'].forEach(id=>$(id).onchange=()=>{
 if(id==='grade')$('search').value=$('search').value.replace(/^(?:(?:小学|初中|高中)?(?:1[0-2]|[1-9]|十一|十二|[一二三四五六七八九十])年级|初[一二三]|高[一二三])[\s:：,，]*/,'');
 search();
});
$('suggest').onclick=()=>suggest(true);
['title','body','tried','stuck'].forEach(id=>$(id).addEventListener('change',()=>suggest(false)));
$('write-form').onsubmit=async e=>{
 e.preventDefault();
 var btn=$('write-form').querySelector('[type=submit]');btn.disabled=true;
 var x=await request('post',{grade:$('post-grade').value,board:$('post-board').value,topic:$('post-topic').value,
  title:$('title').value,body:$('body').value,tried:$('tried').value,stuck:$('stuck').value});
 btn.disabled=false;
 if(view!=='writing')return;
 if(x.status===401){message('登录后可继续提交，填写内容保留。');byLogin(()=>message('已登录，确认后点提交审核。'));return;}
 if(x.ok){$('write-form').reset();mine('帖子已提交，通过审核后才会公开。');}
 else message(x.error);
};
var source;
try{source=JSON.parse(sessionStorage.getItem('wc-math-forum-intent')||'null');sessionStorage.removeItem('wc-math-forum-intent');}catch(_){}
if(source&&Date.now()-source.time<600000&&typeof source.body==='string'){
 $('grade').value=source.grade||'';$('post-grade').value=source.grade||'';$('body').value=source.body.trim().slice(0,320);
 var starter=source.body.match(/方程|分数|角度|函数|统计|三角形|平行线|等式/);
 if(starter)suggestedTopic=starter[0];
 $('search').value=source.body.replace(/\s+/g,' ').trim().slice(0,100);
 suggest(false);
}
if(location.hash==='#mine')mine();else search();
})();
