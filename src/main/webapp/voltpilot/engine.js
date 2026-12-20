// Integer tenths of kWh. Each one-hour interval has its own power budget.
function plan(cars,limit,prices,smart){
 const n=cars.length,H=prices.length,end=n+H+1,g=Array.from({length:end+1},()=>[]),flow=cars.map(()=>prices.map(()=>0))
 function edge(a,b,q,c){
 let x={b,q,c},y={b:a,q:0,c:-c};x.r=y;y.r=x;g[a].push(x);g[b].push(y);return y}
 let links=cars.map(([a,d,k],i)=>{
 edge(0,i+1,k*10,0)
 return prices.map((_,t)=>t>=a&&t<d?edge(i+1,n+1+t,72,0):null)})
 prices.forEach((p,t)=>edge(n+1+t,end,limit*10,p))
 if(smart){
 while(true){
 let dist=g.map(()=>Infinity),prev=[],queue=[0];dist[0]=0
 for(let a of queue)for(let e of g[a])if(e.q&&dist[e.b]>dist[a]+e.c){
 dist[e.b]=dist[a]+e.c;prev[e.b]=e;queue.push(e.b)}
 if(!prev[end])break
 let q=Infinity
 for(let b=end;b;b=prev[b].r.b)q=Math.min(q,prev[b].q)
 for(let b=end;b;b=prev[b].r.b){prev[b].q-=q;prev[b].r.q+=q}
 }
 links.forEach((row,i)=>row.forEach((x,t)=>flow[i][t]=x?.q||0))
 }else{
 let left=cars.map(x=>10*x[2])
 for(let t=0;t<H;t++){
 let budget=limit*10
 while(budget){
 let before=budget
 for(let i=0;i<n&&budget;i++)if(links[i][t]&&left[i]&&flow[i][t]<72){left[i]--;flow[i][t]++;budget--}
 if(before===budget)break
 }
 }
 }
 let sum=a=>a.reduce((x,y)=>x+y,0),loads=prices.map((_,t)=>sum(flow.map(r=>r[t]))/10),short=cars.map((c,i)=>(10*c[2]-sum(flow[i]))/10)
 return {flow,loads,short,cost:sum(loads.map((x,t)=>x*prices[t]))/100,ready:short.filter(x=>!x).length,total:sum(loads)}
}
