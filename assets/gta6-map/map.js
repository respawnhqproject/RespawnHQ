(() => {
'use strict';
const categories={all:['All','#8c8f9b'],kirk:["Kirk’s Skunk Ape",'#ffab40'],banks:['Banks','#64d9a1'],vehicles:['Cars & vehicles','#61baff'],cards:['Collectible cards','#c7a2ff'],secrets:['Secrets','#ff667e'],collectibles:['Other collectibles','#f1cd55'],safes:['Safes','#8de7e2'],activities:['Activities','#e6a1e2']};
const root=document.querySelector('[data-gta6-map]');if(!root)return;
const path=root.dataset.assets||'/assets/gta6-map/';
const NS='http://www.w3.org/2000/svg', initial={x:148,y:176,w:540,h:642};
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const byId=id=>root.querySelector('#'+id);let data=[],labels=[],group='all',query='',area='',hide=false,selected=null,limit=40,view={...initial},drag=null,changed=false;
let found=new Set();try{const arr=JSON.parse(localStorage.getItem('gq-gta6-atlas-found-v1')||'[]');if(Array.isArray(arr))found=new Set(arr.filter(x=>typeof x==='string'))}catch{}
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
root.innerHTML=`<div class="map-kicker">GTA 6 • STORY MODE • COMMUNITY ATLAS</div><h2>Explore Leonida</h2><p>Find in-game locations, collectibles and secrets. Zoom, drag the map or search a name. Community map locations may be approximate or mission-dependent.</p>
<div class="atlas-controls"><label>Search the map<input id="atlas-search" type="search" placeholder="Try Kirk, Skunk Ape, Fleeca or a card…"></label><label>Area<select id="atlas-area"><option value="">All areas</option></select></label><button id="atlas-reset" type="button">Reset filters</button></div><div class="atlas-cats" id="atlas-cats" aria-label="Map category"></div>
<div class="atlas-tip" id="atlas-kirk-tip" hidden><strong>Kirk’s Skunk Ape hunt:</strong> Find a flyer, call Kirk and follow his story-mode markers. After the first encounter, inspect three effigies inside the search area. This filter includes community-reported flyers, sightings and effigy markers; not every pin is required for the quest. <a href="https://www.pcgamer.com/games/grand-theft-auto/gta-6-bigfoot-location-skunk-ape/" target="_blank" rel="noopener noreferrer">Read the walkthrough</a>.<div class="atlas-cats atlas-kirk-filters"><button type="button" data-kirk-query="flyer">Flyers</button><button type="button" data-kirk-query="effigy">Tree effigies</button><button type="button" data-kirk-query="sighting">Sightings</button><button type="button" data-kirk-query="">All Kirk locations</button></div></div>
<div class="atlas-check"><label><input id="atlas-hide" type="checkbox"> Hide found locations</label><span class="map-mini" id="atlas-found">Found: 0</span></div>
<div class="atlas-main"><div class="atlas-map"><svg id="atlas-svg" tabindex="0" role="group" aria-label="Interactive community location coordinate grid for the fictional Leonida. Use arrow keys to pan and plus or minus to zoom. Locations also appear in the accessible list." viewBox="148 176 540 642"><image href="${esc(path)}atlas.svg" x="0" y="0" width="1024" height="1024"/><g id="atlas-labels"></g><g id="atlas-pins"></g></svg><div class="map-tools"><button type="button" id="atlas-in" aria-label="Zoom in">+</button><button type="button" id="atlas-out" aria-label="Zoom out">−</button><button type="button" id="atlas-home" aria-label="Reset map view">⌂</button></div><div class="map-caption"><span>Community coordinate grid · drag to pan</span><a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener noreferrer">Open GTA 6 Map · CC BY 4.0</a></div></div><aside class="atlas-sidebar"><div class="atlas-detail" id="atlas-detail"><h3>Select a location</h3><p>Click a map pin or pick a location from the list.</p></div><div id="atlas-summary" role="status" aria-live="polite" class="map-summary">Loading map data…</div><ol class="atlas-list" id="atlas-list"></ol><button id="atlas-more" type="button" hidden>Show more locations</button></aside></div>
<div class="atlas-credits">Community location coordinates: <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener noreferrer">Open GTA 6 Map (fbritoferreira and contributors)</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Glitch Quarry groups the reported in-game locations on an original coordinate grid, not a game-map image. For coastline and roads, <a href="https://gta6.fbritoferreira.com/" target="_blank" rel="noopener noreferrer">view the source community atlas</a>. Snapshot 30 December 2026. Locations, including card pickup spots, are not a count of unique collectibles. No Rockstar screenshots, original map image, real-world addresses or player data are included. GTA and Leonida belong to their respective owners; independent fan tool, not endorsed by Rockstar or Take-Two. Progress is stored on this device only.</div>`;
const svg=byId('atlas-svg'), pins=byId('atlas-pins'), list=byId('atlas-list');
function el(tag,attrs={},text=''){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e}
function filtered(){const q=norm(query).split(' ').filter(Boolean);return data.filter(m=>(group==='all'||group===m.group)&&(!area||m.area===area)&&(!hide||!found.has(m.id))&&q.every(word=>m.search.includes(word)))}
function setView(v){const w=Math.min(initial.w*1.35,Math.max(16,v.w));const h=w*initial.h/initial.w;view={x:Math.min(1024-w*.25,Math.max(-w*.75,v.x)),y:Math.min(1024-h*.25,Math.max(-h*.75,v.y)),w,h};svg.setAttribute('viewBox',Object.values(view).join(' '));drawPins()}
function zoom(f,cx=view.x+view.w/2,cy=view.y+view.h/2){setView({x:cx-(cx-view.x)*f,y:cy-(cy-view.y)*f,w:view.w*f})}
function focusMarker(m){const w=Math.min(view.w,58),h=w*initial.h/initial.w;setView({x:m.x-w/2,y:m.y-h/2,w})}
function markerColor(m){return categories[m.group][1]}
function drawPins(){
 if(!data.length)return;
 const items=filtered(),s=view.w/540,r=Math.max(.16,5.1*s),cell=Math.max(.6,20*s),buckets=new Map();
 byId('atlas-labels').replaceChildren();for(const l of labels){if(l.x>=view.x-10&&l.x<=view.x+view.w+10&&l.y>=view.y-10&&l.y<=view.y+view.h+10){byId('atlas-labels').append(el('text',{x:l.x,y:l.y,'font-size':Math.max(1.2,8.7*s),class:'map-label'},l.name))}}
 pins.replaceChildren();
 for(const m of items){if(m.x<view.x-r*2||m.x>view.x+view.w+r*2||m.y<view.y-r*2||m.y>view.y+view.h+r*2)continue;const key=Math.floor(m.x/cell)+':'+Math.floor(m.y/cell);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(m)}
 for(const a of buckets.values()){
  const m=a[0];if(a.length===1){const g=el('g',{class:'map-marker'+(m.id===selected?' selected':'')+(found.has(m.id)?' found':''),transform:`translate(${m.x} ${m.y})`,'data-pin':m.id});
  g.append(el('circle',{r,fill:markerColor(m),stroke:'#111820','stroke-width':Math.max(.18,.8*s)}),el('title',{},m.name));pins.append(g)
  }else{const x=a.reduce((n,m)=>n+m.x,0)/a.length,y=a.reduce((n,m)=>n+m.y,0)/a.length;const size=r*(a.length>99?1.9:1.45);const g=el('g',{class:'map-marker cluster',transform:`translate(${x} ${y})`,'data-cluster':x+','+y,'data-first':a[0].id});g.append(el('circle',{r:size,fill:'#a72b45'}),el('text',{'font-size':Math.max(.45,6.8*s),class:'pintext'},String(a.length)));pins.append(g)}
 }
 if(selected){const m=data.find(x=>x.id===selected);if(m&&items.some(x=>x.id===m.id)){const g=el('g',{class:'map-marker selected',transform:`translate(${m.x} ${m.y})`,'data-pin':m.id});g.append(el('circle',{r:r*1.5,fill:'none',stroke:'#fff','stroke-width':Math.max(.15,.55*s)}),el('circle',{r:r*.6,fill:markerColor(m),stroke:'#fff','stroke-width':Math.max(.15,.5*s)}));pins.append(g)}}
}
function showDetail(m){
 selected=m?.id??null;
 if(!m){byId('atlas-detail').innerHTML='<h3>Select a location</h3><p>Click a pin or pick a search result.</p>';return}
 const note=m.group==='kirk'?'Part of the community-reported Skunk Ape locations. The encounter may depend on story progress.':m.group==='cards'?'The marker represents a reported card location, not necessarily a unique card.':m.group==='vehicles'?'Vehicle spawns may depend on game progress, time and availability.':'Community-reported in-game location; confirm against your game.';
 byId('atlas-detail').innerHTML=`<div class="marker-type">${esc(categories[m.group][0])} · ${esc(m.type)}${m.edition==='ultimate'?' · Ultimate Edition':''}</div><h3>${esc(m.name)}</h3><p>${esc(m.area||'Leonida')} · ${esc(note)}</p><div class="detail-actions"><button type="button" data-found="${esc(m.id)}">${found.has(m.id)?'Mark not found':'Mark found'}</button><a href="https://gta6.fbritoferreira.com/?id=${encodeURIComponent(m.id)}" target="_blank" rel="noopener noreferrer">Source location</a></div>`;
}
function drawList(){
 const items=filtered();if(selected&&!items.some(m=>m.id===selected))showDetail(null);
 byId('atlas-summary').textContent=items.length.toLocaleString()+' map location'+(items.length===1?'':'s')+' · '+categories[group][0];
 byId('atlas-found').textContent='Found: '+data.filter(m=>found.has(m.id)).length.toLocaleString()+' / '+data.length.toLocaleString();
 byId('atlas-kirk-tip').hidden=!(group==='kirk'||/\b(kirk|ape|bigfoot)\b/.test(norm(query)));
 list.innerHTML=items.slice(0,limit).map(m=>`<li><button type="button" data-location="${esc(m.id)}" style="--dot:${markerColor(m)}" aria-current="${m.id===selected}">${found.has(m.id)?'✓ ':''}${esc(m.name)}<small>${esc(m.type)} · ${esc(m.area||'Leonida')}</small></button></li>`).join('')||'<li>No results. Try clearing filters or a shorter search.</li>';
 byId('atlas-more').hidden=limit>=items.length;drawPins();
}
function catButtons(){const counts=Object.fromEntries(Object.keys(categories).map(k=>[k,k==='all'?data.length:data.filter(m=>m.group===k).length]));byId('atlas-cats').innerHTML=Object.entries(categories).map(([id,[label,color]])=>`<button type="button" data-category="${id}" aria-pressed="${group===id}"><span class="dot" style="--dot:${color}"></span>${esc(label)} <small>${counts[id].toLocaleString()}</small></button>`).join('')}
function fit(items){if(!items.length){setView(initial);return}const xs=items.map(x=>x.x),ys=items.map(x=>x.y),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys),w=Math.max(24,(b-a)*1.25,(d-c)*initial.w/initial.h*1.25);setView({x:(a+b-w)/2,y:(c+d-w*initial.h/initial.w)/2,w})}
function select(m){if(!m)return;showDetail(m);focusMarker(m);drawList()}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if('kirkQuery' in b.dataset){group='kirk';query=b.dataset.kirkQuery;byId('atlas-search').value=query;area='';byId('atlas-area').value='';limit=40;showDetail(null);catButtons();fit(filtered());drawList()}else if(b.dataset.category){group=b.dataset.category;limit=40;query='';byId('atlas-search').value='';area='';byId('atlas-area').value='';showDetail(null);catButtons();fit(filtered());drawList()}
 else if(b.dataset.location)select(data.find(m=>m.id===b.dataset.location))
 else if(b.dataset.found){if(found.has(b.dataset.found))found.delete(b.dataset.found);else found.add(b.dataset.found);try{localStorage.setItem('gq-gta6-atlas-found-v1',JSON.stringify([...found]))}catch{};showDetail(data.find(m=>m.id===b.dataset.found));drawList()}
 else if(b.id==='atlas-more'){limit+=40;drawList()}
 else if(b.id==='atlas-in')zoom(.65)
 else if(b.id==='atlas-out')zoom(1.5)
 else if(b.id==='atlas-home')fit(filtered())
 else if(b.id==='atlas-reset'){group='all';query=area='';hide=false;byId('atlas-search').value='';byId('atlas-area').value='';byId('atlas-hide').checked=false;showDetail(null);limit=40;catButtons();setView(initial);drawList()}
});
byId('atlas-search').addEventListener('input',e=>{query=e.target.value;limit=40;drawList();fit(filtered())});
byId('atlas-area').addEventListener('change',e=>{area=e.target.value;limit=40;fit(filtered());drawList()});
byId('atlas-hide').addEventListener('change',e=>{hide=e.target.checked;limit=40;drawList()});
svg.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('[data-pin],[data-cluster]'))return;drag={x:e.clientX,y:e.clientY,v:{...view}};changed=false;svg.setPointerCapture(e.pointerId)});
svg.addEventListener('pointermove',e=>{if(!drag)return;const rect=svg.getBoundingClientRect(),scale=Math.max(view.w/rect.width,view.h/rect.height);if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4){changed=true;svg.classList.add('dragging')}setView({x:drag.v.x-(e.clientX-drag.x)*scale,y:drag.v.y-(e.clientY-drag.y)*scale,w:drag.v.w})});
for(const k of ['pointerup','pointercancel'])svg.addEventListener(k,()=>{drag=null;svg.classList.remove('dragging')});
svg.addEventListener('click',e=>{if(changed){changed=false;return}const p=e.target.closest('[data-pin],[data-cluster]');if(!p)return;if(p.dataset.pin)select(data.find(m=>m.id===p.dataset.pin));else if(view.w<=16.1)select(data.find(m=>m.id===p.dataset.first));else{const [x,y]=p.dataset.cluster.split(',').map(Number),w=Math.max(16,view.w*.42);setView({x:x-w/2,y:y-w*initial.h/initial.w/2,w})}});
svg.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom(e.deltaY>0?1.32:.76)},{passive:false});
svg.addEventListener('keydown',e=>{const d=view.w*.12;if(e.key==='+'||e.key==='=')zoom(.65);else if(e.key==='-')zoom(1.5);else if(e.key==='ArrowLeft')setView({...view,x:view.x-d});else if(e.key==='ArrowRight')setView({...view,x:view.x+d});else if(e.key==='ArrowUp')setView({...view,y:view.y-d});else if(e.key==='ArrowDown')setView({...view,y:view.y+d});else return;e.preventDefault()});
fetch(path+'locations.json').then(r=>{if(!r.ok)throw Error('map data unavailable');return r.json()}).then(doc=>{if(!Array.isArray(doc.markers))throw Error('bad data');data=doc.markers.filter(m=>categories[m.group]&&m.group!=='all'&&typeof m.id==='string'&&Number.isFinite(m.x)&&Number.isFinite(m.y)).map(m=>({...m,search:norm([m.name,m.type,m.area,categories[m.group][0],m.group==='kirk'?'Kirk skunk ape bigfoot':m.group==='vehicles'?'car cars vehicle':m.group==='cards'?'collectible cards':m.group].join(' '))}));labels=doc.labels||[];const areas=[...new Set(data.map(m=>m.area).filter(Boolean))].sort();byId('atlas-area').innerHTML='<option value="">All areas</option>'+areas.map(a=>`<option value="${esc(a)}">${esc(a)}</option>`).join('');catButtons();setView(initial);drawList()}).catch(()=>{byId('atlas-summary').textContent='Map data could not load. Refresh the page to try again.'});
})();
