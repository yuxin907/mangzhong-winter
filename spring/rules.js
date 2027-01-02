
/* 春灌账本。只接受秋冬决策，派生值全部重算。 */
(function(root){
  'use strict';
  const W=root.WinterRules;
  function input(d){
    if(d?.version!==1||![2,3].includes(d.autumn?.reservoir)||d.autumn.plain+d.autumn.reservoir!==5||
      !Object.hasOwn(W.forecasts,d.winter?.forecast)||!Array.isArray(d.winter.repairs)||
      d.winter.repairs.length!==4-d.autumn.reservoir||new Set(d.winter.repairs).size!==d.winter.repairs.length||
      !d.winter.repairs.every(k=>typeof k==='string'&&Object.hasOwn(W.works,k))||
      !['pending','declined'].includes(d.order?.status))throw Error('需要完整的第二幕结算记录');
    const s=W.start(d.autumn.reservoir,d.winter.forecast);
    s.repairs=d.winter.repairs.slice();s.order=d.order.status;s.chapter=3;
    s.triedDirect=d.order.triedDirect===true||d.order.firstAction==='direct';
    s.firstAction=s.triedDirect?'direct':s.order==='pending'?'apply':'decline';
    return W.spring(s);
  }
  function demo(reservoir=2,forecast='silt',repairs=['canal','pipe'],order='pending'){
    return input({version:1,autumn:{plain:5-reservoir,reservoir},winter:{forecast,repairs},order:{status:order}});
  }
  const solved=[6,10,10,13,6,12,3,9,3]; // 1 北 2 东 4 南 8 西
  const rotate=(n,k=1)=>k>0?rotate(((n<<1)&15)|(n>>3),k-1):n;
  const board=()=>solved.map((v,i)=>rotate(v,[1,1,0,2,3,2,1,0,3][i]));
  function trace(b){
    const lit=new Set(),que=b[3]&8?[3]:[];
    while(que.length){
      const i=que.shift();if(lit.has(i))continue;lit.add(i);
      for(const [d,j,o] of [[1,i-3,4],[2,i+1,8],[4,i+3,1],[8,i-1,2]]){
        if((d===2&&i%3===2)||(d===8&&i%3===0))continue;
        if((b[i]&d)&&(b[j]&o))que.push(j);
      }
    }
    const north=lit.has(2)&&!!(b[2]&2),south=lit.has(8)&&!!(b[8]&2);
    return {lit,north,south,ready:north&&south};
  }
  // 三块平原田的土壤含水量为游戏内观测值，首灌优先级随预报变化。
  function moisture(s){
    return {silt:[23,12,18],normal:[16,24,11],drought:[9,18,14]}[s.d.winter.forecast];
  }
  function migrate(s){
    const ids=Array.isArray(s.fields)?s.fields:[];
    if(new Set(ids).size!==s.plain||ids.length!==s.plain||!ids.every(i=>[0,1,2].includes(i)))s.fields=[0,1,2].slice(0,s.plain);
    else s.fields=ids;
    s.reserve=+(s.reserve===1);
    s.undo=Array.isArray(s.undo)?s.undo.filter(i=>Number.isInteger(i)&&i>=0&&i<9).slice(-60):[];
    if(s.plain>0||s.stage==='plain')s.opened=true;
    s.v2=true;
    return s;
  }
  function plantField(s,i){
    if(![0,1,2].includes(i)||!s.opened||s.fields.includes(i)||!fill(s,'plain'))return false;
    s.fields.push(i);return true;
  }
  function byDrought(s){
    const m=moisture(s);return [0,1,2].sort((x,y)=>m[x]-m[y]);
  }
  function fresh(data){
    return {fields:[],reserve:0,undo:[],v2:true,d:input(data),stage:'map',signed:false,plain:0,local:0,sent:0,request:'',tried:false,first:'',board:board(),solved:false,basic:0,extra:0,moves:0,hints:0};
  }
  function ledger(s){
    const {d}=s,c=d.spring,stock=d.autumn.reservoir+c.pond;
    const lost=+(s.request==='insist'),newLeft=c.water-s.plain-s.sent-s.basic-s.extra-lost;
    const hill=s.local+s.sent,count=s.plain+hill;
    const cap=c.capacity-s.sent,send=Math.max(0,Math.min(5-hill,cap,newLeft));
    const approved=d.order.status==='pending'&&c.feasible&&c.spare>0;
    const extra=approved&&count===8&&s.basic&&newLeft>0&&!lost&&!s.extra;
    const outcome=(count!==8||!s.basic||lost)?2:s.extra?0:1;
    const remaining=stock-s.local;
    const pondLeft=Math.min(c.pond,Math.max(0,remaining));
    const releasable=remaining-(s.reserve||0);
    return {remaining,pondLeft,releasable,stock,cap,newLeft,hill,count,send,approved,extra,outcome,lost,chapter:s.first?5:s.plain===3?4:3};
  }
  function fill(s,op){
    const a=ledger(s);
    if(op==='plain'&&s.signed&&s.plain<3&&a.newLeft>0)s.plain++;
    else if(op==='advance'&&s.request==='priority'&&!s.sent&&a.newLeft>0&&a.cap>0){s.sent++;s.request='accepted'}
    else if(op==='stock'&&a.releasable>0&&a.hill<5)s.local++;
    else if(op==='canal'&&s.solved&&a.send>0&&a.releasable===0)s.sent++;
    else if(op==='basic'&&!s.basic&&a.newLeft>0)s.basic=1;
    else if(op==='extra'&&a.extra)s.extra=1;
    else return false;
    return true;
  }
  // 先保障八块田与工厂基本线。不能满足时，保留一滴的方案仅供比较。
  function plan(s,hold=0){
    const l=ledger(s),release=l.remaining-hold,need=5-l.hill-release;
    const left=l.newLeft-need-1;
    const blocked=need>l.cap?'主渠还差 '+(need-l.cap)+' 滴运力':left<0?'基本生产将缺水':'';
    return {release,need,left,blocked,extra:!blocked&&l.approved&&left>0&&!l.lost};
  }
  function rewind(s){
    const v=fresh(s.d);
    Object.assign(v,{stage:'request',opened:true,signed:true,plain:3,fields:s.fields.slice(),legacyFields:s.legacyFields,replayed:true});
    return v;
  }
  function medals(s){
    const seq=byDrought(s);
    return [{title:'察墒',note:'三块田按从干到湿的顺序灌溉',won:!s.legacyFields&&s.plain===3&&seq.every((x,i)=>s.fields[i]===x)},
      {title:'当先',note:'首次就将农户请求交给调度室',won:s.first==='apply'},
      {title:'巧匠',note:'不用提示接通双渠，或靠蓄水免去拼闸',won:!s.hints&&(s.solved||ledger(s).hill===5)}];
  }
  const endings=['天府丰年','芒种如约','一季之憾'];
  root.Spring={plan,rewind,medals,moisture,byDrought,migrate,plantField,input,demo,fresh,ledger,fill,trace,rotate,board,solved,endings};
})(typeof window==='undefined'?globalThis:window)

