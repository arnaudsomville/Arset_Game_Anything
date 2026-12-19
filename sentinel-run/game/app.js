/* SENTINEL RUN — moteur temps réel + interface. */

const app = document.getElementById('app');
let GAME_META, SATELLITES, SCENARIOS;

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
let TARGET = 8;
const UI_FR = {"selectSat": "Sélectionner {name}", "taskLabel": "Tasker {name} sur {title}", "wait": "Laisser passer le temps", "expired": "⏱ Alerte expirée : « {title} ». {fact}", "goodFeed": "✓ {sat} → {title} : +{points} pts. {fact}", "badFeed": "✕ {sat} n'est pas adapté à « {title} ». {fact}", "ready": "PRÊT", "charging": "RECHARGE {s} s", "soundOn": "Activer le son", "soundOff": "Couper le son", "langAria": "Choisir la langue", "introBegin": "Prendre le service", "introNote": "{target} observations réussies · ~3 min · temps réel", "how1t": "Lisez l'alerte", "how1p": "Chaque alerte décrit un besoin d'observation : thermique, radar, 10 m, hauteur d'eau…", "how2t": "Choisissez le satellite", "how2p": "Sélectionnez un capteur disponible dans la flotte. Chacun a ses forces et sa recharge.", "how3t": "Tenez la garde", "how3p": "Une erreur ou une alerte expirée coûte de la fiabilité. Objectif : {target} succès.", "brandSub": "Centre de veille Terre", "observations": "Observations", "score": "Score", "streak": "Série", "reliability": "Fiabilité", "needs": "Cherche", "acquisitionWindow": "Fenêtre d'acquisition", "chooseSat": "Choisissez un satellite", "taskSat": "Tasker {sat}", "quietSector": "Secteur calme", "quietSlot": "Créneau 0{n} · balayage orbital en cours", "sectorsAlert": "Secteurs en alerte", "acquisitionQueue": "File d'acquisition", "targetWith": "Ciblez une alerte avec {name}", "selectFleet": "Sélectionnez un satellite dans la flotte", "radioLog": "Journal radio", "radioIdle": "Aucune transmission pour l'instant. Les alertes arrivent toutes les 2 secondes environ.", "fleet": "Flotte", "fleetList": ["<b>MODIS</b> · quotidien, thermique, AOD", "<b>Sentinel-1</b> · radar, nuages, InSAR", "<b>Landsat 8</b> · 30 m, côtière, LST", "<b>Sentinel-2</b> · 10 m, végétation", "<b>GPM</b> · pluie 30 min · <b>SMAP</b> · humidité", "<b>GEDI</b> · lidar 3D · <b>EMIT</b> · méthane", "<b>Altimétrie</b> · hauteur d'eau"], "radioTip": "Astuce : une recharge longue ne pardonne pas l'erreur. Lisez les besoins <em>Cherche</em>.", "satFleet": "Flotte de satellites", "dockHint": "Sélectionnez un capteur · il reste armé jusqu'à sa tâche", "footer": "SENTINEL RUN · données pédagogiques NASA ARSET (Arset_program) · seed {seed}", "wonEyebrow": "Garde terminée · Objectif atteint", "lostEyebrow": "Fiabilité à zéro · Garde interrompue", "wonTitle": "Terre sous bonne garde", "lostTitle": "La salle de contrôle sature", "wonLead": "{target} observations réussies. Voici votre relevé de service.", "lostLead": "Vous avez tenu {successes} observation(s) sur {target}. Rejouez pour consolider les réflexes capteur.", "rankLabel": "Rang", "rankS": "Pilote orbital", "rankA": "Analyste aguerri", "rankB": "Opérateur de garde", "rankC": "Garde interrompue", "statErrors": "Erreurs de capteur", "statMissed": "Alertes expirées", "statBest": "Meilleure série", "watchLog": "Relevé de garde", "noObs": "Aucune observation enregistrée.", "replay": "Reprendre le service", "indexTitle": "SENTINEL RUN — Tasking satellite en temps réel"};
const UI_EN = {"selectSat": "Select {name}", "taskLabel": "Task {name} on {title}", "wait": "Let time pass", "expired": "⏱ Alert expired: “{title}”. {fact}", "goodFeed": "✓ {sat} → {title}: +{points} pts. {fact}", "badFeed": "✕ {sat} is not suited to “{title}”. {fact}", "ready": "READY", "charging": "RELOAD {s} s", "soundOn": "Turn sound on", "soundOff": "Mute sound", "langAria": "Choose language", "introBegin": "Take the watch", "introNote": "{target} successful observations · ~3 min · real time", "how1t": "Read the alert", "how1p": "Each alert describes an observation need: thermal, radar, 10 m, water height…", "how2t": "Choose the satellite", "how2p": "Select a sensor available in the fleet. Each has its strengths and recharge time.", "how3t": "Hold the watch", "how3p": "A mistake or an expired alert costs reliability. Goal: {target} successes.", "brandSub": "Earth Watch Center", "observations": "Observations", "score": "Score", "streak": "Streak", "reliability": "Reliability", "needs": "Needs", "acquisitionWindow": "Acquisition window", "chooseSat": "Choose a satellite", "taskSat": "Task {sat}", "quietSector": "Quiet sector", "quietSlot": "Slot 0{n} · orbital scan in progress", "sectorsAlert": "Sectors on alert", "acquisitionQueue": "Acquisition queue", "targetWith": "Target an alert with {name}", "selectFleet": "Select a satellite from the fleet", "radioLog": "Radio log", "radioIdle": "No transmission yet. Alerts arrive about every 2 seconds.", "fleet": "Fleet", "fleetList": ["<b>MODIS</b> · daily, thermal, AOD", "<b>Sentinel-1</b> · radar, clouds, InSAR", "<b>Landsat 8</b> · 30 m, coastal, LST", "<b>Sentinel-2</b> · 10 m, vegetation", "<b>GPM</b> · 30-min rain · <b>SMAP</b> · moisture", "<b>GEDI</b> · 3D lidar · <b>EMIT</b> · methane", "<b>Altimetry</b> · water height"], "radioTip": "Tip: a long recharge does not forgive mistakes. Read the <em>Needs</em> line.", "satFleet": "Satellite fleet", "dockHint": "Select a sensor · it stays armed until tasked", "footer": "SENTINEL RUN · NASA ARSET educational content (Arset_program) · seed {seed}", "wonEyebrow": "Watch complete · Goal reached", "lostEyebrow": "Reliability at zero · Watch interrupted", "wonTitle": "Earth under good watch", "lostTitle": "The control room overloads", "wonLead": "{target} successful observations. Here is your service record.", "lostLead": "You held {successes} of {target} observations. Play again to sharpen your sensor reflexes.", "rankLabel": "Rank", "rankS": "Orbital pilot", "rankA": "Seasoned analyst", "rankB": "Duty operator", "rankC": "Watch interrupted", "statErrors": "Sensor errors", "statMissed": "Expired alerts", "statBest": "Best streak", "watchLog": "Watch log", "noObs": "No observations recorded.", "replay": "Take another watch", "indexTitle": "SENTINEL RUN — Real-time satellite tasking"};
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
  SATELLITES = pick(SATELLITES_FR, useEn ? DATA_EN.SATELLITES : null);
  SCENARIOS = pick(SCENARIOS_FR, useEn ? DATA_EN.SCENARIOS : null);
  TARGET = GAME_META.target || 7;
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
const ALERT_MS = 24000;
const SPAWN_MS = 2100;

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
        click: [[540, 0, 0.05, 'square', 0.035]],
        good: [[620, 0, 0.08, 'triangle', 0.07], [880, 0.07, 0.14, 'triangle', 0.06]],
        bad: [[210, 0, 0.12, 'sawtooth', 0.05], [140, 0.12, 0.18, 'sawtooth', 0.045]],
        tick: [[880, 0, 0.03, 'square', 0.02]],
        win: [[523, 0, 0.12, 'triangle', 0.07], [659, 0.12, 0.12, 'triangle', 0.07], [784, 0.24, 0.24, 'triangle', 0.08]],
        lose: [[300, 0, 0.16, 'sawtooth', 0.05], [220, 0.16, 0.2, 'sawtooth', 0.05], [130, 0.36, 0.35, 'sawtooth', 0.05]],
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
        osc.stop(now + delay + dur + 0.04);
      }
    } catch (e) { /* audio facultatif */ }
  },
};

