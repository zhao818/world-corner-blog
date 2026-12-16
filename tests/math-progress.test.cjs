const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const source = readFileSync(join(__dirname, '../static/math/js/storage.js'), 'utf8');
const MAIN_KEY = 'wc_math_quest_v1';
const CORRUPT_KEY = 'wc_math_quest_corrupt_v1';
const BAK_KEY = MAIN_KEY + '.bak';

async function flushMicrotasks() {
  await Promise.resolve();
  await Promise.resolve();
}

function session(data=new Map(), options={}) {
  let now = new Date(2026, 11, 4, 23, 58).getTime();
  class Clock extends Date {
    constructor(...args){ super(...(args.length ? args : [now])); }
    static now(){ return now; }
  }
  const writes=[];
  const windowListeners=Object.create(null);
  const documentListeners=Object.create(null);
  const documentStub={
    hidden:false,
    visibilityState:'visible',
    addEventListener(type,fn){ (documentListeners[type]=documentListeners[type]||[]).push(fn); }
  };
  function load() {
    const localStorage={
      getItem:key=>data.get(key)??null,
      setItem:(key,value)=>{
        writes.push({key,value});
        if (options.failWrites) throw new Error('QuotaExceededError');
        if (options.failKeys && options.failKeys.has(key)) throw new Error('QuotaExceededError');
        data.set(key,value);
      },
      removeItem:key=>data.delete(key)
    };
    const window={
      localStorage,
      document:documentStub,
      addEventListener(type,fn){ (windowListeners[type]=windowListeners[type]||[]).push(fn); }
    };
    // storage.js uses the browser base64 helpers in the MQ1 archive-code path.
    vm.runInNewContext(source,{window,Date:Clock,
      btoa:text=>Buffer.from(text,'binary').toString('base64'),
      atob:b64=>Buffer.from(b64,'base64').toString('binary')});
    return window.MathStorage;
  }
  const dispatchWindow=(type,event={type})=>{
    (windowListeners[type]||[]).forEach(fn=>fn(event));
  };
  return {store:load(), reload:()=>{dispatchWindow('pagehide'); return load();}, data, writes, options, now:()=>now,
    nextDay:()=>{now=new Date(2026,11,5,0,1).getTime();},
    dispatchWindow,
    setHidden:(hidden)=>{
      documentStub.hidden=!!hidden;
      documentStub.visibilityState=hidden?'hidden':'visible';
      (documentListeners.visibilitychange||[]).forEach(fn=>fn({type:'visibilitychange'}));
    }};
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
test('legacy saves recover a downgraded star record without granting XP',async()=>{
  const data=new Map();
  const {store,reload}=session(data);
  store.completeLevel('u1_1',100,false,null);
  await flushMicrotasks();
  const old=JSON.parse(data.get('wc_math_quest_v1'));
  old.completed.u1_1.stars=1;
  data.set('wc_math_quest_v1',JSON.stringify(old));
  const loaded=reload().get();
  assert.equal(loaded.completed.u1_1.stars,3);
  assert.equal(loaded.completed.u1_1.plays,1);
  assert.equal(loaded.xp,old.xp);
});

/* ====== Issue #4: 损坏存档备份 + schema 版本链 ====== */

// 128a6a52b 之前的存档：reviewMastery 只有 {missAt, clearedAt, answers}，没有 stage/dueAt。
function legacyV1Text(now, answers) {
  return JSON.stringify({
    version: 1,
    xp: 120,
    hearts: 3,
    streak: 2,
    lastStudyDate: '2026-12-04',
    completed: { u1_1: { stars: 2, perfect: false, plays: 3, bestAcc: 88, lastAt: now - 7200000 } },
    badges: ['first_step'],
    mistakes: [{ id: 'm1', skillId: 'frac_add', levelTitle: '分数加法', promptText: '1/2+1/3',
      tip: '', count: 2, updatedAt: now - 2 * 86400000 }],
    reviewMastery: { frac_add: { missAt: now - 2 * 86400000, clearedAt: 0, answers: answers } },
    daily: { date: '2026-12-04', xpToday: 20, levelsToday: 1, perfectToday: 0, reviewsToday: 0 }
  });
}

test('a v1 save is compared, migrated through the chain, and written back as v2',()=>{
  const data=new Map();
  const {store,reload,now}=session(data);
  const answeredAt=now()-3600000;
  const v1Text=legacyV1Text(now(),[{id:'ab12',at:answeredAt}]);
  data.set(MAIN_KEY,v1Text);
  const migrated=reload();
  // 迁移前原文逐字节留在 .bak，主存档升级为当前版本。
  assert.equal(data.get(BAK_KEY),v1Text);
  assert.equal(JSON.parse(data.get(MAIN_KEY)).version,2);
  // v1 丢失的 stage/dueAt 由答题记录还原：1 次自主答对 → stage 1，1 天后到期。
  assert.equal(migrated.get().reviewMastery.frac_add.stage,1);
  assert.equal(migrated.get().reviewMastery.frac_add.dueAt,answeredAt+86400000);
  assert.equal(migrated.reviewSchedule('frac_add').isDue,false);
  assert.equal(migrated.reviewSchedule('frac_add').daysLeft,1);
});

test('the chain stops at the current version and never rewrites a healthy save',()=>{
  const data=new Map();
  const {store,reload,now}=session(data);
  data.set(MAIN_KEY,legacyV1Text(now(),[]));
  const first=reload();
  assert.equal(first.get().version,2);
  // 未答过的错题仍是 stage 0、立即到期，迁移不凭空造进度。
  assert.equal(first.get().reviewMastery.frac_add.stage,0);
  assert.equal(first.reviewSchedule('frac_add').isDue,true);
  const healthyText=data.get(MAIN_KEY);
  const reloaded=reload();
  assert.equal(data.get(MAIN_KEY),healthyText);
  assert.equal(reloaded.get().version,2);
});

test('a newer save from another build keeps its own version instead of being downgraded',()=>{
  const data=new Map();
  const {reload,now}=session(data);
  const future=JSON.parse(legacyV1Text(now(),[]));
  future.version=9;
  data.set(MAIN_KEY,JSON.stringify(future));
  const loaded=reload();
  assert.equal(loaded.get().version,9);
  assert.equal(data.has(BAK_KEY),false);
});

test('a truncated save is parked byte-for-byte instead of being silently reset',async()=>{
  const data=new Map();
  const {store,reload}=session(data);
  const broken='{"version":1,"xp":480,"completed":{"u1_1":{"stars":3';
  data.set(MAIN_KEY,broken);
  const recovered=reload();
  assert.equal(recovered.corruptBackup(),broken);
  assert.equal(data.get(CORRUPT_KEY),broken);
  // 坏档被降级为默认档，但下一次写盘不得覆盖唯一备份。
  assert.equal(recovered.get().xp,0);
  recovered.completeLevel('u1_1',100,false,null);
  await flushMicrotasks();
  assert.equal(data.get(CORRUPT_KEY),broken);
  assert.equal(reload().corruptBackup(),broken);
});

test('a second crash keeps the earliest corrupt copy',()=>{
  const data=new Map();
  const {reload}=session(data);
  data.set(MAIN_KEY,'{"xp":1,"completed":{');
  reload();
  const earliest=data.get(CORRUPT_KEY);
  data.set(MAIN_KEY,'{"xp":2,"completed":{"zz"');
  reload();
  assert.equal(data.get(CORRUPT_KEY),earliest);
  assert.equal(reload().corruptBackup(),earliest);
});

test('clearing the corrupt copy silences the notice once the local save is healthy',async()=>{
  const data=new Map();
  const {reload}=session(data);
  data.set(MAIN_KEY,'{"xp":7,');
  const crashed=reload();
  assert.ok(crashed.corruptBackup());
  // 崩溃后继续写盘：主存档恢复可解析，但坏档备份不静默丢弃。
  crashed.save();
  await flushMicrotasks();
  assert.ok(crashed.corruptBackup());
  crashed.dismissCorruptBackup();
  assert.equal(crashed.corruptBackup(),'');
  assert.equal(data.has(CORRUPT_KEY),false);
  assert.equal(reload().corruptBackup(),'');
});

test('a dismissed copy is parked again while the live save is still broken',()=>{
  const data=new Map();
  const {reload}=session(data);
  data.set(MAIN_KEY,'{"xp":7,');
  const crashed=reload();
  crashed.dismissCorruptBackup();
  assert.equal(crashed.corruptBackup(),'');
  // 主键仍是坏文本：提示重新出现，不假装问题已经解决。
  assert.ok(reload().corruptBackup());
});

test('importing a legacy MQ1 archive runs the same version chain',async()=>{
  const data=new Map();
  const {store,now}=session(data);
  store.completeLevel('u1_1',82,false,null);
  await flushMicrotasks();
  const liveBefore=data.get(MAIN_KEY);
  const v1Text=legacyV1Text(now(),[{id:'ab12',at:now()-3600000}]);
  const code='MQ1:'+Buffer.from(unescape(encodeURIComponent(v1Text)),'binary').toString('base64');
  const imported=store.importCode(code);
  assert.equal(imported.version,2);
  assert.equal(imported.reviewMastery.frac_add.stage,1);
  assert.equal(JSON.parse(data.get(MAIN_KEY)).reviewMastery.frac_add.stage,1);
  // 导入会整体覆盖本机进度，导入前的原文每次都进 .preimport（不受 .bak 只保最早一份的限制）。
  assert.equal(data.get(MAIN_KEY+'.preimport'),liveBefore);
});

test('a later import still snapshots the progress it replaces even when .bak is occupied',async()=>{
  const data=new Map();
  data.set(BAK_KEY,'{"version":1,"xp":1}');
  const {store,now}=session(data);
  store.completeLevel('u1_1',90,false,null);
  await flushMicrotasks();
  const liveBefore=data.get(MAIN_KEY);
  const code='MQ1:'+Buffer.from(unescape(encodeURIComponent(legacyV1Text(now(),[]))),'binary').toString('base64');
  store.importCode(code);
  assert.equal(data.get(BAK_KEY),'{"version":1,"xp":1}');
  assert.equal(data.get(MAIN_KEY+'.preimport'),liveBefore);
});

test('a newer different crash is kept in .latest instead of being lost',()=>{
  const data=new Map();
  const {reload}=session(data);
  data.set(MAIN_KEY,'{"xp":1,"completed":{');
  reload();
  const second='{"xp":2,"completed":{"zz"';
  data.set(MAIN_KEY,second);
  const s=reload();
  assert.equal(data.get(CORRUPT_KEY+'.latest'),second);
  assert.equal(s.corruptParked(),true);
});

test('when the corrupt copy cannot be parked the live key is never overwritten',async()=>{
  const data=new Map();
  const {reload,options}=session(data);
  const broken='{"version":2,"xp":999,"completed":{"u1_1"';
  data.set(MAIN_KEY,broken);
  options.failKeys=new Set([CORRUPT_KEY,CORRUPT_KEY+'.latest']);
  const s=reload();
  assert.equal(s.corruptParked(),false);
  s.completeLevel('u1_1',100,false,null);
  s.save();
  await flushMicrotasks();
  assert.equal(data.get(MAIN_KEY),broken);
  assert.equal(s.corruptBackup(),broken);
  // 用户明确清除后才恢复写盘。
  s.dismissCorruptBackup();
  s.save();
  await flushMicrotasks();
  assert.notEqual(data.get(MAIN_KEY),broken);
});

test('a malformed archive code reports instead of wiping the local save',async()=>{
  const data=new Map();
  const {store,now}=session(data);
  store.completeLevel('u1_1',100,false,null);
  await flushMicrotasks();
  const before=data.get(MAIN_KEY);
  assert.throws(()=>store.importCode('MQ1:bm90LWpzb24'),/存档码|格式/);
  assert.throws(()=>store.importCode('MQ1:'+Buffer.from('5','binary').toString('base64')),/无法识别/);
  assert.equal(data.get(MAIN_KEY),before);
  assert.equal(store.get().completed.u1_1.stars,3);
});

/* ====== Issue #9: 写盘合帧 + 失败提示 + pagehide 强制刷盘 ====== */

test('consecutive saves in one event loop only call setItem once',async()=>{
  const h=session();
  h.store.loseHeart();
  h.store.recordMistake('g7_u1_l1_s2','分数加法','1/2 + 1/3 = ?','先通分');
  h.store.recordMistake('g7_u1_l1_s3','分数减法','1/2 - 1/3 = ?','先通分');
  assert.equal(h.writes.length,0);
  await flushMicrotasks();
  assert.equal(h.writes.length,1);
  assert.equal(h.writes[0].key,MAIN_KEY);
  const saved=JSON.parse(h.writes[0].value);
  assert.equal(saved.hearts,4);
  assert.equal(saved.mistakes.length,2);
});

test('a full localStorage warns once with cloud-save guidance',async()=>{
  const h=session();
  const warnings=[];
  const off=h.store.onPersistError(info=>warnings.push(info));
  h.options.failWrites=true;
  h.store.loseHeart();
  h.store.recordMistake('g7_u1_l1_s2','分数加法','1/2 + 1/3 = ?','先通分');
  await flushMicrotasks();
  assert.equal(h.writes.length,1);
  assert.equal(warnings.length,1);
  assert.equal(warnings[0].message,'本机空间不足，进度未保存');
  assert.match(warnings[0].guide,/云存档|云同步/);
  assert.match(warnings[0].text,/本机空间不足，进度未保存/);
  // 持续失败不重复打扰；恢复正常后清掉告警状态，下一次失败会重新提示。
  h.store.loseHeart();
  await flushMicrotasks();
  assert.equal(warnings.length,1);
  h.options.failWrites=false;
  h.store.loseHeart();
  await flushMicrotasks();
  assert.equal(h.store.persistWarning(),null);
  h.options.failWrites=true;
  h.store.loseHeart();
  await flushMicrotasks();
  assert.equal(warnings.length,2);
  assert.equal(h.store.get().hearts,1);
  off();
});

test('pagehide force-flushes pending progress before the microtask',async()=>{
  const h=session();
  h.store.completeLevel('u1_1',88,false,null);
  h.store.loseHeart();
  assert.equal(h.writes.length,0);
  h.dispatchWindow('pagehide');
  assert.equal(h.writes.length,1);
  assert.equal(JSON.parse(h.data.get(MAIN_KEY)).completed.u1_1.stars,2);
  assert.equal(JSON.parse(h.data.get(MAIN_KEY)).hearts,4);
  await flushMicrotasks();
  assert.equal(h.writes.length,1);
  assert.equal(h.reload().get().hearts,4);
});

test('hiding the app force-flushes pending progress',async()=>{
  const h=session();
  h.store.loseHeart();
  assert.equal(h.writes.length,0);
  h.setHidden(true);
  assert.equal(h.writes.length,1);
  assert.equal(JSON.parse(h.data.get(MAIN_KEY)).hearts,4);
  await flushMicrotasks();
  assert.equal(h.writes.length,1);
});

test('a future-version save is never overwritten by this build',async()=>{
  const data=new Map();
  const {reload,now}=session(data);
  const future=JSON.parse(legacyV1Text(now(),[]));
  future.version=9;
  future.futureField={nested:[1,2,3]};
  const futureText=JSON.stringify(future);
  data.set(MAIN_KEY,futureText);
  const loaded=reload();
  assert.equal(loaded.futureVersionGuarded(),true);
  const warnings=[];
  loaded.onPersistError(info=>warnings.push(info));
  loaded.completeLevel('u1_1',100,false,null);
  loaded.save();
  await flushMicrotasks();
  // 主键逐字节不变，高版本字段不被旧版 normalize 抹掉；只提示一次。
  assert.equal(data.get(MAIN_KEY),futureText);
  assert.equal(warnings.length,1);
  assert.equal(warnings[0].code,'future-version');
  // 用户明确重置后恢复写盘。
  loaded.reset();
  await flushMicrotasks();
  assert.equal(JSON.parse(data.get(MAIN_KEY)).version,2);
  assert.equal(loaded.futureVersionGuarded(),false);
});
