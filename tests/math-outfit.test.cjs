const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
function open(seed={}, time=1000) {
  let saved=JSON.stringify(seed);
  class Clock extends Date { static now(){ return time; } }
  const window={localStorage:{getItem:()=>saved,setItem:(_,value)=>{saved=value;}}};
  for(const f of ['storage','curriculum','rewards']){
    vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../static/math/js',f+'.js'),'utf8'),{window,Date:Clock});
  }
  const storage=window.MathStorage;
  return {storage,rewards:window.MathRewards,reload:()=>{if(storage.flush)storage.flush();return open(JSON.parse(saved),time);}};
}
const initial=['badge_u1','badge_u2','badge_u3'];
test('legacy completed records award designs without changing XP or party',()=>{
  const {storage:s,rewards:r}=open({xp:72,badges:initial,completed:{u4_l6:{stars:1}},party:{costumeId:'S2'}});
  assert.equal(r.catalog(s.get(),'badge').find(x=>x.id==='badge_u4').unlocked,true);
  assert.equal(s.equipReward('skin','jade'),true);
  assert.equal(s.equipReward('skin','nova'),false);
  assert.equal(s.get().xp,72);
  assert.equal(s.get().party.costumeId,'S2');
});
test('boss clear opens the corresponding award; replay does not duplicate badge',()=>{
  const {storage:s,rewards:r,reload}=open({badges:initial});
  assert.equal(s.equipReward('badge','badge_u4'),false);
  s.completeLevel('u4_l5',100,false,null);
  assert.equal(s.equipReward('skin','jade'),false);
  s.completeLevel('u4_l6',100,true,'badge_u4');
  assert.equal(s.equipReward('badge','badge_u4'),true);
  assert.equal(r.active(s.get(),'badge').id,'badge_u4');
  assert.equal(s.equipReward('skin','jade'),true);
  s.completeLevel('u4_l6',100,true,'badge_u4');
  assert.equal(s.get().badges.filter(x=>x==='badge_u4').length,1);
  assert.equal(reload().storage.get().outfit.skin.id,'jade');
  s.completeLevel('u5_l6',100,true,'badge_u5');
  assert.equal(s.equipReward('skin','nova'),true);
});
test('cross-device choices merge per slot; explicit unequip beats an older choice',()=>{
  const a=open({badges:initial},1000).storage;
  const b=open({badges:[...initial,'badge_u4']},2000).storage;
  a.equipReward('badge','badge_u1');
  b.equipReward('skin','jade');
  a.mergeFromCloud(b.get());
  assert.equal(a.get().outfit.badge.id,'badge_u1');
  assert.equal(a.get().outfit.skin.id,'jade');
  b.mergeFromCloud(a.get());
  b.equipReward('badge','');
  a.mergeFromCloud(b.get());
  assert.equal(a.get().outfit.badge.id,'');
  a.mergeFromCloud({badges:['badge_u1']});
  assert.equal(a.get().outfit.skin.id,'jade');
});
