/* ORBITE — moteur de jeu et interface. */

const app = document.getElementById('app');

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
const UI_FR = {"begin": "Prendre la garde", "start": "Lancer l'analyse", "nextMission": "Mission suivante", "finalReport": "Voir le bilan final", "retry": "Réessayer", "continue": "Continuer", "viewDebrief": "Voir le bilan", "introNote": "{missions} alertes · {decisions} décisions · ~{minutes} min", "brandSub": "Console d'observation de la Terre", "soundOn": "Activer le son", "soundOff": "Couper le son", "reliability": "Fiabilité", "missionProgress": "Progression des missions", "alertFeed": "Fil des alertes", "completed": "TERMINÉE", "logbook": "Journal de bord", "guardLabel": "GARDE", "currentObjective": "Objectif en cours", "statDecisions": "Décisions", "statFirstTry": "Du premier coup", "statErrors": "Erreurs", "watchSkills": "Compétences de la garde", "source": "Source", "defaultSource": "Transcripts NASA ARSET · dépôt arnaudsomville/Arset_program", "briefing": "Briefing", "yourMission": "Votre mission", "missionComplete": "Mission accomplie", "arsetSources": "Sources ARSET", "step": "Étape {x} / {y}", "pixelClass": "Classe du pixel", "reflectance": "Réflectance", "timeSeries": "Série temporelle", "formula": "Formule", "selectedBands": "Bandes choisies", "twoBands": "(2 bandes)", "compute": "Calculer {name}", "defaultNum": "NIR − Rouge", "defaultDen": "NIR + Rouge", "defaultPixel": "Pixel Landsat 8 OLI", "defaultFormulaPlaceholder": "Sélectionnez les deux bandes de la formule", "fbValid": "Analyse validée", "fbNotQuite": "Pas tout à fait", "fbClassification": "Classification terminée", "fbBadClass": "Mauvaise classe", "fbFormulaTitle": "{name} calculé", "fbBadBands": "Mauvaises bandes", "fbGridSuccess": "Lecture de la carte réussie", "fbBadPixel": "Mauvais pixel", "gridPixelAria": "Pixel ligne {r}, colonne {c}", "legendLow": "faible", "legendHigh": "fort", "orbitTagB": "MODIS · 36 bandes", "footerNote": "contenu pédagogique fondé sur les transcripts NASA ARSET (Arset_program)", "rankReport": "Rapport de garde · NASA ARSET · {opus}", "endLead": "{missions} alertes traitées. Voici ce que votre lecture des signaux a permis de produire.", "rankLabel": "Rang", "reportBasedOn": "Fondé sur les transcripts NASA ARSET", "reportFallback": "Les règles et les cas de ce jeu sont tirés des notes de formation du dépôt <code>arnaudsomville/Arset_program</code>.", "replay": "Rejouer la garde", "rankTitleS": "Œil de l'orbite", "rankNoteS": "Lecture des signaux magistrale.", "rankTitleA": "Analyste confirmé", "rankNoteA": "Solide sur toute la garde.", "rankTitleB": "Analyste de garde", "rankNoteB": "Les bases sont là ; les détails se consolident.", "rankTitleC": "Apprenti analyste", "rankNoteC": "La garde était chargée : rejouez pour ancrer les réflexes.", "defaultEndTitle": "Yeux de la Terre", "langAria": "Choisir la langue"};

const UI_EN = {"begin": "Take the watch", "start": "Start analysis", "nextMission": "Next mission", "finalReport": "View final report", "retry": "Try again", "continue": "Continue", "viewDebrief": "View debrief", "introNote": "{missions} alerts · {decisions} decisions · ~{minutes} min", "brandSub": "Earth Observation Console", "soundOn": "Turn sound on", "soundOff": "Mute sound", "reliability": "Reliability", "missionProgress": "Mission progress", "alertFeed": "Alert feed", "completed": "COMPLETED", "logbook": "Logbook", "guardLabel": "WATCH", "currentObjective": "Current objective", "statDecisions": "Decisions", "statFirstTry": "First try", "statErrors": "Errors", "watchSkills": "Watch skills", "source": "Source", "defaultSource": "NASA ARSET transcripts · arnaudsomville/Arset_program repo", "briefing": "Briefing", "yourMission": "Your mission", "missionComplete": "Mission complete", "arsetSources": "ARSET sources", "step": "Step {x} / {y}", "pixelClass": "Pixel class", "reflectance": "Reflectance", "timeSeries": "Time series", "formula": "Formula", "selectedBands": "Selected bands", "twoBands": "(2 bands)", "compute": "Compute {name}", "defaultNum": "NIR − Red", "defaultDen": "NIR + Red", "defaultPixel": "Landsat 8 OLI pixel", "defaultFormulaPlaceholder": "Select the two bands of the formula", "fbValid": "Analysis validated", "fbNotQuite": "Not quite yet", "fbClassification": "Classification complete", "fbBadClass": "Wrong class", "fbFormulaTitle": "{name} computed", "fbBadBands": "Wrong bands", "fbGridSuccess": "Map reading successful", "fbBadPixel": "Wrong pixel", "gridPixelAria": "Pixel row {r}, column {c}", "legendLow": "low", "legendHigh": "high", "orbitTagB": "MODIS · 36 bands", "footerNote": "educational content based on NASA ARSET training transcripts (Arset_program)", "rankReport": "Watch report · NASA ARSET · {opus}", "endLead": "{missions} alerts processed. Here is what your signal reading produced.", "rankLabel": "Rank", "reportBasedOn": "Based on NASA ARSET transcripts", "reportFallback": "The rules and cases in this game come from the training notes in the repository <code>arnaudsomville/Arset_program</code>.", "replay": "Play another watch", "rankTitleS": "Eye of the orbit", "rankNoteS": "Masterful signal reading.", "rankTitleA": "Seasoned analyst", "rankNoteA": "Solid across the whole watch.", "rankTitleB": "Duty analyst", "rankNoteB": "The basics are there; details will sharpen with practice.", "rankTitleC": "Trainee analyst", "rankNoteC": "That was a busy watch: play again to build reflexes.", "defaultEndTitle": "Eyes on Earth", "langAria": "Choose language"};
const UI = { fr: UI_FR, en: UI_EN };

function t(key, vars) {
  let str = (UI[LANG] && UI[LANG][key]) || UI.fr[key] || key;
  if (vars) for (const k of Object.keys(vars)) str = str.replaceAll(`{${k}}`, vars[k]);
  return str;
}

let GAME_META, MISSIONS, RULES, MISSION_RULES, CLASS_META, BAND_LABELS, TOTAL_DECISIONS;

function mergeLocalized(base, over) {
  if (Array.isArray(base) && Array.isArray(over)) {
    return base.map((item, i) => (i < over.length ? mergeLocalized(item, over[i]) : item));
  }
  if (base && typeof base === 'object' && over && typeof over === 'object') {
    const out = { ...base };
    for (const key of Object.keys(over)) {
      out[key] = key in base ? mergeLocalized(base[key], over[key]) : over[key];
    }
    return out;
  }
  return over === undefined ? base : over;
}

