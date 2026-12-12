import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import api,{monday,project} from './index.mjs';
const clear={stars:3,bestAcc:100,plays:1,perfect:true};
test('Shanghai week turns at Monday midnight and old scores cannot repeat',()=>{
  assert.equal(monday(Date.parse('2026-12-13T15:59Z')),'2026-12-07');
  assert.equal(monday(Date.parse('2026-12-13T16:00Z')),'2026-12-14');
  const old=project({xp:9999999,completed:{unknown:clear,adv_u5_l1:clear}},null,'w');
  assert.equal(old.total,35);assert.equal(old.weekly,0);
  const next=project({completed:{adv_u5_boss:clear}},old,'w');
  assert.equal(next.total,85);assert.equal(next.weekly,50);
  assert.equal(project({completed:{adv_u5_boss:clear}},next,'new').weekly,0);
});
test('authenticated opt-in, titles, scoring, reciprocal friends and removal',async()=>{
  const db=new DatabaseSync(':memory:');
  db.exec(fs.readFileSync(new URL('schema.sql',import.meta.url),'utf8'));
  const users={a:{},b:{},c:{}};
  const env={
    AUTH:{fetch:async req=>{
      const id=req.headers.get('authorization');
      return Response.json(!users[id]?{}:req.url.endsWith('/me')?{loggedIn:true,user:{id,email:'hidden@example.org'}}:
        {ok:true,version:users[id].v||1,state:users[id]});
    }},
    DB:{prepare:q=>({bind:(...params)=>({
      first:()=>db.prepare(q).get(...params),
      all:()=>({results:db.prepare(q).all(...params)}),
      run:()=>db.prepare(q).run(...params)
    })})}
  };
  async function call(id,action='board',tab='friends',code='',status=200){
    const res=await api.fetch(new Request('https://site.worldcorner.xyz/api/math-league/'+action+'?tab='+tab,{
      method:action==='board'?'GET':'POST',headers:{Origin:'https://worldcorner.xyz',Authorization:id,'Content-Type':'application/json'},
      body:action==='board'?undefined:JSON.stringify({code})
    }),env);
    assert.equal(res.status,status,action);
    const data=await res.json();
    assert.doesNotMatch(JSON.stringify(data),/@example|uid|records/);
    return data;
  }
  await call('guest','board','week','',401);
  assert.equal((await call('a')).joined,false);
  const a=await call('a','join'), b=await call('b','join'), c=await call('c','join');
  assert.equal((await call('a','board','all')).rows.length,3);
  assert.equal((await call('a','board','all')).invite,undefined);
  await call('a','request','friends',b.invite);
  assert.equal((await call('b')).rows.length,1);
  assert.equal((await call('c','accept','friends',a.alias)).rows.length,1);
  assert.equal((await call('b','accept','friends',a.alias)).rows.length,2);
  users.a={v:2,completed:{adv_u5_boss:clear},outfit:{badge:{id:'adv_u5_badge'}}};
  await call('a','sync');
  const first=(await call('b','board','week')).rows[0];
  assert.equal(first.points,50);assert.equal(first.title,'积分测绘员');
  assert.equal(first.alias,a.alias);
  users.a.v=3;users.a.completed.adv_u5_boss={...clear,plays:99};
  await call('a','sync');
  assert.equal((await call('b')).rows[0].points,50);
  await call('a','remove','friends',b.alias);
  assert.equal((await call('b')).rows.length,1);
  await call('c','request','friends',b.invite);
  await call('b','leave');
  assert.deepEqual((await call('c')).links,[]);
  assert.equal((await call('c','board','all')).rows.length,2);
});
