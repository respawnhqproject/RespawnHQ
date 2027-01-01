/* Public, read-only Code Vault. No account session is stored or reused on this page. */
(() => {
  const game=document.getElementById('directory-code-game'),filter=document.getElementById('directory-code-status'),grid=document.getElementById('directory-codes'),message=document.getElementById('directory-code-count');
  if(!game||!filter||!grid||!message)return;
  const games=new Map([...game.options].filter(o=>o.value).map(o=>[o.value,o.textContent]));
  const el=(tag,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=String(text);if(cls)a.className=cls;return a;};
  const time=value=>{const ms=Date.parse(value);return Number.isFinite(ms)?new Date(ms).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'';};
  const status=c=>c.status==='expired'||(c.expires_at&&Date.parse(c.expires_at)<=Date.now())?'expired':c.status;
  const priority={verified:0,reported:1,expired:2};
  let rows=[];
  const render=()=>{
    const selected=rows.filter(c=>(!game.value||game.value===c.game_slug)&&(filter.value==='all'||(filter.value==='expired'?status(c)==='expired':status(c)!=='expired'))).sort((a,b)=>priority[status(a)]-priority[status(b)]||(Date.parse(b.last_checked_at)||0)-(Date.parse(a.last_checked_at)||0));
    grid.replaceChildren();message.textContent=selected.length+' listing'+(selected.length===1?'':'s')+' · '+(filter.value==='active'?'Worth a try':filter.value==='expired'?'Expired archive':'All codes');
    if(!selected.length){grid.append(el('p','No matching listings currently available. Try another game or status.', 'empty'));return;}
    for(const c of selected){
      const state=status(c),card=el('article',null,'panel');
      card.append(el('p',games.get(c.game_slug)||c.game_slug,'tag'),el('h3',c.code),el('p',c.reward),el('p',state==='expired'?'Reported expired or past its listed expiry':state==='verified'?'Verified listing · availability can change':'Worth a try · not redemption-tested','small'));
      card.append(el('p',time(c.last_checked_at)?'Source checked '+time(c.last_checked_at):'Source check pending','small'));
      try{const u=new URL(c.source_url);if(['https:','http:'].includes(u.protocol)&&!u.username&&!u.password){const a=el('a','Source ↗');a.href=u.href;a.rel='noopener noreferrer';a.target='_blank';card.append(a,document.createTextNode(' '));}}catch{}
      if(state!=='expired'){
        const b=el('button','Copy & try');b.type='button';
        b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(c.code);b.textContent='Copied';}catch{const input=el('input');input.value=c.code;input.readOnly=true;input.setAttribute('aria-label','Copy code manually');card.append(input);input.focus();input.select();b.textContent='Select code to copy';}});card.append(b);
      }grid.append(card);
    }
  };
  async function load(){
    try{
      if(!window.supabase)throw Error('Client unavailable');
      const db=window.supabase.createClient('https://xipaygbkztdazfaairal.supabase.co','sb_publishable_xKyaxk--DT7qfX46SFpO9A_nEW3GDcJ',{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
      const {data,error}=await db.from('redeem_codes').select('game_slug,code,reward,source_url,status,expires_at,last_checked_at');
      if(error||!Array.isArray(data))throw Error('Feed unavailable');
      rows=data.filter(c=>c&&games.has(c.game_slug)&&typeof c.code==='string'&&Object.hasOwn(priority,status(c)));
      game.addEventListener('change',render);filter.addEventListener('change',render);render();
    }catch{message.textContent='The live code feed could not be loaded. Please retry or use the homepage Code Vault below.';grid.replaceChildren();}
  }load();
})();
