const initialHomepageURL=new URL(location.href);
const db=window.supabase?.createClient('https://xipaygbkztdazfaairal.supabase.co','sb_publishable_xKyaxk--DT7qfX46SFpO9A_nEW3GDcJ');const $=id=>document.getElementById(id);let role='',data={},game='',mode='',user=null;let requestedGame=new URLSearchParams(location.search).get('game');const requestedHash=location.hash;let pendingArticle=readArticleRequest(initialHomepageURL),activeArticle=null;const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const empty=s=>`<div class="empty">${esc(s)}</div>`;const safe=u=>{try{let x=new URL(u);return ['https:','http:'].includes(x.protocol)?x.href:''}catch{return ''}};const link=u=>safe(u)?`<a href="${esc(safe(u))}" target="_blank" rel="noopener noreferrer">Source ↗</a>`:'';const img=u=>safe(u)?`<img loading="lazy" src="${esc(safe(u))}" alt="">`:'';const card=(title,body,tag='',extra='')=>`<article class="panel"><div class="tag">${esc(tag)}</div><h3>${esc(title)}</h3><p>${esc(body)}</p>${extra}</article>`;function modal(html){cancelPendingArticle(true);clearActiveArticle();const dialog=$('modal');dialog.classList?.remove('entity-modal');dialog.removeAttribute('aria-labelledby');$('modalbody').innerHTML=html;dialog.showModal()}document.querySelector('.close').onclick=()=>$('modal').close();
$('modal').addEventListener('close',()=>{const dialog=$('modal');if(!dialog.open){clearActiveArticle();dialog.classList?.remove('entity-modal');dialog.removeAttribute('aria-labelledby')}});
function validArticleId(id){return typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)}
function isPublishedNews(post){return !!(post&&validArticleId(post.id)&&post.status==='published'&&Number.isFinite(Date.parse(post.published_at))&&Date.parse(post.published_at)<=Date.now())}
function hasAuthCallback(url){
 const authKeys=['code','token','token_hash','access_token','refresh_token','provider_token','provider_refresh_token','type','error','error_code','error_description','expires_at','expires_in','token_type'];
 const fragment=new URLSearchParams(url.hash.slice(1));
 return [...url.searchParams.keys(),...fragment.keys()].some(key=>authKeys.includes(key.toLowerCase()));
}
function readArticleRequest(url){
 if(!['/','/index.html'].includes(url.pathname)||!['','#news'].includes(url.hash)||hasAuthCallback(url))return null;
 const ids=url.searchParams.getAll('article');
 return ids.length===1&&validArticleId(ids[0])?{id:ids[0].toLowerCase(),href:url.href}:null;
}
function removeArticleQuery(request){
 if(!request)return;
 const url=new URL(location.href),original=new URL(request.href),ids=url.searchParams.getAll('article');
 if(url.origin!==original.origin||url.pathname!==original.pathname||hasAuthCallback(url)||ids.length!==1||ids[0].toLowerCase()!==request.id)return;
 url.searchParams.delete('article');
 try{history.replaceState(history.state,'',url.href)}catch{} // A failed history update must not break the dialog.
}
function cancelPendingArticle(cleanURL=false){const request=pendingArticle;pendingArticle=null;if(cleanURL)removeArticleQuery(request)}
function clearActiveArticle(){
 const current=activeArticle;activeArticle=null;
 if(!current)return;
 $('modal').removeAttribute('aria-labelledby');
 // A shared article is one-shot; avoid navigating back into an already-dismissed dialog.
 if(current.request&&location.href===current.request.href)removeArticleQuery(current.request);
}
// Standalone public SEO snapshots are additional links. Keep ID-based live article links and
// bookmarks unchanged, including articles first published after this release.
function articleSnapshotLink(id){
 const p=validArticleId(id)?window.GQ_SEO_ROUTES?.[id.toLowerCase()]:null;
 return typeof p==='string'&&/^(news|guides)\/[a-z0-9-]+\/$/.test(p)?'<a class="snapshot-link" href="/'+esc(p)+'">Full article page ↗</a>':'';
}
function articleShareURL(id){const url=new URL('https://glitchquarry.com/');url.searchParams.set('article',id.toLowerCase());url.hash='news';return url.href}
function openArticle(id,request=null){
 if(!validArticleId(id))return false;
 const post=(data.news_posts||[]).find(p=>isPublishedNews(p)&&p.id.toLowerCase()===id.toLowerCase());
 if(!post)return false;
 const url=articleShareURL(post.id);
 modal(`<h2 id="article-dialog-title">${esc(post.title)}</h2>${img(post.image_url)}<p>${esc(post.summary)}</p><div class="article-share"><label for="article-share-url">Share this article</label><div class="article-share-controls"><input type="url" id="article-share-url" readonly value="${esc(url)}"><button type="button" id="article-share-copy">Copy link</button></div><p id="article-share-status" role="status" aria-live="polite"></p></div><pre>${esc(post.body)}</pre>${link(post.source_url)} ${articleSnapshotLink(post.id)}`);
 const dialog=$('modal'),state={request};
 activeArticle=state;dialog.setAttribute('aria-labelledby','article-dialog-title');
 const field=$('article-share-url'),status=$('article-share-status');
 $('article-share-copy').onclick=async()=>{
  status.textContent='';
  try{
   if(!navigator.clipboard||typeof navigator.clipboard.writeText!=='function')throw new Error('Clipboard unavailable');
   await navigator.clipboard.writeText(url);
   if(activeArticle===state&&dialog.open)status.textContent='Article link copied.';
  }catch{
   if(activeArticle!==state||!dialog.open)return;
   field.focus();field.select();
   status.textContent='Link selected. Copy it manually.';
  }
 };
 return true;
}
function openPendingArticle(feedReady){
 if(!feedReady||!pendingArticle)return false;
 const request=pendingArticle;pendingArticle=null;
 if(location.href!==request.href||$('modal').open)return false;
 return openArticle(request.id,request);
}
// Intentional page interactions take priority over a pending automatic article open.
document.addEventListener('click',event=>{if(pendingArticle&&event.target.closest?.('a,button,select,input'))cancelPendingArticle(true)},true);
document.addEventListener('change',event=>{if(pendingArticle&&event.target.closest?.('select,input'))cancelPendingArticle(true)},true);
window.addEventListener('hashchange',()=>cancelPendingArticle(true));
window.addEventListener('popstate',()=>cancelPendingArticle());
// Latest 10 plus a month/year archive, independent of search and shared links.
const NEWS_PAGE_SIZE=10;
let archiveLimit=NEWS_PAGE_SIZE,archiveMonth='',newsContext=null;
const articleCard=p=>card(p.title,p.summary,p.category,img(p.image_url)+`<button data-post="${esc(p.id)}">Read more</button> <button data-save="news_post_id:${esc(p.id)}">Save</button> ${articleSnapshotLink(p.id)}`);
const publicationMonth=p=>new Date(p.published_at).toISOString().slice(0,7);
const monthLabel=key=>new Date(key+'-01T00:00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
function renderNews(){
 const context=JSON.stringify([game,mode]);
 if(context!==newsContext){newsContext=context;archiveMonth='';archiveLimit=NEWS_PAGE_SIZE}
 const posts=filtered('news_posts').filter(p=>isPublishedNews(p)&&p.category!=='guide').sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at)||a.id.localeCompare(b.id));
 const latest=posts.slice(0,NEWS_PAGE_SIZE),older=posts.slice(NEWS_PAGE_SIZE);
 $('posts').innerHTML=latest.map(articleCard).join('')||empty('No published articles yet. Check back after the first content update.');
 $('news-guide-link').setAttribute('data-guide-game',game);
 $('news-count').textContent=posts.length?`Showing latest ${latest.length} of ${posts.length} articles`:'';
 const counts=new Map();
 for(const post of older){const key=publicationMonth(post);counts.set(key,(counts.get(key)||0)+1)}
 if(archiveMonth&&!counts.has(archiveMonth)){archiveMonth='';archiveLimit=NEWS_PAGE_SIZE}
 const selector=$('archive-month');
 const markup='<option value="">Choose a month…</option>'+[...counts].map(([key,count])=>`<option value="${esc(key)}">${esc(monthLabel(key))} (${count})</option>`).join('');
 if(selector.innerHTML!==markup)selector.innerHTML=markup;
 selector.value=archiveMonth;
 $('news-archive').hidden=older.length===0;
 const selected=archiveMonth?older.filter(p=>publicationMonth(p)===archiveMonth):[];
 const visible=selected.slice(0,archiveLimit);
 $('archive-posts').innerHTML=visible.map(articleCard).join('');
 $('archive-count').textContent=archiveMonth?`Showing ${visible.length} of ${selected.length} older articles from ${monthLabel(archiveMonth)}`:'Choose a month to browse older articles.';
 $('news-more').hidden=visible.length>=selected.length;
 $('news-less').hidden=!archiveMonth;
}
$('archive-month').onchange=e=>{archiveMonth=e.target.value;archiveLimit=NEWS_PAGE_SIZE;renderNews()};
$('news-more').onclick=()=>{
 archiveLimit+=NEWS_PAGE_SIZE;renderNews();
 if($('news-more').hidden)$('news-less').focus();
};
$('news-less').onclick=()=>{
 archiveMonth='';archiveLimit=NEWS_PAGE_SIZE;renderNews();
 $('archive-month').scrollIntoView({block:'nearest'});$('archive-month').focus();
};
// Hints & Tips: a guide-only public directory, independent of global META mode.
let guideGame='';
const expandedGuideGames=new Set();
const HINTS_PREVIEW_SIZE=3;
function isStoryGuideGame(slug){return ['gta-6','assassins-creed-odyssey'].includes(slug)}
// Guide/utility/popularity boards are not comparable gameplay META.
function isGuideOnlyGame(slug){return ['gta-online','minecraft','roblox','monopoly-go','gta-6','assassins-creed-odyssey'].includes(slug)}
function metaListsFor(slug){return (data.tier_lists||[]).filter(t=>t.game_slug===slug&&(!t.status||t.status==='published'))}
function hasGameMeta(slug){if(isGuideOnlyGame(slug))return false;const ids=new Set(metaListsFor(slug).map(t=>t.id));return (data.tier_entries||[]).some(e=>ids.has(e.tier_list_id))}
function guideStrategyMarkup(slug){
 if(!isGuideOnlyGame(slug))return '';
 const groups=metaListsFor(slug).map(t=>{const entries=(data.tier_entries||[]).filter(e=>e.tier_list_id===t.id).sort((a,b)=>a.sort_order-b.sort_order);
 return entries.length?`<section class="guide-strategy-list"><h4>${esc(t.title)}</h4><p>${esc(t.summary||'')}</p><div class="guide-strategy-buttons">${entries.map(e=>`<button data-entry="${esc(e.id)}">${esc(e.name)} →</button>`).join('')}</div><div class="pick-context board-context">${pickContext(t)}</div><button class="hint-secondary" data-save="tier_list_id:${esc(t.id)}">Save strategy list</button></section>`:''}).filter(Boolean);
 const calculator=slug==='monopoly-go'?'<p><a class="hint-secondary" href="/games/monopoly-go/">Open dice calculator →</a></p>':'';
 return calculator+(groups.length?'<details class="guide-strategy"><summary>Strategy &amp; recommendations</summary>'+groups.join('')+'</details>':'');
}
function hintsGames(){return (data.games||[]).filter(g=>g.published!==false).slice().sort((a,b)=>a.sort_order-b.sort_order||a.name.localeCompare(b.name))}
function publishedGuides(){
 const seen=new Set();return (data.news_posts||[]).filter(p=>isPublishedNews(p)&&p.category==='guide')
  .sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at)||a.id.localeCompare(b.id))
  .filter(p=>{if(seen.has(p.id.toLowerCase()))return false;seen.add(p.id.toLowerCase());return true});
}
function guideGameCount(slug){return publishedGuides().filter(p=>p.game_slug===slug).length}
function renderHints(){
 const games=hintsGames(),guides=publishedGuides(),selector=$('hints-game');
 if(guideGame&&games.length&&!games.some(g=>g.slug===guideGame))guideGame='';
 const options='<option value="">All games</option>'+games.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+' ('+guides.filter(p=>p.game_slug===g.slug).length+')</option>').join('');
 if(selector.innerHTML!==options)selector.innerHTML=options;
 selector.value=guideGame;
 $('hints-reset').hidden=!guideGame;
 const selected=guideGame?games.filter(g=>g.slug===guideGame):games;
 const groups=selected.concat(!guideGame&&guides.some(p=>!games.some(g=>g.slug===p.game_slug))?[{slug:'',name:'General gaming tips',tagline:'Guides not assigned to an individual game'}]:[]);
 let total=0;
 $('hints-groups').innerHTML=groups.map(g=>{
  const rows=guides.filter(p=>g.slug?p.game_slug===g.slug:!games.some(x=>x.slug===p.game_slug));
  total+=rows.length;
  const expanded=!!guideGame||expandedGuideGames.has(g.slug);
  const visible=expanded?rows:rows.slice(0,HINTS_PREVIEW_SIZE);
  const identifier=g.slug||'general';
  const mapLink=g.slug==='gta-6'?'<p class="hint-map-link"><a href="/games/gta-6/#gta6-map">EXPLORE GTA 6 INTERACTIVE MAP →</a><small> Banks · cars · collectible cards · Kirk’s Skunk Ape</small></p>':g.slug==='assassins-creed-odyssey'?'<p class="hint-map-link"><a href="/games/assassins-creed-odyssey/#odyssey-map">EXPLORE ODYSSEY REGIONAL MAP →</a><small> Tombs · legendary animals · treasures · riddles</small></p>':'';
  const more=!guideGame&&rows.length>HINTS_PREVIEW_SIZE?'<button type="button" class="hint-secondary" data-guide-toggle="'+esc(g.slug)+'" aria-expanded="'+expanded+'" aria-controls="guide-cards-'+esc(identifier)+'">'+(expanded?'Show fewer guides':'Show all '+rows.length+' guides')+'</button>':'';
  return '<section class="hint-game" aria-labelledby="guide-title-'+esc(identifier)+'"><div class="hint-game-heading"><div><h3 id="guide-title-'+esc(identifier)+'">'+esc(g.name)+'</h3><p>'+esc(g.tagline||'Gameplay advice and guides')+'</p></div><span class="hint-badge">'+rows.length+' '+(rows.length===1?'guide':'guides')+'</span></div>'+mapLink+guideStrategyMarkup(g.slug)+'<div class="grid" id="guide-cards-'+esc(identifier)+'">'+(visible.map(articleCard).join('')||empty('No published guide yet. Check back for source-checked advice.'))+'</div>'+more+'</section>';
 }).join('')||empty('Guides are loading or unavailable. Please try again.');
 const activeGame=games.find(g=>g.slug===guideGame);$('hints-count').textContent=games.length?(activeGame?activeGame.name+': '+total+' published '+(total===1?'guide':'guides')+'.':'Showing '+total+' published '+(total===1?'guide':'guides')+' across '+groups.length+' '+(groups.length===1?'section':'sections')+'.'):'';
}
function selectGuideGame(slug,scroll=false){
 if(slug&&!hintsGames().some(g=>g.slug===slug))return;
 if(requestedHash==='#hints')requestedGame=null;guideGame=slug;expandedGuideGames.clear();renderHints();
 if(scroll){$('hints').scrollIntoView({block:'start'});$('hints-game').focus({preventScroll:true})}
}
$('hints-game').onchange=e=>selectGuideGame(e.target.value);
$('hints-reset').onclick=()=>selectGuideGame('',true);
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-guide-game],[data-guide-toggle]');
 if(!b)return;
 if('guideGame'in b.dataset){e.preventDefault?.();selectGuideGame(b.dataset.guideGame,true)}
 else if('guideToggle'in b.dataset){const slug=b.dataset.guideToggle;expandedGuideGames[expandedGuideGames.has(slug)?'delete':'add'](slug);renderHints();}
});
// My Quarry: member-owned queries only, with synchronous sign-out clearing and stale-response guards.
const quarry={owner:null,epoch:0,read:0,loaded:false,busy:false,followed:[],tracking:[],events:[],bookmarks:[],prefs:{rewards:false,patches:false,major_news:false},limit:8,notice:''};
const Q_DEFAULT_PREFS={rewards:false,patches:false,major_news:false};
const qGames=()=> (data.games||[]).filter(g=>g.published!==false);
const qNews=()=> (data.news_posts||[]).filter(isPublishedNews);
const qTiers=()=> (data.tier_lists||[]).filter(t=>t.status==='published'&&(!t.published_at||Date.parse(t.published_at)<=Date.now()));
const qGameName=slug=>qGames().find(g=>g.slug===slug)?.name||'Gaming';
const qRow=(title,meta,actions='')=>`<div class="quarry-row"><strong>${esc(title)}</strong>${meta?`<small>${esc(meta)}</small>`:''}<div class="quarry-actions">${actions}</div></div>`;
// Preserve only a public target for a short time across email confirmation tabs.
const QUARRY_INTENT_KEY='gq.quarry.pending-public-action.v1',QUARRY_INTENT_TTL=30*60*1000;
let quarryIntentMemory=null,quarryIntentPresented=false;
function parseQuarryIntent(v){
 if(!v||!['follow','news_post_id','tier_list_id'].includes(v.kind)||typeof v.target!=='string'||!Number.isFinite(v.until)||v.until<=Date.now()||v.until>Date.now()+QUARRY_INTENT_TTL)return null;
 if(v.kind==='follow'?!/^[a-z0-9-]{1,80}$/.test(v.target):!validArticleId(v.target))return null;
 return {kind:v.kind,target:v.target,until:v.until};
}
function getQuarryIntent(){
 try{const raw=localStorage.getItem(QUARRY_INTENT_KEY);const v=raw?parseQuarryIntent(JSON.parse(raw)):null;if(raw&&!v)localStorage.removeItem(QUARRY_INTENT_KEY);return v||parseQuarryIntent(quarryIntentMemory)}
 catch{return parseQuarryIntent(quarryIntentMemory)}
}
function clearQuarryIntent(){quarryIntentMemory=null;quarryIntentPresented=false;try{localStorage.removeItem(QUARRY_INTENT_KEY)}catch{}}
function rememberQuarryIntent(kind,target){
 const v=parseQuarryIntent({kind,target,until:Date.now()+QUARRY_INTENT_TTL});if(!v)return false;
 quarryIntentMemory=v;quarryIntentPresented=false;try{localStorage.setItem(QUARRY_INTENT_KEY,JSON.stringify(v));quarryIntentMemory=null}catch{}return true;
}
function findQuarryIntentTarget(v){
 if(!v)return null;
 if(v.kind==='follow'){const g=qGames().find(g=>g.slug===v.target);return g?{label:g.name,button:'Follow game'}:null;}
 const p=v.kind==='news_post_id'?qNews().find(p=>p.id===v.target):qTiers().find(p=>p.id===v.target);
 return p?{label:p.title,button:'Save to My Quarry'}:null;
}
function renderQuarryIntent(){
 const v=getQuarryIntent(),target=findQuarryIntentTarget(v);
 const show=!!(user&&quarry.owner===user.id&&target&&v);
 $('quarry-resume').hidden=!show;
 if(!show){$('quarry-resume-text').textContent='';return}
 $('quarry-resume-text').textContent='You were about to '+(v.kind==='follow'?'follow ':'save ')+target.label+'. Finish this action in your account?';
 $('quarry-resume-confirm').textContent=target.button;
 $('quarry-resume-confirm').disabled=quarry.busy||(v.kind==='follow'&&!quarry.loaded);
 if(!quarryIntentPresented&&hasAuthCallback(initialHomepageURL)){quarryIntentPresented=true;requestAnimationFrame(()=>{if(!$('quarry-resume').hidden)$('quarry-resume').scrollIntoView({block:'start'})});}
}
$('quarry-resume-dismiss').onclick=()=>{clearQuarryIntent();renderQuarryIntent()};
$('quarry-resume-confirm').onclick=async()=>{
 const v=getQuarryIntent(),target=findQuarryIntentTarget(v),uid=quarry.owner,epoch=quarry.epoch;
 if(!v||!target||!quarryCurrent(uid,epoch)||quarry.busy)return;
 if(v.kind==='follow'&&!quarry.loaded)return;
 quarry.busy=true;renderQuarryIntent();
 try{
  let result;
  if(v.kind==='follow'){
   if(quarry.followed.includes(v.target))result={error:null};
   else result=await db.from('quarry_game_follows').insert({user_id:uid,game_slug:v.target});
  }else{
   const r=await db.from('bookmarks').select('id').eq('user_id',uid).eq(v.kind,v.target);
   if(!quarryCurrent(uid,epoch))return;
   if(r.error)result=r;
   else if(r.data?.length)result={error:null};
   else result=await db.from('bookmarks').insert({user_id:uid,[v.kind]:v.target});
  }
  if(!quarryCurrent(uid,epoch))return;
  if(result?.error){quarry.notice='Could not save this yet. Please try again.';return;}
  clearQuarryIntent();
  if(v.kind==='follow')await quarryRefresh();else await saved();
  if(quarryCurrent(uid,epoch))quarry.notice='Added to My Quarry.';
 }catch{if(quarryCurrent(uid,epoch))quarry.notice='Could not finish the action. Please try again.'}
 finally{if(quarryCurrent(uid,epoch)){quarry.busy=false;quarryRender()}}
};
function quarryAccountChanged(){
 const uid=user?.id||null;
 if(uid===quarry.owner)return;
 if(quarry.owner&&quarry.owner!==uid)clearQuarryIntent();
 quarry.owner=uid;quarry.epoch++;quarry.read++;quarry.loaded=false;quarry.busy=false;quarry.followed=[];quarry.tracking=[];quarry.events=[];quarry.bookmarks=[];quarry.prefs={...Q_DEFAULT_PREFS};quarry.limit=8;quarry.notice='';
 for(const id of ['quarry-followed','quarry-games','quarry-rewards','quarry-intel','quarry-meta','quarry-bookmarks','quarry-alerts','quarry-alert-feed','bookmarks'])$(id).innerHTML='';
 $('quarry-games').hidden=true;$('quarry-manage').setAttribute('aria-expanded','false');
 $('quarry-guest').hidden=!!uid;$('quarry-member').hidden=!uid;$('saved').hidden=!uid;
 quarryRender();
}
function quarryCurrent(uid,epoch){return !!uid&&quarry.owner===uid&&quarry.epoch===epoch&&user?.id===uid}
async function quarryRefresh(){
 const uid=quarry.owner,epoch=quarry.epoch,request=++quarry.read;
 if(!uid||!db)return;
 try{
  const result=await Promise.all([
   db.from('quarry_game_follows').select('game_slug').eq('user_id',uid),
   db.from('quarry_reward_tracking').select('code_id,event_id,status').eq('user_id',uid),
   db.from('quarry_reward_events').select('news_post_id,label,starts_at,ends_at'),
   db.from('quarry_alert_preferences').select('rewards,patches,major_news').eq('user_id',uid)
  ]);
  if(!quarryCurrent(uid,epoch)||request!==quarry.read)return;
  if(result.some(r=>r.error)){quarry.loaded=false;quarry.notice='My Quarry is temporarily unavailable. Your existing bookmarks and public content still work.';quarryRender();return;}
  quarry.followed=(result[0].data||[]).map(r=>r.game_slug);
  quarry.tracking=result[1].data||[];quarry.events=result[2].data||[];
  const prefs=result[3].data?.[0]||{};quarry.prefs=Object.fromEntries(Object.keys(Q_DEFAULT_PREFS).map(k=>[k,prefs[k]===true]));
  quarry.loaded=true;quarry.notice='';quarryRender();
 }catch{if(quarryCurrent(uid,epoch)&&request===quarry.read){quarry.loaded=false;quarry.notice='Could not load your dashboard. Please refresh and try again.';quarryRender()}}
}
function quarryRewardRows(){
 const states=new Map(quarry.tracking.map(r=>[r.code_id?'code:'+r.code_id:'event:'+r.event_id,r.status]));
 const now=Date.now(),followed=new Set(quarry.followed);
 const rows=[];
 for(const c of data.redeem_codes||[]){
  if(!validArticleId(c.id))continue;
  const key='code:'+c.id,state=states.get(key)||'',closed=!['reported','verified'].includes(c.status)||(c.expires_at&&Date.parse(c.expires_at)<=now);
  if(!state&&(closed||!followed.has(c.game_slug)))continue;
  rows.push({key,id:c.id,kind:'code',title:c.code,info:c.reward,game:c.game_slug,state,closed:!!closed,upcoming:false,deadline:c.expires_at,verification:c.status==='verified'?'Verified listing':'Reported · availability not guaranteed',source:c.source_url});
 }
 for(const e of quarry.events){
  if(!validArticleId(e.news_post_id))continue;
  const p=qNews().find(p=>p.id===e.news_post_id);if(!p)continue;
  const key='event:'+e.news_post_id,state=states.get(key)||'',closed=!!(e.ends_at&&Date.parse(e.ends_at)<=now),upcoming=!!(e.starts_at&&Date.parse(e.starts_at)>now);
  if(!state&&(closed||!followed.has(p.game_slug)))continue;
  rows.push({key,id:e.news_post_id,kind:'event',title:e.label,info:p.summary,game:p.game_slug,state,closed,upcoming,deadline:e.ends_at,verification:'See publisher-linked guide'});
 }
 const priority=r=>r.state==='claimed'?3:r.closed?2:r.state==='saved'?0:1;
 return rows.sort((a,b)=>priority(a)-priority(b)||(Date.parse(a.deadline)||Infinity)-(Date.parse(b.deadline)||Infinity)||a.title.localeCompare(b.title));
}
function quarryBookmarkMarkup(){
 return quarry.bookmarks.map(b=>{
  const p=qNews().find(p=>p.id===b.news_post_id),t=qTiers().find(t=>t.id===b.tier_list_id);
  if(p)return qRow(p.title,'Saved article',`<button data-post="${esc(p.id)}">Read guide</button><button data-remove="${esc(b.id)}">Remove</button>`);
  if(t)return qRow(t.title,hasGameMeta(t.game_slug)?'Saved META list':'Saved strategy list',`<button ${hasGameMeta(t.game_slug)?'data-game':'data-guide-game'}="${esc(t.game_slug)}">${hasGameMeta(t.game_slug)?'View game META':'View strategy &amp; tips'}</button><button data-remove="${esc(b.id)}">Remove</button>`);
  return qRow('Saved item','Not currently available in the public feed.',`<button data-remove="${esc(b.id)}">Remove</button>`);
 }).join('')||empty('Save guides or META lists as you explore the site.');
}
function quarryRender(){
 const uid=quarry.owner;
 $('quarry-guest').hidden=!!uid;$('quarry-member').hidden=!uid;
 $('quarry-guest-games').innerHTML='';
 renderQuarryIntent();
 if(!uid)return;
 $('quarry-status').textContent=quarry.notice||(!quarry.loaded?'Loading your personal dashboard…':'');
 $('quarry-bookmarks').innerHTML=quarryBookmarkMarkup();
 $('quarry-manage').disabled=!quarry.loaded||quarry.busy;
 if(!quarry.loaded){for(const id of ['quarry-followed','quarry-games','quarry-rewards','quarry-intel','quarry-meta','quarry-alerts','quarry-alert-feed'])$(id).innerHTML='';$('quarry-more').hidden=true;return;}
 const followed=new Set(quarry.followed),games=qGames();
 $('quarry-followed').innerHTML=games.filter(g=>followed.has(g.slug)).map(g=>`<span>${esc(g.name)}</span>`).join('')||'<p>Choose your favourite games to get started.</p>';
 $('quarry-games').innerHTML=games.map(g=>`<button type="button" data-q-follow="${esc(g.slug)}" aria-pressed="${followed.has(g.slug)}" ${quarry.busy?'disabled':''}>${esc(g.name)}</button>`).join('');
 const rows=quarryRewardRows();
 $('quarry-rewards').innerHTML=rows.slice(0,quarry.limit).map(r=>{
  const status=r.closed?(r.state==='claimed'?'Claimed · offer ended':'Offer ended'):r.state==='claimed'?'Claimed':r.upcoming?'Upcoming':r.state==='saved'?'Saved':'To check';
  const deadline=r.deadline&&Number.isFinite(Date.parse(r.deadline))?'Ends '+new Date(r.deadline).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}):'End time not confirmed';
  const open=r.kind==='event'?`<button data-post="${esc(r.id)}">Read reward guide</button>`:link(r.source)+(!r.closed?` <button data-copy="${esc(r.title)}">Copy code</button>`:'');
  const buttons=(!r.closed&&!r.upcoming?`<button type="button" data-q-track="${esc(r.key)}" data-q-state="${r.state==='saved'?'clear':'saved'}" ${quarry.busy?'disabled':''}>${r.state==='saved'?'Unsave':'Save reward'}</button> <button type="button" data-q-track="${esc(r.key)}" data-q-state="${r.state==='claimed'?'clear':'claimed'}" ${quarry.busy?'disabled':''}>${r.state==='claimed'?'Undo claimed':'Mark claimed'}</button>`:r.state?`<button type="button" data-q-track="${esc(r.key)}" data-q-state="clear" ${quarry.busy?'disabled':''}>Remove tracking</button>`:'');
  return qRow(r.title,qGameName(r.game)+' · '+status+' · '+deadline+' · '+r.verification+' · '+r.info,open+' '+buttons);
 }).join('')||empty('Follow games to see relevant reward opportunities. Nothing is marked claimed until you do it yourself.');
 $('quarry-more').hidden=rows.length<=quarry.limit;
 const news=qNews().filter(p=>followed.has(p.game_slug)).sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at));
 $('quarry-intel').innerHTML=news.slice(0,6).map(p=>qRow(p.title,qGameName(p.game_slug),`<button data-post="${esc(p.id)}">Read more</button>`)).join('')||empty('Follow games to personalise your news.');
 $('quarry-meta').innerHTML=qTiers().filter(t=>followed.has(t.game_slug)&&hasGameMeta(t.game_slug)).sort((a,b)=>Date.parse(b.updated_at||b.published_at)-Date.parse(a.updated_at||a.published_at)).slice(0,4).map(t=>qRow(t.title,qGameName(t.game_slug),`<button data-game="${esc(t.game_slug)}">Open META</button>`)).join('')||empty('META lists for followed games will appear here.');
 $('quarry-alerts').innerHTML=[['rewards','Reward reminders'],['patches','Patch updates'],['major_news','Game news']].map(([key,label])=>`<label class="quarry-alert-option"><input type="checkbox" data-q-pref="${key}" ${quarry.prefs[key]?'checked':''} ${quarry.busy?'disabled':''}>${label}</label>`).join('');
 const alerts=[];
 if(quarry.prefs.rewards)for(const r of rows.filter(r=>!r.closed&&!r.upcoming&&r.state!=='claimed').slice(0,3))alerts.push(qRow(r.title,'Reward to check'));
 if(quarry.prefs.patches)for(const p of news.filter(p=>p.category==='patch').slice(0,2))alerts.push(qRow(p.title,'Patch update',`<button data-post="${esc(p.id)}">Read more</button>`));
 if(quarry.prefs.major_news)for(const p of news.filter(p=>p.category==='news').slice(0,2))alerts.push(qRow(p.title,'Game news',`<button data-post="${esc(p.id)}">Read more</button>`));
 $('quarry-alert-feed').innerHTML=alerts.join('')||empty('Choose which reminders to see here.');
}
async function quarryMutate(action){
 const uid=quarry.owner,epoch=quarry.epoch;if(!quarry.loaded||quarry.busy||!quarryCurrent(uid,epoch))return;
 quarry.busy=true;quarry.notice='Saving…';quarryRender();
 try{
  const result=await action(uid);
  if(!quarryCurrent(uid,epoch))return;
  if(result?.error){quarry.notice='Could not save that change. Please try again.';return;}
  await quarryRefresh();
 }catch{if(quarryCurrent(uid,epoch))quarry.notice='Could not save that change. Please try again.'}
 finally{if(quarryCurrent(uid,epoch)){quarry.busy=false;quarryRender()}}
}
$('quarry-signin').onclick=()=>auth();
$('quarry-manage').onclick=()=>{const panel=$('quarry-games');panel.hidden=!panel.hidden;$('quarry-manage').setAttribute('aria-expanded',String(!panel.hidden));};
$('quarry-more').onclick=()=>{quarry.limit+=8;quarryRender()};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-q-follow],[data-q-track]');
 if(!b)return;
 const d=b.dataset;
 if(!user){if(d.qFollow&&qGames().some(g=>g.slug===d.qFollow))rememberQuarryIntent('follow',d.qFollow);return auth();}
 if(d.qFollow&&qGames().some(g=>g.slug===d.qFollow)){
  quarryMutate(uid=>quarry.followed.includes(d.qFollow)?db.from('quarry_game_follows').delete().eq('user_id',uid).eq('game_slug',d.qFollow):db.from('quarry_game_follows').insert({user_id:uid,game_slug:d.qFollow}));
 }else if(d.qTrack&&['saved','claimed','clear'].includes(d.qState)){
  const r=quarryRewardRows().find(r=>r.key===d.qTrack);
  if(!r||((r.closed||r.upcoming)&&d.qState!=='clear'))return;
  const key=r.kind==='code'?'code_id':'event_id';
  quarryMutate(uid=>d.qState==='clear'?db.from('quarry_reward_tracking').delete().eq('user_id',uid).eq(key,r.id):db.from('quarry_reward_tracking').upsert({user_id:uid,[key]:r.id,status:d.qState},{onConflict:'user_id,'+key}));
 }
});
document.addEventListener('change',e=>{
 const key=e.target.dataset?.qPref;
 if(!Object.prototype.hasOwnProperty.call(Q_DEFAULT_PREFS,key))return;
 const value=e.target.checked===true;
 quarryMutate(uid=>db.from('quarry_alert_preferences').upsert({user_id:uid,...quarry.prefs,[key]:value},{onConflict:'user_id'}));
});
async function load(){if(!db){$('status').textContent='Database client unavailable. Please reload.';return}const tables=['games','game_modes','news_posts','redeem_codes','tier_lists','tier_entries','ticker_items','discoveries'];const results=await Promise.all(tables.map(t=>db.from(t).select('*')));tables.forEach((t,i)=>data[t]=results[i].data||[]);data.news_posts=data.news_posts.filter(isPublishedNews);let landedGame='';if(requestedGame&&!results[0].error){if((data.games||[]).some(g=>g.slug===requestedGame)){if(requestedHash==='#hints'){guideGame=landedGame=requestedGame;}else if(!game){game=landedGame=requestedGame;}}requestedGame=null;}$('status').textContent=results.some(r=>r.error)?'Some feeds could not be loaded. Please retry later.':'Connected to Glitch Quarry • Published content only';render();quarryRender();const openedArticle=openPendingArticle(!results[2].error);if(!openedArticle&&landedGame&&['#news','#meta','#community','#codes','#hints'].includes(requestedHash)){requestAnimationFrame(()=>{if((requestedHash==='#hints'?guideGame:game)===landedGame&&location.hash===requestedHash)$(requestedHash.slice(1))?.scrollIntoView({block:'start'});});}}function filtered(t){return (data[t]||[]).filter(x=>(!game||x.game_slug===game)&&(!mode||!x.mode_slug||x.mode_slug===mode))}function gameCard(g){
 const meta=hasGameMeta(g.slug),name=g.slug==='marvel-contest-of-champions'?'Marvel COC':g.name;
 const page=/^[a-z0-9-]+$/.test(g.slug)&&g.published!==false&&window.GQ_SEO_GAMES?.includes(g.slug)?'<a class="snapshot-link" href="/games/'+esc(g.slug)+'/">Game page ↗</a>':'';
 return `<article class="panel game ${meta?'game-has-meta':'game-guide-only'}" data-game-card="${esc(g.slug)}">${img(g.image_url)}<div class="tag">GAME INTELLIGENCE</div><div class="game-card-title"><h3 title="${esc(g.name)}" aria-label="${esc(g.name)}">${esc(name)}</h3><p>${esc(g.tagline)}</p></div>${meta?preview(g.slug):'<p class="hint-preview">'+guideGameCount(g.slug)+' published gameplay guides</p>'}<div class="game-actions"><div class="game-action-main">${page}${meta?`<button data-game="${esc(g.slug)}">VIEW META →</button>`:''}</div><button type="button" class="hint-secondary" data-guide-game="${esc(g.slug)}">HINTS &amp; TIPS →</button></div></article>`
}
function renderGameCards(){
 const games=(data.games||[]).filter(g=>g.published!==false).slice().sort((a,b)=>a.sort_order-b.sort_order);
 const meta=games.filter(g=>hasGameMeta(g.slug)),other=games.filter(g=>!hasGameMeta(g.slug));
 return (meta.length?'<div class="game-directory-group"><h3 class="game-directory-label">META &amp; tiers</h3><div class="game-directory-grid">'+meta.map(gameCard).join('')+'</div></div>':'')+(other.length?'<div class="game-directory-group"><h3 class="game-directory-label">More games · Hints &amp; Tips</h3><div class="game-directory-grid">'+other.map(gameCard).join('')+'</div></div>':'')||empty('Game hubs unavailable.');
}
function render(){ $('gamecards').innerHTML=renderGameCards();$('hub').hidden=!game;$('hubtitle').textContent=(data.games||[]).find(g=>g.slug===game)?.name||'';$('modes').innerHTML=game?`<button data-mode="" class="${!mode?'active':''}">All modes</button>`+(data.game_modes||[]).filter(m=>m.game_slug===game).sort((a,b)=>a.sort_order-b.sort_order).map(m=>`<button data-mode="${esc(m.slug)}" class="${mode===m.slug?'active':''}">${esc(m.name)}</button>`).join('')+'<button data-game="">All games</button>':''; renderNews();renderHints();renderMeta();$('codecards').innerHTML=filtered('redeem_codes').map(c=>{let expired=c.expires_at&&Date.parse(c.expires_at)<=Date.now();return card(c.code,c.reward,expired?'expired':c.status,link(c.source_url)+(!expired&&['verified','reported'].includes(c.status)?` <button data-copy="${esc(c.code)}">Copy code</button>`:''))}).join('')||empty('No codes published yet.');$('discoveries').innerHTML=filtered('discoveries').map(d=>card(d.title,d.description,d.status,link(d.source_url)+` <button data-vote="${esc(d.id)}">Vote (${Number(d.vote_count)})</button>`)).join('')||empty('No discoveries published yet.')}
function auth(){modal(`<h2>${user?'Your account':'Player account'}</h2>${user?'<p>Signed in</p><button id="logout">Sign out</button>':'<form id="authform"><label>Email<input name="email" type="email" required></label><label>Password<input name="password" type="password" minlength="8" required></label><button name="action" value="login">Sign in</button> <button name="action" value="signup">Create account</button></form>'}<p id="feedback" role="status"></p>`);if(user)$('logout').onclick=async()=>{await db.auth.signOut();$('modal').close()};else $('authform').onsubmit=async e=>{e.preventDefault();let f=new FormData(e.target),credentials={email:f.get('email'),password:f.get('password')};let r=e.submitter.value==='signup'?await db.auth.signUp({...credentials,options:{emailRedirectTo:'https://glitchquarry.com/'}}):await db.auth.signInWithPassword(credentials);const feedback=$('feedback');if(feedback)feedback.textContent=r.error?.message||(r.data.session?'Signed in successfully.':'If the confirmation email arrives, use its link to finish signing in. Check spam; email delivery is still being verified.');if(!r.error&&r.data.session&&getQuarryIntent()&&$('modal').open&&$('authform')){$('modal').close();$('my-quarry').scrollIntoView({block:'start'})}}}$('account').onclick=auth;async function saved(){
 const uid=user?.id,epoch=quarry.epoch;
 $('saved').hidden=!uid;if(!uid){$('bookmarks').innerHTML='';return}
 try{
  const r=await db.from('bookmarks').select('id,news_post_id,tier_list_id,discovery_id').eq('user_id',uid);
  if(!quarryCurrent(uid,epoch))return;
  if(r.error){$('bookmarks').textContent='Could not load bookmarks.';return;}
  quarry.bookmarks=r.data||[];$('bookmarks').innerHTML=quarryBookmarkMarkup();quarryRender();
 }catch{if(quarryCurrent(uid,epoch))$('bookmarks').textContent='Could not load bookmarks.'}
};if(db){db.auth.onAuthStateChange((event,session)=>{user=session?.user||null;$('account').textContent=user?'My account':'Sign in';quarryAccountChanged();setTimeout(()=>{saved();if(user&&!quarry.loaded)quarryRefresh()},0)});load()}
$('submit').onclick=()=>{if(!user)return auth();modal(`<h2>Submit a discovery</h2><form id="discoveryform"><label>Game<select name="game">${(data.games||[]).map(g=>`<option value="${esc(g.slug)}">${esc(g.name)}</option>`).join('')}</select></label><label>Type<select name="type"><option>glitch</option><option>tip</option><option>code</option><option>guide</option></select></label><label>Title<input name="title" required maxlength="120"></label><label>Description<textarea name="description" required maxlength="3000"></textarea></label><label>Source URL<input name="source" type="url"></label><button>Submit for review</button></form><p id="feedback"></p>`);$('discoveryform').onsubmit=async e=>{e.preventDefault();let f=new FormData(e.target);let r=await db.from('discoveries').insert({author_id:user.id,game_slug:f.get('game'),discovery_type:f.get('type'),title:f.get('title'),description:f.get('description'),source_url:f.get('source')||null});$('feedback').textContent=r.error?.message||'Submitted for review.';if(!r.error)load()}};document.addEventListener('click',async e=>{let b=e.target.closest('[data-game],[data-mode],[data-post],[data-entry],[data-copy],[data-save],[data-vote],[data-remove]');if(!b)return;let d=b.dataset;if('game'in d){requestedGame=null;game=d.game;const url=new URL(location.href);if(url.searchParams.has('game')){if(game)url.searchParams.set('game',game);else url.searchParams.delete('game');history.replaceState(history.state,'',url)}codeGame=game;codeFilter='active';mode='';role='';render();if(['news','community'].includes(d.gameReturn))$(d.gameReturn).scrollIntoView({block:'start'});else $('hub').hidden?$('games').scrollIntoView():$('meta').scrollIntoView()}else if('mode'in d){mode=d.mode;role='';render()}else if(d.post){openArticle(d.post)}else if(d.entry){const x=(data.tier_entries||[]).find(x=>x.id===d.entry);if(x)openEntityDetail(x)}else if(d.copy){try{await navigator.clipboard.writeText(d.copy);b.textContent='Copied'}catch{modal(`<p>${esc(d.copy)}</p>`)}}else{if(!user){if(d.save){const [kind,target]=d.save.split(':');if(findQuarryIntentTarget({kind,target}))rememberQuarryIntent(kind,target);}return auth();}let r;if(d.save){let [key,id]=d.save.split(':');r=await db.from('bookmarks').insert({user_id:user.id,[key]:id})}else if(d.vote)r=await db.from('discovery_votes').insert({discovery_id:d.vote,voter_id:user.id});else if(d.remove)r=await db.from('bookmarks').delete().eq('user_id',user.id).eq('id',d.remove);if(r?.error)alert(r.error.message);else{b.textContent='Done';await load();await saved()}}});

