(() => {
'use strict';
const $=id=>document.getElementById(id), q=(sel,ctx=document)=>ctx.querySelector(sel);
const scene=$('scene'),stage=$('stage'),overlay=$('overlay'),R=window.WinterRules,{works,forecasts,chapters}=R;
const KEY='mangzhong.winter.v2',RESULT='mangzhong.spring.input.v1';
const params=new URLSearchParams(location.search);
let storage=true;
function get(key){try{return localStorage.getItem(key)}catch{storage=false;return null}}
function set(key,value){try{localStorage.setItem(key,value)}catch{storage=false}}
function remove(key){try{localStorage.removeItem(key)}catch{storage=false}}
function initial(){
  let s=null;
  try{s=JSON.parse(get(KEY))}catch{}
  if(params.get('fresh')==='1'){try{history.replaceState(null,'',location.pathname)}catch{}}
  const r=Number(params.get('reservoir')),weather=params.get('weather'),valid=r===2||r===3;
  if (s?.schema===2&&Array.isArray(s.repairs)&&Object.hasOwn(forecasts,s.forecast)&&(!valid||s.reservoir===r)&&(!Object.hasOwn(forecasts,weather)||s.forecast===weather)&&params.get('fresh')!=='1')return s;
  remove(RESULT);
  return R.start(valid?r:2,weather);
}
let state=initial(),audioOn=get('mz.sound')!=='off',fx,noticeTimer,scale=1,portrait=false,locks=false,focusBefore,modalClose,menuScenario;
let token=0,drag=null,job=null;
const fcast=()=>forecasts[state.forecast],left=()=>state.quota-state.repairs.length;
const save=()=>set(KEY,JSON.stringify(state));
const randWeather=()=>Object.keys(forecasts)[Math.floor(Math.random()*3)];
function fit(){
  const w=innerWidth,h=innerHeight;portrait=h>w*1.12;
  const width=portrait?720:1280,height=portrait?Math.max(1090,Math.min(1560,Math.floor(720*h/w))):720;
  scale=Math.min(w/width,h/height);
  Object.assign(stage.style,{width:width+'px',height:height+'px',left:(w-width*scale)/2+'px',top:(h-height*scale)/2+'px',transform:`scale(${scale})`});
  stage.classList.toggle('vertical',portrait);
}
addEventListener('resize',fit);fit();
function later(ms,fn){const t=token;setTimeout(()=>{if(t===token)fn()},ms)}
function tone(kind='tap'){
  if(!audioOn)return;
  try{
    fx=fx||new (window.AudioContext||window.webkitAudioContext)();
    if(fx.state==='suspended')fx.resume();
    const pitch={tap:[470,280,.065,.056],pipe:[510,105,.12,.08],done:[635,1230,.36,.075],stone:[136,49,.25,.18],drop:[340,870,.18,.08],stamp:[156,43,.21,.15],bad:[191,118,.18,.1]}[kind];
    const [a,b,d,v]=pitch,o=fx.createOscillator(),g=fx.createGain(),t=fx.currentTime;
    o.type=['pipe','stone','stamp'].includes(kind)?'triangle':'sine';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g).connect(fx.destination);o.start(t);o.stop(t+d+.02);
  }catch{}
}
function toast(txt,ms=2400){
  clearTimeout(noticeTimer);$('toast').textContent=txt;$('toast').classList.toggle('visible',!!txt);
  noticeTimer=setTimeout(()=>$('toast').classList.remove('visible'),ms);
}
const icons={
 book:'<path d="M2 4Q9 1 16 5Q23 1 30 4V27Q23 24 16 28Q9 24 2 27Z M16 5V28M6 10Q10 9 13 11M6 15Q10 14 13 16M19 11Q22 9 26 10M19 16Q22 14 26 15"/>',
 menu:'<path d="M3 7h26M3 16h26M3 25h26"/>',x:'<path d="M7 7L25 25M25 7L7 25"/>',
 back:'<path d="M12 4 2 14l10 10M3 14h15q11 0 11 9 0 6-8 6"/>',
 check:'<path d="m5 17 7 7L28 7" stroke-width="3"/>',
 help:'<path d="M9 10a7 7 0 1 1 11 5q-4 2-4 6M16 26v1" stroke-width="2.7"/>',
 scroll:'<path d="M8 3h17q5 0 5 6h-7M23 25V8q0-5 3-5M8 3Q4 3 4 7v19M3 24h15q0 5 4 5H7q-4 0-4-5ZM22 29q2 0 1-5M9 10h9M9 15h9M9 20h6"/>',
 water:'<path d="M2 15q4-4 9 0t10 0 9 0M2 21q4-4 9 0t10 0 9 0M2 27q4-4 9 0t10 0 9 0M6 10a7 7 0 0 1 14 0M24 7h5M13 1V0"/>',
 factory:'<path d="M2 29V14l11-7v7l10-7v7h6v15zM25 13V3h3v10M7 21h3m4 0h3m4 0h3"/>',
 hall:'<path d="m1 10 15-8 15 8zM5 13v12M12 13v12M20 13v12M27 13v12M3 26h26M1 30h30"/>'};
const icon=(name,size=30)=>`<svg width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const btn=(id,label,cls='',pic='',attr='')=>`<button type="button" class="btn ${cls}" data-do="${id}" ${attr}>${pic?icon(pic):''}${label}</button>`;
const closeBtn=(act='close')=>btn(act,'','round','x','aria-label="关闭"');
const plate=t=>`<span class="plate"><svg viewBox="0 0 190 46" preserveAspectRatio="none" aria-hidden="true"><path fill="#f8f0d8" stroke="#927e51" stroke-width="2.5" d="M14 2H176Q176 12 188 13V33Q176 34 176 44H14Q14 34 2 33V13Q14 12 14 2Z"/><path stroke="#a4946a" fill="none" d="M17 5H173Q173 14 185 16V30Q173 32 173 41H17Q17 32 5 30V16Q17 14 17 5Z"/></svg>${t}</span>`;
const title=(where='')=>`<h1><img class="title" src="art/title.webp" alt="冬修之议">${where?' · '+where:''}</h1>`;
const bg=name=>`<div class="bg ${name}" style="background-image:url(art/${name}.webp)"></div>`;
const gem=()=>'<span class="gem"><img src="art/drop.png" alt=""></span>';
const nav=()=>`<div class="nav">${btn('book','治水法典','','book')}${btn('menu','','icon','menu','aria-label="游戏菜单"')}</div>`;
function flakes(num=38){
  let f='';for(let i=0;i<num;i++){let w=1+Math.random()*4;f+=`<i class="flake" style="left:${Math.random()*100}%;width:${w}px;height:${w}px;opacity:${Math.random()*.45+.23};--swing:${Math.random()*200-140}px;animation-duration:${14+Math.random()*11}s;animation-delay:-${Math.random()*23}s"></i>`}
  return `<div class="sky" aria-hidden="true">${f}</div>`;
}
function hide(){
  overlay.hidden=true;overlay.innerHTML='';scene.inert=false;modalClose=null;
  if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});focusBefore=null;
}
function modal(html,exit=hide,extra=''){
  if(overlay.hidden)focusBefore=document.activeElement;
  overlay.hidden=false;scene.inert=true;modalClose=exit;
  overlay.innerHTML=`<div role="dialog" aria-modal="true" class="dim ${extra}">${html}</div>`;
  (q('[autofocus]',overlay)||q('button',overlay))?.focus({preventScroll:true});
}
function screen(html,cls=''){
  hide();toast('');token++;job=null;locks=false;drag=null;
  scene.innerHTML=`<section class="screen ${cls}">${html}</section>`;
}
function route(page){state.stage=page;save();render()}
function render(){
  if(state.stage==='end')return ending();
  if(state.stage==='order')return order();
  if(state.stage==='talk')return dialogue('factory');
  if(state.stage==='process')return processOrder();
  if(state.stage==='law2'||state.stage==='law3'){
    map();return codex(state.stage==='law2'?1:2,true);
  }
  map();
}
const pics={dam:'background-image:url(art/damage.webp);background-size:315%;background-position:50% 72%',canal:'background-image:url(art/mud.webp);background-size:320%;background-position:50% 51%',pipe:'background-image:url(art/pipe.webp);background-size:630%;background-position:14% 46%'};
function map(){
  const mail=state.stage==='mail',n=left();
  const headline=mail?'查看农机配件厂的来信':n?`请选择${n}项工程，组织专业队维修`:'本季冬修任务已完成';
  const markers=Object.keys(works).map((k,i)=>{
    const w=works[k],done=state.repairs.includes(k);
    return `<button class="marker ${done?'done':!n?'closed':''}" data-do="work-${k}" style="--x:${[19,50,81][i]}%">
    <span class="portrait" style="${pics[k]}"></span>${done?'<span class="ticked">'+icon('check',24)+'</span>':''}
    ${plate(w.title)}<strong>${done?'已修复':!n?'本季未修':w.issue}</strong><small>${w.gain}</small></button>`;
  }).join('');
  screen(`${bg('winter')}${flakes(60)}<div class="gradient"></div>
    <header class="hud">${title()}<p>${headline}</p><button class="brief" data-do="forecast">春季水情预报 · ${fcast().title}</button></header>${nav()}
    ${mail?`<button class="marker mail" data-do="mail" style="--x:73%">${envelope()}${plate('农机配件厂')}<strong>紧急订单</strong><small>点击信封，查看来信</small></button>`:markers}
    ${btn('forecast','水情预报','left','water')}<div class="drops" aria-hidden="true">${gem().repeat(state.reservoir)}</div>
    <div class="footnote">水库已蓄${state.reservoir}滴　·　冬修进度 ${state.repairs.length}/${state.quota}</div>
    ${mail?btn('mail','查看来信','right primary'):btn('log','冬修记录','right','scroll')}`,'map');
}
function envelope(){
  return `<svg class="envelope" viewBox="0 0 140 120"><rect x="7" y="15" width="126" height="90" rx="5" fill="#f8ebba" stroke="#af9052" stroke-width="3"/><path d="m8 103 62-53 62 53M9 20 70 70 131 20" stroke="#ae8952" fill="#fff6ce" stroke-width="3"/><circle cx="70" cy="65" r="19" fill="#ac3f25" stroke="#e4b06a" stroke-width="3"/><path d="M59 62q5-6 11 0t11 0M59 69q5-6 11 0t11 0" stroke="#f6d191" stroke-width="2" fill="none"/></svg>`;
}
function dialogue(type){
  const g=type==='forecast',w=fcast(),info=R.calculate(state);
  screen(`${bg(type)}<div class="speechShade"></div><div class="nav">${closeBtn(g?'map':'leaveTalk')}</div>
  <div class="speech">${plate(g?'维修队长':'工厂负责人')}
  <p id="line">${g?`调度员，春季预报出来了。${w.detail}`:'春耕快到了，我们想再赶一批农机配件，还缺一滴水。水费可以加倍交！'}</p>
  <div class="aside">${g?`${w.title} · 预计新水${info.water}滴，主渠可送${info.capacity}滴。<br>${w.tip}`:'这笔追加订单已超出工厂获批的年度用水计划。<br>多交水费，就能直接多用水吗？'}</div>
  </div>${btn(g?'map':'handle',g?'返回灌区':'处理订单','right cream')}`,'dialogue');
}
function codex(index=state.chapter-1,unlock=false){
  const c=chapters[index],locked=index>=state.chapter;
  const blurb=[`秋季，你给平原分了${state.plain}滴水，给水库留下了${state.reservoir}滴。`,`你组织专业队完成了${state.repairs.map(k=>works[k].title).join('、')}。`,state.order==='pending'?'工厂的申请已报送，开春再看审批结果。':'工厂放弃了追加订单，仍按原计划用水。'][index];
  const bookmark=unlock?btn('unlock','继续','primary','','autofocus'):`<div class="tabs">${['一','二','三','四','五'].map((t,i)=>btn('chapter-'+i,t,'icon '+(index===i?'primary':'')+(i>=state.chapter?' locked':''),'',`aria-label="第${t}篇" aria-pressed="${index===i}"`)).join('')}</div>`;
  modal(`<div class="nav">${closeBtn()}</div><div class="folio"><img src="art/book.png" alt="治水法典" class="binding"><article>
    <div class="eyebrow">治水法典　${state.chapter} / 5 ${locked?' · 尚未解锁':''}</div>
    <h2>${c.title}</h2>${unlock?'<div class="seal">已阅</div>':''}
    ${!locked?`<p class="history">${blurb}</p>`:''}
    <p>${c.note}</p>${c.ref?`<p class="citation">法律依据<br>${c.ref.replaceAll('\n','<br>')}</p>`:''}${bookmark}</article></div>`,unlock?afterLaw:hide,'bookview');
  if(unlock)later(370,()=>tone('stamp'));
}
function afterLaw(){if(state.stage==='law2')route('mail');else if(state.stage==='law3')route('end');else hide()}
function menu(){
  modal(`<div class="nav">${closeBtn()}</div><div class="midstack"><div class="eyebrow">芒种之前　·　第二幕</div>${title()}<div class="menuGrid">
    ${btn('close','继续游戏','primary') }${btn('log','冬修记录')}${btn('sound',audioOn?'音效　开':'音效　关')}
    ${btn('fullscreen',document.fullscreenElement?'退出全屏':'全屏游戏')}${btn('config','重新开始')}${btn('book','治水法典')}
    </div><small>${storage?'已在此设备自动保存进度':'本次进度仅在当前页面有效'}</small></div>`);
}
function configure(){
  menuScenario={r:state.reservoir,f:'random'};
  modal(`<div class="nav">${closeBtn()}</div><div class="midstack setup"><h2>重玩冬修之议</h2><p>选择第一幕的分水结果</p>
    <div class="configrow">${[2,3].map(r=>btn('r-'+r,`平原${5-r}滴 · 水库${r}滴<br>冬修${4-r}项`,state.reservoir===r?'primary':'')).join('')}</div>
    <p>春季水情预报</p><div class="configrow">${['random',...Object.keys(forecasts)].map(f=>btn('f-'+f,f==='random'?'随机':forecasts[f].title,f==='random'?'primary':'')).join('')}</div>
    <small>重新开始将替换本幕进度</small><div class="configrow">${btn('close','取消')}${btn('start','重新开始','cream')}</div></div>`);
}
function log(){
  const calc=R.calculate(state);
  const advice=calc.hillNeed>calc.capacity?`丘陵还要过渠${calc.hillNeed}滴，主渠只能送${calc.capacity}滴。`:calc.water<calc.basicNeed?`基本供水还差${calc.basicNeed-calc.water}滴新水。`:`预计能满足基本用水，还余${calc.spare}滴新水。`;
  modal(`<div class="nav">${closeBtn()}</div><div class="midstack log"><h2>冬修记录</h2>
    <p>平原用水${state.plain}滴　·　水库蓄水${state.reservoir}滴　·　冬修${state.repairs.length}/${state.quota}项</p>
    <div class="register">${Object.keys(works).map(k=>`<div><b>${works[k].title}</b><span>${works[k].gain}</span><em>${state.repairs.includes(k)?'已完成':left()?'待安排':'未维修'}</em></div>`).join('')}</div>
    <p>${fcast().title}　·　春季新水${calc.water}滴　·　主渠上限${calc.capacity}滴</p>
    <small>${advice}</small>${btn('close','返回','primary')}</div>`);
}


/* 选择工程，进入局部操作场景。 */
function work(id) {
  if(state.repairs.includes(id))return toast(works[id].title+'已完成，'+works[id].gain);
  if(!left())return toast('本季维修名额已经用完');
  const w=works[id];
  screen(`<div id="field" class="field">${bg(id)}</div><div class="gradient"></div>
    <header class="hud">${title(w.place)}<p>${w.title} · ${w.gain}</p></header>
    <div class="nav">${btn('help','','round','help','aria-label="操作提示"')}${btn('map','返回灌区','','back')}</div>
    <div class="workhud"><div class="meter"><span id="reading"></span><div class="track"><i id="bar"></i></div></div><span id="how">${w.description}</span></div>`,'local '+id);
  job=id;
  ({dam:damGame,canal:canalGame,pipe:pipeGame})[id]();
}
function updateMeter(label,frac){$('reading').textContent=label;$('bar').style.width=frac*100+'%'}
function finish(){
  if(locks||!job||state.repairs.includes(job)||!left())return;
  locks=true;state.repairs.push(job);save();tone('done');
  q('.workhud').hidden=true;q('.local .nav').hidden=true;
  const w=works[job];
  later(job==='dam'?1050:740,()=>{
    modal(`<div class="speech"><h2>${w.title}完成<small>${w.gain}</small></h2><p>${w.result}</p><div class="aside">${w.law}</div></div>
    ${btn('receipt',left()?'返回灌区':'完成冬修','right cream')}`,receipt,'receipt');
  });
}
function receipt(){if(left())route('map');else{state.chapter=2;route('law2')}}
function hint(){
  const tips={
    dam:'把编号相同的石块和缺口配对，也可以依次点选。',
    pipe:'从进水口顺着亮起的水流，把断开的两端接上。',
    canal:'按住鼠标或手指横扫泥沙，从上往下多划几次。'
  };
  if(job==='pipe'){
    const n=pipePath().find(i=>!aligned(i));
    if(n!==undefined){
      const b=$('tube'+n);b.animate([{background:'#f6d57000'},{background:'#f6d570bc'},{background:'#f6d57000'}],{duration:900,iterations:3});
    }
  }
  toast(tips[job],3700);
}
function ripples(count,x0,x1,y0,y1) {
  return Array.from({length:count},()=>`<span class="ripple" style="left:${x0+Math.random()*(x1-x0)}%;top:${y0+Math.random()*(y1-y0)}%;animation-delay:-${Math.random()*1.9}s"></span>`).join('');
}
/* 清淤。记录归一化笔迹，返回工程后恢复笔迹。 */
function canalGame() {
  const field=$('field');
  field.insertAdjacentHTML('beforeend',ripples(14,36,61,49,87)+'<canvas width="1280" height="720" id="mud" aria-label="滑动清淤，也可聚焦后按住空格清淤" tabindex="0"></canvas>');
  const canvas=$('mud'),ctx=canvas.getContext('2d');
  const cover=new Image();let ready=false,drawing=false,last,prevAudio=0;
  const points=[];
  for(let y=367;y<634;y+=12){
    const half=179+(y-363)*1.68;
    for(let x=640-half;x<=640+half;x+=12)points.push({x,y,dirty:true});
  }
  const measure=()=>{
    const ratio=1-points.filter(p=>p.dirty).length/points.length;
    const value=Math.min(100,Math.floor(100*ratio/.87));
    updateMeter('清淤进度 '+value+'%',value/100);
    if(value>=100&&!locks){
      canvas.style.transition='opacity .56s';canvas.style.opacity=0;state.strokes=[];finish();
    }
  };
  const erase=(x,y)=>{
    const r=64;
    let g=ctx.createRadialGradient(x,y,37,x,y,r);
    g.addColorStop(0,'#000');g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
    for(const p of points)if(p.dirty&&(p.x-x)**2+(p.y-y)**2<55**2)p.dirty=false;
  };
  function pen(x,y){
    if(!ready||locks)return;
    const a=last||[x,y],d=Math.hypot(x-a[0],y-a[1]),steps=Math.ceil(d/13)||1;
    for(let i=1;i<=steps;i++){
      const px=Math.round(a[0]+(x-a[0])*i/steps),py=Math.round(a[1]+(y-a[1])*i/steps);
      if(py<299||py>701||Math.abs(px-640)>300+Math.max(0,py-350)*1.8)continue;
      if(state.strokes.length<10000)state.strokes.push([px,py]);erase(px,py);
    }
    last=[x,y];measure();
    if(performance.now()-prevAudio>340&&y>325){tone('drop');prevAudio=performance.now()}
  }
  cover.onload=()=>{
    if(!canvas.isConnected)return;
    ctx.drawImage(cover,0,0,1280,720);
    ctx.globalCompositeOperation='destination-in';
    const grad=ctx.createLinearGradient(0,335,0,656);grad.addColorStop(0,'transparent');grad.addColorStop(.09,'black');grad.addColorStop(.91,'black');grad.addColorStop(1,'transparent');
    ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(434,329);ctx.lineTo(845,329);ctx.lineTo(1342,654);ctx.lineTo(-55,654);ctx.closePath();ctx.fill();
    ctx.globalCompositeOperation='destination-out';
    for(const [x,y] of state.strokes)erase(x,y);
    ready=true;measure();
  };
  cover.src='art/mud.webp';
  function move(e){
    if(drawing!==e.pointerId)return;
    const b=canvas.getBoundingClientRect();
    pen((e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height);
  }
  canvas.onpointerdown=e=>{if(drawing!==false||locks)return;canvas.setPointerCapture(e.pointerId);drawing=e.pointerId;last=null;move(e)};
  canvas.onpointermove=move;
  canvas.onlostpointercapture=()=>{drawing=false;last=null;save()};
  canvas.onkeydown=e=>{
    if(![' ','Enter'].includes(e.key))return;
    e.preventDefault();const t=points.find(p=>p.dirty);
    if(t){last=null;pen(t.x,t.y);save()}
  };
  updateMeter('清淤进度 0%',0);
}
/* 管道拼图。以北、东、南、西的四位掩码计算连通性。 */
const pipePath=()=>[0,1,4,3,6,7,8,5,2];
const bases=[10,12,6,6,9,5,3,10,9];
const mask=i=>{const t=state.turns[i]%4,v=bases[i];return ((v<<t)|(v>>(4-t)))&15};
const aligned=i=>mask(i)===bases[i];
function flowPath(){
  let incoming=8,i=0;const seen=[];
  while(i>=0&&i<9&&seen.indexOf(i)===-1){
    const m=mask(i);
    if(!(m&incoming))break;
    seen.push(i);let out=m^incoming;
    if(i===2&&out===2)return {seen,ok:true};
    if((i%3===0&&out===8)||(i%3===2&&out===2))break;
    i+=({1:-3,2:1,4:3,8:-1})[out];incoming=({1:4,2:8,4:1,8:2})[out];
  }
  return {seen,ok:false};
}
function metal(i){
  const ends={1:[50,0],2:[100,50],4:[50,100],8:[0,50]},a=Object.keys(ends).filter(n=>bases[i]&n);
  const [x,y]=ends[a[0]],[u,v]=ends[a[1]];
  const path=`M${x} ${y} L${x*.56+22} ${y*.56+22} Q50 50 ${u*.56+22} ${v*.56+22} L${u} ${v}`;
  const collar=n=>`<g transform="rotate(${({1:0,2:90,4:180,8:270})[n]} 50 50)"><rect x="24" y="1" width="52" height="12" rx="2" fill="url(#iron${i})" stroke="#594e35" stroke-width="1.5"/><path d="M26 4h48" stroke="#ffedbe" opacity=".58"/></g>`;
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none">
    <defs><linearGradient id="iron${i}"><stop stop-color="#655438"/><stop offset=".17" stop-color="#cfb885"/><stop offset=".32" stop-color="#ffebbf"/><stop offset=".63" stop-color="#b49760"/><stop offset="1" stop-color="#63543b"/></linearGradient></defs>
    <g fill="none" stroke-linejoin="round"><path d="${path}" stroke="#382d1e" stroke-width="46"/><path d="${path}" stroke="#7e6b49" stroke-width="43"/><path d="${path}" stroke="#ddc28d" stroke-width="37"/><path d="${path}" stroke="#f5e6c4" stroke-width="30"/><path d="${path}" stroke="#86704c" stroke-width="24"/>
    ${collar(a[0])}${collar(a[1])}
    <path d="${path}" stroke="#1a3734" stroke-width="19"/><path d="${path}" stroke="#0d2722" stroke-width="14"/>
    <g class="wet"><path d="${path}" stroke="#21cfc2" stroke-width="18"/><path d="${path}" stroke="#7cfff1" stroke-width="11"/><path class="stream" d="${path}" stroke="#f0fff8" stroke-width="4" stroke-linecap="round" stroke-dasharray="13 31"/></g></g>
  </svg>`;
}
function pipeGame(){
  $('field').insertAdjacentHTML('beforeend',`<div class="plumbing">${bases.map((m,i)=>`<button class="tube" data-do="rotate-${i}" id="tube${i}" aria-label="第${Math.floor(i/3)+1}行，第${i%3+1}列，旋转管件">${metal(i)}</button>`).join('')}</div><div class="inlet"><span>进水</span></div><div class="outlet"><span>出水</span></div>`);
  updatePipes();
}
function updatePipes(){
  const {seen,ok}=flowPath();
  bases.forEach((v,i)=>{
    const b=$('tube'+i);
    b.classList.toggle('flow',seen.includes(i));
    if(seen.includes(i)){
      const j=seen.indexOf(i),incoming=j===0?8:({'-3':1,1:2,3:4,'-1':8})[seen[j-1]-i];
      const first=[1,2,4,8].findIndex(d=>d&bases[i]);
      q('.stream',b).style.animationDirection=(1<<((first+state.turns[i])%4))===incoming?'normal':'reverse';
    }
    q('svg',b).style.transform=`rotate(${state.turns[i]*90}deg)`;
    b.title='管口朝向'+['上','右','下','左'].filter((s,j)=>mask(i)&(1<<j)).join('、');
    b.setAttribute('aria-description',b.title);
  });
  q('.bead')?.remove();
  updateMeter(ok?'管网已接通':seen.length===9?'请将末端接到出水口':'接通进度 '+seen.length*10+'%',ok?1:seen.length/10);
  if(ok){
    $('field').classList.add('win');q('.plumbing').classList.add('win');finish();
  }else{
    const tail=seen.at(-1);
    let pos='right:0;bottom:2px',el=q('.inlet');
    if(tail!==undefined){
      const back=seen.length===1?8:({'-3':1,1:2,3:4,'-1':8})[seen.at(-2)-tail],out=mask(tail)^back;
      pos=({1:'left:46%;top:0',2:'right:0;top:49%',4:'left:46%;bottom:0',8:'left:0;top:49%'})[out];el=$('tube'+tail);
    }
    el.insertAdjacentHTML('beforeend',`<i class="bead" style="${pos}"></i>`);
  }
}
/* 石块和工厂物件支持拖动或先点物件、再点目标。 */
function enableDragging(callback){
  const items=[...scene.querySelectorAll('[data-piece]')],targets=[...scene.querySelectorAll('[data-zone]')];
  let chosen=null;
  const select=b=>{chosen=b;items.forEach(a=>a.classList.toggle('chosen',a===b))};
  function place(b,target){
    select(null);
    if(!target){toast(job==='dam'?'把石块移到漏水的缺口处':'把物件移到地图上的地点');return}
    callback(b.dataset.piece,target.dataset.zone,b,target);
  }
  function near(x,y){
    let min=Infinity,ans;
    targets.forEach(a=>{
      if(a.disabled)return;
      const r=a.getBoundingClientRect(),dx=Math.abs(x-r.left-r.width/2),dy=Math.abs(y-r.top-r.height/2);
      const d=Math.hypot(dx,dy);
      if(d<min&&dx<r.width*.6+22*scale&&dy<r.height*.6+38*scale){min=d;ans=a}
    });return ans;
  }
  for(const a of targets)a.onclick=()=>{if(!locks&&overlay.hidden){if(chosen)place(chosen,a);else toast(job==='dam'?'先选一块石头，再点相同编号的缺口':'先选水滴或文件，再选地点')}};
  for(const b of items){
    b.onpointerdown=e=>{
      if(locks||drag||e.button!==0)return;
      e.preventDefault();select(b);b.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    };
    b.onpointermove=e=>{
      if(e.pointerId!==drag?.id)return;
      const x=e.clientX-drag.x,y=e.clientY-drag.y;
      if(Math.hypot(x,y)>4)drag.moved=true;
      if(!drag.moved)return;
      b.classList.add('dragging');b.style.transform=`translate(${x/scale}px,${y/scale}px)`;
      const z=near(e.clientX,e.clientY);targets.forEach(a=>a.classList.toggle('aim',a===z));
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      if(e.pointerId!==drag?.id)return;
      const moved=drag.moved;drag=null;b.classList.remove('dragging');b.style.transform='';
      targets.forEach(a=>a.classList.remove('aim'));
      if(e.type==='pointerup'&&moved)place(b,near(e.clientX,e.clientY));
    };
    b.onclick=e=>{if(e.detail===0&&!locks)select(b)};
  }
}
function damGame(){
  const gaps=[[17,65.2,13.5,10.6],[40.6,53.2,18.6,11.9],[71.8,65.2,14.2,10.6]],names=['一','二','三'];
  $('field').insertAdjacentHTML('beforeend',gaps.map(([x,y,w,h],i)=>
    `<div class="leakArt" id="leak${i}" style="--l:${[0,36,65][i]}%;--r:${[64,35,0][i]}%">${Array.from({length:8},(_,j)=>`<i class="spray" style="left:${x+w/2-3+Math.random()*6}%;top:${y+h-3+Math.random()*12}%;animation-delay:${-j/9}s"></i>`).join('')}</div>
     <button data-zone="${i}" id="gap${i}" class="gap dropTarget" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="缺口${names[i]}"><b>${names[i]}</b></button>`).join('')+ripples(6,34,67,39,46));
  scene.querySelector('.screen').insertAdjacentHTML('beforeend',`<div class="quarry">${[2,0,1].map(i=>`<button class="drag" id="rock${i}" data-piece="${i}" aria-label="石块${names[i]}"><span class="rock r${i}"><b>${names[i]}</b></span></button>`).join('')}</div>`);
  function fill(i){
    $('leak'+i).classList.add('fixed');$('gap'+i).classList.add('fixed');$('gap'+i).disabled=true;
    $('rock'+i).disabled=true;$('rock'+i).style.visibility='hidden';
  }
  $('field').insertAdjacentHTML('beforeend','<div class="gauge" aria-label="塘堰水位"><span></span></div>');
  const level=()=>{q('.gauge span').style.height=(15+26*state.placed.length)+'%'};
  state.placed.forEach(fill);level();
  enableDragging((item,t,b,target)=>{
    if(item!==t){tone('bad');target.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:190,iterations:2});toast('石块尺寸不合，试试编号相同的缺口。');return}
    if(state.placed.includes(t))return;
    tone('stone');state.placed.push(t);fill(t);level();save();
    $('how').textContent=`已填补 ${state.placed.length}/3 处缺口 · 拖动其余石块继续填补`;
    if(state.placed.length===3){$('field').insertAdjacentHTML('beforeend',ripples(16,15,83,41,48));finish()}
  });
}