function localizeData() {
  const useEn = LANG === 'en' && typeof DATA_EN !== 'undefined';
  const pick = (fr, en) => (useEn ? mergeLocalized(JSON.parse(JSON.stringify(fr)), en || {}) : JSON.parse(JSON.stringify(fr)));
  GAME_META = pick(GAME_META_FR, useEn ? DATA_EN.GAME_META : null);
  MISSIONS = pick(MISSIONS_FR, useEn ? DATA_EN.MISSIONS : null);
  RULES = pick(RULES_FR, useEn ? DATA_EN.RULES : null);
  MISSION_RULES = JSON.parse(JSON.stringify(MISSION_RULES_FR));
  CLASS_META = pick(CLASS_META_FR, useEn ? DATA_EN.CLASS_META : null);
  BAND_LABELS = useEn && DATA_EN.BAND_LABELS ? DATA_EN.BAND_LABELS : BAND_LABELS_FR;
  TOTAL_DECISIONS = countDecisions();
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

const BAND_COLORS = {
  blue: '#60a5fa',
  green: '#4ade80',
  red: '#f87171',
  nir: '#e879f9',
  swir: '#fbbf24',
};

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
        click: [[520, 0, 0.045, 'sine', 0.05]],
        good: [[660, 0, 0.09, 'sine', 0.07], [880, 0.09, 0.14, 'sine', 0.07]],
        bad: [[240, 0, 0.11, 'triangle', 0.07], [170, 0.11, 0.16, 'triangle', 0.06]],
        next: [[392, 0, 0.08, 'sine', 0.05], [523, 0.08, 0.1, 'sine', 0.05]],
        win: [[523, 0, 0.14, 'sine', 0.07], [659, 0.13, 0.14, 'sine', 0.07], [784, 0.26, 0.28, 'sine', 0.08]],
      }[kind] || [];
      for (const [freq, delay, dur, type, gain] of seq) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.exponentialRampToValueAtTime(gain, now + delay + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(g).connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.03);
      }
    } catch (e) { /* audio optional */ }
  },
};

function countDecisions() {
  let total = 0;
  for (const m of MISSIONS) {
    for (const b of m.beats) {
      if (b.type === 'classify') total += b.items.length;
      else if (b.type === 'radar' || b.type === 'grid') total += b.steps.length;
      else total += 1;
    }
  }
  return total;
}

function freshState(seed) {
  return {
    seed: seed ?? 1,
    phase: 'intro',
    missionIndex: 0,
    beatIndex: 0,
    work: { bands: [], exclude: {}, itemIndex: 0, radarStep: 0, attempted: {} },
    feedback: null,
    lastResult: null,
    missionsDone: MISSIONS.map(() => false),
    stats: { points: 0, resolved: 0, firstTry: 0, errors: 0 },
    history: [],
  };
}

localizeData();
let S = freshState(1);

function currentMission() { return MISSIONS[S.missionIndex]; }
function currentBeat() { return currentMission().beats[S.beatIndex]; }
function clone(v) { return JSON.parse(JSON.stringify(v)); }
function status() { return S.phase === 'end' ? 'won' : 'playing'; }

function phaseId() {
  if (S.phase === 'intro') return 'intro';
  if (S.phase === 'end') return 'end';
  if (S.phase === 'briefing') return `briefing-${currentMission().id}`;
  if (S.phase === 'debrief') return `debrief-${currentMission().id}`;
  return currentBeat().id;
}

function legalActions() {
  if (status() !== 'playing') return [];
  if (S.phase === 'intro') {
    return [{ id: 'begin', label: t('begin'), type: 'begin' }];
  }
  if (S.phase === 'briefing') {
    return [{ id: 'start-mission', label: t('start'), type: 'start' }];
  }
  if (S.phase === 'debrief') {
    const label = S.missionIndex + 1 < MISSIONS.length ? t('nextMission') : t('finalReport');
    return [{ id: 'next-mission', label, type: 'next' }];
  }
  if (S.phase === 'feedback') {
    const label = S.feedback.retry ? t('retry') : t('continue');
    return [{ id: 'feedback-continue', label, type: 'continue' }];
  }
  const beat = currentBeat();
  if (beat.type === 'choice') {
    const excluded = S.work.exclude[beat.id] || [];
    return beat.options.filter((o) => !excluded.includes(o.id)).map((o) => ({
      id: `choose-${o.id}`, label: o.label, type: 'choose',
    }));
  }
  if (beat.type === 'ndvi' || beat.type === 'formula') {
    const acts = Object.keys(BAND_LABELS).map((key) => ({
      id: `band-${key}`, label: BAND_LABELS[key], type: 'band',
    }));
    if (S.work.bands.length === 2) {
      acts.push({ id: 'compute-ndvi', label: t('compute', { name: beat.formulaName || (LANG === 'fr' ? 'le NDVI' : 'NDVI') }), type: 'compute' });
    }
    return acts;
  }
  if (beat.type === 'classify') {
    return beat.classes.map((cls) => ({
      id: `class-${cls}`, label: CLASS_META[cls].name, type: 'classify',
    }));
  }
  if (beat.type === 'radar' || beat.type === 'grid') {
    return beat.cells.map((cell, i) => ({
      id: `radar-${i}`, label: t('gridPixelAria', { r: cell.r + 1, c: cell.c + 1 }), type: 'radar',
    }));
  }
  return [];
}

function actionTags(action) {
  const id = typeof action === 'string' ? action : action.id;
  if (S.phase === 'beat') {
    const beat = currentBeat();
    if (beat.type === 'choice' && id.startsWith('choose-')) {
      const opt = beat.options.find((o) => `choose-${o.id}` === id);
      if (!opt) return [];
      return [`${beat.rule}:${opt.correct ? 'follow' : 'violate'}`];
    }
    if (beat.type === 'ndvi' || beat.type === 'formula') {
      if (id.startsWith('band-')) {
        const key = id.slice(5);
        return [`${beat.rule}:${beat.requiredBands.includes(key) ? 'follow' : 'violate'}`];
      }
      if (id === 'compute-ndvi') {
        const ok = beat.requiredBands.every((b) => S.work.bands.includes(b));
        return [`${beat.rule}:${ok ? 'follow' : 'violate'}`];
      }
    }
    if (beat.type === 'classify' && id.startsWith('class-')) {
      const cls = id.slice(6);
      const item = beat.items[S.work.itemIndex];
      return [`${beat.rule}:${cls === item.correct ? 'follow' : 'violate'}`];
    }
    if ((beat.type === 'radar' || beat.type === 'grid') && id.startsWith('radar-')) {
      const idx = Number(id.slice(6));
      const cell = beat.cells[idx];
      const step = beat.steps[S.work.radarStep];
      return [`${beat.rule}:${cell && step && cell.kind === step.target ? 'follow' : 'violate'}`];
    }
  }
  return [];
}

