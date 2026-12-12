import site from './catalog.generated.mjs';
const levels=site.MathCurriculum.getAllLevels();
const allowed=new Set(['https://worldcorner.xyz','https://www.worldcorner.xyz']);
const randomCode=n=>crypto.randomUUID().replaceAll('-','').slice(0,n).toUpperCase();
export function monday(time) {
  const d=new Date(time+8*3600000);
  d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
  return d.toISOString().slice(0,10);
}
// Old saves count once toward total. Weekly points use the server's first
// observation of a new clear or a new perfect, never client XP or timestamps.
export function project(state,member,week){
  const records=member?JSON.parse(member.records):{};
  const completed={};
  let total=0;
  for(const l of levels){
    const r=state?.completed?.[l.id];
    let mark=records[l.id]||0;
    if(r && Number.isInteger(r.stars) && r.stars>=1 && r.stars<=3 &&
       Number.isInteger(r.bestAcc) && r.bestAcc>=0 && r.bestAcc<=100 &&
       Number.isSafeInteger(r.plays) && r.plays>0) {
      mark=Math.max(mark,r.bestAcc===100 && r.perfect===true && r.stars===3?2:1);
    }
    if(!mark) continue;
    records[l.id]=mark;
    completed[l.id]={stars:mark===2?3:1,perfect:mark===2};
    total+=(l.isBoss?40:25)+(mark===2?10:0);
  }
  const st={completed, badges:[], outfit:{badge:{id:state?.outfit?.badge?.id}},
    bestStreak:Number(state?.bestStreak)||0, streak:Number(state?.streak)||0,
    studyMembership:site.MathStudyMembership.normalize(state?.studyMembership)};
  const title=site.MathRewards.active(st,'badge')?.name||'';
  const weekly=member?(member.week===week?member.weekly:0)+Math.max(0,total-member.total):0;
  return {records:JSON.stringify(records),title,total,week,weekly};
}

async function route(request,env,reply){
  const action=new URL(request.url).pathname.split('/').pop();
  if(!['board','join','leave','sync','request','accept','remove'].includes(action)) return reply({},404);
  if(request.method!==(action==='board'?'GET':'POST')) return reply({},405);
  const headers=new Headers();
  for(const k of ['authorization','cookie']) if(request.headers.has(k)) headers.set(k,request.headers.get(k));
  async function session(path){
    const res=await env.AUTH.fetch(new Request('https://site.worldcorner.xyz/api/'+path,{headers}));
    if(res.status===401 || res.status===403) return null;
    if(!res.ok) throw Error('auth unavailable');
    return res.json();
  }
  const me=await session('user-auth/me');
  if(!me?.loggedIn || !me.user?.id) return reply({error:'请登录后查看真人榜'},401);
  const uid=String(me.user.id);
  const sql=(q,...params)=>env.DB.prepare(q).bind(...params);
  const load=()=>sql('SELECT * FROM members WHERE uid=?',uid).first();
  let member=await load();
  if(action==='leave'){
    await sql('DELETE FROM members WHERE uid=?',uid).run();
    return reply({joined:false});
  }
  if(!member && action!=='join') return reply({joined:false});
  const week=monday(Date.now());
  if(action==='sync'||action==='join'||action==='board'){
    const snapshot=await session('user-sync/math');
    if(!snapshot?.ok || !Number.isSafeInteger(snapshot.version)) return reply({error:'云端进度暂不可用'},503);
    if(!member){
      const s=project(snapshot.state,null,week);
      await sql('INSERT OR IGNORE INTO members VALUES (?,?,?,?,?,?,?,?,?)',
        uid,randomCode(8),randomCode(12),snapshot.version,s.records,s.title,s.total,week,0).run();
      member=await load();
    }
    for(let attempt=0;member && snapshot.version>member.version && attempt<3;attempt++){
      const s=project(snapshot.state,member,week);
      await sql('UPDATE members SET version=?,records=?,title=?,total=?,week=?,weekly=? WHERE uid=? AND alias=? AND version=?',
        snapshot.version,s.records,s.title,s.total,week,s.weekly,uid,member.alias,member.version).run();
      member=await load();
    }
    if(!member) return reply({joined:false});
    if(action==='sync') return reply({joined:true});
  }
  const alias=member.alias;
  if(['request','accept','remove'].includes(action)){
    let body;
    try { body=await request.json(); } catch { return reply({},400); }
    const code=String(body?.code||'').trim().toUpperCase();
    if(action==='request'){
      if(!/^[A-F0-9]{12}$/.test(code)) return reply({error:'请输入 12 位好友码'},400);
      const other=await sql('SELECT alias FROM members WHERE invite=?',code).first();
      if(!other || other.alias===alias) return reply({error:'好友码无效或属于自己'},400);
      await sql('INSERT OR IGNORE INTO links SELECT ?,? WHERE (SELECT count(*) FROM links WHERE sender=?)<100',alias,other.alias,alias).run();
      if(!await sql('SELECT 1 FROM links WHERE sender=? AND receiver=?',alias,other.alias).first()) return reply({error:'已达好友上限'},409);
    }else{
      if(!/^[A-F0-9]{8}$/.test(code))return reply({},400);
      if(action==='accept'){
        await sql('INSERT OR IGNORE INTO links SELECT ?,? FROM links WHERE sender=? AND receiver=?',alias,code,code,alias).run();
      }else{
        await sql('DELETE FROM links WHERE (sender=? AND receiver=?) OR (sender=? AND receiver=?)',alias,code,code,alias).run();
      }
    }
  }
  const tab=new URL(request.url).searchParams.get('tab');
  const friends=tab==='friends';
  const score=tab==='week'?'CASE WHEN week=? THEN weekly ELSE 0 END':'total';
  const filter=friends?'WHERE alias=? OR alias IN (SELECT a.receiver FROM links a JOIN links b ON a.sender=b.receiver AND a.receiver=b.sender WHERE a.sender=?)':'';
  const rows=await sql(`WITH points AS (SELECT alias,title,${score} AS points FROM members ${filter}),
    ranked AS (SELECT *,rank() OVER(ORDER BY points DESC) AS pos FROM points),
    leaders AS (SELECT * FROM ranked ORDER BY pos,alias LIMIT 50)
    SELECT * FROM leaders UNION SELECT * FROM ranked WHERE alias=? ORDER BY pos,alias`,
    ...(tab==='week'?[week]:[]),...(friends?[alias,alias]:[]),alias).all();
  const links=friends?(await sql('SELECT sender,receiver FROM links WHERE sender=? OR receiver=?',alias,alias).all()).results:[];
  return reply({joined:true,alias,invite:friends?member.invite:undefined,rows:rows.results,links,week});
}
export default {
  async fetch(request,env){
    const origin=request.headers.get('Origin');
    if(!allowed.has(origin))return new Response(null,{status:403});
    const headers={'access-control-allow-origin':origin,'access-control-allow-credentials':'true',
      'access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'authorization,content-type',
      'cache-control':'private, no-store','vary':'Origin'};
    const reply=(data,status=200)=>Response.json(data,{status,headers});
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
    if(request.method==='POST' && !request.headers.get('content-type')?.startsWith('application/json'))return reply({},415);
    try{return await route(request,env,reply);}
    catch{return reply({error:'真人榜暂时不可用，请稍后刷新'},503);}
  }
};
