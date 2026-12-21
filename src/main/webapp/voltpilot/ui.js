const $=id=>document.getElementById(id),range=n=>Array.from({length:n},(_,i)=>i),time=t=>String((18+t)%24).padStart(2,'0')+':00',money=x=>'$'+x.toFixed(2)
let cars,csv
function reset(){cars=[[0,4,22],[0,12,26],[0,14,32],[0,13,27],[1,15,35],[3,11,20],[4,14,18],[5,15,24]];['cap','peak','low'].forEach(id=>$(id).value=$(id).defaultValue);render()}
function select(i,j){return '<select aria-label="Port '+(i+1)+(j?' departure':' arrival')+'">'+range(16).filter(t=>j?t>cars[i][0]:t<cars[i][1]).map(t=>'<option value="'+t+'" '+(t===cars[i][j]?'selected':'')+'>'+time(t)+'</option>').join('')+'</select>'}
function render(){
 $('rows').innerHTML=cars.map((c,i)=>'<tr><td>P'+(i+1)+'<td>'+select(i,0)+'<td>'+select(i,1)+'<td><input aria-label="Energy for port '+(i+1)+'" type=number min=1 max=150 value='+c[2]+'><td></td><td></td><td><button aria-label="Remove port '+(i+1)+'" '+(cars.length===1?'disabled':'')+'>×</button>').join('')
 $('add').disabled=cars.length>=24;compute()
}
function compute(){
 const cap=+$('cap').value,prices=range(15).map(t=>+(t>=5&&t<12?$('low'):$('peak')).value)
 const a=plan(cars,cap,prices,false),b=plan(cars,cap,prices,true),same=Math.abs(a.total-b.total)<.01
 $('metrics').innerHTML=[['Ready by departure',b.ready+' / '+cars.length,a.ready+' with equal sharing'],['Energy delivered',b.total.toFixed(1),'kWh of '+cars.reduce((s,c)=>s+c[2],0)+' requested'],['Energy cost',money(b.cost),money(a.cost)+' equal sharing'],['Peak power',Math.max(...b.loads).toFixed(1),'kW of '+cap+' available']].map(([l,v,d])=>'<div>'+l+'<b>'+v+'</b><small>'+d+'</small></div>').join('')
 $('limit').textContent=cap+' kW limit'
 $('chart').innerHTML=prices.map((p,t)=>'<div class=hour style="background:'+(t>=5&&t<12?'#f0faf6':'white')+'" title="'+time(t)+' · optimized '+b.loads[t]+' kW · equal '+a.loads[t]+' kW">'+[b,a].map((s,i)=>'<span style="background:'+(i?'#b1c3d2':'#00866b')+';height:'+100*s.loads[t]/cap+'%"></span>').join('')+'<small>'+time(t).slice(0,2)+'</small></div>').join('')
 $('message').textContent=(same?'Modeled savings at equal energy delivery are '+money(Math.max(0,a.cost-b.cost))+'.':'Energy delivered differs by '+Math.abs(b.total-a.total).toFixed(1)+' kWh. Compare shortfalls before costs.')+(b.ready<cars.length?' Unmet requests remain. Check the table below.':' All optimized requests met.')
 $('hours').innerHTML='<table><tr><th>Start<th>¢/kWh<th>Equal kW<th>Optimized kW'+prices.map((p,t)=>'<tr><td>'+time(t)+'<td>'+p+'<td>'+a.loads[t]+'<td>'+b.loads[t]).join('')+'</table>'
 cars.forEach((c,i)=>[a,b].forEach((s,j)=>{let td=$('rows').rows[i].cells[4+j];td.textContent=s.short[i]?s.short[i]+' kWh short':'Ready';td.className=s.short[i]?'warn':'ok'}))
 csv=['Port,Arrival,Departure,Requested kWh,Hour starting,Rate cents per kWh,Equal kWh,Optimized kWh',...cars.flatMap(([x,y,k],i)=>prices.map((p,t)=>[i+1,time(x),time(y),k,time(t),p,a.flow[i][t]/10,b.flow[i][t]/10].join(',')))].join('\n')
}
document.onchange=e=>{
 let v=e.target
 if(v.type==='number')v.value=Math.max(+v.min,Math.min(+v.max,Math.round(+v.value)))
 let tr=v.closest('tr')
 if(tr){cars[tr.sectionRowIndex][v.closest('td').cellIndex-1]=+v.value;if(v.tagName==='SELECT')return render()}
 compute()
}
$('rows').onclick=e=>{if(e.target.tagName==='BUTTON'){cars.splice(e.target.closest('tr').sectionRowIndex,1);render()}}
$('add').onclick=()=>{cars.push([0,14,20]);render();$('rows').lastElementChild.scrollIntoView({block:'nearest'})}
$('reset').onclick=reset
$('download').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='VoltPilot-simulation.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
reset()