// A compact, entity-only dialog: keep the original homepage/list card art untouched.
function entityValue(v){return typeof v==='object'?JSON.stringify(v):String(v??'')}
function entityLabel(k){return String(k).replaceAll('_',' ')}
function entityBuildMarkup(value){
 if(!value||typeof value!=='object'||!Object.keys(value).length)return {position:'',body:'<p>Build awaiting review.</p>',evidence:''};
 const meta=[],cards=[];let position='';
 for(const [key,val] of Object.entries(value)){
  const name=String(key).toLowerCase(),text=entityValue(val);
  if(['reviewed','build_review','kit_source','source','sources','source_url','evidence','evidence_url'].includes(name)){meta.push([key,val]);continue}
  if(['best_position','position','playstyle'].includes(name)&&!position){position=text;continue}
  // A sequence is visualized only when the actual published data has explicit arrow separators.
  if(name.includes('combo')&&typeof val==='string'&&val.includes('→')){
   const parts=val.split('→').map(x=>x.trim()).filter(Boolean);
   if(parts.length>1&&parts.length<=12){cards.push(`<div class="entity-build-card entity-combo"><h4>${esc(entityLabel(key))}</h4><ol class="entity-combo-sequence">${parts.map((step,i)=>`<li><span class="entity-step-number" aria-hidden="true">${i+1}</span><span>${esc(step)}</span></li>`).join('')}</ol></div>`);continue}
  }
  cards.push(`<div class="entity-build-card${text.length>90?' entity-build-wide':''}"><h4>${esc(entityLabel(key))}</h4><p>${esc(text||'Not yet documented.')}</p></div>`);
 }
 return {position,body:cards.length?`<div class="entity-build-grid">${cards.join('')}</div>`:'',evidence:meta.length?`<details class="entity-build-evidence"><summary>Build review &amp; sources</summary>${build(Object.fromEntries(meta))}</details>`:''};
}
function openEntityDetail(x){
 const t=(data.tier_lists||[]).find(t=>t.id===x.tier_list_id),scope=t?pickScope(t):null;
 const title=esc(x.name)+(scope?.neutral?'':' · '+esc(x.tier)+' tier'),parts=entityBuildMarkup(x.recommended_build);
 const role=t?.role||x.entity_type||'',mode=scope?.mode||'';
 let rationale=String(x.rationale||'');if(parts.position&&rationale.endsWith(' Playstyle: '+parts.position))rationale=rationale.slice(0,-(' Playstyle: '+parts.position).length);
 modal(`<article class="entity-detail"><div class="entity-detail-heading"><div class="entity-detail-thumb">${metaTile(x)}</div><div class="entity-detail-title"><h2 id="entity-dialog-title">${title}</h2><div class="entity-role-chips">${role?`<span>${esc(role)}</span>`:''}${mode&&mode!==role?`<span>${esc(mode)}</span>`:''}</div>${t?`<details class="entity-evidence pick-context"><summary>Scope, review &amp; source</summary><div class="board-context">${pickContext(t)}</div></details>`:''}</div></div>
 ${parts.position?`<div class="entity-position"><strong>Best position / playstyle</strong><p>${esc(parts.position)}</p></div>`:''}
 ${rationale?`<p class="entity-rationale">${esc(rationale)}</p>`:''}
 <div class="entity-detail-columns"><section class="entity-detail-section entity-strengths"><h3>Strengths</h3><p>${esc(x.strengths||'Not yet documented.')}</p></section><section class="entity-detail-section entity-weaknesses"><h3>Weaknesses</h3><p>${esc(x.weaknesses||'Not yet documented.')}</p></section></div>
 <section class="entity-detail-section entity-build"><h3>Recommended build</h3>${parts.body}${parts.evidence}</section></article>`);
 const dialog=$('modal');dialog.classList?.add('entity-modal');dialog.setAttribute('aria-labelledby','entity-dialog-title');dialog.scrollTop=0;
}

