/* 在此目录执行 node pack.cjs，生成可离线打开的单文件春灌游戏。 */
const fs=require('node:fs'),dir=__dirname+'/spring/',read=n=>fs.readFileSync(dir+n,'utf8');
const art={};
for(const n of fs.readdirSync(dir+'art/')){
 const ext=n.split('.').pop(),type={png:'image/png',webp:'image/webp',woff:'font/woff'}[ext];
 if(type)art[n]='data:'+type+';base64,'+fs.readFileSync(dir+'art/'+n).toString('base64');
}
const css=read('style.css').replace(/url\(art\/(.*?)\)/g,(_,n)=>'url('+art[n]+')');
delete art['song.woff'];delete art['song-bold.woff'];
const doc=read('index.html')
 .replace(/<link rel="preload"[^>]*>/g,'')
 .replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>\n<!--\n'+read('art/font-license.txt')+'\n-->')
 .replace(/<script src="(.+?)"><\/script>/g,(_,n)=>'<script>\n'+(n==='winter-data.js'?'window.MZ_ART='+JSON.stringify(art)+';\n':'')+read(n)+'\n</script>');
fs.writeFileSync(__dirname+'/芒种之前-第三幕至终章.html',doc);
