// 操作音与环境音均在本机合成。无声模式和触感可分开设置。
function createFeedback(read,write){
 let ac,main,bed,air,birdTimer,visible=!document.hidden;
 let sound=read('mz.sound')!=='off',buzz=read('mz.buzz')!=='off',airOn=read('mz.ambient')!=='off';
 const mobile=typeof navigator.vibrate==='function';
 const update=()=>{ if(!ac)return;
   const now=ac.currentTime;
   main.gain.setTargetAtTime(sound&&visible ? .76:0,now,.02);
   air.gain.setTargetAtTime(airOn ? .47:0,now,.2);
 };
 function whistle(a,b,start,dur,g,type='sine',dest=main){
  const now=ac.currentTime+start,o=ac.createOscillator(),v=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+dur);
  v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(g,now+.012);v.gain.exponentialRampToValueAtTime(.0001,now+dur);
  o.connect(v);v.connect(dest);o.start(now);o.stop(now+dur+.01);
 }
 function water(length,volume,band,delay=0){
  if(!sound||!ac||!visible)return;
  const src=ac.createBufferSource(),fl=ac.createBiquadFilter(),v=ac.createGain(),now=ac.currentTime+delay;
  src.buffer=bed;src.loop=true;fl.type='bandpass';fl.Q.value=.68;
  fl.frequency.setValueAtTime(band,now);fl.frequency.exponentialRampToValueAtTime(band*.58,now+length);
  v.gain.setValueAtTime(0,now);v.gain.linearRampToValueAtTime(volume,now+Math.min(.15,length*.21));
  v.gain.linearRampToValueAtTime(volume*.65,now+length*.69);v.gain.linearRampToValueAtTime(0,now+length);
  src.connect(fl);fl.connect(v);v.connect(main);src.start(now,Math.random());src.stop(now+length);
 }
 function birds(){
  if(airOn&&sound&&visible&&!document.querySelector('.plant,#overlay:not([hidden])')){
   whistle(2050,3090,0,.16,.023,'sine',air);whistle(2940,2120,.14,.18,.018,'sine',air);
  }
  birdTimer=setTimeout(birds,11000+Math.random()*9500);
 }
 function prime(){
  if(!sound)return;
  try{
   if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)();
    main=ac.createGain();main.connect(ac.destination);air=ac.createGain();air.connect(main);
    bed=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const z=bed.getChannelData(0);
    for(let i=0;i<z.length;i++)z[i]=Math.random()*2-1;
    const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
    src.buffer=bed;src.loop=true;filter.type='lowpass';filter.frequency.value=950;gain.gain.value=.111;
    src.connect(filter);filter.connect(gain);gain.connect(air);src.start();update();birdTimer=setTimeout(birds,3700);
   }
   if(ac.state==='suspended')ac.resume().catch(()=>{});
  }catch{ac=null}
 }
 function hit(name){
  const vib={drop:15,pipe:9,bad:[20,45,28],done:[12,38,22],stone:28,stamp:23,latch:12,mill:24};
  if(mobile&&buzz&&visible&&vib[name])try{navigator.vibrate(vib[name])}catch{}
  if(!sound)return;
  prime();if(!ac)return;
  const one=(...x)=>whistle(...x);
  switch(name){
   case 'pipe':case 'latch':water(.074,.21,1700);one(390,106,0,.094,.095,'triangle');break;
   case 'stamp':water(.175,.38,560);one(142,58,0,.145,.19);break;
   case 'drop':one(405,964,0,.164,.1);one(708,1210,.106,.124,.042);water(.32,.079,2650);break;
   case 'done':one(607,1260,0,.26,.085);one(1265,1370,.096,.42,.034);break;
   case 'bad':one(192,115,0,.254,.144,'triangle');break;
   case 'stone':case 'mill':for(let i=0;i<(name==='mill'?8:4);i++){water(.083,.3,730,i*.089);one(148,82,i*.089,.122,.13,'triangle')}break;
   default:one(430,205,0,.061,.045,'triangle')
  }
 }
 function toggle(which){
  if(which==='audio'){sound=!sound;write('mz.sound',sound?'on':'off')}
  if(which==='ambient'){airOn=!airOn;write('mz.ambient',airOn?'on':'off')}
  if(which==='buzz'){buzz=!buzz;write('mz.buzz',buzz?'on':'off')}
  prime();update();if(which==='buzz'||sound)hit('latch')
 }
 document.addEventListener('visibilitychange',()=>{visible=!document.hidden;update();if(!visible&&ac)ac.suspend().catch(()=>{});else if(visible&&sound&&ac)prime()});
 document.addEventListener('pointerdown',prime,{passive:true});document.addEventListener('keydown',prime);
 return {hit,water,toggle,mobile,get sound(){return sound},get ambient(){return airOn},get buzz(){return buzz}};
}
