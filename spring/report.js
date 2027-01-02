
async function saveReport(data,scene,art,notify,show){
 try{
 const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1520;
 const c=canvas.getContext('2d'),pic=new Image();pic.src=art(scene+'.webp');
 await Promise.all([pic.decode(),document.fonts.ready]);
 const cream='#fff4cf',gold='#efd394',jade='#0e342e';
 c.fillStyle=jade;c.fillRect(0,0,1200,1520);
 c.drawImage(pic,0,0,1200,675);
 const fog=c.createLinearGradient(0,0,0,675);fog.addColorStop(0,'#00292019');fog.addColorStop(.4,'#0029200a');fog.addColorStop(1,jade);
 c.fillStyle=fog;c.fillRect(0,0,1200,675);
 c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(30,30,1140,1460);c.lineWidth=1;c.strokeRect(38,38,1124,1444);
 function write(s,x,y,size,color=cream,weight=400,right=false){
  c.fillStyle=color;c.textAlign=right?'right':'left';c.font=`${weight} ${size}px Shu,"Songti SC",serif`;c.fillText(s,x,y);
 }
 function para(str,y){
  let line='';c.font='400 32px Shu,serif';
  for(const ch of str){if(c.measureText(line+ch).width>979&&!'。，、！'.includes(ch)){write(line,94,y,32);y+=54;line=''}line+=ch}
  write(line,94,y,32);return y;
 }
 c.shadowColor='#051f19';c.shadowBlur=12;
 write('芒种之前    /    我的治水记录',91,422,34,gold,700);write(data.title,86,548,100,cream,700);
 write(data.rank,1104,546,38,gold,700,true);c.shadowBlur=0;
 let y=para(data.reason,631);
 data.rows.forEach(([k,v],i)=>{
   const x=i%2?633:94,y=770+109*Math.floor(i/2);
   c.fillStyle='#c9bb7559';c.fillRect(x,y-42,466,1);write(k,x,y,26,gold);write(v,x,y+46,31);
 });
 write('调度札记',94,1234,31,gold,700);para((data.journal||'')+' '+data.idea,1299);
 write('都江堰灌区    ·    秋分水    冬修渠    春护田',94,1435,25,gold);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 show(URL.createObjectURL(blob),'芒种之前-'+data.title+'-治水记录.png');
 }catch{notify('当前浏览器无法保存图片，可截屏保留治水记录。')}
}