function decisionKey() {
  const beat = currentBeat();
  if (beat.type === 'classify') return `${beat.id}:${S.work.itemIndex}`;
  if (beat.type === 'radar' || beat.type === 'grid') return `${beat.id}:${S.work.radarStep}`;
  return beat.id;
}

function judge(correct, key) {
  const attempted = !!S.work.attempted[key];
  if (correct) {
    S.stats.resolved += 1;
    if (!attempted) {
      S.stats.firstTry += 1;
      S.stats.points += 2;
    } else {
      S.stats.points += 1;
    }
  } else {
    S.stats.errors += 1;
    S.work.attempted[key] = true;
  }
}

function computeFormula(beat, v) {
  const name = beat.formulaName || beat.compute || (beat.type === 'formula' ? '' : 'NDVI');
  const key = String(name).toUpperCase();
  if (key === 'NDWI') return (v.green - v.nir) / (v.green + v.nir);
  if (key === 'NDBI') return (v.swir - v.nir) / (v.swir + v.nir);
  if (key === 'EVI') return 2.5 * ((v.nir - v.red) / (v.nir + 6 * v.red - 7.5 * v.blue + 1));
  return (v.nir - v.red) / (v.nir + v.red);
}

function resetWork() {
  S.work = {
    bands: [],
    exclude: {},
    itemIndex: 0,
    radarStep: 0,
    attempted: S.work ? S.work.attempted : {},
  };
}

function advanceBeat() {
  const mission = currentMission();
  if (S.beatIndex + 1 < mission.beats.length) {
    S.beatIndex += 1;
    const attempted = S.work.attempted;
    S.work = { bands: [], exclude: {}, itemIndex: 0, radarStep: 0, attempted };
    S.phase = 'beat';
    S.lastResult = null;
  } else {
    S.phase = 'debrief';
    S.missionsDone[S.missionIndex] = true;
    S.lastResult = null;
  }
}

function step(action) {
  const id = typeof action === 'string' ? action : action && action.id;
  const allowed = legalActions().some((a) => a.id === id);
  if (!allowed) return state();
  const beat = currentBeat ? currentBeat() : null;

  if (id === 'begin') {
    S.phase = 'briefing';
    S.lastResult = null;
    SOUND.beep('next');
  } else if (id === 'start-mission') {
    S.phase = 'beat';
    S.beatIndex = 0;
    S.work = { bands: [], exclude: {}, itemIndex: 0, radarStep: 0, attempted: S.work.attempted };
    S.lastResult = null;
    SOUND.beep('click');
  } else if (id === 'feedback-continue') {
    const fb = S.feedback;
    S.feedback = null;
    if (fb.retry) {
      S.phase = 'beat';
      SOUND.beep('click');
    } else {
      SOUND.beep('next');
      advanceBeat();
    }
  } else if (id === 'next-mission') {
    if (S.missionIndex + 1 < MISSIONS.length) {
      S.missionIndex += 1;
      S.beatIndex = 0;
      S.work = { bands: [], exclude: {}, itemIndex: 0, radarStep: 0, attempted: S.work.attempted };
      S.phase = 'briefing';
      S.lastResult = null;
      SOUND.beep('click');
    } else {
      S.phase = 'end';
      S.lastResult = null;
      SOUND.beep('win');
    }
  } else if (id.startsWith('choose-')) {
    const optId = id.slice(7);
    const opt = beat.options.find((o) => o.id === optId);
    const key = beat.id;
    if (opt.correct) {
      judge(true, key);
      S.history.push(`${beat.id}:${opt.id}`);
      S.feedback = {
        correct: true,
        chosen: opt.id,
        title: t('fbValid'),
        text: opt.feedback,
      };
      S.phase = 'feedback';
      SOUND.beep('good');
    } else {
      judge(false, key);
      if (!S.work.exclude[beat.id]) S.work.exclude[beat.id] = [];
      S.work.exclude[beat.id].push(opt.id);
      S.feedback = {
        correct: false,
        chosen: opt.id,
        title: t('fbNotQuite'),
        text: opt.feedback,
        retry: true,
      };
      S.phase = 'feedback';
      SOUND.beep('bad');
    }
  } else if (id.startsWith('band-')) {
    const key = id.slice(5);
    const sel = S.work.bands;
    if (sel.includes(key)) {
      S.work.bands = sel.filter((b) => b !== key);
    } else if (sel.length >= 2) {
      S.work.bands = [sel[1], key];
    } else {
      S.work.bands = [...sel, key];
    }
    S.lastResult = null;
    SOUND.beep('click');
  } else if (id === 'compute-ndvi') {
    const required = beat.requiredBands;
    const ok = required.every((b) => S.work.bands.includes(b)) && S.work.bands.length === 2;
    const key = beat.id;
    const fname = beat.formulaName || 'NDVI';
    if (ok) {
      judge(true, key);
      const value = computeFormula(beat, beat.values);
      S.history.push(`${beat.id}:${value.toFixed(3)}`);
      S.feedback = {
        correct: true,
        chosen: 'formula',
        title: t('fbFormulaTitle', { name: fname }),
        text: beat.feedbackCorrect,
        value,
        note: beat.resultNote || '',
      };
      S.phase = 'feedback';
      SOUND.beep('good');
    } else {
      judge(false, key);
      S.work.bands = [];
      S.feedback = {
        correct: false,
        chosen: 'formula',
        title: t('fbBadBands'),
        text: beat.feedbackWrong,
        retry: true,
      };
      S.phase = 'feedback';
      SOUND.beep('bad');
    }
  } else if (id.startsWith('class-')) {
    const cls = id.slice(6);
    const item = beat.items[S.work.itemIndex];
    const key = decisionKey();
    if (cls === item.correct) {
      judge(true, key);
      S.history.push(`${beat.id}:${item.name}:${cls}`);
      if (S.work.itemIndex + 1 < beat.items.length) {
        S.work.itemIndex += 1;
        S.lastResult = {
          type: 'good',
          text: `${item.name} — ${CLASS_META[cls].name}. ${CLASS_META[cls].desc}`,
        };
        SOUND.beep('good');
      } else {
        S.feedback = {
          correct: true,
          chosen: cls,
          title: t('fbClassification'),
          text: beat.feedbackCorrect,
        };
        S.phase = 'feedback';
        SOUND.beep('good');
      }
    } else {
      judge(false, key);
      const text = beat.feedbackWrong.replace('{desc}', CLASS_META[item.correct].desc);
      S.feedback = {
        correct: false,
        chosen: cls,
        title: t('fbBadClass'),
        text,
        retry: true,
      };
      S.phase = 'feedback';
      SOUND.beep('bad');
    }
  } else if (id.startsWith('radar-')) {
    const idx = Number(id.slice(6));
    const cell = beat.cells[idx];
    const stepObj = beat.steps[S.work.radarStep];
    const key = decisionKey();
    if (cell.kind === stepObj.target) {
      judge(true, key);
      S.history.push(`${beat.id}:${stepObj.target}:${cell.r}-${cell.c}`);
      if (S.work.radarStep + 1 < beat.steps.length) {
        S.work.radarStep += 1;
        S.lastResult = { type: 'good', text: stepObj.done };
        SOUND.beep('good');
      } else {
        S.feedback = {
          correct: true,
          chosen: 'radar',
          cell: idx,
          title: beat.feedbackTitle || t('fbGridSuccess'),
          text: beat.feedbackCorrect || stepObj.done,
        };
        S.phase = 'feedback';
        SOUND.beep('good');
      }
    } else {
      judge(false, key);
      S.feedback = {
        correct: false,
        chosen: 'radar',
        cell: idx,
        title: t('fbBadPixel'),
        text: stepObj.wrong,
        retry: true,
      };
      S.phase = 'feedback';
      SOUND.beep('bad');
    }
  }
  render();
  return state();
}