function iconSvg(name) {
  const icons = {
    fire: '<path d="M12 2c1.5 3.2.4 5-1 6.6C9.4 10.4 8 11.9 8 14a4 4 0 0 0 8 0c0-1.5-.7-2.8-1.4-4 1.9.6 3.4 2.2 3.4 4.7A6 6 0 0 1 6 15.2C6 11 10.5 8.8 12 2Z"/>',
    wave: '<path d="M2 15c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3v3c-2.5 0-2.5-3-5-3s-2.5 3-5 3-2.5-3-5-3-2.5 3-5 3v-3Zm0-6c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3v1.5c-2.5 0-2.5-3-5-3s-2.5 3-5 3-2.5-3-5-3-2.5 3-5 3V9Z"/>',
    grid: '<path d="M3 3h8v8H3V3Zm10 0h8v8h-8V3ZM3 13h8v8H3v-8Zm10 0h8v8h-8v-8Z"/>',
    leaf: '<path d="M20 4C10 4 4 8.5 4 15c0 2 .7 3.6 1.7 4.8C7 16 10.4 13.3 15 12c-4 2-7 5-8.5 9 1.2.8 2.8 1.3 4.6 1.3C18 22.3 21 15 20 4Z"/>',
    rain: '<path d="M7 15h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6 5.5 4.75 4.75 0 0 0 7 15Zm2 2.5-1 4h2l1-4H9Zm4 0-1 4h2l1-4h-2Zm4 0-1 4h2l1-4h-2Z"/>',
    drop: '<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Zm0 17a4 4 0 0 1-4-4c0-2 2-5 4-7.5 2 2.5 4 5.5 4 7.5a4 4 0 0 1-4 4Z"/>',
    tree: '<path d="M12 2 5 11h4l-3 5h5v6h2v-6h5l-3-5h4L12 2Z"/>',
    cloud: '<path d="M7 19h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6 9.5 4.75 4.75 0 0 0 7 19Z"/>',
    level: '<path d="M3 17h18v2H3v-2Zm2-4h2v3H5v-3Zm4-3h2v6H9v-6Zm4-2h2v8h-2V8Zm4 3h2v5h-2v-5Z"/><path d="M12 2 8 6h8l-4-4Z"/>',
    thermo: '<path d="M12 2a4 4 0 0 0-4 4v8.2a6 6 0 1 0 8 0V6a4 4 0 0 0-4-4Zm0 18a3 3 0 0 1-2-5.2V6a2 2 0 0 1 4 0v8.8A3 3 0 0 1 12 20Z"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h9a2.5 2.5 0 1 1-2.5 2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    sat: '<path d="m4 20 5-5m2-9 7 7-3 3-7-7 3-3Zm2-2 2-2 7 7-2 2M3 21l2-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><g fill="currentColor">${icons[name] || icons.grid}</g></svg>`;
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scenarioById(id) { return SCENARIOS.find((s) => s.id === id); }
function satById(id) { return SATELLITES.find((s) => s.id === id); }

function makeDeck(seed) {
  const rnd = mulberry32((seed || 1) * 2654435761);
  const arr = SCENARIOS.map((s) => s.id);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function freshState(seed) {
  const s = seed ?? 1;
  const deck = makeDeck(s);
  const cooldowns = {};
  SATELLITES.forEach((sat) => { cooldowns[sat.id] = 0; });
  return {
    seed: s,
    phase: 'intro',
    score: 0,
    streak: 0,
    bestStreak: 0,
    reliability: 100,
    successes: 0,
    target: TARGET,
    selectedSat: null,
    deck,
    deckPos: 0,
    alerts: [],
    nextUid: 1,
    spawnIn: 500,
    cooldowns,
    feedback: null,
    log: [],
    stats: { errors: 0, missed: 0, resolved: 0 },
  };
}

localizeData();
let S = freshState(1);
let rafTimer = null;
let lastTick = 0;

function status() { return S.phase === 'won' ? 'won' : S.phase === 'lost' ? 'lost' : 'playing'; }
function phaseId() { return S.phase; }
function clone(v) { return JSON.parse(JSON.stringify(v)); }
function state() { return clone(S); }
function snapshot() { return clone(S); }

function availableSat(id) { return S.phase === 'playing' && S.cooldowns[id] <= 0; }

function legalActions() {
  if (S.phase !== 'playing') return [];
  const acts = [];
  for (const sat of SATELLITES) {
    if (S.cooldowns[sat.id] <= 0) {
      acts.push({ id: `select-${sat.id}`, label: t('selectSat', { name: sat.name }), type: 'select' });
    }
  }
  if (S.selectedSat && availableSat(S.selectedSat)) {
    for (const alert of S.alerts) {
      acts.push({ id: `task-${alert.uid}`, label: t('taskLabel', { name: satById(S.selectedSat).name, title: scenarioById(alert.sid).title }), type: 'task' });
    }
  }
  acts.push({ id: 'wait', label: t('wait'), type: 'wait', idle: true, input: { kind: 'time', everyMs: 1000 } });
  return acts;
}

function actionTags(action) {
  const id = typeof action === 'string' ? action : action && action.id;
  if (id && id.startsWith('task-') && S.selectedSat) {
    const alert = S.alerts.find((a) => `task-${a.uid}` === id);
    const sc = alert && scenarioById(alert.sid);
    if (sc) return [`K1:${sc.accept.includes(S.selectedSat) ? 'follow' : 'violate'}`];
  }
  return [];
}

function progress() {
  if (S.phase === 'won') return 1;
  if (S.phase === 'lost') return Math.min(0.99, S.successes / S.target);
  return Math.min(1, S.successes / S.target);
}

function spawnAlert() {
  if (S.alerts.length >= 3) return false;
  const sid = S.deck[S.deckPos % S.deck.length];
  S.deckPos += 1;
  S.alerts.push({ uid: S.nextUid++, sid, timeLeft: ALERT_MS, total: ALERT_MS });
  return true;
}

function fail(reason) {
  S.reliability = Math.max(0, S.reliability - 20);
  S.streak = 0;
  S.feedback = { kind: 'bad', text: `${reason}` };
  SOUND.beep('bad');
  if (S.reliability <= 0) {
    S.phase = 'lost';
    SOUND.beep('lose');
    stopLoop();
  }
}

function tick(dt) {
  if (S.phase !== 'playing') return false;
  let structural = false;
  for (const sat of SATELLITES) {
    if (S.cooldowns[sat.id] > 0) {
      S.cooldowns[sat.id] = Math.max(0, S.cooldowns[sat.id] - dt);
    }
  }
  for (const alert of S.alerts) alert.timeLeft -= dt;
  const expired = S.alerts.filter((a) => a.timeLeft <= 0);
  if (expired.length) {
    S.alerts = S.alerts.filter((a) => a.timeLeft > 0);
    for (const exp of expired) {
      const sc = scenarioById(exp.sid);
      S.stats.missed += 1;
      S.log.push({ ok: false, title: sc.title, fact: sc.fact });
      fail(t('expired', { title: sc.title, fact: sc.fact }));
    }
    structural = true;
  }
  S.spawnIn -= dt;
  if (S.spawnIn <= 0) {
    if (S.alerts.length < 3 && S.phase === 'playing') {
      spawnAlert();
      structural = true;
      S.spawnIn = SPAWN_MS;
    } else {
      S.spawnIn = 500;
    }
  }
  return structural;
}

function step(action) {
  const id = typeof action === 'string' ? action : action && action.id;
  if (S.phase === 'intro' && id === 'begin') {
    S.phase = 'playing';
    S.spawnIn = 250;
    SOUND.beep('click');
    startLoop();
    render();
    return state();
  }
  if (S.phase === 'end' || S.phase === 'won' || S.phase === 'lost') return state();
  if (!legalActions().some((a) => a.id === id)) return state();

  if (id === 'restart') {
    S = freshState(S.seed);
    startLoop();
    render();
    return state();
  }
  if (id === 'wait') {
    const structural = tick(1000);
    if (structural) render(); else updateLiveUi();
    return state();
  }
  if (id.startsWith('select-')) {
    const satId = id.slice(7);
    S.selectedSat = S.selectedSat === satId ? null : satId;
    SOUND.beep('click');
    render();
    return state();
  }
  if (id.startsWith('task-')) {
    const uid = Number(id.slice(5));
    const alert = S.alerts.find((a) => a.uid === uid);
    if (!alert || !S.selectedSat) return state();
    const sat = satById(S.selectedSat);
    const sc = scenarioById(alert.sid);
    if (sc.accept.includes(sat.id)) {
      const points = 100 + Math.round(alert.timeLeft / 1000) * 12 + Math.min(6, S.streak) * 20;
      S.score += points;
      S.streak += 1;
      S.bestStreak = Math.max(S.bestStreak, S.streak);
      S.successes += 1;
      S.stats.resolved += 1;
      S.alerts = S.alerts.filter((a) => a.uid !== uid);
      S.cooldowns[sat.id] = sat.cooldown;
      S.selectedSat = null;
      S.log.push({ ok: true, title: sc.title, fact: sc.fact, sat: sat.name, points });
      S.feedback = {
        kind: 'good',
        text: t('goodFeed', { sat: sat.name, title: sc.title, points, fact: sc.fact }),
      };
      SOUND.beep('good');
      if (S.successes >= S.target) {
        S.phase = 'won';
        SOUND.beep('win');
        stopLoop();
      }
    } else {
      S.stats.errors += 1;
      S.cooldowns[sat.id] = 1400;
      S.selectedSat = null;
      S.reliability = Math.max(0, S.reliability - 12);
      S.streak = 0;
      S.log.push({ ok: false, title: sc.title, fact: sc.fact, sat: sat.name });
      S.feedback = {
        kind: 'bad',
        text: t('badFeed', { sat: sat.name, title: sc.title, fact: sc.fact }),
      };
      SOUND.beep('bad');
      if (S.reliability <= 0) {
        S.phase = 'lost';
        SOUND.beep('lose');
        stopLoop();
      }
    }
    render();
    return state();
  }
  render();
  return state();
}

function reset(seed) {
  S = freshState(seed ?? 1);
  stopLoop();
  render();
  return state();
}
function restore(snap) {
  S = clone(snap);
  stopLoop();
  if (S.phase === 'playing') startLoop();
  render();
  return state();
}

/* ---------------- realtime loop ---------------- */

function startLoop() {
  stopLoop();
  lastTick = performance.now();
  rafTimer = setInterval(() => {
    const now = performance.now();
    const dt = Math.min(250, Math.max(0, now - lastTick));
    lastTick = now;
    if (S.phase !== 'playing') { stopLoop(); return; }
    const structural = tick(dt);
    if (structural) render(); else updateLiveUi();
  }, 100);
}
function stopLoop() {
  if (rafTimer) clearInterval(rafTimer);
  rafTimer = null;
}

function updateLiveUi() {
  for (const alert of S.alerts) {
    const el = app.querySelector(`[data-alert-uid="${alert.uid}"]`);
    if (!el) continue;
    const pct = Math.max(0, Math.min(100, (alert.timeLeft / alert.total) * 100));
    const fill = el.querySelector('.alert-timer-fill');
    const sec = el.querySelector('.alert-sec');
    if (fill) fill.style.width = `${pct}%`;
    if (sec) sec.textContent = `${Math.max(0, Math.ceil(alert.timeLeft / 1000))} s`;
    el.classList.toggle('is-urgent', alert.timeLeft < 7000);
  }
  for (const sat of SATELLITES) {
    const btn = app.querySelector(`[data-sat-id="${sat.id}"]`);
    if (!btn) continue;
    const cd = S.cooldowns[sat.id] || 0;
    const cooling = cd > 0;
    btn.classList.toggle('is-cooling', cooling);
    btn.disabled = cooling;
    btn.setAttribute('aria-disabled', cooling ? 'true' : 'false');
    const cdLabel = btn.querySelector('.sat-cd-label');
    if (cdLabel) cdLabel.textContent = cooling ? t('charging', { s: (cd / 1000).toFixed(1) }) : t('ready');
    const bar = btn.querySelector('.sat-cd-fill');
    if (bar) bar.style.width = `${cooling ? Math.min(100, (cd / sat.cooldown) * 100) : 0}%`;
  }
}

/* ---------------- rendering ---------------- */

function esc(v) {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderIntro() {
  return `<div class="sr-intro">
    <div class="lang-corner">${renderLangSwitch()}</div>
    <div class="sr-hero">
      <span class="sr-eyebrow"><i class="live-dot"></i> ${esc(GAME_META.eyebrow)}</span>
      <h1>SENTINEL <span>RUN</span></h1>
      <div class="sr-tagline">${esc(GAME_META.tagline)}</div>
      <p class="sr-lead">${esc(GAME_META.lead)}</p>
      <p class="sr-sub">${esc(GAME_META.sub)}</p>
      <div class="sr-actions">
        <button class="btn primary big" data-ga-action="begin">${esc(t('introBegin'))} <span class="arrow">→</span></button>
        <span class="sr-note">${esc(t('introNote', { target: TARGET }))}</span>
      </div>
    </div>
    <figure class="sr-photo">
      <div class="cover-frame"><img src="cover.webp" alt="SENTINEL RUN — NASA" width="1260" height="788"></div>
      <figcaption><span>SENTINEL RUN</span><span>NASA</span></figcaption>
    </figure>
    <div class="sr-how">
      <div class="how-card"><span class="how-n">01</span><b>${esc(t('how1t'))}</b><p>${esc(t('how1p'))}</p></div>
      <div class="how-card"><span class="how-n">02</span><b>${esc(t('how2t'))}</b><p>${esc(t('how2p'))}</p></div>
      <div class="how-card"><span class="how-n">03</span><b>${esc(t('how3t'))}</b><p>${esc(t('how3p', { target: TARGET }))}</p></div>
    </div>
  </div>`;
}

function renderTopbar() {
  const relColor = S.reliability > 60 ? '#2f6b45' : S.reliability > 30 ? '#a8751f' : '#a93b2f';
  return `<header class="sr-top">
    <div class="sr-brand"><span class="brand-dot"></span><div><b>SENTINEL RUN</b><small>${esc(t('brandSub'))}</small></div></div>
    <div class="sr-goal">
      <span class="goal-label">${esc(t('observations'))}</span>
      <div class="goal-dots">${Array.from({ length: S.target }, (_, i) => `<span class="${i < S.successes ? 'on' : ''}"></span>`).join('')}</div>
      <b class="goal-count">${S.successes}/${S.target}</b>
    </div>
    <div class="sr-scores">
      <div class="sr-stat"><span>${esc(t('score'))}</span><b>${S.score}</b></div>
      <div class="sr-stat"><span>${esc(t('streak'))}</span><b>×${S.streak}</b></div>
      <div class="sr-reliability">
        <div class="rel-top"><span>${esc(t('reliability'))}</span><b style="color:${relColor}">${S.reliability}%</b></div>
        <div class="rel-bar"><i style="width:${S.reliability}%;background:${relColor}"></i></div>
      </div>
      ${renderLangSwitch()}
      <button class="icon-btn" data-ui="sound" title="${SOUND.muted ? esc(t('soundOn')) : esc(t('soundOff'))}" aria-label="Son">${soundSvg(SOUND.muted)}</button>
    </div>
  </header>`;
}

function renderAlertCard(alert, slot) {
  const sc = scenarioById(alert.sid);
  const pct = Math.max(0, Math.min(100, (alert.timeLeft / alert.total) * 100));
  const sec = Math.max(0, Math.ceil(alert.timeLeft / 1000));
  const sat = S.selectedSat ? satById(S.selectedSat) : null;
  const taskBtn = sat
    ? `<button class="btn primary task-btn" data-ga-action="task-${alert.uid}">${esc(t('taskSat', { sat: sat.name }))} <span class="arrow">→</span></button>`
    : `<button class="btn task-btn is-idle" disabled>${esc(t('chooseSat'))}</button>`;
  return `<article class="alert-card ${alert.timeLeft < 7000 ? 'is-urgent' : ''}" data-alert-uid="${alert.uid}" style="--ac:${sc.accent}">
    <div class="alert-top">
      <div class="alert-icon">${iconSvg(sc.icon)}</div>
      <div class="alert-head">
        <div class="alert-place">${esc(sc.place)}</div>
        <h3>${esc(sc.title)}</h3>
      </div>
      <span class="alert-slot">0${slot + 1}</span>
    </div>
    <p class="alert-desc">${esc(sc.desc)}</p>
    <div class="alert-needs">
      <span class="needs-label">${esc(t('needs'))}</span>
      ${sc.needs.map((n) => `<span class="need-chip">${esc(n)}</span>`).join('')}
    </div>
    <div class="alert-timer">
      <div class="alert-timer-head"><span>${esc(t('acquisitionWindow'))}</span><b class="alert-sec">${sec} s</b></div>
      <div class="alert-timer-bar"><i class="alert-timer-fill" style="width:${pct}%"></i></div>
    </div>
    ${taskBtn}
  </article>`;
}

function renderEmptySlot(n) {
  return `<div class="alert-empty"><span class="empty-scan"></span><b>${esc(t('quietSector'))}</b><small>${esc(t('quietSlot', { n }))}</small></div>`;
}

function renderSatCard(sat) {
  const cd = S.cooldowns[sat.id] || 0;
  const cooling = cd > 0;
  const selected = S.selectedSat === sat.id;
  const attr = cooling ? 'disabled' : `data-ga-action="select-${sat.id}"`;
  return `<button class="sat-card ${selected ? 'is-selected' : ''} ${cooling ? 'is-cooling' : ''}" data-sat-id="${sat.id}" ${attr} style="--sc:${sat.color}">
    <div class="sat-head">
      <span class="sat-ico">${iconSvg(sat.icon)}</span>
      <span class="sat-name"><b>${esc(sat.name)}</b><small>${esc(sat.sub)}</small></span>
      <span class="sat-cd-label">${cooling ? esc(t('charging', { s: (cd / 1000).toFixed(1) })) : esc(t('ready'))}</span>
    </div>
    <div class="sat-caps">${sat.caps.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
    <div class="sat-cd"><i class="sat-cd-fill" style="width:${cooling ? Math.min(100, (cd / sat.cooldown) * 100) : 0}%"></i></div>
  </button>`;
}

function renderPlaying() {
  const slots = [0, 1, 2];
  const fb = S.feedback;
  return `<div class="sr-shell">
    ${renderTopbar()}
    <main class="sr-main">
      <section class="alert-zone">
        <div class="zone-head">
          <div><span class="sr-eyebrow">${esc(t('sectorsAlert'))}</span><h2>${esc(t('acquisitionQueue'))}</h2></div>
          <div class="zone-hint">${S.selectedSat ? `${esc(t('targetWith', { name: '' }))}<b style="color:${satById(S.selectedSat).color}">${esc(satById(S.selectedSat).name)}</b>` : esc(t('selectFleet'))}</div>
        </div>
        <div class="alert-grid">
          ${slots.map((i) => (S.alerts[i] ? renderAlertCard(S.alerts[i], i) : renderEmptySlot(i + 1))).join('')}
        </div>
      </section>
      <aside class="radio-panel">
        <div class="radio-head"><span class="sr-eyebrow">${esc(t('radioLog'))}</span><span class="radio-wave" aria-hidden="true"><i></i><i></i><i></i></span></div>
        ${fb ? `<div class="radio-feedback ${fb.kind}">${esc(fb.text)}</div>` : `<div class="radio-feedback idle">${esc(t('radioIdle'))}</div>`}
        <div class="radio-fleet">
          <span class="sr-eyebrow">${esc(t('fleet'))}</span>
          <ul>
            ${UI[LANG].fleetList.map((li) => `<li>${li}</li>`).join('')}
          </ul>
        </div>
        <div class="radio-tip">${t('radioTip')}</div>
      </aside>
    </main>
    <section class="dock">
      <div class="dock-head">
        <span class="sr-eyebrow">${esc(t('satFleet'))}</span>
        <span class="dock-hint">${esc(t('dockHint'))}</span>
      </div>
      <div class="sat-grid">${SATELLITES.map(renderSatCard).join('')}</div>
    </section>
    <footer class="sr-footer">${esc(t('footer', { seed: S.seed }))}</footer>
  </div>`;
}

function renderEnd() {
  const won = S.phase === 'won';
  const rank = won ? (S.stats.errors === 0 && S.stats.missed === 0 ? 'S' : S.stats.errors + S.stats.missed <= 2 ? 'A' : 'B') : 'C';
  const rankTitle = { S: t('rankS'), A: t('rankA'), B: t('rankB'), C: t('rankC') }[rank];
  return `<div class="sr-end-wrap">
    <div class="sr-report ${won ? 'won' : 'lost'}">
      <div class="lang-corner">${renderLangSwitch()}</div>
      <span class="sr-eyebrow">${esc(won ? t('wonEyebrow') : t('lostEyebrow'))}</span>
      <h1>${esc(won ? t('wonTitle') : t('lostTitle'))}</h1>
      <p class="sr-lead small">${esc(won ? t('wonLead', { target: S.target }) : t('lostLead', { successes: S.successes, target: S.target }))}</p>
      <div class="end-rank">
        <span>${esc(t('rankLabel'))}</span><strong>${rank}</strong><em>${esc(rankTitle)}</em>
      </div>
      <div class="end-stats">
        <div><span>${esc(t('score'))}</span><b>${S.score}</b></div>
        <div><span>${esc(t('observations'))}</span><b>${S.successes}/${S.target}</b></div>
        <div><span>${esc(t('statErrors'))}</span><b>${S.stats.errors}</b></div>
        <div><span>${esc(t('statMissed'))}</span><b>${S.stats.missed}</b></div>
        <div><span>${esc(t('statBest'))}</span><b>×${S.bestStreak}</b></div>
        <div><span>${esc(t('reliability'))}</span><b>${S.reliability}%</b></div>
      </div>
      <div class="end-recap">
        <span class="sr-eyebrow">${esc(t('watchLog'))}</span>
        <div class="recap-list">
          ${S.log.length ? S.log.map((l) => `<div class="recap-row ${l.ok ? 'ok' : 'miss'}">
            <span class="recap-mark">${l.ok ? '✓' : '✕'}</span>
            <div><b>${esc(l.title)}</b> ${l.sat ? `· <em>${esc(l.sat)}</em>` : ''}<p>${esc(l.fact)}</p></div>
          </div>`).join('') : `<p class="muted">${esc(t('noObs'))}</p>`}
        </div>
      </div>
      <div class="end-actions">
        <button class="btn primary" data-ui="restart">${esc(t('replay'))} <span class="arrow">↻</span></button>
      </div>
    </div>
  </div>`;
}

function render() {
  document.documentElement.lang = LANG;
  document.title = t('indexTitle');
  if (S.phase === 'intro') app.innerHTML = renderIntro();
  else if (S.phase === 'won' || S.phase === 'lost') app.innerHTML = renderEnd();
  else app.innerHTML = renderPlaying();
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
    if (what === 'sound') {
      SOUND.muted = !SOUND.muted;
      render();
    } else if (what === 'restart') {
      S = freshState(S.seed);
      startLoop();
      render();
    } else if (what === 'lang-fr' || what === 'lang-en') {
      setLang(what === 'lang-en' ? 'en' : 'fr');
    }
  }
});

document.addEventListener('keydown', (e) => {
  if (S.phase !== 'playing') return;
  if (e.key >= '1' && e.key <= '9') {
    const idx = Number(e.key) - 1;
    const sat = SATELLITES[idx];
    if (sat && S.cooldowns[sat.id] <= 0) step(`select-${sat.id}`);
  } else if (e.key === 'Escape') {
    if (S.selectedSat) { S.selectedSat = null; render(); }
  }
});

/* ---------------- API ---------------- */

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
