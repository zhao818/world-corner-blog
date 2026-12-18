/* 3 分钟快速摸底定级测（二分爬坡定位最适合的起始课程，不改写已有闯关记录） */
(function (global) {
  'use strict';

  var LADDER = [
    {
      courseId: 'g2',
      label: '二年级 · 整数加减',
      prompt: '计算：38 + 27 = ？',
      options: ['55', '65', '66', '75'],
      answer: '65',
      explain: '38 + 20 = 58，再加 7 得 65。'
    },
    {
      courseId: 'g4',
      label: '四年级 · 乘除与运算律',
      prompt: '计算：25 × 12 = ？',
      options: ['250', '275', '300', '325'],
      answer: '300',
      explain: '25 × 4 × 3 = 100 × 3 = 300。'
    },
    {
      courseId: 'g5',
      label: '五年级 · 分数加减',
      prompt: '计算：1/2 + 1/3 = ？',
      options: ['2/5', '5/6', '2/6', '3/5'],
      answer: '5/6',
      explain: '通分为 3/6 + 2/6 = 5/6。'
    },
    {
      courseId: 'core',
      label: '初中核心 · 比与百分数',
      prompt: '一件 200 元的外套打八折（80%）出售，现价多少元？',
      options: ['140 元', '160 元', '180 元', '20 元'],
      answer: '160 元',
      explain: '200 × 0.8 = 160（元）。'
    },
    {
      courseId: 'g7',
      label: '七年级 · 一元一次方程',
      prompt: '解方程：2x − 5 = 11，则 x = ？',
      options: ['3', '6', '8', '16'],
      answer: '8',
      explain: '移项得 2x = 16，两边除以 2 得 x = 8。'
    },
    {
      courseId: 'g8',
      label: '八年级 · 勾股定理与函数',
      prompt: '直角三角形两条直角边分别是 3 和 4，斜边长是多少？',
      options: ['5', '6', '7', '12'],
      answer: '5',
      explain: '由勾股定理 √(3² + 4²) = √25 = 5。'
    },
    {
      courseId: 'alg1',
      label: '代数 1 · 因式分解',
      prompt: '把 x² + 5x + 6 分解因式，结果是？',
      options: ['(x + 1)(x + 6)', '(x + 2)(x + 3)', '(x − 2)(x − 3)', '(x + 2)(x − 3)'],
      answer: '(x + 2)(x + 3)',
      explain: '2 + 3 = 5 且 2 × 3 = 6，所以分解为 (x + 2)(x + 3)。'
    },
    {
      courseId: 'alg2',
      label: '代数 2 · 指数与对数',
      prompt: '若 2 的 x 次方等于 32，那么 log₂32 等于多少？',
      options: ['4','5','8','16'], answer: '5',
      explain: '2⁵ = 32，按对数的定义，log₂32 = 5。'
    },
    {
      courseId: 'trig',
      label: '三角函数 · 特殊角与弧度',
      prompt: '在直角三角形中，sin 30° 等于多少？',
      options: ['1/2', '√2/2', '√3/2', '1'],
      answer: '1/2',
      explain: '30° 所对直角边是斜边的一半，因此 sin 30° = 1/2。'
    }
  ];

  // Keep the broad screen short. Independent fields have their own diagnostic
  // so that passing calculus does not imply mastery of algebra or probability.
  var PROBES = ['adv_u2_l2','adv_u3_l2','adv_u5_l4','adv_u8_l1'];
  var MAX = 8;

  function numericOptions(answer,skillId) {
    var E = global.MathEngine, value = E.parseNumeric(answer);
    var parts = String(answer).split('/');
    var scale = parts[1] ? Number(parts[1]) : Math.pow(10, (parts[0].split('.')[1] || '').length);
    var numerator = Math.round(value * scale);
    var choices = [String(answer)];
    // Keep the correct number away from a predictable position in sorted order.
    var probability=['adv_without','adv_conditional','adv_bayes'].includes(skillId);
    function add(n,d) {
      if (choices.length>=4 || !Number.isSafeInteger(n) || !Number.isSafeInteger(d)) return;
      if (probability && (n<=0 || n>=d)) return;
      if (choices.some(function(v){return E.parseNumeric(v)===n/d;})) return;
      var a=Math.abs(n), b=d;
      while(b){var rest=a%b;a=b;b=rest;}
      choices.push(parts[1] && d!==a ? (n/a)+'/'+(d/a) : String(n/d));
    }
    if (probability) {
      add(scale-numerator,scale);
      add(numerator,scale+1);
      add(numerator+1,scale+1);
      add(numerator,scale*2);
      add(numerator,scale*3);
    } else {
      // Include typical factor-of-two and sign errors as well as nearby values.
      if (value && (parts[1] || numerator%2===0)) add(numerator,scale*2);
      if (value) add(numerator*2,scale);
      if (value<0) add(-numerator,scale);
      E.util.shuffle([-2,-1,1,2,3]).forEach(function(delta){add(numerator+delta,scale);});
    }
    return choices;
  }

  function probe(level) {
    var E = global.MathEngine;
    var q = E.generateSkillQuestion(level.skills[0]);
    var unit = global.MathCurriculum.getUnitByLevelId(level.id);
    return {
      courseId:'advanced', levelId:level.id, label:unit.title+' · '+level.title,
      prompt:q.promptHtml, visual:q.visualHtml || '', explain:q.explanationHtml,
      answer:String(q.answer),
      options:q.type === 'choice' ? q.options.map(function(o){return String(o.value);}) : numericOptions(q.answer,q.skillId)
    };
  }

  function assessment(unit) {
    var C = global.MathCurriculum;
    var low=0, high=LADDER.length-1, mid, stage=0;
    var history=[], current=null, unitIndex=0;
    var advanced=global.MathContent && global.MathContent.get('advanced');
    var skills=unit && unit.levels.filter(function(l){return !l.isBoss;});
    var firstMiss=null, followUp=null, recommendation=null;
    function next() {
      if (recommendation || history.length >= MAX) return null;
      if (unit) {
        if (unitIndex >= skills.length) return null;
        return probe(skills[unitIndex++]);
      }
      if (low <= high) {
        mid=Math.floor((low+high)/2);
        return LADDER[mid];
      }
      if (low < LADDER.length || !advanced) return null;
      if (followUp) return probe(followUp);
      if (stage === PROBES.length) return null;
      return probe(C.getLevelById(PROBES[stage++]));
    }
    function submit(value) {
      var item=current;
      if (!item) return;
      var ok=value===item.answer;
      history.push({item:item,ok:ok,skipped:value===null});
      if (unit) {
        if (!ok && !firstMiss) firstMiss=item.levelId;
      } else if (item.courseId!=='advanced') {
        if (ok) low=mid+1;
        else high=mid-1;
      } else if (followUp) {
        recommendation=ok ? firstMiss : item.levelId;
      } else if (!ok) {
        firstMiss=item.levelId;
        var group=C.getUnitByLevelId(firstMiss);
        // Confirm a gap against an easier prerequisite before recommending it.
        followUp=group.levels[0];
        if (followUp.id===firstMiss) followUp=C.getLevelById('adv_u3_l4');
      }
      current=next();
    }
    function result() {
      var levelId=recommendation || firstMiss;
      if (unit && !levelId) levelId=unit.levels[unit.levels.length-1].id;
      if (!unit && !levelId && low===LADDER.length && advanced) levelId='adv_u8_l2';
      return {courseId:levelId?'advanced':LADDER[Math.min(low,LADDER.length-1)].courseId,
        levelId:levelId,history:history,limit:unit?skills.length:MAX};
    }
    current=next();
    return {get current(){return current;},submit:submit,result:result};
  }

  function open(opts, retried) {
    // advanced.js 不随首屏加载：定级测需要进阶单元时先按需加载一次，失败则按无进阶课程继续。
    var MC = global.MathContent;
    if (!retried && MC && typeof MC.load === 'function' && !MC.isLoaded('advanced')) {
      MC.load('advanced', function () { open(opts, true); });
      return;
    }
    opts=opts || {};
    var backdrop=document.getElementById('modal-backdrop');
    var title=document.getElementById('modal-title');
    var body=document.getElementById('modal-body');
    if (!backdrop || !title || !body) return;
    var E=global.MathEngine, C=global.MathCurriculum;
    if (!opts._advancedSettled && C && typeof C.getCourse==='function' && C.getCourse('advanced') &&
        typeof C.isCourseReady==='function' && !C.isCourseReady('advanced')) {
      var next=Object.assign({},opts,{_advancedSettled:true});
      title.textContent='🧭 3 分钟定级测';
      body.innerHTML='<div class="placement-card"><div class="placement-tag">自适应摸底 · 最多 8 题</div><p class="placement-prompt">正在准备定级题目…</p></div>';
      backdrop.hidden=false;
      var settled=false;
      C.ensureCourse('advanced',function(err){
        if(settled) return;
        settled=true;
        if(!err && C.isCourseReady('advanced') && typeof C.isLevelsReady==='function' &&
            !C.isLevelsReady('advanced') && typeof C.ensureLevels==='function'){
          C.ensureLevels('advanced',function(){ open(next); });
        }else open(next);
      });
      return;
    }
    var course=global.MathContent && global.MathContent.get('advanced');
    var test;
    function show(heading,html) {
      title.textContent=heading;
      body.innerHTML=html;
      body.scrollTop=0;
      body.querySelectorAll('.placement-prompt,.placement-opt,.placement-explain').forEach(function(el){
        E.typesetFractions(el);
      });
    }
    function begin(unit) {
      test=assessment(unit);
      render();
    }
    function menu() {
      if (!course) { begin(); return; }
      show('🧭 3 分钟定级测',
        '<div class="placement-card"><div class="placement-tag">自适应摸底 · 最多 8 题</div>'+
        '<p class="placement-prompt">想知道从哪里开始？</p>'+
        '<div>从方程起步，按作答调整难度。基础扎实就继续测极限、导数和积分。</div>'+
        '<button type="button" id="placement-auto" class="btn-3d btn-green full-btn">开始综合测</button>'+
        '<label class="placement-focus">只测大学数学中的一个单元<select id="placement-unit">'+
        course.units.map(function(u,i){return '<option value="'+u.id+'">'+(i+1)+' · '+u.title+'</option>';}).join('')+
        '</select></label><button type="button" id="placement-specific" class="btn-3d btn-blue full-btn">开始单元测</button>'+
        '<div class="placement-rec-sub">每个单元 2～4 题。定级不扣爱心，也不会改写通关记录。</div></div>');
      body.querySelector('#placement-auto').onclick=function(){begin();};
      body.querySelector('#placement-specific').onclick=function(){
        begin(course.units[body.querySelector('#placement-unit').selectedIndex]);
      };
    }
    function render() {
      var item=test.current;
      if (!item) { finish(); return; }
      var state=test.result();
      var choices=E.util.shuffle(item.options);
      show('🧭 第 '+(state.history.length+1)+' 题 · '+(state.limit===MAX?'最多 ':'共 ')+state.limit+' 题',
        '<div class="placement-card"><div class="placement-tag">'+item.label+'</div>'+
        '<div class="placement-prompt">'+item.prompt+'</div>'+(item.visual?'<div class="placement-visual">'+item.visual+'</div>':'')+
        '<div class="placement-options">'+choices.map(function(v){
          return '<button type="button" class="placement-opt">'+E.util.escapeHtml(v)+'</button>';
        }).join('')+'</div>'+
        '<button type="button" class="btn-outline full-btn placement-skip" id="btn-placement-skip">没学过 / 跳过</button></div>');
      function answer(value) {
        if (item!==test.current) return;
        test.submit(value);
        render();
      }
      body.querySelectorAll('.placement-opt').forEach(function(btn,i){
        btn.setAttribute('data-opt',choices[i]);
        btn.onclick=function(){answer(choices[i]);};
      });
      body.querySelector('#btn-placement-skip').onclick=function(){answer(null);};
    }
    function finish() {
      var rec=test.result(), level=rec.levelId && C.getLevelById(rec.levelId);
      var unit=level && C.getUnitByLevelId(level.id);
      var name=level ? unit.title+' · '+level.title : C.getCourse(rec.courseId).title;
      var misses=rec.history.filter(function(row){return !row.ok && !row.skipped;});
      var skips=rec.history.filter(function(row){return row.skipped;});
      var summary=misses.length?'建议复习：'+misses.map(function(r){return r.item.label;}).join('、')+'。':'';
      if (skips.length) summary+='跳过 '+skips.length+' 题，暂不判断这些知识点是否掌握。';
      if (level && misses.length===1 && !skips.length && misses[0].item.levelId===rec.levelId) {
        summary='建议重点练习「'+level.title+'」。'+level.lesson.tip;
      }
      if (skips.length===rec.history.length) summary='本次全部跳过，暂时无法定级。可以先试以下起点，或换个方向再测。';
      if (!summary) summary=level && level.isBoss?'本单元抽测全对，可以挑战综合关。':'本次抽测全对，可以继续尝试下一关。';
      show('🧭 定级建议',
        '<div class="placement-result"><p class="placement-rec-kicker">'+(level?'推荐起步关卡':'推荐起步课程')+'</p>'+
        '<h4 class="placement-rec-title">'+name+'</h4><p class="placement-rec-sub">'+summary+'</p>'+
        '<button type="button" class="btn-3d btn-green full-btn" id="btn-placement-go">'+(level?'进入推荐关卡':'切换至推荐课程')+' →</button>'+
        '<div class="placement-log">'+rec.history.map(function(row){
          return '<details class="placement-log-row"><summary>'+(row.skipped?'跳过':row.ok?'答对':'待复习')+' · '+row.item.label+
            '</summary><div class="placement-explain">'+row.item.prompt+'<br>'+row.item.explain+'</div></details>';
        }).join('')+'</div><button type="button" class="btn-3d btn-outline full-btn" id="placement-repeat">换个方向再测</button>'+
        (opts.onExploreAdvanced?'<button type="button" class="btn-3d btn-outline full-btn" id="btn-placement-advanced">浏览进阶探索</button>':'')+'</div>');
      body.querySelector('#btn-placement-go').onclick=function(){
        backdrop.hidden=true;
        if(level && opts.onJumpLevel) opts.onJumpLevel(level.id);
        else if(opts.onJumpCourse) opts.onJumpCourse(rec.courseId);
      };
      body.querySelector('#placement-repeat').onclick=menu;
      var explore=body.querySelector('#btn-placement-advanced');
      if(explore) explore.onclick=function(){backdrop.hidden=true;opts.onExploreAdvanced();};
    }
    backdrop.hidden=false;
    menu();
  }
  global.MathPlacement={open:open,assessment:assessment};
})(window);