function order(){
  screen(`${bg('winter')}${flakes(40)}<div class="gradient"></div><div class="hud">${title()}<p>工厂的紧急订单</p><small>追加用水 1 滴 · 已超年度计划</small></div>${nav()}
    <button class="marker dropTarget" style="--x:25%" data-zone="plant"><span class="portrait factoryFace"></span>${plate('农机配件厂')}<strong>追加订单</strong><small>需要额外用水 1 滴</small></button>
    <button class="marker dropTarget" style="--x:75%" data-zone="desk"><span class="portrait hallFace">${icon('hall',57)}</span>${plate('办事窗口')}<strong>用水申请</strong><small>受理超计划用水申请</small></button>
    <div class="parcel"><button class="drag" data-piece="water">${gem()}额外用水</button>
    <button class="drag" data-piece="paper"><span class="paper"></span>申请文件</button></div>
    <button class="plainLink left" data-do="skip">放弃追加订单</button>
    ${btn('talk','再听一次','right')}<div class="footnote">将水滴或申请文件拖到对应地点</div>`,'order');
  enableDragging((item,t)=>{
    if(item==='water'&&t==='plant'){
      state.firstAction??='direct';state.triedDirect=true;save();tone('bad');
      const image=q('.parcel .gem'),d=q('.factoryFace').getBoundingClientRect(),base=image.getBoundingClientRect();
      image.animate([{transform:'translate('+((d.left-base.left)/scale)+'px,'+((d.top-base.top)/scale)+'px)'},{transform:'translateY(0)'}],{duration:470,easing:'ease-out'});
      modal(`<div class="midstack"><h2>多交水费，就能直接多用水吗？</h2><p>水滴已退回。超计划用水要先申请，获批后才能用水。<br>交了加价水费，也不能省去审批这一步。</p>${btn('close','重新处理','primary')}</div>`);
    }else if(item==='paper'&&t==='desk'){state.firstAction??='apply';route('process')}
    else toast(item==='water'?'办事窗口只受理申请文件。':'请把工厂的申请文件交到办事窗口。');
  });
}
function processOrder(){
  if(!q('.order',scene))order();
  const steps=['工厂提出额外用水需求','取得有管辖权的市、县水行政主管部门同意','向省都江堰水利工程管理单位提出申请','报省人民政府水行政主管部门审批'];
  modal(`<div class="midstack process"><span class="paper"></span><h2>超计划用水申请</h2>
    ${steps.map((s,i)=>`<div class="step" id="s${i}"><i>${i+1}</i>${s}</div>`).join('')}
    <div style="height:64px;display:flex;align-items:center;gap:30px"><div class="seal" id="sent" hidden>已报送</div><small id="status">材料流转中…</small></div>
    ${btn('nextOrder','继续','primary','','disabled id="orderEnd"')}</div>`,()=>{if(!$('orderEnd')?.disabled)finishOrder('pending')});
  steps.forEach((v,i)=>later(160+i*920,()=>{$('s'+i).classList.add('active');tone('tap')}));
  later(3800,()=>{
    tone('stamp');$('sent').hidden=false;$('status').textContent='等待审批，开春查看模拟结果。';
    $('orderEnd').disabled=false;$('orderEnd').focus({preventScroll:true});
  });
}
function finishOrder(status){
  if(state.stage!=='process'&&state.stage!=='order')return;
  if(status==='declined')state.firstAction??='decline';
  state.order=status;state.chapter=3;route('law3');
}
function ending(){
  const data=R.spring(state),c=data.spring;set(RESULT,JSON.stringify(data));
  screen(bg('winter')+flakes(25));
  const risk=c.hillNeed>c.capacity?`主渠运力不足，丘陵还有${c.hillNeed-c.capacity}滴水送不到。`:c.basicNeed>c.water?`基本供水还差${c.basicNeed-c.water}滴新水。`:c.spare?'满足基本需求后，预计还余'+c.spare+'滴新水。':'预计刚好能满足春季基本用水。';
  modal(`<div class="midstack summary"><div class="eyebrow">芒种之前 · 第二幕</div><h2>冬季维修完成</h2>
    <p>${state.repairs.map(k=>works[k].title).join('　·　')}</p>
    <p>水库蓄水 ${state.reservoir} 滴　　塘堰蓄水 ${c.pond} 滴<br>可用新水 ${c.water} 滴　　主渠上限 ${c.capacity} 滴</p>
    <p>工厂订单 · ${state.order==='pending'?'已报送，等待春季审批结果':'已放弃追加订单'}<br>治水法典 · 3 / 5</p>
    <small>${risk}</small><div class="configrow">${btn('endBook','治水法典')}${btn('export','保存春灌记录','primary')}${btn('endConfig','再试一次')}</div>
    ${btn('enterSpring','进入春灌','primary')}</div>`,()=>{});
  window.dispatchEvent(new CustomEvent('mangzhong:winter-complete',{detail:data}));
}
function exportRecord(){
  const blob=new Blob([JSON.stringify(R.spring(state),null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='芒种之前-春灌记录.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
function newGame(){
  const {r,f}=menuScenario;
  remove(RESULT);state=R.start(r,f==='random'?randWeather():f);
  try{history.replaceState(null,'',location.pathname)}catch{}
  route('map');
}
function act(cmd,button){
  if(cmd==='enterSpring'){location.href='../spring/index.html#winter='+encodeURIComponent(JSON.stringify(R.spring(state)));return}
  if(cmd==='close'){modalClose?.();return}
  if(cmd.startsWith('work-'))return work(cmd.slice(5));
  if(cmd.startsWith('rotate-')){
    if(locks||job!=='pipe')return;
    const i=Number(cmd.slice(7));state.turns[i]++;tone('pipe');updatePipes();save();return;
  }
  if(cmd.startsWith('chapter-')){codex(+cmd.slice(8));if(state.stage==='end')modalClose=ending;return}
  if(cmd.startsWith('r-')||cmd.startsWith('f-')){
    const [k,v]=cmd.split('-');menuScenario[k]=k==='r'?+v:v;
    for(const el of button.parentElement.children)el.classList.toggle('primary',el===button);return;
  }
  const actions={
    forecast:()=>dialogue('forecast'),map:render,book:()=>codex(),log,menu,help:hint,config:configure,start:newGame,
    sound:()=>{audioOn=!audioOn;set('mz.sound',audioOn?'on':'off');menu()},
    fullscreen:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();menu()}catch{toast('当前窗口不支持全屏，请使用浏览器全屏功能。')}},
    receipt,unlock:afterLaw,mail:()=>route('talk'),leaveTalk:()=>route('mail'),handle:()=>route('order'),talk:()=>route('talk'),
    skip:()=>modal(`<div class="midstack"><h2>放弃追加订单？</h2><p>工厂仍会按原计划生产，本次不再申请额外用水。</p><div class="configrow">${btn('close','返回办理')}${btn('decline','放弃追加','primary')}</div></div>`),
    decline:()=>finishOrder('declined'),nextOrder:()=>finishOrder('pending'),export:exportRecord,
    endBook:()=>{codex();modalClose=ending},endConfig:()=>{configure();modalClose=ending}
  };
  actions[cmd]?.();
}
stage.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');if(!b||b.disabled||(locks&&overlay.hidden))return;
  if(!b.dataset.do.startsWith('rotate-'))tone();
  act(b.dataset.do,b);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!overlay.hidden)modalClose?.();
    else if(locks)return;
    else if(job||q('.dialogue',scene)){if(state.stage==='talk')route('mail');else render()}
    else menu();
  }
  if(e.key==='Tab'&&!overlay.hidden){
    const a=[...overlay.querySelectorAll('button:not(:disabled)')].filter(n=>n.offsetWidth);
    if(!a.length){e.preventDefault();return}
    if((e.shiftKey&&document.activeElement===a[0])||(!e.shiftKey&&document.activeElement===a.at(-1))){
      e.preventDefault();(e.shiftKey?a.at(-1):a[0]).focus();
    }
  }
});
window.addEventListener('pagehide',save);
if(!left()&&state.stage==='map'){state.stage='law2';state.chapter=2}
save();render();
for(const key of ['damage','mud','pipe','canal','dam','forecast','factory']){const image=new Image();image.src='art/'+key+'.webp'}
})();
