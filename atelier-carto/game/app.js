/* ATELIER CARTO — moteur de puzzle et interface. */

const app = document.getElementById('app');
const GRID_COLS = 7;

const SOUND = {
  muted: false,
  ctx: null,
  beep(kind) {
    if (this.muted) return;
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.ctx;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const seq = {
        click: [[420, 0, 0.04, 'sine', 0.045]],
        paint: [[520, 0, 0.035, 'triangle', 0.035]],
        good: [[523, 0, 0.09, 'sine', 0.07], [659, 0, 0.09, 'sine', 0.05], [784, 0.1, 0.18, 'sine', 0.07]],
        bad: [[240, 0, 0.1, 'triangle', 0.06], [170, 0.1, 0.15, 'triangle', 0.055]],
        hint: [[700, 0, 0.06, 'sine', 0.05], [980, 0.06, 0.1, 'sine', 0.05]],
        layer: [[600, 0, 0.03, 'sine', 0.04]],
      }[kind] || [];
      for (const [freq, delay, dur, type, gain] of seq) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.exponentialRampToValueAtTime(gain, now + delay + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(g).connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.03);
      }
    } catch (e) { /* audio facultatif */ }
  },
};

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function mixColor(a, b, t) {
  const ca = hexToRgb(a), cb = hexToRgb(b);
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${Math.round(ca[0] + (cb[0] - ca[0]) * k)},${Math.round(ca[1] + (cb[1] - ca[1]) * k)},${Math.round(ca[2] + (cb[2] - ca[2]) * k)})`;
}
function rampColor(stops, t) {
  const k = Math.max(0, Math.min(1, t));
  for (let i = 0; i < stops.length - 1; i++) {
    const [a, ca] = stops[i];
    const [b, cb] = stops[i + 1];
    if (k <= b) return mixColor(ca, cb, (k - a) / (b - a || 1));
  }
  return stops[stops.length - 1][1];
}

const RAMPS = {
  ndvi: [[0, '#1e3a8a'], [0.32, '#a16207'], [0.48, '#eab308'], [0.62, '#84cc16'], [0.8, '#22c55e'], [1, '#bbf7d0']],
  ndwi: [[0, '#78350f'], [0.38, '#a8a29e'], [0.5, '#e2e8f0'], [0.64, '#38bdf8'], [0.82, '#2563eb'], [1, '#1e3a8a']],
  gray: [[0, '#04080d'], [0.5, '#64748b'], [0.85, '#e2e8f0'], [1, '#ffffff']],
  heat: [[0, '#1e3a8a'], [0.3, '#38bdf8'], [0.52, '#facc15'], [0.72, '#f97316'], [1, '#dc2626']],
};

function colorFor(layerKey, value) {
  const meta = LAYERS[layerKey];
  const t = Math.max(0, Math.min(1, (value - meta.min) / (meta.max - meta.min || 1)));
  if (meta.ramp && meta.ramp.startsWith('#')) return mixColor('#07141a', meta.ramp, 0.12 + t * 0.88);
  return rampColor(RAMPS[meta.ramp] || RAMPS.gray, t);
}
function legendGradient(layerKey) {
  const meta = LAYERS[layerKey];
  const stops = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    stops.push(`${colorFor(layerKey, meta.min + t * (meta.max - meta.min))} ${Math.round(t * 100)}%`);
  }
  return `linear-gradient(90deg, ${stops.join(', ')})`;
}

function freshState() {
  return {
    phase: 'intro',
    sceneIndex: 0,
    layer: SCENES[0].layers[0],
    brush: SCENES[0].classes[0],
    cells: Array(35).fill(null),
    locked: Array(35).fill(false),
    hintsLeft: GAME_META.hintsPerScene,
    checks: 0,
    wrongFlash: [],
    notice: null,
    sceneResult: null,
    stars: SCENES.map(() => 0),
    stats: { hints: 0, checks: 0 },
  };
}

let S = freshState();

function clone(v) { return JSON.parse(JSON.stringify(v)); }
function state() { return clone(S); }
function snapshot() { return clone(S); }
function status() { return S.phase === 'end' ? 'won' : 'playing'; }
function currentScene() { return SCENES[S.sceneIndex]; }
function currentData() { return SCENE_DATA[currentScene().id]; }
function phaseId() {
  if (S.phase === 'intro') return 'intro';
  if (S.phase === 'end') return 'end';
  return S.phase === 'sceneDone' ? `done-${currentScene().id}` : currentScene().id;
}
function progress() {
  if (S.phase === 'end') return 1;
  if (S.phase === 'intro') return 0;
  const doneStars = S.stars.reduce((a, b) => a + b, 0);
  const painted = S.cells.filter(Boolean).length / 35;
  return Math.min(1, (doneStars / (SCENES.length * 3)) * 0.85 + (S.sceneIndex + painted * 0.6) / SCENES.length * 0.15);
}
function totalStars() { return S.stars.reduce((a, b) => a + b, 0); }

function loadScene(index) {
  const sc = SCENES[index];
  S.sceneIndex = index;
  S.layer = sc.layers[0];
  S.brush = sc.classes[0];
  S.cells = Array(35).fill(null);
  S.locked = Array(35).fill(false);
  S.hintsLeft = GAME_META.hintsPerScene;
  S.checks = 0;
  S.wrongFlash = [];
  S.notice = null;
  S.sceneResult = null;
}

function legalActions() {
  if (S.phase === 'intro') return [{ id: 'begin', label: 'Ouvrir l’atelier', type: 'begin' }];
  if (S.phase === 'sceneDone') {
    const last = S.sceneIndex + 1 >= SCENES.length;
    return [{ id: 'next-scene', label: last ? 'Voir le bilan' : 'Scène suivante', type: 'next' }];
  }
  if (S.phase !== 'play') return [];
  const sc = currentScene();
  const acts = [];
  for (const l of sc.layers) acts.push({ id: `select-layer-${l}`, label: `Couche ${LAYERS[l].name}`, type: 'layer' });
  for (const c of sc.classes) acts.push({ id: `select-brush-${c}`, label: `Peindre ${CLASS_DEFS[c].name}`, type: 'brush' });
  acts.push({ id: 'select-brush-hint', label: 'Relevé terrain', type: 'brush' });
  acts.push({ id: 'select-brush-erase', label: 'Gomme', type: 'brush' });
  for (let i = 0; i < 35; i++) {
    if (S.locked[i]) continue;
    if (sc.classes.includes(S.brush)) {
      acts.push({ id: `paint-${i}`, label: `Peindre case ${i + 1}`, type: 'paint' });
    } else if (S.brush === 'erase') {
      acts.push({ id: `erase-${i}`, label: `Effacer case ${i + 1}`, type: 'erase' });
    } else if (S.brush === 'hint' && S.hintsLeft > 0) {
      acts.push({ id: `hint-${i}`, label: `Relevé terrain case ${i + 1}`, type: 'hint' });
    }
  }
  acts.push({ id: 'verify', label: 'Vérifier la carte', type: 'verify' });
  return acts;
}

function ruleForScene() {
  const id = currentScene().id;
  return id === 'flood' ? 'K2' : id === 'heat' ? 'K3' : 'K1';
}

function actionTags(action) {
  const id = typeof action === 'string' ? action : action && action.id;
  if (S.phase === 'play' && id.startsWith('paint-')) {
    const i = Number(id.slice(6));
    const cell = currentData()[i];
    return [`${ruleForScene()}:${cell.trueClass === S.brush ? 'follow' : 'violate'}`];
  }
  return [];
}

function applyPaint(i) {
  if (S.locked[i]) return;
  S.cells[i] = S.brush;
  S.wrongFlash = [];
  S.notice = null;
  S.sceneResult = null;
  SOUND.beep('paint');
}

function step(action) {
  const id = typeof action === 'string' ? action : action && action.id;
  if (S.phase === 'intro' && id === 'begin') {
    S.phase = 'play';
    loadScene(0);
    SOUND.beep('good');
    render();
    return state();
  }
  if (!legalActions().some((a) => a.id === id)) return state();
  const sc = currentScene();

  if (id === 'next-scene') {
    if (S.sceneIndex + 1 >= SCENES.length) {
      S.phase = 'end';
      SOUND.beep('good');
    } else {
      S.phase = 'play';
      loadScene(S.sceneIndex + 1);
      SOUND.beep('click');
    }
    render();
    return state();
  }
  if (id.startsWith('select-layer-')) {
    S.layer = id.slice(13);
    S.wrongFlash = [];
    S.notice = null;
    SOUND.beep('layer');
    render();
    return state();
  }
  if (id.startsWith('select-brush-')) {
    S.brush = id.slice(13);
    S.wrongFlash = [];
    S.notice = null;
    SOUND.beep('click');
    render();
    return state();
  }
  if (id.startsWith('paint-')) {
    applyPaint(Number(id.slice(6)));
    render();
    return state();
  }
  if (id.startsWith('erase-')) {
    const i = Number(id.slice(6));
    if (!S.locked[i]) {
      S.cells[i] = null;
      S.wrongFlash = [];
      S.notice = null;
      SOUND.beep('click');
    }
    render();
    return state();
  }
  if (id.startsWith('hint-')) {
    const i = Number(id.slice(6));
    if (S.hintsLeft > 0 && !S.locked[i]) {
      S.cells[i] = currentData()[i].trueClass;
      S.locked[i] = true;
      S.hintsLeft -= 1;
      S.stats.hints += 1;
      S.wrongFlash = [];
      S.notice = { kind: 'info', text: `Relevé terrain : cette case est « ${CLASS_DEFS[currentData()[i].trueClass].name} ».` };
      SOUND.beep('hint');
    }
    render();
    return state();
  }
  if (id === 'verify') {
    const painted = S.cells.filter(Boolean).length;
    if (painted < 35) {
      S.notice = { kind: 'warn', text: `Il reste ${35 - painted} case${35 - painted > 1 ? 's' : ''} à peindre avant de vérifier.` };
      SOUND.beep('click');
      render();
      return state();
    }
    S.checks += 1;
    S.stats.checks += 1;
    const data = currentData();
    const wrong = [];
    let correct = 0;
    data.forEach((cell, i) => {
      if (S.cells[i] === cell.trueClass) correct += 1;
      else wrong.push(i);
    });
    const accuracy = correct / data.length;
    S.stats.lastAccuracy = accuracy;
    if (accuracy >= GAME_META.passThreshold) {
      const hintsUsed = GAME_META.hintsPerScene - S.hintsLeft;
      const stars = S.checks === 1 && hintsUsed === 0 ? 3 : (S.checks <= 2 && hintsUsed <= 1 ? 2 : 1);
      S.stars[S.sceneIndex] = Math.max(S.stars[S.sceneIndex], stars);
      S.sceneResult = { pass: true, correct, total: data.length, accuracy, stars, hintsUsed, checks: S.checks };
      S.phase = 'sceneDone';
      SOUND.beep('good');
    } else {
      S.wrongFlash = wrong;
      S.sceneResult = { pass: false, correct, total: data.length, accuracy };
      S.notice = { kind: 'bad', text: `${correct}/${data.length} pixels corrects (${Math.round(accuracy * 100)} %). Il faut au moins ${Math.round(GAME_META.passThreshold * 100)} % : les cases mal classées sont entourées de rouge.` };
      SOUND.beep('bad');
    }
    render();
    return state();
  }
  render();
  return state();
}

function reset() {
  S = freshState();
  render();
  return state();
}
function restore(snap) {
  S = clone(snap);
  render();
  return state();
}

/* ---------------- rendering ---------------- */

function esc(v) {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function starSvg(filled) {
  return `<span class="star ${filled ? 'on' : ''}">★</span>`;
}
function starsRow(n, max = 3) {
  return `<span class="stars">${Array.from({ length: max }, (_, i) => starSvg(i < n)).join('')}</span>`;
}

function renderIntro() {
  return `<div class="ac-intro">
    <div class="ac-hero">
      <span class="ac-eyebrow">${esc(GAME_META.eyebrow)}</span>
      <h1>ATELIER<br><em>CARTO</em></h1>
      <div class="ac-tagline">${esc(GAME_META.tagline)}</div>
      <p class="ac-lead">${esc(GAME_META.lead)}</p>
      <p class="ac-sub">${esc(GAME_META.sub)}</p>
      <div class="ac-actions">
        <button class="btn primary big" data-ga-action="begin">Ouvrir l’atelier <span class="arrow">→</span></button>
        <span class="ac-note">4 scènes · 35 pixels chacune · ~6 min</span>
      </div>
    </div>
    <div class="ac-steps">
      <div class="step-card"><span>1</span><b>Bascule les couches</b><p>NDVI, NDWI, bandes visibles, NIR, SWIR… et parfois Radar ou Thermique.</p></div>
      <div class="step-card"><span>2</span><b>Choisis ta classe</b><p>Eau, forêt, sol nu, brûlis, forêt inondée, cœur urbain, banlieue, parc frais.</p></div>
      <div class="step-card"><span>3</span><b>Peins et vérifie</b><p>Clique les cases pour les peindre. 90 % de précision requis ; 2 relevés terrain par scène.</p></div>
    </div>
  </div>`;
}

function renderHeader() {
  const done = S.sceneIndex;
  return `<header class="ac-top">
    <div class="ac-brand">
      <div class="brand-seal">AC</div>
      <div><b>ATELIER CARTO</b><small>Cartographie satellite · NASA ARSET</small></div>
    </div>
    <div class="ac-stepper">
      ${SCENES.map((sc, i) => {
        const cls = i === S.sceneIndex && S.phase !== 'end' ? 'active' : (S.stars[i] > 0 ? 'done' : '');
        return `<span class="step-node ${cls}" title="${esc(sc.title)}">${S.stars[i] > 0 ? '✓' : i + 1}<em>${esc(sc.title)}</em></span>`;
      }).join('')}
    </div>
    <div class="ac-top-right">
      <div class="star-total"><span>Étoiles</span><b>${totalStars()}<small>/${SCENES.length * 3}</small></b></div>
      <button class="sound-btn" data-ui="sound" title="Son" aria-label="Son">${SOUND.muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

function renderLayerBar() {
  const sc = currentScene();
  return `<div class="layer-bar" role="tablist" aria-label="Couches spectrales">
    ${sc.layers.map((l) => `<button class="layer-btn ${S.layer === l ? 'active' : ''}" data-ga-action="select-layer-${l}">
      <b>${esc(LAYERS[l].name)}</b><small>${esc(LAYERS[l].sub)}</small>
    </button>`).join('')}
  </div>`;
}

function renderGrid() {
  const sc = currentScene();
  const data = currentData();
  const brushIsClass = sc.classes.includes(S.brush);
  return `<div class="cell-grid" role="grid" aria-label="Carte satellite à peindre">
    ${data.map((cell) => {
      const bg = colorFor(S.layer, cell.vals[S.layer]);
      const painted = S.cells[cell.i];
      const locked = S.locked[cell.i];
      const wrong = S.wrongFlash.includes(cell.i);
      let actionAttr = '';
      if (!locked) {
        if (brushIsClass) actionAttr = `data-ga-action="paint-${cell.i}"`;
        else if (S.brush === 'erase') actionAttr = `data-ga-action="erase-${cell.i}"`;
        else if (S.brush === 'hint' && S.hintsLeft > 0) actionAttr = `data-ga-action="hint-${cell.i}"`;
      }
      const disabled = !actionAttr ? 'disabled' : '';
      const title = `Ligne ${cell.r + 1}, colonne ${cell.c + 1}`;
      return `<button class="cell ${painted ? 'painted' : ''} ${locked ? 'locked' : ''} ${wrong ? 'wrong' : ''}" ${actionAttr} ${disabled}
        title="${title}" aria-label="${title}${painted ? ' — ' + CLASS_DEFS[painted].name : ''}" style="background:${bg};--cc:${painted ? CLASS_DEFS[painted].color : 'transparent'}">
        <span class="cell-coord">${cell.r + 1}.${cell.c + 1}</span>
        ${painted ? `<span class="cell-tag" style="--cc:${CLASS_DEFS[painted].color}">${esc(CLASS_DEFS[painted].short)}</span>` : ''}
        ${locked ? '<span class="cell-lock">✓</span>' : ''}
      </button>`;
    }).join('')}
  </div>`;
}

function renderSidebar() {
  const sc = currentScene();
  const painted = S.cells.filter(Boolean).length;
  const brushIsClass = sc.classes.includes(S.brush);
  return `<aside class="ac-side">
    <div class="side-card brief-card">
      <span class="ac-eyebrow">Consigne</span>
      <h2>${esc(sc.title)}</h2>
      <p>${esc(sc.brief)}</p>
    </div>
    <div class="side-card">
      <div class="side-label">Classe à peindre</div>
      <div class="palette">
        ${sc.classes.map((c) => `<button class="class-btn ${S.brush === c ? 'active' : ''}" data-ga-action="select-brush-${c}" style="--cc:${CLASS_DEFS[c].color}">
          <span class="class-chip" style="background:${CLASS_DEFS[c].color}"></span>
          <span>${esc(CLASS_DEFS[c].name)}</span>
        </button>`).join('')}
      </div>
    </div>
    <div class="side-card tools-card">
      <div class="side-label">Outils</div>
      <div class="tool-row">
        <button class="tool-btn ${S.brush === 'hint' ? 'active' : ''}" data-ga-action="select-brush-hint" ${S.hintsLeft === 0 ? 'disabled' : ''}>Relevé terrain <b>${S.hintsLeft}</b></button>
        <button class="tool-btn ${S.brush === 'erase' ? 'active' : ''}" data-ga-action="select-brush-erase">Gomme</button>
      </div>
      <div class="paint-progress"><span>Cases peintes</span><b>${painted}/35</b>
        <div class="pp-bar"><i style="width:${(painted / 35) * 100}%"></i></div>
      </div>
    </div>
    <button class="btn primary big verify-btn" data-ga-action="verify">Vérifier la carte <span class="arrow">→</span></button>
    ${S.notice ? `<div class="notice ${S.notice.kind}">${esc(S.notice.text)}</div>` : ''}
    <div class="side-card hint-card">
      <div class="side-label">Indice de lecture</div>
      <p>${esc(sc.hintText)}</p>
    </div>
  </aside>`;
}

function renderPlay() {
  const sc = currentScene();
  const meta = LAYERS[S.layer];
  const brush = S.brush;
  return `<div class="ac-shell">
    ${renderHeader()}
    <div class="ac-main">
      <section class="map-panel">
        <div class="map-head">
          <div>
            <span class="ac-eyebrow">${sc.code} · ${esc(sc.subtitle)}</span>
            <h2>${esc(sc.title)}</h2>
          </div>
          <div class="layer-now" style="--lc:${colorFor(S.layer, (meta.min + meta.max) / 2)}">
            <span>Couche active</span><b>${esc(meta.name)}</b>
          </div>
        </div>
        ${renderLayerBar()}
        <div class="grid-frame">
          ${renderGrid()}
        </div>
        <div class="legend-row">
          <span>${esc(meta.lowLabel)}</span>
          <div class="legend-gradient" style="background:${legendGradient(S.layer)}"></div>
          <span>${esc(meta.highLabel)}</span>
        </div>
        <div class="brush-hint">${brush === 'hint' ? 'Mode relevé terrain : clique une case pour révéler sa classe (verrouillée).' : brush === 'erase' ? 'Mode gomme : clique une case pour effacer sa peinture.' : `Pinceau : <b style="color:${CLASS_DEFS[brush].color}">${esc(CLASS_DEFS[brush].name)}</b>`}</div>
      </section>
      ${renderSidebar()}
    </div>
    <footer class="ac-footer">ATELIER CARTO · contenu pédagogique NASA ARSET (Arset_program) · Scène ${S.sceneIndex + 1}/${SCENES.length}</footer>
  </div>`;
}

function renderSceneDone() {
  const sc = currentScene();
  const res = S.sceneResult;
  const last = S.sceneIndex + 1 >= SCENES.length;
  return `<div class="ac-shell">
    ${renderHeader()}
    <div class="ac-done-wrap">
      <div class="done-card">
        <div class="done-seal">✓</div>
        <span class="ac-eyebrow">${sc.code} · Carte validée</span>
        <h2>${esc(sc.title)}</h2>
        <div class="done-stars">${starsRow(res.stars)}<span>${res.stars}/3 étoiles</span></div>
        <div class="done-meta">
          <span><b>${res.correct}/${res.total}</b> pixels corrects</span>
          <span><b>${Math.round(res.accuracy * 100)} %</b> de précision</span>
          <span><b>${res.hintsUsed}</b> relevé${res.hintsUsed > 1 ? 's' : ''} terrain</span>
          <span><b>${res.checks}</b> vérification${res.checks > 1 ? 's' : ''}</span>
        </div>
        <div class="done-fact">
          <span class="side-label">À retenir</span>
          <p>${esc(sc.fact)}</p>
        </div>
        <div class="done-sources">
          <span class="side-label">Sources ARSET</span>
          <ul>${sc.sources.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        </div>
        <button class="btn primary big" data-ga-action="next-scene">${last ? 'Voir le bilan final' : 'Scène suivante'} <span class="arrow">→</span></button>
      </div>
    </div>
  </div>`;
}

function renderEnd() {
  const total = totalStars();
  const max = SCENES.length * 3;
  const rank = total >= max - 1 ? 'S' : total >= max - 3 ? 'A' : total >= max - 5 ? 'B' : 'C';
  const rankTitle = { S: 'Cartographe d’élite', A: 'Cartographe confirmé', B: 'Cartographe de terrain', C: 'Apprenti cartographe' }[rank];
  return `<div class="ac-end-wrap">
    <div class="ac-report">
      <span class="ac-eyebrow">Bilan de l’atelier · NASA ARSET</span>
      <h1>Atlas terminé</h1>
      <p class="ac-lead small">Quatre scènes, quatre cartes. Voici ton relevé de cartographe.</p>
      <div class="report-top">
        <div class="report-rank"><span>Rang</span><strong>${rank}</strong><em>${rankTitle}</em></div>
        <div class="report-stars"><span>Étoiles</span><b>${total}/${max}</b><div class="stars-big">${Array.from({ length: max }, (_, i) => starSvg(i < total)).join('')}</div></div>
        <div class="report-misc"><span>Relevés terrain</span><b>${S.stats.hints}</b><span>Vérifications</span><b>${S.stats.checks}</b></div>
      </div>
      <div class="report-scenes">
        ${SCENES.map((sc, i) => `<div class="report-scene">
          <div class="rs-head"><div><span class="ac-eyebrow">${sc.code}</span><h3>${esc(sc.title)}</h3></div>${starsRow(S.stars[i])}</div>
          <p>${esc(sc.fact)}</p>
          <ul>${sc.sources.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        </div>`).join('')}
      </div>
      <div class="report-actions">
        <button class="btn primary big" data-ui="restart">Refaire une carte <span class="arrow">↻</span></button>
      </div>
    </div>
  </div>`;
}

function render() {
  if (S.phase === 'intro') app.innerHTML = renderIntro();
  else if (S.phase === 'end') app.innerHTML = renderEnd();
  else if (S.phase === 'sceneDone') app.innerHTML = renderSceneDone();
  else app.innerHTML = renderPlay();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

app.addEventListener('click', (e) => {
  const act = e.target.closest('[data-ga-action]');
  if (act) {
    step(act.getAttribute('data-ga-action'));
    return;
  }
  const ui = e.target.closest('[data-ui]');
  if (ui) {
    const what = ui.getAttribute('data-ui');
    if (what === 'sound') { SOUND.muted = !SOUND.muted; render(); }
    else if (what === 'restart') { S = freshState(); render(); }
  }
});

/* ---------------- API ---------------- */

window.__GA_READY__ = false;
window.__GA__ = {
  version: 1,
  reset() { S = freshState(); render(); return state(); },
  state,
  status,
  legalActions,
  step,
  progress,
  snapshot,
  restore,
  actionTags,
  phase: phaseId,
};

render();
window.__GA_READY__ = true;
