
const assert=require('node:assert/strict'),root=require('node:fs').existsSync(__dirname+'/spring/rules.js')?'./spring/':'./season3/dist/';
require(root+'winter-data.js');require(root+'rules.js');
const S=Spring;
let totals=[0,0,0],runs=0;
for(let rs of [2,3])for(let f of ['normal','drought','silt'])for(let repairs of rs===2?[['canal','dam'],['pipe','dam'],['canal','pipe']]:[['canal'],['pipe'],['dam']])for(let order of ['pending','declined'])for(let event of ['apply','corrected','insist'])for(let more of [false,true]){
 let winter=WinterRules.start(rs,f);Object.assign(winter,{repairs,chapter:3,order,firstAction:order==='pending'?'apply':'decline'});
 let d=WinterRules.spring(winter),s=S.fresh(d);
 assert.deepEqual(s.d,d);assert(!S.fill(s,'plain'));assert(!S.fill(s,'extra'));
 s.signed=true;
 const checked=()=>{let a=S.ledger(s);assert(a.newLeft>=0&&a.cap>=0&&a.count<=8);assert.equal(a.newLeft+a.count+s.basic+s.extra+a.lost,d.spring.water+s.local)};
 function fill(k){let i=0;while(S.fill(s,k)){checked();assert(++i<6)}return i}
 assert.equal(fill('plain'),3);s.first=event==='apply'?'apply':'direct';s.tried=s.first==='direct';s.request=event==='insist'?'insist':d.spring.feasible?'priority':'keep';
 assert.equal(fill('advance'),+(event!=='insist'&&d.spring.feasible));
 fill('stock');assert.equal(fill('canal'),0);s.solved=true;fill('canal');fill('basic');if(more)fill('extra');checked();
 const l=S.ledger(s),ok=event!=='insist'&&d.spring.feasible;
 const expected=!ok?2:more&&order==='pending'&&d.spring.spare>0?0:1;
 assert.equal(l.outcome,expected,JSON.stringify(s));assert.equal(l.chapter,5);
 ++totals[l.outcome];runs++;
}
const b=S.board();assert(!S.trace(b).ready);
for(let i=0;i<9;i++)for(let n=0;n<4&&b[i]!==S.solved[i];n++)b[i]=S.rotate(b[i]);
assert(S.trace(b).ready);assert.equal(S.trace(b).lit.size,9);
for(let v of [null,{}, {...S.demo(),autumn:{plain:4,reservoir:2}}, {...S.demo(),winter:{forecast:'drought',repairs:['canal','canal']}}])assert.throws(()=>S.input(v));
const forged=S.demo();forged.spring.water=99;assert.equal(S.input(forged).spring.water,8);
console.log(runs,'cases passed.',S.endings,totals,'Board and invalid input checks passed.');

