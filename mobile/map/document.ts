import type { Station } from "../driver";
import assets from "./assets.json";

export function mappable(s: Station) {
  return (
    Number.isFinite(s.lat) &&
    Math.abs(s.lat) <= 85.0511 &&
    Number.isFinite(s.lon) &&
    Math.abs(s.lon) <= 180
  );
}

export function selection(data: string, size: number): number[] {
  try {
    const ids = JSON.parse(data);
    if (
      Array.isArray(ids) &&
      ids.length <= size &&
      ids.every((i) => Number.isInteger(i) && i >= 0 && i < size)
    )
      return [...new Set<number>(ids)];
  } catch {
    /* Ignore malformed WebView messages. */
  }
  return [];
}

export function mapDocument(rows: Station[]) {
  // Only validated numbers and binary flags cross into executable HTML.
  const points = rows.flatMap((s, i) =>
    mappable(s) ? [[s.lat, s.lon, i, +!!s.fast, +!!s.sample]] : [],
  );
  return `<!doctype html><html lang="en"><head>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: https://tile.openstreetmap.org">
<style>${assets.css}
body{margin:0;font:14px sans-serif;color:#103f39}
#map{position:absolute;inset:56px 0 0;background:#cadfe5}
.pin{background:#103f39;color:white;display:grid;place-items:center;border-radius:50%;box-shadow:0 2px 6px #0005,inset 0 0 0 2px white;font:bold 16px sans-serif}
.sample{background:#963901}.group{background:#263759}
#roads,#fit,#note{position:absolute;right:10px;top:10px;z-index:999;border:0;background:white;color:#103f39;border-radius:9px;padding:12px;font-weight:bold}
#fit{left:10px;right:auto}body{background:#f4f6ee}#note{top:auto;bottom:25px;max-width:80%}
</style></head><body>
<div id="map"></div><button id="roads">Load OSM streets</button><button id="fit">Reset view</button>
<div id="note" role="status" hidden></div>
<script>${assets.js}</script>
<script>
const pts=${JSON.stringify(points)}, map=L.map('map',{maxZoom:18,minZoom:2,worldCopyJump:true});
map.attributionControl.setPrefix(false);
const land=L.geoJSON(${JSON.stringify(assets.states)},{interactive:false,style:{color:'#93b3a4',weight:1,fillColor:'#e7efe0',fillOpacity:1},attribution:'US Census · 2017'}).addTo(map);
const pins=L.layerGroup().addTo(map);
function fit(){
 if(pts.length) map.fitBounds(pts.map(p=>p.slice(0,2)),{padding:[52,60],maxZoom:13,animate:false});
 else map.setView([39,-98],4);
}
function draw(){
 pins.clearLayers();
 const groups=new Map();
 for(const p of pts){
  const xy=map.latLngToContainerPoint(p.slice(0,2));
  if(xy.x<0||xy.x>map.getSize().x||xy.y<0||xy.y>map.getSize().y)continue;
  const cell=Math.floor(xy.x/54)+','+Math.floor(xy.y/54);
  if(!groups.has(cell))groups.set(cell,[]);
  groups.get(cell).push(p);
 }
 for(const group of groups.values()){
  const p=group[0], multi=group.length>1;
  const label=multi?group.length+' stations':(p[4]?'Sample ':'AFDC ')+(p[3]?'DC fast':'station');
  const icon=L.divIcon({className:'pin '+(multi?'group':p[4]?'sample':''),html:multi?String(group.length):p[3]?'⚡':'•',iconSize:[40,40]});
  const pin=L.marker(p.slice(0,2),{icon,title:label}).addTo(pins);
  const city={'39.96':'Columbus','41.5':'Cleveland','39.1':'Cincinnati'}[p[0]];
  if(!multi&&p[4]&&city)pin.bindTooltip(city,{permanent:true,direction:'bottom',offset:[0,18]});
  pin.getElement().setAttribute('aria-label',label);
  pin.on('click',()=>window.ReactNativeWebView.postMessage(JSON.stringify(group.map(x=>x[2]))));
 }
}
fit();
draw();
map.on('moveend',draw);
document.getElementById('fit').onclick=fit;
new ResizeObserver(()=>map.invalidateSize()).observe(document.getElementById('map'));
const toggle=document.getElementById('roads'), note=document.getElementById('note');
const roads=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap contributors · openstreetmap.org/copyright'});
roads.on('tileerror',()=>{if(map.hasLayer(roads)){note.hidden=false;note.textContent='Street tiles unavailable. Switch to outlines.'}});
toggle.onclick=()=>{
 note.hidden=true;
 if(map.hasLayer(roads)){roads.remove();land.addTo(map);toggle.textContent='Load OSM streets'}
 else{land.remove();roads.addTo(map);toggle.textContent='Use outlines'}
};
</script></body></html>`;
}
