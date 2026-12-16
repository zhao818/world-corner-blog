
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const files = ['study-membership','storage'].map(x=>readFileSync(join(__dirname,'../static/math/js/'+x+'.js'),'utf8'));
function setup(raw, data = new Map()) {
  if (raw) data.set('wc_math_quest_v1', JSON.stringify(raw));
  let clock = new Date(2026,11,4,20,1).getTime();
  class Clock extends Date {
    constructor(...a) { super(...(a.length ? a : [clock])); }
    static now() { return clock; }
  }
  let prev = null;
  function load() {
    if (prev && prev.flush) prev.flush();
    const window={localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
    const ctx=vm.createContext({window,Date:Clock,atob,btoa});
    for (const code of files) vm.runInContext(code,ctx);
    prev = window.MathStorage;
    return {storage:prev, study:window.MathStudyMembership};
  }
  return {...load(), load, data, next:()=>{clock+=86400000;}};
}
const q=(id, n)=>({skillId:id,type:'choice',promptHtml:'Task '+n,answer:'1'});
const stats=h=>h.study.summary(h.storage.get().studyMembership);
test('100 points automatically unlock at threshold, no XP or payment and survives reload',()=>{
  const h=setup({xp:321,completed:{a:{stars:3,bestAcc:100}}});
  assert.equal(h.storage.setStudyPlan({unit:'u',minutes:10}),false);
  for(let i=0;i<9;i++) for(let n of [1,2]) h.storage.recordStudyAnswer(q('s'+i,n),true,true);
  assert.equal(stats(h).points,90);
  assert.equal(stats(h).unlocked,false);
  h.storage.recordStudyAnswer(q('old',1),false,true);
  h.next();
  assert.equal(h.storage.recordStudyAnswer(q('old',2),true,true).earned,5);
  h.storage.recordStudyAnswer(q('s9',1),true,true);
  assert.equal(h.storage.recordStudyAnswer(q('s9',2),true,true).unlocked,true);
  assert.equal(stats(h).points,105);
  assert.equal(h.storage.get().xp,321);
  assert.equal(stats(h.load()).unlocked,true);
  assert.equal(h.storage.setStudyPlan({unit:'u',minutes:10,view:'focus'}),true);
  assert.equal(h.storage.get().studyMembership.plan.view,'focus');
  assert.equal(h.storage.get().studyMembership.plan.since,h.storage.todayStr());
});
test('same-question replay, assisted answer and same-day correction cannot farm points',()=>{
  const h=setup();
  h.storage.recordStudyAnswer(q('same',1),false,true);
  for(let i=0;i<10;i++) h.storage.recordStudyAnswer(q('same',1),true,true);
  h.storage.recordStudyAnswer(q('same',2),true,false);
  assert.equal(stats(h).points,0);
  h.next();
  h.storage.recordStudyAnswer(q('same',2),false,true);
  assert.equal(h.storage.recordStudyAnswer(q('same',3),true,true).earned,10);
  h.next();
  assert.equal(h.storage.recordStudyAnswer(q('same',4),true,false).earned,0);
  assert.equal(h.storage.recordStudyAnswer(q('same',4),true,true).earned,5);
  h.next();
  assert.equal(h.storage.recordStudyAnswer(q('same',5),true,true).earned,0);
});
test('cloud union of distinct answers combines evidence but never double-credits',()=>{
  const a=setup(), b=setup();
  a.storage.recordStudyAnswer(q('initial',1),true,true);
  b.storage.recordStudyAnswer(q('initial',2),true,true);
  for(let i=0;i<5;i++) for(let n of [1,2]) a.storage.recordStudyAnswer(q('a'+i,n),true,true);
  for(let i=0;i<4;i++) for(let n of [1,2]) b.storage.recordStudyAnswer(q('b'+i,n),true,true);
  a.storage.mergeFromCloud(b.storage.get());
  assert.equal(stats(a).points,100);
  assert.equal(stats(a).unlocked,true);
  a.storage.mergeFromCloud(b.storage.get());
  assert.equal(stats(a).points,100);
  a.storage.setStudyPlan({unit:'selected',level:'one',minutes:15,view:'focus'});
  a.storage.completePersonalStudy('l_one',4);
  b.storage.mergeFromCloud(a.storage.get());
  assert.equal(b.storage.get().studyMembership.plan.minutes,15);
  assert.equal(b.storage.get().studyMembership.done.l_one,a.storage.todayStr());
  assert.equal(b.study.catalog(b.storage.get()).find(t=>t.id==='study_crane').unlocked,true);
  assert.equal(b.storage.get().studyMembership.plan.since,a.storage.todayStr());
  const old=setup({xp:591});
  b.storage.mergeFromCloud(old.storage.get());
  assert.equal(stats(b).points,100);
  assert.equal(b.storage.get().xp,591);
  const backup=b.storage.exportCode();
  old.storage.importCode(backup);
  assert.equal(stats(old).points,100);
  assert.equal(old.storage.get().studyMembership.plan.view,'focus');
});
test('routes prioritize observed errors, select the requested topic and review by day 7',()=>{
  const h=setup();
  for(let n of [1,2]) h.storage.recordStudyAnswer(q('known',n),true,true);
  h.storage.recordStudyAnswer(q('weak',1),false,true);
  h.next();
  const levels=[{id:'a',skills:['known','new']},{id:'b',skills:['weak']},{id:'boss',isBoss:true,skills:['boss']}];
  const data=h.storage.get().studyMembership;
  const choose=level=>Array.from(h.study.practiceSteps(data,{levels},level,h.storage.todayStr(),7),x=>x.skill);
  assert.deepEqual(choose(null),['weak','known','new']);
  assert.deepEqual(choose(levels[1]),['weak']);
  assert.equal(h.study.routeDay('2026-12-04','2026-12-11'),7);
  assert.equal(h.study.routeDay('2026-12-04','2026-12-05'),2);
});
test('learning titles use achievements, not point total',()=>{
  const h=setup();
  for(let i=0;i<3;i++) h.storage.recordStudyAnswer(q('s'+i,0),false,true);
  h.next();
  for(let i=0;i<3;i++) for(let n of [1,2,3]) h.storage.recordStudyAnswer(q('s'+i,n),true,true);
  const out=h.study.catalog(h.storage.get());
  assert.equal(stats(h).unlocked,false);
  assert.equal(out[0].unlocked,true);
  assert.equal(out[1].unlocked,true);
  assert.equal(out[2].unlocked,false);
  h.storage.completePersonalStudy('',3);
  assert.equal(h.study.catalog(h.storage.get())[2].unlocked,true);
  assert.equal(h.study.catalog(h.storage.get())[3].unlocked,false);
});
