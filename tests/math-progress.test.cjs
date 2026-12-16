const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const source = readFileSync(join(__dirname, '../static/math/js/storage.js'), 'utf8');
function session(data=new Map()) {
  let now = new Date(2026, 11, 4, 23, 58).getTime();
  class Clock extends Date {
    constructor(...args){ super(...(args.length ? args : [now])); }
    static now(){ return now; }
  }
  let current;
  function load() {
    const localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
    const window={localStorage};
    vm.runInNewContext(source,{window,Date:Clock});
    current=window.MathStorage;
    return current;
  }
  return {store:load(), reload:()=>{if(current&&current.flush)current.flush();return load();}, nextDay:()=>{now=new Date(2026,11,5,0,1).getTime();}};
}

test('a replay with a lower score keeps the earned stars, best score and crown',()=>{
  const {store,reload}=session();
  const first=store.completeLevel('u1_1',100,false,null);
  const retry=store.completeLevel('u1_1',60,false,null);
  assert.equal(first.xpEarned,35);
  assert.equal(retry.xpEarned,5);
  assert.equal(store.get().completed.u1_1.stars,3);
  assert.equal(store.get().completed.u1_1.bestAcc,100);
  assert.equal(store.get().completed.u1_1.perfect,true);
  assert.equal(reload().get().completed.u1_1.stars,3);
});

test('first action after local midnight restores hearts exactly once',()=>{
  const {store,nextDay,reload}=session();
  store.completeLevel('u1_1',82,false,null);
  for(let i=0;i<5;i++)store.loseHeart();
  assert.equal(store.get().hearts,0);
  nextDay();
  // Opening a game action before visiting a menu must also roll the day forward.
  assert.equal(store.loseHeart(),4);
  assert.equal(store.get().daily.levelsToday,0);
  assert.equal(store.get().hearts,4);
  assert.equal(reload().get().hearts,4);
  assert.equal(store.get().completed.u1_1.stars,2);
});

test('viewing progress after midnight without a reload restores hearts',()=>{
  const {store,nextDay}=session();
  store.loseHeart();
  nextDay();
  assert.equal(store.get().hearts,5);
  assert.equal(store.loseHeart(),4);
});
test('legacy saves recover a downgraded star record without granting XP',()=>{
  const data=new Map();
  const {store,reload}=session(data);
  store.completeLevel('u1_1',100,false,null);
  store.flush();
  const old=JSON.parse(data.get('wc_math_quest_v1'));
  old.completed.u1_1.stars=1;
  data.set('wc_math_quest_v1',JSON.stringify(old));
  const loaded=reload().get();
  assert.equal(loaded.completed.u1_1.stars,3);
  assert.equal(loaded.completed.u1_1.plays,1);
  assert.equal(loaded.xp,old.xp);
});
