/* ORBITE — catalogue dynamique des jeux, lecteur intégré et bascule FR/EN. */
(() => {
  const LANG_KEY = 'portal-lang';
  const GAMES_FR = Array.isArray(window.__GAMES__) ? window.__GAMES__ : [];
  const GAMES_EN = Array.isArray(window.__GAMES_EN__) ? window.__GAMES_EN__ : GAMES_FR;
  const SITE_FR = window.__SITE__ || {};
  const SITE_EN = window.__SITE_EN__ || SITE_FR;
  const state = { series: '__all__', query: '', lang: 'fr' };
  let lastFocus = null;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const UI = {
    fr: {
      skip: 'Aller aux jeux',
      brandAria: '{brand} — accueil',
      navAria: 'Navigation principale',
      navGames: 'Jeux',
      navAbout: 'À propos',
      langAria: 'Choisir la langue',
      heroCta: 'Découvrir les jeux',
      random: 'Lancer un jeu au hasard',
      heroAlt: 'La Terre vue de l’espace — Blue Marble',
      factAria: 'En bref',
      factGames: 'Jeux',
      factFormats: 'Formats',
      factField: 'Terrain',
      factFieldValue: 'Observation de la Terre',
      factSource: 'Source',
      factSourceValue: 'Transcripts NASA ARSET',
      catalogOverline: 'Catalogue',
      catalogTitle: 'Choisissez votre jeu',
      filterAria: 'Filtrer par format',
      all: 'Tous',
      searchAria: 'Rechercher un jeu',
      searchPlaceholder: 'Rechercher : radar, climat, stratégie…',
      empty: 'Aucun jeu ne correspond à cette recherche.',
      reset: 'Réinitialiser les filtres',
      otherGames: 'Jeux',
      play: 'Jouer',
      playAria: 'Jouer à {title}',
      coverAlt: 'Aperçu de {title}',
      newTab: 'Nouvel onglet',
      aboutOverline: 'À propos',
      aboutTitle: 'Observer la Terre,<br><em>en jouant.</em>',
      aboutP1: 'Sept jeux courts pour s’approprier la télédétection sans manuel : choisir le bon satellite, lire une signature spectrale, interpréter un radar, arbitrer un budget de missions ou cartographier une scène pixel par pixel.',
      aboutP2: 'Tout le contenu pédagogique est tiré des transcripts de formation <strong>NASA ARSET</strong> (qualité de l’air et santé, climat, eau, catastrophes, agriculture, écologie, hyperspectral, apprentissage automatique). Les jeux sont construits avec la skill <strong>Game-Anything</strong> de HKUDS et servis sur GitHub Pages.',
      buildLabel: 'Dernier build&nbsp;:',
      resourcesLabel: 'Ressources',
      creditsLink: 'Crédits images ↗',
      repoLabel: 'Dépôt',
      backTop: 'Retour aux jeux ↑',
      playerOpen: 'Ouvrir dans un onglet',
      playerClose: 'Fermer le jeu',
      frameTitle: 'Jeu {title}',
      pageTitle: '{brand} — {n} jeux d’observation de la Terre',
      gameCount: '{n} jeu{x}',
      minutesUnit: 'min',
      dateLocale: 'fr-FR',
    },
    en: {
      skip: 'Skip to games',
      brandAria: '{brand} — home',
      navAria: 'Main navigation',
      navGames: 'Games',
      navAbout: 'About',
      langAria: 'Choose language',
      heroCta: 'Browse the games',
      random: 'Pick a random game',
      heroAlt: 'Earth from space — Blue Marble',
      factAria: 'At a glance',
      factGames: 'Games',
      factFormats: 'Formats',
      factField: 'Field',
      factFieldValue: 'Earth observation',
      factSource: 'Source',
      factSourceValue: 'NASA ARSET transcripts',
      catalogOverline: 'Catalog',
      catalogTitle: 'Pick your game',
      filterAria: 'Filter by format',
      all: 'All',
      searchAria: 'Search games',
      searchPlaceholder: 'Search: radar, climate, strategy…',
      empty: 'No game matches this search.',
      reset: 'Reset filters',
      otherGames: 'Games',
      play: 'Play',
      playAria: 'Play {title}',
      coverAlt: 'Preview of {title}',
      newTab: 'New tab',
      aboutOverline: 'About',
      aboutTitle: 'Observe Earth,<br><em>by playing.</em>',
      aboutP1: 'Seven short games to get hands-on with remote sensing, no manual required: choose the right satellite, read a spectral signature, interpret radar, balance a mission budget or map a scene pixel by pixel.',
      aboutP2: 'All educational content comes from <strong>NASA ARSET</strong> training transcripts (air quality and health, climate, water, disasters, agriculture, ecology, hyperspectral, machine learning). The games are built with HKUDS’s <strong>Game-Anything</strong> skill and served on GitHub Pages.',
      buildLabel: 'Latest build:',
      resourcesLabel: 'Resources',
      creditsLink: 'Image credits ↗',
      repoLabel: 'Repository',
      backTop: 'Back to games ↑',
      playerOpen: 'Open in a new tab',
      playerClose: 'Close game',
      frameTitle: '{title} game',
      pageTitle: '{brand} — {n} Earth observation games',
      gameCount: '{n} game{x}',
      minutesUnit: 'min',
      dateLocale: 'en-US',
    },
  };

  function detectLang() {
    try {
      const p = new URLSearchParams(location.search).get('lang');
      if (p === 'fr' || p === 'en') return p;
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'fr' || saved === 'en') return saved;
    } catch { /* stockage indisponible */ }
    return 'fr';
  }

  function t(key, vars) {
    let str = (UI[state.lang] && UI[state.lang][key]) || UI.fr[key] || key;
    if (vars) for (const k of Object.keys(vars)) str = String(str).replaceAll(`{${k}}`, vars[k]);
    return str;
  }

  const games = () => (state.lang === 'en' ? GAMES_EN : GAMES_FR);
  const site = () => (state.lang === 'en' ? SITE_EN : SITE_FR);
  const gameHref = (game) => `${game.href}${game.href.includes('?') ? '&' : '?'}lang=${state.lang}`;

  function seriesList() {
    const list = games();
    const fromGames = list.map((g) => g.series).filter(Boolean);
    const ordered = (site().seriesOrder || []).filter((s) => fromGames.includes(s));
    const extra = [...new Set(fromGames)].filter((s) => !ordered.includes(s));
    return [...ordered, ...extra];
  }

  function gameCountLabel(n) {
    const suffix = n > 1 ? (state.lang === 'fr' ? 'x' : 's') : '';
    return t('gameCount', { n, x: suffix });
  }

  function applyStaticText() {
    const s = site();
    document.documentElement.lang = state.lang;
    document.title = t('pageTitle', { brand: s.brand || 'ORBITE', n: games().length });
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', s.metaDescription || s.description || '');

    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $$('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'), { brand: s.brand || 'ORBITE' })); });
    $$('[data-i18n-placeholder]').forEach((el) => { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'))); });
    $$('[data-i18n-alt]').forEach((el) => { el.setAttribute('alt', t(el.getAttribute('data-i18n-alt'))); });

    $('#hero-eyebrow').textContent = s.eyebrow || '';
    $('#hero-title').textContent = s.title || '';
    $('#hero-title-accent').textContent = s.titleAccent || '';
    $('#hero-lead').textContent = s.description || '';
    $('#hero-note').textContent = s.heroNote || '';
    $('#source-note').textContent = s.sourceNote || '';

    const top = $('#repo-link-top');
    top.textContent = `${s.repoLabel || ''} ↗`;
    top.href = s.repoUrl || '#';
    const bottom = $('#repo-link-bottom');
    bottom.textContent = s.repoUrl ? `${s.repoUrl.replace(/^https?:\/\//, '')} ↗` : '';
    bottom.href = s.repoUrl || '#';

    const d = new Date(window.__BUILD__);
    const time = $('#build-date');
    if (!Number.isNaN(d.getTime())) {
      time.dateTime = d.toISOString();
      time.textContent = d.toLocaleDateString(UI[state.lang].dateLocale, { day: 'numeric', month: 'long', year: 'numeric' });
    }
    $('#stat-games').textContent = String(games().length).padStart(2, '0');
    $('#stat-series').textContent = String(seriesList().length || 1).padStart(2, '0');

    $$('.lang-switch button').forEach((btn) => {
      const active = btn.getAttribute('data-lang') === state.lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderFilters() {
    const all = [
      { key: '__all__', label: t('all'), count: games().length },
      ...seriesList().map((s) => ({ key: s, label: s, count: games().filter((g) => g.series === s).length })),
    ];
    $('#filters').innerHTML = all.map(({ key, label, count }) => {
      const active = state.series === key;
      return `<button class="tab ${active ? 'active' : ''}" data-series="${esc(key)}" type="button" aria-pressed="${active}">${esc(label)}<span>${count}</span></button>`;
    }).join('');
  }

  function matches(game) {
    if (state.series !== '__all__' && game.series !== state.series) return false;
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const hay = [
      game.title, game.subtitle, game.genre, game.category, game.label,
      game.knowledgeGoal, game.series, ...(game.tags || []),
    ].join(' ').toLowerCase();
    return q.split(/\s+/).every((word) => hay.includes(word));
  }

  function coverHtml(game) {
    if (game.cover) {
      return `<img src="${esc(game.cover)}" alt="${esc(t('coverAlt', { title: game.title }))}" width="1260" height="788" decoding="async">`;
    }
    return `<span class="cover-fallback"><b>${esc(game.title)}</b><span>${esc(game.label || game.category || '')}</span></span>`;
  }

  function cardHtml(game, index) {
    const kicker = [game.category, game.label && game.label !== game.category ? game.label : null].filter(Boolean).join(' — ');
    const meta = [game.minutes ? `~${game.minutes} ${t('minutesUnit')}` : null, game.genre || null].filter(Boolean);
    const tags = (game.tags || []).slice(0, 5).map((tag) => `<span>${esc(tag)}</span>`).join('');
    return `<article class="game-card" style="--dot:${esc(game.accent || '#a8492c')};--i:${index}">
      <button class="card-cover" type="button" data-play="${esc(game.folder)}" aria-label="${esc(t('playAria', { title: game.title }))}">
        ${coverHtml(game)}
      </button>
      <div class="card-body">
        <p class="card-kicker"><i class="accent-dot"></i>${esc(kicker)}</p>
        <h3 class="card-title">${esc(game.title)}</h3>
        <p class="card-sub">${esc(game.subtitle || game.knowledgeGoal || '')}</p>
        ${tags ? `<p class="card-tags">${tags}</p>` : ''}
        <div class="card-foot">
          <div class="card-meta">${meta.map((m) => `<span>${esc(m)}</span>`).join('')}</div>
          <div class="card-actions">
            <button class="btn-play" type="button" data-play="${esc(game.folder)}">${esc(t('play'))} ${arrow}</button>
            <a class="btn-open" href="${esc(gameHref(game))}" target="_blank" rel="noopener">${esc(t('newTab'))} ↗</a>
          </div>
        </div>
      </div>
    </article>`;
  }

  function renderGames() {
    const root = $('#games');
    const list = games().filter(matches);
    if (!list.length) {
      root.innerHTML = `<div class="p-empty">${esc(t('empty'))} <button class="link-btn" type="button" id="reset-filters">${esc(t('reset'))}</button></div>`;
      const reset = $('#reset-filters');
      if (reset) reset.addEventListener('click', () => {
        state.series = '__all__'; state.query = ''; $('#search').value = '';
        renderFilters(); renderGames();
      });
      return;
    }
    const series = seriesList();
    const descriptions = site().seriesDescriptions || {};
    const groups = [];
    series.forEach((s, idx) => {
      const items = list.filter((g) => g.series === s);
      if (items.length) groups.push({ series: s, items, first: idx === 0 });
    });
    const leftovers = list.filter((g) => !series.includes(g.series));
    if (leftovers.length) groups.push({ series: t('otherGames'), items: leftovers, first: groups.length === 0 });

    let running = 0;
    root.innerHTML = groups.map(({ series: s, items, first }) => {
      const cards = items.map((g) => cardHtml(g, running++)).join('');
      const large = first;
      return `<section class="series-block" aria-label="${esc(s)}">
        <div class="series-head">
          <h3>${esc(s)}</h3>
          <span class="series-count">${esc(gameCountLabel(items.length))}</span>
          <span class="series-line"></span>
        </div>
        ${descriptions[s] ? `<p class="series-desc">${esc(descriptions[s])}</p>` : ''}
        <div class="cards-grid ${large ? 'large' : ''}">${cards}</div>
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
  let openFolder = null;

  function findGame(key) {
    return games().find((g) => g.folder === key || g.id === key);
  }

  function paintPlayerHeader(game) {
    playerName.textContent = game.title;
    playerCat.textContent = [game.category, game.series].filter(Boolean).join(' · ');
    playerOpen.href = gameHref(game);
    frame.title = t('frameTitle', { title: game.title });
  }

  function openPlayer(key, updateHash = true) {
    const game = findGame(key);
    if (!game) return;
    lastFocus = document.activeElement;
    openFolder = game.folder;
    paintPlayerHeader(game);
    frame.src = gameHref(game);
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
    openFolder = null;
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

  function setLang(next) {
    if (next !== 'fr' && next !== 'en') return;
    state.lang = next;
    state.series = '__all__';
    try { localStorage.setItem(LANG_KEY, next); } catch { /* stockage indisponible */ }
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', next);
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch { /* URL indisponible */ }
    applyLang();
  }

  function applyLang() {
    applyStaticText();
    renderFilters();
    renderGames();
    if (openFolder && !player.hidden) {
      const game = findGame(openFolder);
      if (game) {
        paintPlayerHeader(game);
        frame.src = gameHref(game);
      } else {
        closePlayer();
      }
    }
  }

  function bind() {
    $('#games').addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-play]');
      if (!trigger || e.target.closest('.btn-open')) return;
      openPlayer(trigger.getAttribute('data-play'));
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
    $('#random-game').addEventListener('click', () => {
      if (!games().length) return;
      const pick = games()[Math.floor(Math.random() * games().length)];
      openPlayer(pick.folder);
    });
    $$('.lang-switch button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-lang');
        if (next !== state.lang) setLang(next);
      });
    });
    playerClose.addEventListener('click', () => closePlayer());
    player.addEventListener('mousedown', (e) => { if (e.target === player) closePlayer(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !player.hidden) closePlayer();
      if (e.key === 'Tab' && !player.hidden) {
        const focusables = [playerOpen, playerClose];
        const idx = focusables.indexOf(document.activeElement);
        if (e.shiftKey && idx <= 0) { e.preventDefault(); focusables[focusables.length - 1].focus(); }
        if (!e.shiftKey && idx === focusables.length - 1) { e.preventDefault(); focusables[0].focus(); }
      }
    });
    window.addEventListener('hashchange', () => {
      if (location.hash.startsWith('#play/')) openFromHash();
      else if (!player.hidden) closePlayer(false);
    });
  }

  state.lang = detectLang();
  applyLang();
  bind();
  openFromHash();
})();
