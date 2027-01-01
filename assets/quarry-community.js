'use strict';
(() => {
const db=window.supabase?.createClient('https://xipaygbkztdazfaairal.supabase.co','sb_publishable_xKyaxk--DT7qfX46SFpO9A_nEW3GDcJ');
const $=id=>document.getElementById('qct-'+id);
const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v);
const pageSize=20,query=new URLSearchParams(location.search);
const state={user:null,username:'',nameLoaded:false,moderator:false,open:false,games:[],game:'',view:query.get('view')==='discuss'?'discuss':'team',teamPage:0,discussionPage:0,teamRows:[],discussionRows:[],requests:[],blocked:[],thread:null,epoch:0,read:0,replyRead:0,posting:false};
const reserved=['admin','administrator','moderator','support','staff','official','glitchquarry','glitch_quarry','system','root','dot','owner'];
const nameOK=v=>/^[A-Za-z][A-Za-z0-9_]{2,19}$/.test(v)&&!reserved.includes(v.toLowerCase());
const tagOK=v=>/^[A-Za-z0-9_#-]{3,32}$/.test(v)&&/[A-Za-z]/.test(v);
const noContact=v=>!(/https?:|www\.|@|discord\.gg|(?:\d[\s.-]?){7,}/i.test(v));
const member=()=>!!state.user&&!!state.username;
const singlePlayer=()=>['gta-6','assassins-creed-odyssey'].includes(state.game);
const date=v=>Number.isFinite(Date.parse(v))?new Date(v).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';
const gameName=slug=>state.games.find(g=>g.slug===slug)?.name||slug;
const status=s=>{$('status').textContent=s};
const empty=s=>'<div class="qct-card">'+esc(s)+'</div>';
const validGame=slug=>state.games.some(g=>g.slug===slug);
const action=(text,name,id,extra='')=>'<button type="button" class="qct-secondary" data-action="'+esc(name)+'" data-id="'+esc(id)+'" '+extra+'>'+esc(text)+'</button>';
const current=(epoch,game=state.game)=>epoch===state.epoch&&game===state.game;
const labelStatus=s=>({pending:'Pending review',published:'Open',removed:'Removed',closed:'Closed',accepted:'Accepted',declined:'Declined',cancelled:'Cancelled'}[s]||'Unavailable');
function renderAccount(){
 $('signed-out').hidden=!!state.user;$('signed-in').hidden=!state.user;
 $('greeting').textContent=state.username?'Hello, '+state.username:'Hello, player';
 $('account-button').textContent=state.user?(state.username?'Hello, '+state.username:'My account'):'Sign in';
 $('no-name').hidden=!state.user||!!state.username||!state.nameLoaded;
 $('name-status').textContent=state.user&&!state.nameLoaded?'Loading your username…':'';
 $('listing-details').hidden=!member()||singlePlayer()||!state.open; $('discuss-details').hidden=!member()||!state.open;
 $('requests-section').hidden=!member();$('block-section').hidden=!member();$('moderation').hidden=!state.moderator;
}
function closeThread(){state.thread=null;state.replyRead++;$('thread').hidden=true;$('reply-form').reset();$('replies').textContent='';}
function clearPrivate(){
 state.username='';state.nameLoaded=false;state.moderator=false;state.teamRows=[];state.discussionRows=[];state.requests=[];state.blocked=[];
 $('listings').textContent='';$('discussions').textContent='';$('requests').textContent='';$('block-list').textContent='';$('review-list').textContent='';
 $('listing-form').reset();$('discuss-form').reset();$('name-form').reset();$('login-form').reset();
 $('listing-details').open=false;$('discuss-details').open=false;
 if($('action-dialog').open)closeAction();$('action-body').textContent='';closeThread();
}
async function setUser(user){
 const id=user?.id||null;
 if(id===(state.user?.id||null)&&state.user!==null)return;
 state.user=user||null;state.epoch++;state.read++;state.posting=false;clearPrivate();
 renderAccount();
 if(user){
   const epoch=state.epoch;
   try{
     const [profile,mod]=await Promise.all([db.from('quarry_usernames').select('username').eq('user_id',id).maybeSingle(),db.rpc('quarry_community_is_moderator')]);
     if(epoch!==state.epoch)return;
     state.nameLoaded=!profile.error;state.username=profile.data?.username||'';state.moderator=mod.data===true&&!mod.error;
     if(profile.error)status('Could not load your community username. Please refresh.');
   }catch{if(epoch===state.epoch)status('Could not connect your community account. Please refresh.')}
 }
 renderAccount();await load();if(state.moderator)await loadModeration();
}
function renderView(){
 $('team-section').hidden=state.view!=='team';$('discuss-section').hidden=state.view!=='discuss';
 $('team-tab').setAttribute('aria-pressed',String(state.view==='team'));$('discuss-tab').setAttribute('aria-pressed',String(state.view==='discuss'));
 $('singleplayer').hidden=!singlePlayer();$('team-content').hidden=singlePlayer();
 $('game-link').href=validGame(state.game)?'/games/'+encodeURIComponent(state.game)+'/':'/games/';
 $('team-title').textContent=state.game?gameName(state.game)+' teammates':'Players looking for teammates';
 $('discuss-title').textContent=state.game?gameName(state.game)+' discussions':'Join the conversation';
 renderAccount();
}
function setView(view){
 state.view=view;closeThread();renderView();load();
 const u=new URL(location.href);u.searchParams.set('view',view==='discuss'?'discuss':'team');u.searchParams.set('game',state.game);try{history.replaceState(null,'',u.href)}catch{}
}
function renderListings(){
 const rows=state.teamRows;
 $('listings').innerHTML=rows.map(l=>{
   const own=member()&&l.owner_name===state.username,active=l.status==='published'&&Date.parse(l.expires_at)>Date.now();
   const requested=state.requests.some(r=>r.listing_id===l.id&&r.sender_name===state.username);
   let buttons='';
   if(own&&['pending','published'].includes(l.status))buttons=action('Close listing','close-listing',l.id);
   else if(active){buttons=member()?(requested?'<span class="qct-tag">Request already sent</span>':state.open?action('Request to team up','request',l.id):'')+action('Report','report-team',l.id)+action('Block player','block',l.owner_name):action('Sign in to request','signin','');}
   return '<article class="qct-card"><span class="qct-tag">'+esc(l.status==='pending'?'Pending review · only you can see this':labelStatus(l.status))+'</span><h3>@'+esc(l.owner_name)+'</h3><p class="qct-meta">'+esc(l.platform)+' · '+esc(l.region)+' · '+esc(l.activity)+'</p><p>'+esc(l.seats)+' requested space'+(l.seats===1?'':'s')+' · Expires '+esc(date(l.expires_at))+'</p><div class="qct-actions">'+buttons+'</div></article>';
 }).join('')||empty('No open team-up listings for this game yet. Create one to start finding players.');
}
function renderRequests(){
 $('requests').innerHTML=state.requests.map(r=>{
   const host=r.host_name===state.username,other=host?r.sender_name:r.host_name;
   let buttons='';
   if(host&&r.status==='pending')buttons+=(state.open?action('Accept','accept',r.id):'')+action('Decline','decline',r.id);
   if(r.status==='pending'||r.status==='accepted')buttons+=action('Cancel','cancel-request',r.id);
   if(r.status==='accepted'&&state.open)buttons+=action('Reveal in-game tags','reveal',r.id);
   buttons+=action('Report request','report-request',r.id)+action('Block player','block',other);
   return '<article class="qct-card"><span class="qct-tag">'+esc(labelStatus(r.status))+'</span><h4>'+esc(gameName(r.game_slug))+' · @'+esc(other)+'</h4><p class="qct-meta">'+(host?'Incoming from player':'Sent to host')+' · '+esc(date(r.created_at))+'</p><div class="qct-actions">'+buttons+'</div></article>';
 }).join('')||empty('No requests yet. Send one from a published listing.');
 $('block-list').innerHTML=state.blocked.map(b=>'<p>@'+esc(b.blocked_name)+' '+action('Unblock','unblock',b.blocked_name)+'</p>').join('')||'<p>No blocked players.</p>';
}
function renderDiscussions(){
 $('discussions').innerHTML=state.discussionRows.map(d=>'<article class="qct-card"><p class="qct-meta">@'+esc(d.author_name)+' · '+esc(date(d.created_at))+'</p>'+(d.status==='pending'?'<span class="qct-tag">Pending review · only you can see this</span>':'')+'<h3>'+esc(d.title)+'</h3><p class="qct-body">'+esc(d.body)+'</p><div class="qct-actions">'+(d.status==='published'?action('Read / reply','open-thread',d.id)+(member()?action('Report','report-discussion',d.id):''):'<small>Awaiting moderator approval.</small>')+'</div></article>').join('')||empty('No discussions for this game yet. Start the first conversation.');
}
async function load(){
 if(!db||!validGame(state.game))return;
 const epoch=state.epoch,slug=state.game,read=++state.read;
 status('Loading community…');
 const active=()=>current(epoch,slug)&&state.read===read;
 try{
   const gate=await db.rpc('quarry_community_open');if(!active())return;state.open=gate.data===true&&!gate.error;$('pilot-paused').hidden=state.open;renderAccount();
   if(state.view==='team'&&!singlePlayer()){
     const page=state.teamPage;
     const queries=[db.from('quarry_team_listings').select('id,game_slug,owner_name,platform,region,activity,seats,status,created_at,expires_at').eq('game_slug',slug).in('status',['pending','published']).gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).range(page*pageSize,page*pageSize+pageSize)];
     if(member())queries.push(db.from('quarry_team_requests').select('id,listing_id,sender_name,host_name,game_slug,status,created_at').order('created_at',{ascending:false}).limit(50),db.from('quarry_team_blocks').select('blocked_name').order('blocked_name'));
     const results=await Promise.all(queries);if(!active())return;
     if(results.some(r=>r.error))throw Error('load failed');
     const rows=(results[0].data||[]).filter(r=>r.game_slug===slug&&uuid(r.id));state.teamRows=rows.slice(0,pageSize);state.requests=(results[1]?.data||[]).filter(r=>uuid(r.id));state.blocked=results[2]?.data||[];
     $('team-prev').hidden=page===0;$('team-next').hidden=rows.length<=pageSize;$('team-page').textContent='Page '+(page+1);
     renderListings();renderRequests();
   }else if(state.view==='discuss'){
     const page=state.discussionPage,res=await db.from('quarry_discussions').select('id,game_slug,author_name,title,body,status,created_at').eq('game_slug',slug).order('created_at',{ascending:false}).range(page*pageSize,page*pageSize+pageSize);
     if(!active())return;if(res.error)throw Error('load failed');
     const rows=(res.data||[]).filter(r=>r.game_slug===slug&&uuid(r.id));state.discussionRows=rows.slice(0,pageSize);renderDiscussions();
     $('discuss-prev').hidden=page===0;$('discuss-next').hidden=rows.length<=pageSize;$('discuss-page').textContent='Page '+(page+1);
   }
   if(active())status('');
 }catch{if(active()){state.teamRows=[];state.discussionRows=[];state.requests=[];state.blocked=[];$('listings').textContent='';$('discussions').textContent='';$('requests').textContent='';$('block-list').textContent='';status('Community is temporarily unavailable. Please try Refresh again.');}}
}
async function openThread(id){
 const t=state.discussionRows.find(r=>r.id===id&&r.status==='published');if(!t)return;
 state.thread=id;$('thread').hidden=false;$('thread-title').textContent=t.title;$('thread-body').textContent=t.body;$('reply-form').hidden=!member()||!state.open;$('replies').textContent='Loading replies…';
 const epoch=state.epoch,slug=state.game,read=++state.replyRead;
 try{
   const res=await db.from('quarry_discussion_replies').select('id,discussion_id,author_name,body,status,created_at').eq('discussion_id',id).order('created_at',{ascending:false}).limit(50);
   if(!current(epoch,slug)||state.thread!==id||read!==state.replyRead)return;if(res.error)throw Error('load failed');
   $('replies').innerHTML=(res.data||[]).filter(r=>uuid(r.id)&&r.discussion_id===id).map(r=>'<article class="qct-card"><p class="qct-meta">@'+esc(r.author_name)+' · '+esc(date(r.created_at))+'</p>'+(r.status==='pending'?'<span class="qct-tag">Pending review</span>':'')+'<p class="qct-body">'+esc(r.body)+'</p>'+(r.status==='published'&&member()?action('Report reply','report-reply',r.id):'')+'</article>').join('')||empty('No replies yet.');
   $('thread').scrollIntoView({block:'start'});
 }catch{if(current(epoch,slug)&&read===state.replyRead)$('replies').textContent='Replies are temporarily unavailable.';}
}
async function loadModeration(){
 if(!state.moderator)return;const epoch=state.epoch;
 try{
  const res=await db.rpc('quarry_community_review_queue');if(epoch!==state.epoch||!state.moderator)return;
  if(res.error)throw Error('review failed');
  $('review-list').innerHTML=(res.data||[]).filter(r=>uuid(r.id)&&['team','request','discussion','reply'].includes(r.kind)).map(r=>{
   const id=r.kind+':'+r.id;const controls=(state.open&&r.status==='pending'&&r.kind!=='request'?action('Approve','moderate-approve',id):'')+(['pending','published','accepted'].includes(r.status)?action(r.kind==='request'?'Cancel match':'Remove / reject','moderate-remove',id):'')+(Number(r.report_count)>0?action('Dismiss reports','moderate-dismiss_report',id):'');
   return '<article class="qct-card qct-review-card"><span class="qct-tag">'+esc(r.kind)+' · '+esc(r.status)+' · '+esc(r.report_count)+' reports</span><p>'+esc(gameName(r.game_slug))+' · @'+esc(r.author_name)+'</p><h4>'+esc(r.title)+'</h4><p class="qct-body">'+esc(r.body)+'</p><div class="qct-actions">'+controls+'</div></article>';
  }).join('')||'<p>Queue clear.</p>';
 }catch{if(epoch===state.epoch)$('review-list').textContent='Review queue temporarily unavailable.';}
}
function safeError(res){
 if(res?.error?.code==='23505')return 'Already submitted, username taken, or duplicate entry.';
 if(res?.error?.code==='42501')return 'This action is unavailable. Use a verified account and check the listing is still active.';
 return 'Could not complete the action. The entry may be expired, full or unavailable, or a submission limit reached.';
}
async function mutate(fn,success,form=null,after=null,errTarget=status){
 if(!db||state.posting)return false;
 const epoch=state.epoch;state.posting=true;const button=form?.querySelector('button[type="submit"]');if(button)button.disabled=true;
 try{
   const res=await fn();if(epoch!==state.epoch)return false;
   if(res?.error||res?.data===false){errTarget(safeError(res));return false;}
   if(form)form.reset();if(after)await after();if(epoch===state.epoch)status(success);return true;
 }catch{if(epoch===state.epoch)errTarget('Could not complete the action. Try again later.');return false;}
 finally{if(epoch===state.epoch){state.posting=false;if(button)button.disabled=false;}}
}
function dialog(title,body,handler){
 $('action-title').textContent=title;$('action-body').innerHTML=body;$('action-status').textContent='';
 if(!$('action-dialog').open)$('action-dialog').showModal();
 const form=$('action-body').querySelector('form');
 if(form)form.onsubmit=async e=>{e.preventDefault();await handler(form)};
}
const dialogError=s=>{$('action-status').textContent=s};
function confirmAction(title,text,handler){dialog(title,'<p>'+esc(text)+'</p><form class="qct-form"><button type="submit">Confirm</button></form>',handler)}
function requireMember(){if(!member()){if(!state.user){$('login-details').open=true;}$('account').scrollIntoView({block:'start'});status('Sign in and choose a public username first.');return false;}return true;}
function reportDialog(kind,id){
 if(!requireMember()||!uuid(id))return;
 dialog('Report content','<p>Report this item for moderator review. Reporters remain private.</p><form class="qct-form"><label>Reason<select name="reason"><option value="spam">Spam</option><option value="abuse">Harassment or abuse</option><option value="personal_information">Private information</option><option value="other">Other concern</option></select></label><button type="submit">Submit report</button></form>',form=>{
   const reason=new FormData(form).get('reason'),isTeam=['team','request'].includes(kind),key=kind==='team'?'listing_id':kind==='request'?'request_id':kind==='discussion'?'discussion_id':'reply_id';
   return mutate(()=>db.from(isTeam?'quarry_team_reports':'quarry_discussion_reports').insert({[key]:id,reason}),'Report submitted for review.',form,async()=>{closeAction();},dialogError);
 });
}
$('account-button').onclick=()=>{if(!state.user)$('login-details').open=true;$('account').scrollIntoView({block:'start'});};
$('login-form').onsubmit=async e=>{
 e.preventDefault();const form=e.currentTarget,fields=new FormData(form);const button=form.querySelector('button');button.disabled=true;
 try{const res=await db.auth.signInWithPassword({email:String(fields.get('email')).trim(),password:String(fields.get('password'))});
  if(res.error){status('Sign-in failed. Check your password and verified email.');return;}
  form.reset();$('login-details').open=false;await setUser(res.data.user||res.data.session?.user);status('Signed in successfully.');
 }catch{status('Sign-in temporarily unavailable.')}finally{button.disabled=false;}
};
$('signout').onclick=async()=>{try{const res=await db.auth.signOut();if(res.error){status('Sign-out failed. Try again.');return;}await setUser(null);status('Signed out.');}catch{status('Sign-out failed. Try again.');}};
$('name-form').onsubmit=e=>{
 e.preventDefault();const form=e.currentTarget,v=String(new FormData(form).get('username')).trim();
 if(!state.user||!nameOK(v))return status('Choose a valid, non-reserved username.');
 mutate(()=>db.from('quarry_usernames').insert({username:v}),'Username saved.',form,async()=>{state.username=v;state.nameLoaded=true;renderAccount();await load();});
};
$('listing-form').onsubmit=e=>{
 e.preventDefault();if(!requireMember()||!state.open||singlePlayer()||!validGame(state.game))return;
 const f=e.currentTarget,v=Object.fromEntries(new FormData(f)),tag=String(v.game_tag).trim();
 if(!tagOK(tag)||!v.adult_confirmed)return status('Use an in-game tag only and confirm the adult-only pilot rule.');
 mutate(()=>db.from('quarry_team_listings').insert({game_slug:state.game,platform:v.platform,region:v.region,activity:v.activity,seats:Number(v.seats),duration_hours:Number(v.duration_hours),game_tag:tag,adult_confirmed:true}),'Listing submitted; visible to others after approval.',f,async()=>{$('listing-details').open=false;state.teamPage=0;await load();});
};
$('discuss-form').onsubmit=e=>{
 e.preventDefault();if(!requireMember()||!state.open||!validGame(state.game))return;const f=e.currentTarget,v=Object.fromEntries(new FormData(f));
 const title=v.title.trim(),body=v.body.trim();if(!noContact(title)||!noContact(body))return status('Remove links, contact information and phone numbers.');
 if(title.length<5||body.length<10)return status('Please provide a longer title and message.');
 mutate(()=>db.from('quarry_discussions').insert({game_slug:state.game,title,body}),'Discussion submitted; awaiting approval.',f,async()=>{$('discuss-details').open=false;state.discussionPage=0;await load();});
};
$('reply-form').onsubmit=e=>{
 e.preventDefault();if(!requireMember()||!state.open||!uuid(state.thread))return;
 const f=e.currentTarget,body=String(new FormData(f).get('body')).trim(),id=state.thread;if(body.length<2||!noContact(body))return status('Write a game-related reply without private details or links.');
 mutate(()=>db.from('quarry_discussion_replies').insert({discussion_id:id,body}),'Reply submitted for review.',f,async()=>openThread(id));
};
$('game').onchange=e=>{if(!validGame(e.target.value))return;state.game=e.target.value;state.teamPage=state.discussionPage=0;state.teamRows=[];state.discussionRows=[];$('listings').textContent='';$('discussions').textContent='';$('listing-form').reset();$('discuss-form').reset();$('listing-details').open=false;$('discuss-details').open=false;setView(state.view);};
$('team-tab').onclick=()=>setView('team');$('discuss-tab').onclick=()=>setView('discuss');
$('refresh').onclick=load;$('discuss-refresh').onclick=load;$('review-refresh').onclick=loadModeration;
$('team-prev').onclick=()=>{state.teamPage=Math.max(0,state.teamPage-1);load();};$('team-next').onclick=()=>{state.teamPage++;load();};
$('discuss-prev').onclick=()=>{state.discussionPage=Math.max(0,state.discussionPage-1);load();};$('discuss-next').onclick=()=>{state.discussionPage++;load();};
function closeAction(){ $('action-body').textContent='';$('action-status').textContent='';if($('action-dialog').open)$('action-dialog').close(); }
$('thread-close').onclick=closeThread;$('action-close').onclick=()=>closeAction();
$('action-dialog').addEventListener('cancel',()=>{$('action-body').textContent='';$('action-status').textContent='';});
$('action-dialog').addEventListener('close',()=>{if(!$('action-dialog').open){$('action-body').textContent='';$('action-status').textContent='';}});
document.addEventListener('click',async e=>{
 const button=e.target.closest('button[data-action]');if(!button)return;const kind=button.dataset.action,id=button.dataset.id;
 if(kind==='signin'){requireMember();return}
 if(kind==='open-thread'&&uuid(id)){await openThread(id);return}
 if(!requireMember())return;
 if(kind==='request'&&uuid(id)&&state.open){
   dialog('Request to team up','<p>Share your in-game player tag only if this request is accepted. No private contact or social ID.</p><form class="qct-form"><label>In-game player tag<input name="sender_tag" minlength="3" maxlength="32" required autocomplete="off"></label><label class="qct-check"><input name="adult_confirmed" type="checkbox" required> I am 18 or over. This is my in-game tag only.</label><button type="submit">Send team-up request</button></form>',f=>{
     const v=Object.fromEntries(new FormData(f)),tag=String(v.sender_tag).trim();if(!tagOK(tag)||!v.adult_confirmed)return dialogError('Enter an in-game tag and confirm the adult-only pilot.');
     return mutate(()=>db.from('quarry_team_requests').insert({listing_id:id,sender_tag:tag,adult_confirmed:true}),'Team-up request sent.',f,async()=>{closeAction();await load();},dialogError);
   });return;
 }
 if(kind==='reveal'&&uuid(id)&&state.open){
   const epoch=state.epoch,res=await db.rpc('quarry_team_match_tags',{request_id:id});if(epoch!==state.epoch)return;
   if(res.error||!res.data?.length){status('Tags no longer available. This match may be expired, closed or blocked.');return;}
   dialog('Accepted match','<p>Use the game’s own friend or party search. Do not copy these tags elsewhere or share private contact details.</p><p id="qct-match-tag" class="qct-match-tag"></p>',()=>{});
   $('match-tag').textContent='Host in-game tag: '+String(res.data[0].host_tag)+'\nRequester in-game tag: '+String(res.data[0].sender_tag);return;
 }
 if(kind.startsWith('report-')){reportDialog(kind.slice(7),id);return}
 if(kind==='block'&&nameOK(id)){confirmAction('Block player','Hide @'+id+' from your team-up listings, requests and accepted matches. Report abuse separately before blocking.',f=>mutate(()=>db.from('quarry_team_blocks').insert({blocked_name:id}),'Player blocked.',f,async()=>{closeAction();await load();},dialogError));return}
 if(kind==='unblock'&&nameOK(id)){confirmAction('Unblock player','Unblock @'+id+'? Active matches may be visible again.',f=>mutate(()=>db.from('quarry_team_blocks').delete().eq('blocked_name',id),'Player unblocked.',f,async()=>{closeAction();await load();},dialogError));return}
 if(kind==='close-listing'&&uuid(id)){confirmAction('Close listing','No new requests or tag access will be available for this listing.',f=>mutate(()=>db.from('quarry_team_listings').update({status:'closed'}).eq('id',id).select('id').maybeSingle().then(r=>r.data?r:{error:r.error||{code:'unavailable'}}),'Listing closed.',f,async()=>{closeAction();await load();},dialogError));return}
 if(['accept','decline','cancel-request'].includes(kind)&&uuid(id)){if(kind==='accept'&&!state.open)return;
   const next=kind==='accept'?'accepted':kind==='decline'?'declined':'cancelled';
   confirmAction(kind==='accept'?'Accept team-up request?':'Change request status',kind==='accept'?'Both players’ in-game tags become available to each other for this active listing. No personal details.':'The request will no longer be active.',f=>mutate(()=>db.from('quarry_team_requests').update({status:next}).eq('id',id).select('id').maybeSingle().then(r=>r.data?r:{error:r.error||{code:'unavailable'}}),'Request '+next+'.',f,async()=>{closeAction();await load();},dialogError));return
 }
 if(state.moderator&&kind.startsWith('moderate-')){
   const [item_kind,item_id]=id.split(':'),decision=kind.slice(9);if(!['team','request','discussion','reply'].includes(item_kind)||!uuid(item_id)||!['approve','remove','dismiss_report'].includes(decision))return;
   confirmAction('Review content',decision==='approve'?'Confirm review: this content will become publicly visible.':'Confirm the moderation decision.',f=>mutate(()=>db.rpc('quarry_community_review_item',{item_kind,item_id,decision}),'Moderation decision saved.',f,async()=>{closeAction();await Promise.all([load(),loadModeration()]);},dialogError));
 }
});
async function init(){
 if(!db){status('Community database unavailable. Please refresh.');return;}
 try{
   const res=await db.from('games').select('slug,name,sort_order').eq('published',true).order('sort_order');if(res.error)throw Error('games failed');
   state.games=(res.data||[]).filter(g=>/^[a-z0-9-]+$/.test(g.slug));state.game=validGame(query.get('game'))?query.get('game'):(state.games[0]?.slug||'');
   $('game').innerHTML=state.games.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+'</option>').join('');$('game').value=state.game;$('game').disabled=false;
   renderView();const session=await db.auth.getSession();await setUser(session.data?.session?.user||null);
   db.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>setUser(session?.user||null),0)});
 }catch{status('Community is temporarily unavailable. Please refresh.');}
}
init();
})();
