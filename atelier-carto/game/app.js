/* ATELIER CARTO — moteur de puzzle et interface. */

const app = document.getElementById('app');
const GRID_COLS = 7;

const LANG_KEY = 'arset-lang';
function detectLang() {
  try {
    const p = new URLSearchParams(location.search).get('lang');
    if (p === 'fr' || p === 'en') return p;
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch (e) { /* stockage indisponible */ }
  return 'fr';
}
let LANG = detectLang();
let GAME_META, CLASS_DEFS, LAYERS, SCENES;
const UI_FR = {"beginLabel": "Ouvrir l’atelier", "nextScene": "Scène suivante", "finalReport": "Voir le bilan final", "viewReport": "Voir le bilan", "layerLabel": "Couche {name}", "brushLabel": "Peindre {name}", "hintTool": "Relevé terrain", "eraser": "Gomme", "paintCell": "Peindre case {i}", "eraseCell": "Effacer case {i}", "hintCell": "Relevé terrain case {i}", "verify": "Vérifier la carte", "hintNotice": "Relevé terrain : cette case est « {name} ».", "remainingWarn": "Il reste {n} case(s) à peindre avant de vérifier.", "failNotice": "{correct}/{total} pixels corrects ({pct} %). Il faut au moins {threshold} % : les cases mal classées sont entourées de rouge.", "introNote": "4 scènes · 35 pixels chacune · ~6 min", "starTotal": "Étoiles", "sound": "Son", "how1t": "Bascule les couches", "how1p": "NDVI, NDWI, bandes visibles, NIR, SWIR… et parfois Radar ou Thermique.", "how2t": "Choisis ta classe", "how2p": "Eau, forêt, sol nu, brûlis, forêt inondée, cœur urbain, banlieue, parc frais.", "how3t": "Peins et vérifie", "how3p": "Clique les cases pour les peindre. 90 % de précision requis ; 2 relevés terrain par scène.", "brandSub": "Cartographie satellite · NASA ARSET", "ariaLayers": "Couches spectrales", "ariaGrid": "Carte satellite à peindre", "cellTitle": "Ligne {r}, colonne {c}", "sideBrief": "Consigne", "sideClass": "Classe à peindre", "sideTools": "Outils", "paintedCells": "Cases peintes", "sideReading": "Indice de lecture", "activeLayer": "Couche active", "hintMode": "Mode relevé terrain : clique une case pour révéler sa classe (verrouillée).", "eraseMode": "Mode gomme : clique une case pour effacer sa peinture.", "brushMode": "Pinceau : {name}", "footer": "ATELIER CARTO · contenu pédagogique NASA ARSET (Arset_program) · Scène {n}/{total}", "doneValidated": "Carte validée", "starsOf": "{n}/3 étoiles", "correctPixels": "{c}/{t} pixels corrects", "accuracyPct": "{p} % de précision", "fieldSurveyOne": "{n} relevé terrain", "fieldSurveyMany": "{n} relevés terrain", "checkOne": "{n} vérification", "checkMany": "{n} vérifications", "keyTakeaway": "À retenir", "arsetSources": "Sources ARSET", "endReport": "Bilan de l’atelier · NASA ARSET", "endTitle": "Atlas terminé", "endLead": "Quatre scènes, quatre cartes. Voici ton relevé de cartographe.", "rankLabel": "Rang", "rankS": "Cartographe d’élite", "rankA": "Cartographe confirmé", "rankB": "Cartographe de terrain", "rankC": "Apprenti cartographe", "fieldSurveys": "Relevés terrain", "checksLabel": "Vérifications", "replay": "Refaire une carte", "langAria": "Choisir la langue", "indexTitle": "ATELIER CARTO — Peins la carte satellite"};
const UI_EN = {"beginLabel": "Open the studio", "nextScene": "Next scene", "finalReport": "View final report", "viewReport": "View report", "layerLabel": "Layer {name}", "brushLabel": "Paint {name}", "hintTool": "Field survey", "eraser": "Eraser", "paintCell": "Paint cell {i}", "eraseCell": "Erase cell {i}", "hintCell": "Field survey cell {i}", "verify": "Check map", "hintNotice": "Field survey: this cell is “{name}”.", "remainingWarn": "{n} cell(s) still to paint before checking.", "failNotice": "{correct}/{total} pixels correct ({pct}%). You need at least {threshold}%: misclassified cells are outlined in red.", "introNote": "4 scenes · 35 pixels each · ~6 min", "starTotal": "Stars", "sound": "Sound", "how1t": "Switch layers", "how1p": "NDVI, NDWI, visible bands, NIR, SWIR… and sometimes Radar or Thermal.", "how2t": "Choose your class", "how2p": "Water, forest, bare soil, burn scar, flooded forest, hot urban core, suburbs, cool park.", "how3t": "Paint and check", "how3p": "Click cells to paint them. 90% accuracy required; 2 field surveys per scene.", "brandSub": "Satellite cartography · NASA ARSET", "ariaLayers": "Spectral layers", "ariaGrid": "Satellite map to paint", "cellTitle": "Row {r}, column {c}", "sideBrief": "Brief", "sideClass": "Class to paint", "sideTools": "Tools", "paintedCells": "Painted cells", "sideReading": "Reading hint", "activeLayer": "Active layer", "hintMode": "Field-survey mode: click a cell to reveal and lock its class.", "eraseMode": "Eraser mode: click a cell to clear its paint.", "brushMode": "Brush: {name}", "footer": "ATELIER CARTO · NASA ARSET educational content (Arset_program) · Scene {n}/{total}", "doneValidated": "Map validated", "starsOf": "{n}/3 stars", "correctPixels": "{c}/{t} correct pixels", "accuracyPct": "{p}% accuracy", "fieldSurveyOne": "{n} field survey", "fieldSurveyMany": "{n} field surveys", "checkOne": "{n} check", "checkMany": "{n} checks", "keyTakeaway": "Key takeaway", "arsetSources": "ARSET sources", "endReport": "Studio report · NASA ARSET", "endTitle": "Atlas complete", "endLead": "Four scenes, four maps. Here is your cartographer’s report.", "rankLabel": "Rank", "rankS": "Elite cartographer", "rankA": "Confirmed cartographer", "rankB": "Field cartographer", "rankC": "Apprentice cartographer", "fieldSurveys": "Field surveys", "checksLabel": "Checks", "replay": "Map another scene", "langAria": "Choose language", "indexTitle": "ATELIER CARTO — Paint the satellite map"};
const UI = { fr: UI_FR, en: UI_EN };
function t(key, vars) {
  let str = (UI[LANG] && UI[LANG][key]) || UI.fr[key] || key;
  if (vars) for (const k of Object.keys(vars)) str = String(str).replaceAll(`{${k}}`, vars[k]);
  return str;
}
function mergeLocalized(base, over) {
  if (Array.isArray(base) && Array.isArray(over)) return base.map((v, i) => (i < over.length ? mergeLocalized(v, over[i]) : v));
  if (base && typeof base === 'object' && over && typeof over === 'object') {
    const out = { ...base };
    for (const k of Object.keys(over)) out[k] = k in base ? mergeLocalized(base[k], over[k]) : over[k];
    return out;
  }
  return over === undefined ? base : over;
}
function localizeData() {
  const useEn = LANG === 'en' && typeof DATA_EN !== 'undefined';
  const pick = (fr, en) => (useEn ? mergeLocalized(JSON.parse(JSON.stringify(fr)), en || {}) : JSON.parse(JSON.stringify(fr)));
  GAME_META = pick(GAME_META_FR, useEn ? DATA_EN.GAME_META : null);
  CLASS_DEFS = pick(CLASS_DEFS_FR, useEn ? DATA_EN.CLASS_DEFS : null);
  LAYERS = pick(LAYERS_FR, useEn ? DATA_EN.LAYERS : null);
  SCENES = pick(SCENES_FR, useEn ? DATA_EN.SCENES : null);
  document.documentElement.lang = LANG;
}
function setLang(lang) {
  if (lang !== 'fr' && lang !== 'en') return;
  LANG = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* stockage indisponible */ }
  localizeData();
  render();
}
function renderLangSwitch() {
  return `<div class="lang-switch" role="group" aria-label="${t('langAria')}">
    <button type="button" data-ui="lang-fr" class="${LANG === 'fr' ? 'active' : ''}" aria-pressed="${LANG === 'fr'}">FR</button>
    <button type="button" data-ui="lang-en" class="${LANG === 'en' ? 'active' : ''}" aria-pressed="${LANG === 'en'}">EN</button>
  </div>`;
}

