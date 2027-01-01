// Public content snapshot only. No API credentials, network queries or account state at build time.
const fs=require('node:fs');
const slugOf=title=>String(title||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,84).replace(/-+$/,'')||'article';
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i, gameSlug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const priorGta={
 'bb76533d-aa20-4c71-bd38-2990519c1452':'guides/gta-6-giant-crab/',
 '68dc4628-8a23-48f1-ace9-cd32f2f3cd12':'guides/gta-6-fishing/',
 'cc10b3dd-3d40-45e2-9532-5c2b937383c8':'guides/gta-6-cheat-codes/',
 '7769a872-3432-4293-9a06-10da6eb3c3ea':'guides/gta-6-sunrise-rv-park/'
};
const safeSource=raw=>{try{const u=new URL(raw);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}};
const escape=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const dateOf=t=>new Date(t).toISOString().slice(0,10);
function articleBodyMarkup(raw){
 return String(raw??'').replace(/\\n/g,'\n').replace(/\r\n?/g,'\n').split(/\n\s*\n/).filter(p=>p.trim()).map(block=>{
  const lines=block.trim().split('\n'),first=lines[0].trim();
  const headingText=first.replace(/\bx\d+\b/g,m=>m.toUpperCase());
  const heading=first.length<=100&&/[A-Z]{3}/.test(first)&&headingText===headingText.toUpperCase()&&!/^HTTPS?:/i.test(first);
  const paragraph=values=>values.length?'<p>'+values.map(escape).join('<br>')+'</p>':'';
  return heading?'<h3>'+escape(first)+'</h3>'+paragraph(lines.slice(1)):paragraph(lines);
 }).join('');
}
function expandSEO(pages, snapshot, previousRoutes={}){
 const now=Date.now(), captured=Date.parse(snapshot.snapshot_at);
 if(!Number.isFinite(captured)||captured>now)throw Error('Invalid public snapshot date');
 const games=(snapshot.games||[]).filter(g=>g.published===true&&gameSlug.test(g.slug)&&String(g.name||'').trim()).sort((a,b)=>a.sort_order-b.sort_order);
 if(new Set(games.map(g=>g.slug)).size!==games.length)throw Error('Duplicate public game');
 const gamesBySlug=new Map(games.map(g=>[g.slug,g]));
 const seen=new Set(), paths=new Set(pages.map(p=>p.path));
 const posts=(snapshot.news_posts||[]).filter(p=>p.status==='published'&&uuid.test(p.id)&&String(p.title||'').trim()&&Number.isFinite(Date.parse(p.published_at))&&Date.parse(p.published_at)<=captured&&(!p.game_slug||gamesBySlug.has(p.game_slug))).sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at)||a.id.localeCompare(b.id)).filter(p=>{const id=p.id.toLowerCase();if(seen.has(id))return false;seen.add(id);return true});
 const routeMap={};
 for(const p of posts){
  const prefix=p.category==='guide'?'guides/':'news/', id=p.id.toLowerCase();
  // Preserve the published URLs of the four existing GTA guides. UUID suffixes are collision-free.
  const previous=previousRoutes[id];
  const stable=typeof previous==='string'&&/^(news|guides)\/[a-z0-9-]+-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\/$/.test(previous)&&previous.endsWith('-'+id+'/')?previous:'';
  const path=priorGta[id]||stable||prefix+slugOf(p.title)+'-'+id+'/';
  if(paths.has(path)&&!priorGta[id])throw Error('Duplicate article route: '+path);
  paths.add(path);routeMap[id]=path;
  const g=gamesBySlug.get(p.game_slug), name=g?.name||'General gaming', section=p.category==='guide'?'Hints & Tips':'Gaming news';
  const source=safeSource(p.source_url);
  const title=String(p.title), summary=String(p.summary||'').trim(), body=String(p.body||'').replace(/\\n/g,'\n').trim();
  const link='<p><a href="/?article='+id+'#news">Open the current article and save it on Glitch Quarry →</a></p>';
  const content='<p class="article-published">Published <time datetime="'+escape(p.published_at)+'">'+dateOf(p.published_at)+'</time></p><p class="small">'+escape(name)+' · '+escape(p.category||'news')+'</p>'+
   (summary?'<p class="article-lead">'+escape(summary)+'</p>':'')+
   '<div class="article-body">'+articleBodyMarkup(body)+'</div>'+
   (source?'<p>Source: <a href="'+escape(source)+'" rel="noopener noreferrer" target="_blank">'+escape(new URL(source).hostname)+'</a></p>':'<p class="small">No source link supplied with this article.</p>')+
   link+'<p class="small">Public snapshot from '+dateOf(captured)+'. For time-limited rewards and changing game mechanics, check the latest information and source.</p>'+
   '<p><a href="/'+(g?'games/'+g.slug+'/':prefix)+'">More '+escape(name)+' intelligence →</a></p>'+
   '<div class="article-copy-actions" data-article-copy><button type="button" id="article-share-copy" aria-label="Copy article link">Copy link</button><span id="article-share-status" class="article-copy-status" role="status" aria-live="polite"></span><input class="article-copy-fallback" type="url" id="article-share-url" aria-label="Article link for manual copy" readonly hidden value="https://glitchquarry.com/?article='+id+'#news"></div><script defer src="/assets/article-copy.js"></script>';
  const crumbs=[['Home',''],[section,prefix],...(g?[[g.name,'games/'+g.slug+'/']]:[]),[title,path]];
  const page={path,title,description:summary.slice(0,250)||title,body:content,crumbs,article:true,publishedAt:p.published_at,source};
  const old=pages.findIndex(x=>x.path===path);
  if(old>=0)pages[old]=page;else pages.push(page);
 }
 const cleanMissingGta=pages.filter(p=>Object.values(priorGta).includes(p.path)&&!Object.values(routeMap).includes(p.path));if(cleanMissingGta.length)throw Error('A previously published GTA guide is absent; review before generating it');
 const list=(items)=>'<ul class="seo-directory-list">'+items.map(p=>'<li data-seo-result><a href="/'+routeMap[p.id.toLowerCase()]+'">'+escape(p.title)+'</a><small> · '+escape(gamesBySlug.get(p.game_slug)?.name||'General gaming')+' · '+dateOf(p.published_at)+'</small></li>').join('')+'</ul>';
 const search='<label for="directory-search">Search titles and games</label><input id="directory-search" type="search" placeholder="Search..." aria-controls="article-directory"><p id="directory-count" aria-live="polite"></p>';
 const groups=(items)=>'<div id="article-directory">'+[...games,{slug:null,name:'General gaming'}].map(g=>{const rows=items.filter(p=>(p.game_slug||null)===g.slug);return rows.length?'<section data-seo-group><h2>'+escape(g.name)+'</h2>'+list(rows)+'</section>':''}).join('')+'</div><script defer src="/assets/seo-directory.js"></script>';
 const gameList='<ul class="seo-directory-list">'+games.map(g=>'<li><a href="/games/'+g.slug+'/">'+escape(g.name)+'</a> · '+escape(g.tagline||'')+'</li>').join('')+'</ul>';
 const guides=posts.filter(p=>p.category==='guide'),news=posts.filter(p=>p.category!=='guide');
 const liveCodes='<p>Find the latest sourced redeem-code listings. Reported codes are worth trying but may be expired, region-limited or unavailable. No account or purchase is needed to browse this page.</p><div class="code-controls"><label for="directory-code-game">Game<select id="directory-code-game"><option value="">All games</option>'+games.map(g=>'<option value="'+escape(g.slug)+'">'+escape(g.name)+'</option>').join('')+'</select></label><label for="directory-code-status">Status<select id="directory-code-status"><option value="active">Worth a try</option><option value="all">All codes</option><option value="expired">Expired archive</option></select></label></div><p id="directory-code-count" role="status" aria-live="polite">Loading the live Code Vault…</p><div class="grid" id="directory-codes"></div><noscript><p>Enable JavaScript to load current listings, or <a href="/#codes">visit the original Code Vault</a>.</p></noscript><p><a href="/#codes">Open the homepage Code Vault →</a></p><h2>Game hubs</h2>'+gameList+'<script defer src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js"></script><script defer src="/assets/code-directory.js"></script>';
 const dirs=[
 {path:'games/',title:'All games: gaming guides, news and META',description:'Explore every Glitch Quarry game hub, including source-linked guides, updates and featured rankings where applicable.',body:'<p>Choose your game to explore its guides, news, and current intelligence. Competitive rankings are available for games with published META coverage.</p><h2>Browse all games</h2>'+gameList+'<p><a href="/#games">Explore the interactive game cards</a> · <a href="/guides/">Hints &amp; Tips</a> · <a href="/codes/">Live Code Vault</a></p>',crumbs:[['Home',''],['Games','games/']]},
 {path:'codes/',title:'Gaming redeem codes: live Code Vault',description:'Browse current gaming redeem-code listings, source checks, reported availability and the expired-code archive.',body:liveCodes,crumbs:[['Home',''],['Code Vault','codes/']]},

 {path:'guides/',title:'Gaming hints and tips by game',description:'Browse source-linked published gameplay guides, walkthroughs, hints and tips across Glitch Quarry games.',body:'<p>Explore published gameplay guides and choose your game. Always check patch and publication dates.</p><h2>All game hubs</h2>'+gameList+'<p><a href="/guides/monopoly-go-dice-odds/">Monopoly GO dice odds guide</a></p>'+search+groups(guides),crumbs:[['Home',''],['Hints & Tips','guides/']]},
 {path:'news/',title:'Gaming news and updates',description:'Read the published Glitch Quarry gaming intelligence, patch notes and game-related news archive.',body:'<p>Browse dated gaming intelligence and patch notes. Check original sources before relying on time-sensitive updates.</p>'+search+groups(news),crumbs:[['Home',''],['Gaming news','news/']]}
 ];
 for(const page of dirs){const idx=pages.findIndex(p=>p.path===page.path);if(idx>=0)pages[idx]=page;else pages.push(page)}
 for(const g of games){
  const path='games/'+g.slug+'/', isStory=['gta-6','assassins-creed-odyssey'].includes(g.slug), guideOnly=['gta-online','minecraft','roblox','monopoly-go','gta-6','assassins-creed-odyssey'].includes(g.slug), gameTips=guides.filter(p=>p.game_slug===g.slug),gameNews=news.filter(p=>p.game_slug===g.slug);
  const append='<h2>Hints &amp; Tips</h2>'+(gameTips.length?list(gameTips):'<p>No published guides in this snapshot yet.</p>')+'<h2>Gaming news and updates</h2>'+(gameNews.length?list(gameNews):'<p>No published news in this snapshot yet.</p>')+
   '<h2>Live game intelligence</h2><p><a href="/?game='+g.slug+'#hints">Latest hints and tips</a> · <a href="/?game='+g.slug+'#news">Latest news</a>'+(!guideOnly?' · <a href="/?game='+g.slug+'#meta">Featured picks and META</a>':'')+(!isStory?' · <a href="/?game='+g.slug+'#codes">Redeem codes</a>':'')+'</p><h2>Player community</h2><p><a href="/team-up/?game='+g.slug+'&amp;view=discuss">Discuss '+escape(g.name)+'</a>'+(!isStory?' · <a href="/team-up/?game='+g.slug+'">Find players for '+escape(g.name)+'</a>':'')+' · <a href="/funny-moments/?game='+g.slug+'">Funny Moments</a></p>';
  const old=pages.find(p=>p.path===path);
  if(old){old.hubBaseBody=old.body;old.body+=append;old.crumbs=[['Home',''],['Hints & Tips','guides/'],[g.name,path]]}
  else pages.push({path,title:g.name+' news, guides and gaming intelligence',description:'Explore '+g.name+' gameplay guides, news, updates, featured picks and current Glitch Quarry intelligence.',body:'<p>'+escape(g.tagline||g.name)+'</p>'+append,crumbs:[['Home',''],['Hints & Tips','guides/'],[g.name,path]]});
 }
 return {games,posts,routeMap,homeLinks:'<a href="/games/">All game hubs</a><a href="/codes/">Live Code Vault</a><a href="/guides/">All game guides and hubs</a><a href="/news/">Search gaming news archive</a>'+games.map(g=>'<a href="/games/'+g.slug+'/">'+escape(g.name)+'</a>').join('')};
}
if(require.main===module)throw Error('Run node build-seo.cjs');
module.exports={expandSEO,safeSource,slugOf};
