const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window=global;
for(const f of ['html-utils','content-index','curriculum','engine','content-core','content/advanced','placement'])
  require('../static/math/js/'+f+'.js');
const units=MathContent.get('advanced').units;
function play(unit,answer){
  const t=MathPlacement.assessment(unit);
  let i=0;
  while(t.current){
    const item=t.current;
    assert.ok(++i<=8);
    assert.equal(item.options.filter(v=>v===item.answer).length,1,item.label);
    const values=item.options.map(v=>Number.isFinite(MathEngine.parseNumeric(v))?MathEngine.parseNumeric(v):v);
    assert.equal(new Set(values).size,item.options.length,item.label);
    t.submit(answer(item,i));
  }
  const result=t.result();
  assert.ok(MathCurriculum.getCourse(result.courseId));
  if(result.levelId) assert.ok(MathCurriculum.getLevelById(result.levelId).lesson);
  return result;
}
test('all 68 optional levels can be reached, including every boss',()=>{
  const reached=new Set();
  for(const u of units){
    for (const level of u.levels){
      const rec=play(u,q=>q.levelId===level.id?null:q.answer);
      assert.equal(rec.levelId,level.id);
      reached.add(rec.levelId);
      assert.equal(rec.history.length,u.levels.length-1);
    }
  }
  assert.equal(reached.size,68);
});
test('automatic test adjusts to the prerequisite, not the last correct question',()=>{
  const skip=play(null,()=>null);
  assert.ok(skip.history.every(r=>r.skipped));
  assert.equal(skip.courseId,'g2');
  const base=play(null,q=>q.courseId==='g7'?null:q.answer);
  assert.equal(base.courseId,'g7');
  const integral=play(null,q=>q.levelId==='adv_u5_l4'?'incorrect':q.answer);
  assert.equal(integral.levelId,'adv_u5_l4');
  assert.ok(integral.history.some(r=>r.item.levelId==='adv_u3_l2'&&r.ok));
  const gap=play(null,q=>q.levelId?.startsWith('adv_u5')?'incorrect':q.answer);
  assert.equal(gap.levelId,'adv_u5_l1');
  const high=play(null,q=>q.answer);
  assert.equal(high.levelId,'adv_u8_l2');
  assert.equal(high.history.length,8);
});
test('all binary response patterns terminate with a valid recommendation',()=>{
  for(let mask=0;mask<256;mask++) play(null,(q,i)=>mask&(1<<(i-1))?q.answer:'wrong');
});
