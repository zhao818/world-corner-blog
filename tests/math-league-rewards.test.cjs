const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
global.window=global;
global.localStorage={getItem(){return null},setItem(){}};
for (const n of ['content-index','curriculum']) require('../static/math/js/'+n+'.js');
for (const f of fs.readdirSync(path.join(__dirname,'../static/math/js/content-levels')).filter(x=>x.endsWith('.js')).sort())
  require('../static/math/js/content-levels/'+f);
for (const n of ['storage','rewards','world']) require('../static/math/js/'+n+'.js');
test('skeleton index keeps rewards, unlocks and achievements free of materialized levels',()=>{
  const window={localStorage:{getItem(){return null},setItem(){}}};
  const context=vm.createContext({window});
  for (const n of ['content-index','curriculum','storage','rewards','world']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../static/math/js',n+'.js'),'utf8'),context);
  }
  const C=window.MathCurriculum, St=window.MathStorage, R=window.MathRewards, IX=window.MathContentIndex;
  assert.equal(C.getAllLevels().length,34);
  const st=St.get(), badge=id=>R.catalog(st,'badge').find(x=>x.id===id), skin=id=>R.catalog(st,'skin').find(x=>x.id===id);
  assert.match(badge('advanced_graduate').desc,/68/);
  assert.equal(badge('advanced_graduate').unlocked,false);
  assert.match(badge('all_round').desc,/1056/);
  assert.ok(skin('path_calculus') && !skin('path_calculus').unlocked);
  const adv=IX.courses.find(c=>c.id==='advanced');
  for(const u of adv.units){
    for(let j=1;j<=u.levelCount;j++){
      const boss=j===u.levelCount, id=u.id+(boss?'_boss':'_l'+j);
      St.completeLevel(id,100,boss,u.id+'_badge');
    }
  }
  assert.ok(skin('path_calculus').unlocked);
  assert.ok(badge('advanced_graduate').unlocked);
  assert.ok(badge('master_calculus').unlocked);
  assert.equal(badge('all_round').unlocked,false);
  assert.equal(C.getAllLevels().length,34);
});
test('all study paths, achievements, graduation and tiers follow real records',()=>{
  const s=MathStorage, st=s.get(), C=MathCurriculum;
  const unlocked=(id,slot='badge')=>MathRewards.catalog(st,slot).find(r=>r.id===id).unlocked;
  assert.equal(MathWorld.RANKS.length,17);
  for(const rank of MathWorld.RANKS)assert.equal(MathWorld.getRankInfo(rank.minXp).current.id,rank.id);
  assert.equal(unlocked('master_matrix'),false);
  st.bestStreak=7;
  assert.ok(unlocked('steady_week'));
  for(const u of C.UNITS.filter(u=>u.courseId==='advanced')){
    const boss=u.levels.find(l=>l.isBoss);
    s.completeLevel(boss.id,100,true,u.badgeId);
  }
  for(const path of ['calculus','matrix','chance','discrete']){
    assert.ok(unlocked('master_'+path));
    assert.ok(unlocked('path_'+path,'skin'));
  }
  assert.ok(unlocked('clean_boss') && unlocked('perfect_ten'));
  assert.ok(!unlocked('advanced_graduate'));
  for(const level of C.getAllLevels().filter(l=>l.id.startsWith('adv_')))s.completeLevel(level.id,100,level.isBoss,null);
  assert.ok(unlocked('advanced_graduate'));
  assert.ok(!unlocked('all_round'));
  for(const l of C.getAllLevels())s.completeLevel(l.id,100,l.isBoss,null);
  assert.ok(unlocked('all_round'));
  assert.ok(s.equipReward('badge','all_round') && s.equipReward('skin','path_matrix'));
  s.mergeFromCloud({bestStreak:2});
  assert.ok(s.get().bestStreak>=7);
  assert.equal(MathRewards.active(s.get(),'skin').palette,'matrix');
});
