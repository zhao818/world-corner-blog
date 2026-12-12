(function (w) {
  'use strict';
  var C = w.MathCurriculum;
  var validId = /^[a-z0-9_-]{1,64}$/;
  var foundation = ['u1_ratios','u2_negatives','u3_equations','u4_geometry'];
  var legacyIds = foundation.concat('u5_algebra1');
  var skins = [
    { id:'jade', palette:'jade', icon:'🌿', name:'书山青玉', desc:'完成初中数学基础的 4 场单元试炼', unitIds:foundation },
    { id:'nova', palette:'nova', icon:'✨', name:'代数星辉', desc:'完成初中数学基础及代数 I 的全部 5 场单元试炼', unitIds:legacyIds }
  ];

  function liveUnits() {
    return C.UNITS.filter(function (u) {
      return u && (!u.status || u.status === 'live') && u.playable !== false &&
        Array.isArray(u.levels) && u.levels.some(function (l) { return l && l.playable !== false; });
    });
  }

  function cleared(st, u) {
    // Preserve existing unlocks even for older archives which only contain the badge.
    if (legacyIds.indexOf(u.id) !== -1 && st.badges.indexOf(u.badgeId) !== -1) return true;
    var playable = u.levels.filter(function (l) { return l && l.playable !== false; });
    var bosses = playable.filter(function (l) { return l.isBoss; });
    return (bosses.length ? bosses : playable).every(function (l) {
      var record = st.completed[l.id];
      return record && Number(record.stars) >= 1;
    });
  }

  var paths = [
    ['calculus','微积分星河','微积分大师','∫',[1,2,3,4,5,6,7,8,9]],
    ['matrix','矩阵空间','线性代数大师','▦',[10,11]],
    ['chance','概率星云','概率统计大师','🎲',[12,13]],
    ['discrete','离散星网','离散数学大师','🕸️',[14]]
  ];
  function pathRewards(units) {
    var ids = new Set(units.map(function(u){return u.id;}));
    return paths.map(function(p){
      return {id:'path_'+p[0],palette:p[0],name:p[1],title:p[2],icon:p[3],
        desc:'完成'+p[2].slice(0,-2)+'方向全部 '+p[4].length+' 场单元试炼',
        unitIds:p[4].map(function(n){return 'adv_u'+n;})};
    }).filter(function(p){return p.unitIds.every(function(id){return ids.has(id);});});
  }
  function achievements(st,units) {
    var levels=units.flatMap(function(u){return u.levels;});
    var perfect=levels.filter(function(l){return st.completed[l.id] && st.completed[l.id].perfect;});
    var byId=new Map(units.map(function(u){return [u.id,u];}));
    var rewards=pathRewards(units).map(function(p){
      return {id:'master_'+p.palette,name:p.title,icon:p.icon,desc:p.desc,
        unlocked:p.unitIds.every(function(id){return cleared(st,byId.get(id));})};
    });
    var advanced=levels.filter(function(l){return l.unitId && l.unitId.startsWith('adv_u');});
    function all(list){return list.length>0 && list.every(function(l){return st.completed[l.id] && st.completed[l.id].stars>=1;});}
    function add(id,icon,name,desc,unlocked){rewards.push({id:id,icon:icon,name:name,desc:desc,unlocked:unlocked});}
    add('perfect_ten','💯','满分达人','10 个不同关卡获得满分',perfect.length>=10);
    add('steady_week','🔥','七日学者','连续学习达到 7 天',Math.max(st.streak||0,st.bestStreak||0)>=7);
    add('clean_boss','🎯','零失误挑战者','5 个不同单元试炼满分通过',perfect.filter(function(l){return l.isBoss;}).length>=5);
    if(advanced.length) add('advanced_graduate','🎓','大学数学毕业生','完成进阶探索全部 '+advanced.length+' 关',all(advanced));
    add('all_round','👑','数学全能王','完成全部 '+levels.length+' 关，含进阶探索',all(levels));
    return rewards;
  }

  function rewardSkins(byUnit) {
    var ids = new Set(skins.map(function (s) { return s.id; }));
    // The index contains only courses admitted by the course validator.
    var themes = {
      gk:['数星萌芽','🌱','jade'], g1:['加减彩虹','🌈','aurora'], g2:['百数寻宝','🧭','tide'],
      g3:['乘法火花','✦','ember'], g4:['分数拼图','🧩','tide'], g5:['小数星河','✨','nova'],
      arith:['算术罗盘','🧭','aurora'],
      g6:['启明星图','✨','nova'], g7:['数轴远航','🧭','tide'], g8:['几何潮汐','🔺','tide'],
      prealg:['方程探灯','💡','jade'], algb:['变量齿轮','⚙️','ember'], alg1:['函数轨迹','📈','aurora'],
      alg2:['方程铸光','🔥','ember'], bgeo:['空间拼图','🧩','tide'], hgeo:['几何星环','💠','aurora'],
      trig:['角度极光','🌈','aurora']
    };
    var indexed = (C.COURSES || []).reduce(function (out, course) {
      if (!Object.prototype.hasOwnProperty.call(themes, course.id) || !Array.isArray(course.units) ||
          !course.units.length || course.units.some(function (id) { return !byUnit.has(id); })) return out;
      var theme = themes[course.id], id = 'journey_' + course.id;
      ids.add(id);
      out.push({ id:id, palette:theme[2], icon:theme[1], name:theme[0],
        desc:'完成「' + course.title + '」全部单元试炼', unitIds:course.units.slice() });
      return out;
    }, []);
    return skins.concat(indexed, pathRewards(Array.from(byUnit.values())), (C.STAGES || []).reduce(function (out, stage) {
      var r = stage && stage.rewardSkin;
      if (!r || stage.status !== 'live' || typeof r.id !== 'string' || !validId.test(r.id) ||
          ids.has(r.id) || typeof r.name !== 'string' || !r.name.trim() ||
          !Array.isArray(r.unitIds) || !r.unitIds.length ||
          r.unitIds.some(function (id) { return !byUnit.has(id); })) return out;
      ids.add(r.id);
      var palette = ['jade','nova','ember','tide','aurora'].indexOf(r.palette) >= 0 ? r.palette : 'nova';
      out.push({ id:r.id, palette:palette, icon:typeof r.icon === 'string' ? r.icon : '✦', name:r.name,
        desc:typeof r.desc === 'string' && r.desc.trim() ? r.desc : '完成「' + stage.title + '」的单元试炼',
        unitIds:r.unitIds.slice() });
      return out;
    }, []));
  }

  function catalog(st, slot) {
    var units = liveUnits();
    if (slot === 'badge') {
      var ids = new Set();
      var chapterRewards = units.reduce(function (out, u) {
        var badge = u.badgeId && C.getBadgeById(u.badgeId);
        if (!badge) {
          var id = typeof u.badgeId === 'string' && validId.test(u.badgeId) ? u.badgeId : 'course_' + u.id;
          var title = String(u.title || '新单元').replace(/^第\s*\d+\s*单元[：:]\s*/, '');
          badge = { id:id, icon:'🏅', name:title + '·通关者', desc:'完成「' + title + '」的单元试炼' };
        }
        if (validId.test(badge.id) && !ids.has(badge.id)) {
          ids.add(badge.id);
          out.push(Object.assign({}, badge, { unlocked:cleared(st,u) }));
        }
        return out;
      }, []);
      return (w.MathStudyMembership ? w.MathStudyMembership.catalog(st) : []).concat(chapterRewards,achievements(st,units));
    }
    if (slot !== 'skin') return [];
    var byUnit = new Map(units.map(function (u) { return [u.id,u]; }));
    return rewardSkins(byUnit).map(function (skin) {
      return Object.assign({},skin,{ unlocked:skin.unitIds.every(function (id) {
        return byUnit.has(id) && cleared(st,byUnit.get(id));
      }) });
    });
  }

  w.MathRewards = {
    catalog:catalog,
    active:function (st,slot) {
      var pick = st.outfit[slot];
      return catalog(st,slot).find(function (item) { return item.id === pick.id && item.unlocked; });
    }
  };
})(window);