function metaTile(e){const slug=(data.tier_lists||[]).find(t=>t.id===e.tier_list_id)?.game_slug||'';const colors={'Hulk':'#b7fa78','Black Panther':'#eeeeee','Hela':'#77d8a4','Doctor Strange':'#e3a25f','Luna Snow':'#a7dfff','Mantis':'#a9e78a','Captain America':'#7eaaff','Storm':'#e8e8ff','Magik':'#e9bd65','Ultron':'#ff7979','Rocket Raccoon':'#e8b17b','Star-Lord':'#e88c83','Peni Parker':'#ff858e','Gambit':'#dca0ef','Angela':'#f2bb73','Dracula':'#e96e83','Gorr':'#dddddd','Devil Dinosaur':'#ef7777'};const c=slug==='marvel-rivals'?(colors[e.name]||'#d8e4ce'):({'call-of-duty':'#d8e4ce','minecraft':'#a9df8a','war-thunder':'#c6d4b3','league-of-legends':'#e3c58a','marvel-contest-of-champions':'#b9a4ef','gta-online':'#a8dc8a','counter-strike-2':'#e8b575','clash-royale':'#9ccaff'}[slug]||'#d8e4ce');const name=String(e.name||'').toUpperCase();let words=name.split(' '),lines=[''];for(const w of words){if(lines[lines.length-1]&& (lines[lines.length-1]+' '+w).length>15)lines.push(w);else lines[lines.length-1]+=(lines[lines.length-1]?' ':'')+w}const size=Math.min(166,Math.floor(510/(Math.max(...lines.map(x=>x.length),1)*.67)),Math.floor(200/lines.length));const label=String((data.tier_lists||[]).find(t=>t.id===e.tier_list_id)?.role||e.entity_type||'META').toUpperCase();const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><rect width="640" height="640" fill="#18221b"/><path d="M0 0H250L0 250ZM640 640H390L640 390Z" fill="'+c+'" opacity=".13"/><g stroke="'+c+'" stroke-width="2" opacity=".35"><path d="M420 0L640 220M444 0L640 196M468 0L640 172M492 0L640 148M516 0L640 124"/><rect x="20" y="20" width="600" height="600" rx="24" fill="none"/><path d="M230 455H410"/></g><path d="M60 88H160" stroke="'+c+'" stroke-width="7"/>'+lines.map((l,i)=>'<text x="320" y="'+(320+(i-(lines.length-1)/2)*size*1.05+size*.28)+'" text-anchor="middle" font-family="Lato,Arial,sans-serif" font-weight="900" font-size="'+size+'" fill="'+c+'">'+esc(l)+'</text>').join('')+'<text x="320" y="420" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="'+Math.min(30,Math.floor(470/Math.max(label.length,1)))+'" fill="#d1dfd1">'+esc(label)+'</text></svg>';return '<img loading="lazy" width="640" height="640" style="max-width:100%;height:auto" src="'+esc(safe(e.image_url)|| (e.name==='Hulk'&&slug==='marvel-rivals'?location.origin+'/assets/meta/marvel-rivals/hulk.svg':'data:image/svg+xml,'+encodeURIComponent(svg)))+'" alt="'+esc(e.name)+'">'}
function portrait(e){return '<div class="portrait">'+metaTile(e)+'</div>'}
// Use the published board's actual review scope and evidence; letter grades are editorial groupings,
 // not necessarily measured win-rate rankings.
function pickScope(t){
 const slug=t.game_slug||'', mode=(data.game_modes||[]).find(m=>m.game_slug===slug&&m.slug===t.mode_slug)?.name||t.mode_slug||'General';
 const editorial={
  'gta-online':'Editorial utility picks', 'monopoly-go':'Daily rewards & strategy checklist',
  'minecraft':'Editorial survival & utility picks','roblox':'Popularity snapshot (not strength)',
  'war-thunder':'Editorial vehicle examples (not win rate)', 'apex-legends':'Usage / featured picks (not win rate)',
  'marvel-contest-of-champions':'Editorial champion picks','fortnite':'Featured mode-specific picks'
 };
 return {mode,label:editorial[slug]||'Mode-specific tier assessment',neutral:!!editorial[slug]};
}
function pickReview(t){const date=new Date(t.reviewed_at||'');return Number.isFinite(date.getTime())?'Reviewed '+date.toLocaleDateString('en-GB',{timeZone:'UTC'}):'Review date unavailable'}
function pickEvidence(t){const u=safe(t.evidence_url);return u?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(new URL(u).hostname.replace(/^www\./,''))+' ↗</a>':'Source not supplied'}
function pickContext(t){const scope=pickScope(t);return '<span>'+esc(scope.label)+' · '+esc(scope.mode)+(t.role?' · '+esc(t.role):'')+'</span><span>'+esc(t.version_label||'Version not specified')+' · '+esc(pickReview(t))+'</span><span>'+pickEvidence(t)+'</span>'}
function preview(slug){
 const lists=metaListsFor(slug), ids=new Set(lists.map(t=>t.id));
 const es=(data.tier_entries||[]).filter(e=>ids.has(e.tier_list_id)).sort((a,b)=>'SABCDF'.indexOf(a.tier)-'SABCDF'.indexOf(b.tier)||a.sort_order-b.sort_order).filter((e,i,arr)=>arr.findIndex(x=>x.name.toLowerCase()===e.name.toLowerCase())===i).slice(0,3);
 const represented=[...new Set(es.map(e=>e.tier_list_id))].map(id=>lists.find(t=>t.id===id)).filter(Boolean);
 return `<div class="mini-picks">${es.map(e=>`<button data-entry="${esc(e.id)}">${portrait(e)}<small>${esc(e.name)}</small></button>`).join('')}</div><small>${es.length?'Featured picks':'Picks awaiting review'}</small>${represented.length?`<details class="pick-context"><summary>Scope, review &amp; source</summary>${represented.map(t=>`<div>${pickContext(t)}</div>`).join('')}</details>`:''}`
}
function build(v){if(!v||!Object.keys(v).length)return '<p>Build awaiting review.</p>';return `<dl class="build">${Object.entries(v).map(([k,val])=>`<dt>${esc(k.replaceAll('_',' '))}</dt><dd>${esc(typeof val==='object'?JSON.stringify(val):val)}</dd>`).join('')}</dl>`}

function monopolyMeta(){
return `<div class="meta-game-section"><div class="meta-game-heading"><div class="eyebrow">DICE INTELLIGENCE</div><h3>Monopoly GO</h3><p>Roll probabilities · Multiplier management · Event strategy</p></div><article class="meta-board"><h3>Roll probability</h3><p>Two fair independent six-sided dice have 36 equally likely outcomes. These are theoretical probabilities, not measured Monopoly GO results.</p><div class="dice-chart">${Array.from({length:11},(_,i)=>{const d=i+2,n=6-Math.abs(d-7);return `<div class="dice-row"><b>${d}</b><div class="dice-track"><i style="width:${n/6*100}%"></i></div><span>${(n/36*100).toFixed(1)}%</span></div>`}).join('')}</div><h3>Multiplier calculator</h3><label>Spaces ahead to target<select id="meta-distance">${Array.from({length:11},(_,i)=>`<option value="${i+2}" ${i===5?'selected':''}>${i+2}</option>`).join('')}</select></label><label>Dice multiplier<select id="meta-multiplier">${[1,2,3,5,10,20,50,100,200,500,1000].map(n=>`<option value="${n}">×${n}</option>`).join('')}</select></label><div class="insight" id="meta-dice-result" aria-live="polite"></div><p class="small">Multipliers shown are examples; availability depends on your balance and in-game events. A higher multiplier increases dice cost and eligible rewards, not theoretical landing odds.</p></article><article class="meta-board"><h3>Dice strategy and resource management</h3><div class="insight"><h4>1 · Roll low while positioning</h4><p>Use ×1 or a small multiplier when valuable tiles are far away or unlikely to be hit. Recheck your distance after each roll.</p></div><div class="insight"><h4>2 · Target the 6–8 window</h4><p>Seven spaces gives the highest single-tile probability (16.7%); six and eight each give 13.9%. Increase the multiplier only when a useful railroad, event tile or other eligible target is in range and the potential reward justifies the cost.</p></div><div class="insight"><h4>3 · Stack event objectives</h4><p>Check current event rules. Prioritise tiles that advance multiple rewards when possible. Avoid assuming every event rewards the same tiles.</p></div><div class="insight"><h4>4 · Protect your dice balance</h4><p>Set a spending limit before rolling. Return to low multipliers after passing a target. Stop when the next milestone costs more than it is worth to you; never chase missed rolls.</p></div><p class="small">Editorial strategy based on fair-dice mathematics, not a prediction of the game's proprietary random number generator. No live event or reward claims.</p></article></div>`;
}
function updateMetaDice(){const d=$('meta-distance'),m=$('meta-multiplier'),r=$('meta-dice-result');if(!d||!m||!r)return;const n=Number(d.value),mult=Number(m.value),p=(6-Math.abs(n-7))/36;r.innerHTML=`<h4>${(p*100).toFixed(1)}% theoretical landing chance</h4><p>${mult} dice consumed per roll · ${((1-p)*100).toFixed(1)}% chance of missing this exact tile.</p><p>${n>=6&&n<=8?'Favourable distance: consider a controlled multiplier if the reward is worthwhile.':'Less favourable distance: keep the multiplier low unless other valuable tiles are in range.'}</p>`;}
document.addEventListener('change',e=>{if(['meta-distance','meta-multiplier'].includes(e.target.id))updateMetaDice()});

function renderMeta(){let lists=filtered('tier_lists').filter(t=>hasGameMeta(t.game_slug));let roles=[...new Set(lists.map(t=>t.role).filter(Boolean))];let games=(data.games||[]).filter(g=>g.published!==false&&hasGameMeta(g.slug));$('meta-controls').innerHTML=`<div class="filters">${[{slug:'',name:'All games'},...games].map(g=>`<button data-game="${esc(g.slug)}" class="${game===g.slug?'active':''}">${esc(g.name)}</button>`).join('')}</div>${game&&roles.length&&game!=='marvel-rivals'?`<div class="filters">${['',...roles].map(r=>`<button data-role="${esc(r)}" class="${r===role?'active':''}">${esc(r||'All roles')}</button>`).join('')}</div>`:''}`;lists=lists.filter(t=>game==='marvel-rivals'||!role||t.role===role);let labels={S:'S tier',A:'A tier',B:'B tier',C:'C tier',D:'D tier',F:'F tier'};const renderBoard=(t)=>{let entries=(data.tier_entries||[]).filter(e=>e.tier_list_id===t.id).sort((a,b)=>'SABCDF'.indexOf(a.tier)-'SABCDF'.indexOf(b.tier)||a.sort_order-b.sort_order);const scope=pickScope(t);return `<article class="meta-board"><div class="eyebrow">${scope.neutral?'FEATURED INTELLIGENCE':'META & TIER LIST'}</div><h3>${esc(t.title)}</h3><div class="pick-context board-context">${pickContext(t)}</div><div class="insight"><h4>Current context</h4><p>${esc(t.summary||'Analysis awaiting publication.')}</p></div><div class="insight"><h4>Featured picks</h4><div class="mini-picks">${entries.slice(0,3).map(e=>`<button data-entry="${esc(e.id)}">${portrait(e)}<small>${esc(e.name)}${scope.neutral?'':' · '+esc(e.tier)}</small></button>`).join('')}</div></div><h4>${scope.neutral?'All featured picks':'Tier groups'}</h4><p class="small">Tap any pick for its profile, strengths, weaknesses and build.</p>${scope.neutral?'':Object.keys(labels).map(r=>{let es=entries.filter(e=>e.tier===r);return `<div class="tier tier-${r}"><div class="tier-head"><b class="rank">${r}</b><strong>${labels[r]}</strong></div><div class="pick-grid">${es.map(e=>`<button data-entry="${esc(e.id)}">${portrait(e)}<small>${esc(e.name)}</small></button>`).join('')||'<small>No published picks</small>'}</div></div>`}).join('')}<h4>Pick details</h4>${entries.map(e=>`<button class="ranked-pick" data-entry="${esc(e.id)}">${portrait(e)}<div><strong>${esc(e.name)}</strong><small>${esc(e.rationale||e.entity_type)}</small></div><b>${scope.neutral?'Details':esc(e.tier)} ↗</b></button>`).join('')}${link(t.evidence_url)} <button data-save="tier_list_id:${esc(t.id)}">Save list</button></article>`};
const sortedGames=[...games].sort((a,b)=>a.sort_order-b.sort_order);
const selected=(data.games||[]).find(g=>g.slug===game);
if(game&&selected&&!hasGameMeta(game)){
 $('tiers').innerHTML='<div class="meta-game-section"><div class="meta-game-heading"><h3>'+esc(selected.name)+'</h3><p>No competitive META board here. Explore the gameplay guides and recommendations instead.</p><button type="button" data-guide-game="'+esc(game)+'">HINTS &amp; TIPS →</button></div></div>';
 return;
}
const visible=game?sortedGames.filter(g=>g.slug===game):sortedGames;
$('tiers').innerHTML=visible.map(g=>{
const group=lists.filter(t=>t.game_slug===g.slug);
const modes=(data.game_modes||[]).filter(m=>m.game_slug===g.slug).sort((a,b)=>a.sort_order-b.sort_order);
const modeName=t=>modes.find(m=>m.slug===t.mode_slug)?.name||t.mode_slug||'General';
if(!game)return `<article class="meta-game-directory"><div><div class="eyebrow">GAME INTELLIGENCE</div><h3>${esc(g.name)}</h3><p>${esc(g.tagline)}</p><small>${isStoryGuideGame(g.slug)?'Story-mode hints and tips':g.slug==='monopoly-go'?'Dice calculator · Daily rewards checklist':group.length?group.length+' published lists':'Rankings awaiting review'}</small></div>${isStoryGuideGame(g.slug)?'<button type="button" data-guide-game="'+esc(g.slug)+'">Hints &amp; Tips →</button>':`<button data-game="${esc(g.slug)}">Open hub →</button>`}</article>`;
if(isStoryGuideGame(g.slug))return '<div class="meta-game-section"><div class="meta-game-heading"><h3>'+esc(g.name)+'</h3><p>Story mode is not ranked. Find the published gameplay advice, secrets and puzzle solutions in Hints &amp; Tips.</p><button type="button" data-guide-game="'+esc(g.slug)+'">VIEW HINTS &amp; TIPS →</button></div></div>';if(g.slug==='monopoly-go')return monopolyMeta()+group.map(renderBoard).join('');
if(g.slug==='marvel-rivals'){
const categories=['Vanguard','Strategist','Duelist'];
return `<div class="meta-game-section"><div class="meta-game-heading"><div class="eyebrow">GAME INTELLIGENCE</div><h3>Marvel Rivals</h3><p>Choose a hero role to view its tier lists.</p></div>${categories.map(label=>{const ts=group.filter(t=>String(t.role||'').toLowerCase()===label.toLowerCase()).sort((a,b)=>Date.parse(b.reviewed_at||b.published_at||0)-Date.parse(a.reviewed_at||a.published_at||0));return `<details class="meta-list"><summary><strong>${label}</strong><small>${ts.length} published lists</small></summary><div class="meta-mode-section">${ts.map(t=>`<h4 class="meta-mode-title">${esc(modeName(t))}</h4>${renderBoard(t)}`).join('')||empty('Rankings awaiting review.')}</div></details>`}).join('')}${group.filter(t=>!categories.some(c=>c.toLowerCase()===String(t.role||'').toLowerCase())).map(renderBoard).join('')}</div>`;
}
if(g.slug==='war-thunder'){
const categories=[['air','Air vehicles'],['ground','Land vehicles'],['naval','Water vehicles (Naval)']];
return `<div class="meta-game-section"><div class="meta-game-heading"><div class="eyebrow">GAME INTELLIGENCE</div><h3>War Thunder</h3><p>Choose a vehicle category.</p></div>${categories.map(([key,label])=>{const ts=group.filter(t=>String(t.mode_slug||'').startsWith(key));return `<details class="meta-list"><summary><strong>${label}</strong><small>${ts.length} published lists</small></summary><div class="meta-mode-section">${ts.map(t=>`<h4 class="meta-mode-title">${esc(modeName(t))}</h4>${renderBoard(t)}`).join('')||empty('Rankings awaiting review.')}</div></details>`}).join('')}</div>`;
}
const sections=[...new Set(group.map(t=>t.mode_slug||''))];
return `<div class="meta-game-section"><div class="meta-game-heading"><div class="eyebrow">GAME INTELLIGENCE</div><h3>${esc(g.name)}</h3><p>${esc(g.tagline)}</p></div>${sections.map(s=>{const ts=group.filter(t=>(t.mode_slug||'')===s).sort((a,b)=>Date.parse(b.reviewed_at||b.published_at||0)-Date.parse(a.reviewed_at||a.published_at||0));return `<div class="meta-mode-section"><h4 class="meta-mode-title">${esc(modeName(ts[0]))}</h4>${ts.map(t=>`<details class="meta-list" ${ts.length===1?'open':''}><summary><strong>${esc(t.role||t.title)}</strong><small>${esc(t.version_label||'Editorial rankings')} · ${(data.tier_entries||[]).filter(e=>e.tier_list_id===t.id).length} picks</small></summary>${renderBoard(t)}</details>`).join('')}</div>`}).join('')||empty('No published rankings for this selection yet.')}</div>`;
}).join('')||empty('No game hubs available.');updateMetaDice();}

document.addEventListener('click',e=>{let b=e.target.closest('[data-role]');if(b){role=b.dataset.role;renderMeta()}});
$('search').addEventListener('input',e=>{let q=e.target.value.trim().toLowerCase();$('search-results').innerHTML=q?[...(data.tier_entries||[]).filter(x=>x.name.toLowerCase().includes(q)).map(x=>`<button data-entry="${esc(x.id)}">${esc(x.name)}${pickScope((data.tier_lists||[]).find(t=>t.id===x.tier_list_id)||{}).neutral?' · Details':' · '+esc(x.tier)+' tier'}</button>`),...(data.news_posts||[]).filter(x=>x.title.toLowerCase().includes(q)).map(x=>`<button data-post="${esc(x.id)}">${esc(x.title)}</button>`)].slice(0,12).join('')||empty('No matching published content.'):''});

const library=[['apex-legends','Apex Legends','Legends · Weapons · Team strategy','🎯'],['gta-online','GTA Online','Money guides · Heists · Vehicles','🚗'],['fortnite','Fortnite','Weapons · Landing spots · Strategy','🎯'],['counter-strike-2','Counter-Strike 2','Utility · Maps · Economy','💣'],['valorant','Valorant','Agents · Lineups · Team composition','⚡'],['league-of-legends','League of Legends','Champions · Builds · Counters','⚔️'],['minecraft','Minecraft','Farms · Builds · Survival','🧱'],['roblox','Roblox','Experiences · Codes · Guides','🎮'],['ea-sports-fc','EA Sports FC','Formations · Players · Tactics','⚽'],['war-thunder','War Thunder','Vehicles · Nations · Battle ratings','✈️'],['marvel-contest-of-champions','Marvel Contest of Champions','Champions · Rank-ups · Counters','🛡️'],['monopoly-go','Monopoly GO','Dice · Events · Stickers','🎲'],['clash-royale','Clash Royale','Decks · Evolutions · Counters','👑']];
const originalRender=render;render=function(){originalRender();$('gamecards').insertAdjacentHTML('beforeend',library.filter(g=>!(data.games||[]).some(x=>x.slug===g[0])).map(g=>`<article class="panel game"><div class="game-art">${g[0]==='apex-legends'?'<img src="https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1172470/4219c147f1e094297c726d537518babba7f3ae2d/header.jpg" alt="Apex Legends" style="width:100%;height:100%;object-fit:cover" onerror="this.onerror=null;this.src=\'https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/header.jpg\'"> ':g[3]}</div><div class="tag">EXPANSION HUB</div><h3>${g[1]}</h3><p>${g[2]}</p><button data-library="${g[0]}">Explore hub →</button></article>`).join(''));};
const tips={'apex-legends':'Coordinate legend abilities, rotate with cover and choose weapons suited to your engagement range.','gta-online':'Compare setup costs and repeatable earnings before buying a business. Check weekly bonuses before grinding.','war-thunder':'Build lineups around a similar battle rating. Compare vehicles within their mode and nation, not across unrelated battle ratings.','marvel-contest-of-champions':'Prioritise champions that solve your current quest or Battlegrounds matchups; consider awakening and signature requirements.','monopoly-go':'Save dice for events with useful milestone rewards. Use low multipliers away from valuable targets and avoid chasing losses.','clash-royale':'Build around a win condition, reliable defence and a manageable elixir curve.','counter-strike-2':'Coordinate utility and team purchases; practise map-specific lineups.','valorant':'Choose agents to complement the map and team composition.','league-of-legends':'Adapt builds to lane matchup and enemy composition.','minecraft':'Prioritise sustainable food, shelter and resource farms.','roblox':'Check each experience separately for codes and progression.','ea-sports-fc':'Choose formations that fit your squad and defensive habits.','fortnite':'Plan rotations around cover, zone timing and available mobility.'};
document.addEventListener('click',e=>{const b=e.target.closest('[data-library]');if(!b)return;const g=library.find(x=>x[0]===b.dataset.library);if(!g)return;modal(`<div class="game-art">${g[0]==='apex-legends'?'<img src="https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1172470/4219c147f1e094297c726d537518babba7f3ae2d/header.jpg" alt="Apex Legends" style="width:100%;height:100%;object-fit:cover" onerror="this.onerror=null;this.src=\'https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/header.jpg\'"> ':g[3]}</div><h2>${g[1]}</h2><p>${g[2]}</p><div class="insight"><h3>Quick tactics</h3><p>${tips[g[0]]}</p></div>${g[0]==='monopoly-go'?'<h3>Dice probability calculator</h3><label>Spaces to target <select id="distance">'+Array.from({length:11},(_,i)=>`<option ${i===5?'selected':''}>${i+2}</option>`).join('')+'</select></label><label>Multiplier <select id="multiplier">'+[1,5,10,20,50,100].map(n=>`<option>${n}</option>`).join('')+'</select></label><div id="dice-result" class="insight"></div><p>Assumes two fair independent dice. Actual game randomness is not verified. Higher multipliers do not increase theoretical landing probability.</p>':''}<p class="small">Starter guide · Live rankings, events and rewards awaiting research.</p>`);if(g[0]==='monopoly-go'){const update=()=>{const d=Number($('distance').value),m=Number($('multiplier').value);$('dice-result').innerHTML=`<h3>${((6-Math.abs(d-7))/36*100).toFixed(1)}% landing chance</h3><p>${m} dice consumed per roll</p>`};$('distance').onchange=$('multiplier').onchange=update;update()}});



const codeRenderBase=render;let codeGame='';let codeFilter='active';
function renderCodes(){if(game)codeGame=game;const games=(data.games||[]).filter(g=>!game||g.slug===game).map(g=>[g.slug,g.name]);const status=c=>c.status==='expired'||(c.expires_at&&Date.parse(c.expires_at)<=Date.now())?'expired':c.status;const all=(data.redeem_codes||[]).filter(c=>['reported','verified','expired'].includes(status(c)));const selected=all.filter(c=>(!codeGame||c.game_slug===codeGame)&&(codeFilter==='all'||(codeFilter==='expired'?status(c)==='expired':status(c)!=='expired'))).sort((a,b)=>({verified:0,reported:1,expired:2}[status(a)]-({verified:0,reported:1,expired:2}[status(b)]))||((Date.parse(b.last_checked_at)||0)-(Date.parse(a.last_checked_at)||0)));const checked=c=>c.last_checked_at&&Number.isFinite(Date.parse(c.last_checked_at))?'Source checked '+new Date(c.last_checked_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Source check pending';$('codecards').innerHTML=`<div class="code-controls"><label>Game <select id="code-game">${game?'':'<option value="">All games</option>'}${games.map(g=>`<option value="${esc(g[0])}" ${codeGame===g[0]?'selected':''}>${esc(g[1])}</option>`).join('')}</select></label><label>Status <select id="code-filter">${[['active','Worth a try'],['all','All codes'],['expired','Expired archive']].map(g=>`<option value="${g[0]}" ${codeFilter===g[0]?'selected':''}>${g[1]}</option>`).join('')}</select></label><p>Find rewards worth trying first. Reported codes are sourced but not redemption-tested; availability may vary or the offer may have ended. Older codes are kept in the expired archive.</p></div>`+selected.map(c=>`<article class="panel"><div class="tag">${esc(games.find(g=>g[0]===c.game_slug)?.[1]||c.game_slug)}</div><span class="code-status ${status(c)}">${status(c)==='expired'?'REPORTED EXPIRED':status(c)==='verified'?'VERIFIED':'WORTH A TRY'}</span><h3>${esc(c.code)}</h3><p>${esc(c.reward)}</p><p class="code-check">${esc(checked(c))}</p>${link(c.source_url)} ${status(c)!=='expired'?`<button data-copy="${esc(c.code)}">Copy &amp; try</button>`:''}</article>`).join('')+(!selected.length?empty('No matching sourced codes yet. This does not mean no codes exist.'):'')+(!codeGame||codeGame==='monopoly-go'?`<article class="panel"><h3>Monopoly GO reward links</h3><p>Check the linked reward list for current offers and expiry information.</p><a href="https://www.pockettactics.com/free-monopoly-go-dice" target="_blank" rel="noopener noreferrer">Open current reward link list</a></article>`:'');$('code-game').onchange=e=>{codeGame=e.target.value;renderCodes()};$('code-filter').onchange=e=>{codeFilter=e.target.value;renderCodes()};}
render=function(){codeRenderBase();renderCodes()};renderCodes();

function renderGameContext(){const name=(data.games||[]).find(g=>g.slug===game)?.name||'';const modeName=(data.game_modes||[]).find(m=>m.game_slug===game&&m.slug===mode)?.name||'';for(const section of ['news','community']){const context=$(section+'-game-context');context.hidden=!name;context.querySelector('[data-game-label]').textContent=name?'Showing '+name+(modeName?' · '+modeName:'')+' only':'';}}
const priorPublicRender=render;
let tickerMarkup='';
render=function(){priorPublicRender();renderGameContext();const ticker=$('ticker');const nextTickerMarkup=(data.ticker_items||[]).slice().sort((a,b)=>a.priority-b.priority).map(t=>{const p=(data.news_posts||[]).find(x=>x.id===t.news_post_id);const raw=String(t.category||t.kind||p?.category||'news').toLowerCase();const type=/glitch|spot/.test(raw)?'GLITCH':/patch|update/.test(raw)?'PATCH NOTE':'NEWS';const color=type==='GLITCH'?'#ffb45d':type==='PATCH NOTE'?'#a9baff':'#a6ed86';const headline=esc(t.headline);const body=t.news_post_id?'<a data-post="'+esc(t.news_post_id)+'" href="#news">'+headline+'</a>':safe(t.url)?'<a href="'+esc(safe(t.url))+'" target="_blank" rel="noopener">'+headline+'</a>':headline;return '<span class="intel-item"><strong style="color:'+color+'">'+type+'</strong> '+body+'</span>'}).join('')||'<span class="intel-item">Welcome to Glitch Quarry</span>';if(tickerMarkup!==nextTickerMarkup){tickerMarkup=nextTickerMarkup;ticker.innerHTML=nextTickerMarkup;resetTickerMotion();}const section=$('community');section.querySelector('h2').textContent='GLITCHES & SPOTS';const nav=document.querySelector('nav a[href="#community"]');if(nav)nav.textContent='Glitches & Spots';const items=filtered('discoveries').filter(d=>['glitch','tip','spot','guide'].includes(d.discovery_type));$('discoveries').innerHTML=items.map(d=>card(d.title,d.description,(d.discovery_type||'tip')+' · '+(d.status||'reported'),link(d.source_url)+' <button data-vote="'+esc(d.id)+'">Vote ('+Number(d.vote_count||0)+')</button>')).join('')||empty('No published glitches or spots for this selection yet.');};
// Use the real scroll range, not a percentage transform. Native overflow makes every
// headline directly reachable by touch and keyboard, even when autoplay is paused.
const tickerTrack=$('ticker'),tickerToggle=$('ticker-toggle');
const tickerMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let tickerPaused=false,tickerCursor=null,tickerLastTick=null,tickerEndHold=0;
function resetTickerMotion(){tickerCursor=null;tickerEndHold=0;tickerTrack.scrollLeft=0}
function setTickerPaused(paused){tickerPaused=paused;tickerCursor=null;tickerEndHold=0;tickerToggle.textContent=paused?'Resume':'Pause';}
tickerToggle.onclick=()=>setTickerPaused(!tickerPaused);
tickerTrack.addEventListener('pointerdown',()=>setTickerPaused(true),{passive:true});
tickerTrack.addEventListener('wheel',()=>setTickerPaused(true),{passive:true});
tickerTrack.addEventListener('keydown',event=>{
 const key=event.key;
 if(!['ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(key))return;
 setTickerPaused(true);
 if(event.target!==tickerTrack)return; // Keep native link navigation and focus behavior.
 event.preventDefault();
 const max=Math.max(0,tickerTrack.scrollWidth-tickerTrack.clientWidth);
 const step=Math.max(40,tickerTrack.clientWidth*.8);
 tickerTrack.scrollLeft=key==='Home'?0:key==='End'?max:tickerTrack.scrollLeft+(['ArrowRight','PageDown'].includes(key)?step:-step);
});
function tickerTick(now){
 const max=Math.max(0,tickerTrack.scrollWidth-tickerTrack.clientWidth);
 const stopped=tickerMotion.matches||max<=1;
 if(tickerToggle.hidden!==stopped)tickerToggle.hidden=stopped;
 const dt=tickerLastTick===null?0:Math.min(100,Math.max(0,now-tickerLastTick));
 tickerLastTick=now;
 if(stopped||tickerPaused||document.hidden||tickerTrack.matches(':hover,:focus-within')){
  tickerCursor=null;tickerEndHold=0;
 }else{
  // Keep a fractional cursor to avoid integer scrollLeft rounding losing small steps.
  if(tickerCursor===null)tickerCursor=tickerTrack.scrollLeft;
  if(tickerCursor>=max){
   tickerCursor=max;tickerEndHold+=dt;
   if(tickerEndHold>=1200){tickerCursor=0;tickerEndHold=0;}
  }else{
   tickerCursor=Math.min(max,tickerCursor+dt*0.055);
  }
  tickerTrack.scrollLeft=tickerCursor;
 }
 requestAnimationFrame(tickerTick);
}
requestAnimationFrame(tickerTick);

function hasThreePicks(slug){const ids=new Set((data.tier_lists||[]).filter(t=>t.game_slug===slug).map(t=>t.id));return new Set((data.tier_entries||[]).filter(e=>ids.has(e.tier_list_id)&&e.name).map(e=>e.name.toLowerCase())).size>=3;}

// Scrollspy: follow the document order, not the menu order. Only same-page links
// participate; external destinations and URL/hash/auth state are not modified.
function initSectionNav(){
 if(typeof document.querySelectorAll!=='function'||typeof window.addEventListener!=='function')return;
 const nav=document.querySelector('header nav'),header=document.querySelector('header');
 if(!nav||!header)return;
 const links=[...nav.querySelectorAll('a[href^="#"]')].map(link=>({link,section:document.getElementById(link.getAttribute('href').slice(1))})).filter(x=>x.section);
 if(!links.length)return;
 let active=null,frame=false,anchorTarget=location.hash;
 const update=()=>{
  frame=false;
  const headerBottom=Math.max(0,header.getBoundingClientRect().bottom);
  const visibleLine=Math.max(headerBottom+26,Math.min(200,window.innerHeight*.28));
  const ordered=links.map(x=>({...x,top:x.section.getBoundingClientRect().top})).sort((a,b)=>a.top-b.top);
  // At the very end the final section can be shorter than the viewport.
  const root=document.scrollingElement||document.documentElement;
  const atEnd=root.scrollHeight-window.innerHeight<=root.scrollTop+4;
  const anchored=ordered.find(x=>x.link.getAttribute('href')===anchorTarget&&x.top>=headerBottom-2&&x.top<window.innerHeight);
  let next=(atEnd?(anchored||ordered.at(-1)):ordered.filter(x=>x.top<=visibleLine).at(-1)||ordered[0])?.link;
  if(next===active)return;
  active=next;
  for(const {link} of links){if(link===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}
  if(active&&nav.scrollWidth>nav.clientWidth+1){
   const n=nav.getBoundingClientRect(),a=active.getBoundingClientRect();
   if(a.left<n.left||a.right>n.right)nav.scrollLeft+=((a.left+a.right)-(n.left+n.right))/2;
  }
 };
 const schedule=()=>{if(!frame){frame=true;requestAnimationFrame(update)}};
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});window.addEventListener('hashchange',()=>{anchorTarget=location.hash;schedule()});
 nav.addEventListener('click',event=>{const link=event.target.closest('a[href^="#"]');if(link){anchorTarget=link.getAttribute('href');schedule()}});
 const manual=()=>{anchorTarget='';schedule()};
 window.addEventListener('wheel',manual,{passive:true});window.addEventListener('touchmove',manual,{passive:true});
 window.addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)&&!event.target.closest('input,textarea,select,button,[contenteditable]'))manual()});
 window.addEventListener('load',schedule);
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(schedule);observer.observe(header);for(const {section} of links)observer.observe(section)}
 schedule();
}
initSectionNav();
