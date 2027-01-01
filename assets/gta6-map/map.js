(() => {
'use strict';
const categories={all:['All locations','#8c8f9b'],kirk:["Kirk’s Skunk Ape",'#ffab40'],banks:['Banks','#64d9a1'],vehicles:['Cars & vehicles','#61baff'],cards:['Collectible cards','#c7a2ff'],secrets:['Secrets','#ff667e'],collectibles:['Other collectibles','#f1cd55'],safes:['Safes','#8de7e2'],activities:['Activities','#e6a1e2']};
const root=document.querySelector('[data-gta6-map]');if(!root)return;
const path=root.dataset.assets||'/assets/gta6-map/';
const NS='http://www.w3.org/2000/svg', initial={x:148,y:176,w:540,h:642};
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const byId=id=>root.querySelector('#'+id);let data=[],labels=[],group='all',query='',area='',cardSet='',cardChoice='',cardRecords=new Map(),cardSourceDate='',cardStatus='loading',bankType='',bankRecords=new Map(),bankMethods=[],bankWanted='',bankNotice='',bankSourceDate='',bankStatus='loading',hide=false,selected=null,limit=40,view={...initial},drag=null,changed=false;
let found=new Set();try{const arr=JSON.parse(localStorage.getItem('gq-gta6-atlas-found-v1')||'[]');if(Array.isArray(arr))found=new Set(arr.filter(x=>typeof x==='string'))}catch{}
// Bank job completion is a separate in-game checklist, not a financial or other real-world record.
let bankCompleted=new Set();try{const arr=JSON.parse(localStorage.getItem('gq-gta6-bank-jobs-v1')||'[]');if(Array.isArray(arr))bankCompleted=new Set(arr.filter(x=>typeof x==='string'&&/^bank-[0-9]+$/.test(x)))}catch{}
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
root.innerHTML=`<div class="map-kicker">GTA 6 • STORY MODE • COMMUNITY ATLAS</div><h2>Explore Leonida</h2><p>Find in-game locations, collectibles and secrets. Zoom, drag the map or search a name. Community game-coordinate grid, not official in-game geometry. Locations may be approximate or mission-dependent.</p><p class="atlas-official-link"><a href="https://www.rockstargames.com/VI/media" target="_blank" rel="noopener noreferrer">Official Rockstar print map &amp; artwork downloads ↗</a> <span>Separate publisher resource; not embedded in this map.</span></p>
<div class="atlas-controls"><label>Search the map<input id="atlas-search" type="search" placeholder="Try Kirk, Skunk Ape, Fleeca or a card…"></label><label>Area<select id="atlas-area"><option value="">All areas</option></select></label><button id="atlas-reset" type="button">Reset filters</button></div><div class="atlas-cats" id="atlas-cats" aria-label="Map category"></div><p class="atlas-pin-note">Choose one category for a clearer map. Numbered circles group nearby locations; click to zoom, or choose an individual location from the list.</p>
<div class="atlas-tip" id="atlas-kirk-tip" hidden><strong>Kirk’s Skunk Ape hunt:</strong> Find a flyer, call Kirk and follow his story-mode markers. After the first encounter, inspect three effigies inside the search area. This filter includes community-reported flyers, sightings and effigy markers; not every pin is required for the quest. <a href="https://www.pcgamer.com/games/grand-theft-auto/gta-6-bigfoot-location-skunk-ape/" target="_blank" rel="noopener noreferrer">Read the walkthrough</a>.<div class="atlas-cats atlas-kirk-filters"><button type="button" data-kirk-query="flyer">Flyers</button><button type="button" data-kirk-query="effigy">Tree effigies</button><button type="button" data-kirk-query="sighting">Sightings</button><button type="button" data-kirk-query="">All Kirk locations</button></div></div>
<section id="atlas-card-browser" class="atlas-card-browser" aria-label="Collectible card finder" hidden><div class="card-browser-intro"><strong>Find a particular collectible</strong><small>Choose the set, then the named card or variant. Results are reported individual pickup spots, not a count of unique cards.</small></div><div class="card-browser-fields"><label>Card set<select id="atlas-card-set"><option value="">All card sets</option></select></label><label>Card / variant<select id="atlas-card-choice"><option value="">All cards and variants</option></select></label></div><button id="atlas-card-clear" type="button">Clear card selection</button><p class="map-mini" id="atlas-card-count" aria-live="polite"></p><div class="card-selection-summary" id="atlas-card-selected" aria-live="polite" hidden></div></section>
<section class="atlas-bank-browser" id="atlas-bank-browser" aria-label="GTA 6 story-mode bank jobs" hidden><div class="bank-browser-intro"><strong>GTA 6 bank jobs · Story mode</strong><small>These are fictional video-game jobs. In-game payout and security figures are estimates only. Story progress and mission conditions can change what is available. The job checklist is separate from found map pins.</small></div><div class="atlas-cats" id="atlas-bank-types" aria-label="Bank job type"></div><p class="map-mini" id="atlas-bank-progress" aria-live="polite"></p><div id="atlas-bank-methods"></div></section>
<div class="atlas-check"><label><input id="atlas-hide" type="checkbox"> Hide found locations</label><span class="map-mini" id="atlas-found">Found: 0</span></div>
<div class="atlas-main" id="atlas-main"><div class="atlas-map"><svg id="atlas-svg" tabindex="0" role="group" aria-label="Interactive community location coordinate grid for the fictional Leonida. Use arrow keys to pan and plus or minus to zoom. Locations also appear in the accessible list." viewBox="148 176 540 642"><rect width="1024" height="1024" fill="#121a24"/><g id="atlas-grid" aria-hidden="true"></g><g id="atlas-labels"></g><g id="atlas-pins"></g></svg><div class="map-tools"><button type="button" id="atlas-in" aria-label="Zoom in">+</button><button type="button" id="atlas-out" aria-label="Zoom out">−</button><button type="button" id="atlas-home" aria-label="Reset map view">⌂</button></div><div class="map-caption"><span>Community coordinate grid · drag to pan</span><a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener noreferrer">Open GTA 6 Map · CC BY 4.0</a></div></div><aside class="atlas-sidebar"><div class="atlas-detail" id="atlas-detail" tabindex="-1" aria-live="polite"><h3>Select a location</h3><p>Click a map pin or pick a location from the list.</p></div><div id="atlas-summary" role="status" aria-live="polite" class="map-summary">Loading map data…</div><ol class="atlas-list" id="atlas-list"></ol><button id="atlas-more" type="button" hidden>Show more locations</button></aside></div>
<div class="atlas-credits">Community location coordinates: <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener noreferrer">Open GTA 6 Map (fbritoferreira and contributors)</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Glitch Quarry groups the reported in-game locations on an original coordinate grid, not a game-map image. For coastline and roads, <a href="https://gta6.fbritoferreira.com/" target="_blank" rel="noopener noreferrer">view the source community atlas</a>. Snapshot 30 December 2026. Card pickup descriptions are selected and reformatted community contributions from the same CC BY 4.0 dataset, not independently verified walkthroughs. Locations, including card pickup spots, are not a count of unique collectibles. No Rockstar screenshots, original map image, real-world addresses or player data are included. GTA and Leonida belong to their respective owners; independent fan tool, not endorsed by Rockstar or Take-Two. Progress is stored on this device only.</div>`;
const svg=byId('atlas-svg'), pins=byId('atlas-pins'), list=byId('atlas-list');
function el(tag,attrs={},text=''){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e}
function cardSetOf(m){return cardRecords.get(m.id)?.set||m.type||'Collectible card'}
function cardNameOf(m){const r=cardRecords.get(m.id);return r?.card_name?(r.variant?r.card_name+' · '+r.variant:r.card_name):m.name}
function cardChoiceOf(m){return cardSetOf(m)+'|'+cardNameOf(m)}
function cardNote(m){return cardRecords.get(m.id)?.description||''}
function cardPinURL(m){return 'https://gta6.fbritoferreira.com/l/'+encodeURIComponent(m.id)+'/'}

function bankRecord(m){return bankRecords.get(m.id)}
function bankKind(m){return bankRecord(m)?.job_type||''}
function bankKindLabel(kind){return kind==='vault'?'Vault job':kind==='teller'?'Teller job':'Unclassified bank marker'}
function filtered(){
 const q=norm(query).split(' ').filter(Boolean);
 const result=data.filter(m=>(group==='all'||group===m.group)&&(!area||m.area===area)&&(!hide||!found.has(m.id))&&
 (group!=='cards'||(!cardSet||cardSetOf(m)===cardSet)&&(!cardChoice||cardChoiceOf(m)===cardChoice))&&(group!=='banks'||!bankType||bankKind(m)===bankType)&&q.every(word=>norm(m.search+(m.group==='cards'?' '+cardSetOf(m)+' '+cardNameOf(m)+' '+cardNote(m):m.group==='banks'?' '+bankKindLabel(bankKind(m))+' '+(bankRecord(m)?.unlock_mission||''):'')).includes(word)));
 return group==='cards'?result.sort((a,b)=>cardSetOf(a).localeCompare(cardSetOf(b))||cardNameOf(a).localeCompare(cardNameOf(b))||a.area.localeCompare(b.area)||a.id.localeCompare(b.id)):result;
}
function clearCardSelection(){cardSet=cardChoice='';byId('atlas-card-set').value='';byId('atlas-card-choice').value=''}
function drawCardSelectors(){
 const active=group==='cards';root.dataset.category=group;byId('atlas-card-browser').hidden=!active;
 if(!active)return;
 const cards=data.filter(m=>m.group==='cards'),sets=[...new Set(cards.map(cardSetOf))].sort((a,b)=>a.localeCompare(b));
 if(cardSet&&!sets.includes(cardSet))cardSet=cardChoice='';
 const options='<option value="">All card sets</option>'+sets.map(set=>'<option value="'+esc(set)+'">'+esc(set)+' ('+cards.filter(m=>cardSetOf(m)===set).length+' spots)</option>').join('');
 const setEl=byId('atlas-card-set');if(setEl.innerHTML!==options)setEl.innerHTML=options;setEl.value=cardSet;
 const choices=new Map();for(const m of cards.filter(m=>!cardSet||cardSetOf(m)===cardSet)){const id=cardChoiceOf(m);if(!choices.has(id))choices.set(id,{label:cardNameOf(m),count:0,set:cardSetOf(m)});choices.get(id).count++}
 if(cardChoice&&!choices.has(cardChoice))cardChoice='';
 const choiceOptions='<option value="">All cards and variants</option>'+[...choices].sort((a,b)=>a[1].label.localeCompare(b[1].label)||a[1].set.localeCompare(b[1].set)).map(([id,c])=>'<option value="'+esc(id)+'">'+esc(c.label)+(cardSet?'':' · '+esc(c.set))+' ('+c.count+' spot'+(c.count===1?'':'s')+')</option>').join('');
 const choiceEl=byId('atlas-card-choice');if(choiceEl.innerHTML!==choiceOptions)choiceEl.innerHTML=choiceOptions;choiceEl.value=cardChoice;
 const known=cards.filter(m=>cardNote(m)).length;
 byId('atlas-card-count').textContent=cards.length+' reported pickup spots · '+(cardStatus==='ready'?known+' with community descriptions':cardStatus==='unavailable'?'Community descriptions unavailable; names and pins remain usable.':'Loading community descriptions…');
 const current=cards.find(m=>m.id===selected),summary=byId('atlas-card-selected');summary.hidden=!current;
 if(current){const checked=guidance?.summary?.(current.id),description=checked||cardNote(current);summary.innerHTML='<strong>'+esc(cardNameOf(current))+'</strong><p>'+esc(description||'Exact pickup description not available')+'</p><small>'+ (checked?'Source checked':description?'Community-reported':'Unverified location')+'</small> <button id="atlas-card-detail-jump" type="button" aria-controls="atlas-detail">View pickup details ↓</button>'}else summary.innerHTML='';

}
const bankFields=[['estimated_take','Estimated in-game payout'],['in_game_security','Reported in-game security'],['unlock_mission','In-game mission unlock'],['in_game_clue','In-game location / prompt']];
function bankSafeSources(raw){if(!Array.isArray(raw)||!raw.length||raw.length>4)return[];return raw.map(source=>{try{const u=new URL(source.url);return u.protocol==='https:'&&!u.username&&!u.password&&typeof source.label==='string'&&source.label.length>0&&source.label.length<=180?{label:source.label,url:u.href}:null}catch{return null}}).filter(Boolean)}
function bankSourceLinks(sources){return '<ul class="bank-source-list">'+sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.label)+' ↗</a></li>').join('')+'</ul>'}
function bankTake(min,max){return Number.isSafeInteger(min)&&Number.isSafeInteger(max)&&min>=0&&max>=min&&max<=1e9?'GTA$'+min.toLocaleString('en-GB')+'–'+max.toLocaleString('en-GB'):'Not confirmed'}
function bankText(value,limit=800){return typeof value==='string'&&value.trim().length>0&&value.length<=limit?value.trim():''}
function bankDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(Date.parse(s)))return false;return new Date(s).toISOString().slice(0,10)===s&&Date.parse(s)<=Date.now()}
function bankPanel(m){
 const r=bankRecord(m);
 if(!r)return '<section class="atlas-bank-detail"><h4>Bank job information</h4><p>Job type, in-game payout, mission unlock and access details have not been verified for this marker.</p></section>';
 return '<section class="atlas-bank-detail" aria-label="Fictional bank job details"><h4>'+esc(bankKindLabel(r.job_type))+' · Story mode</h4><dl>'+bankFields.map(([key,label])=>'<dt>'+esc(label)+'</dt><dd>'+esc(r[key]||'Not confirmed')+'</dd>').join('')+'</dl><p class="map-mini">Source checked '+esc(r.verified_on)+' · estimated in-game values only, not guaranteed.</p>'+bankSourceLinks(r.sources)+'<label class="bank-job-check"><input type="checkbox" data-bank-complete="'+esc(m.id)+'" '+(bankCompleted.has(m.id)?'checked':'')+'> Job completed in my game</label><p class="map-mini">Stored only on this device.</p></section>';
}
function bankMethodPanel(kind){
 const method=bankMethods.find(x=>x.job_type===kind),name=kind==='vault'?'Vault jobs':'Teller jobs';
 return '<details class="bank-method" id="atlas-bank-'+kind+'" '+(bankType===kind?'open':'')+'><summary>'+name+'</summary>'+(method?'<p>'+esc(method.title)+'</p><dl>'+[['unlock','Unlock in game'],['approach','Game mission prompt / mechanic'],['wanted','In-game wanted level'],['completion','Completion in game']].map(([key,label])=>'<dt>'+esc(label)+'</dt><dd>'+esc(method[key]||'Not confirmed')+'</dd>').join('')+'</dl>'+bankSourceLinks(method.sources):'<p>Shared game mechanics have not been confirmed.</p>')+
 '<button data-bank-type="'+kind+'" type="button" aria-pressed="'+(bankType===kind)+'">Show '+name.toLowerCase()+' on map</button></details>';
}
function drawBankSelectors(){
 const active=group==='banks';byId('atlas-bank-browser').hidden=!active;if(!active)return;
 const markers=data.filter(m=>m.group==='banks'),types=[['','All bank jobs'],['teller','Teller jobs'],['vault','Vault jobs']];
 const typeMarkup=types.map(([kind,name])=>'<button data-bank-type="'+kind+'" type="button" aria-pressed="'+(bankType===kind)+'">'+name+' <small>'+markers.filter(m=>!kind||bankKind(m)===kind).length+'</small></button>').join('');const typeNode=byId('atlas-bank-types');if(typeNode.innerHTML!==typeMarkup)typeNode.innerHTML=typeMarkup;
 const completed=markers.filter(m=>bankCompleted.has(m.id)).length;byId('atlas-bank-progress').textContent=completed+' / '+markers.length+' in-game jobs completed'+(bankStatus==='loading'?' · Loading verified details…':bankStatus==='unavailable'?' · Details unavailable; map pins remain usable.':bankSourceDate?' · Sources checked '+bankSourceDate:'');
 const methods=byId('atlas-bank-methods'),markup=(bankNotice?'<p class="map-mini">'+esc(bankNotice)+'</p>':'')+'<p class="bank-wanted">'+esc(bankWanted||'Wanted level depends on the game situation; a zero-star outcome is not guaranteed.')+'</p>'+(bankType?bankMethodPanel(bankType):bankMethodPanel('teller')+bankMethodPanel('vault'));if(methods.dataset.content!==markup){methods.innerHTML=markup;methods.dataset.content=markup;}
}
async function loadBanks(){
 try{
  const response=await fetch(path+'banks.json',{credentials:'omit'});if(!response.ok)throw Error('bank details unavailable');
  const doc=await response.json();if(doc.version!==1||doc.game!=='gta-6'||!bankDate(doc.source_date)||!Array.isArray(doc.entries))throw Error('invalid bank details');
  const ids=new Set(data.filter(m=>m.group==='banks').map(m=>m.id));
  for(const job_type of ['teller','vault']){const method=doc[job_type];if(!method)continue;const sources=bankSafeSources(method.sources),title=bankText(method.title);if(sources.length&&title)bankMethods.push({job_type,title,sources,unlock:bankText(method.unlock),approach:bankText(method.approach),wanted:bankText(method.wanted),completion:bankText(method.completion)})}
  for(const entry of doc.entries){const sources=bankSafeSources(entry.sources);if(!ids.has(entry.id)||bankRecords.has(entry.id)||!['teller','vault'].includes(entry.job_type)||!sources.length||!bankDate(entry.verified_on))continue;const method=bankMethods.find(x=>x.job_type===entry.job_type);const row={id:entry.id,job_type:entry.job_type,sources,verified_on:entry.verified_on,estimated_take:bankTake(entry.take_min,entry.take_max),in_game_security:bankText(entry.security),unlock_mission:method?.unlock||'',in_game_clue:bankText(entry.branch_note)};bankRecords.set(entry.id,row)}
  bankWanted='Wanted level is an in-game mechanic and varies by job and mission progression. A zero-star outcome is not guaranteed.';bankNotice=bankText(doc.notice);bankSourceDate=doc.source_date;bankStatus='ready';
 }catch{bankStatus='unavailable';}
 drawBankSelectors();drawList();const marker=data.find(m=>m.id===selected);if(marker&&marker.group==='banks')showDetail(marker);
}
function cardDetail(m){
 const note=cardNote(m),checked=!!guidance?.has?.(m.id);
 const location='<p class="card-spot">'+(note?esc(note):'The community pin identifies this pickup area, but does not confirm the exact room or object. Use the source pin and investigate in game.')+'</p>'+
 (cardSourceDate?'<p class="map-mini">Community dataset snapshot '+esc(cardSourceDate)+'. Not independently confirmed in game; availability and duplicate pickups may vary.</p>':'<p class="map-mini">Community coordinates, not independently verified in game.</p>');
 return '<section class="atlas-card-detail" aria-label="Card pickup description"><h4>'+(checked?'Card and source pin':'Where to look')+'</h4><p class="card-confidence">'+(checked?'Independent source-checked walkthrough above':note?'Community-reported pickup description':'Exact pickup description not available')+'</p>'+
 '<dl><dt>Card set</dt><dd>'+esc(cardSetOf(m))+'</dd><dt>Card / variant</dt><dd>'+esc(cardNameOf(m))+'</dd><dt>Area</dt><dd>'+esc(m.area||'Leonida')+'</dd></dl>'+
 (checked?'<details class="card-community"><summary>Community-reported pickup description</summary>'+location+'</details>':location)+
 '<p class="map-mini"><a href="'+esc(cardPinURL(m))+'" target="_blank" rel="noopener noreferrer">Open exact community pin ↗</a></p></section>';
}
async function loadCards(){
 try{const response=await fetch(path+'cards.json',{credentials:'omit'});if(!response.ok)throw Error('card descriptions unavailable');const doc=await response.json();if(doc.version!==1||doc.status!=='community-reported'||doc.license!=='CC BY 4.0'||doc.source_url!=='https://github.com/fbritoferreira/gta6'||!Array.isArray(doc.entries))throw Error('invalid card data');const known=new Set(data.filter(m=>m.group==='cards').map(m=>m.id));
 const validDate=typeof doc.source_date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(doc.source_date)&&Number.isFinite(Date.parse(doc.source_date))&&new Date(doc.source_date).toISOString().slice(0,10)===doc.source_date&&Date.parse(doc.source_date)<=Date.now();
 if(!validDate)throw Error('invalid card snapshot date');cardSourceDate=doc.source_date;
 const clean=(v,n)=>typeof v==='string'&&v.length<=n?v.trim():'';
 for(const entry of doc.entries){if(!known.has(entry.id)||cardRecords.has(entry.id))continue;cardRecords.set(entry.id,{set:clean(entry.set,140),card_name:clean(entry.card_name,200),variant:clean(entry.variant,120),description:clean(entry.description,1800)})}
 cardStatus='ready';
 }catch{cardStatus='unavailable';/* Original pin names and location links still work without the supplemental file. */}
 drawCardSelectors();drawList();const marker=data.find(m=>m.id===selected);if(marker&&marker.group==='cards')showDetail(marker);
}
function setView(v){const w=Math.min(initial.w*1.35,Math.max(16,v.w));const h=w*initial.h/initial.w;view={x:Math.min(1024-w*.25,Math.max(-w*.75,v.x)),y:Math.min(1024-h*.25,Math.max(-h*.75,v.y)),w,h};svg.setAttribute('viewBox',Object.values(view).join(' '));drawPins()}
function zoom(f,cx=view.x+view.w/2,cy=view.y+view.h/2){setView({x:cx-(cx-view.x)*f,y:cy-(cy-view.y)*f,w:view.w*f})}
function focusMarker(m){const w=m.group==='cards'?Math.max(72,Math.min(view.w,110)):Math.min(view.w,58),h=w*initial.h/initial.w;setView({x:m.x-w/2,y:m.y-h/2,w})}
function markerColor(m){return categories[m.group][1]}
// Keep the same community coordinates. Measure actual SVG screen scale so circles,
// labels and strokes never balloon when zooming into a tiny world-coordinate window.
function mapScale(){
 const rect=svg.getBoundingClientRect();
 return Math.max(view.w/(rect.width||480),view.h/(rect.height||570));
}
function clusterVisible(items,v,scale,spacing,selectedId){
 const threshold=scale*spacing, buckets=new Map(), groups=[];
 const ordered=items.filter(m=>m.id!==selectedId&&m.x>=v.x&&m.x<=v.x+v.w&&m.y>=v.y&&m.y<=v.y+v.h)
  .sort((a,b)=>a.y-b.y||a.x-b.x||a.id.localeCompare(b.id));
 const key=(x,y)=>x+':'+y;
 for(const m of ordered){
  const gx=Math.floor(m.x/threshold),gy=Math.floor(m.y/threshold);
  let best=null,bestDistance=threshold*threshold;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const group=buckets.get(key(gx+dx,gy+dy));
   if(!group)continue;
   for(const g of group){const d=(m.x-g.x)**2+(m.y-g.y)**2;if(d<bestDistance){best=g;bestDistance=d}}
  }
  if(best){best.members.push(m);continue}
  // Anchors never move when members join, guaranteeing minimum screen separation.
  const g={x:m.x,y:m.y,members:[m]};groups.push(g);
  const cell=key(gx,gy);if(!buckets.has(cell))buckets.set(cell,[]);buckets.get(cell).push(g);
 }
 return groups;
}
let visibleClusters=[];
function drawGrid(scale){
 const grid=byId('atlas-grid');grid.replaceChildren();
 const step=[1,2,5,10,25,50,100].find(n=>n/scale>=88)||100;
 const left=Math.max(0,view.x),right=Math.min(1024,view.x+view.w),top=Math.max(0,view.y),bottom=Math.min(1024,view.y+view.h);
 if(right<left||bottom<top)return;
 const line=(x1,y1,x2,y2)=>el('line',{x1,y1,x2,y2,stroke:'#334557','stroke-width':'1','vector-effect':'non-scaling-stroke',opacity:'.65'});
 for(let x=Math.ceil(left/step)*step;x<=right+1e-8;x+=step)grid.append(line(x,top,x,bottom));
 for(let y=Math.ceil(top/step)*step;y<=bottom+1e-8;y+=step)grid.append(line(left,y,right,y));
}
function drawPins(){
 if(!data.length)return;
 const items=filtered(),scale=mapScale(),r=4.6*scale,spacing=group==='all'?43:34;
 drawGrid(scale);
 const labelNode=byId('atlas-labels'),placedLabels=[];labelNode.replaceChildren();
 for(const l of labels){
  if(l.x<view.x||l.x>view.x+view.w||l.y<view.y||l.y>view.y+view.h)continue;
  if(placedLabels.some(x=>Math.abs(x.x-l.x)<82*scale&&Math.abs(x.y-l.y)<21*scale))continue;
  placedLabels.push(l);
  labelNode.append(el('text',{x:l.x,y:l.y,'font-size':11*scale,'stroke-width':2.2*scale,class:'map-label'},l.name));
 }
 pins.replaceChildren();visibleClusters=[];
 const groups=clusterVisible(items,view,scale,spacing,selected);
 for(const groupEntry of groups){
  const members=groupEntry.members,m=members[0],x=groupEntry.x,y=groupEntry.y;
  if(members.length===1){
   const g=el('g',{class:'map-marker'+(found.has(m.id)?' found':''),transform:'translate('+m.x+' '+m.y+')','data-pin':m.id});
   g.append(el('circle',{r,fill:markerColor(m),stroke:'#0b1018','stroke-width':'1.2','vector-effect':'non-scaling-stroke'}),el('title',{},m.name));pins.append(g);
  }else{
   const color=group==='all'?'#a9b6c8':markerColor(m),size=(members.length>=100?13:members.length>=10?11.8:10.5)*scale;
   const index=visibleClusters.length;visibleClusters.push(members);
   const g=el('g',{class:'map-marker cluster',transform:'translate('+x+' '+y+')','data-cluster':String(index)});
   g.append(el('circle',{r:size,fill:'#19232f',stroke:color,'stroke-width':'1.7','vector-effect':'non-scaling-stroke'}),el('text',{'font-size':(members.length>=100?9:10.5)*scale,class:'pintext'},String(members.length)),el('title',{},members.length+' nearby locations — click to zoom'));
   pins.append(g);
  }
 }
 if(selected){
  const m=items.find(x=>x.id===selected);
  if(m){const g=el('g',{class:'map-marker selected',transform:'translate('+m.x+' '+m.y+')','data-pin':m.id});g.append(el('circle',{r:9.2*scale,fill:'#121a24',stroke:'#ff4865','stroke-width':'2','vector-effect':'non-scaling-stroke'}),el('circle',{r:4.4*scale,fill:markerColor(m),stroke:'#f1f3f6','stroke-width':'1','vector-effect':'non-scaling-stroke'}),el('title',{},m.name));pins.append(g)}
 }
}
function openCluster(members){
 if(!members?.length)return;
 if(view.w>16.1){
  const x=members.reduce((n,m)=>n+m.x,0)/members.length,y=members.reduce((n,m)=>n+m.y,0)/members.length,w=Math.max(16,view.w*.45);
  setView({x:x-w/2,y:y-w*initial.h/initial.w/2,w});return;
 }
 // At maximum zoom, coincident locations must remain individually reachable.
 showDetail(null);
 byId('atlas-detail').innerHTML='<h3>'+members.length+' locations here</h3><p>Pick the exact location you want to inspect.</p><div class="atlas-cluster-members">'+members.map(m=>'<button data-location="'+esc(m.id)+'" type="button">'+esc(m.name)+'<small>'+esc(categories[m.group][0])+' · '+esc(m.area||'Leonida')+'</small></button>').join('')+'</div>';
}
// Load supplemental evidence only for known IDs. Preserve the existing map and progress.
const guidance=window.GQMapGuidance?.create({path,game:'gta-6',onUpdate:()=>{const marker=data.find(m=>m.id===selected);if(marker){showDetail(marker);drawCardSelectors()}}});
function showDetail(m){
 selected=m?.id??null;
 if(!m){byId('atlas-detail').innerHTML='<h3>Select a location</h3><p>Click a pin or pick a search result.</p>';return}
 const note=m.group==='kirk'?'Part of the community-reported Skunk Ape locations. The encounter may depend on story progress.':m.group==='cards'?'The marker represents a reported card location, not necessarily a unique card.':m.group==='vehicles'?'Vehicle spawns may depend on game progress, time and availability.':'Community-reported in-game location; confirm against your game.';
 byId('atlas-detail').innerHTML=`<div class="marker-type">${esc(categories[m.group][0])} · ${esc(m.type)}${m.edition==='ultimate'?' · Ultimate Edition':''}</div><h3>${esc(m.name)}</h3><p>${esc(m.area||'Leonida')} · ${esc(note)}</p>${(m.group==='cards'||m.group==='banks')&&!guidance?.has?.(m.id)?'':guidance?.detail(m.id)||'<div class="map-guidance map-guidance-unverified"><strong>Exact access guidance not yet verified</strong><p>Use the location source; exact entry, height and quest steps are unconfirmed for this marker.</p></div>'}${m.group==='cards'?cardDetail(m):m.group==='banks'?bankPanel(m):''}<div class="detail-actions"><button type="button" data-found="${esc(m.id)}">${found.has(m.id)?'Mark not found':'Mark found'}</button>${m.group==='cards'?'':'<a href="https://gta6.fbritoferreira.com/?id='+encodeURIComponent(m.id)+'" target="_blank" rel="noopener noreferrer">Source location</a>'}</div>`;
}
function drawList(){
 const items=filtered();if(selected&&!items.some(m=>m.id===selected))showDetail(null);
 drawCardSelectors();drawBankSelectors();byId('atlas-summary').textContent=items.length.toLocaleString()+(group==='cards'?' reported pickup spot':' map location')+(items.length===1?'':'s')+' · '+categories[group][0];
 byId('atlas-found').textContent='Found: '+data.filter(m=>found.has(m.id)).length.toLocaleString()+' / '+data.length.toLocaleString();
 byId('atlas-kirk-tip').hidden=!(group==='kirk'||/\b(kirk|ape|bigfoot)\b/.test(norm(query)));
 const listRow=m=>`<li><button type="button" data-location="${esc(m.id)}" style="--dot:${markerColor(m)}" aria-current="${m.id===selected}">${found.has(m.id)?'✓ ':''}${esc(m.name)}<small>${esc(m.type)} · ${esc(m.area||'Leonida')}</small>${group==='cards'?'<small class="card-note-preview">'+esc(cardNote(m)?cardNote(m).slice(0,115)+(cardNote(m).length>115?'…':''):'Exact pickup description unavailable')+'</small>':group==='banks'?'<small>'+esc(bankKindLabel(bankKind(m)))+' · '+esc(bankRecord(m)?.estimated_take||'Payout not confirmed')+(bankCompleted.has(m.id)?' · ✓ Completed':'')+'</small>':''}</button></li>`;
 const listed=items.slice(0,limit);
 list.innerHTML=(group==='banks'&&!bankType?['teller','vault',''].map(kind=>{const rows=listed.filter(m=>bankKind(m)===kind);return rows.length?'<li class="bank-list-heading">'+esc(kind==='vault'?'Vault jobs':kind==='teller'?'Teller jobs':'Unclassified bank markers')+'</li>'+rows.map(listRow).join(''):''}).join(''):listed.map(listRow).join(''))||'<li>No results. Try clearing filters or a shorter search.</li>';
 byId('atlas-more').hidden=limit>=items.length;drawPins();
}
function catButtons(){const counts=Object.fromEntries(Object.keys(categories).map(k=>[k,k==='all'?data.length:data.filter(m=>m.group===k).length]));byId('atlas-cats').innerHTML=Object.entries(categories).map(([id,[label,color]])=>`<button type="button" data-category="${id}" aria-pressed="${group===id}"><span class="dot" style="--dot:${color}"></span>${esc(label)} <small>${counts[id].toLocaleString()}</small></button>`).join('')}
function fit(items){if(!items.length){setView(initial);return}const xs=items.map(x=>x.x),ys=items.map(x=>x.y),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys),w=Math.max(group==='cards'?72:24,(b-a)*1.25,(d-c)*initial.w/initial.h*1.25);setView({x:(a+b-w)/2,y:(c+d-w*initial.h/initial.w)/2,w})}
function select(m){if(!m)return;showDetail(m);focusMarker(m);drawList();
 if(group==='cards'||group==='banks')byId('atlas-detail').scrollIntoView?.({block:'nearest',behavior:'auto'});
}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if('kirkQuery' in b.dataset){group='kirk';bankType='';clearCardSelection();query=b.dataset.kirkQuery;byId('atlas-search').value=query;area='';byId('atlas-area').value='';limit=40;showDetail(null);catButtons();fit(filtered());drawList()}else if(b.dataset.category){group=b.dataset.category;bankType='';clearCardSelection();limit=40;query='';byId('atlas-search').value='';area='';byId('atlas-area').value='';showDetail(null);catButtons();fit(filtered());drawList()}
 else if('bankType' in b.dataset){group='banks';bankType=['teller','vault'].includes(b.dataset.bankType)?b.dataset.bankType:'';limit=40;showDetail(null);catButtons();drawList();fit(filtered())}
 else if(b.dataset.location)select(data.find(m=>m.id===b.dataset.location))
 else if(b.dataset.found){if(found.has(b.dataset.found))found.delete(b.dataset.found);else found.add(b.dataset.found);try{localStorage.setItem('gq-gta6-atlas-found-v1',JSON.stringify([...found]))}catch{};showDetail(data.find(m=>m.id===b.dataset.found));drawList()}
 else if(b.id==='atlas-card-detail-jump'){byId('atlas-detail').scrollIntoView?.({block:'start',behavior:'auto'});byId('atlas-detail').focus?.({preventScroll:true})}
 else if(b.id==='atlas-card-clear'){clearCardSelection();query='';byId('atlas-search').value='';limit=40;showDetail(null);drawList();fit(filtered())}
 else if(b.id==='atlas-more'){limit+=40;drawList()}
 else if(b.id==='atlas-in')zoom(.65)
 else if(b.id==='atlas-out')zoom(1.5)
 else if(b.id==='atlas-home')fit(filtered())
 else if(b.id==='atlas-reset'){group='all';bankType='';clearCardSelection();query=area='';hide=false;byId('atlas-search').value='';byId('atlas-area').value='';byId('atlas-hide').checked=false;showDetail(null);limit=40;catButtons();setView(initial);drawList()}
});
root.addEventListener('change',e=>{const id=e.target.dataset?.bankComplete;if(!id||!bankRecords.has(id))return;if(e.target.checked)bankCompleted.add(id);else bankCompleted.delete(id);try{localStorage.setItem('gq-gta6-bank-jobs-v1',JSON.stringify([...bankCompleted]))}catch{};drawBankSelectors();drawList()});
byId('atlas-card-set').addEventListener('change',e=>{cardSet=e.target.value;cardChoice='';limit=40;showDetail(null);drawList();fit(filtered())});
byId('atlas-card-choice').addEventListener('change',e=>{cardChoice=e.target.value;limit=40;showDetail(null);drawList();fit(filtered());const matches=filtered();if(cardChoice&&matches.length===1)select(matches[0])});
byId('atlas-search').addEventListener('input',e=>{query=e.target.value;limit=40;drawList();fit(filtered())});
byId('atlas-area').addEventListener('change',e=>{area=e.target.value;limit=40;fit(filtered());drawList()});
byId('atlas-hide').addEventListener('change',e=>{hide=e.target.checked;limit=40;drawList()});
svg.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('[data-pin],[data-cluster]'))return;drag={x:e.clientX,y:e.clientY,v:{...view}};changed=false;svg.setPointerCapture(e.pointerId)});
svg.addEventListener('pointermove',e=>{if(!drag)return;const rect=svg.getBoundingClientRect(),scale=Math.max(view.w/rect.width,view.h/rect.height);if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4){changed=true;svg.classList.add('dragging')}setView({x:drag.v.x-(e.clientX-drag.x)*scale,y:drag.v.y-(e.clientY-drag.y)*scale,w:drag.v.w})});
for(const k of ['pointerup','pointercancel'])svg.addEventListener(k,()=>{drag=null;svg.classList.remove('dragging')});
svg.addEventListener('click',e=>{if(changed){changed=false;return}const p=e.target.closest('[data-pin],[data-cluster]');if(!p)return;if(p.dataset.pin)select(data.find(m=>m.id===p.dataset.pin));else openCluster(visibleClusters[Number(p.dataset.cluster)])});
if(typeof ResizeObserver==='function'){new ResizeObserver(()=>drawPins()).observe(svg)}else window.addEventListener('resize',drawPins);
svg.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom(e.deltaY>0?1.32:.76)},{passive:false});
svg.addEventListener('keydown',e=>{const d=view.w*.12;if(e.key==='+'||e.key==='=')zoom(.65);else if(e.key==='-')zoom(1.5);else if(e.key==='ArrowLeft')setView({...view,x:view.x-d});else if(e.key==='ArrowRight')setView({...view,x:view.x+d});else if(e.key==='ArrowUp')setView({...view,y:view.y-d});else if(e.key==='ArrowDown')setView({...view,y:view.y+d});else return;e.preventDefault()});
fetch(path+'locations.json').then(r=>{if(!r.ok)throw Error('map data unavailable');return r.json()}).then(doc=>{if(!Array.isArray(doc.markers))throw Error('bad data');data=doc.markers.filter(m=>categories[m.group]&&m.group!=='all'&&typeof m.id==='string'&&Number.isFinite(m.x)&&Number.isFinite(m.y)).map(m=>({...m,search:norm([m.name,m.type,m.area,categories[m.group][0],m.group==='kirk'?'Kirk skunk ape bigfoot':m.group==='vehicles'?'car cars vehicle':m.group==='cards'?'collectible cards':m.group].join(' '))}));labels=doc.labels||[];const areas=[...new Set(data.map(m=>m.area).filter(Boolean))].sort();byId('atlas-area').innerHTML='<option value="">All areas</option>'+areas.map(a=>`<option value="${esc(a)}">${esc(a)}</option>`).join('');guidance?.load(data.map(m=>m.id));loadCards();loadBanks();catButtons();setView(initial);drawList()}).catch(()=>{byId('atlas-summary').textContent='Map data could not load. Refresh the page to try again.'});
})();
