const fs=require('node:fs'),assert=require('node:assert/strict')
const plan=Function(fs.readFileSync(__dirname+'/../src/main/webapp/voltpilot/engine.js','utf8')+';return plan')()
let seed=377
const rnd=n=>((seed=seed*16807%2147483647)%n)
assert.deepEqual(plan([[0,2,5]],7,[32,12],true).loads,[0,5])
for(let j=0;j<500;j++){
 const cars=Array.from({length:rnd(24)+1},()=>{let a=rnd(15);return [a,a+1+rnd(15-a),1+rnd(120)]})
 const prices=Array.from({length:15},()=>rnd(50)),limit=1+rnd(100)
 const x=plan(cars,limit,prices,true),y=plan(cars,limit,prices,false)
 assert(x.total+.001>=y.total)
 if(Math.abs(x.total-y.total)<.01)assert(x.cost<=y.cost+.001)
 for(const s of [x,y]){
 assert(s.loads.every(q=>q>=0&&q<=limit))
 assert(s.short.every(q=>q>=0))
 s.flow.forEach((row,i)=>row.forEach((q,t)=>assert(q>=0&&q<=72&&(!q||(t>=cars[i][0]&&t<cars[i][1])))))
 }
}
console.log('Passed tariff test and 500 seeded charging scenarios')
