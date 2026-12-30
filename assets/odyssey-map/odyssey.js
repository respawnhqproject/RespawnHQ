(() => {
'use strict';
const categories={all:['All','#a8abb7'],tombs:['Tombs & steles','#f1cb75'],chests:['Legendary chests','#76dca3'],animals:['Legendary animals','#ee9573'],mythical:['Mythical beasts','#d7a2ff'],ostraka:['Ostraka puzzles','#6cc1fa'],viewpoints:['Viewpoints','#99d4e5'],quests:['Quests','#fc7796']};
const root=document.querySelector('[data-odyssey-map]');if(!root)return;
const path=root.dataset.assets||'/assets/odyssey-map/';
const externalMap='https://maps.tildrix.dev/en/assassins-creed-odyssey/greece';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const byId=id=>root.querySelector('#'+id);let data=[],regions={},sources={},group='all',query='',area='',hide=false,selected=null,limit=35;
let found=new Set();try{const arr=JSON.parse(localStorage.getItem('gq-odyssey-found-v1')||'[]');if(Array.isArray(arr))found=new Set(arr.filter(x=>typeof x==='string'))}catch{}
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
root.innerHTML=`<div class="map-kicker">ASSASSIN’S CREED ODYSSEY • BASE GAME • LOCATION FINDER</div><h2>Find in-game locations</h2><p>Search for a tomb, treasure, puzzle or quest. Filter by game region and category, read the walkthrough, and track discoveries as you play.</p>
<div class="ody-external"><div><strong>Need the exact spot on the game map?</strong><p>Open the independent, game-based Tildrix map in a new tab. Search for a location by name; no approximate pins are shown here.</p></div><a class="ody-external-link" href="${esc(externalMap)}" target="_blank" rel="noopener noreferrer">Open Odyssey game map ↗</a></div>
<div class="ody-stats"><div class="ody-stat"><b>22 tombs</b><small>Ancient Stele checklist</small></div><div class="ody-stat"><b>8 legendary hunts</b><small>Daughters of Artemis</small></div><div class="ody-stat"><b id="ody-total">Loading…</b><small>Selected in-game locations</small></div><div class="ody-stat"><b id="ody-progress">0 found</b><small>On this device</small></div></div>
<div class="atlas-controls"><label>Search locations<input id="ody-search" type="search" placeholder="Try Sphinx, Poseidon’s Trident, tomb…"></label><label>Region<select id="ody-area"><option value="">All regions</option></select></label><button id="ody-reset" type="button">Reset filters</button></div><div class="atlas-cats" id="ody-cats" aria-label="Location category"></div>
<div class="atlas-check"><label><input id="ody-hide" type="checkbox"> Hide found locations</label><span id="ody-summary" role="status" aria-live="polite" class="map-summary">Loading location data…</span></div>
<div class="atlas-main ody-finder-main"><section class="ody-results" aria-label="Matching game locations"><h3>Locations</h3><ol class="atlas-list" id="ody-list"></ol><button id="ody-more" type="button" hidden>Show more locations</button></section><section class="atlas-detail" id="ody-detail" aria-label="Location walkthrough" tabindex="-1"><h3>Select a location</h3><p>Choose a location from the list to see its region, directions and source links.</p></section></div>
<div class="atlas-credits">Glitch Quarry’s independent, source-linked starter guide. Includes all 22 base-game tombs and eight legendary hunts; other categories are selected locations, not a complete checklist or DLC guide. No Ubisoft map artwork or coordinates are reproduced. Spoilers may appear in quest names. Progress is saved on this device. Last checked 30 December 2026.</div>`;
const list=byId('ody-list');
function filtered(){const q=norm(query).split(' ').filter(Boolean);return data.filter(m=>(group==='all'||group===m.group)&&(!area||m.area===area)&&(!hide||!found.has(m.id))&&q.every(word=>m.search.includes(word)))}
// Load supplemental evidence only for known IDs. Preserve existing location IDs and progress.
const guidance=window.GQMapGuidance?.create({path,game:'assassins-creed-odyssey',onUpdate:()=>{const marker=data.find(m=>m.id===selected);if(marker)showDetail(marker)}});
function showDetail(m){
 selected=m?.id??null;if(!m){byId('ody-detail').innerHTML='<h3>Select a location</h3><p>Choose a named location to find its region, walkthrough and external map link.</p>';return}
 const src=sources[m.source];byId('ody-detail').innerHTML=`<div class="marker-type">${esc(categories[m.group][0])} · ${esc(m.area)}</div><h3>${esc(m.name)}</h3><p>${esc(m.detail)}</p>${guidance?.detail(m.id)||'<div class="map-guidance map-guidance-unverified"><strong>Exact access guidance not yet verified</strong><p>Use the location source; exact entry, height and quest steps are unconfirmed for this marker.</p></div>'}<div class="detail-actions"><button type="button" data-found="${esc(m.id)}">${found.has(m.id)?'Mark not found':'Mark found'}</button>${src?`<a href="${esc(src[1])}" target="_blank" rel="noopener noreferrer">Location guide ↗</a>`:''}</div>${src?`<p class="map-mini">${esc(src[0])}</p>`:''}<p class="map-mini"><a href="${esc(externalMap)}" rel="noopener noreferrer" target="_blank">Open external in-game map ↗</a> and search for <strong>${esc(m.name)}</strong>. The external map opens separately; use the exact name to find the marker.</p>`
}
function drawList(){
 const items=filtered();if(selected&&!items.some(m=>m.id===selected))showDetail(null);
 byId('ody-summary').textContent=items.length+' matching location'+(items.length===1?'':'s')+(area?' · '+area:'');
 byId('ody-progress').textContent=data.filter(m=>found.has(m.id)).length+' / '+data.length+' found';
 list.innerHTML=items.slice(0,limit).map(m=>`<li><button type="button" data-location="${esc(m.id)}" style="--dot:${categories[m.group][1]}" aria-current="${m.id===selected}">${found.has(m.id)?'✓ ':''}${esc(m.name)}<small>${esc(m.area)} · ${esc(categories[m.group][0])}</small></button></li>`).join('')||'<li>No results. Clear filters or try a shorter term.</li>';
 byId('ody-more').hidden=limit>=items.length;
}
function catButtons(){const counts=Object.fromEntries(Object.keys(categories).map(k=>[k,k==='all'?data.length:data.filter(m=>m.group===k).length]));byId('ody-cats').innerHTML=Object.entries(categories).map(([id,[label,color]])=>`<button type="button" data-category="${id}" aria-pressed="${group===id}"><span class="dot" style="--dot:${color}"></span>${esc(label)} <small>${counts[id]}</small></button>`).join('')}
function select(m){if(!m)return;showDetail(m);drawList();const detail=byId('ody-detail');detail.focus({preventScroll:true});if(window.matchMedia('(max-width: 850px)').matches)detail.scrollIntoView({block:'nearest'})}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.category){group=b.dataset.category;limit=35;showDetail(null);catButtons();drawList()}
 else if(b.dataset.location)select(data.find(m=>m.id===b.dataset.location))
 else if(b.dataset.found){if(found.has(b.dataset.found))found.delete(b.dataset.found);else found.add(b.dataset.found);try{localStorage.setItem('gq-odyssey-found-v1',JSON.stringify([...found]))}catch{};showDetail(data.find(m=>m.id===b.dataset.found));drawList()}
 else if(b.id==='ody-more'){limit+=35;drawList()}
 else if(b.id==='ody-reset'){group='all';query=area='';hide=false;byId('ody-search').value='';byId('ody-area').value='';byId('ody-hide').checked=false;showDetail(null);limit=35;catButtons();drawList()}
});
byId('ody-search').addEventListener('input',e=>{query=e.target.value;limit=35;drawList()});
byId('ody-area').addEventListener('change',e=>{area=e.target.value;limit=35;drawList()});
byId('ody-hide').addEventListener('change',e=>{hide=e.target.checked;limit=35;drawList()});
fetch(path+'odyssey.json').then(r=>{if(!r.ok)throw Error('map data unavailable');return r.json()}).then(doc=>{if(!Array.isArray(doc.items))throw Error('bad data');regions=doc.regions||{};sources=doc.sources||{};data=doc.items.filter(m=>categories[m.group]&&m.group!=='all'&&regions[m.area]&&sources[m.source]).map(m=>({...m,search:norm([m.name,m.area,m.detail,categories[m.group][0],m.group==='ostraka'?'ainigmata engraving tablet puzzle':m.group==='tombs'?'stele ability point':m.group==='viewpoints'?'synchronization sync fast travel':m.group==='mythical'?'gates atlantis artefact artifact':m.group].join(' '))}));byId('ody-total').textContent=data.length+' entries';byId('ody-area').innerHTML='<option value="">All regions</option>'+Object.keys(regions).sort().map(a=>`<option value="${esc(a)}">${esc(a)}</option>`).join('');guidance?.load(data.map(m=>m.id));catButtons();drawList()}).catch(()=>{byId('ody-summary').textContent='Location data could not load. Refresh the page or use the external game map.'});
})();
