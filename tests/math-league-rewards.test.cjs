const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window=global;
global.localStorage={getItem(){return null},setItem(){}};
for (const n of ['content-index','curriculum','storage','rewards','world']) require('../static/math/js/'+n+'.js');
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
