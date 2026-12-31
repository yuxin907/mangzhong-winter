/* 芒种之前 • 第二幕规则。所有水量的单位均为滴。 */
(function (root) {
  const forecasts = {
    silt: {title:'渠道淤积', water:7, capacity:1, detail:'水源充足，主渠却被泥沙堵住了。', tip:'水库里的水能先用，剩下的得走主渠。先看看渠里的泥有多深。'},
    drought: {title:'春旱', water:6, capacity:3, detail:'春雨来得少，能调来的新水也少了。', tip:'修好漏水的管网，或是把塘里的水留住，都能帮农户渡过春旱。'},
    normal: {title:'平水', water:7, capacity:3, detail:'岷江来水正常，渠道基本畅通。', tip:'趁着来水平稳，把漏水的地方修一修，春耕时就能多留些水。'}
  };
  const works = {
    dam: {title:'修复塘堰',place:'丘陵塘堰',issue:'堤岸缺口漏水',gain:'丘陵蓄水＋1滴',description:'将石块拖到编号相同的缺口，堵住漏水处',result:'缺口补好了，塘里的水留住了。',law:'丘陵灌区主要在夏、秋两季引水蓄水，能减轻来年春灌的供水压力。'},
    canal: {title:'疏通渠道',place:'主渠道',issue:'渠底泥沙淤积',gain:'输水上限＋2滴',description:'在淤泥上来回滑动，让渠水重新流通',result:'泥沙清走了，水又能流到下游了。',law:'请由专业人员维护水利设施。任何人都不能擅自操作水利工程设备。'},
    pipe: {title:'修复管网',place:'供水管网',issue:'管道连接错位',gain:'可用新水＋1滴',description:'点击管件旋转 90°，接通左上进水口和右上出水口',result:'管件接好了，水不再从接头漏出。',law:'公共供水企业和自建用水管网的单位都要维护管网，采取措施减少漏损。'}
  };
  const law='《四川省都江堰水利工程管理条例》';
  const chapters=[
    {title:'第一篇 · 分水有度',note:'分配水资源时，应当统筹考虑平原和丘陵地区的用水需求。丘陵灌区主要在夏季、秋季提前蓄水。',ref:law+'第三十一条第一款、第三款。'},
    {title:'第二篇 · 节水有方',note:'取水、输水、用水，每一步都要节水。把渠道疏通，把漏水的管道修好，有限的水才能送到更远的田里。',ref:'《节约用水条例》第三十条。\n'+law+'第二十五条、第三十一条。'},
    {title:'第三篇 · 用水有据',note:'企业应按批准的计划用水。确需超计划用水，要先申请、获批后才能用水。缴纳加价水费不能代替审批。',ref:law+'第三十二条第三款、第三十九条第一款。'},
    {title:'第四篇 · 调水有序',note:'春季按调度指令完成首次灌溉后解锁。'},
    {title:'第五篇 · 违法有责',note:'春季处理农户紧急求水事件后解锁。'}
  ];
  function start(reservoir=2,forecast='silt') {
    reservoir=Number(reservoir)===3?3:2;
    return {schema:2,plain:5-reservoir,reservoir,quota:4-reservoir,forecast:Object.hasOwn(forecasts,forecast)?forecast:'silt',repairs:[],chapter:1,stage:'map',order:'none',triedDirect:false,firstAction:null,placed:[],turns:[1,3,1,1,2,0,2,1,3],strokes:[]};
  }
  function calculate(s) {
    const f=forecasts[s.forecast], has=k=>Number(s.repairs.includes(k));
    const pond=has('dam'),water=f.water+has('pipe'),capacity=f.capacity+2*has('canal');
    const hillNeed=5-s.reservoir-pond, basicNeed=4+hillNeed;
    const feasible=water>=basicNeed && capacity>=hillNeed;
    return {pond,water,capacity,hillNeed,basicNeed,feasible,spare:feasible?water-basicNeed:0};
  }
  function spring(s) {
    return {version:1,autumn:{plain:s.plain,reservoir:s.reservoir},winter:{forecast:s.forecast,quota:s.quota,repairs:[...s.repairs]},spring:calculate(s),order:{status:s.order,firstAction:s.firstAction,triedDirect:s.triedDirect,corrected:s.triedDirect&&s.order!=='none'},codex:s.chapter};
  }
  root.WinterRules={forecasts,works,chapters,start,calculate,spring};
})(typeof window==='undefined'?globalThis:window);
