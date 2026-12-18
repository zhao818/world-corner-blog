const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
function render() {
  const window={localStorage:{getItem(){ return null; }, setItem(){}}};
  const context=vm.createContext({window});
  for (const f of ['storage','curriculum','rewards']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../static/math/js',f+'.js'),'utf8'),context);
  }
  return [window.MathStorage,window.MathCurriculum,window.MathRewards,window,context];
}
const stage=()=>({id:'stage_alg2',status:'live',title:'进阶代数',rewardSkin:{
  id:'algebra-ember',palette:'ember',name:'方程铸光',unitIds:['algebra-two']
}});
const unit=()=>({id:'algebra-two',title:'第 6 单元：多项式',levels:[
  {id:'ab-p',isBoss:true},{id:'ab-q',isBoss:true},{id:'ab-future',playable:false}
]});
test('added units get their own title and a declared stage skin unlocks only after all boss gates',()=>{
 const [s,c,r]=render();
 c.UNITS.unshift(unit()); c.STAGES.push(stage());
 const catalog=slot=>r.catalog(s.get(),slot);
 assert.equal(catalog('badge')[0].name,'多项式·通关者');
 assert.equal(catalog('skin').find(x=>x.id==='algebra-ember').unlocked,false);
 s.completeLevel('ab-p',100,true,null);
 assert.equal(s.equipReward('skin','algebra-ember'),false);
 s.completeLevel('ab-q',100,true,null);
 assert.equal(s.equipReward('badge','course_algebra-two'),true);
 assert.equal(s.equipReward('skin','algebra-ember'),true);
 assert.equal(r.active(s.get(),'skin').palette,'ember');
 s.mergeFromCloud({outfit:{skin:{id:'algebra-ember',at:Date.now()+1000}}});
 assert.equal(r.active(s.get(),'skin').id,'algebra-ember');
 assert.equal(catalog('skin').find(x=>x.id==='jade').unlocked,false);
});
test('planned, missing and duplicate stage definitions cannot unlock a skin or destabilize legacy awards',()=>{
 const [s,c,r]=render();
 c.UNITS.unshift(unit());
 const planned=stage(); planned.status='soon'; c.STAGES.push(planned);
 const missing=stage(); missing.rewardSkin.unitIds=['no-such-unit']; c.STAGES.push(missing);
 const duplicate=stage(); duplicate.rewardSkin.id='jade'; c.STAGES.push(duplicate);
 assert.deepEqual(Array.from(r.catalog(s.get(),'skin'),x=>x.id),['jade','nova']);
 c.UNITS.reverse();
 s.mergeFromCloud({badges:['badge_u1','badge_u2','badge_u3','badge_u4']});
 assert.equal(s.equipReward('skin','jade'),true);
 assert.equal(s.equipReward('skin','nova'),false);
});
test('course loader can register lessons without changing reward eligibility',()=>{
 const [s,c,r,w,context]=render();
 const jsDir=process.env.MATH_COURSE_SNAPSHOT||path.join(__dirname,'../static/math/js');
 for (const f of ['html-utils','engine','content-core']) {
   vm.runInContext(fs.readFileSync(path.join(jsDir,f+'.js'),'utf8'),context);
 }
 c.UNITS.push(unit()); c.STAGES.push(stage());
 w.MathContent.register('reward-test',{units:[{id:'algebra-two',subtitle:'Fixture lesson'}]});
 assert.equal(c.UNITS.find(x=>x.id==='algebra-two').subtitle,'Fixture lesson');
 assert.equal(s.equipReward('skin','algebra-ember'),false);
 s.completeLevel('ab-p',100,true,null); s.completeLevel('ab-q',100,true,null);
 assert.equal(s.equipReward('skin','algebra-ember'),true);
});
