function dashboard(host,operator,preview){
const url=preview?'index.html':'voltpilot/index.html'
const mapLink=url+'#stations',planLink=url+'#sim'
const cards=operator?[
 ['Manage slots','Add or remove locations in your inventory.','ManageSlots.jsp'],
 ['Slot directory','Review your registered station addresses.','ViewSlots.jsp']
]:[
 ['Search by city','Find slots in the local booking system.','Search.jsp'],
 ['All slots','Browse registered charging locations.','ViewSlots.jsp'],
 ['Booking history','Review your previous bookings.','BookingHistory.jsp'],
 ['Payment history','See recorded amounts and dates.','PaymentHistory.jsp'],
 ['My profile','Review account and vehicle details.','ViewInformation.jsp'],
 ['Charging help','Ask a question about using the app.','Chatbot.jsp']]
const tools=[['Station map','Search public US listings by city, plug and charging speed.',mapLink],['Overnight simulator','Compare equal sharing with a cost-optimized schedule.',planLink],['Market research','Explore the US apartment charging pilot.',url+'#market']]
const links=preview?tools:cards
host.innerHTML=`<div class="vphero"><div class="vpkicker">${operator?'OPERATOR':'DRIVER'} WORKSPACE ${preview?' · PREVIEW':''}</div>
<h1>${operator?'Plan your site’s power.':'Plan your next charge.'}</h1>
<p>${operator?'Test a shared power limit and see which vehicles could leave undercharged.':'Estimate charging time, compare connectors and find a station along your route.'}</p>
<div class="vpactions"><a href="${operator?planLink:mapLink}">${operator?'Simulate a night':'Find a station'} →</a><a href="${operator?mapLink:planLink}">${operator?'Station map':'Plan overnight'}</a></div>
<svg viewBox="0 0 460 255" aria-hidden="true" fill="none"><defs><linearGradient id="body" x2="0" y2="1"><stop stop-color="#effffe"/><stop offset="1" stop-color="#7ab5b0"/></linearGradient></defs>
<g stroke="#a0f8c4" opacity=".16">${Array.from({length:9},(_,i)=>'<circle cx="258" cy="142" r="'+(46+i*22)+'"/>').join('')}</g>
<ellipse cx="235" cy="210" rx="208" ry="13" fill="#092f36" opacity=".5"/>
<rect x="31" y="49" width="62" height="157" rx="12" fill="#bfff77"/><rect x="40" y="62" width="44" height="54" rx="6" fill="#173740"/><path d="M68 69 50 92h11l-5 16 18-23H63Z" fill="#bfff77"/>
<path d="M92 81C139 83 81 188 135 175" stroke="#102a35" stroke-width="8"/>
<path d="M120 186 114 148Q115 133 133 128L168 120 210 85Q222 76 244 76L296 77Q312 78 330 91L369 122 416 134Q434 140 438 171L430 187 390 191H150Z" fill="url(#body)"/>
<path d="M187 119 219 91Q225 86 245 86H265V119ZM274 86 299 87Q311 89 322 97L351 119H274Z" fill="#103440"/>
<path d="M123 148H149M402 145H425" stroke="#d8ff91" stroke-width="7"/><path d="M213 179H342M272 129V170" stroke="#498e88" stroke-width="3"/>
${[179,376].map(x=>'<circle cx="'+x+'" cy="183" r="31" fill="#102733"/><circle cx="'+x+'" cy="183" r="18" stroke="#aedbd3" stroke-width="6"/><circle cx="'+x+'" cy="183" r="6" fill="#bcfc78"/>').join('')}</svg></div>
<div class="vpcalc"><h2>${operator?'Site capacity check':'Charging time estimate'}</h2>
${(operator?['EV budget (kW)','Ports','Power per port (kW)']:['Battery (kWh)','Current %','Target %','Charger (kW)']).map((t,i)=>'<label>'+t+' <input type="number" required min="'+(!operator&&i===1?0:0.1)+'" step="any" max="'+(!operator&&(i===1||i===2)?100:10000)+'" value="'+(operator?[18,8,7.2]:[75,25,80,7.2])[i]+'"></label>').join('')}
<output aria-live="polite"></output><small>${operator?'Assumes all ports run simultaneously and share power evenly. For planning only.':'Ideal time at constant power. Losses, battery limits and tapering can increase charging time.'}</small></div>
<h2>${preview?'Explore VoltPilot':operator?'Site management':'Driver services'}</h2><div class="vpgrid">${links.map(([t,d,h],i)=>'<a class="vptile" href="'+h+'"><i>0'+(i+1)+'</i><b>'+t+'</b><span>'+d+'</span></a>').join('')}</div>`
function update(){
 const inputs=[...host.querySelectorAll('input')], [a,b,c,d]=inputs.map(x=>+x.value)
 host.querySelector('output').textContent=inputs.some(x=>!x.validity.valid)?'Check the highlighted values.':operator?(!Number.isInteger(b)?'Enter a whole number of ports.':Math.min(a/b,c).toFixed(2)+' kW per port · '+Math.max(0,b*c-a).toFixed(1)+' kW above budget at full demand'):c<=b?'Target already reached.':(a*(c-b)/100).toFixed(1)+' kWh needed · '+Math.ceil(a*(c-b)/100/d*60)+' minutes'
}
host.oninput=update;update()
}
