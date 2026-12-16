(function(){
'use strict';
const UI=document.getElementById('math-reminders'), action=document.getElementById('math-reminders-action'), msg=document.getElementById('math-reminders-msg');
if(!UI||!action||!msg)return;
// 折叠：已开通时说明文字默认收起，点小按钮展开/收起，选择记在本机
const fold=document.createElement('button');
fold.type='button';fold.className='wc-share-app-button';fold.style.marginLeft='8px';
let folded=true;
try{folded=localStorage.getItem('wc_math_reminder_folded')!=='0';}catch(_){}
function applyFold(){msg.style.display=folded?'none':'';fold.textContent=folded?'展开说明':'收起说明';fold.setAttribute('aria-expanded',String(!folded));}
fold.onclick=()=>{folded=!folded;try{localStorage.setItem('wc_math_reminder_folded',folded?'1':'0');}catch(_){}applyFold();};
action.after(fold);applyFold();
if(!('serviceWorker' in navigator)||!window.PushManager||!window.Notification){
 const BR=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Browser;
 if(!BR)return;
 // 内置浏览器查不到 Chrome 的订阅，先问后台账号状态：已开通就不再提示开启
 fetch('https://site.worldcorner.xyz/math-reminders/v1/status',{method:'POST',credentials:'include',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:null})})
  .then(r=>r.ok?r.json():null)
  .then(s=>{
   if(s&&(s.state==='this_device'||s.state==='other_device')){
    UI.hidden=false;action.disabled=true;action.textContent='每日提醒已开启';
    msg.textContent='提醒已开通，北京时间 20:00 至 20:11，每天最多一条。如需关闭，请用 Chrome 打开本页操作。';
    return;
   }
   UI.hidden=false;action.disabled=false;action.textContent='用 Chrome 开启每日提醒';
   msg.textContent='应用内置浏览器不支持网页推送，或未在此登录。点这里用 Chrome 打开，开启后每天 20:00 至 20:11 提醒一次。';
   action.onclick=()=>{BR.open({url:location.origin+'/math/',rightDrawer:false}).catch(()=>{location.href=location.origin+'/math/';});};
  })
  .catch(()=>{UI.hidden=true;});
 return;
}
const API='https://site.worldcorner.xyz/math-reminders/v1/';
let reg,state,busy=false,seq=0,retry=0;
function timeout(fn,ms=9000){
 const c=new AbortController();let t;
 return Promise.race([Promise.resolve().then(()=>fn(c.signal)),new Promise((_,reject)=>{t=setTimeout(()=>{reject(Error('timeout'));c.abort();},ms);})]).finally(()=>clearTimeout(t));
}
const api=(path,body)=>timeout(async signal=>{
 const r=await fetch(API+path,{method:'POST',credentials:'include',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});
 if(!r.ok){let d={};try{d=await r.json();}catch{}throw Object.assign(Error(d.error||'network'),{status:r.status});}
 return r.json();
});
async function registration(){
 const r=await timeout(()=>navigator.serviceWorker.getRegistration('/math/'));
 if(!r?.active||new URL(r.scope).pathname!=='/math/')return null;
 return r;
}
function render(s){
 state=s;retry=0;UI.hidden=false;
 action.disabled=s.state==='off'&&Notification.permission==='denied';
 action.textContent=s.state==='this_device'?'关闭每日提醒':s.state==='other_device'?'关闭另一设备的提醒':'开启每日提醒';
 msg.textContent=(s.state==='this_device'?'这台设备已开启。':s.state==='other_device'?'另一台设备已开启。':Notification.permission==='denied'?'浏览器已禁止通知，请到浏览器设置里允许。':'默认关闭，仅在你主动开启后发送。')+' '+s.hour+'，每天最多一条。';
}
async function refresh(hide=true,force=false){
 if(busy&&!force)return false;
 const n=++seq;
 if(hide){UI.hidden=true;state=null;}
 try {
  const r=await registration();
  if(!r){if(n===seq){UI.hidden=true;state=null;}return false;}
  const sub=await timeout(()=>r.pushManager.getSubscription());
  const s=await api('status',{endpoint:sub?.endpoint??null});
  if(n!==seq)return false;
  if(!['off','this_device','other_device'].includes(s?.state)||!/^[A-Za-z0-9_-]{87}$/.test(s?.publicKey||''))throw Error('status');
  reg=r;render(s);return true;
 }catch(e){
  if(n===seq){
   if(e?.status===403){UI.hidden=true;state=null;retry=0;}
   else if(state){msg.textContent=hide?'网络较慢，状态待确认，正在重试。':'未能确认设置是否保存，请联网后刷新重查。';}
   else if(!hide){msg.textContent='未能确认设置是否保存，请联网后刷新重查。';action.disabled=true;}
   else{UI.hidden=true;state=null;}
   if(e?.status!==403&&retry<3){retry++;setTimeout(()=>refresh(false,true),retry*4000);}
  }
  return false;
 }
}
action.onclick=async()=>{
 if(busy)return;
 if(!state){msg.textContent='正在确认状态…';await refresh(false,true);if(!state)return;}
 busy=true;action.disabled=true;const current=state;let sub,created=false,creating=false;
 try{
  if(current.state==='off'){
   if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted'){
    msg.textContent='未允许浏览器通知，提醒没有开启。';return;
   }
   sub=await timeout(()=>reg.pushManager.getSubscription());
   if(!sub){
    const bytes=Uint8Array.from(atob(current.publicKey.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0));
    creating=true;
    sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
    created=true;
   }
   await api('subscribe',{subscription:sub.toJSON()});
  } else {
   await api('unsubscribe',{revision:current.revision});
   if(current.state==='this_device')sub=await timeout(()=>reg.pushManager.getSubscription()).catch(()=>null);
   if(current.state==='this_device'&&sub)await timeout(()=>sub.unsubscribe()).catch(()=>{});
  }
  await refresh(false,true);
 }catch(e){
  if([403,409,422].includes(e.status)&&created)await timeout(()=>sub.unsubscribe()).catch(()=>{});
  if(e.status===403){UI.hidden=true;state=null;}
  else if(e.message==='other_device'||e.message==='refresh'){await refresh(false,true);}
  else if(e.message==='temporarily_full'){msg.textContent='当前提醒名额已满，未开启。';}
  else if(e.status===422||e.message==='browser_subscription_in_use'||(creating&&!sub)){msg.textContent='这台浏览器未能开启提醒。请用支持网页通知的 Chrome 测试。';}
  else{
   const synced=await refresh(false,true);
   if(synced)msg.textContent='服务未确认本次更改，请以上方当前状态为准。';
  }
 }finally{busy=false;if(!UI.hidden&&state&&action.disabled&&!(state.state==='off'&&Notification.permission==='denied')&&!msg.textContent.startsWith('未能确认'))action.disabled=false;}
};
window.addEventListener('focus',()=>refresh());
window.addEventListener('pageshow',()=>refresh());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
navigator.serviceWorker.addEventListener('controllerchange',()=>refresh());
window.addEventListener('online',()=>refresh());
refresh();
})();
