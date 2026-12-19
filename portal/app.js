/* ORBITE LAUNCHER — liste dynamique des jeux et lecteur intégré. */
(() => {
  const GAMES = Array.isArray(window.__GAMES__) ? window.__GAMES__ : [];
  const SITE = window.__SITE__ || {};
  const state = { series: 'Tout', query: '' };
  let lastFocus = null;

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const ICONS = {
    globe: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 9.5h17M3.5 14.5h17M12 3c-3.2 3.3-3.2 14.7 0 18M12 3c3.2 3.3 3.2 14.7 0 18" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h9a2.5 2.5 0 1 1-2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    wave: '<path d="M2 15c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3v2.5c-2.5 0-2.5-3-5-3s-2.5 3-5 3-2.5-3-5-3-2.5 3-5 3V15Zm0-5.5c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3v1.5c-2.5 0-2.5-3-5-3s-2.5 3-5 3-2.5-3-5-3-2.5 3-5 3V9.5Z" fill="currentColor"/>',
    leaf: '<path d="M20 4C10 4 4 8.5 4 15c0 2 .7 3.6 1.7 4.8C7 16 10.4 13.3 15 12c-4 2-7 5-8.5 9 1.2.8 2.8 1.3 4.6 1.3C18 22.3 21 15 20 4Z" fill="currentColor"/>',
    radar: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><path d="M12 12 18 6.5M12 3v2M21 12h-2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-8 9 8 4.5 8-4.5M4 16.5 12 21l8-4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
    seal: '<path d="M12 2 4 5.5v6c0 4.8 3.4 8.2 8 10 4.6-1.8 8-5.2 8-10v-6L12 2Zm0 5 1.9 3.8 4.2.6-3 3 .7 4.1L12 16.5l-3.8 2 .7-4.1-3-3 4.2-.6L12 7Z" fill="currentColor"/>',
    spark: '<path d="m12 2 2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7L12 2Zm7 13 .8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8L19 15Z" fill="currentColor"/>',
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;

  function seriesList() {
    const fromGames = GAMES.map((g) => g.series).filter(Boolean);
    const ordered = (SITE.seriesOrder || []).filter((s) => fromGames.includes(s));
    const extra = [...new Set(fromGames)].filter((s) => !ordered.includes(s));
    return [...ordered, ...extra];
  }

  function applySiteChrome() {
    $('#repo-link-top').textContent = `${SITE.repoLabel || 'Code source'} ↗`;
    $('#repo-link-top').href = SITE.repoUrl || '#';
    const bottom = $('#repo-link-bottom');
    bottom.textContent = SITE.repoUrl ? `${SITE.repoUrl.replace(/^https?:\/\//, '')} ↗` : '';
    bottom.href = SITE.repoUrl || '#';
    $('#source-note').textContent = SITE.sourceNote || '';
    const d = new Date(window.__BUILD__);
    const time = $('#build-date');
    if (!Number.isNaN(d.getTime())) {
      time.dateTime = d.toISOString();
      time.textContent = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    $('#stat-games').textContent = String(GAMES.length);
    $('#stat-series').textContent = String(new Set(GAMES.map((g) => g.series).filter(Boolean)).size || 1);
    document.title = `${SITE.brand || 'ORBITE'} — ${GAMES.length} jeux d'observation de la Terre`;
  }

  function renderFilters() {
    const wrap = $('#filters');
    const series = seriesList();
    const all = ['Tout', ...series];
    wrap.innerHTML = all.map((s) => {
      const count = s === 'Tout' ? GAMES.length : GAMES.filter((g) => g.series === s).length;
      return `<button class="p-filter ${state.series === s ? 'active' : ''}" data-series="${esc(s)}" type="button" aria-pressed="${state.series === s}">${esc(s)}<span>${count}</span></button>`;
    }).join('');
  }

  function matches(game) {
    if (state.series !== 'Tout' && game.series !== state.series) return false;
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const hay = [game.title, game.subtitle, game.genre, game.category, game.label, game.knowledgeGoal, game.series, ...(game.tags || [])].join(' ').toLowerCase();
    return q.split(/\s+/).every((word) => hay.includes(word));
  }

  function renderGames() {
    const root = $('#games');
    const list = GAMES.filter(matches);
    if (!list.length) {
      root.innerHTML = `<div class="p-empty">Aucun jeu ne correspond à cette recherche. <button class="p-filter" type="button" id="reset-filters">Réinitialiser les filtres</button></div>`;
      const reset = $('#reset-filters');
      if (reset) reset.addEventListener('click', () => {
        state.series = 'Tout'; state.query = ''; $('#search').value = ''; renderFilters(); renderGames();
      });
      return;
    }
    const groups = [];
    for (const s of seriesList()) {
      const items = list.filter((g) => g.series === s);
      if (items.length) groups.push([s, items]);
    }
    const leftovers = list.filter((g) => !seriesList().includes(g.series));
    if (leftovers.length) groups.push(['Jeux', leftovers]);

    let running = 0;
    root.innerHTML = groups.map(([series, items]) => {
      const cards = items.map((g) => {
        running += 1;
        const num = String(running).padStart(2, '0');
        const style = `--a:${esc(g.accent || '#7dd3fc')};--b:${esc(g.accent2 || '#2563eb')}`;
        const meta = [g.category || g.genre, g.minutes ? `~${g.minutes} min` : null, g.genre && g.genre !== g.category ? g.genre : null].filter(Boolean);
        return `<article class="game-card" style="${style}" data-folder="${esc(g.folder)}">
          <div class="card-cover" data-play="${esc(g.folder)}" role="button" tabindex="0" aria-label="Jouer à ${esc(g.title)}">
            <span class="card-icon">${icon(g.icon)}</span>
            <span class="card-cover-right">
              <span class="card-label">${esc(g.label || g.category || 'Jeu')}</span>
              <span class="card-index">${num}</span>
            </span>
          </div>
          <div class="card-body">
            <div class="card-tags">${(g.tags || []).slice(0, 5).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
            <h3>${esc(g.title)}</h3>
            <p class="card-sub">${esc(g.subtitle || g.knowledgeGoal || '')}</p>
            <div class="card-meta">${meta.map((m) => `<span>${esc(m)}</span>`).join('')}</div>
            <div class="card-actions">
              <button class="btn-play" type="button" data-play="${esc(g.folder)}">Jouer ici ${icon('spark')}</button>
              <a class="btn-open" href="${esc(g.href)}" target="_blank" rel="noopener">Ouvrir ↗</a>
            </div>
          </div>
        </article>`;
      }).join('');
      return `<section class="series-block" aria-label="${esc(series)}">
        <div class="series-head"><h2>${esc(series)}</h2><span class="series-count">${items.length} jeu${items.length > 1 ? 'x' : ''}</span><span class="series-line"></span></div>
        <div class="cards-grid">${cards}</div>
      </section>`;
    }).join('');
  }

  /* ---------- player ---------- */
  const player = $('#player');
  const frame = $('#player-frame');
  const playerName = $('#player-name');
  const playerCat = $('#player-cat');
  const playerOpen = $('#player-open');
  const playerClose = $('#player-close');

  function findGame(key) {
    return GAMES.find((g) => g.folder === key || g.id === key);
  }

  function openPlayer(key, updateHash = true) {
    const game = findGame(key);
    if (!game) return;
    lastFocus = document.activeElement;
    playerName.textContent = game.title;
    playerCat.textContent = game.category || game.series || 'Jeu';
    playerOpen.href = game.href;
    frame.title = `Jeu ${game.title}`;
    frame.src = game.href;
    player.hidden = false;
    document.body.classList.add('player-open');
    requestAnimationFrame(() => player.classList.add('open'));
    if (updateHash) {
      const hash = `#play/${encodeURIComponent(game.folder)}`;
      if (location.hash !== hash) history.replaceState(null, '', hash);
    }
    playerClose.focus({ preventScroll: true });
  }

  function closePlayer(clearHash = true) {
    if (player.hidden) return;
    player.classList.remove('open');
    document.body.classList.remove('player-open');
    player.hidden = true;
    frame.src = 'about:blank';
    if (clearHash && location.hash.startsWith('#play/')) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  }

  function openFromHash() {
    const raw = location.hash.replace(/^#/, '');
    let key = '';
    try { key = decodeURIComponent(raw); } catch { key = raw; }
    if (key.startsWith('play/')) key = key.slice(5);
    if (key && findGame(key)) openPlayer(key, false);
  }

  function bind() {
    $('#games').addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-play]');
      if (!trigger) return;
      if (e.target.closest('a')) return;
      openPlayer(trigger.getAttribute('data-play'));
    });
    $('#games').addEventListener('keydown', (e) => {
      const trigger = e.target.closest('.card-cover[data-play]');
      if (!trigger) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openPlayer(trigger.getAttribute('data-play'));
      }
    });
    $('#filters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-series]');
      if (!btn) return;
      state.series = btn.getAttribute('data-series');
      renderFilters();
      renderGames();
    });
    let debounce;
    $('#search').addEventListener('input', (e) => {
      const value = e.target.value;
      clearTimeout(debounce);
      debounce = setTimeout(() => { state.query = value; renderGames(); }, 90);
    });
    playerClose.addEventListener('click', () => closePlayer());
    player.addEventListener('mousedown', (e) => { if (e.target === player) closePlayer(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !player.hidden) closePlayer();
      if (e.key === 'Tab' && !player.hidden) {
        const focusables = [playerOpen, playerClose];
        const idx = focusables.indexOf(document.activeElement);
        if (e.shiftKey && idx <= 0) { e.preventDefault(); focusables[focusables.length - 1].focus(); }
      }
    });
    window.addEventListener('hashchange', () => {
      if (location.hash.startsWith('#play/')) openFromHash();
      else if (!player.hidden) closePlayer(false);
    });
  }

  applySiteChrome();
  renderFilters();
  renderGames();
  bind();
  openFromHash();
})();
