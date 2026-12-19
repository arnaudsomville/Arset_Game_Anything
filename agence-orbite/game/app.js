/* AGENCE ORBITE — moteur de stratégie et interface. */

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
let GAME_META, PROGRAMS, EVENTS;
const UI_FR = {"beginLabel": "Prendre la direction", "nextTurn": "Tour suivant", "viewReport": "Voir le bilan", "buyLabel": "Financer {name} (−{cost} crédits)", "skipBuyLabel": "Garder les crédits", "missionSuccess": "Mission réussie", "missingCapTitle": "Capacité absente de la flotte", "missingCapText": "La bonne méthode était « {text} », mais votre flotte n'a pas la capacité « {need} ». L'observation n'a pas pu être réalisée à temps.", "badObsTitle": "Mauvaise observation", "badObsText": "{result} Il fallait : « {good} ».", "introNote": "{turns} crises · {credits} crédits de départ · ~6 min", "sound": "Son", "langAria": "Choisir la langue", "how1t": "Lisez le dossier", "how1p": "Une crise arrive avec trois réponses possibles. Une seule est scientifiquement juste.", "how2t": "Financez une mission", "how2p": "Un seul programme par tour. Votre flotte vous donne les capacités nécessaires.", "how3t": "Répondez et arbitrez", "how3p": "Réussite = confiance et crédits. Erreur ou capacité absente = confiance en baisse.", "brandSub": "Conseil des programmes · NASA ARSET", "fileLabel": "Dossier", "mandateLabel": "Mandat", "finishedLabel": "Terminé", "credits": "Crédits", "cr": "cr.", "publicTrust": "Confiance publique", "noMissionFunded": "Aucune mission financée pour l'instant.", "inFleet": "✓ dans la flotte", "toFund": "à financer", "requires": "Nécessite · {need}", "portfolio": "Portefeuille de missions", "fundProgramme": "Financez un programme", "yourFleet": "Votre flotte", "catalogTipEvent": "Un seul programme financé ce tour. Choisissez une capacité utile pour la crise en cours… ou gardez vos crédits.", "catalogTipRespond": "Choisissez maintenant votre réponse dans le dossier de crise.", "catalogTipFeedback": "Résultat de la crise ci-contre.", "ownedBadge": "✓ Dans la flotte", "fundBtn": "Financer · −{cost}", "notEnough": "Crédits insuffisants", "notFunded": "Non financée", "skipBtn": "Garder les crédits et répondre", "fileStamp": "Dossier 0{n}", "turn": "Tour {n}/{total}", "yourFleetLabel": "Votre flotte", "yourAnswer": "Votre réponse", "lockedHint": "Financez une mission ou gardez les crédits pour débloquer les réponses.", "readyHint": "Flotte prête : choisissez une action.", "trustDelta": "{sign}{n} confiance", "creditsDelta": "+{n} crédits", "keyTakeaway": "À retenir : {fact}", "footer": "AGENCE ORBITE · jeu de stratégie fondé sur les transcripts NASA ARSET (Arset_program) · seed {seed}", "rankS": "Mandat exemplaire", "rankA": "Agence fiable", "rankB": "Mandat correct", "rankC": "Mandat fragile", "rankD": "Confiance perdue", "endLostEyebrow": "Mandat interrompu · Confiance à zéro", "endWonEyebrow": "Bilan de mandat · NASA ARSET", "endLostTitle": "La confiance a cédé", "endWonTitle": "Relevé de direction", "endLostLead": "Trop de crises ont été mal traitées ou impossibles à couvrir : l'agence a perdu la confiance du public.", "endWonLead": "{n} crises traversées. Voici le bilan de votre portefeuille de missions.", "rankLabel": "Rang", "statTrust": "Confiance", "statCredits": "Crédits restants", "statStrong": "Crises réussies", "statWeak": "Erreurs", "statBought": "Missions financées", "statMissedCap": "Capacité absente", "crisisLog": "Journal des crises", "recapAnswer": "Votre réponse : {opt} ({sign}{n} confiance)", "recapCorrect": "Bonne réponse : {correct} · {need}", "fundedFleet": "Flotte financée", "noFunded": "Aucune mission financée.", "replay": "Reprendre un mandat", "indexTitle": "AGENCE ORBITE — Directeur des missions"};
const UI_EN = {"beginLabel": "Take the helm", "nextTurn": "Next turn", "viewReport": "View report", "buyLabel": "Fund {name} (−{cost} credits)", "skipBuyLabel": "Keep the credits", "missionSuccess": "Mission successful", "missingCapTitle": "Capability missing from the fleet", "missingCapText": "The right method was “{text}”, but your fleet lacks the “{need}” capability. The observation could not be carried out in time.", "badObsTitle": "Wrong observation", "badObsText": "{result} The right choice was: “{good}”.", "introNote": "{turns} crises · {credits} starting credits · ~6 min", "sound": "Sound", "langAria": "Choose language", "how1t": "Read the dossier", "how1p": "A crisis arrives with three possible answers. Only one is scientifically right.", "how2t": "Fund a mission", "how2p": "Only one programme per turn. Your fleet gives you the needed capabilities.", "how3t": "Answer and arbitrate", "how3p": "Success = trust and credits. Mistake or missing capability = lower trust.", "brandSub": "Programme board · NASA ARSET", "fileLabel": "File", "mandateLabel": "Term", "finishedLabel": "Finished", "credits": "Credits", "cr": "cr.", "publicTrust": "Public trust", "noMissionFunded": "No mission funded yet.", "inFleet": "✓ in fleet", "toFund": "to fund", "requires": "Requires · {need}", "portfolio": "Mission portfolio", "fundProgramme": "Fund a programme", "yourFleet": "Your fleet", "catalogTipEvent": "Only one programme funded this turn. Choose a capability useful for the current crisis… or keep your credits.", "catalogTipRespond": "Now choose your answer in the crisis file.", "catalogTipFeedback": "Crisis outcome alongside.", "ownedBadge": "✓ In fleet", "fundBtn": "Fund · −{cost}", "notEnough": "Not enough credits", "notFunded": "Not funded", "skipBtn": "Keep credits and answer", "fileStamp": "File 0{n}", "turn": "Turn {n}/{total}", "yourFleetLabel": "Your fleet", "yourAnswer": "Your answer", "lockedHint": "Fund a mission or keep credits to unlock the answers.", "readyHint": "Fleet ready: choose an action.", "trustDelta": "{sign}{n} trust", "creditsDelta": "+{n} credits", "keyTakeaway": "Key takeaway: {fact}", "footer": "ORBITE AGENCY · strategy game based on NASA ARSET transcripts (Arset_program) · seed {seed}", "rankS": "Exemplary term", "rankA": "Reliable agency", "rankB": "Acceptable term", "rankC": "Fragile term", "rankD": "Trust lost", "endLostEyebrow": "Term interrupted · Trust at zero", "endWonEyebrow": "Term report · NASA ARSET", "endLostTitle": "Trust gave way", "endWonTitle": "Director’s report", "endLostLead": "Too many crises were mishandled or could not be covered: the agency lost public trust.", "endWonLead": "{n} crises navigated. Here is the review of your mission portfolio.", "rankLabel": "Rank", "statTrust": "Trust", "statCredits": "Credits left", "statStrong": "Crises solved", "statWeak": "Mistakes", "statBought": "Missions funded", "statMissedCap": "Missing capability", "crisisLog": "Crisis log", "recapAnswer": "Your answer: {opt} ({sign}{n} trust)", "recapCorrect": "Correct answer: {correct} · {need}", "fundedFleet": "Funded fleet", "noFunded": "No mission funded.", "replay": "Take another term", "indexTitle": "ORBITE AGENCY — Mission director"};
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
  PROGRAMS = pick(PROGRAMS_FR, useEn ? DATA_EN.PROGRAMS : null);
  EVENTS = pick(EVENTS_FR, useEn ? DATA_EN.EVENTS : null);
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
        click: [[460, 0, 0.045, 'sine', 0.045]],
        buy: [[330, 0, 0.07, 'triangle', 0.06], [520, 0.07, 0.1, 'triangle', 0.06]],
        good: [[523, 0, 0.1, 'sine', 0.07], [659, 0.1, 0.1, 'sine', 0.065], [784, 0.2, 0.2, 'sine', 0.07]],
        bad: [[230, 0, 0.12, 'triangle', 0.06], [160, 0.12, 0.18, 'triangle', 0.055]],
        win: [[392, 0, 0.12, 'sine', 0.07], [523, 0.12, 0.12, 'sine', 0.07], [659, 0.24, 0.22, 'sine', 0.075]],
        lose: [[300, 0, 0.16, 'sawtooth', 0.05], [200, 0.16, 0.22, 'sawtooth', 0.05], [120, 0.38, 0.35, 'sawtooth', 0.05]],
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
    sun: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0-6v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1M19.8 4.2l-2.1 2.1M6.3 17.7l-2.1 2.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    pulse: '<path d="M2 12h5l2-5 4 10 2-5h7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    seal: '<path d="M12 2 3 6v6c0 5 4 8.5 9 10 5-1.5 9-5 9-10V6l-9-4Zm0 5 2 4 4 .6-3 2.9.7 4.1-3.7-2-3.7 2 .7-4.1-3-2.9 4-.6 2-4Z"/>',
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><g fill="currentColor">${icons[name] || icons.grid}</g></svg>`;
}

function programById(id) { return PROGRAMS.find((p) => p.id === id); }
function eventById(id) { return EVENTS.find((e) => e.id === id); }

function freshState(seed) {
  const s = seed ?? 1;
  return {
    seed: s,
    phase: 'intro',
    deck: makeDeck(s),
    turnIndex: 0,
    credits: GAME_META.startCredits,
    trust: GAME_META.startTrust,
    fleet: [],
    boughtThisTurn: false,
    skipped: false,
    choice: null,
    outcome: null,
    history: [],
    stats: { strong: 0, weak: 0, missedCap: 0, bought: 0, spent: 0 },
  };
}

localizeData();
let S = freshState(1);
function clone(v) { return JSON.parse(JSON.stringify(v)); }
function state() { return clone(S); }
function snapshot() { return clone(S); }
function status() {
  if (S.trust <= 0) return 'lost';
  return S.phase === 'end' ? 'won' : 'playing';
}
function phaseId() {
  if (S.phase === 'intro' || S.phase === 'end') return S.phase;
  return `${S.phase}-${currentEvent().id}`;
}
function currentEvent() { return eventById(S.deck[S.turnIndex]); }
function fleetCaps() {
  const set = new Set();
  S.fleet.forEach((id) => programById(id).caps.forEach((c) => set.add(c)));
  return set;
}
function hasCap(cap) { return fleetCaps().has(cap); }
function progress() {
  if (S.phase === 'end') return 1;
  if (S.phase === 'intro') return 0;
  return Math.min(1, (S.turnIndex + (S.phase === 'feedback' ? 1 : 0)) / S.deck.length);
}

function legalActions() {
  if (S.phase === 'intro') return [{ id: 'begin', label: t('beginLabel'), type: 'begin' }];
  if (S.phase === 'end') return [];
  if (S.phase === 'feedback') return [{ id: 'next-turn', label: S.turnIndex + 1 >= S.deck.length ? t('viewReport') : t('nextTurn'), type: 'next' }];
  if (S.phase === 'event') {
    const acts = PROGRAMS.filter((p) => !S.fleet.includes(p.id) && p.cost <= S.credits)
      .map((p) => ({ id: `buy-${p.id}`, label: t('buyLabel', { name: p.name, cost: p.cost }), type: 'buy' }));
    acts.push({ id: 'skip-buy', label: t('skipBuyLabel'), type: 'skip' });
    return acts;
  }
  if (S.phase === 'respond') {
    return currentEvent().options.map((o) => ({ id: `choose-${o.id}`, label: o.text, type: 'choose' }));
  }
  return [];
}

function actionTags(action) {
  const id = typeof action === 'string' ? action : action && action.id;
  if (S.phase === 'respond' && id.startsWith('choose-')) {
    const ev = currentEvent();
    const opt = ev.options.find((o) => `choose-${o.id}` === id);
    if (opt) return [`K1:${opt.good ? 'follow' : 'violate'}`];
  }
  return [];
}

function step(action) {
  const id = typeof action === 'string' ? action : action && action.id;
  if (S.phase === 'intro' && id === 'begin') {
    S.phase = 'event';
    SOUND.beep('click');
    render();
    return state();
  }
  if (!legalActions().some((a) => a.id === id)) return state();

  if (S.phase === 'event' && id.startsWith('buy-')) {
    const pid = id.slice(4);
    const p = programById(pid);
    S.credits -= p.cost;
    S.fleet.push(pid);
    S.stats.bought += 1;
    S.stats.spent += p.cost;
    S.boughtThisTurn = true;
    S.phase = 'respond';
    SOUND.beep('buy');
    render();
    return state();
  }
  if (S.phase === 'event' && id === 'skip-buy') {
    S.skipped = true;
    S.phase = 'respond';
    SOUND.beep('click');
    render();
    return state();
  }
  if (S.phase === 'respond' && id.startsWith('choose-')) {
    const oid = id.slice(7);
    const ev = currentEvent();
    const opt = ev.options.find((o) => o.id === oid);
    const goodOpt = ev.options.find((o) => o.good);
    const owned = hasCap(opt.need);
    let outcome;
    if (opt.good && owned) {
      const tGain = GAME_META.strongTrust;
      const cGain = GAME_META.strongCredits;
      S.trust = Math.min(100, S.trust + tGain);
      S.credits += cGain;
      S.stats.strong += 1;
      outcome = {
        kind: 'strong', title: t('missionSuccess'), text: opt.result,
        trustDelta: tGain, creditsDelta: cGain, chosenId: opt.id, optText: opt.text,
      };
      SOUND.beep('good');
    } else if (opt.good && !owned) {
      S.trust = Math.max(0, S.trust - 8);
      S.stats.weak += 1;
      S.stats.missedCap += 1;
      outcome = {
        kind: 'missed', title: t('missingCapTitle'),
        text: t('missingCapText', { text: opt.text, need: opt.needLabel }),
        trustDelta: -8, creditsDelta: 0, chosenId: opt.id, optText: opt.text,
      };
      SOUND.beep('bad');
    } else {
      S.trust = Math.max(0, S.trust - GAME_META.weakTrust);
      S.stats.weak += 1;
      outcome = {
        kind: 'weak', title: t('badObsTitle'),
        text: t('badObsText', { result: opt.result, good: goodOpt.text }),
        trustDelta: -GAME_META.weakTrust, creditsDelta: 0, chosenId: opt.id, optText: opt.text,
      };
      SOUND.beep('bad');
    }
    S.choice = opt.id;
    S.outcome = outcome;
    S.phase = 'feedback';
    const lastTurn = S.turnIndex + 1 >= S.deck.length;
    S.history.push({
      eventId: ev.id, optId: opt.id, correctId: goodOpt.id,
      title: ev.title, tag: ev.tag, optText: opt.text, kind: outcome.kind,
      text: outcome.text, fact: ev.fact, correctText: goodOpt.text, correctNeed: goodOpt.needLabel,
      trustDelta: outcome.trustDelta,
    });
    if (S.trust <= 0) {
      S.phase = 'end';
      S.gameOver = 'lost';
      SOUND.beep('lose');
    } else if (lastTurn && S.outcome) {
      // stay in feedback; next-turn goes to end
    }
    render();
    return state();
  }
  if (S.phase === 'feedback' && id === 'next-turn') {
    if (S.turnIndex + 1 >= S.deck.length) {
      S.phase = 'end';
      SOUND.beep('win');
    } else {
      S.turnIndex += 1;
      S.credits += GAME_META.income;
      S.boughtThisTurn = false;
      S.skipped = false;
      S.choice = null;
      S.outcome = null;
      S.phase = 'event';
      SOUND.beep('click');
    }
    render();
    return state();
  }
  render();
  return state();
}

function reset(seed) {
  S = freshState(seed ?? 1);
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

function outcomeView(ev, outcome) {
  const opt = ev.options.find((o) => o.id === outcome.chosenId);
  const goodOpt = ev.options.find((o) => o.good);
  if (!opt || !goodOpt) return { title: outcome.title, text: outcome.text };
  if (outcome.kind === 'strong') return { title: t('missionSuccess'), text: opt.result };
  if (outcome.kind === 'missed') {
    return {
      title: t('missingCapTitle'),
      text: t('missingCapText', { text: opt.text, need: opt.needLabel }),
    };
  }
  return { title: t('badObsTitle'), text: t('badObsText', { result: opt.result, good: goodOpt.text }) };
}

function historyView(h) {
  const ev = eventById(h.eventId);
  if (!ev) return h;
  const opt = ev.options.find((o) => o.id === h.optId) || ev.options.find((o) => o.text === h.optText);
  const goodOpt = ev.options.find((o) => o.id === h.correctId) || ev.options.find((o) => o.good);
  return {
    ...h,
    title: ev.title,
    tag: ev.tag,
    fact: ev.fact,
    optText: opt ? opt.text : h.optText,
    correctText: goodOpt ? goodOpt.text : h.correctText,
    correctNeed: goodOpt ? goodOpt.needLabel : h.correctNeed,
  };
}

function renderIntro() {
  return `<div class="ao-intro">
    <div class="lang-corner">${renderLangSwitch()}</div>
    <div class="ao-hero">
      <span class="ao-eyebrow">${esc(GAME_META.eyebrow)}</span>
      <h1>${LANG === 'en' ? 'ORBITE <span>AGENCY</span>' : 'AGENCE <span>ORBITE</span>'}</h1>
      <div class="ao-tagline">${esc(GAME_META.tagline)}</div>
      <p class="ao-lead">${esc(GAME_META.lead)}</p>
      <p class="ao-sub">${esc(GAME_META.sub)}</p>
      <div class="ao-actions">
        <button class="btn primary big" data-ga-action="begin">${esc(t('beginLabel'))} <span class="arrow">→</span></button>
        <span class="ao-note">${esc(t('introNote', { turns: GAME_META.turns, credits: GAME_META.startCredits }))}</span>
      </div>
    </div>
    <figure class="ao-photo">
      <div class="cover-frame"><img src="cover.webp" alt="${LANG === 'en' ? 'ORBITE AGENCY' : 'AGENCE ORBITE'} — NASA" width="1260" height="788"></div>
      <figcaption><span>${LANG === 'en' ? 'ORBITE AGENCY' : 'AGENCE ORBITE'}</span><span>NASA</span></figcaption>
    </figure>
    <div class="ao-steps">
      <div class="ao-step"><span>I</span><b>${esc(t('how1t'))}</b><p>${esc(t('how1p'))}</p></div>
      <div class="ao-step"><span>II</span><b>${esc(t('how2t'))}</b><p>${esc(t('how2p'))}</p></div>
      <div class="ao-step"><span>III</span><b>${esc(t('how3t'))}</b><p>${esc(t('how3p'))}</p></div>
    </div>
  </div>`;
}

function renderHeader() {
  const ev = S.phase === 'intro' || S.phase === 'end' ? null : currentEvent();
  const trustColor = S.trust >= 70 ? '#2f6b45' : S.trust >= 40 ? '#a8751f' : '#a93b2f';
  return `<header class="ao-top">
    <div class="ao-brand"><div class="brand-seal">${iconSvg('seal')}</div><div><b>${esc(LANG === 'en' ? 'ORBITE AGENCY' : 'AGENCE ORBITE')}</b><small>${esc(t('brandSub'))}</small></div></div>
    <div class="ao-turn">${ev ? `<span>${esc(t('fileLabel'))}</span><b>${S.turnIndex + 1}<small>/${S.deck.length}</small></b>` : `<span>${esc(t('mandateLabel'))}</span><b>${esc(t('finishedLabel'))}</b>`}</div>
    <div class="ao-metrics">
      <div class="metric"><span>${esc(t('credits'))}</span><b class="credits">${S.credits} <small>${esc(t('cr'))}</small></b></div>
      <div class="metric trust-metric"><span>${esc(t('publicTrust'))}</span><b style="color:${trustColor}">${S.trust}%</b>
        <div class="trust-bar"><i style="width:${S.trust}%;background:${trustColor}"></i></div>
      </div>
      ${renderLangSwitch()}
      <button class="sound-btn" data-ui="sound" title="${esc(t('sound'))}" aria-label="${esc(t('sound'))}">${soundSvg(SOUND.muted)}</button>
    </div>
  </header>`;
}

function renderFleet() {
  if (!S.fleet.length) return `<span class="fleet-empty">${esc(t('noMissionFunded'))}</span>`;
  return S.fleet.map((id) => {
    const p = programById(id);
    return `<span class="fleet-chip" style="--pc:${p.color}"><i></i>${esc(p.name)}</span>`;
  }).join('');
}

function renderOption(opt, ev) {
  const owned = hasCap(opt.need);
  const chosen = S.choice === opt.id;
  const inFeedback = S.phase === 'feedback' || S.phase === 'end';
  const interactive = S.phase === 'respond';
  let cls = 'option-card';
  if (inFeedback && chosen) cls += opt.good && owned ? ' is-correct' : ' is-wrong';
  if (inFeedback && !chosen && opt.good) cls += ' is-solution';
  if (inFeedback) cls += ' is-static';
  const attr = interactive ? `data-ga-action="choose-${opt.id}"` : 'disabled';
  const statusChip = owned
    ? `<span class="cap-status owned">${esc(t('inFleet'))}</span>`
    : `<span class="cap-status missing">${esc(t('toFund'))}</span>`;
  const mark = inFeedback && chosen ? `<span class="opt-mark ${cls.includes('is-correct') ? 'good' : 'bad'}">${cls.includes('is-correct') ? '✓' : '✕'}</span>` : '';
  return `<button class="${cls}" ${attr}>
    <span class="opt-letter">${String.fromCharCode(65 + ev.options.indexOf(opt))}</span>
    <span class="opt-main">
      <span class="opt-text">${esc(opt.text)}</span>
      <span class="opt-meta"><span class="need-chip">${esc(t('requires', { need: opt.needLabel }))}</span>${statusChip}</span>
    </span>
    ${mark}
  </button>`;
}

function renderCatalog() {
  const eventPhase = S.phase === 'event';
  return `<aside class="ao-catalog">
    <div class="cat-head">
      <div><span class="ao-eyebrow">${esc(t('portfolio'))}</span><h2>${eventPhase ? esc(t('fundProgramme')) : esc(t('yourFleet'))}</h2></div>
      <span class="cat-budget">${S.credits} ${esc(t('cr'))}</span>
    </div>
    ${eventPhase ? `<p class="cat-tip">${esc(t('catalogTipEvent'))}</p>` : `<p class="cat-tip">${S.phase === 'respond' ? esc(t('catalogTipRespond')) : esc(t('catalogTipFeedback'))}</p>`}
    <div class="prog-grid">
      ${PROGRAMS.map((p) => {
        const owned = S.fleet.includes(p.id);
        const affordable = p.cost <= S.credits;
        const canBuy = eventPhase && !owned && affordable;
        let btn;
        if (owned) btn = `<span class="prog-btn owned">${esc(t('ownedBadge'))}</span>`;
        else if (eventPhase && affordable) btn = `<button class="prog-btn buy" data-ga-action="buy-${p.id}">${esc(t('fundBtn', { cost: p.cost }))}</button>`;
        else if (eventPhase) btn = `<span class="prog-btn locked">${esc(t('notEnough'))}</span>`;
        else btn = `<span class="prog-btn locked">${esc(t('notFunded'))}</span>`;
        return `<div class="prog-card ${owned ? 'owned' : ''}" style="--pc:${p.color}">
          <div class="prog-top">
            <span class="prog-ico">${iconSvg(p.icon)}</span>
            <div class="prog-name"><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></div>
            <span class="prog-cost">${p.cost} ${esc(t('cr'))}</span>
          </div>
          <div class="prog-caps">${p.capLabels.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
          <p class="prog-blurb">${esc(p.blurb)}</p>
          ${btn}
        </div>`;
      }).join('')}
    </div>
    ${eventPhase ? `<button class="skip-btn" data-ga-action="skip-buy">${esc(t('skipBtn'))} <span class="arrow">→</span></button>` : ''}
  </aside>`;
}

function renderDossier() {
  const ev = currentEvent();
  const eventPhase = S.phase === 'event';
  const fb = S.outcome ? { ...S.outcome, ...outcomeView(ev, S.outcome) } : null;
  return `<section class="ao-dossier" style="--ec:${ev.color}">
    <div class="dossier-head">
      <div class="dossier-icon">${iconSvg(ev.icon)}</div>
      <div class="dossier-title">
        <div class="dossier-tags"><span class="stamp">${esc(t('fileStamp', { n: S.turnIndex + 1 }))}</span><span class="tag">${esc(ev.tag)}</span><span class="place">${esc(ev.place)}</span></div>
        <h2>${esc(ev.title)}</h2>
      </div>
      <div class="dossier-turn">${esc(t('turn', { n: S.turnIndex + 1, total: S.deck.length }))}</div>
    </div>
    <p class="dossier-brief">${esc(ev.briefing)}</p>
    <div class="fleet-row">
      <span class="side-label">${esc(t('yourFleetLabel'))}</span>
      <div class="fleet-chips">${renderFleet()}</div>
    </div>
    <div class="options-block">
      <div class="options-head">
        <span class="side-label">${esc(t('yourAnswer'))}</span>
        ${eventPhase ? `<span class="locked-hint">${esc(t('lockedHint'))}</span>` : (S.phase === 'respond' ? `<span class="locked-hint ready">${esc(t('readyHint'))}</span>` : '')}
      </div>
      <div class="options-list">${ev.options.map((o) => renderOption(o, ev)).join('')}</div>
    </div>
    ${S.phase === 'feedback' && fb ? `<div class="outcome ${fb.kind}">
      <div class="outcome-mark">${fb.kind === 'strong' ? '✓' : '!'}</div>
      <div class="outcome-body">
        <div class="outcome-title">${esc(fb.title)} <span class="delta ${fb.trustDelta >= 0 ? 'plus' : 'minus'}">${esc(t('trustDelta', { sign: fb.trustDelta >= 0 ? '+' : '', n: fb.trustDelta }))}${fb.creditsDelta ? ` · ${esc(t('creditsDelta', { n: fb.creditsDelta }))}` : ''}</span></div>
        <p class="outcome-text">${esc(fb.text)}</p>
        <p class="outcome-fact">${esc(t('keyTakeaway', { fact: ev.fact }))}</p>
      </div>
      <button class="btn primary" data-ga-action="next-turn">${S.turnIndex + 1 >= S.deck.length ? esc(t('viewReport')) : esc(t('nextTurn'))} <span class="arrow">→</span></button>
    </div>` : ''}
  </section>`;
}

function renderPlay() {
  return `<div class="ao-shell">
    ${renderHeader()}
    <div class="ao-main">
      ${renderDossier()}
      ${renderCatalog()}
    </div>
    <footer class="ao-footer">${esc(t('footer', { seed: S.seed }))}</footer>
  </div>`;
}

function renderEnd() {
  const lost = S.trust <= 0;
  const trust = S.trust;
  const rank = lost ? 'D' : trust >= 85 ? 'S' : trust >= 70 ? 'A' : trust >= 50 ? 'B' : 'C';
  const rankTitle = {
    S: t('rankS'), A: t('rankA'), B: t('rankB'), C: t('rankC'), D: t('rankD'),
  }[rank];
  return `<div class="ao-end-wrap">
    <div class="ao-report ${lost ? 'lost' : ''}">
      <div class="lang-corner">${renderLangSwitch()}</div>
      <span class="ao-eyebrow">${esc(lost ? t('endLostEyebrow') : t('endWonEyebrow'))}</span>
      <h1>${esc(lost ? t('endLostTitle') : t('endWonTitle'))}</h1>
      <p class="ao-lead small">${esc(lost ? t('endLostLead') : t('endWonLead', { n: S.deck.length }))}</p>
      <div class="report-top">
        <div class="report-rank"><span>${esc(t('rankLabel'))}</span><strong>${rank}</strong><em>${esc(rankTitle)}</em></div>
        <div class="report-stats">
          <div><span>${esc(t('statTrust'))}</span><b>${trust}%</b></div>
          <div><span>${esc(t('statCredits'))}</span><b>${S.credits}</b></div>
          <div><span>${esc(t('statStrong'))}</span><b>${S.stats.strong}</b></div>
          <div><span>${esc(t('statWeak'))}</span><b>${S.stats.weak}</b></div>
          <div><span>${esc(t('statBought'))}</span><b>${S.stats.bought}</b></div>
          <div><span>${esc(t('statMissedCap'))}</span><b>${S.stats.missedCap}</b></div>
        </div>
      </div>
      <div class="report-recap">
        <span class="ao-eyebrow">${esc(t('crisisLog'))}</span>
        <div class="recap-list">
          ${S.history.map((raw) => { const h = historyView(raw); return `<div class="recap-item ${h.kind}">
            <span class="recap-mark">${h.kind === 'strong' ? '✓' : '✕'}</span>
            <div class="recap-body">
              <b>${esc(h.title)}</b> <span class="recap-tag">${esc(h.tag)}</span>
              <p class="recap-choice">${esc(t('recapAnswer', { opt: h.optText, sign: h.trustDelta >= 0 ? '+' : '', n: h.trustDelta }))}</p>
              <p class="recap-fact">${esc(h.fact)}</p>
              ${h.kind === 'strong' ? '' : `<p class="recap-fix">${esc(t('recapCorrect', { correct: h.correctText, need: h.correctNeed }))}</p>`}
            </div>
          </div>`; }).join('')}
        </div>
      </div>
      <div class="report-fleet">
        <span class="side-label">${esc(t('fundedFleet'))}</span>
        <div class="fleet-chips">${S.fleet.length ? S.fleet.map((id) => `<span class="fleet-chip" style="--pc:${programById(id).color}"><i></i>${esc(programById(id).name)}</span>`).join('') : `<span class="fleet-empty">${esc(t('noFunded'))}</span>`}</div>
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
    else if (what === 'restart') { S = freshState(S.seed); render(); }
    else if (what === 'lang-fr' || what === 'lang-en') { setLang(what === 'lang-en' ? 'en' : 'fr'); }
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
