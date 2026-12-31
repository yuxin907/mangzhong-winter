const assert=require('node:assert/strict')
require('./winter/rules.js');
const {start,calculate,forecasts,works}=global.WinterRules
let n=0
for (const f of Object.keys(forecasts)){
 for(const r of [2,3]){
  const keys=Object.keys(works)
  for(let i=0;i<3;i++){
   const s=start(r,f);s.repairs=r===2?keys.filter((k,j)=>j!==i):[keys[i]];
   const {hillNeed,basicNeed,water,capacity,pond,feasible,spare}=calculate(s);
   assert.equal(s.quota,s.repairs.length)
   assert.equal(hillNeed,5-r-pond)
   assert.equal(basicNeed,hillNeed+4)
   assert.equal(capacity,(f==='silt'?1:3)+2*s.repairs.includes('canal'))
   assert.equal(water,(f==='drought'?6:7)+Number(s.repairs.includes('pipe')))
   assert.equal(feasible,water>=basicNeed&&capacity>=hillNeed)
   assert(spare>=0)
   n++
  }
 }
}
console.log(n,'water scenarios pass')