function soundSvg(muted) {
  if (muted) return '<svg viewBox="0 0 24 24" aria-hidden="true" class="sound-svg"><path d="M4 9v6h4l5 4V5L8 9H4Zm12.5 1.5 4 4m0-4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true" class="sound-svg"><path d="M4 9v6h4l5 4V5L8 9H4Zm12 1a4 4 0 0 1 0 4m2.5-6.5a8 8 0 0 1 0 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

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

localizeData();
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
  if (S.phase === 'intro') return [{ id: 'begin', label: t('beginLabel'), type: 'begin' }];
  if (S.phase === 'sceneDone') {
    const last = S.sceneIndex + 1 >= SCENES.length;
    return [{ id: 'next-scene', label: last ? t('viewReport') : t('nextScene'), type: 'next' }];
  }
  if (S.phase !== 'play') return [];
  const sc = currentScene();
  const acts = [];
  for (const l of sc.layers) acts.push({ id: `select-layer-${l}`, label: t('layerLabel', { name: LAYERS[l].name }), type: 'layer' });
  for (const c of sc.classes) acts.push({ id: `select-brush-${c}`, label: t('brushLabel', { name: CLASS_DEFS[c].name }), type: 'brush' });
  acts.push({ id: 'select-brush-hint', label: t('hintTool'), type: 'brush' });
  acts.push({ id: 'select-brush-erase', label: t('eraser'), type: 'brush' });
  for (let i = 0; i < 35; i++) {
    if (S.locked[i]) continue;
    if (sc.classes.includes(S.brush)) {
      acts.push({ id: `paint-${i}`, label: t('paintCell', { i: i + 1 }), type: 'paint' });
    } else if (S.brush === 'erase') {
      acts.push({ id: `erase-${i}`, label: t('eraseCell', { i: i + 1 }), type: 'erase' });
    } else if (S.brush === 'hint' && S.hintsLeft > 0) {
      acts.push({ id: `hint-${i}`, label: t('hintCell', { i: i + 1 }), type: 'hint' });
    }
  }
  acts.push({ id: 'verify', label: t('verify'), type: 'verify' });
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
      S.notice = { kind: 'info', text: t('hintNotice', { name: CLASS_DEFS[currentData()[i].trueClass].name }) };
      SOUND.beep('hint');
    }
    render();
    return state();
  }
  if (id === 'verify') {
    const painted = S.cells.filter(Boolean).length;
    if (painted < 35) {
      S.notice = { kind: 'warn', text: t('remainingWarn', { n: 35 - painted }) };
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
      S.notice = { kind: 'bad', text: t('failNotice', { correct, total: data.length, pct: Math.round(accuracy * 100), threshold: Math.round(GAME_META.passThreshold * 100) }) };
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
    <div class="lang-corner">${renderLangSwitch()}</div>
    <div class="ac-hero">
      <span class="ac-eyebrow">${esc(GAME_META.eyebrow)}</span>
      <h1>ATELIER<br><em>CARTO</em></h1>
      <div class="ac-tagline">${esc(GAME_META.tagline)}</div>
      <p class="ac-lead">${esc(GAME_META.lead)}</p>
      <p class="ac-sub">${esc(GAME_META.sub)}</p>
      <div class="ac-actions">
        <button class="btn primary big" data-ga-action="begin">${esc(t('beginLabel'))} <span class="arrow">→</span></button>
        <span class="ac-note">${esc(t('introNote'))}</span>
      </div>
    </div>
    <figure class="ac-photo">
      <div class="cover-frame"><img src="cover.webp" alt="ATELIER CARTO — NASA" width="1260" height="788"></div>
      <figcaption><span>ATELIER CARTO</span><span>NASA</span></figcaption>
    </figure>
    <div class="ac-steps">
      <div class="step-card"><span>1</span><b>${esc(t('how1t'))}</b><p>${esc(t('how1p'))}</p></div>
      <div class="step-card"><span>2</span><b>${esc(t('how2t'))}</b><p>${esc(t('how2p'))}</p></div>
      <div class="step-card"><span>3</span><b>${esc(t('how3t'))}</b><p>${esc(t('how3p'))}</p></div>
    </div>
  </div>`;
}

function renderHeader() {
  const done = S.sceneIndex;
  return `<header class="ac-top">
    <div class="ac-brand">
      <div class="brand-seal">AC</div>
      <div><b>ATELIER CARTO</b><small>${esc(t('brandSub'))}</small></div>
    </div>
    <div class="ac-stepper">
      ${SCENES.map((sc, i) => {
        const cls = i === S.sceneIndex && S.phase !== 'end' ? 'active' : (S.stars[i] > 0 ? 'done' : '');
        return `<span class="step-node ${cls}" title="${esc(sc.title)}">${S.stars[i] > 0 ? '✓' : i + 1}<em>${esc(sc.title)}</em></span>`;
      }).join('')}
    </div>
    <div class="ac-top-right">
      <div class="star-total"><span>${esc(t('starTotal'))}</span><b>${totalStars()}<small>/${SCENES.length * 3}</small></b></div>
      ${renderLangSwitch()}
      <button class="sound-btn" data-ui="sound" title="${esc(t('sound'))}" aria-label="${esc(t('sound'))}">${soundSvg(SOUND.muted)}</button>
    </div>
  </header>`;
}

function renderLayerBar() {
  const sc = currentScene();
  return `<div class="layer-bar" role="tablist" aria-label="${esc(t('ariaLayers'))}">
    ${sc.layers.map((l) => `<button class="layer-btn ${S.layer === l ? 'active' : ''}" data-ga-action="select-layer-${l}">
      <b>${esc(LAYERS[l].name)}</b><small>${esc(LAYERS[l].sub)}</small>
    </button>`).join('')}
  </div>`;
}

function renderGrid() {
  const sc = currentScene();
  const data = currentData();
  const brushIsClass = sc.classes.includes(S.brush);
  return `<div class="cell-grid" role="grid" aria-label="${esc(t('ariaGrid'))}">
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
      const title = t('cellTitle', { r: cell.r + 1, c: cell.c + 1 });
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
      <span class="ac-eyebrow">${esc(t('sideBrief'))}</span>
      <h2>${esc(sc.title)}</h2>
      <p>${esc(sc.brief)}</p>
    </div>
    <div class="side-card">
      <div class="side-label">${esc(t('sideClass'))}</div>
      <div class="palette">
        ${sc.classes.map((c) => `<button class="class-btn ${S.brush === c ? 'active' : ''}" data-ga-action="select-brush-${c}" style="--cc:${CLASS_DEFS[c].color}">
          <span class="class-chip" style="background:${CLASS_DEFS[c].color}"></span>
          <span>${esc(CLASS_DEFS[c].name)}</span>
        </button>`).join('')}
      </div>
    </div>
    <div class="side-card tools-card">
      <div class="side-label">${esc(t('sideTools'))}</div>
      <div class="tool-row">
        <button class="tool-btn ${S.brush === 'hint' ? 'active' : ''}" data-ga-action="select-brush-hint" ${S.hintsLeft === 0 ? 'disabled' : ''}>${esc(t('hintTool'))} <b>${S.hintsLeft}</b></button>
        <button class="tool-btn ${S.brush === 'erase' ? 'active' : ''}" data-ga-action="select-brush-erase">${esc(t('eraser'))}</button>
      </div>
      <div class="paint-progress"><span>${esc(t('paintedCells'))}</span><b>${painted}/35</b>
        <div class="pp-bar"><i style="width:${(painted / 35) * 100}%"></i></div>
      </div>
    </div>
    <button class="btn primary big verify-btn" data-ga-action="verify">${esc(t('verify'))} <span class="arrow">→</span></button>
    ${S.notice ? `<div class="notice ${S.notice.kind}">${esc(S.notice.text)}</div>` : ''}
    <div class="side-card hint-card">
      <div class="side-label">${esc(t('sideReading'))}</div>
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
            <span>${esc(t('activeLayer'))}</span><b>${esc(meta.name)}</b>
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
        <div class="brush-hint">${brush === 'hint' ? esc(t('hintMode')) : brush === 'erase' ? esc(t('eraseMode')) : `${esc(t('brushMode', { name: '' }))}<b style="color:${CLASS_DEFS[brush].color}">${esc(CLASS_DEFS[brush].name)}</b>`}</div>
      </section>
      ${renderSidebar()}
    </div>
    <footer class="ac-footer">${esc(t('footer', { n: S.sceneIndex + 1, total: SCENES.length }))}</footer>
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
        <span class="ac-eyebrow">${sc.code} · ${esc(t('doneValidated'))}</span>
        <h2>${esc(sc.title)}</h2>
        <div class="done-stars">${starsRow(res.stars)}<span>${esc(t('starsOf', { n: res.stars }))}</span></div>
        <div class="done-meta">
          <span><b>${esc(t('correctPixels', { c: res.correct, t: res.total }))}</b></span>
          <span><b>${esc(t('accuracyPct', { p: Math.round(res.accuracy * 100) }))}</b></span>
          <span>${esc(res.hintsUsed > 1 ? t('fieldSurveyMany', { n: res.hintsUsed }) : t('fieldSurveyOne', { n: res.hintsUsed }))}</span>
          <span>${esc(res.checks > 1 ? t('checkMany', { n: res.checks }) : t('checkOne', { n: res.checks }))}</span>
        </div>
        <div class="done-fact">
          <span class="side-label">${esc(t('keyTakeaway'))}</span>
          <p>${esc(sc.fact)}</p>
        </div>
        <div class="done-sources">
          <span class="side-label">${esc(t('arsetSources'))}</span>
          <ul>${sc.sources.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        </div>
        <button class="btn primary big" data-ga-action="next-scene">${last ? esc(t('finalReport')) : esc(t('nextScene'))} <span class="arrow">→</span></button>
      </div>
    </div>
  </div>`;
}

function renderEnd() {
  const total = totalStars();
  const max = SCENES.length * 3;
  const rank = total >= max - 1 ? 'S' : total >= max - 3 ? 'A' : total >= max - 5 ? 'B' : 'C';
  const rankTitle = { S: t('rankS'), A: t('rankA'), B: t('rankB'), C: t('rankC') }[rank];
  return `<div class="ac-end-wrap">
    <div class="ac-report">
      <div class="lang-corner">${renderLangSwitch()}</div>
      <span class="ac-eyebrow">${esc(t('endReport'))}</span>
      <h1>${esc(t('endTitle'))}</h1>
      <p class="ac-lead small">${esc(t('endLead'))}</p>
      <div class="report-top">
        <div class="report-rank"><span>${esc(t('rankLabel'))}</span><strong>${rank}</strong><em>${esc(rankTitle)}</em></div>
        <div class="report-stars"><span>${esc(t('starTotal'))}</span><b>${total}/${max}</b><div class="stars-big">${Array.from({ length: max }, (_, i) => starSvg(i < total)).join('')}</div></div>
        <div class="report-misc"><span>${esc(t('fieldSurveys'))}</span><b>${S.stats.hints}</b><span>${esc(t('checksLabel'))}</span><b>${S.stats.checks}</b></div>
      </div>
      <div class="report-scenes">
        ${SCENES.map((sc, i) => `<div class="report-scene">
          <div class="rs-head"><div><span class="ac-eyebrow">${sc.code}</span><h3>${esc(sc.title)}</h3></div>${starsRow(S.stars[i])}</div>
          <p>${esc(sc.fact)}</p>
          <ul>${sc.sources.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        </div>`).join('')}
      </div>
      <div class="report-actions">
        <button class="btn primary big" data-ui="restart">${esc(t('replay'))} <span class="arrow">↻</span></button>
      </div>
    </div>
  </div>`;
}

function render() {
  document.documentElement.lang = LANG;
  document.title = t('indexTitle');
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
    else if (what === 'lang-fr' || what === 'lang-en') { setLang(what === 'lang-en' ? 'en' : 'fr'); }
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
