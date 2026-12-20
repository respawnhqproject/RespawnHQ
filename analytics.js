// Basic consent: no Google request until an explicit opt-in on production.
(() => {
  if (location.origin !== 'https://tangerine-granita-42f8ad.netlify.app') return;
  const id = 'G-D078VCEM0P';
  const key = 'gq.analytics.v1';
  const read = () => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  let loaded = false;
  function enable() {
    // Skip auth callbacks and URLs that may contain private parameters.
    if (loaded || location.search || /[=?]/.test(location.hash)) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function tag() { window.dataLayer.push(arguments); }
    tag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    tag('js', new Date());
    tag('config', id, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_domain: location.hostname, page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : ''
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  const host = document.createElement('div');
  document.body.append(host);
  const ui = host.attachShadow({mode:'open'});
  ui.innerHTML = `<style>
    :host{display:block;color:white;text-align:center;font:15px/1.5 system-ui}
    section{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);z-index:1000;
      width:min(440px,calc(100vw - 24px));box-sizing:border-box;padding:16px;
      background:#15161d;border:1px solid #676777;border-radius:10px;max-height:70vh;overflow:auto}
    p{margin:6px 0}button,a{color:white}button{background:#272833;border:1px solid #aaa;
      border-radius:5px;font:inherit;padding:9px 14px;margin:5px;cursor:pointer}
    button:hover{border-color:#ff4053}
  </style>
  <button id="manage">Analytics settings</button>
  <section aria-label="Analytics cookies" hidden>
    <strong>Allow analytics cookies?</strong>
    <p>With your permission, Google Analytics uses cookies to measure visits, returning visitors and which pages people read. You can change your choice in Analytics settings at the bottom of any page.</p>
    <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a>
    <p id="status"></p><button id="yes">Allow</button><button id="no">Decline</button>
  </section>`;
  const panel = ui.querySelector('section');
  const get = name => ui.getElementById(name);
  function open() {
    panel.hidden = false;
    get('status').textContent = read() === 'yes' ? 'Currently allowed' : 'Currently off';
  }
  get('manage').onclick = () => { open(); get('yes').focus(); };
  function choose(choice) {
    try { localStorage.setItem(key, choice); } catch {}
    panel.hidden = true;
    if (choice === 'yes') return enable();
    window['ga-disable-' + id] = true;
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      for (const domain of ['', '; Domain=' + location.hostname]) {
        document.cookie = name + '=; Max-Age=0; Path=/' + domain;
      }
    }
    if (loaded) location.reload();
    else window['ga-disable-' + id] = false;
  }
  get('yes').onclick = () => choose('yes');
  get('no').onclick = () => choose('no');
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) {
      if (read() !== 'yes' && loaded) location.reload();
      else if (read() === 'yes') { panel.hidden = true; enable(); }
      else if (!read()) open();
      else panel.hidden = true;
    }
  });
  if (read() === 'yes') enable();
  else if (read() !== 'no') open();
})();
