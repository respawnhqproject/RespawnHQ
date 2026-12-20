// Run once per Netlify build. Only reviewed pages in this list enter the sitemap.
const fs = require('node:fs');
const base = 'https://tangerine-granita-42f8ad.netlify.app/';
const hub = 'games/monopoly-go/';
const guide = 'guides/monopoly-go-dice-odds/';
const pages = [
  {path:hub, title:'Monopoly GO dice calculator and multiplier planner',
   description:'Compare target squares and plan a roll budget with a fair-dice calculator. See what the 6, 7, 8 strategy can and cannot tell you.',
   body:`<p>Count forward from your token, starting with the next square as one. Select every distance that would earn a reward on your next roll.</p>
<form class="panel"><fieldset><legend>Reward distances</legend>
${Array.from({length:11},(_,i)=>'<label><input type="checkbox" value="'+(i+2)+'" '+(i===5?'checked':'')+'>'+(i+2)+'</label>').join('')}
</fieldset><p><label>Roll budget <input type="number" min="1" max="1000000" required value="100" id="budget"></label>
<label>Cost per roll <input type="number" min="1" max="1000000" required value="5" id="cost"></label></p>
<output aria-live="polite">7 spaces: 6 of 36 outcomes (16.67%). Budget allows 20 rolls.</output></form>
<script>
const form=document.querySelector('form');
form.onsubmit=e=>e.preventDefault();
form.oninput=()=>{
  const ways=Array.from(form.querySelectorAll(':checked')).reduce((n,x)=>n+6-Math.abs(7-Number(x.value)),0);
  form.querySelector('output').textContent=ways+' of 36 outcomes ('+(ways/36*100).toFixed(2)+'%). '+(form.checkValidity()?'Budget allows '+Math.floor(form.querySelector('#budget').value/form.querySelector('#cost').value)+' rolls.':'Enter positive whole numbers up to 1,000,000.');
};
</script>
<h2>When to change the multiplier</h2>
<p>Suppose you have 100 dice and want to keep 40 in reserve. Enter 60 as your budget. At a cost of 5 you can afford 12 rolls. At 20 you have just 3. Recount the distances after each move. These totals exclude new rewards.</p>
<p>This model assumes two independent fair six-sided dice. It cannot predict the game’s next roll or verify its actual odds. The multiplier changes your budget here, never the probability.</p>
<a href="/${guide}">See the full odds table and the 6, 7, 8 worked example →</a>`},
  {path:guide,title:'Monopoly GO dice odds and the 6, 7, 8 strategy',
   description:'See why three adjacent targets give 16 out of 36 fair-dice outcomes, how a single target differs and when to recalculate.',
   body:`<p>If rewarding squares are exactly 6, 7 and 8 spaces away, two fair dice hit one of them in 16 of 36 possible outcomes (44.44%). If only the seventh square pays, the chance falls to 6 of 36 (16.67%).</p>
<h2>How to count your chances</h2>
<p>Each die has six faces. Pair each face of the first die with all six faces of the second. A total of 6 has five pairs, from (1,5) to (5,1). A total of 7 has six. A total of 8 has five. You can add the counts because one roll cannot have two different totals.</p>
<table><caption>Two independent fair dice</caption><thead><tr><th>Spaces</th><th>Pairs</th><th>Chance</th></tr></thead><tbody>
${Array.from({length:11},(_,i)=>{const n=6-Math.abs(i-5);return '<tr><td>'+(i+2)+'</td><td>'+n+'</td><td>'+(100*n/36).toFixed(2)+'%</td></tr>'}).join('')}
</tbody></table>
<h2>What happens after a miss?</h2>
<p>Say you roll 4. The same three squares are now 2, 3 and 4 away. Together they cover just 1 + 2 + 3 = 6 pairs, or 16.67%. Count any newly reachable rewards before deciding how many dice to spend.</p>
<p>Even the original cluster misses more than half the time. A miss does not make a 7 due. This is a mathematical illustration, not evidence of the game's randomisation or a guarantee of profit.</p>
<a href="/${hub}">Try your own distances in the calculator →</a>`}
];
const home=fs.readFileSync('index.html','utf8');
if(!home.includes('<div id="gamecards"')) throw Error('Check homepage game links');
if(!home.includes('href="/'+hub+'"')) fs.writeFileSync('index.html',home.replace('<div id="gamecards"', '<p><a href="/'+hub+'"><u>Monopoly GO dice calculator</u></a> · <a href="/'+guide+'"><u>Dice odds guide</u></a></p><div id="gamecards"'));
for(const {path,title,description,body} of pages){
  const url=base+path;
  const crumbs=[['Home',''],['Monopoly GO',hub]];
  if(path===guide) crumbs.push(['Dice odds',guide]);
  const schema={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:crumbs.map(([name,p],i)=>({'@type':'ListItem',position:i+1,name,item:base+p}))};
  fs.mkdirSync(path,{recursive:true});
  fs.writeFileSync(path+'index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | Glitch Quarry</title><meta name="description" content="${description}">
<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:type" content="${path===guide?'article':'website'}">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<link rel="stylesheet" href="/style.css"><style>main{max-width:800px;line-height:1.65}main a{text-decoration:underline}label{display:inline-block;padding:8px}input[type=number]{width:9em}fieldset{min-width:0}td,th{padding:3px 12px;text-align:right}output{font-weight:bold}h1{font-size:clamp(32px,5vw,54px);line-height:1.1}</style><script defer src="/analytics.js"></script></head>
<body><header><a class="logo" href="/">GLITCH <span>QUARRY</span></a><a href="/#games">All games</a></header>
<main><nav aria-label="Breadcrumb">${crumbs.map(([name,p])=>p===path?name:'<a href="/'+p+'">'+name+'</a>').join(' / ')}</nav>
<article><h1>${title}</h1>${body}</article></main></body></html>`);
}
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['',...pages.map(p=>p.path)].map(p=>'<url><loc>'+base+p+'</loc></url>').join('')+'</urlset>');
