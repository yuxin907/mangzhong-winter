(() => {
'use strict';
const $=id=>document.getElementById(id), q=(sel,ctx=document)=>ctx.querySelector(sel);
const scene=$('scene'),stage=$('stage'),overlay=$('overlay'),R=window.WinterRules,{works,forecasts,chapters}=R;
let storage=true;
function get(key){try{return localStorage.getItem(key)}catch{storage=false;return null}}
function set(key,value){try{localStorage.setItem(key,value)}catch{storage=false}}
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

const S=window.Spring,KEY='mangzhong.spring.progress.v1',INPUT='mangzhong.spring.input.v1',OUT='mangzhong.spring.result.v1';
const art=n=>window.MZ_ART?.[n]||'art/'+n;
const img=n=>`url("${art(n+'.webp')}")`;
const bg=(n,c='')=>`<div class="bg ${c}" style='background-image:${img(n)}'></div>`;
const gem=()=>`<span class="gem"><img src="${art('drop.png')}" alt=""></span>`;
let scale=1,portrait=false,audioOn=get('mz.sound')!=='off',fx,noticeTimer,focusBefore,modalClose,token=0,job,locks,drag,tipTimer,picked='',s,origin='',incoming,config,pumpTimer;
const a=()=>S.ledger(s),save=()=>set(KEY,JSON.stringify({...s,origin}));
const repairs=()=>s.d.winter.repairs.map(k=>works[k].title).join('、');
const later=(ms,fn)=>{const t=token;setTimeout(()=>{if(t===token)fn()},ms)};
function fit(){
  const w=innerWidth,h=innerHeight;portrait=h>w;
  scale=Math.min((portrait?h:w)/1280,(portrait?w:h)/720);
  Object.assign(stage.style,{left:(w+(portrait?1:-1)*(portrait?720:1280)*scale)/2+'px',top:(h-(portrait?1280:720)*scale)/2+'px',transform:`rotate(${portrait?90:0}deg) scale(${scale})`});
}
addEventListener('resize',fit);fit();
function point(e){
 const r=stage.getBoundingClientRect();
 return portrait?[(e.clientY-r.top)/scale,(r.right-e.clientX)/scale]:[(e.clientX-r.left)/scale,(e.clientY-r.top)/scale];
}
function go(st){s.stage=st;save();render()}
function idle(){
 clearTimeout(tipTimer);
 if(['map','gate','request','hill','board','plant'].includes(s.stage))tipTimer=setTimeout(()=>{
  if(!locks&&overlay.hidden&&!drag)toast(helpText(),5000);
 },21000);
}
function render(){
  picked='';idle();
  ({map,gate,plain:plainView,request:plea,incident,review,hill,board,plant,end:ending,report}[s.stage]||map)();
}
function newGame(data,src){origin=src;s=S.fresh(data);go('map')}
function readInput(key){try{return S.input(JSON.parse(get(key)))}catch{return null}}
function init(){
  let fromHash;
  try{if(location.hash.startsWith('#winter='))fromHash=S.input(JSON.parse(decodeURIComponent(location.hash.slice(8))))}catch{}
  if(fromHash){try{history.replaceState(null,'',location.pathname+location.search)}catch{}}
  incoming=fromHash||readInput(INPUT);
  let old;
  try{
    old=JSON.parse(get(KEY));old.d=S.input(old.d);
    if(!['map','gate','plain','request','incident','review','hill','board','plant','end','report'].includes(old.stage)||old.board?.length!==9||!old.board.every(v=>Number.isInteger(v)&&v>0&&v<16))old=null;
  }catch{old=null}
  if(!fromHash&&old&&(!incoming||old.origin!=='冬修存档'||JSON.stringify(incoming)===JSON.stringify(old.d))){
    s=old;origin=['冬修存档','独立试玩','导入存档','自选开局'].includes(s.origin)?s.origin:'独立试玩';render();
  }else newGame(incoming||S.demo(),incoming?'冬修存档':'独立试玩');
}
function receive(data){
  try{incoming=S.input(data)}catch{return toast('请使用第二幕结算时保存的春灌记录')}
  const d=incoming;
  dialog('接续冬修记录',`秋蓄 ${d.autumn.reservoir} 滴　·　${forecasts[d.winter.forecast].title}`,`冬修完成${d.winter.repairs.map(k=>works[k].title).join('、')}。<br>接续后将从这份记录重新开始春灌。`,btn('close','取消')+btn('load','开始春灌','primary'));
}
$('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>120000)throw Error();receive(JSON.parse(await f.text()))}catch{toast('未能读取，请选择第二幕导出的 JSON 文件')}
};
addEventListener('mangzhong:winter-complete',e=>{if(!locks)receive(e.detail)});
Object.assign(icons,{
  grain:'<path d="M3 30L24 9M6 27Q1 21 5 14Q11 19 6 27M12 21Q7 15 11 8Q17 13 12 21M18 15Q13 9 17 3Q23 9 18 15M20 12Q21 3 30 2Q30 10 20 12M6 27Q12 32 19 28Q13 22 6 27M12 21Q18 26 25 22Q19 16 12 21M18 15Q24 20 30 16Q24 11 18 15"/>',
  gate:'<path d="M2 6h28M5 6v19M27 6v19M9 8V4h14v4M8 11h16v9H8zM2 27q4-4 9 0t10 0 9 0M16 6v5"/>',
  hills:'<path d="M1 27q5-6 10-5h11q6 0 9-5M1 21q5-6 10-5h10q6 0 9-6M1 15q5-6 10-5h9q5 0 8-6"/>',
  office:'<path d="M1 29h30M5 28V5h15v23M20 12h8v16M9 10h2m3 0h2M9 16h2m3 0h2M9 22h2m3 0h2M24 17v1m0 4v1"/>'
});
function hud(title='',sub='',mapMode=false){
  return `<div class="gradient"></div><header class="hud"><h1>${mapMode?`<img class="title" src="${art('heading.webp')}" alt="春水告急"><span class="act">第三幕</span>`:title}</h1>${sub?`<p>${sub}</p>`:''}</header>
  <div class="nav">${btn('book',`治水法典 <small>${a().chapter}/5</small>`,'','book')}${btn('help','','icon','help','aria-label="提示"')}${btn('menu','','icon','menu','aria-label="游戏菜单"')}</div>`;
}
function bar(t,action='',side=''){
 return `<footer><div class="side">${side}</div><div id="line">${t}</div><div class="proceed">${action}</div></footer>`;
}
const back=()=>btn('map','灌区地图','','back');
function dialog(head,small,body,actions,close=hide){
 modal(`${close?`<div class="nav">${closeBtn()}</div>`:''}<div class="midstack prompt"><small>${small}</small><h2>${head}</h2><div class="desc">${body}</div><div class="configrow">${actions}</div></div>`,close||(()=>{}));
}
function status(x){return `<span class="status">${x}</span>`}
const lastOrder=()=>s.extra?'已完成':s.d.order.status==='declined'?'冬季已放弃':!a().approved?'未获批':s.stage==='end'||s.stage==='report'?'获批未执行':'已获批';
function bill(){
  const {d}=s,c=d.spring;
  dialog('春灌调度簿',`芒种之前　·　${origin}　·　${forecasts[d.winter.forecast].title}`,
  `<div class="list"><div>秋季分水<b>平原 ${d.autumn.plain} 滴　水库 ${d.autumn.reservoir} 滴</b></div>
  <div>冬季工程<b>${repairs()}</b></div><div>新水剩余<b>${a().newLeft} / ${c.water} 滴</b></div><div>丘陵蓄水<b>可用 ${a().stock-s.local} 滴　含塘堰 ${c.pond} 滴</b></div>
  <div>主渠输水<b>已送 ${s.sent} / ${c.capacity} 滴</b></div><div>追加订单<b>${lastOrder()}</b></div></div>`,
  btn('config','更换开局')+btn('close','返回','primary'));
}
const destinations=()=>!s.signed?'office':s.plain<3?'gate':!['accepted','keep','insist'].includes(s.request)?'plea':!s.finished?'hill':!s.visited?'plant':'end';
const assignments={
  office:['第一道春灌指令已送达','到调度室领取指令','领取指令'],
  gate:['平原农田　·　允许供水','按指令为平原三块田送水','前往水闸'],
  plea:['支渠边传来了呼声','有位农户想请你提前开闸','去看看'],
  hill:['丘陵梯田　·　允许供水','先放蓄水，再用主渠补足','前往梯田'],
  plant:['农机配件厂　·　允许供水','先保障春耕配件的生产','前往工厂'],
  end:['本季调度结束','芒种将至，回望这片灌区','查看结局']
};
function sparkles(coords){
 let z=3388,rnd=()=>((z=(z*16807)%2147483647)/2147483647);
 return `<div class="sky">${coords.map(([x,y,w,h,n])=>Array.from({length:n},()=>`<i class="glint" style="left:${x+rnd()*w}px;top:${y+rnd()*h}px;width:${4+rnd()*17}px;animation-duration:${1.7+rnd()*2.5}s;animation-delay:-${rnd()*5}s"></i>`).join('')).join('')}</div>`;
}
function pin(key,t,pic,x,y,dx,dy,sub='',active=false,done=false){
 const L=Math.hypot(dx,dy);
 return `<div class="pin ${active?'active':''} ${done?'served':''}" style="left:${x}px;top:${y}px">
 <span class="wire" style="width:${L}px;transform:rotate(${Math.atan2(dy,dx)}rad)"></span>
 <button data-do="pin-${key}" class="target" aria-label="${t}定位"></button><button class="sign" data-do="pin-${key}" style="left:${dx}px;top:${dy}px">${icon(done?'check':pic,31)}<span>${t}${sub?`<small>${sub}</small>`:''}</span></button></div>`;
}
function map(){
 const k=destinations(),[headline,hint,act]=assignments[k],{stock,hill}=a();
 const pts=[
 ['hill','黑龙滩水库','water',209,292,76,-77,`蓄水 ${Math.max(0,s.d.autumn.reservoir-s.local)} 滴`,k==='hill'&&!s.local,s.local>=s.d.autumn.reservoir],
 ['hill','丘陵梯田','hills',295,538,-73,-90,`${hill} / 5 块`,k==='hill'&&!!s.local,hill===5],
 ['gate','主渠水闸','gate',667,540,-97,-97,s.plain===3?'平原已供水':s.signed?'允许供水':'等待调度',k==='gate',s.plain===3],
 ['office','调度室','office',946,297,-119,-102,'',k==='office',s.signed],
 ['plant','农机配件厂','factory',1193,307,-79,83,s.basic?'基本供水完成':k==='plant'?'允许供水':'等待调度',k==='plant',!!s.basic],
 ['plain','平原农田','grain',875,478,76,72,`${s.plain} / 3 块`,false,s.plain===3]];
 if(k==='plea')pts.push(['plea','农户求水','scroll',844,387,-115,-57,'',true,false]);
 screen(`${bg('spring')}${sparkles([[36,237,151,89,23],[177,250,162,106,24],[655,571,119,128,33],[800,332,48,40,9]])}
 ${hud('',headline,true)}
 <div class="newwater">${gem()}新水 <strong>${a().newLeft}</strong> 滴</div>
 ${pts.map(p=>pin(...p)).join('')}
 ${bar(hint,btn('next',act,'primary',k==='office'?'scroll':''),btn('bill','调度簿','','scroll'))}`,'atlas');
}
function order(){
 const c=s.d.spring;
 dialog('向平原农田输送 3 滴水','灌区调度室　·　春灌一号指令',
 `<p>“秧苗已经送到田边了。你负责平原闸，三块田各一滴，够量后闸门会自动落下。”</p>
 <div class="briefing">当季新水 ${c.water} 滴　·　丘陵蓄水 ${a().stock} 滴　·　主渠上限 ${c.capacity} 滴</div>
 <p>工厂回执　${a().approved?'追加用水已模拟获批。先保基本用水，再排追加订单。':s.d.order.status==='declined'?'冬季已放弃追加订单，仅安排基本生产。':'预计没有可调余量，追加申请未通过模拟审批。'}</p>`,
 btn('sign','签收指令','primary','check'));
}
function visit(k){
 const next=destinations();
 if(k===next||(k==='plain'&&next==='gate')){
  if(next==='office')return order();
  if(next==='hill')return go('hill');
  return go(next==='plea'?'request':next);
 }
 if(k==='office')return bill();
 if(k==='plain'||k==='gate')return toast(s.plain?'三块平原农田都已完成灌溉。':'等待调度，请先到调度室签收。');
 if(k==='hill')return toast(s.finished?`已灌溉 ${a().hill} 块梯田。`:`水库与塘堰共存 ${a().stock} 滴，等调度指令后再放水。`);
 toast(s.basic?'农机配件已经出厂。':'工厂需水 1 滴，等农田灌溉后再供水。');
}


function rush(seconds=1.8){
 if(!audioOn||!fx)return;
 try{
 const buf=fx.createBuffer(1,fx.sampleRate*seconds,fx.sampleRate),samples=buf.getChannelData(0);
 let z=0; for(let i=0;i<samples.length;i++){z=.86*z+.14*(Math.random()*2-1);samples[i]=z}
 const src=fx.createBufferSource(),g=fx.createGain(),t=fx.currentTime;
 src.buffer=buf;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.48,t+.25);g.gain.linearRampToValueAtTime(.32,t+seconds-.4);g.gain.linearRampToValueAtTime(0,t+seconds);
 src.connect(g);g.connect(fx.destination);src.start();
 }catch{}
}
function gate(){
 screen(`${bg('sluice')}${bg('running','opened')}<div id="door" style='background-image:${img("sluice")}'></div>
 <canvas width="1280" height="720" id="spray"></canvas>
 ${hud('平原农田 · 引水闸',status('允许供水')+'　开闸输送 3 滴水')}
 <div class="assembly"><div class="bearing"></div><button aria-label="拉起水闸" data-do="lever" data-drag="lever" id="lever"><img src="${art('handle.webp')}" alt=""></button><div class="pull">向上拉</div></div>
 ${bar('拉起红色手柄，够量后会自动关闸',btn('lever','拉起水闸','primary','gate'),back())}`,'sluice');
}
function opening(fraction){
  const f=Math.min(1,Math.max(0,fraction));
  $('lever').style.transform=`rotate(${50-f*56}deg)`;
  $('door').style.transform=`translateY(${-103*f}px)`;
  q('.opened').style.opacity=Math.min(1,f*2);
}
function raise(){
 if(locks)return;
 locks=true;tone('stone');rush(2.65);
 const t=performance.now(),ctx=$('spray').getContext('2d'),start=parseFloat($('lever').dataset.pos)||0;
 q('.pull').hidden=true;$('line').textContent='闸门升起，渠水正流向下游…';
 const spray=Array.from({length:235},()=>[434+Math.random()*428,Math.random(),Math.random()*58,Math.random()*48-24,Math.random()*2+.8]);
 function animate(now){
   if(s.stage!=='gate')return;
   const elapsed=now-t,f=elapsed<1700?Math.min(1,start+elapsed/570):Math.max(0,1-(elapsed-1700)/570);
   opening(f);
   ctx.clearRect(0,0,1280,720);
   for(const [x,ph,h,v,r] of spray){
    const k=(elapsed/580+ph)%1;ctx.fillStyle=`rgba(224,255,254,${f*(1-k)*.8})`;
    ctx.beginPath();ctx.arc(x+v*k,540-4*h*k*(1-k)+k*36,r,0,6.29);ctx.fill();
   }
   if(elapsed<2310)requestAnimationFrame(animate);
   else{tone('stone');go('plain')}
 }
 requestAnimationFrame(animate);
}
const plainMasks=['0 32%,47% 32%,11% 100%,0 100%','47% 32%,53% 32%,85% 100%,11% 100%','53% 32%,100% 32%,100% 100%,85% 100%'];
const hillMasks=['0 0,100% 0,100% 28%,51% 28%,33% 36%,0 38%','0 38%,33% 36%,51% 28%,100% 28%,100% 33%,50% 39%,38% 45%,0 49%','0 49%,38% 45%,50% 39%,100% 33%,100% 36%,61% 42%,42% 53%,0 58%','0 58%,42% 53%,61% 42%,100% 36%,100% 41%,68% 48%,47% 65%,0 74%','0 74%,47% 65%,68% 48%,100% 41%,100% 100%,0 100%'];
function farms(h=false){
 const n=h?a().hill:s.plain;
 return bg(h?'dust':'fallow')+(h?hillMasks:plainMasks).map((m,i)=>`<div class="bg wet ${i<n?'filled':''}" id="soil${i}" style='clip-path:polygon(${m});background-image:${img(h?'hill':'fields')}'></div>`).join('')+
 (h?[[291,212],[363,266],[424,323],[469,392],[542,502]]:[[215,401],[625,401],[1000,401]]).map(([x,y],i)=>`<div class="plot ${i<n?'ok':''}" id="plot${i}" style="left:${x}px;top:${y}px">${h?'梯田':'农田'}${'一二三四五'[i]} <i>${icon('check',20)}</i></div>`).join('');
}
function green(i){
 $('soil'+i).classList.add('filled');$('plot'+i).classList.add('ok');tone('drop');save();
}
function plainView(){
 screen(`${farms()}${hud('平原农田 · 春灌',status(s.plain===3?'供水完成':'按量供水')+`　<span id="meter">${s.plain} / 3 滴</span>`)}
 <div class="farmer" hidden>“水来啦！三块田都能插秧了！”</div>${bar('闸门已自动关闭，水正在入田…')}`);
 function next(){
   if(S.fill(s,'plain')){
     green(s.plain-1);$('meter').textContent=s.plain+' / 3 滴';$('line').textContent=['一号田接到了第一股水。','水越过了第二道田埂。','第三块田也灌满了。'][s.plain-1];later(1250,next);
   }else{
     locks=false;q('.nav small').textContent='4/5';q('.status').textContent='供水完成';q('.farmer').hidden=false;tone('done');
     $('line').textContent='平原灌溉完成　·　解锁第四篇「调水有序」';
     q('.proceed').innerHTML=btn('afterPlain','前往支渠','primary');q('.side').innerHTML=btn('book','读新篇章','','book');
   }
 }
 locks=true;later(s.plain===3?60:550,next);
}
function plea(){
 const grant=s.request==='priority';
 screen(`${bg('plea')}${hud('这一道闸，能不能开？','')}
 ${pin('desk','调度室','office',961,143,-136,76,'',picked==='note')}
 <button class="appeal" id="note" data-do="note" data-drag="note"><b>丘陵农户</b>${grant?'“调度室回话了，<br>这下能给田里送水了吗？”':'“我家的田快干了，<br>能不能先给我放点水？”'}</button>
 <button class="branch" data-do="direct" data-drag="direct" aria-label="操作支渠水闸"><i></i><span>支渠水闸<small>${grant?'允许供水 · 1 滴':'等待调度'}</small></span></button>
 ${bar(grant?'一号田已调至首位，请按指令放水。':'他望向闸门，又看了看山上的调度室。',grant?btn('direct','执行指令','primary'):btn('help','查看提示','','help'),back())}`,'conflict');
}
function direct(){
 if(s.request==='priority'){
   if(!S.fill(s,'advance'))return;
   tone('drop');rush();s.stage='hill';save();
   dialog('一号田先灌上了','调度室　·　指令已执行','“水到了，谢谢你！”<br>这滴水已计入丘陵的五块田，后面只需再灌四块。',btn('afterEvent','前往丘陵','primary'),null);return;
 }
 s.first||='direct';s.tried=true;s.request='preview';go('incident');
}
function incident(){
 screen(`${bg('plea')}${hud('支渠开闸 · 后果模拟')}
 <div class="flowtest">
 <h2>水转了个弯</h2><p>一股水先流进了支渠。</p>
 <div class="flowbank"><div class="upstream">${gem()}</div>
 <svg width="450" height="184" viewBox="0 0 450 184"><path d="M0 92 H110 Q140 92 176 36H450M110 92Q140 92 176 148H450" fill="none" stroke="#092119" stroke-width="29"/>
 <path d="M0 92H110Q140 92 176 36H450" class="runwater"/><path class="cutwater" d="M110 92Q140 92 176 148H450"/></svg>
 <div class="landstrip first">支渠田块　已进水</div><div class="landstrip last">下游农田　缺水</div></div>
 <button class="btn primary" data-do="risk">查看后果</button></div>`,'incident');
 rush(2);later(3600,()=>{if(overlay.hidden)risk()});
}
function risk(){
 if(!overlay.hidden)return;
 tone('bad');
 dialog('下游等水的人怎么办？','后果模拟　·　未经调度开闸',
 '你帮了眼前的一户，原定下游的水却少了。擅自放水扰乱供水秩序，主管部门会责令限期改正，还可处以罚款。<div class="briefing">个人 500 至 5,000 元　·　单位 2 万至 10 万元</div><p class="fine">《四川省都江堰水利工程管理条例》第四十五条<br>重新处理会恢复水量，第一次操作仍会记入复盘。</p>',
 btn('insist','保留违规结果')+btn('retry','重新处理','primary','','autofocus'),null);
}
function apply(){
 if(s.request==='priority'){toast('已收到新指令，请操作支渠水闸。');return}
 s.first||='apply';s.request=s.d.spring.feasible?'priority':'keep';go('review');
}
function review(){
 const ok=s.request==='priority',c=s.d.spring;
 screen(bg('plea'));
 dialog(ok?'调度室同意调整顺序':'先保原有轮灌顺序','求水消息已送达　·　解锁第五篇「违法有责」',
 ok?'“查到了，他家正是丘陵一号田。原计划的水够用，我们把这一户调到最前面。”<div class="briefing">新指令　·　支渠先送 1 滴，计入主渠输水量。</div>':
 `“${c.hillNeed>c.capacity?'主渠淤积，本季最多只能送 '+c.capacity+' 滴新水到丘陵。':'新水不够同时保障农田和配件厂。'}暂时不能提前放，先按原计划送水。”<div class="briefing">已答复农户　·　支渠保持关闭</div>`,
 btn('newLaw','查看法典','','book')+btn(ok?'returnPlea':'afterEvent',ok?'按新指令开闸':'前往丘陵','primary'),null);
}


function hill(){
 const l=a(),stored=s.local===l.stock,done=l.hill===5||s.settled;
 const c=s.d.spring;
 const info=done?l.hill===5?'五块梯田都灌上了，去看看配件厂。':`还有 ${5-l.hill} 块田没等到水。`:!stored?`先用秋季蓄水${c.pond?'和塘堰留水':''}灌溉梯田。`:'转动分水槽，让两条支渠同时通水。';
 screen(`${farms(true)}${hud('丘陵梯田 · 轮灌',status(done?l.hill===5?'供水完成':'调度结束':'允许供水')+`　<span id="meter">${l.hill} / 5 块</span>`)}
 <div class="ledger"><h3>${icon('water')}黑龙滩水库</h3>
 <p>水库蓄水<b>${Math.max(0,s.d.autumn.reservoir-s.local)} 滴</b></p>
 <p>塘堰留水<b>${s.local> s.d.autumn.reservoir?0:c.pond} 滴</b></p>
 <p>主渠已送<b>${s.sent} / ${c.capacity} 滴</b></p>
 <p>可调新水<b>${l.newLeft} 滴</b></p>
 <small>${s.request==='accepted'?'已含一号田提前获调的 1 滴':s.d.winter.repairs.includes('canal')?'冬季清淤，输水上限增加 2 滴':c.capacity===1?'主渠淤积，只有 1 滴能通过':'按现有主渠运力安排输水'}</small></div>
 ${!stored?`<button class="reservoir" data-do="release">${gem()}放出蓄水</button>`:''}
 ${bar(info,done?btn('toPlant','前往工厂','primary'):!stored?btn('release','放出蓄水','primary','water'):btn('toBoard','操作分水闸','primary','gate'),back())}`,'terraces');
}
function irrigation(op){
 if(locks)return;
 locks=true;rush(2);const isCanal=op==='canal';q('.proceed').innerHTML='';if(isCanal)$('line').textContent='正在按指令输水…';
 if(isCanal)q('.ledger').innerHTML=`<h3>主渠输水</h3><div class="channel"><div class="stream"></div>${gem()}</div><p id="cap">水正在穿过主渠…</p>`;
 else{q('.reservoir')?.remove();$('line').textContent='蓄水沿着山坡流入梯田…'}
 function one(){
  if(S.fill(s,op)){
    const n=a().hill;green(n-1);$('meter').textContent=`${n} / 5 块`;
    if(isCanal)$('cap').textContent=`已过渠 ${s.sent} 滴　上限 ${s.d.spring.capacity} 滴`;
    else{
      const bs=q('.ledger').querySelectorAll('b');bs[0].textContent=Math.max(0,s.d.autumn.reservoir-s.local)+' 滴';
      if(s.local>s.d.autumn.reservoir)bs[1].textContent='0 滴';
    }
    later(830,one);
  }else if(isCanal&&a().hill<5){
    const mud=a().cap===0;
    q('.channel').classList.add('stuck');tone('bad');$('cap').textContent=mud?'淤积处截住了水':'新水已用尽';
    $('line').textContent='还有 '+(5-a().hill)+' 块梯田缺水。';
    later(1750,()=>{
      s.settled=true;save();locks=false;
      dialog(mud?'有水，渠却送不过来':'最后一股水用完了','丘陵轮灌　·　供水不足',mud?`上游还剩 ${a().newLeft} 滴新水。入冬时没有疏通淤积的主渠，这一季只能通过 ${s.d.spring.capacity} 滴。`:'春灌水量已用尽，剩下的田只能等待下一次来水。',btn('hill','记下缺口','primary'),null);
    });
  }else{
   if(isCanal||a().hill===5)s.settled=true;
   tone('done');go('hill');
  }
 }
 later(330,one);
}
function board(){
 screen(`${bg('hill')}${hud('丘陵梯田 · 分水闸','转动水槽，接通上下两个出口')}
 <div class="control"><div class="inlet">${gem()}主渠</div><div class="grid" id="grid"></div>
 <div class="outlet" id="north">上渠</div><div class="outlet" id="south">下渠</div></div>
 ${bar('浅蓝色表示水已流通',btn('run','开闸送水','primary','gate','id="flowBtn" disabled'),btn('hill','返回','','back')+btn('reset','复位'))}
 <button class="nudge" data-do="hint">提示一格</button>`,'puzzle');
 updateBoard();
}
function updateBoard(i=-1){
 const l=S.trace(s.board);
 $('grid').innerHTML=s.board.map((v,j)=>{
   const dirs=[[1,50,0,'上'],[2,100,50,'右'],[4,50,100,'下'],[8,0,50,'左']].filter(x=>x[0]&v);
   const path=dirs.map(x=>`M50 50 L${x[1]} ${x[2]}`).join('');
   return `<button class="tile ${l.lit.has(j)?'lit':''} ${j===i?'turned':''}" data-do="turn-${j}" aria-label="水槽${j+1}，${dirs.map(x=>x[3]).join('')}${l.lit.has(j)?'，有水':''}"><svg viewBox="0 0 100 100">${[44,38,29,21].map(w=>`<path stroke-width="${w}" d="${path}"/>`).join('')}</svg></button>`;
 }).join('');
 for(const key of ['north','south'])$(key).classList.toggle('lit',l[key]);
 $('flowBtn').disabled=!l.ready;
 $('line').textContent=l.ready?'两条支渠已通，可以开闸了。':`已接通 ${+l.north+ +l.south} / 2 条支渠　·　点击旋转`;
 if(i>=0&&l.ready)tone('done');
 save();
}
function hint(){
 if(S.trace(s.board).ready)return toast('点右下角开闸送水');
 const i=[3,0,1,2,6,7,4,5,8].find(j=>s.board[j]!==S.solved[j]);
 if(i==null)return;
 s.hints++;s.board[i]=S.solved[i];updateBoard(i);q(`[data-do="turn-${i}"]`).classList.add('highlight');
 toast(`已帮你转好第 ${i+1} 格，沿亮起的水路往前接。`);
}
function afterHill(){s.finished=true;go('plant')}
function plant(){
 let l=a(),done=!!s.basic,can=l.extra,finished=done&&!can,none=!l.newLeft&&!done;
 const say=none?'“没水冷却，今天只能先停线了。”':!done?'“把水送到冷却口，第一车配件就能出厂。”':s.extra?'“第二批也装好了，赶得上芒种！”':can?'“追加单获批了，要再开一条线吗？”':'“基本订单齐了，咱们这就送去村里。”';
 const hint=none?'新水已用尽，无法启动生产。':finished?s.extra?'两批配件均已发出':`追加订单${lastOrder()}　·　基本生产完成`:can?'再送 1 滴完成追加单，也可留水。':'把水滴拖入基本生产口';
 const socket=(extra,enabled,on)=>`<button class="socket ${on?'ok':''} ${enabled?'available':''}" data-do="${extra?'extra':'basic'}" id="${extra?'extra':'basic'}">
 <i>${on?icon('check',34):icon(extra?'scroll':'factory',31)}</i><span>${extra?'追加订单':'基本生产'}<small>${on?'已交付':enabled?'入水口 · 1 滴':extra?lastOrder():'无水可调'}</small></span></button>`;
 screen(`${bg('works')}${hud('农机配件厂 · 生产用水',status(finished?'供水完成':none?'新水不足':'允许供水')+`　新水剩余 ${l.newLeft} 滴`)}
 <p class="quote">${say}</p>
 <div class="manifold">${!finished&&!none?`<button data-drag="water" data-do="water" id="source">${gem()}<small>新水</small></button>`:`<div class="gear ${done?'spin':''}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="33" stroke-dasharray="10.37" stroke-width="19"/><circle cx="50" cy="50" r="21" stroke-width="17"/></svg></div>`}
 ${socket(false,!done&&!none,done)}${socket(true,can,s.extra)}</div>
 ${bar(hint,finished||none?btn('settle','前往芒种','primary'):can?btn('settle','保留余水'):btn('basic','供应 1 滴','primary','water'),back())}`,'plant');
}
function supply(which){
 if(locks)return;
 if(!S.fill(s,which))return toast(which==='basic'?'基本生产已完成。':!s.basic?'先保障基本生产。':!a().approved?'没有可执行的追加批复。':'追加供水条件未满足或已经完成。');
 save();plant();tone('done');rush(1.2);
 locks=true;
 const van=document.createElement('div');van.className='van';
 van.innerHTML='<svg width="106" height="50" viewBox="0 0 106 50" fill="#ffedb2"><path d="M3 5H65V39H3ZM70 14H90L103 28V39H70ZM77 18V28H95L87 18Z" fill-rule="evenodd"/><g stroke="#173f36" stroke-width="4"><circle cx="19" cy="40" r="8"/><circle cx="80" cy="40" r="8"/></g></svg>';
 q('.plant').appendChild(van);$('line').textContent='配件装车出发，送往春耕现场…';later(1650,()=>{plant();idle()});
}


const ranks=['岷江守水人','春灌护田人','灌区见习员'];
function facts(){
 const l=a(),d=s.d,c=d.spring,short=s.sent<c.hillNeed&&s.sent===c.capacity,loss=l.lost;
 const reason=loss?'支渠未经调度分走了水，沿线的供水安排被打乱了。':short?'水留在了上游。冬季没来得及清淤，主渠只送过了 '+s.sent+' 滴。':!s.basic||l.hill<5?'春旱时新水少了，现有蓄水和冬修成果没能补足缺口。':s.extra?'八块田都赶上了插秧。多调出的那一滴水，让第二批配件也赶在芒种前出厂。':s.d.order.status==='declined'?'工厂放下了追加的单子。八块田都灌上了，第一车配件也如期进了村。':l.approved?'你留住了余水。八块田如期插秧，春耕需要的配件也已送到。':'最后一滴水用在了基本生产上。八块田里，秧苗已经立稳了。';
 const idea=loss?'下次先把求水消息送到调度室，等新指令。':short?'下次遇到渠道淤积，记得在冬季安排清淤。':!s.basic||l.hill<5?'下次试试修复管网或塘堰，为枯水期多留一滴。':s.extra?'提前蓄的水和冬天修好的工程，今天都派上了用场。':l.approved?'若希望工厂完成追加单，下次可把余水送入第二个入水口。':'想多接一笔订单，冬季要申请追加用水，也要留出一滴余量。';
 const conflict=s.request==='accepted'?'协调后先灌了一号田':s.request==='keep'?'协调后维持了轮灌顺序':'选择了未经调度放水';
 const first=s.first==='direct'?'直接开闸':'提交协调';
 const corrected=s.tried&&!loss;
 return {title:S.endings[l.outcome],rank:ranks[l.outcome],reason,idea,conflict,first,corrected,
 rows:[['农田灌溉',`平原 ${s.plain}/3　丘陵 ${l.hill}/5`],['厂区供水',`基本${s.basic?'完成':'停产'}　追加${lastOrder()}`],['秋季分水',`平原 ${d.autumn.plain} 滴　水库 ${d.autumn.reservoir} 滴`],['冬修工程',repairs()],['冬季申请',d.order.triedDirect?'尝试直接供水，已纠正':d.order.firstAction==='apply'?'首次即申请':'放弃追加'],['春季求水',first+(s.tried?corrected?'，已纠正':'，未纠正':'，首次处理正确')],['分水闸',`旋转 ${s.moves} 次　提示 ${s.hints} 格`],['治水法典',`${l.chapter} / 5 篇`]]};
}
const outcomeArt=()=>['end','ordinary','dry'][a().outcome];
function ending(){
 const l=a(),f=facts(),bad=l.outcome===2;
 screen(`${bg(outcomeArt(),'pan')}${!bad?sparkles([[620,403,105,134,16],[354,525,142,60,15]]):''}
 <article class="final"><small>芒种之前　／　终章</small><h2>${f.title}</h2>
 <p>${f.reason}</p><div class="measure">灌溉 ${l.count} / 8 块　·　法典 ${l.chapter} / 5 篇</div>
 ${btn('report','我的治水记录','primary','scroll')}${btn('book','治水法典','','book')}</article>`,'finale');
 const result={version:1,input:s.d,ending:f.title,rank:f.rank,irrigated:l.count,firstAction:s.first,corrected:f.corrected,conflict:f.conflict,waterLeft:l.newLeft,extra:s.extra,basic:s.basic,codex:l.chapter,hints:s.hints,moves:s.moves};
 set(OUT,JSON.stringify(result));window.dispatchEvent(new CustomEvent('mangzhong:spring-complete',{detail:result}));
}
function showPrint(url,name){
 if(s.stage!=='report'){URL.revokeObjectURL(url);return}
 modal(`<div class="print"><img src="${url}" alt="本局治水记录图片"><div><h2>治水记录</h2><p>下载图片，或长按左侧图片保存。</p><a class="btn primary" href="${url}" download="${name}">下载 PNG</a>${btn('close','返回')}</div></div>`,()=>{hide();setTimeout(()=>URL.revokeObjectURL(url),15000)});
}
function report(){
 const f=facts();
 screen(`${bg(outcomeArt())}<div class="veil"></div><article class="record">
 <div class="recHead"><h2>我的治水记录</h2><span>${f.title}　·　${f.rank}</span></div>
 <div class="rows">${f.rows.map(([k,v])=>`<div><small>${k}</small>${v}</div>`).join('')}</div>
 <p>本季预报为${forecasts[s.d.winter.forecast].title}。农户求水时，你${f.conflict}。${f.idea}</p>
 <div class="configrow">${btn('end','看结局')}${btn('book','完整法典','','book')}${btn('export','保存成绩单','primary','scroll')}${btn('config','再次挑战')}</div></article>`,'results');
}
const law='《四川省都江堰水利工程管理条例》';
chapters[3]={title:'第四篇 · 调水有序',note:'一条渠连着许多田。要服从统一的供水调度，按指令约定的时段和水量操作，不能只看眼前这一户。',ref:law+'第三十二条第二款、第三十五条。'};
chapters[4]={title:'第五篇 · 违法有责',note:'遇到急需用水的情况，可以向管理单位反映。擅自放水扰乱供水秩序，会被责令限期改正，还可能被罚款。个人为 500 至 5,000 元，单位为 2 万至 10 万元。',ref:law+'第二十五条、第三十五条、第四十五条。'};
function codex(index=a().chapter-1){
 const n=a().chapter,c=chapters[index],locked=index>=n;
 const note=[`秋季，给平原 ${s.d.autumn.plain} 滴，给水库 ${s.d.autumn.reservoir} 滴。`,`你在冬天选择了${repairs()}。`,`农机配件厂的追加订单${lastOrder()}。`,'你按指令为三块农田各送了一滴水。',s.tried?'直接开闸会改变下游的供水顺序。':'你选择把农户的请求转交调度室。'][index];
 modal(`<div class="nav">${closeBtn()}</div><div class="folio"><img src="${art('book.png')}" alt="治水法典" class="binding"><article>
 <div class="eyebrow">治水法典　${n} / 5　${locked?'尚未解锁':'灌区普法摘记'}</div><h2>${c.title}</h2>
 ${locked?`<p>${index===3?'依照调度指令完成首次灌溉':'处理农户求水事件'}后解锁。</p>`:
 `<p class="history">${note}</p><p>${c.note}</p><p class="citation">${c.ref.replaceAll('\n','<br>')}<br><a href="https://www.scspc.gov.cn/cwhgg/201912/155765.html" target="_blank" rel="noopener">四川人大网 · 查看条例原文</a></p>`}
 <div class="tabs">${Array.from('一二三四五',(t,i)=>btn('law'+i,t,'icon '+(i===index?'primary':'')+(i>=n?' locked':''),'',`aria-label="第${t}篇"`)).join('')}</div></article></div>`,s.stage==='review'?review:hide,'bookview');
}
function helpText(){
 return {map:assignments[destinations()][1]+'，点击发光地标即可。',gate:'按住红柄往上拖，也可点一下开闸。',request:s.request==='priority'?'调度室已同意，点击支渠闸门送水。':'将求水消息拖到调度室，或先点消息再点调度室。',hill:'先放水库与塘堰的蓄水，再把主渠接到上下两个出口。',board:'水从左边进入，先把左侧的三通转到朝上、下、左。',plant:'把新水拖到亮着的入水口，也能直接点击供水。',plain:'三块田会依次进水，达到水量就自动关闸。',incident:'这次开闸改变了沿线供水，查看后果后可以重新选择。'}[s.stage]||'点击发光的地点，查看调度安排。';
}
function menu(){
 modal(`<div class="midstack"><h2>芒种之前</h2><small>第三幕　·　${origin}　·　${storage?'进度自动保存':'本次只保留当前页面进度'}</small>
 <div class="menuGrid">${btn('close','继续游戏','primary')}${btn('bill','调度簿')}${btn('audio',audioOn?'音效已开':'音效已关')}${btn('config','重新挑战')}${btn('import','导入冬修记录')}${btn('book','治水法典')}</div><small>可导入第二幕结算时保存的春灌记录</small></div>`);
}
function settings(){
 const d=config;
 const choose=(label,items)=>`<div class="pick"><span>${label}</span>${items.map(([cmd,t,on])=>btn(cmd,t,on?'cream':'')).join('')}</div>`;
 const r=d.r,q=4-r,full=d.fixes.length===q;
 const z=full?S.demo(d.r,d.f,d.fixes,d.o):null;
 modal(`<div class="nav">${closeBtn()}</div><div class="midstack setup"><h2>从哪一个春天开始？</h2><small>重选秋冬的决定，原第二幕存档会保留。</small>
 ${choose('秋季蓄水',[['r2','2 滴 · 修两项',r===2],['r3','3 滴 · 修一项',r===3]])}
 ${choose('春季水情',Object.entries(forecasts).map(([k,w])=>['f-'+k,w.title,d.f===k]))}
 ${choose('冬修工程',Object.entries(works).map(([k,w])=>['fix-'+k,w.title,d.fixes.includes(k)]))}
 ${choose('追加订单',[['apply','已提交申请',d.o==='pending'],['decline','已放弃',d.o==='declined']])}
 <small>${full?`新水 ${z.spring.water} 滴　·　丘陵蓄水 ${r+z.spring.pond} 滴　·　过渠上限 ${z.spring.capacity} 滴`:`还需选择 ${q-d.fixes.length} 项冬修工程`}</small>
 <div class="configrow">${btn('import','导入记录')}${btn('same','原局重试')}${btn('start','开始新一局','primary','',full?'':'disabled')}</div></div>`);
}
function configure(){
 config={r:s.d.autumn.reservoir,f:s.d.winter.forecast,fixes:s.d.winter.repairs.slice(),o:s.d.order.status};settings();
}
function setup(cmd){
 if(cmd==='r2'||cmd==='r3'){config.r=+cmd[1];config.fixes=config.fixes.slice(0,4-config.r)}
 else if(cmd.startsWith('fix-')){
   let k=cmd.slice(4),i=config.fixes.indexOf(k);
   if(i>=0)config.fixes.splice(i,1);else{if(config.fixes.length===4-config.r)config.fixes.shift();config.fixes.push(k)}
 }else if(cmd.startsWith('f-'))config.f=cmd.slice(2);
 else if(['apply','decline'].includes(cmd))config.o=cmd==='apply'?'pending':'declined';
 else return;
 settings();
}
function dispatch(cmd){
 if(locks)return;
 idle();tone();
 if(cmd.startsWith('pin-')){
   const k=cmd.slice(4);
   if(k==='desk')return picked==='note'?apply():toast('将农户的求水消息送到这里。');
   return visit(k);
 }
 if(cmd.startsWith('law'))return codex(+cmd.slice(3));
 if(cmd.startsWith('turn-')){
   const i=+cmd.slice(5);s.board[i]=S.rotate(s.board[i]);s.moves++;tone('pipe');updateBoard(i);
   q(`[data-do="${cmd}"]`).focus({preventScroll:true});return;
 }
 const actions={
   next:()=>visit(destinations()),bill,book:()=>codex(),menu,config:configure,close:()=>modalClose?.(),help:()=>toast(helpText(),4600),
   map:()=>go('map'),audio:()=>{audioOn=!audioOn;set('mz.sound',audioOn?'on':'off');menu()},
   load:()=>newGame(incoming,'导入存档'),import:()=>$('file').click(),same:()=>newGame(s.d,origin),
   start:()=>newGame(S.demo(config.r,config.f,config.fixes,config.o),'自选开局'),
   sign:()=>{s.signed=true;go('map');tone('stamp')},lever:raise,afterPlain:()=>go('request'),
   note:()=>{if(s.request==='priority')return toast('请点击支闸执行指令。');picked='note';$('note').classList.add('selected');q('.pin').classList.add('active');toast('点调度室，转交求水请求。')},
   direct,risk,insist:()=>{s.request='insist';go('hill')},retry:()=>{s.request='';go('request')},returnPlea:()=>go('request'),newLaw:()=>codex(4),
   afterEvent:()=>go('hill'),hill:()=>go('hill'),release:()=>irrigation('stock'),toBoard:()=>go('board'),
   reset:()=>{s.board=S.board();updateBoard()},hint,run:()=>{if(!S.trace(s.board).ready)return;s.solved=true;go('hill');irrigation('canal')},
   toPlant:afterHill,water:()=>{picked='water';$('source').classList.add('selected');toast('选择亮起的入水口。')},
   basic:()=>supply('basic'),extra:()=>supply('extra'),settle:()=>{s.visited=true;go('end')},
   report:()=>go('report'),end:()=>go('end'),export:()=>saveReport(facts(),outcomeArt(),art,toast,showPrint)
 };
 if(Object.hasOwn(actions,cmd))actions[cmd]();else setup(cmd);
}
let suppress=0;
stage.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');
 if(!b||b.disabled||(e.detail>0&&performance.now()<suppress))return;
 dispatch(b.dataset.do);
});
stage.addEventListener('pointerdown',e=>{
 const el=e.target.closest('[data-drag]');if(!el||locks||drag||e.button!==0)return;
 const [x,y]=point(e);drag={el,x,y,id:e.pointerId,type:el.dataset.drag,moved:false};
 el.setPointerCapture(e.pointerId);idle();
});
stage.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag,[x,y]=point(e),dx=x-d.x,dy=y-d.y;
 if(Math.hypot(dx,dy)<7&&!d.moved)return;
 d.moved=true;
 if(d.type==='lever'){const f=Math.min(1,Math.max(0,(-dy+dx*.25)/105));opening(f);d.el.dataset.pos=f}
 else if(d.type!=='direct'){d.el.style.translate=dx+'px '+dy+'px';d.el.classList.add('moving');
 if(d.type==='note')q('.pin').classList.add('active')}
});
function finish(e){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;drag=null;if(!d.moved)return;
 suppress=performance.now()+270;const [x,y]=point(e);const valid=e.type==='pointerup';
 d.el.classList.remove('moving');d.el.style.translate='';
 if(d.type==='lever'){
   if(valid&&+d.el.dataset.pos>.57)raise();else{opening(0);d.el.dataset.pos=0;toast('把红柄再往上拉一点。')}
 }else if(valid&&d.type==='note'&&x>686&&x<1080&&y>94&&y<298)apply();
 else if(valid&&d.type==='direct'&&Math.hypot(x-d.x,y-d.y)>32)direct();
 else if(valid&&d.type==='water'){
   const within=['basic','extra'].find(id=>{const r=$(id).getBoundingClientRect();return e.clientX>=r.left-6&&e.clientX<=r.right+6&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8});
   if(within)supply(within);else toast('把水滴放到亮起的圆形入水口。');
 }else if(valid)toast('瞄准山上的调度室，也可以先点请求再点调度室。');
}
stage.addEventListener('pointerup',finish);stage.addEventListener('pointercancel',finish);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!locks){if(modalClose)modalClose();else if(q('.side [data-do="map"]'))go('map');else menu()}});
init();
const queue=['heading','sluice','running','handle','fallow','fields','plea','hill','dust','works','end','ordinary','dry'];
function preload(){if(!queue.length)return;const i=new Image();i.onload=i.onerror=()=>setTimeout(preload,30);i.src=art(queue.shift()+'.webp')}
preload();

})();
