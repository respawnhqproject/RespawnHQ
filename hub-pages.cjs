'use strict';
// Dedicated views, built from the same existing app shell. All data below is public.
// Snapshot lists are crawlable fallbacks. Live app feeds still update without a deployment.
const fs=require('node:fs');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CONFIG={
 'call-of-duty':['Loadouts & modes','competitive','Warzone · Multiplayer · Zombies','Check the weapon build against its mode and version; a Warzone pick is not necessarily a multiplayer pick.','Loadout intelligence'],
 'marvel-rivals':['Heroes & roles','competitive','Vanguard · Duelist · Strategist','Compare heroes within role, patch and evidence. Build a composition, not just a team of popular picks.','Hero rankings'],
 'gta-online':['Money & businesses','utility','Businesses · Heists · Vehicles','Plan repeatable earnings, setup costs and in-game progression. This is economy advice, not a competitive tier list.','Economy picks'],
 'fortnite':['Loot & rotations','editorial','Battle Royale · Zero Build · Events','Separate current mode-specific loot suggestions from measured performance. Check the latest game update.','Mode-specific picks'],
 'counter-strike-2':['Maps & economy','competitive','Competitive · Premier · Utility','Use current map, team economy and side when comparing weapon and utility choices.','Competitive picks'],
 'valorant':['Agents & lineups','competitive','Agents · Roles · Maps','Choose agents for team roles and the map. Rank evidence varies by patch and mode.','Agent rankings'],
 'league-of-legends':['Champions & builds','competitive','Role · Matchup · Patch','Compare lane, skill bracket and patch before treating a champion as a strong pick.','Champion rankings'],
 'minecraft':['Survival & building','utility','Java · Bedrock · Survival · Farms','Check edition and game version. Equipment recommendations are utility picks, not a competitive meta.','Survival equipment'],
 'roblox':['Experiences & codes','utility','Experiences · Popularity · Progression','Browse individual experience guides and rewards. Popularity measures playing activity, not strength.','Experiences to explore'],
 'ea-sports-fc':['Formations & Ultimate Team','competitive','Tactics · Formations · Ultimate Team','Compare squads and performance by mode; separate released cards, usage evidence and editorial assessments from officially announced future content.','Formations & tactics'],
 'war-thunder':['Vehicles by mode & BR','editorial','Air · Ground · Naval','Compare only similar battle ratings and modes. Editorial progression choices are not measured universal win-rate rankings.','Vehicle intelligence'],
 'marvel-contest-of-champions':['Champions & rank-ups','competitive','Battlegrounds · Quests · Alliance','Consider class, rank-up cost, awakening and utility for the intended mode.','Champion intelligence'],
 'monopoly-go':['Rewards & dice','utility','Dice · Events · Stickers','Track event and reward opportunities and use the fair-dice model to plan spending. Not a guaranteed result.','Daily strategy'],
 'clash-royale':['Decks & evolutions','competitive','Ultimate Champion · Ranked · Challenges','Read the sample and time window before comparing decks. Our strategy notes explain how to play each composition.','Deck rankings'],
 'clash-of-clans':['Armies & bases','competitive','Ranked · Town Hall · Clan Wars','Compare armies by Town Hall and mode instead of treating all attack samples as directly comparable.','Army recommendations'],
 'apex-legends':['Legends & weapons','competitive','Legends · Battle Royale · Ranked','Separate popularity, editorial picks and measured results, and match the playstyle to your squad and mode.','Legend & weapon picks'],
 'gta-6':['Story-mode discoveries','story','Collectibles · Map · Secrets','Explore fictional in-game locations, collectibles, walkthroughs and puzzle clues. This is a story-mode hub, not competitive rankings.','Story-mode guides'],
 'assassins-creed-odyssey':['Ancient Greece','story','Tombs · Locations · Riddles','Find game locations, narrated walkthroughs and collectibles. No invented competitive ranking or unofficial map artwork.','Location guides']
};
const info=g=>CONFIG[g.slug]||['Game intelligence','utility',g.tagline||'Guides · Updates','Browse published game intelligence.','Recommendations'];
const competitive=g=>['competitive','editorial'].includes(info(g)[1]);
const story=g=>info(g)[1]==='story';
const name=g=>esc(g.name);
const href=(g,key='')=>'/games/'+g.slug+'/'+(key?key+'/':'');
const routeLink=(path,label,active)=>'<a href="'+esc(path)+'"'+(active?' aria-current="page"':'')+'>'+label+'</a>';
const nav=(active='')=>'<nav class="gq-global-nav" aria-label="Main navigation">'+[
 ['home','/','Home'],['games','/games/','Games'],['guides','/guides/','Hints &amp; Tips'],['meta','/meta/','META &amp; Tiers'],['news','/news/','News'],['codes','/codes/','Codes'],['glitches','/glitches-spots/','Glitches &amp; Spots'],['quarry','/my-quarry/','My Quarry']
].map(([key,path,label])=>routeLink(path,label,active===key)).join('')+'</nav>';
const extraTabs=g=>g.slug==='ea-sports-fc'?[['ultimate-team','Ultimate Team'],['upcoming','Upcoming cards']]:g.slug==='gta-6'?[['map','Interactive map']]:g.slug==='assassins-creed-odyssey'?[['locations','Location finder']]:g.slug==='monopoly-go'?[['dice-calculator','Dice calculator']]:[];
const tabs=(g,active='')=>'<nav aria-label="'+name(g)+' sections" class="gq-hub-tabs">'+[
 ['','Overview'],...(competitive(g)?[['meta',info(g)[4]]]:[]),...extraTabs(g),['guides','Hints &amp; Tips'],['news','News'],...(!story(g)?[['codes','Codes &amp; Rewards']]:[])
].map(([key,label])=>routeLink(href(g,key),label,active===key)).join('')+'<a href="/team-up/?game='+g.slug+'&amp;view=discuss">Community</a>'+(!story(g)?'<a href="/team-up/?game='+g.slug+'">Find players</a>':'')+'<a href="/funny-moments/?game='+g.slug+'">Funny Moments</a></nav>';
const publicDate=d=>{const x=new Date(d);return Number.isFinite(+x)?x.toISOString().slice(0,10):'Date not supplied'};
const safeSource=raw=>{try{const u=new URL(raw);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}};
const source=(raw,label='Source ↗')=>safeSource(raw)?'<a class="gq-source" href="'+esc(safeSource(raw))+'" rel="noopener noreferrer" target="_blank">'+esc(label)+'</a>':'';
const fallbackList=(items,map)=>items.length?'<ul class="gq-snapshot-list">'+items.map(p=>'<li><a href="/'+esc(map[p.id.toLowerCase()])+'">'+esc(p.title)+'</a><small>'+publicDate(p.published_at)+'</small></li>').join('')+'</ul>':'<p>No published items in this snapshot yet. Use the live feed when it becomes available.</p>';
const readData=filename=>{try{return JSON.parse(fs.readFileSync(filename,'utf8'))}catch(e){if(e.code==='ENOENT')return null;throw e;}};
const licensedArt=readData('content/licensed-artwork.json')||{};
function licensedPath(path){return typeof path==='string'&&/^\/assets\/licensed-art\/[a-zA-Z0-9._/-]+\.(?:png|webp|jpe?g)$/.test(path)&&!path.includes('..')&&fs.existsSync(path.slice(1))?path:''}
function cardArt(key,card){
 const path=licensedPath(licensedArt.clashCards?.[key]?.path);
 return path?'<img loading="lazy" src="'+esc(path)+'" alt="'+esc(card.name)+' card">':'<div class="deck-card-placeholder" aria-hidden="true"><span>'+esc(card.name)+'</span></div>';
}
const joinText=v=>Array.isArray(v)?v.map(String).join(' · '):v&&typeof v==='object'?Object.entries(v).map(([k,val])=>k+': '+val).join(' · '):String(v??'');
const bulletText=v=>Array.isArray(v)?'<ul>'+v.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p>'+esc(v)+'</p>';
const statGroup=v=>v&&typeof v==='object'&&!Array.isArray(v)?'<div class="gq-metrics">'+Object.entries(v).map(([k,val])=>attr(k.replace(/([a-z])([A-Z])/g,'$1 $2').replaceAll('_',' '),val)).join('')+'</div>':v?'<p>'+esc(joinText(v))+'</p>':'';
const attr=(label,val)=>val==null||val===''?'':'<span><small>'+esc(label)+'</small><strong>'+esc(val)+'</strong></span>';
function deckPanel(d=readData('content/clash-royale-decks.json')){
 if(!d||!d.decks?.length)return '<section class="gq-special-panel" aria-labelledby="deck-snapshot-title"><h2 id="deck-snapshot-title">Featured ranked decks</h2><p>The eight-card deck comparison is being source-checked. Existing published deck intelligence remains below.</p></section>';
 return '<section class="gq-special-panel" aria-labelledby="deck-snapshot-title" data-intel-section="ranked-decks"><div class="eyebrow">RANKED DECK SNAPSHOT</div><h2 id="deck-snapshot-title">What top-ranked players are using</h2><p>'+esc(d.scope)+'</p><p class="small">Reviewed '+esc(d.reviewedAt)+' · '+source(d.source,'RoyaleAPI sample ↗')+'</p><p class="gq-art-notice">This material is unofficial and is not endorsed by Supercell. For more information see Supercell’s Fan Content Policy: '+source('https://supercell.com/en/fan-content-policy/','www.supercell.com/fan-content-policy')+'.</p><nav class="gq-hub-tabs" aria-label="Jump to ranked deck">'+d.decks.map(x=>'<a href="#deck-'+esc(x.rank)+'">Rank #'+esc(x.rank)+'</a>').join('')+'</nav><div class="gq-deck-grid">'+d.decks.map(x=>'<article class="panel gq-deck" id="deck-'+esc(x.rank)+'"><p class="tag">Sample rank #'+esc(x.rank)+'</p><h3>'+esc(x.name)+'</h3><div class="gq-metrics">'+attr('Win rate',x.winRate+'%')+attr('Battles',Number(x.games).toLocaleString('en-GB'))+attr('Usage',x.usagePct+'%')+attr('Avg elixir',x.avgElixir)+'</div><div class="gq-deck-cards">'+(x.cards||[]).map(c=>'<div class="gq-deck-card">'+cardArt(c.key,c)+'<strong>'+esc(c.name)+'</strong><small>'+esc(c.form||'Base')+'</small></div>').join('')+'</div><p><strong>Best for:</strong> '+esc(x.bestFor)+'</p><p><strong>Game plan:</strong></p>'+bulletText(x.playPlan)+'<p><strong>Watch out for:</strong></p>'+bulletText(x.counters)+source(x.sourceUrl,'Exact deck source ↗')+'</article>').join('')+'</div><p class="small">Game plans and counters are editorial assessments, not measured matchup rates. '+esc('This material is unofficial and is not endorsed by Supercell. For more information see Supercell’s Fan Content Policy: www.supercell.com/fan-content-policy.')+' '+source('https://supercell.com/en/fan-content-policy/','Supercell policy ↗')+'</p></section>';
}
function deckTeaser(d){
 const x=d?.decks?.slice().sort((a,b)=>a.rank-b.rank)[0];
 return '<section class="gq-special-panel gq-dashboard-teaser" data-intel-section="ranked-decks" data-intel-view="teaser"><div class="eyebrow">QUICK PICK · RANKED DECKS</div><h2>'+esc(x?.name||'Explore current ranked decks')+'</h2>'+(x?'<p class="small">Reviewed '+esc(d.reviewedAt)+' · sample rank #'+esc(x.rank)+' · '+esc(x.winRate)+'% win rate · '+esc(x.games)+' battles</p><p>'+esc(x.bestFor)+'</p>':'<p>Open the complete eight-card deck comparison.</p>')+'<a class="gq-primary-link" href="/games/clash-royale/meta/">View ranked decks →</a></section>';
}
function fcTeaser(d){
 const x=d?.newCards?.[0],up=d?.upcoming?.[0];
 return '<section class="gq-special-panel gq-dashboard-teaser" data-intel-section="ultimate-team" data-intel-view="teaser"><div class="eyebrow">ULTIMATE TEAM · CARD WATCH</div><h2>'+esc(x?x.name+' · '+x.version:'Card watch')+'</h2>'+(x?'<p>'+esc(x.ovr)+' OVR · '+esc(x.position)+' · released card assessment</p>':'')+'<p class="small">Reviewed '+esc(d?.asOf||d?.reviewedAt||'date unavailable')+'</p><div class="gq-dashboard-links"><a class="gq-primary-link" href="/games/ea-sports-fc/ultimate-team/">View Ultimate Team →</a><a href="/games/ea-sports-fc/upcoming/">Upcoming cards &amp; events →</a></div></section>';
}
function fcPanel(d=readData('content/fc-ultimate-team.json'),view='formations'){
 if(!d)return '<section class="gq-special-panel" data-intel-section="ultimate-team" data-intel-view="'+esc(view)+'"><h2>Source-checked FC intelligence</h2><p>Live evidence is being prepared.</p></section>';
 const formations=d.formations||[],most=d.mostUsedCards||[],released=d.newCards||[],coming=d.upcoming||[];
 const details=x=>(x.assessment||x.why?'<p>'+esc(x.assessment||x.why)+'</p>':'')+statGroup(x.attributes)+statGroup(x.keyStats)+(x.playstyles?'<p>PlayStyles: '+esc(joinText(x.playstyles))+'</p>':'');
 const tile=x=>'<article class="panel gq-fc-card"><div class="tag">'+esc(x.version||x.status||'Card analysis')+'</div><h3>'+esc(x.name||x.formation)+'</h3><div class="gq-metrics">'+attr('OVR',x.ovr)+attr('Position',x.position)+attr('Usage',x.usagePct==null?null:String(x.usagePct).includes('%')?x.usagePct:x.usagePct+'%')+'</div>'+((x.cohort||x.status)?'<p class="small">'+esc(joinText([x.cohort,x.status].filter(Boolean)))+'</p>':'')+details(x)+source(x.sourceUrl||x.source)+'</article>';
 const formHTML='<h3 id="fc-formations">Current formations</h3>'+(formations.length?'<div class="gq-fc-grid">'+formations.map(x=>'<article class="panel gq-fc-card"><h4>'+esc(x.formation||x.name)+'</h4><div class="gq-metrics">'+attr('Community usage',x.communityPct==null?null:String(x.communityPct).includes('%')?x.communityPct:x.communityPct+'%')+attr('Pro usage',x.proPct==null?null:String(x.proPct).includes('%')?x.proPct:x.proPct+'%')+'</div>'+details(x)+source(x.sourceUrl||x.source)+'</article>').join('')+'</div>':'<p>Formation sample not supplied.</p>');
 const cardHTML='<nav class="gq-hub-tabs" aria-label="Card sections"><a href="#fc-most-used">Most-used cards</a><a href="#fc-new-cards">New cards</a></nav><h3 id="fc-most-used">Most-used cards</h3>'+(most.length?'<div class="gq-fc-grid">'+most.map(tile).join('')+'</div>':'<p>No verified usage cohort has been provided. No popularity ranking is inferred.</p>')+'<h3 id="fc-new-cards">Released cards and source-backed assessments</h3>'+(released.length?'<div class="gq-fc-grid">'+released.map(tile).join('')+'</div>':'<p>No confirmed card statistics in this snapshot.</p>');
 const comingHTML='<h3 id="fc-upcoming">Officially announced promotions &amp; deadlines</h3>'+(coming.length?'<div class="gq-fc-grid">'+coming.map(x=>'<article class="panel gq-fc-card"><div class="tag">'+esc(x.status||'Official announcement')+'</div><h4>'+esc(x.name)+'</h4><p>'+esc([x.start,x.end].filter(Boolean).join(' · '))+'</p><p>'+esc(x.description||x.assessment||'')+'</p>'+source(x.sourceUrl||x.source)+'</article>').join('')+'</div>':'<p>No further confirmed release details. Rumours and unreleased statistics are not presented as facts.</p>');
 const content=view==='cards'?cardHTML:view==='upcoming'?comingHTML:formHTML;
 const label=view==='cards'?'Ultimate Team card watch':view==='upcoming'?'Upcoming cards and promotions':'Formation intelligence';
 return '<section class="gq-special-panel" id="ultimate-team" data-intel-section="ultimate-team" data-intel-view="'+esc(view)+'"><div class="eyebrow">EA SPORTS FC · ULTIMATE TEAM</div><h2>'+label+'</h2><p>'+esc(d.scope||'Separate observed usage from our own assessment of suitability; recommendations depend on your squad and playstyle.')+'</p><p class="small">Reviewed '+esc(d.asOf||d.reviewedAt||'source date shown below')+'. Original Glitch Quarry stat tiles; no licensed player portraits, club crests or official third-party card art.</p><details class="gq-source-notes"><summary>Source &amp; methodology</summary><p class="small">'+esc(d.sourceNotes||'')+'</p></details>'+content+'<p class="small">'+esc(d.disclaimer||'Independent editorial analysis, not a guarantee of performance or value.')+'</p></section>';
}
function writeLiveRenderer(){
 const art={clashCards:Object.fromEntries(Object.entries(licensedArt.clashCards||{}).filter(([,v])=>licensedPath(v.path)))};
 const code=['const esc='+esc.toString(), 'const safeSource='+safeSource.toString(), 'const source='+source.toString(), 'const licensedArt='+JSON.stringify(art), 'const licensedPath=p=>typeof p==="string"&&Object.values(licensedArt.clashCards).some(x=>x.path===p)?p:""', cardArt.toString(), 'const joinText='+joinText.toString(), 'const attr='+attr.toString(),'const bulletText='+bulletText.toString(),'const statGroup='+statGroup.toString(), deckPanel.toString(), deckTeaser.toString(),fcTeaser.toString(),fcPanel.toString(), 'window.GQ_INTEL_RENDER={"ranked-decks":(d,v)=>v==="teaser"?deckTeaser(d):deckPanel(d),"ultimate-team":(d,v)=>v==="teaser"?fcTeaser(d):fcPanel(d,v)}'].join(';\n');
 fs.writeFileSync('assets/intel-render.js','(()=>{\n'+code+'\n})();');
}
function special(g,key){return g.slug==='clash-royale'?(key==='meta'?deckPanel():deckTeaser(readData('content/clash-royale-decks.json'))):g.slug==='ea-sports-fc'?(key==='meta'?fcPanel(undefined,'formations'):key==='ultimate-team'?fcPanel(undefined,'cards'):key==='upcoming'?fcPanel(undefined,'upcoming'):fcTeaser(readData('content/fc-ultimate-team.json'))):g.slug==='clash-of-clans'?'<section class="gq-special-panel"><h2>Army intelligence</h2><p class="small">This material is unofficial and is not endorsed by Supercell. For more information see Supercell’s Fan Content Policy: <a href="https://supercell.com/en/fan-content-policy/">www.supercell.com/fan-content-policy</a>. Exact original squad icons are used where verified.</p></section>':'';}
const routeInfo={
 'games/': ['games','Choose your game','Start with one game. All 18 hubs have dedicated pages, guides and source-linked updates.'],
 'guides/':['guides','Hints & Tips','Practical guides and walkthroughs. Choose a game and check the relevant version and source.'],
 'news/':['news','Latest intelligence','Game updates, releases, announcements and the monthly news archive.'],
 'codes/':['codes','Code Vault','Browse reported and verified reward codes. Always check availability before redeeming.'],
 'meta/':['meta','META & Tiers','Browse mode-specific rankings and game intelligence. Editorial picks are clearly distinguished from measured performance.'],
 'glitches-spots/':['glitches','Glitches & Spots','Community discoveries, puzzle clues and useful game locations. No cheats, hacks or exploits that interfere with multiplayer games.'],
 'my-quarry/':['quarry','My Quarry','Your games, saved guides and reward tracking.']
};
function chooser(games){return '<div class="gq-chooser-grid">'+games.map(g=>'<a class="panel gq-chooser-card" href="'+href(g)+'"><span class="tag">'+esc(info(g)[0])+'</span><h3>'+name(g)+'</h3><p>'+esc(info(g)[2])+'</p><strong>Open game hub →</strong></a>').join('')+'</div>'}
function routePages(pages,expanded){
 const {games,posts,routeMap}=expanded;
 const gameMap=new Map(games.map(g=>[g.slug,g]));
 // Preserve prior canonical pages, plus real navigation and tailored game section URLs.
 const add=(p)=>{if(!pages.some(x=>x.path===p.path))pages.push(p)};
 add({path:'meta/',title:'Gaming META rankings and tier lists',description:routeInfo['meta/'][2],body:'',crumbs:[['Home',''],['META & Tiers','meta/']]});
 add({path:'glitches-spots/',title:'Gaming discoveries, spots and community',description:routeInfo['glitches-spots/'][2],body:'',crumbs:[['Home',''],['Glitches & Spots','glitches-spots/']]});
 for(const g of games){
  const base='games/'+g.slug+'/',basePage=pages.find(p=>p.path===base);
  if(!basePage)throw Error('Missing published game hub '+g.slug);
  for(const key of [...(competitive(g)?['meta']:[]),'guides','news',...(!story(g)?['codes']:[]),...extraTabs(g).map(([k])=>k)]){
   const label=key==='meta'?info(g)[4]:key==='guides'?'Hints and tips':key==='news'?'News and updates':key==='codes'?'Codes and rewards':extraTabs(g).find(([k])=>k===key)?.[1]||key;
   const path=base+key+'/';
   const noCode=['apex-legends','clash-of-clans','counter-strike-2','gta-online','league-of-legends','minecraft','monopoly-go'].includes(g.slug);
   const noindex=key==='codes'&&noCode||key==='news'&&!posts.some(x=>x.game_slug===g.slug&&x.category!=='guide')||key==='guides'&&!posts.some(x=>x.game_slug===g.slug&&x.category==='guide');
   add({path,noindex,title:g.name+' '+label,description:'Explore '+g.name+' '+label.toLowerCase()+' on Glitch Quarry. '+info(g)[3],body:'',crumbs:[['Home',''],['Games','games/'],[g.name,base],[label,path]]});
  }
 }
 return {
  privatePage:{path:'my-quarry/',title:'My Quarry gaming dashboard',description:'Your private gaming dashboard and saved rewards.',body:'',private:true},
  spec(p){
   if(routeInfo[p.path]){
    const [page,title,lead]=routeInfo[p.path];
    const fallback=page==='games'?chooser(games):page==='guides'?'<div class="gq-chooser-grid">'+games.map(g=>'<a class="panel gq-chooser-card" href="'+href(g,'guides')+'"><h3>'+name(g)+'</h3><strong>Open guides →</strong></a>').join('')+'</div>':page==='news'?p.body:page==='meta'?'<p>Choose a game to see its live published picks.</p>'+chooser(games.filter(competitive)):page==='glitches'?'<p>Discover game-specific locations and helpful tips through the game hubs.</p>'+chooser(games):page==='codes'?'<p>Live codes require a connection. Visit a game hub or refresh when online.</p>': '';
    return {page,title,lead,active:page,game:null,fallback};
   }
   const m=p.path.match(/^games\/([a-z0-9-]+)\/(?:([a-z-]+)\/)?$/);
   const g=m&&gameMap.get(m[1]);
   if(!g)return null;
   const key=m[2]||'',isHub=!key,kind=isHub?'game':key;
   const filtered=posts.filter(x=>x.game_slug===g.slug);
   const tips=filtered.filter(x=>x.category==='guide'),latest=filtered.filter(x=>x.category!=='guide');
   const label=key==='meta'?info(g)[4]:key==='guides'?'Hints & Tips':key==='news'?'News and updates':key==='codes'?'Codes & Rewards':extraTabs(g).find(([k])=>k===key)?.[1]||'';
   const fallback=isHub?'':key==='guides'?fallbackList(tips,routeMap):key==='news'?fallbackList(latest,routeMap):key==='meta'?'<p>Live published mode-specific picks will load when connected.</p>':key==='codes'?'<p>Live redeem-code listings require a connection.</p>':'';
   const old=pages.find(x=>x.path==='games/'+g.slug+'/');
   const ownTool=['map','locations','dice-calculator'].includes(key);
   const guideTool=key==='guides'&&['minecraft','war-thunder'].includes(g.slug);
   const tool=ownTool||guideTool?'<section class="gq-special-panel gq-existing-tool">'+(old.hubBaseBody||'')+'</section>':'';
   const isIntel=['clash-royale','ea-sports-fc'].includes(g.slug)&&(isHub||key==='meta'||key==='ultimate-team'||key==='upcoming');
   const custom=isIntel?special(g,key):g.slug==='clash-of-clans'&&key==='meta'?special(g,key):'';
   const shortcuts=isHub?'<section class="gq-dashboard-shortcuts" aria-label="Explore this game"><h2>Choose what you need</h2><div class="gq-dashboard-grid">'+[
    ...extraTabs(g).filter(([k])=>!isIntel||!['ultimate-team','upcoming'].includes(k)).slice(0,1).map(([k,l])=>[k,l,'Open the interactive tool']),
    ...(!isIntel&&competitive(g)?[['meta',info(g)[4],'Compare current picks']]:[]),
    ['guides','Hints &amp; Tips','Browse practical game guides'],['news','News','See the latest updates']
   ].slice(0,3).map(([k,l,n])=>'<a class="panel gq-dashboard-tile" href="'+href(g,k)+'"><strong>'+l+'</strong><span>'+n+' →</span></a>').join('')+'</div></section>':'';
   return {page:kind,title:isHub?g.name:g.name+' · '+label,lead:isHub?info(g)[2]:p.description,active:'games',game:g,tab:key,fallback,special:custom+tool+shortcuts};

  }
 };
}
function routeShell(template,p,spec){
 const url='https://glitchquarry.com/'+p.path;
 let shell=template.replace(/<section class="hero" id="home">[\s\S]*?<\/section>/,h=>h.replace('<h1>','<h2>').replace('</h1>','</h2>')).replace(/<title>[^<]*<\/title>/,'<title>'+esc(p.title)+' | Glitch Quarry</title>')
 .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(p.description)+'">')
 .replace(/<meta property="og:title" content="[^"]*">/,'<meta property="og:title" content="'+esc(p.title)+' | Glitch Quarry">')
 .replace(/<meta property="og:description" content="[^"]*">/,'<meta property="og:description" content="'+esc(p.description)+'">')
 .replace(/<link rel="canonical" href="[^"]*">/,'<link rel="canonical" href="'+url+'">')
 .replace(/<meta property="og:url" content="[^"]*">/,'<meta property="og:url" content="'+url+'">')
 .replace(/<meta name="google-site-verification"[^>]*>/,'')
 .replace(/<body[^>]*>/,'<body data-gq-page="'+spec.page+'"'+(spec.game?' data-gq-game="'+spec.game.slug+'"':'')+'>')
 .replace(/<nav class="gq-global-nav"[\s\S]*?<\/nav>/,nav(spec.active))
 .replace('<main>','<main><section class="gq-page-hero" aria-labelledby="gq-page-title"><div class="gq-breadcrumb"><a href="/">Home</a>'+(spec.game?' / <a href="/games/">Games</a> / '+(spec.tab?'<a href="'+href(spec.game)+'">'+name(spec.game)+'</a>':name(spec.game)):' / '+esc(spec.title))+'</div><div class="eyebrow">'+esc(spec.game?info(spec.game)[0]:'GLITCH QUARRY')+'</div><h1 id="gq-page-title">'+esc(spec.title)+'</h1><p>'+esc(spec.lead)+'</p>'+(spec.game?tabs(spec.game,spec.tab):'')+'</section>'+(spec.special||'')+(spec.fallback?'<section id="gq-fallback" aria-label="Published content snapshot">'+spec.fallback+'</section>':''));
 if(spec.page==='meta'&&['clash-royale','ea-sports-fc'].includes(spec.game?.slug))shell=shell.replace('<body data-gq-page="meta"','<body data-gq-page="meta" data-gq-curated-meta="true"');
 if(spec.page==='games')shell=shell.replace('<h2>CHOOSE YOUR GAME</h2>','<h2>ALL GAMES</h2><label for="gq-chooser-search">Find a game</label><input id="gq-chooser-search" type="search" placeholder="Search game names…" autocomplete="off">');
 if(spec.page==='glitches')shell=shell.replace('<h2>COMMUNITY DISCOVERIES</h2>','<h2>GLITCHES &amp; SPOTS</h2>');
 if(spec.special?.includes('data-intel-section'))shell=shell.replace('</head>','<script defer src="/assets/intel-render.js"></script></head>');
 if(spec.page==='quarry'||p.noindex)shell=shell.replace('</head>','<meta name="robots" content="noindex,follow"></head>');
 if(spec.game?.slug==='gta-6'&&spec.page==='map')shell=shell.replace('</head>','<link rel="stylesheet" href="/assets/map-guidance.css"><script defer src="/assets/map-guidance.js"></script><link rel="stylesheet" href="/assets/gta6-map/map.css"><script defer src="/assets/gta6-map/map.js"></script></head>');
 if(spec.game?.slug==='assassins-creed-odyssey'&&spec.page==='locations')shell=shell.replace('</head>','<link rel="stylesheet" href="/assets/map-guidance.css"><script defer src="/assets/map-guidance.js"></script><link rel="stylesheet" href="/assets/odyssey-map/odyssey.css"><script defer src="/assets/odyssey-map/odyssey.js"></script></head>');
 // New sections can link between real pages, not homepage scroll targets.
 shell=shell.replace(/\/\?game=([a-z0-9-]+)#(hints|news|meta|codes|community)/g,(_,slug,k)=>k==='community'?'/glitches-spots/?game='+slug:'/games/'+slug+'/'+(k==='hints'?'guides':k)+'/');
 return shell;
}
module.exports={routePages,routeShell,nav,CONFIG,writeLiveRenderer};
