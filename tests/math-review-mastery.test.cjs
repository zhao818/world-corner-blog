
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const dir=path.join(__dirname,'../static/math/js');
function device(seed={}){
  let data=JSON.stringify(seed);
  const win={localStorage:{getItem:()=>data,setItem:(_,value)=>{data=value;}}};
  const c={window:win};
  for (const file of ['study-membership.js','storage.js']) vm.runInNewContext(fs.readFileSync(path.join(dir,file),'utf8'),c,{filename:file});
  return {s:win.MathStorage, snapshot:()=>JSON.parse(JSON.stringify(win.MathStorage.get()))};
}
const skill='g7_u1_l1_s2';
const seed={mistakes:[{id:'old',skillId:skill,promptText:'旧题',updatedAt:100}]};
test('two distinct independent answers clear immediately; duplicate cannot clear',()=>{
  const a=device(seed);
  assert.equal(a.s.recordReviewCorrect(skill,'abc').count,1);
  assert.equal(a.s.recordReviewCorrect(skill,'abc').fresh,false);
  assert.equal(a.snapshot().mistakes.length,1);
  const resumed=device(a.snapshot());
  assert.equal(resumed.s.recordReviewCorrect(skill,'def').cleared,true);
  assert.equal(resumed.snapshot().mistakes.length,0);
});
test('a later miss resets progress and a completed skill returns on a new error',()=>{
  const a=device(seed);
  a.s.recordReviewCorrect(skill,'abc');
  a.s.recordMistake(skill,'温度','零下','提示');
  assert.equal(a.s.reviewProgress(skill),0);
  assert.equal(a.snapshot().mistakes.length,1);
  a.s.recordReviewCorrect(skill,'def');
  a.s.recordReviewCorrect(skill,'ghi');
  assert.equal(a.snapshot().mistakes.length,0);
  a.s.recordMistake(skill,'温度','新错题','提示');
  assert.equal(a.s.reviewProgress(skill),0);
  assert.equal(a.snapshot().mistakes[0].promptText,'新错题');
});
test('an older device does not resurrect mastered skills and a newer error wins',()=>{
  const a=device(seed), b=device(seed);
  a.s.recordReviewCorrect(skill,'abc');
  a.s.recordReviewCorrect(skill,'def');
  a.s.mergeFromCloud(b.snapshot());
  assert.equal(a.snapshot().mistakes.length,0);
  b.s.mergeFromCloud(a.snapshot());
  assert.equal(b.snapshot().mistakes.length,0);
  b.s.recordMistake(skill,'温度','新错题','提示');
  const merged=device(a.snapshot());
  merged.s.mergeFromCloud(b.snapshot());
  assert.equal(merged.s.reviewProgress(skill),0);
  assert.equal(merged.snapshot().mistakes.length,1);
});
test('distinct proof merges across devices but later wrong invalidates old proof',()=>{
  const a=device(seed), b=device(seed);
  a.s.recordReviewCorrect(skill,'abc');
  b.s.recordReviewCorrect(skill,'def');
  a.s.mergeFromCloud(b.snapshot());
  assert.equal(a.snapshot().mistakes.length,0);
  const c=device(seed);
  c.s.mergeFromCloud({mistakes:[{...seed.mistakes[0],updatedAt:Date.now()+30000}]});
  c.s.mergeFromCloud(a.snapshot());
  assert.equal(c.snapshot().mistakes.length,1);
  assert.equal(c.s.reviewProgress(skill),0);
});

test('repeated mistakes move to the top immediately and count as the same skill',()=>{
  const recent=Array.from({length:29},(_,i)=>({id:'n'+i,skillId:'new'+i,updatedAt:200-i}));
  const a=device({mistakes:[...recent,...seed.mistakes]});
  const r=a.s.recordMistake(skill,'Number line','New miss','');
  assert.equal(r.saved,true);
  assert.equal(r.updated,true);
  const rows=a.snapshot().mistakes;
  assert.equal(rows.length,30);
  assert.equal(rows[0].skillId,skill);
  assert.equal(rows[0].promptText,'New miss');
  assert.equal(rows[0].count,2);
  assert.equal(device(a.snapshot()).snapshot().mistakes[0].skillId,skill);
});
