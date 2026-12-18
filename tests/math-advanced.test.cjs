const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
global.window=global;
for (const file of ['html-utils','content-index','curriculum','engine','content-core']) {
  require('../static/math/js/'+file+'.js');
}
const indexed=MathContentIndex.courses.find(c=>c.id==='advanced');
function lazyContext(files) {
  const window={}, context=vm.createContext({window});
  for (const file of files) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../static/math/js',file+'.js'),'utf8'),context);
  }
  return {window,context};
}

test('the advanced course starts as a lazy skeleton with no materialized levels',()=>{
  const {window:w}=lazyContext(['html-utils','content-index','curriculum','engine','content-core']);
  const C=w.MathCurriculum;
  assert.ok(indexed.optional);
  assert.equal(indexed.levelCount,68);
  assert.equal(w.MathContent.isLoaded('advanced'),false);
  assert.equal(C.isLevelsReady('advanced'),false);
  assert.equal(C.getAllLevels().length,34);
  assert.equal(indexed.units.length,14);
  assert.ok(indexed.units.every(u=>!Array.isArray(u.levels)));
  assert.equal(indexed.units[0].levelCount,3);
  assert.deepEqual(indexed.units[0].levelTitles,['一段路跑得多快','把两个点拉近','这一刻有多快']);
  for(const u of indexed.units){
    assert.equal(u.levelCount,u.levelTitles.length);
    assert.ok(C.getUnitByLevelId(u.id+'_l1'));
    assert.equal(C.getUnitByLevelId(u.id+'_boss').id,u.id);
  }
  assert.equal(C.getCourseIdOfSkill('adv_avg_speed'),'advanced');
});

test('the lazy level index hydrates every indexed level before content arrives',()=>{
  const {window:w,context}=lazyContext(['html-utils','content-index','curriculum','engine','content-core','content-levels/advanced']);
  const C=w.MathCurriculum;
  assert.equal(w.MathContent.isLoaded('advanced'),false);
  assert.equal(C.isLevelsReady('advanced'),true);
  assert.equal(C.getAllLevels().length,34+68);
  assert.deepEqual(Array.from(C.getUnitById('adv_u1').levels,x=>x.id),['adv_u1_l1','adv_u1_l2','adv_u1_boss']);
  assert.equal(C.getLevelById('adv_u1_l1').lesson,null);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../static/math/js/content/advanced.js'),'utf8'),context);
  assert.equal(w.MathContent.isLoaded('advanced'),true);
  assert.ok(C.getLevelById('adv_u1_l1').lesson.intro);
  assert.equal(C.getLevelById('adv_u1_l1').lesson.visualHtml,undefined);
});

require('../static/math/js/content-levels/advanced.js');
require('../static/math/js/content/advanced.js');
const course=MathContent.get('advanced');
test('the advanced map preserves old IDs and registers every new skill once',()=>{
  assert.ok(MathContent.isLoaded('advanced'));
  assert.ok(MathCurriculum.isLevelsReady('advanced'));
  assert.equal(MathCurriculum.getAllLevels().length,34+68);
  assert.equal(course.units.length,14);
  assert.deepEqual(course.units[0].levels.map(l=>l.id),['adv_u1_l1','adv_u1_l2','adv_u1_boss']);
  const ids=new Set();
  course.units.forEach((u,i)=>{
    const skeleton=indexed.units[i], mappedUnit=MathCurriculum.getUnitById(u.id);
    assert.equal(skeleton.levelCount,u.levels.length);
    assert.deepEqual(skeleton.levelTitles,u.levels.map(l=>l.title));
    assert.deepEqual(mappedUnit.levels.map(l=>l.id),u.levels.map(l=>l.id));
    u.levels.forEach((level,j)=>{
      assert.equal(level.id,u.id+(level.isBoss?'_boss':'_l'+(j+1)));
      const mapped=MathCurriculum.getLevelById(level.id);
      assert.ok(mapped.lesson.intro);
      assert.deepEqual(mapped.skills,level.skills);
      assert.equal(MathEngine.generateLevelQuestions(mapped).length,level.questionCount);
      if (i && !level.isBoss) {
        assert.ok(!ids.has(level.skills[0]));
        ids.add(level.skills[0]);
      }
    });
    if(i) assert.deepEqual(u.levels.at(-1).skills,u.levels.slice(0,-1).flatMap(l=>l.skills));
  });
  assert.equal(ids.size,52);
});