function state() { return clone(S); }
function snapshot() { return clone(S); }
function restore(snap) { S = clone(snap); render(); return state(); }
function progress() {
  if (S.phase === 'end') return 1;
  return Math.min(1, S.stats.resolved / TOTAL_DECISIONS);
}
function reset(seed) {
  S = freshState(seed ?? 1);
  render();
  return state();
}

/* ---------------- rendering ---------------- */

function esc(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function reliability() {
  if (S.stats.resolved === 0) return 100;
  return Math.round((S.stats.points / (S.stats.resolved * 2)) * 100);
}

function rankFor(rel) {
  if (rel >= 90) return { letter: 'S', title: t('rankTitleS'), note: t('rankNoteS') };
  if (rel >= 75) return { letter: 'A', title: t('rankTitleA'), note: t('rankNoteA') };
  if (rel >= 60) return { letter: 'B', title: t('rankTitleB'), note: t('rankNoteB') };
  return { letter: 'C', title: t('rankTitleC'), note: t('rankNoteC') };
}

function iconSvg(name) {
  const icons = {
    fire: '<path d="M12 2c1.5 3.2.4 5-1 6.6C9.4 10.4 8 11.9 8 14a4 4 0 0 0 8 0c0-1.5-.7-2.8-1.4-4 1.9.6 3.4 2.2 3.4 4.7A6 6 0 0 1 6 15.2C6 11 10.5 8.8 12 2Z"/>',
    leaf: '<path d="M20 4C10 4 4 8.5 4 15c0 2 .7 3.6 1.7 4.8C7 16 10.4 13.3 15 12c-4 2-7 5-8.5 9 1.2.8 2.8 1.3 4.6 1.3C18 22.3 21 15 20 4Z"/>',
    wave: '<path d="M2 15c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3v3c-2.5 0-2.5-3-5-3s-2.5 3-5 3-2.5-3-5-3-2.5 3-5 3v-3Zm0-6c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3v1.5c-2.5 0-2.5-3-5-3s-2.5 3-5 3-2.5-3-5-3-2.5 3-5 3V9Z"/>',
    drop: '<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Zm0 17a4 4 0 0 1-4-4c0-2 2-5 4-7.5 2 2.5 4 5.5 4 7.5a4 4 0 0 1-4 4Z"/>',
    grid: '<path d="M3 3h8v8H3V3Zm10 0h8v8h-8V3ZM3 13h8v8H3v-8Zm10 0h8v8h-8v-8Z"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h9a2.5 2.5 0 1 1-2.5 2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    cloud: '<path d="M7 19h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6 9.5 4.75 4.75 0 0 0 7 19Z"/>',
    heart: '<path d="M12 21s-7.5-4.6-9.3-9.2A5.3 5.3 0 0 1 12 6.5a5.3 5.3 0 0 1 9.3 5.3C19.5 16.4 12 21 12 21Z"/>',
    tree: '<path d="M12 2 5 11h4l-3 5h5v6h2v-6h5l-3-5h4L12 2Z"/>',
    mountain: '<path d="M2 20 9 7l4 7 2-3 7 9H2Z"/>',
    building: '<path d="M4 21V5h8v16h8V9h-5V5h-3v16H4Zm2-13h2v2H6V8Zm0 4h2v2H6v-2Zm0 4h2v2H6v-2Zm4-8h2v2h-2V8Zm0 4h2v2h-2v-2Zm6 2h2v2h-2v-2Zm0 4h2v2h-2v-2Z"/>',
    sun: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0-6v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1M19.8 4.2l-2.1 2.1M6.3 17.7l-2.1 2.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    pulse: '<path d="M2 12h5l2-5 4 10 2-5h7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    wheat: '<path d="M12 22V8m0 0c-3 0-4-3-4-3s3 0 4 3Zm0 0c3 0 4-3 4-3s-3 0-4 3Zm0 4c-3 0-4-3-4-3s3 0 4 3Zm0 0c3 0 4-3 4-3s-3 0-4 3Zm0 4c-3 0-4-3-4-3s3 0 4 3Zm0 0c3 0 4-3 4-3s-3 0-4 3Z"/>',
    bug: '<path d="M9 4a3 3 0 0 1 6 0M7 9a5 5 0 0 1 10 0v4a5 5 0 0 1-10 0V9Zm-3 1h3m10 0h3M4 15h3m10 0h3M6 20l2.5-2.5M18 20l-2.5-2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><g fill="currentColor">${icons[name] || icons.grid}</g></svg>`;
}

function renderEarth(size) {
  return `
  <div class="earth-stage ${size || ''}" aria-hidden="true" data-ga-world data-ga-art-stage>
    <svg class="orbit-svg" viewBox="0 0 420 420">
      <defs>
        <radialGradient id="eg" cx="35%" cy="30%" r="78%">
          <stop offset="0%" stop-color="#bae6fd"/>
          <stop offset="22%" stop-color="#38bdf8"/>
          <stop offset="48%" stop-color="#2563eb"/>
          <stop offset="78%" stop-color="#0b2f7a"/>
          <stop offset="100%" stop-color="#03102e"/>
        </radialGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.38"/>
          <stop offset="78%" stop-color="#2563eb" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
        </radialGradient>
        <clipPath id="earthClip"><circle cx="210" cy="210" r="112"/></clipPath>
        <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="18"/>
        </filter>
      </defs>
      <circle cx="210" cy="210" r="185" fill="url(#glow)"/>
      <ellipse cx="210" cy="210" rx="196" ry="62" fill="none" stroke="rgba(125,211,252,.28)" stroke-width="1.2" transform="rotate(-18 210 210)"/>
      <ellipse cx="210" cy="210" rx="166" ry="46" fill="none" stroke="rgba(125,211,252,.16)" stroke-width="1" stroke-dasharray="4 7" transform="rotate(24 210 210)"/>
      <circle cx="210" cy="210" r="112" fill="url(#eg)"/>
      <g clip-path="url(#earthClip)">
        <g class="earth-land">
          <path d="M130 152c18-20 46-26 64-16 14 8 8 24 24 30 18 6 26 18 22 34-4 14-22 14-34 26-14 12-12 34-32 40-20 6-36-12-40-30-4-20-24-32-22-50 1-12 8-24 18-34Z" fill="#34d399" opacity=".82"/>
          <path d="M238 108c26-10 58-4 72 14 12 16 4 36 10 54 6 20 22 30 12 50-10 18-36 20-50 6-12-12-6-30-20-44-16-16-36-22-38-42-1-14 2-30 14-38Z" fill="#22c55e" opacity=".78"/>
          <path d="M282 232c22-4 42 8 48 24 6 18-10 32-28 34-18 2-36-8-38-22-1-14 4-32 18-36Z" fill="#4ade80" opacity=".72"/>
          <path d="M164 268c10-4 20 4 18 14-2 10-14 16-22 10-7-5-4-20 4-24Z" fill="#2dd4bf" opacity=".6"/>
        </g>
        <g class="earth-clouds">
          <ellipse cx="150" cy="150" rx="42" ry="9" fill="#fff" opacity=".13" transform="rotate(-18 150 150)"/>
          <ellipse cx="260" cy="196" rx="46" ry="10" fill="#fff" opacity=".11" transform="rotate(14 260 196)"/>
          <ellipse cx="198" cy="284" rx="38" ry="8" fill="#fff" opacity=".1" transform="rotate(-8 198 284)"/>
        </g>
        <circle cx="210" cy="210" r="112" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1"/>
      </g>
      <circle cx="258" cy="164" r="98" fill="#020617" opacity=".42" filter="url(#soft)"/>
      <circle cx="210" cy="210" r="112" fill="none" stroke="rgba(125,211,252,.5)" stroke-width="1.2"/>
      <g class="orbit-sat">
        <g transform="translate(0,0)">
          <rect x="-10" y="-4" width="20" height="8" rx="2" fill="#e2e8f0"/>
          <rect x="-27" y="-2" width="14" height="4" fill="#38bdf8"/>
          <rect x="13" y="-2" width="14" height="4" fill="#38bdf8"/>
          <circle cx="0" cy="-7" r="2.4" fill="#f8fafc"/>
          <animateMotion dur="14s" repeatCount="indefinite" rotate="auto" path="M14 210 A196 62 -18 1 1 406 210 A196 62 -18 1 1 14 210"/>
        </g>
      </g>
    </svg>
    <div class="earth-tag tag-a"><span class="tag-dot"></span>L-8 · OLI</div>
    <div class="earth-tag tag-b"><span class="tag-dot"></span>${esc(t('orbitTagB'))}</div>
    <div class="earth-tag tag-c"><span class="tag-dot"></span>S-1 · SAR</div>
  </div>`;
}

function renderBars(spectrum, opts = {}) {
  const keys = Object.keys(BAND_LABELS);
  const maxVal = opts.max || 0.5;
  return `<div class="bars ${opts.compact ? 'compact' : ''}">
    ${keys.map((k) => {
      const v = spectrum[k];
      const h = Math.max(4, Math.round((v / maxVal) * 100));
      const peak = opts.peak === k;
      return `<div class="bar-col ${peak ? 'is-peak' : ''}">
        <span class="bar-val">${v.toFixed(v < 0.1 ? 2 : 2)}</span>
        <div class="bar-track"><div class="bar-fill" style="height:${h}%;background:${BAND_COLORS[k]}"></div></div>
        <span class="bar-lab">${BAND_SHORT[k]}</span>
      </div>`;
    }).join('')}
  </div>`;
}

function renderIntro() {
  const meta = GAME_META;
  return `
  <div class="intro">
    <div class="lang-corner">${renderLangSwitch()}</div>
    <div class="intro-copy">
      <span class="eyebrow"><i class="pulse-dot"></i> ${esc(meta.eyebrow)}</span>
      <h1>${esc(meta.title)}</h1>
      <div class="opus">${esc(meta.opus)}</div>
      <p class="lead">${esc(meta.lead)}</p>
      <p class="intro-sub">${esc(meta.introSub)}</p>
      <div class="intro-actions">
        <button class="btn primary big" data-ga-action="begin">${t('begin')} <span class="arrow">→</span></button>
        <span class="intro-note">${esc(t('introNote', { missions: MISSIONS.length, decisions: TOTAL_DECISIONS, minutes: meta.minutes || 10 }))}</span>
      </div>
      <div class="facts">
        ${meta.facts.map((f) => `<div class="fact"><strong>${esc(f.value)}</strong><span>${esc(f.label)}</span></div>`).join('')}
      </div>
    </div>
    <div class="intro-visual">${renderEarth('hero')}</div>
  </div>`;
}

function renderTopbar(mission) {
  const rel = reliability();
  return `
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true"><span></span></div>
      <div>
        <div class="brand-name">${esc(GAME_META.title)}</div>
        <div class="brand-sub">${esc(GAME_META.brandSub || t('brandSub'))}</div>
      </div>
    </div>
    <div class="mission-dots" aria-label="${esc(t('missionProgress'))}">
      ${MISSIONS.map((m, i) => {
        const cls = S.missionsDone[i] ? 'done' : i === S.missionIndex ? 'active' : '';
        return `<span class="mdot ${cls}" title="${esc(m.title)}">${S.missionsDone[i] ? '✓' : i + 1}</span>`;
      }).join('')}
    </div>
    <div class="topbar-right">
      <div class="rel">
        <div class="rel-top"><span>${esc(t('reliability'))}</span><b>${rel}%</b></div>
        <div class="rel-bar"><span style="width:${rel}%"></span></div>
      </div>
      ${renderLangSwitch()}
      <button class="icon-btn" id="sound-toggle" data-ui="sound" title="${SOUND.muted ? esc(t('soundOn')) : esc(t('soundOff'))}" aria-label="${SOUND.muted ? esc(t('soundOn')) : esc(t('soundOff'))}">${SOUND.muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

function renderAlerts() {
  return `
  <div class="panel-head"><span class="eyebrow">${esc(t('alertFeed'))}</span><span class="count">${S.missionsDone.filter(Boolean).length}/${MISSIONS.length}</span></div>
  <div class="alert-list">
    ${MISSIONS.map((m, i) => {
      const done = S.missionsDone[i];
      const active = i === S.missionIndex && !done;
      return `<div class="alert-item ${active ? 'active' : ''} ${done ? 'done' : ''}" style="--accent:${m.accent}">
        <div class="alert-icon">${done ? '<span class="check">✓</span>' : iconSvg(m.icon)}</div>
        <div class="alert-copy">
          <div class="alert-tag">${done ? esc(t('completed')) : m.code} · ${esc(m.tag)}</div>
          <div class="alert-title">${esc(m.title)}</div>
          <div class="alert-coords">${esc(m.coords)}</div>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

function renderLog(mission) {
  const rel = reliability();
  return `
  <div class="panel-head"><span class="eyebrow">${esc(t('logbook'))}</span><span class="count">${esc(GAME_META.logLabel || t('guardLabel'))}</span></div>
  <div class="log-block">
    <div class="log-label">${esc(t('currentObjective'))}</div>
    <p class="log-text">${esc(mission.objective)}</p>
  </div>
  <div class="log-stats">
    <div class="stat"><span>${esc(t('statDecisions'))}</span><b>${S.stats.resolved}<small>/${TOTAL_DECISIONS}</small></b></div>
    <div class="stat"><span>${esc(t('statFirstTry'))}</span><b>${S.stats.firstTry}</b></div>
    <div class="stat"><span>${esc(t('statErrors'))}</span><b>${S.stats.errors}</b></div>
    <div class="stat"><span>${esc(t('reliability'))}</span><b>${rel}%</b></div>
  </div>
  <div class="log-block">
    <div class="log-label">${esc(t('watchSkills'))}</div>
    <ul class="rules-list">
      ${Object.entries(RULES).map(([id, name]) => {
        let cls = 'todo';
        const activeRules = MISSION_RULES[mission.id] || [];
        if (S.missionsDone.some((done, i) => done && (MISSION_RULES[MISSIONS[i].id] || []).includes(id))) cls = 'done';
        else if (activeRules.includes(id)) cls = 'active';
        return `<li class="rule-item ${cls}"><span class="rule-dot"></span><span class="rule-id">${id}</span><span>${esc(name)}</span></li>`;
      }).join('')}
    </ul>
  </div>
  <div class="log-block log-source">
    <div class="log-label">${esc(t('source'))}</div>
    <p class="log-text small">${esc(GAME_META.sourceShort || t('defaultSource'))}</p>
  </div>`;
}

function renderBriefing(mission) {
  return `
  <section class="mission-card" style="--accent:${mission.accent}">
    <div class="mission-top">
      <div class="mission-icon">${iconSvg(mission.icon)}</div>
      <div>
        <div class="eyebrow">${mission.code} · ${esc(mission.tag)}</div>
        <h2>${esc(mission.title)}</h2>
        <div class="coords">${esc(mission.coords)}</div>
      </div>
    </div>
    <div class="briefing-text">
      <div class="label">${esc(t('briefing'))}</div>
      <p>${esc(mission.briefing)}</p>
    </div>
    <div class="objective-box">
      <span class="label">${esc(t('yourMission'))}</span>
      <p>${esc(mission.objective)}</p>
    </div>
    <div class="mission-actions">
      <button class="btn primary" data-ga-action="start-mission">${esc(t('start'))} <span class="arrow">→</span></button>
    </div>
  </section>`;
}

function renderChoice(beat, interactive, feedback) {
  const excluded = S.work.exclude[beat.id] || [];
  return `<div class="options">
    ${beat.options.map((opt, i) => {
      const isExcluded = excluded.includes(opt.id);
      const isChosen = feedback && feedback.chosen === opt.id;
      let cls = 'option';
      if (isChosen) cls += feedback.correct ? ' is-correct' : ' is-wrong';
      if (isExcluded && !isChosen) cls += ' is-excluded';
      if (!interactive) cls += ' is-static';
      const attr = interactive && !isExcluded ? `data-ga-action="choose-${opt.id}"` : 'disabled';
      return `<button class="${cls}" ${attr}>
        <span class="opt-key">${String.fromCharCode(65 + i)}</span>
        <span class="opt-body">
          <span class="opt-label">${esc(opt.label)}</span>
          <span class="opt-meta">${opt.meta.map((m) => `<span>${esc(m)}</span>`).join('')}</span>
        </span>
        <span class="opt-mark ${isChosen ? (feedback.correct ? 'good' : 'bad') : ''}">${isChosen ? (feedback.correct ? '✓' : '✕') : ''}</span>
      </button>`;
    }).join('')}
  </div>`;
}

function renderClassify(beat, interactive, feedback) {
  const idx = S.work.itemIndex;
  const item = beat.items[idx];
  return `<div class="classify">
    <div class="pixel-card">
      <div class="pixel-title"><span>${esc(item.name)}</span><span class="pixel-count">Pixel ${idx + 1}/${beat.items.length}</span></div>
      ${renderBars(item.spectrum)}
    </div>
    <div class="class-choices">
      <div class="mini-label">${esc(t('pixelClass'))}</div>
      ${beat.classes.map((cls) => {
        const isChosen = feedback && feedback.chosen === cls;
        let clsName = 'class-btn';
        if (isChosen) clsName += feedback.correct ? ' is-correct' : ' is-wrong';
        if (!interactive) clsName += ' is-static';
        const attr = interactive ? `data-ga-action="class-${cls}"` : 'disabled';
        return `<button class="${clsName}" ${attr}>
          <span class="class-dot" style="background:${CLASS_META[cls].color || '#94a3b8'}"></span>
          <span>${esc(CLASS_META[cls].name)}</span>
        </button>`;
      }).join('')}
    </div>
  </div>`;
}

function renderFormula(beat, interactive, feedback) {
  const vals = beat.values;
  const sel = S.work.bands;
  const canCompute = sel.length === 2 && interactive;
  const resultVal = feedback && feedback.correct && feedback.value != null ? feedback.value : null;
  const fname = beat.formulaName || 'NDVI';
  const num = beat.formulaNum || t('defaultNum');
  const den = beat.formulaDen || t('defaultDen');
  const note = (feedback && feedback.note) || beat.resultNote || '';
  const placeholder = beat.placeholder || t('defaultFormulaPlaceholder');
  return `<div class="ndvi-grid">
    <div class="pixel-card">
      <div class="pixel-title"><span>${esc(beat.pixelTitle || t('defaultPixel'))}</span><span class="pixel-count">${esc(t('reflectance'))}</span></div>
      <div class="band-table">
        ${Object.keys(BAND_LABELS).map((k) => `<div class="band-row ${sel.includes(k) ? 'is-selected' : ''}">
          <span class="band-dot" style="background:${BAND_COLORS[k]}"></span>
          <span class="band-name">${BAND_LABELS[k]}</span>
          <span class="band-bar"><i style="width:${Math.min(100, vals[k] / 0.5 * 100)}%;background:${BAND_COLORS[k]}"></i></span>
          <b>${vals[k].toFixed(2)}</b>
        </div>`).join('')}
      </div>
    </div>
    <div class="ndvi-builder">
      <div class="formula-box">
        <span class="formula-label">${esc(t('formula'))}</span>
        <div class="formula">${esc(fname)} = <span class="frac"><span class="num">${esc(num)}</span><span class="den">${esc(den)}</span></span></div>
      </div>
      <div class="mini-label">${esc(t('selectedBands'))} <span class="mini-hint">${esc(t('twoBands'))}</span></div>
      <div class="band-picks">
        ${Object.keys(BAND_LABELS).map((k) => {
          const active = sel.includes(k);
          const attr = interactive ? `data-ga-action="band-${k}"` : 'disabled';
          return `<button class="band-pick ${active ? 'active' : ''}" ${attr} style="--c:${BAND_COLORS[k]}">
            <span class="branch-dot"></span>${esc(BAND_LABELS[k])}
          </button>`;
        }).join('')}
      </div>
      <div class="ndvi-result ${resultVal != null ? 'show' : ''}">
        ${resultVal != null ? `<span>${esc(fname)} =</span><b>${resultVal.toFixed(2)}</b><em>${esc(note)}</em>` : `<span class="placeholder">${esc(placeholder)}</span>`}
      </div>
      <button class="btn secondary" ${canCompute ? 'data-ga-action="compute-ndvi"' : 'disabled'}>${esc(t('compute', { name: fname }))}</button>
    </div>
  </div>`;
}

function gridColor(palette, value) {
  const v = Math.max(0, Math.min(1, value));
  const lerpStops = (stops) => {
    for (let i = 0; i < stops.length - 1; i++) {
      const [a, ca] = stops[i];
      const [b, cb] = stops[i + 1];
      if (v <= b) {
        const t = (v - a) / (b - a || 1);
        const c = ca.map((x, k) => Math.round(x + (cb[k] - x) * t));
        return `rgb(${c[0]},${c[1]},${c[2]})`;
      }
    }
    const c = stops[stops.length - 1][1];
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  };
  if (palette === 'heat') return lerpStops([[0, [12, 34, 74]], [0.32, [37, 99, 235]], [0.58, [250, 204, 21]], [0.82, [249, 115, 22]], [1, [239, 68, 68]]]);
  if (palette === 'green') return lerpStops([[0, [6, 42, 40]], [0.45, [16, 185, 129]], [0.8, [163, 230, 53]], [1, [254, 240, 138]]]);
  if (palette === 'blue') return lerpStops([[0, [8, 24, 48]], [0.45, [37, 99, 235]], [0.8, [56, 189, 248]], [1, [224, 242, 254]]]);
  const light = Math.round(6 + v * 88);
  return `hsl(205 16% ${light}%)`;
}

function renderGrid(beat, interactive, feedback) {
  const step = beat.steps[S.work.radarStep];
  const palette = beat.palette || 'gray';
  const legend = beat.legend || { low: t('legendLow'), high: t('legendHigh') };
  return `<div class="radar-wrap">
    <div class="radar-head">
      <span class="radar-prompt">${esc(step.prompt)}</span>
      <span class="radar-legend"><i>${esc(legend.low)}</i><span class="legend-bar ${palette}"></span><i>${esc(legend.high)}</i></span>
    </div>
    <div class="radar-grid ${palette}" style="--cols:${beat.cols}">
      ${beat.cells.map((cell, i) => {
        const marked = feedback && feedback.cell === i;
        const attr = interactive ? `data-ga-action="radar-${i}"` : 'disabled';
        return `<button class="radar-cell ${marked ? (feedback.correct ? 'is-correct' : 'is-wrong') : ''}" ${attr}
          aria-label="${esc(t('gridPixelAria', { r: cell.r + 1, c: cell.c + 1 }))}"
          style="background:${gridColor(palette, cell.value)};--ri:${cell.r};--ci:${cell.c}"></button>`;
      }).join('')}
    </div>
    <p class="radar-hint">${esc(step.hint)}</p>
  </div>`;
}

function renderLineChart(line) {
  const W = 580, H = 210, padL = 44, padR = 16, padT = 16, padB = 34;
  const all = line.series.flatMap((s) => s.data);
  const yMin = line.yMin != null ? line.yMin : Math.min(...all) * 0.9;
  const yMax = line.yMax != null ? line.yMax : Math.max(...all) * 1.08;
  const xs = (i, n) => padL + (n <= 1 ? 0 : i / (n - 1)) * (W - padL - padR);
  const ys = (v) => padT + (1 - (v - yMin) / (yMax - yMin || 1)) * (H - padT - padB);
  const ticks = 4;
  const gridLines = Array.from({ length: ticks + 1 }, (_, t) => {
    const v = yMin + (t / ticks) * (yMax - yMin);
    const y = ys(v);
    return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(125,211,252,.12)" stroke-width="1"/>
      <text x="${padL - 8}" y="${y + 4}" text-anchor="end" class="lc-tick">${line.yFormat ? line.yFormat(v) : v.toFixed(1)}</text>`;
  }).join('');
  const n = line.x.length;
  const xLabels = line.x.map((lab, i) => `<text x="${xs(i, n)}" y="${H - 10}" text-anchor="middle" class="lc-tick">${esc(lab)}</text>`).join('');
  const series = line.series.map((s) => {
    const m = s.data.length;
    const pts = s.data.map((v, i) => `${xs(i, m).toFixed(1)},${ys(v).toFixed(1)}`).join(' ');
    return `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.6}" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''}/>
      ${s.data.map((v, i) => `<circle cx="${xs(i, m).toFixed(1)}" cy="${ys(v).toFixed(1)}" r="2.6" fill="${s.color}"/>`).join('')}`;
  }).join('');
  return `<div class="chart-card line-card">
    <div class="pixel-title"><span>${esc(line.title)}</span><span class="pixel-count">${esc(line.caption || t('timeSeries'))}</span></div>
    <svg class="line-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(line.title)}">
      ${gridLines}${xLabels}${series}
    </svg>
    <div class="line-legend">
      ${line.series.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}
    </div>
  </div>`;
}

function renderFeedback(feedback, beat, mission) {
  const isLastBeat = S.beatIndex + 1 >= mission.beats.length;
  const label = feedback.retry ? t('retry') : isLastBeat ? t('viewDebrief') : t('continue');
  const title = feedback.correct ? (feedback.title || t('fbValid')) : t('fbNotQuite');
  return `<div class="feedback ${feedback.correct ? 'good' : 'bad'}">
    <div class="feedback-mark">${feedback.correct ? '✓' : '!'}</div>
    <div class="feedback-body">
      <div class="feedback-title">${esc(title)}</div>
      <p class="feedback-text">${esc(feedback.text)}</p>
    </div>
    <button class="btn ${feedback.correct ? 'primary' : 'ghost'}" data-ga-action="feedback-continue">${label} <span class="arrow">→</span></button>
  </div>`;
}

function renderBeat(mission, beat) {
  const interactive = S.phase === 'beat';
  const feedback = S.feedback;
  let widget = '';
  if (beat.type === 'choice') widget = renderChoice(beat, interactive, feedback);
  else if (beat.type === 'classify') widget = renderClassify(beat, interactive, feedback);
  else if (beat.type === 'ndvi' || beat.type === 'formula') widget = renderFormula(beat, interactive, feedback);
  else if (beat.type === 'radar' || beat.type === 'grid') widget = renderGrid(beat, interactive, feedback);

  return `<section class="beat-card" style="--accent:${mission.accent}">
    <div class="beat-head">
      <div>
        <div class="eyebrow">${mission.code} · ${esc(mission.tag)}</div>
        <h3>${esc(mission.title)}</h3>
      </div>
      <div class="step-pill">${esc(t('step', { x: S.beatIndex + 1, y: mission.beats.length }))}</div>
    </div>
    <div class="beat-progress"><span style="width:${((S.beatIndex) / mission.beats.length) * 100}%"></span></div>
    <p class="prompt">${esc(beat.prompt)}</p>
    ${beat.chart ? `<div class="chart-card">
      <div class="pixel-title"><span>${esc(beat.chart.title)}</span><span class="pixel-count">${esc(beat.chart.caption || t('reflectance'))}</span></div>
      ${renderBars(beat.chart.bands, { peak: beat.chart.peak, max: beat.chart.max })}
    </div>` : ''}
    ${beat.line ? renderLineChart(beat.line) : ''}
    ${S.lastResult ? `<div class="toast good"><span class="toast-mark">✓</span><span>${esc(S.lastResult.text)}</span></div>` : ''}
    <div class="widget ${interactive ? '' : 'is-locked'}">${widget}</div>
    ${feedback ? renderFeedback(feedback, beat, mission) : ''}
  </section>`;
}

function renderDebrief(mission) {
  const isLast = S.missionIndex + 1 >= MISSIONS.length;
  return `<section class="debrief-card" style="--accent:${mission.accent}">
    <div class="debrief-badge">✓</div>
    <div class="eyebrow">${mission.code} · ${esc(t('missionComplete'))}</div>
    <h2>${esc(mission.title)}</h2>
    <div class="debrief-grid">
      ${mission.debrief.map((point, i) => `<div class="takeaway"><span class="takeaway-num">${i + 1}</span><p>${esc(point)}</p></div>`).join('')}
    </div>
    <div class="sources-mini">
      <span class="label">${esc(t('arsetSources'))}</span>
      <ul>${mission.sources.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
    </div>
    <div class="mission-actions">
      <button class="btn primary" data-ga-action="next-mission">${isLast ? esc(t('finalReport')) : esc(t('nextMission'))} <span class="arrow">→</span></button>
    </div>
  </section>`;
}

function renderStage(mission) {
  if (S.phase === 'briefing') return renderBriefing(mission);
  if (S.phase === 'beat' || S.phase === 'feedback') return renderBeat(mission, currentBeat());
  if (S.phase === 'debrief') return renderDebrief(mission);
  return '';
}

function renderConsole() {
  const mission = currentMission();
  return `<div class="shell" style="--accent:${mission.accent}">
    ${renderTopbar(mission)}
    <div class="console-grid">
      <aside class="panel alerts-panel">${renderAlerts()}</aside>
      <main class="stage" data-ga-world data-ga-art-stage>${renderStage(mission)}</main>
      <aside class="panel log-panel">${renderLog(mission)}</aside>
    </div>
    <footer class="footer-note">${esc(GAME_META.title)} · ${esc(GAME_META.opus)} · ${esc(t('footerNote'))}</footer>
  </div>`;
}

function renderEnd() {
  const rel = reliability();
  const rank = rankFor(rel);
  return `<div class="end-wrap">
    <div class="report-card">
      <div class="lang-corner">${renderLangSwitch()}</div>
      <div class="report-top">
        <div>
          <div class="eyebrow">${esc(t('rankReport', { opus: GAME_META.opus }))}</div>
          <h1>${esc(GAME_META.endTitle || t('defaultEndTitle'))}</h1>
          <p class="lead small">${esc(t('endLead', { missions: MISSIONS.length }))}</p>
        </div>
        <div class="rank-badge">
          <span class="rank-label">${esc(t('rankLabel'))}</span>
          <strong>${rank.letter}</strong>
          <span class="rank-title">${esc(rank.title)}</span>
        </div>
      </div>
      <p class="rank-note">${esc(rank.note)}</p>
      <div class="report-stats">
        <div class="rstat"><span>${esc(t('reliability'))}</span><b>${rel}%</b></div>
        <div class="rstat"><span>${esc(t('statDecisions'))}</span><b>${S.stats.resolved}/${TOTAL_DECISIONS}</b></div>
        <div class="rstat"><span>${esc(t('statFirstTry'))}</span><b>${S.stats.firstTry}</b></div>
        <div class="rstat"><span>${esc(t('statErrors'))}</span><b>${S.stats.errors}</b></div>
      </div>
      <div class="recap-grid">
        ${MISSIONS.map((m, i) => `<div class="recap-card" style="--accent:${m.accent}">
          <div class="recap-head">
            <span class="recap-icon">${iconSvg(m.icon)}</span>
            <div><div class="eyebrow">${m.code} · ${esc(m.tag)}</div><h3>${esc(m.title)}</h3></div>
            <span class="recap-check">✓</span>
          </div>
          <ul>${m.debrief.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
        </div>`).join('')}
      </div>
      <div class="report-sources">
        <span class="label">${esc(t('reportBasedOn'))}</span>
        <p>${GAME_META.sourcesHtml || t('reportFallback')}</p>
      </div>
      <div class="report-actions">
        <button class="btn primary" data-ui="restart">${esc(t('replay'))} <span class="arrow">↻</span></button>
      </div>
    </div>
  </div>`;
}

function render() {
  document.body.dataset.theme = GAME_META.theme || 'sky';
  document.title = `${GAME_META.title} — ${GAME_META.opus}`;
  if (S.phase === 'intro') app.innerHTML = renderIntro();
  else if (S.phase === 'end') app.innerHTML = renderEnd();
  else app.innerHTML = renderConsole();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/* ---------------- events ---------------- */

app.addEventListener('click', (e) => {
  const act = e.target.closest('[data-ga-action]');
  if (act) {
    step(act.getAttribute('data-ga-action'));
    return;
  }
  const ui = e.target.closest('[data-ui]');
  if (ui) {
    const what = ui.getAttribute('data-ui');
    if (what === 'restart') {
      S = freshState(S.seed);
      render();
    } else if (what === 'sound') {
      SOUND.muted = !SOUND.muted;
      render();
    } else if (what === 'lang-fr' || what === 'lang-en') {
      setLang(what === 'lang-en' ? 'en' : 'fr');
    }
  }
});

/* ---------------- starfield ---------------- */

(function stars() {
  const canvas = document.getElementById('stars');
  const ctx = canvas.getContext('2d');
  let w, h, pts;
  const resize = () => {
    w = canvas.width = window.innerWidth * Math.min(2, window.devicePixelRatio || 1);
    h = canvas.height = window.innerHeight * Math.min(2, window.devicePixelRatio || 1);
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    const n = Math.min(220, Math.floor((window.innerWidth * window.innerHeight) / 9000));
    pts = Array.from({ length: n }, (_, i) => ({
      x: ((i * 9301 + 49297) % 233280) / 233280 * w,
      y: ((i * 49297 + 9301) % 233280) / 233280 * h,
      r: (((i * 7) % 13) / 13 + 0.3) * Math.min(2, window.devicePixelRatio || 1),
      a: ((i * 37) % 100) / 100,
      s: 0.0004 + ((i * 13) % 7) * 0.00025,
      p: (i * 17) % 628,
    }));
  };
  resize();
  window.addEventListener('resize', resize);
  let t = 0;
  function draw() {
    t += 1;
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      const alpha = 0.35 + 0.55 * Math.abs(Math.sin(t * p.s + p.p));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(186,230,253,${alpha * p.a})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    for (const p of pts) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(186,230,253,${p.a * 0.6})`;
      ctx.fill();
    }
  } else draw();
})();

/* ---------------- public API ---------------- */

window.__GA_READY__ = false;
window.__GA__ = {
  version: 1,
  reset,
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
