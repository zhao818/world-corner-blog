'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../static/math/js/party/party-app.js'), 'utf8');
const injected = source.replace('  root.MathPartyApp = {', `
  root.harness = {
    setup(value) { race = value; bodyEl = $('party-body'); },
    showCurrentQuestion, submitPartyAnswer, startOnlineRacePoll, cleanupRace, bindPartyKeypad,
    enterWaiting(room) { bodyEl = root.document.getElementById("party-body"); overlayEl = {hidden:false}; lobbyState.tab = 'room'; lobbyState.room = room; renderLobby(); },
    refreshLobby() { renderLobby(); },
    lobbyVersion() { return lobbyState.room.version; },
    leaveRoomTab() { lobbyState.tab = 'wardrobe'; stopRoomPoll(); },
  };
  root.MathPartyApp = {`);

const question = seq => ({ seq, type: 'keypad', promptHtml: 'Question ' + seq, skillId: 'ratio' });

function harness(opts = {}) {
  let now = 10000, timerId = 0;
  const jobs = new Map(), nodes = new Map(), results = [], replies = [], mistakes = [];
  const none = () => {};
  function timer(fn, delay, every) {
    const id = ++timerId;
    jobs.set(id, { fn, next: now + delay, every: every ? delay : 0 });
    return id;
  }
  function tick(delta) {
    const end = now + delta;
    while (true) {
      const next = [...jobs].filter(([, job]) => job.next <= end).sort((a, b) => a[1].next - b[1].next)[0];
      if (!next) break;
      const [id, job] = next;
      now = job.next;
      if (job.every) job.next += job.every;
      else jobs.delete(id);
      job.fn();
    }
    now = end;
  }
  function stubNode() {
    return {
      classList: { add: none, remove: none, toggle: none }, style: {}, setAttribute: none,
      addEventListener: none, querySelector: () => null, querySelectorAll: () => [], appendChild: none,
      innerHTML: '', textContent: '', hidden: false
    };
  }
  function node(id) {
    if (!nodes.has(id)) nodes.set(id, stubNode());
    return nodes.get(id);
  }
  const runtime={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../static/math/js/html-utils.js'),'utf8'),runtime);
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../static/math/js/engine.js'),'utf8'),runtime);
  const root = {
    Date: class extends Date { static now() { return now; } },
    setTimeout: (fn, delay) => timer(fn, delay, false),
    setInterval: (fn, delay) => timer(fn, delay, true),
    clearTimeout: id => jobs.delete(id), clearInterval: id => jobs.delete(id),
    document: { getElementById: node, createElement: stubNode },
    MathEngine: { ...runtime.window.MathEngine, checkAnswer: opts.check || (() => ({ correct: true })), typesetFractions: none, mathPlainText: value => value || '', renderKeypadValue: runtime.window.MathEngine.renderKeypadValue },
    MathHtml: runtime.window.MathHtml,
    MathPartyScoring: { TIME_LIMIT: { keypad: 15 }, questionScore: () => ({ total: 100 }) },
    MathPartyAPI: {
      submitAnswer: opts.submit || (() => Promise.reject(new Error('Unexpected submission'))),
      pollState: () => Promise.resolve(replies.shift() || { notModified: true })
    },
    MathSound: new Proxy({}, { get: () => none }),
    MathPartyVO: { play: none },
    MathStorage: {
      get: () => ({ settings: {}, xp: 0 }),
      getParty: () => ({ candyPending: 0 }),
      recordPartyResult: result => { results.push(result); return { xpEarned: 0 }; },
      recordMistake: (...args) => mistakes.push(args)
    },
    MathPartyAI: { generateNick: () => 'Opponent' },
    MathPartyCostumes: { renderEggSvg: () => '', getById: () => ({id:'S0',name:'Test'}), isUnlocked: () => true },
    MathWorld: { getRankInfo: () => ({ current: { id: 'rank' } }) },
  };
  vm.runInNewContext(injected, root);
  return { ...root.harness, node, tick, results, replies, mistakes };
}

function makeRace(mode, seq = 0) {
  return {
    mode, seq, questions: Array.from({ length: 8 }, (_, i) => question(i)),
    qStartAt: 9000, startedAt: 9000, locked: false, ended: false, aiTimers: [],
    suspiciousCount: 0, userAnswer: '1', timeline: [],
    red: [{ slot: 0, isMe: true, score: 0, progress: 0, combo: 0, maxCombo: 0, name: 'Player' }],
    blue: [{ slot: 1, score: 0, progress: 0, combo: 0, maxCombo: 0, name: 'Opponent' }],
    roomId: 'fixture-room', roomVersion: 1, myTeam: 'red',
  };
}
const flush = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); };

