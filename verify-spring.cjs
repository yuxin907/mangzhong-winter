const assert=require('node:assert/strict')
require('./spring/winter-data.js')
require('./spring/rules.js')
let cases=0,deny=0,finals=[0,0,0]
const S=Spring
for(const r of [2,3])for(const f of ['silt','drought','normal'])for(const fixes of r===2?[['canal','pipe'],['canal','dam'],['pipe','dam']]:[['canal'],['pipe'],['dam']])for(const order of ['pending','declined'])for(const act of ['apply','retry','insist'])for(const keep of [0,1])for(const extra of [false,true])for(const reverse of [false,true]){
 let s=S.fresh(S.demo(r,f,fixes,order)), l=()=>S.ledger(s), row=S.byDrought(s)
 assert(!S.plantField(s,0))
 s.signed=true;s.opened=true
 if(reverse)row.reverse()
 for(const i of row){assert(S.plantField(s,i));assert(!S.plantField(s,i));s=S.migrate(structuredClone(s))}
 assert.equal(l().chapter,4);assert.equal(S.medals(s)[0].won,!reverse)
 s.first=act==='apply'?'apply':'direct'
 s.request=act==='insist'?'insist':s.d.spring.feasible?'priority':'keep';s.tried=act!=='apply'
 if(s.request==='priority')assert(S.fill(s,'advance'))
 const p=S.plan(s,keep)
 if(keep&&p.blocked){deny++;continue}
 s.reserve=keep
 const check=()=>{
   assert(l().cap>=0&&l().newLeft>=0&&l().remaining>=keep&&l().hill<=5)
   assert(l().pondLeft<=l().remaining)
   assert.equal(l().count+s.basic+s.extra+l().lost+l().newLeft+l().remaining,s.d.spring.water+l().stock)
 }
 while(S.fill(s,'stock'))check()
 assert.equal(l().remaining,keep);assert.equal(l().releasable,0)
 assert(!S.fill(s,'canal'));s.solved=true;while(S.fill(s,'canal'))check()
 S.fill(s,'basic');if(extra)S.fill(s,'extra');check()
 if(extra)assert(!S.fill(s,'extra'))
 if(!extra)s.extra=0
 assert.equal(l().chapter,5)
 assert.equal(l().outcome,act==='insist'||!s.d.spring.feasible?2:extra&&p.extra?0:1)
 if(!p.blocked)assert.equal(l().newLeft,p.left-s.extra)
 assert.equal(S.medals(s)[1].won,act==='apply')
 assert.deepEqual(s.fields,row)
 const again=S.rewind(s);assert.equal(again.request,'');assert.equal(again.plain,3);assert.equal(again.local+again.sent+again.extra+again.basic+again.reserve,0)
 assert.deepEqual(again.fields,row);assert.equal(S.ledger(again).chapter,4);assert.equal(S.ledger(again).newLeft,s.d.spring.water-3)
 finals[l().outcome]++;cases++
}
for(const plain of [0,1,2,3]){
 const s=S.fresh(S.demo());s.plain=plain;delete s.fields;delete s.undo;delete s.reserve;delete s.v2;s.stage='plain';s.signed=true
 S.migrate(s);assert.equal(s.fields.length,plain)
 if(plain<3)assert(S.plantField(s,plain))
}
console.log({cases,deny,finals,oldSaves:'pass'})
