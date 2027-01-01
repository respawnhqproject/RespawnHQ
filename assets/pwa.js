/* Installation is opt-in. The browser/OS owns the install confirmation. */
(() => {
  'use strict';
  const card = document.getElementById('gq-install-app');
  const button = document.getElementById('gq-install-button');
  const status = document.getElementById('gq-install-status');
  const help = document.getElementById('gq-install-help');
  const mode = typeof window.matchMedia === 'function' ? window.matchMedia('(display-mode: standalone)') : null;
  let pendingPrompt = null;
  const installed = () => Boolean(mode?.matches || navigator.standalone);
  function update() {
    if (card) card.hidden = installed();
    if (button) button.hidden = installed() || !pendingPrompt;
  }
  if (card && button) {
    const showHelpFromLink = () => { if (location.hash === '#gq-install-app' && help && !installed()) help.open = true; };
    window.addEventListener('hashchange', showHelpFromLink);
    showHelpFromLink();
    window.addEventListener('beforeinstallprompt', event => {
      if (installed()) return;
      event.preventDefault();
      pendingPrompt = event;
      update();
    });
    button.addEventListener('click', async () => {
      if (!pendingPrompt) { if (help) help.open = true; return; }
      const prompt = pendingPrompt;
      pendingPrompt = null;
      button.disabled = true;
      if (status) { status.textContent = 'Opening your browser’s installation options…'; status.tabIndex = -1; status.focus(); }
      try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        if (status) status.textContent = choice?.outcome === 'accepted' ? 'Installation requested. Follow any instructions from your browser.' : 'No problem. You can still use the website or install later.';
      } catch (_) {
        if (status) status.textContent = 'Use the installation instructions below instead.';
        if (help) help.open = true;
      } finally {
        button.disabled = false;
        update();
      }
    });
    window.addEventListener('appinstalled', () => {
      pendingPrompt = null;
      if (status) status.textContent = 'The Glitch Quarry app was installed.';
      if (help) help.open = false;
      update();
    });
    if (mode?.addEventListener) mode.addEventListener('change', update);
    else if (mode?.addListener) mode.addListener(update);
    update();
  }
  // Installability should never block ordinary browsing. No data are cached
  // by this worker, and it does not subscribe to notifications or read storage.
  if (window.isSecureContext && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js', {scope: '/', updateViaCache: 'none'}).catch(() => {});
  }
})();
