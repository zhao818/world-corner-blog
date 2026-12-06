/* Study points and personalized study. Never mixes with XP or competitive scores. */
(function (w) {
  'use strict';
  var target = 100, id = /^[a-z0-9_-]{1,80}$/, hash = /^[a-z0-9]{1,9}$/;
  var titles = [
    {id:'study_comeback',icon:'🌱',name:'逆转高手',desc:'隔天独立做对 3 个曾做错的知识点'},
    {id:'study_transfer',icon:'💡',name:'举一反三',desc:'在 3 个知识点上各独立做对 3 道不同的题'},
    {id:'study_phoenix',icon:'🏆',name:'人中龙凤',desc:'独立全对完成一次跨章节挑战'},
    {id:'study_crane',icon:'🪶',name:'鹤立鸡群',desc:'独立全对完成至少 4 个不同章节的挑战'}
  ];
  function stamp(v) { return Number.isSafeInteger(v) && v > 0 ? v : 0; }
  function day(v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ''; }
  function valid(v) { return typeof v === 'string' && id.test(v) && v !== '__proto__' && v !== 'constructor' && v !== 'prototype'; }
  function keys(value) { return value && typeof value === 'object' && !Array.isArray(value) ? Object.keys(value).filter(valid) : []; }
  function normalize(raw) {
    raw = raw || {};
    var records = Object.create(null);
    keys(raw.skills).forEach(function (key) {
      var v = raw.skills[key] || {};
      var answers = Array.isArray(v.answers) ? v.answers.filter(function (x) { return typeof x === 'string' && hash.test(x); }) : [];
      var solved = Array.from(new Set(answers)).sort().slice(0,3);
      records[key] = { answers:solved, wrong:day(v.wrong), reviewed:v.reviewed === true, last:day(v.last) };
    });
    var p = raw.plan || {};
    var plan = valid(p.unit) && (!p.level || valid(p.level)) && [5,10,15].indexOf(p.minutes) >= 0 && stamp(p.at)
      ? { unit:p.unit, level:p.level || '', minutes:p.minutes, view:p.view === 'focus' ? 'focus' : 'quest', at:p.at, since:day(p.since) } : null;
    var done = Object.create(null);
    keys(raw.done).forEach(function (key) { var v = day(raw.done[key]); if (v) done[key] = v; });
    var challenges = [0,3,4].indexOf(raw.challenge) >= 0 ? raw.challenge : 0;
    return { skills:records, plan:plan, done:done, challenge:challenges, unlocked:raw.unlocked === true };
  }
  function summary(data) {
    var points = 0, reviewed = 0, mastery = 0, transfer = 0;
    Object.keys(data.skills).forEach(function (key) {
      var v = data.skills[key];
      if (v.answers.length >= 2) { points += 10; mastery++; }
      if (v.answers.length >= 3) transfer++;
      if (v.reviewed) { points += 5; reviewed++; }
    });
    return {points:points, unlocked:data.unlocked || points >= target, reviewed:reviewed, mastered:mastery, transfer:transfer};
  }
  function catalog(st) {
    var data = st.studyMembership || normalize(), m = summary(data);
    return titles.map(function (t, i) { return Object.assign({},t,{unlocked:[m.reviewed >= 3, m.transfer >= 3, data.challenge >= 3, data.challenge >= 4][i]}); });
  }
  function fingerprint(q) {
    // Store a small fingerprint, not the question, answer, or typed input.
    var s = [q.type,q.promptHtml,q.visualHtml,JSON.stringify(q.answer == null ? q.targetCells : q.answer)].join('|');
    var n = 2166136261;
    for (var i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619);
    return (n >>> 0).toString(36);
  }
  function record(data, event, today, priorWrong) {
    if (!event || !valid(event.skill) || !day(today)) return;
    var v = data.skills[event.skill] || {answers:[], wrong:'', reviewed:false, last:''};
    if (!event.correct) {
      if (today > v.wrong) v.wrong = today;
    } else if (event.independent && typeof event.fingerprint === 'string' && hash.test(event.fingerprint)) {
      var lastWrong = v.wrong > day(priorWrong) ? v.wrong : day(priorWrong);
      if (lastWrong && today > lastWrong) v.reviewed = true;
      if (v.answers.length < 3 && v.answers.indexOf(event.fingerprint) < 0) v.answers.push(event.fingerprint);
      if (today > v.last) v.last = today;
    } else return;
    data.skills[event.skill] = v;
  }
  function merge(a, b) {
    var x = normalize(a), y = normalize(b);
    Object.keys(y.skills).forEach(function (key) {
      var r = y.skills[key], l = x.skills[key];
      x.skills[key] = l ? {
        answers:Array.from(new Set(l.answers.concat(r.answers))).sort().slice(0,3),
        wrong:l.wrong > r.wrong ? l.wrong : r.wrong, reviewed:l.reviewed || r.reviewed, last:l.last > r.last ? l.last : r.last
      } : r;
    });
    Object.keys(y.done).forEach(function (key) { if (!x.done[key] || y.done[key] > x.done[key]) x.done[key] = y.done[key]; });
    if (y.plan && (!x.plan || y.plan.at > x.plan.at ||
      (y.plan.at === x.plan.at && JSON.stringify(y.plan) > JSON.stringify(x.plan)))) x.plan = y.plan;
    x.challenge = Math.max(x.challenge,y.challenge);
    x.unlocked = x.unlocked || y.unlocked || summary(x).unlocked;
    return x;
  }
  function routeDay(start, today) {
    var delta = (Date.parse(today + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / 86400000;
    return Math.min(7, 1 + Math.max(0,Math.floor(delta) || 0));
  }
  function practiceSteps(data, unit, level, today, dayNumber) {
    var levels = level ? [level] : unit.levels.filter(function (l) { return !l.isBoss; });
    if (!levels.length) levels = unit.levels;
    var seen = new Set(), items = [];
    levels.forEach(function (l) {
      l.skills.forEach(function (skill) {
        if (seen.has(skill)) return;
        seen.add(skill);
        var v = data.skills[skill] || {answers:[],wrong:'',last:''};
        var weak = v.wrong && v.wrong >= v.last;
        var review = v.answers.length >= 2 && v.last && v.last < today;
        var priority = weak ? 0 : dayNumber === 7 && review ? 1 :
          (!v.answers.length ? 1 : (v.answers.length < 2 ? 2 : (review ? 3 : 4)));
        items.push({skill:skill, level:l, priority:priority});
      });
    });
    items.sort(function (a,b) { return a.priority-b.priority; });
    return items;
  }
  w.MathStudyMembership = { target:target, normalize:normalize, summary:summary, catalog:catalog,
    merge:merge, record:record, fingerprint:fingerprint, practiceSteps:practiceSteps, routeDay:routeDay };
})(window);
