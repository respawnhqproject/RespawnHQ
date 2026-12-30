/* Public map guidance supplement. No auth, tracking, player data, or map-coordinate changes. */
(() => {
'use strict';
const fields=[['exact_location','Where exactly'],['access_route','How to reach it'],['vertical_route','Stairs, height & movement'],['prerequisites','Before you go']];
const idPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const text=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n?s.trim():'';
function validDate(s){
 if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
 const when=Date.parse(s+'T00:00:00Z');
 return Number.isFinite(when)&&new Date(when).toISOString().slice(0,10)===s&&when<=Date.now();
}
function validSource(s){
 try{const u=new URL(s.url),label=text(s.label,180);if(!label||u.protocol!=='https:'||u.username||u.password||u.href.length>2048)return null;return {label,url:u.href}}catch{return null}
}
function normalize(row){
 const id=text(row?.id||row?.marker_id,120);
 if(!idPattern.test(id)||!validDate(row.verified_on)||!Array.isArray(row.sources)||row.sources.length>4)return null;
 const sources=row.sources.map(validSource);
 if(!sources.length||sources.some(s=>!s))return null;
 const entry={id,verified_on:row.verified_on,sources};
 for(const [key] of fields){if(row[key]!==undefined&&row[key]!==null&&row[key]!==''){const value=text(row[key],700);if(!value)return null;entry[key]=value}}
 return fields.some(([key])=>entry[key])?entry:null;
}
function create({path,game,onUpdate}){
 const rows=new Map();
 let ready=false;
 const insert=(raw,allowed)=>{for(const r of raw){const item=normalize(r);if(!item||!allowed.has(item.id))continue;const prior=rows.get(item.id);if(!prior||prior.verified_on<=item.verified_on)rows.set(item.id,item)}};
 async function load(allowedIds){
  const allowed=new Set(allowedIds);
  try{
   const response=await fetch(path+'guidance.json',{credentials:'omit'});
   if(response.ok){const doc=await response.json();if(doc.version===1&&Array.isArray(doc.entries))insert(doc.entries,allowed);}
  }catch{/* Map remains fully usable even if the optional supplemental file is unavailable. */}
  ready=true;onUpdate?.();
  // Disabled by default. Only activate after the explicit public read-only view is approved and
  // a release supplies a fixed public config with the publishable key. Never reuse visitor auth.
  const config=window.GQMapGuidanceRemote;
  if(config?.enabled!==true||!['gta-6','assassins-creed-odyssey'].includes(game)||typeof config.publishableKey!=='string'||!config.publishableKey.startsWith('sb_publishable_'))return;
  try{
   const url=new URL('https://xipaygbkztdazfaairal.supabase.co/rest/v1/map_guidance_public');
   url.searchParams.set('select','marker_id,exact_location,access_route,vertical_route,prerequisites,sources,verified_on');
   url.searchParams.set('game_slug','eq.'+game);
   // Stable ordered chunks, bounded by the current map ID count. Commit only after
   // every page completes successfully; a partial feed never replaces the local snapshot.
   url.searchParams.set('order','marker_id.asc');
   const publicRows=[], seen=new Set(), pageSize=500;
   for(let offset=0;offset<allowed.size;){
    const limit=Math.min(pageSize,allowed.size-offset);
    url.searchParams.set('offset',String(offset));url.searchParams.set('limit',String(limit));
    const response=await fetch(url.href,{headers:{apikey:config.publishableKey},credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw Error('public guidance unavailable');
    const page=await response.json();
    if(!Array.isArray(page)||page.length>limit)throw Error('invalid public guidance page');
    for(const row of page){
     const id=row?.marker_id;
     if(!allowed.has(id)||seen.has(id))throw Error('unknown or duplicate public guidance marker');
     seen.add(id);publicRows.push(row);
    }
    if(page.length<limit)break;
    offset+=page.length;
   }
   insert(publicRows,allowed);onUpdate?.();
  }catch{/* Unavailable feed uses checked-in guidance only. */}
 }
 function detail(id){
  const item=rows.get(id);
  if(!item)return '<div class="map-guidance map-guidance-unverified"><strong>'+(!ready?'Checking walkthrough guidance…':'Exact access guidance not yet verified')+'</strong><p>'+(!ready?'Loading the optional source-checked hints.':'Use the existing location/source link to investigate in game. Exact entry, height and quest steps are not confirmed for this marker.')+'</p></div>';
  return '<section class="map-guidance" aria-label="Source-checked walkthrough guidance"><h4>How to get there</h4><dl>'+fields.filter(([key])=>item[key]).map(([key,label])=>'<dt>'+esc(label)+'</dt><dd>'+esc(item[key])+'</dd>').join('')+'</dl><p class="map-guidance-date">Source checked <time datetime="'+esc(item.verified_on)+'">'+esc(item.verified_on)+'</time> · in-game conditions may vary.</p><ul class="map-guidance-sources">'+item.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.label)+' ↗</a></li>').join('')+'</ul></section>';
 }
 return {load,detail,has:id=>rows.has(id),summary:id=>{const x=rows.get(id);return x&&(x.exact_location||x.access_route||x.vertical_route||x.prerequisites)||''}};
}
window.GQMapGuidance=Object.freeze({create});
})();