// Compare every parameter combination with separate calculations, including
// finite differences, Simpson's rule on cubics, and enumeration of outcomes.
function expected(a,b,c){
  const slope=(f,x)=>(f(x+1)-f(x-1))/2;
  const integral=(f,l,r)=>(r-l)*(f(l)+4*f((r+l)/2)+f(r))/6;
  const n=a+b;
  const ways=[1,1];
  for(let i=2;i<=n;i++) ways.push(ways[i-1]+ways[i-2]);
  const people=Array.from({length:n},(_,i)=>i);
  const ordered=people.flatMap(i=>people.filter(j=>j!==i).map(j=>[i,j]));
  const x=n/40;
  return {
    limit:b+c**2*a, hole:slope(t=>t*t,a)+b, continuity:b+c*a, infinity:a/b,
    difference:slope(t=>t*t+b*t,a),power:a*((c+1)**3-(c-1)**3-2)/2,
    product:slope(t=>(t+a)*(t+b),c),chain:slope(t=>(a*t+b)**2,c),
    velocity:slope(t=>a*t*t+b*t,c),linearize:a+b/10,
    critical:['极大值点','极小值点','没有极值'][c%3],
    fence:Math.max(...Array.from({length:2*n},(_,i)=>i*(2*n-i))),
    rectangles:a*c+b*c,signed:c*a-c*b,primitive:b+integral(t=>2*a*t,0,c),
    ftc:integral(t=>2*b*t,c,c+a),substitution:integral(t=>2*t*(t*t+b),0,c),
    parts:[0,1].map(t=>a*(t-1)*Math.exp(t)+b*t).reduce((l,r)=>r-l),
    accumulation:slope(t=>integral(z=>z+b,0,a*t),c),mean:b+c/a,
    sequence:a,geometric:a/(1-1/b),pseries:c>=3?'收敛':'发散',taylor:1+x+x*x/2,
    partial:slope(t=>a*t*t+b*t,c),gradient:Math.hypot(3*a,4*a),direction:.6*a+.8*b,
    double:integral(t=>2*t*b,0,a),initial:b-c*a,growth:a*Math.exp(Math.log(2)*c),
    equilibrium:b,euler:b+c/10*(a+b),linear_combination:c*a-b,dot:-b*a,
    matrix:b*2+a*c,det:a-c*b,eliminate:((a+(c+1)*b)-(a+b))/c,rank:a,
    eigen:(c%2?1:-1)*a*b/b,trace:a+b-c,
    without:ordered.filter(([i,j])=>i<a&&j<a).length/ordered.length,
    conditional:a/n,bayes:(a/20)/(a/20+b/20),expectation:(b-c)/a-c*(1-1/a),
    weighted:80-(20-b)*a/(a+c),variance:((b-a)**2+(b+a)**2)/2-b*b,
    standard:(c%2?1:-1)*a,stderr:Math.sqrt(b*b/(a*a)),
    permutation:ordered.length,combination:ordered.filter(([i,j])=>i<j).length,
    handshake:2*n*a/2,recurrence:ways[n]
  };
}
test('52 university skills agree with reference calculations on all 18,720 cases',()=>{
  for(let a=2;a<=9;a++) for(let b=2;b<=10;b++) for(let c=1;c<=5;c++){
    const refs=expected(a,b,c);
    assert.equal(Object.keys(refs).length,52);
    for(const [name,want] of Object.entries(refs)){
      const id='adv_'+name;
      const q=course.skills[id].make({...MathQuestHelpers,int:key=>({a,b,c})[key.slice(-1)]});
      assert.equal(q.skillId,id);
      if(typeof want==='string') assert.equal(q.answer,want);
      else assert.ok(Math.abs(MathEngine.parseNumeric(q.answer)-want)<1e-9,q.promptHtml+' => '+q.answer+' expected '+want);
      assert.ok(MathEngine.checkAnswer(q,q.answer).correct);
    }
  }
});
