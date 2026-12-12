/* 原创选修课：从斜率到导数。所有题目沿用普通闯关与错题特训。 */
(function (global) {
  'use strict';
  function lesson(intro, formulaHtml, exampleSteps, tip, visualHtml) {
    return { intro: intro, formulaHtml: formulaHtml, exampleTitle: '用一组数试试', exampleSteps: exampleSteps, tip: tip, visualHtml: visualHtml };
  }
  function value(h, n) { return h.fmt(String(n)); }
  var skills = {
    adv_avg_speed: { title: '由两个时刻求平均速度', make: function (h) {
      var t = h.int('t', 1, 8), dt = h.int('dt', 2, 9), dist = h.int('s', 12, 50), speed = h.int('v', 2, 12);
      return h.keypad('adv_avg_speed', '路程图上，' + t + ' 秒时累计 ' + dist + ' 米，' + (t+dt) + ' 秒时累计 ' + (dist+speed*dt) + ' 米。这段时间的平均速度是多少米/秒？', speed, {
        visualHtml: '<svg viewBox="0 0 290 124" width="290" role="img" aria-label="路程与时间图：两个标记点的数值见题干"><g fill="none" stroke="currentColor"><path d="M30 13V100H265" opacity=".6"/><path d="M80 78L213 31" stroke-width="2"/></g><g fill="currentColor"><circle cx="80" cy="78" r="4"/><circle cx="213" cy="31" r="4"/><text x="64" y="72">'+dist+' 米</text><text x="207" y="24">'+(dist+speed*dt)+' 米</text><text x="68" y="117">'+t+' 秒</text><text x="198" y="117">'+(t+dt)+' 秒</text></g></svg>',
        hint: '先求这段时间内多走的路，再除以经过的时间。',
        explanationHtml: '多走了 ' + speed*dt + ' 米，经过 ' + dt + ' 秒，所以平均速度是 ' + speed + ' 米/秒。'
      });
    }},
    adv_secant: { title: '由抛物线上的两点求割线斜率', make: function (h) {
      var a = h.int('a', -4, 4), d = h.pick([-3,-2,-1,1,2,3]), b = a+d;
      return h.keypad('adv_secant', '曲线 <var>y</var>＝<var>x</var><sup>2</sup> 上，两点的横坐标分别是 ' + value(h,a) + ' 和 ' + value(h,b) + '。过两点的直线斜率是多少？', a+b, {
        hint: '用第二点的纵坐标减第一点的纵坐标，再除以同样顺序的横坐标差。',
        explanationHtml: '纵坐标之差为 ' + value(h,b*b-a*a) + '，横坐标之差为 ' + value(h,d) + '，相除得到 ' + value(h,a+b) + '。'
      });
    }},
    adv_tangent_sign: { title: '从曲线走势判断切线斜率', make: function (h) {
      var k = h.int('k',-6,6), shift = h.int('y',-5,5), side = h.pick([-1,0,1]), offset = side === 0 ? 0 : side * h.int('d',1,5);
      var pos = k+offset, sign = side===0 ? '零' : (side<0 ? '负' : '正');
      var gx = 140+15*offset, gy = 84-2*offset*offset;
      var graph = '<svg viewBox="0 0 280 116" width="280" role="img" aria-label="抛物线，标记处对应题目所问的横坐标"><path d="M50 12Q140 156 230 12" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="'+gx+'" cy="'+gy+'" r="5" fill="#1781e8"/><text x="'+(gx+10)+'" y="'+(gy+11)+'" fill="currentColor">'+value(h,pos).replace(/<[^>]*>/g,'')+'</text></svg>';
      var linear = k === 0 ? '<var>x</var>' : '(<var>x</var> ' + (k>0?'−':'＋') + ' ' + Math.abs(k) + ')';
      return h.choice('adv_tangent_sign', '抛物线 <var>y</var>＝' + linear + '<sup>2</sup>' + (shift===0?'':(shift>0?' ＋ ':' − ')+Math.abs(shift)) + '。当 <var>x</var>＝' + value(h,pos) + ' 时，切线斜率是什么符号？', sign, ['正','负','零'], {
        optionLimit: 3, visualHtml: graph,
        hint: '先找到最低点，再想象沿图像从左向右走。',
        explanationHtml: '最低点在 <var>x</var>＝' + value(h,k) + '。' + (side===0?'此处切线水平。':side<0?'在最低点左侧，曲线向右下降。':'在最低点右侧，曲线向右上升。') + '所以斜率是' + sign + '。'
      });
    }}
  };
  global.MathContent.register('advanced', {
    id:'advanced', title:'进阶探索', optional:true, order:90, realm:{ascend:'函数远峰',galaxy:'变化星河'},
    skills:skills,
    units:[{id:'adv_u1',title:'从斜率到导数',subtitle:'从一段路的平均速度，走到曲线在一点的变化快慢。',icon:'🔭',badgeName:'变化观察员',realm:{ascend:'曲线观台',galaxy:'切线星桥'},
      landmarks:[{ico:'📈',text:'两点台'},{ico:'🧭',text:'切线桥'}],
      guidebook:[
        {title:'平均速度',body:'算某段时间里多走的路，不要把起点之前的路程算进去。'},
        {title:'割线',body:'穿过曲线上两个不同点的直线，斜率就是这两个点之间的平均变化率。'},
        {title:'切线',body:'把一个点固定，让另一个点沿曲线靠近。当两侧的割线斜率都趋向同一个有限数时，这个数就是该点的导数。'},
        {title:'斜率符号',body:'斜率为正时切线右上倾斜，为负时右下倾斜，为零时水平。水平切线并不总意味着最低点。'}
      ],
      levels:[
        {id:'adv_u1_l1',title:'一段路跑得多快',icon:'🏃',skills:['adv_avg_speed'],questionCount:3,
          lesson:lesson('路程图告诉我们每个时刻一共走了多远。要比较一小段时间的运动快慢，只看这一段里路程增加了多少。','平均速度＝这段增加的路程 ÷ 经过的时间',['2 秒时累计走了 5 米，6 秒时累计走了 15 米。','增加 10 米，经过 4 秒。','平均速度是 2.5 米/秒。'],'不要直接把最后的累计路程除以最后的时刻。')},
        {id:'adv_u1_l2',title:'把两个点拉近',icon:'📐',skills:['adv_secant'],questionCount:3,
          lesson:lesson('连接曲线上两个不同的点，得到的是割线。两点间的斜率会随位置改变；试着从固定点的左右两边靠近。','割线斜率＝纵坐标差 ÷ 横坐标差',['在曲线 <var>y</var>＝<var>x</var><sup>2</sup> 上固定 A(1, 1)。','B 在 (2, 4) 时，割线斜率是 (4 − 1) ÷ (2 − 1)＝3。','若 B 在 (0, 0)，斜率是 (0 − 1) ÷ (0 − 1)＝1。两边逐渐靠近 A 时，斜率都接近 2。'],'两点重合时不能拿 0 除以 0；我们观察的是靠近时的趋势。','<div data-advanced-graph></div>')},
        {id:'adv_u1_boss',title:'这一刻有多快',icon:'🔎',skills:['adv_tangent_sign','adv_secant','adv_avg_speed'],questionCount:4,isBoss:true,
          lesson:lesson('上一关观察到，割线从两侧靠近时斜率都接近同一个数。这个数就是该点切线的斜率，也叫导数。','当两侧趋向同一个有限值：导数＝割线斜率趋近的值',['想象从左往右看开口向上的抛物线。','最低点左边向右下降，切线斜率为负。','最低点处切线水平，斜率为零；右边向右上升，切线斜率为正。'],'切线斜率只描述某一点附近，不等于一整段的平均变化率。')}
      ]}]
  });
})(window);