test('a fast player still faces the complete predetermined AI score', () => {
  const h = harness();
  const active = makeRace('ai', 7);
  active.red[0].score = 700;
  active.aiSession = { isCoach: false, events: [{ totalScore: 150 }, { totalScore: 985 }] };
  h.setup(active);
  h.submitPartyAnswer();
  h.tick(300);
  assert.equal(h.results.length, 1);
  assert.equal(h.results[0].result, 'lose');
  assert.match(h.node('party-body').innerHTML, />985<\//);
});

test('the coach’s last event counts even if its animation is due after the podium', () => {
  const h = harness();
  const active = makeRace('ai', 7);
  const events = [];
  active.red[0].score = 700;
  active.aiSession = {
    isCoach: true, events,
    stepForQuestion(seq) {
      assert.equal(seq, 7, 'the last question remains index 7 even after the player state advances');
      return events[seq] = { totalScore: 900, correct: true };
    }
  };
  h.setup(active);
  h.submitPartyAnswer();
  h.tick(300);
  assert.equal(h.results[0].result, 'lose');
  assert.match(h.node('party-body').innerHTML, />900<\//);
  h.tick(1000);
  assert.equal(h.results.length, 1);
});

test('an ordinary multiplayer answer renders question 2 instead of ending the race', async () => {
  const h = harness({ submit: () => Promise.resolve({ seq: 0, correct: true, scoreDelta: 150, comboAfter: 1, nextQuestion: question(1) }) });
  const active = makeRace('pvp1v1');
  active.questions = [question(0)];
  h.setup(active);
  h.submitPartyAnswer();
  await flush();
  h.tick(300);
  assert.equal(active.seq, 1);
  assert.equal(active.locked, false);
  assert.equal(h.node('pq-prompt').innerHTML, 'Question 1');
  assert.equal(h.results.length, 0);
});

test('own final answer waits for peers, then the podium uses the server’s winner and team totals', async () => {
  const h = harness({ submit: () => Promise.resolve({ seq: 7, correct: true, scoreDelta: 150, comboAfter: 1, nextQuestion: null, result: null }) });
  const active = makeRace('pvp1v1', 7);
  h.setup(active);
  h.startOnlineRacePoll();
  h.submitPartyAnswer();
  await flush();
  h.tick(300);
  assert.equal(h.results.length, 0);
  assert.match(h.node('pq-prompt').textContent, /等待/);
  h.replies.push({ version: 2, result: { winnerTeam: 'blue', teams: { red: { score: 1100 }, blue: { score: 1100 } } } });
  h.tick(1200);
  await flush();
  assert.equal(h.results.length, 1);
  assert.equal(h.results[0].result, 'lose');
  assert.equal((h.node('party-body').innerHTML.match(/>1100<\//g) || []).length, 2);
});

test('an interrupted submission retries the identical answer with the same request ID', async () => {
  const sent = [];
  const h = harness({ submit: (_id, req) => {
    sent.push(req);
    return sent.length === 1 ? Promise.reject(new Error('Connection interrupted')) :
      Promise.resolve({ seq: 0, correct: true, scoreDelta: 120, comboAfter: 1, nextQuestion: question(1) });
  } });
  const active = makeRace('pvp1v1');
  active.questions = [question(0)];
  h.setup(active);
  h.submitPartyAnswer();
  await flush();
  assert.equal(h.node('btn-pq-submit').textContent, '重试提交');
  active.userAnswer = '99';
  h.tick(3000);
  h.submitPartyAnswer();
  await flush();
  assert.equal(sent.length, 2);
  assert.equal(sent[0], sent[1]);
  assert.equal(sent[1].answer, '1');
  assert.equal(active.timeline.length, 1);
});

test('late advancement from an abandoned race cannot replace the current puzzle', () => {
  const h = harness();
  const old = makeRace('ai');
  old.aiSession = { isCoach: false, events: [] };
  h.setup(old);
  h.submitPartyAnswer();
  h.cleanupRace(true);
  const active = makeRace('pvp1v1', 4);
  h.setup(active);
  h.node('pq-prompt').innerHTML = 'Current lobby countdown';
  h.tick(300);
  assert.equal(h.node('pq-prompt').innerHTML, 'Current lobby countdown');
  assert.equal(h.results.length, 0);
});

test('the waiting-room redraw after ready and after a poll keeps the guest polling',async()=>{
  const h=harness();
  const room={roomId:'r1',code:'1234',version:1,state:'waiting',mode:'1v1',capacity:2,
    mySlot:1,members:[{slot:0,occupied:true,ready:true},{slot:1,occupied:true,ready:true}]};
  h.enterWaiting(room);
  h.refreshLobby(); // The local UI rerenders after tapping Ready.
  h.replies.push({room:{...room,version:2}},{room:{...room,version:3}});
  h.tick(2000);
  await flush();
  assert.equal(h.lobbyVersion(),2);
  h.tick(2000);
  await flush();
  assert.equal(h.lobbyVersion(),3);
  h.leaveRoomTab();
});

test('both online players see a shared podium order with no first place on a draw',()=>{
  const h=harness();
  const active=makeRace('pvp1v1',8);
  active.myTeam='blue';
  active.red=[{slot:0,name:'Red',score:100,isMe:false}];
  active.blue=[{slot:1,name:'Blue',score:100,isMe:true}];
  active.serverResult={winnerTeam:'draw',teams:{red:{score:100},blue:{score:100}}};
  h.setup(active);
  h.showCurrentQuestion();
  const html=h.node('party-body').innerHTML;
  assert.match(html,/平局/);
  assert.match(html,/并列 Red[\s\S]*并列 Blue/);
  assert.doesNotMatch(html,/🥇|🥈/);
});

test('a graded solo mistake is recorded before leaving and never awards a result', () => {
  const h = harness({check: () => ({correct:false, feedbackHtml:'Test explanation'})});
  const r = makeRace('ai');
  r.aiSession = {isCoach:false, events:[]};
  h.setup(r);
  h.submitPartyAnswer();
  h.submitPartyAnswer();
  assert.equal(h.mistakes.length,1);
  assert.equal(h.mistakes[0][0],'ratio');
  h.cleanupRace(true);
  h.tick(2000);
  assert.equal(h.mistakes.length,1);
  assert.equal(h.results.length,0);
});

test('finishing after a graded wrong answer does not record it twice', () => {
  const h = harness({check: () => ({correct:false})});
  const r = makeRace('ai',7);
  r.aiSession = {isCoach:false, events:[]};
  h.setup(r);
  h.submitPartyAnswer();
  assert.equal(h.mistakes.length,1);
  h.tick(1200);
  assert.equal(h.results.length,1);
  assert.equal(h.mistakes.length,1);
});

test('a failed online request is not a mistake until the retry confirms the wrong answer', async () => {
  let n=0;
  const h=harness({submit:()=>++n===1?Promise.reject(new Error('offline')):
    Promise.resolve({seq:0, correct:false, comboAfter:0, nextQuestion:question(1)})});
  const r=makeRace('pvp1v1');
  h.setup(r);
  h.submitPartyAnswer();
  await flush();
  assert.equal(h.mistakes.length,0);
  h.submitPartyAnswer();
  h.submitPartyAnswer();
  await flush();
  assert.equal(h.mistakes.length,1);
  assert.equal(n,2);
  h.cleanupRace(true);
  h.tick(2000);
  assert.equal(h.mistakes.length,1);
});

test('party keypad previews numerator and denominator without changing graded answer', () => {
  const h=harness(), race=makeRace('solo'), keys=new Map();
  race.userAnswer='';
  h.setup(race);
  h.node('pq-keypad').querySelectorAll=()=>['-','3','/','4','BACK','CLEAR'].map(key=>({
    getAttribute:()=>key, addEventListener:(type, fn)=>keys.set(key,fn)
  }));
  h.bindPartyKeypad();
  for(const key of ['-','3','/'])keys.get(key)();
  assert.equal(race.userAnswer,'-3/');
  assert.match(h.node('pq-keypad-value').innerHTML,/typedDenomEmpty/);
  assert.equal(h.node('btn-pq-submit').disabled,true);
  keys.get('4')();
  assert.equal(race.userAnswer,'-3/4');
  assert.match(h.node('pq-keypad-value').innerHTML,/4分之3/);
  assert.equal(h.node('btn-pq-submit').disabled,false);
  keys.get('BACK')();
  assert.equal(h.node('btn-pq-submit').disabled,true);
  keys.get('CLEAR')();
  assert.equal(race.userAnswer,'');
});

test('mixed-answer multiplayer requests use the existing signed fraction wire format', async () => {
  const sent = [];
  const h = harness({ submit: (room, payload) => {
    sent.push(payload.answer);
    return Promise.resolve({ correct: true, scoreDelta: 100 });
  } });
  const active = makeRace('pvp1v1');
  active.userAnswer = '-18 1/3';
  h.setup(active);
  h.submitPartyAnswer();
  await flush();
  assert.deepEqual(sent, ['-55/3']);
});
