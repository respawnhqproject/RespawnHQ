'use strict';
// Old shared hash links stay valid. Auth and article callbacks must remain intact.
window.GQ_PAGE={kind:document.body.dataset.gqPage||'home',game:document.body.dataset.gqGame||''};
(()=>{
 const u=new URL(location.href),auth=['code','token','token_hash','access_token','refresh_token','provider_token','provider_refresh_token','type','error','error_code','error_description','expires_at','expires_in','token_type'];
 if(u.pathname==='/games/gta-6/'&&['#map','#gta6-map'].includes(u.hash)){location.replace('/games/gta-6/map/#gta6-map');return;}
 if(u.pathname==='/games/assassins-creed-odyssey/'&&['#map','#odyssey-map'].includes(u.hash)){location.replace('/games/assassins-creed-odyssey/locations/#odyssey-map');return;}
 if(u.pathname==='/games/monopoly-go/'&&['#monopoly-calculator','#budget','#cost'].includes(u.hash)){location.replace('/games/monopoly-go/dice-calculator/'+(u.hash==='#monopoly-calculator'?'#monopoly-calculator':u.hash));return;}
 if(!['/','/index.html'].includes(u.pathname)||u.searchParams.has('article')||[...u.searchParams.keys(),...new URLSearchParams(u.hash.slice(1)).keys()].some(k=>auth.includes(k.toLowerCase())))return;
 const game=u.searchParams.get('game'),valid=window.GQ_SEO_GAMES?.includes(game),h=u.hash;
 const routes={'#games':'/games/','#hints':'/guides/','#meta':'/meta/','#news':'/news/','#codes':'/codes/','#community':'/glitches-spots/','#my-quarry':'/my-quarry/','#saved':'/my-quarry/#saved','#quarry-alerts':'/my-quarry/#quarry-alerts'};
 let path=routes[h];
 if(valid){
  const suffix={'#hints':'guides/','#meta':'meta/','#news':'news/','#codes':'codes/'}[h];
  const noMeta=['gta-online','minecraft','roblox','monopoly-go','gta-6','assassins-creed-odyssey'].includes(game),story=['gta-6','assassins-creed-odyssey'].includes(game);
  if(suffix)path='/games/'+game+'/'+((suffix==='meta/'&&noMeta)||(suffix==='codes/'&&story)?'':suffix);
  else if(h==='#community')path='/glitches-spots/?game='+encodeURIComponent(game);
  else if(!h||h==='#games')path='/games/'+game+'/';
 }
 if(path)location.replace(path);
})();
