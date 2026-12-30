(() => {
'use strict';
const categories={all:['All','#a8abb7'],tombs:['Tombs & steles','#f1cb75'],chests:['Legendary chests','#76dca3'],animals:['Legendary animals','#ee9573'],mythical:['Mythical beasts','#d7a2ff'],ostraka:['Ostraka puzzles','#6cc1fa'],viewpoints:['Viewpoints','#99d4e5'],quests:['Quests','#fc7796']};
const root=document.querySelector('[data-odyssey-map]');if(!root)return;
const path=root.dataset.assets||'/assets/odyssey-map/';
const NS='http://www.w3.org/2000/svg', initial={x:0,y:0,w:827,h:776};
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const byId=id=>root.querySelector('#'+id);let data=[],regions={},sources={},group='all',query='',area='',hide=false,selected=null,limit=35,view={...initial},drag=null,changed=false;
let found=new Set();try{const arr=JSON.parse(localStorage.getItem('gq-odyssey-found-v1')||'[]');if(Array.isArray(arr))found=new Set(arr.filter(x=>typeof x==='string'))}catch{}
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
root.innerHTML=`<div class="map-kicker">ASSASSIN’S CREED ODYSSEY • BASE GAME • REGION TRACKER</div><h2>Explore Ancient Greece</h2><p>Choose your objective, search a named game location, or tap a region on the map. Track discoveries as you play.</p>
<div class="odyssey-note"><strong>Regional map, not exact in-game coordinates.</strong> The coastline is a real-world geographic reference. Each numbered pin groups researched in-game locations by region; use the linked walkthrough or the game's map for the actual spot. The starter catalogue is not a full map of the game or its DLCs.</div>
<div class="ody-stats"><div class="ody-stat"><b>22 tombs</b><small>Ancient Stele checklist</small></div><div class="ody-stat"><b>8 legendary hunts</b><small>Daughters of Artemis</small></div><div class="ody-stat"><b id="ody-total">Loading…</b><small>Selected in-game locations</small></div><div class="ody-stat"><b id="ody-progress">0 found</b><small>On this device</small></div></div>
<div class="atlas-controls"><label>Search locations<input id="ody-search" type="search" placeholder="Try Sphinx, Poseidon’s Trident, tomb…"></label><label>Region<select id="ody-area"><option value="">All regions</option></select></label><button id="ody-reset" type="button">Reset filters</button></div><div class="atlas-cats" id="ody-cats" aria-label="Map category"></div>
<div class="atlas-check"><label><input id="ody-hide" type="checkbox"> Hide found locations</label><span id="ody-summary" role="status" aria-live="polite" class="map-summary">Loading location data…</span></div>
<div class="atlas-main"><div class="atlas-map"><svg id="ody-svg" tabindex="0" role="group" aria-label="Regional overview of Greece. Use arrow keys to pan and plus or minus to zoom. Click a numbered region to filter the list." viewBox="0 0 827 776"><image href="${esc(path)}greece.svg" width="827" height="776"/><g id="ody-pins"></g></svg><div class="map-tools"><button type="button" id="ody-in" aria-label="Zoom in">+</button><button type="button" id="ody-out" aria-label="Zoom out">−</button><button type="button" id="ody-home" aria-label="Reset map view">⌂</button></div><div class="map-caption"><span>Approximate region grouping • drag to pan</span><a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener noreferrer">Natural Earth • Public domain</a></div></div><aside class="atlas-sidebar"><div class="atlas-detail" id="ody-detail"><h3>Select a location</h3><p>Explore a region or choose from the checklist.</p></div><ol class="atlas-list" id="ody-list"></ol><button id="ody-more" type="button" hidden>Show more locations</button></aside></div>
<div class="atlas-credits">Glitch Quarry’s independently researched starter list with source links on every entry. No Ubisoft game files or map artwork are used. Map geography: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a> (public domain); region centres are approximate. Assassin’s Creed and associated names are Ubisoft’s, not affiliated or endorsed. Spoilers may appear in quest names. For a full external map, see <a href="https://guides4gamers.com/assassins-creed-odyssey/maps/world-map/" target="_blank" rel="noopener noreferrer">Guides4Gamers</a>. Last checked 30 December 2026.</div>`;
const svg=byId('ody-svg'), pins=byId('ody-pins'), list=byId('ody-list');
function el(tag,attrs={},text=''){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e}
function filtered(){const q=norm(query).split(' ').filter(Boolean);return data.filter(m=>(group==='all'||group===m.group)&&(!area||m.area===area)&&(!hide||!found.has(m.id))&&q.every(word=>m.search.includes(word)))}
function setView(v){const w=Math.min(initial.w*1.35,Math.max(100,v.w));const h=w*initial.h/initial.w;view={x:Math.min(827-w*.25,Math.max(-w*.75,v.x)),y:Math.min(776-h*.25,Math.max(-h*.75,v.y)),w,h};svg.setAttribute('viewBox',Object.values(view).join(' '));drawPins()}
function zoom(f,cx=view.x+view.w/2,cy=view.y+view.h/2){setView({x:cx-(cx-view.x)*f,y:cy-(cy-view.y)*f,w:view.w*f})}
function focusRegion(n){const p=regions[n];if(!p)return;let w=Math.min(view.w,300);setView({x:p.x-w/2,y:p.y-w*initial.h/initial.w/2,w})}
function drawPins(){
 if(!data.length)return;
 pins.replaceChildren();let visible=filtered(),counts={};for(const m of visible)counts[m.area]=(counts[m.area]||0)+1;
 const s=view.w/827,r=Math.max(2.6,15*s);
 for(const [name,count] of Object.entries(counts)){
  const p=regions[name];if(!p)continue;
  const g=el('g',{class:'region-pin'+(area===name?' is-active':''),transform:`translate(${p.x} ${p.y})`,'data-region':name,tabindex:'0',role:'button','aria-label':name+': '+count+' matching locations. Select region.'});
  g.append(el('circle',{r:r+(count>9?2*s:0),fill:group==='all'?'#ad2943':categories[group][1],stroke:'#17202c','stroke-width':Math.max(.4,1*s)}),el('text',{'font-size':Math.max(2,10*s),fill: '#fff'},String(count)),el('title',{},name+' · '+count+' matching entries'));
  pins.append(g);
  if(view.w<420||area===name||Object.keys(counts).length<=12) pins.append(el('text',{x:p.x,y:p.y-r-4*s,'font-size':Math.max(3,14*s),class:'region-label'},name))
 }
}
// Load supplemental evidence only for known IDs. Preserve the existing map and progress.
const guidance=window.GQMapGuidance?.create({path,game:'assassins-creed-odyssey',onUpdate:()=>{const marker=data.find(m=>m.id===selected);if(marker)showDetail(marker)}});
function showDetail(m){
 selected=m?.id??null;if(!m){byId('ody-detail').innerHTML='<h3>Select a location</h3><p>Choose a named location to find its regional hint and linked walkthrough.</p>';return}
 const src=sources[m.source];byId('ody-detail').innerHTML=`<div class="marker-type">${esc(categories[m.group][0])} · ${esc(m.area)}</div><h3>${esc(m.name)}</h3><p>${esc(m.detail)}</p><p class="map-mini">The regional pin is not this item's exact in-game position.</p>${guidance?.detail(m.id)||'<div class="map-guidance map-guidance-unverified"><strong>Exact access guidance not yet verified</strong><p>Use the location source; exact entry, height and quest steps are unconfirmed for this marker.</p></div>'}<div class="detail-actions"><button type="button" data-found="${esc(m.id)}">${found.has(m.id)?'Mark not found':'Mark found'}</button>${src?`<a href="${esc(src[1])}" target="_blank" rel="noopener noreferrer">Location guide ↗</a>`:''}</div>${src?`<p class="map-mini">${esc(src[0])}</p>`:''}<p class="map-mini"><a href="https://maps.tildrix.dev/en/assassins-creed-odyssey/greece" rel="noopener noreferrer" target="_blank">Open external in-game map ↗</a> and search for <strong>${esc(m.name)}</strong>. This is a separate map, not an exact item deep link.</p>`
}
function drawList(){
 const items=filtered();if(selected&&!items.some(m=>m.id===selected))showDetail(null);
 byId('ody-summary').textContent=items.length+' matching location'+(items.length===1?'':'s')+(area?' · '+area:'');
 byId('ody-progress').textContent=data.filter(m=>found.has(m.id)).length+' / '+data.length+' found';
 list.innerHTML=items.slice(0,limit).map(m=>`<li><button type="button" data-location="${esc(m.id)}" style="--dot:${categories[m.group][1]}" aria-current="${m.id===selected}">${found.has(m.id)?'✓ ':''}${esc(m.name)}<small>${esc(m.area)} · ${esc(categories[m.group][0])}</small></button></li>`).join('')||'<li>No results. Clear filters or try a shorter term.</li>';
 byId('ody-more').hidden=limit>=items.length;drawPins();
}
function catButtons(){const counts=Object.fromEntries(Object.keys(categories).map(k=>[k,k==='all'?data.length:data.filter(m=>m.group===k).length]));byId('ody-cats').innerHTML=Object.entries(categories).map(([id,[label,color]])=>`<button type="button" data-category="${id}" aria-pressed="${group===id}"><span class="dot" style="--dot:${color}"></span>${esc(label)} <small>${counts[id]}</small></button>`).join('')}
function select(m){if(!m)return;showDetail(m);focusRegion(m.area);drawList()}
function selectRegion(n){area=n===area?'':n;byId('ody-area').value=area;showDetail(null);limit=35;if(area)focusRegion(area);else setView(initial);drawList()}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.category){group=b.dataset.category;limit=35;showDetail(null);catButtons();drawList()}
 else if(b.dataset.location)select(data.find(m=>m.id===b.dataset.location))
 else if(b.dataset.found){if(found.has(b.dataset.found))found.delete(b.dataset.found);else found.add(b.dataset.found);try{localStorage.setItem('gq-odyssey-found-v1',JSON.stringify([...found]))}catch{};showDetail(data.find(m=>m.id===b.dataset.found));drawList()}
 else if(b.id==='ody-more'){limit+=35;drawList()}
 else if(b.id==='ody-in')zoom(.65)
 else if(b.id==='ody-out')zoom(1.5)
 else if(b.id==='ody-home')setView(initial)
 else if(b.id==='ody-reset'){group='all';query=area='';hide=false;byId('ody-search').value='';byId('ody-area').value='';byId('ody-hide').checked=false;showDetail(null);limit=35;catButtons();setView(initial);drawList()}
});
byId('ody-search').addEventListener('input',e=>{query=e.target.value;limit=35;drawList();if(query.trim()&&filtered().length===1)focusRegion(filtered()[0].area)});
byId('ody-area').addEventListener('change',e=>{area=e.target.value;limit=35;if(area)focusRegion(area);else setView(initial);drawList()});
byId('ody-hide').addEventListener('change',e=>{hide=e.target.checked;limit=35;drawList()});
svg.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('[data-region]'))return;drag={x:e.clientX,y:e.clientY,v:{...view}};changed=false;svg.setPointerCapture(e.pointerId)});
svg.addEventListener('pointermove',e=>{if(!drag)return;const rect=svg.getBoundingClientRect(),scale=Math.max(view.w/rect.width,view.h/rect.height);if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4){changed=true;svg.classList.add('dragging')}setView({x:drag.v.x-(e.clientX-drag.x)*scale,y:drag.v.y-(e.clientY-drag.y)*scale,w:drag.v.w})});
for(const k of ['pointerup','pointercancel'])svg.addEventListener(k,()=>{drag=null;svg.classList.remove('dragging')});
svg.addEventListener('click',e=>{if(changed){changed=false;return}const p=e.target.closest('[data-region]');if(p)selectRegion(p.dataset.region)});
svg.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom(e.deltaY>0?1.32:.76)},{passive:false});
svg.addEventListener('keydown',e=>{const pin=e.target.closest('[data-region]');if(pin&&['Enter',' '].includes(e.key)){e.preventDefault();selectRegion(pin.dataset.region);return}const d=view.w*.12;if(e.key==='+'||e.key==='=')zoom(.65);else if(e.key==='-')zoom(1.5);else if(e.key==='ArrowLeft')setView({...view,x:view.x-d});else if(e.key==='ArrowRight')setView({...view,x:view.x+d});else if(e.key==='ArrowUp')setView({...view,y:view.y-d});else if(e.key==='ArrowDown')setView({...view,y:view.y+d});else return;e.preventDefault()});
fetch(path+'odyssey.json').then(r=>{if(!r.ok)throw Error('map data unavailable');return r.json()}).then(doc=>{if(!Array.isArray(doc.items))throw Error('bad data');regions=doc.regions||{};sources=doc.sources||{};data=doc.items.filter(m=>categories[m.group]&&m.group!=='all'&&regions[m.area]&&sources[m.source]).map(m=>({...m,search:norm([m.name,m.area,m.detail,categories[m.group][0],m.group==='ostraka'?'ainigmata engraving tablet puzzle':m.group==='tombs'?'stele ability point':m.group==='viewpoints'?'synchronization sync fast travel':m.group==='mythical'?'gates atlantis artefact artifact':m.group].join(' '))}));byId('ody-total').textContent=data.length+' entries';byId('ody-area').innerHTML='<option value="">All regions</option>'+Object.keys(regions).sort().map(a=>`<option value="${esc(a)}">${esc(a)}</option>`).join('');guidance?.load(data.map(m=>m.id));catButtons();setView(initial);drawList()}).catch(()=>{byId('ody-summary').textContent='Map data could not load. Refresh the page to try again.'});
})();
