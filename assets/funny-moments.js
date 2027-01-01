/* Glitch Quarry Funny Moments. Direct platform links only; no external media requests. */
(function(root){
'use strict';
const ytId=/^[A-Za-z0-9_-]{11}$/;
const twitchId=/^[A-Za-z0-9_-]{5,150}$/;
function parseClipURL(raw){
  if(typeof raw!=='string'||raw.length>512)return null;
  let u;try{u=new URL(raw.trim())}catch{return null}
  if(u.protocol!=='https:'||u.port||u.username||u.password)return null;
  let id='',provider='';
  if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)){
    if(u.pathname==='/watch'&&u.searchParams.getAll('v').length===1) id=u.searchParams.get('v');
    else id=(u.pathname.match(/^\/shorts\/([A-Za-z0-9_-]{11})\/?$/)||[])[1];
    if(ytId.test(id||''))provider='youtube';
  } else if(u.hostname==='youtu.be'){
    id=(u.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/)||[])[1];
    if(ytId.test(id||''))provider='youtube';
  } else if(u.hostname==='clips.twitch.tv'){
    id=(u.pathname.match(/^\/([A-Za-z0-9_-]{5,150})\/?$/)||[])[1];
    if(twitchId.test(id||''))provider='twitch';
  } else if(['twitch.tv','www.twitch.tv','m.twitch.tv'].includes(u.hostname)){
    id=(u.pathname.match(/^\/[A-Za-z0-9_]+\/clip\/([A-Za-z0-9_-]{5,150})\/?$/)||[])[1];
    if(twitchId.test(id||''))provider='twitch';
  }
  return provider?{provider,video_id:id}:null;
}
function sourceURL(provider,id){
  if(typeof id!=='string')return '';
  return provider==='youtube'&&ytId.test(id)?'https://www.youtube.com/watch?v='+id:
    provider==='twitch'&&twitchId.test(id)?'https://clips.twitch.tv/'+id:'';
}
if(typeof module!=='undefined'&&module.exports){module.exports={parseClipURL,sourceURL};return}
const doc=root.document;
const $=id=>doc.getElementById(id);
if(!$('clip-feed'))return;
const status=(id,t)=>{$(id).textContent=t};
const create=(tag,text,className)=>{const n=doc.createElement(tag);if(text!=null)n.textContent=String(text);if(className)n.className=className;return n};
const button=(text,handler,cls='clips-secondary')=>{const n=create('button',text,cls);n.type='button';n.onclick=handler;return n};
const link=(text,url,className)=>{const n=create('a',text,className);n.href=url;n.target='_blank';n.rel='noopener noreferrer';n.referrerPolicy='no-referrer';return n};
const platform=p=>p==='youtube'?'YouTube':'Twitch';
const safeId=id=>typeof id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
const rightsText={own:'Own clip',permission:'Creator permission',public_share:'Original public share link'};
const reportText={rights:'Copyright / ownership',unsafe:'Harmful or inappropriate content',personal_info:'Private information',broken:'Broken or removed link',other:'Other concern'};
let db;
try{db=root.supabase?.createClient('https://xipaygbkztdazfaairal.supabase.co','sb_publishable_xKyaxk--DT7qfX46SFpO9A_nEW3GDcJ')}catch{}
if(!db){status('clip-feed-status','The community feed could not connect. Please try again later.');return}
let user=null,moderator=false,canSubmit=false,accountVersion=0,feedVersion=0,gameMap=new Map(),filter='',page=0,busy=false;
const PAGE=30,gameName=slug=>gameMap.get(slug)||'Gaming';
const validRow=r=>r&&safeId(r.id)&&sourceURL(r.provider,r.video_id)&&typeof r.title==='string'&&typeof r.creator==='string';
function options(select,first){
  select.replaceChildren();
  const o=create('option',first);o.value='';select.append(o);
  for(const [slug,name] of gameMap){const n=create('option',name);n.value=slug;select.append(n)}
}
async function rpc(action,payload={}){
  if(!user)return {error:{message:'Sign in first.'}};
  try{return await db.rpc('quarry_clip_action',{p_action:action,p_payload:payload})}
  catch{return {error:{message:'Connection failed.'}}}
}
const friendly=(r,fallback)=>r?.error?.message&&[
 'Sign in and confirm your email before participating.',
 'This clip has already been submitted for review or published.',
 'Member clip submissions are not open yet.',
 'Submission limit reached. Please try again later.',
 'Report limit reached. Please try again later.'
].includes(r.error.message)?r.error.message:fallback;
function publicCard(r){
  const card=create('article',null,'panel clips-card');
  const art=create('div',null,'clips-art');art.setAttribute('aria-hidden','true');art.append(create('span','▶'));card.append(art);
  card.append(create('div',gameName(r.game_slug)+' · '+platform(r.provider),'clips-tag'),create('h3',r.title),create('p','Creator: '+r.creator));
  if(Number.isFinite(Date.parse(r.published_at)))card.append(create('p','Added '+new Date(r.published_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}),'small'));
  card.append(link('Watch on '+platform(r.provider)+' ↗',sourceURL(r.provider,r.video_id),'btn clips-watch'));
  if(user){
    const details=create('details');details.append(create('summary','Report this clip'));
    const label=create('label','Reason');const select=create('select');select.setAttribute('aria-label','Report reason');
    for(const [key,name] of Object.entries(reportText)){const o=create('option',name);o.value=key;select.append(o)}
    label.append(select);details.append(label);
    const msg=create('p');msg.setAttribute('role','status');
    const report=button('Send report',async()=>{
      const v=accountVersion;report.disabled=true;const res=await rpc('report',{id:r.id,reason:select.value});
      if(v!==accountVersion)return;
      msg.textContent=res.error?friendly(res,'Unable to send report. Please try again.'):
        'Report received. A moderator will review the link.';
      report.disabled=!res.error;
    });
    details.append(report,msg);card.append(details);
  } else {
    const sign=create('a','Sign in to report a clip','small');sign.href='/#my-quarry';card.append(sign);
  }
  if(moderator)card.append(button('Remove from website',()=>moderate('remove',r.id,'Remove this link from the public feed?')));
  return card;
}
async function loadFeed(reset=true){
  if(reset){page=0;$('clip-feed').replaceChildren()}
  const version=++feedVersion;
  $('clip-more').hidden=true;
  status('clip-feed-status','Loading approved moments…');
  try{
    let q=db.from('quarry_clips_public').select('id,game_slug,title,creator,provider,video_id,published_at').order('published_at',{ascending:false}).order('id',{ascending:false});
    if(filter)q=q.eq('game_slug',filter);
    const r=await q.range(page*PAGE,page*PAGE+PAGE);
    if(version!==feedVersion)return;
    if(r.error)throw r.error;
    const rows=r.data||[];
    const safe=rows.slice(0,PAGE).filter(validRow);
    $('clip-feed').append(...safe.map(publicCard));
    status('clip-feed-status',$('clip-feed').childElementCount?$('clip-feed').childElementCount+' approved moment(s) shown.':
      'No approved clips here yet. Share a moment to get the collection started.');
    $('clip-more').hidden=rows.length<=PAGE;
  }catch{
    if(version!==feedVersion)return;
    status('clip-feed-status','The clip feed is unavailable. Please refresh later.');
  }
}
function privateRow(r,kind){
  const row=create('article',null,'clips-row');
  row.append(create('div',gameName(r.game_slug)+' · '+platform(r.provider),'clips-tag'),create('h4',r.title),create('p','Creator: '+r.creator));
  const why=rightsText[r.rights_basis];
  if(why)row.append(create('p','Sharing basis: '+why,'small'));
  row.append(link('Open original ↗',sourceURL(r.provider,r.video_id),'btn clips-secondary'));
  if(kind==='mine'){
    const state=create('p','Status: '+String(r.status||'unknown').toUpperCase(),'small');row.append(state);
    if(['pending','published'].includes(r.status))row.append(button('Withdraw',()=>moderate('withdraw',r.id,'Withdraw this clip and remove its public link if published?')));
  } else if(kind==='queue'){
    const label=create('label',null,'clips-check'),check=create('input');check.type='checkbox';
    label.append(check,doc.createTextNode('I opened the original; checked creator credit, public sharing, safety, and no obvious rights or privacy issues.'));
    const approve=button('Approve & publish',()=>moderate('approve',r.id,null,{review_ack:check.checked}),'');approve.disabled=true;
    if(r.can_approve!==true){check.disabled=true;row.append(create('p','Member submissions are paused. You can reject this pending clip or review it when submissions open.','small'));}
    check.onchange=()=>{approve.disabled=!check.checked||r.can_approve!==true};
    row.append(label,approve,button('Reject',()=>moderate('reject',r.id,'Reject this submission?')));
  } else {
    row.append(create('p',String(Number(r.report_count)||0)+' report(s): '+(Array.isArray(r.reasons)?r.reasons.map(k=>reportText[k]||'Other').join(', '):'Other concern')));
    row.append(button('Remove clip',()=>moderate('remove',r.id,'Remove this link and resolve its reports?')),button('Dismiss reports',()=>moderate('dismiss_reports',r.id,'Dismiss the reports but keep the link published?')));
  }
  return row;
}
async function loadQueue(v=accountVersion){
  if(!user||!moderator)return;
  status('clip-mod-status','Loading review queue…');
  const res=await rpc('queue');
  if(v!==accountVersion||!moderator)return;
  if(res.error){status('clip-mod-status','The review queue is unavailable.');return}
  const pending=(res.data?.pending||[]).filter(validRow),reports=(res.data?.reports||[]).filter(validRow);
  $('clip-queue').replaceChildren(...pending.map(r=>privateRow(r,'queue')));
  $('clip-reports').replaceChildren(...reports.map(r=>privateRow(r,'report')));
  if(!pending.length)$('clip-queue').append(create('p','No pending clips.'));
  if(!reports.length)$('clip-reports').append(create('p','No open reports.'));
  status('clip-mod-status','Queue refreshed.');
}
async function loadAccount(v=accountVersion){
  if(!user)return;
  const r=await rpc('mine');
  if(v!==accountVersion)return;
  if(r.error){status('clip-account-status',friendly(r,'Your submission area is temporarily unavailable.'));return}
  moderator=r.data?.moderator===true;canSubmit=r.data?.can_submit===true;
  const open=r.data?.submissions_open===true;
  $('clip-account-status').textContent=open?'You are signed in. Your submitted links remain private until approved.':moderator?'Member submissions are paused. You can still add and review curator-selected links.':'Member clip submissions are not open yet. You can still browse approved moments, report concerns and withdraw earlier clips.';
  $('clip-signin').hidden=true;$('clip-submit').hidden=!canSubmit;
  $('clip-mine-section').hidden=false;
  const mine=(r.data?.items||[]).filter(validRow);
  $('clip-mine').replaceChildren(...mine.map(x=>privateRow(x,'mine')));
  if(!mine.length)$('clip-mine').append(create('p','You haven’t submitted a clip yet.'));
  $('clip-mod-section').hidden=!moderator;
  if(moderator)await loadQueue(v);
}
async function moderate(action,id,prompt,payload={}){
  if(busy||!safeId(id)||!user)return;
  if(action!=='withdraw'&&!moderator)return;
  if(prompt&&!root.confirm(prompt))return;
  busy=true;const v=accountVersion;
  status(action==='withdraw'?'clip-submit-status':'clip-mod-status','Saving…');
  const res=await rpc(action,{id,...payload});busy=false;
  if(v!==accountVersion)return;
  if(res.error){status(action==='withdraw'?'clip-submit-status':'clip-mod-status','Could not save this decision. Refresh and try again.');return}
  status('clip-submit-status',action==='withdraw'?'Clip withdrawn.':'');
  await loadAccount(v);await loadFeed(true);
  if(v===accountVersion&&action!=='withdraw')status('clip-mod-status',action==='approve'?'Clip published.':'Decision saved.');
}
function clearPrivate(){
  moderator=false;canSubmit=false;$('clip-submit').hidden=true;$('clip-signin').hidden=false;
  $('clip-submit').reset();$('clip-game').value=filter;
  $('clip-mine-section').hidden=true;$('clip-mine').replaceChildren();
  $('clip-mod-section').hidden=true;$('clip-queue').replaceChildren();$('clip-reports').replaceChildren();
  status('clip-submit-status','');status('clip-mod-status','');
}
async function changeAccount(session){
  const next=session?.user?.id||null;
  if(next===user&&accountVersion>0)return;
  user=next;accountVersion++;const v=accountVersion;
  clearPrivate();status('clip-account-status',user?'Checking your account…':'Sign in to check submission availability, report concerns or track an earlier clip.');
  // Purge old account-only controls immediately; never leave an old moderator UI visible.
  feedVersion++;$('clip-feed').replaceChildren();
  if(user)await loadAccount(v);
  if(v===accountVersion)await loadFeed(true);
}
$('clip-submit').onsubmit=async e=>{
  e.preventDefault();if(!user||!canSubmit||busy)return;
  const parsed=parseClipURL($('clip-url').value);
  if(!parsed){status('clip-submit-status','Use an original HTTPS YouTube watch/Short or Twitch Clip link.');return}
  if(!$('clip-submit').checkValidity()||!gameMap.has($('clip-game').value)||!$('clip-ack').checked)return;
  const payload={...parsed,game_slug:$('clip-game').value,title:$('clip-title').value.trim(),creator:$('clip-creator').value.trim(),
    rights_basis:$('clip-rights').value,rights_ack:true};
  busy=true;$('clip-submit-button').disabled=true;const v=accountVersion;
  const res=await rpc('submit',payload);busy=false;$('clip-submit-button').disabled=false;
  if(v!==accountVersion)return;
  if(res.error){status('clip-submit-status',friendly(res,'Unable to submit. Check the link, creator and sharing details.'));return}
  $('clip-submit').reset();$('clip-game').value=filter;
  status('clip-submit-status','Submitted for review. It is not public yet.');await loadAccount(v);
};
$('clip-filter').onchange=e=>{filter=e.target.value;if(!$('clip-game').value)$('clip-game').value=filter;loadFeed(true)};
$('clip-more').onclick=()=>{page++;loadFeed(false)};
$('clip-mod-refresh').onclick=()=>loadQueue();
async function initialize(){
  try{
    const r=await db.from('games').select('slug,name').eq('published',true).order('sort_order');
    if(r.error)throw r.error;
    gameMap=new Map((r.data||[]).filter(x=>typeof x.slug==='string'&&/^[a-z0-9-]+$/.test(x.slug)&&typeof x.name==='string').map(x=>[x.slug,x.name]));
    options($('clip-filter'),'All games');options($('clip-game'),'Choose a game…');
    const slug=new URL(root.location.href).searchParams.get('game');
    if(gameMap.has(slug)){filter=slug;$('clip-filter').value=slug;$('clip-game').value=slug}
    $('clip-filter').disabled=false;
  }catch{status('clip-feed-status','Could not load game filters.')}
  db.auth.onAuthStateChange((_event,session)=>{root.setTimeout(()=>changeAccount(session),0)});
  // Do not call other Supabase methods from inside the auth-state callback.
}
initialize();
})(typeof window==='undefined'?globalThis:window);
