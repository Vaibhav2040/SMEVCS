const panels={sim:'lab',market:'report',stations:'finder'}
for(const id in panels)$(id).onclick=()=>show(id)
function show(id){
 for(const k in panels){$(panels[k]).hidden=k!==id;$(k).classList.toggle('on',id===k)}
 if(id==='stations'){if(!started)startMap();else map?.invalidateSize()}
}
let started=false,map,layer,records=[],matches=[],page=0
const safe=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function startMap(){
 started=true
 $('finder').innerHTML=`<h1>Find a charging station</h1><p>Public station listings from the <a href="https://afdc.energy.gov/stations/">U.S. Alternative Fuels Data Center</a>. Check the network for current access, prices and availability.</p>
 <label>State <select id=state></select></label><label>Search <input id=place style="width:190px" type=search placeholder="City, ZIP or station" value=Dayton></label>
 <label>Plug <select id=plug><option value="">All connectors</option><option value=J1772>J1772</option><option value=J1772COMBO>CCS1</option><option value=TESLA>Tesla / NACS</option><option>CHADEMO</option></select></label>
 <label><input style="width:auto" type=checkbox id=fast> DC fast only</label>
 <p id=count role=status></p><div id=tiles style="height:clamp(290px,48vh,510px);border-radius:16px"></div>
 <small id=hint>Teal markers indicate DC fast charging. Blue markers show other stations. Select a circle to explore.</small>
 <div id=results></div><button id=more hidden>Show more</button>`
 $('state').innerHTML='AK AL AR AZ CA CO CT DC DE FL GA HI IA ID IL IN KS KY LA MA MD ME MI MN MO MS MT NC ND NE NH NJ NM NV NY OH OK OR PA PR RI SC SD TN TX UT VA VT WA WI WV WY'.split(' ').map(s=>'<option>'+s+'</option>').join('')
 $('state').value='OH'
 if(window.L){
 map=L.map('tiles',{preferCanvas:true,scrollWheelZoom:false}).setView([39.76,-84.19],11)
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).on('tileerror',()=>$('hint').textContent='Some map tiles are unavailable. Use the station list below.').addTo(map)
 layer=L.layerGroup().addTo(map);map.on('moveend',markers)
 }else{$('tiles').hidden=true;$('hint').textContent='Map unavailable. Use the results below.'}
 $('state').onchange=()=>{$('place').value='';loadState()}
 for(const k of ['place','plug','fast'])$(k).oninput=filter
 $('more').onclick=append
 loadState()
}
const cache={}
async function loadState(){
 const s=$('state').value
 records=[];filter();$('count').textContent='Loading '+s+'…'
 try{
 if(!cache[s]){
 const response=await fetch('stations/'+s+'.json')
 if(response.ok&&response.headers.get('content-type')?.includes('json'))cache[s]=await response.json()
 else{
 const data=await fetch('https://developer.nlr.gov/api/alt-fuel-stations/v1.json?api_key=DEMO_KEY&fuel_type=ELEC&country=US&access=public&status=E&limit=all&state='+s)
 if(!data.ok)throw Error()
 cache[s]=(await data.json()).fuel_stations.filter(x=>x.latitude&&x.longitude).map(x=>'station_name street_address city zip latitude longitude ev_connector_types ev_dc_fast_num ev_level2_evse_num ev_network access_days_time ev_pricing date_last_confirmed restricted_access'.split(' ').map(k=>x[k]||''))
 }
 }
 if(s!==$('state').value)return
 records=cache[s];filter()
 }catch{if(s===$('state').value)$('count').textContent='Station data unavailable. Choose another state or reload to retry.'}
}
function filter(){
 const q=$('place').value.trim().toLowerCase(),p=$('plug').value
 matches=records.filter(r=>(!q||r.slice(0,4).join(' ').toLowerCase().includes(q))&&(!p||r[6].includes(p))&&(!$('fast').checked||r[7]>0))
 $('count').textContent=matches.length.toLocaleString()+' matches in '+$('state').value+(matches.length?' · Listed stations, not live occupancy':' · Try clearing filters')
 $('results').replaceChildren();page=0;append()
 if(map&&matches.length){map.closePopup();map.fitBounds(matches.map(r=>[r[4],r[5]]),{padding:[27,27],maxZoom:15,animate:false})}
 markers()
}
function card(r){
 return '<b>'+safe(r[0])+'</b><br>'+safe([r[1],r[2],$('state').value,r[3]].join(' '))+'<br>'+safe(r[9])+' · '+safe((r[6]||[]).join(', '))+'<br>DC fast '+(Number(r[7])||0)+' · Level 2 '+(Number(r[8])||0)+'<br>'+safe(r[10]||'Hours unknown')+(r[13]?' · Restricted access':'')+'<br>'+safe(r[11]||'Pricing unknown')+'<br>Confirmed '+safe(r[12]||'date unavailable')+' · <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(r[4]+','+r[5])+'">Directions ↗</a>'
}
function markers(){
 if(!map)return
 layer.clearLayers()
 const cells=new Map()
 for(const r of matches){
 const point=L.latLng(r[4],r[5]);if(!map.getBounds().contains(point))continue
 const pt=map.latLngToContainerPoint(point),key=map.getZoom()>=17?r:Math.floor(pt.x/38)+'/'+Math.floor(pt.y/38)
 if(!cells.has(key))cells.set(key,[])
 cells.get(key).push(r)
 }
 for(const group of cells.values()){
 const r=group[0],multi=group.length>1
 const pin=L.circleMarker([r[4],r[5]],{radius:multi?14:8,color:'white',weight:2,fillOpacity:1,fillColor:multi?'#183544':r[7]?'#00866b':'#346ccc'}).addTo(layer)
 if(multi)pin.bindTooltip(group.length+' stations').on('click',()=>map.setView(pin.getLatLng(),map.getZoom()+2))
 else pin.bindPopup(card(r))
 }
}
function append(){
 for(const r of matches.slice(page,page+12)){
 const block=document.createElement('section');block.innerHTML=card(r)
 if(map){const b=document.createElement('button');b.style.float='right';b.textContent='Locate';b.onclick=()=>{const pt=[r[4],r[5]];map.setView(pt,17,{animate:false});L.popup().setLatLng(pt).setContent(card(r)).openOn(map);$('tiles').scrollIntoView({block:'center'})};block.prepend(b)}
 $('results').append(block)
 }
 page+=12;$('more').hidden=page>=matches.length
}
function route(){
 const page=location.hash.slice(1)
 show(Object.hasOwn(panels,page)?page:'sim')
}
window.addEventListener('hashchange',route)
for(const id in panels)$(id).onclick=()=>{if(location.hash==='#'+id)show(id);else location.hash=id}
route()
