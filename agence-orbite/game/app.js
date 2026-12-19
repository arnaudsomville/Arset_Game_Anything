/* AGENCE ORBITE — moteur de stratégie et interface. */

const app = document.getElementById('app');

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
  if (S.phase === 'intro') return [{ id: 'begin', label: 'Prendre la direction', type: 'begin' }];
  if (S.phase === 'end') return [];
  if (S.phase === 'feedback') return [{ id: 'next-turn', label: S.turnIndex + 1 >= S.deck.length ? 'Voir le bilan' : 'Tour suivant', type: 'next' }];
  if (S.phase === 'event') {
    const acts = PROGRAMS.filter((p) => !S.fleet.includes(p.id) && p.cost <= S.credits)
      .map((p) => ({ id: `buy-${p.id}`, label: `Financer ${p.name} (−${p.cost} crédits)`, type: 'buy' }));
    acts.push({ id: 'skip-buy', label: 'Garder les crédits', type: 'skip' });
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
        kind: 'strong', title: 'Mission réussie', text: opt.result,
        trustDelta: tGain, creditsDelta: cGain, chosenId: opt.id, optText: opt.text,
      };
      SOUND.beep('good');
    } else if (opt.good && !owned) {
      S.trust = Math.max(0, S.trust - 8);
      S.stats.weak += 1;
      S.stats.missedCap += 1;
      outcome = {
        kind: 'missed', title: 'Capacité absente de la flotte',
        text: `La bonne méthode était « ${opt.text} », mais votre flotte n'a pas la capacité « ${opt.needLabel} ». L'observation n'a pas pu être réalisée à temps.`,
        trustDelta: -8, creditsDelta: 0, chosenId: opt.id, optText: opt.text,
      };
      SOUND.beep('bad');
    } else {
      S.trust = Math.max(0, S.trust - GAME_META.weakTrust);
      S.stats.weak += 1;
      outcome = {
        kind: 'weak', title: 'Mauvaise observation',
        text: `${opt.result} Il fallait : « ${goodOpt.text} ».`,
        trustDelta: -GAME_META.weakTrust, creditsDelta: 0, chosenId: opt.id, optText: opt.text,
      };
      SOUND.beep('bad');
    }
    S.choice = opt.id;
    S.outcome = outcome;
    S.phase = 'feedback';
    const lastTurn = S.turnIndex + 1 >= S.deck.length;
    S.history.push({
      eventId: ev.id, title: ev.title, tag: ev.tag, optText: opt.text, kind: outcome.kind,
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

function renderIntro() {
  return `<div class="ao-intro">
    <div class="ao-hero">
      <div class="ao-seal">${iconSvg('seal')}</div>
      <span class="ao-eyebrow">${esc(GAME_META.eyebrow)}</span>
      <h1>AGENCE <span>ORBITE</span></h1>
      <div class="ao-tagline">${esc(GAME_META.tagline)}</div>
      <p class="ao-lead">${esc(GAME_META.lead)}</p>
      <p class="ao-sub">${esc(GAME_META.sub)}</p>
      <div class="ao-actions">
        <button class="btn primary big" data-ga-action="begin">Prendre la direction <span class="arrow">→</span></button>
        <span class="ao-note">${GAME_META.turns} crises · ${GAME_META.startCredits} crédits de départ · ~6 min</span>
      </div>
    </div>
    <div class="ao-steps">
      <div class="ao-step"><span>I</span><b>Lisez le dossier</b><p>Une crise arrive avec trois réponses possibles. Une seule est scientifiquement juste.</p></div>
      <div class="ao-step"><span>II</span><b>Financez une mission</b><p>Un seul programme par tour. Votre flotte vous donne les capacités nécessaires.</p></div>
      <div class="ao-step"><span>III</span><b>Répondez et arbitrez</b><p>Réussite = confiance et crédits. Erreur ou capacité absente = confiance en baisse.</p></div>
    </div>
  </div>`;
}

function renderHeader() {
  const ev = S.phase === 'intro' || S.phase === 'end' ? null : currentEvent();
  const trustColor = S.trust >= 70 ? '#4ade80' : S.trust >= 40 ? '#fbbf24' : '#fb7185';
  return `<header class="ao-top">
    <div class="ao-brand"><div class="brand-seal">${iconSvg('seal')}</div><div><b>AGENCE ORBITE</b><small>Conseil des programmes · NASA ARSET</small></div></div>
    <div class="ao-turn">${ev ? `<span>Dossier</span><b>${S.turnIndex + 1}<small>/${S.deck.length}</small></b>` : `<span>Mandat</span><b>Terminé</b>`}</div>
    <div class="ao-metrics">
      <div class="metric"><span>Crédits</span><b class="credits">${S.credits} <small>cr.</small></b></div>
      <div class="metric trust-metric"><span>Confiance publique</span><b style="color:${trustColor}">${S.trust}%</b>
        <div class="trust-bar"><i style="width:${S.trust}%;background:${trustColor}"></i></div>
      </div>
      <button class="sound-btn" data-ui="sound" title="Son" aria-label="Son">${SOUND.muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

function renderFleet() {
  if (!S.fleet.length) return `<span class="fleet-empty">Aucune mission financée pour l'instant.</span>`;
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
    ? `<span class="cap-status owned">✓ dans la flotte</span>`
    : `<span class="cap-status missing">à financer</span>`;
  const mark = inFeedback && chosen ? `<span class="opt-mark ${cls.includes('is-correct') ? 'good' : 'bad'}">${cls.includes('is-correct') ? '✓' : '✕'}</span>` : '';
  return `<button class="${cls}" ${attr}>
    <span class="opt-letter">${String.fromCharCode(65 + ev.options.indexOf(opt))}</span>
    <span class="opt-main">
      <span class="opt-text">${esc(opt.text)}</span>
      <span class="opt-meta"><span class="need-chip">Nécessite · ${esc(opt.needLabel)}</span>${statusChip}</span>
    </span>
    ${mark}
  </button>`;
}

function renderCatalog() {
  const eventPhase = S.phase === 'event';
  return `<aside class="ao-catalog">
    <div class="cat-head">
      <div><span class="ao-eyebrow">Portefeuille de missions</span><h2>${eventPhase ? 'Financez un programme' : 'Votre flotte'}</h2></div>
      <span class="cat-budget">${S.credits} cr.</span>
    </div>
    ${eventPhase ? `<p class="cat-tip">Un seul programme financé ce tour. Choisissez une capacité utile pour la crise en cours… ou gardez vos crédits.</p>` : `<p class="cat-tip">${S.phase === 'respond' ? 'Choisissez maintenant votre réponse dans le dossier de crise.' : 'Résultat de la crise ci-contre.'}</p>`}
    <div class="prog-grid">
      ${PROGRAMS.map((p) => {
        const owned = S.fleet.includes(p.id);
        const affordable = p.cost <= S.credits;
        const canBuy = eventPhase && !owned && affordable;
        let btn;
        if (owned) btn = `<span class="prog-btn owned">✓ Dans la flotte</span>`;
        else if (eventPhase && affordable) btn = `<button class="prog-btn buy" data-ga-action="buy-${p.id}">Financer · −${p.cost}</button>`;
        else if (eventPhase) btn = `<span class="prog-btn locked">Crédits insuffisants</span>`;
        else btn = `<span class="prog-btn locked">Non financée</span>`;
        return `<div class="prog-card ${owned ? 'owned' : ''}" style="--pc:${p.color}">
          <div class="prog-top">
            <span class="prog-ico">${iconSvg(p.icon)}</span>
            <div class="prog-name"><b>${esc(p.name)}</b><small>${esc(p.sub)}</small></div>
            <span class="prog-cost">${p.cost} cr.</span>
          </div>
          <div class="prog-caps">${p.capLabels.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
          <p class="prog-blurb">${esc(p.blurb)}</p>
          ${btn}
        </div>`;
      }).join('')}
    </div>
    ${eventPhase ? `<button class="skip-btn" data-ga-action="skip-buy">Garder les crédits et répondre <span class="arrow">→</span></button>` : ''}
  </aside>`;
}

function renderDossier() {
  const ev = currentEvent();
  const eventPhase = S.phase === 'event';
  const fb = S.outcome;
  return `<section class="ao-dossier" style="--ec:${ev.color}">
    <div class="dossier-head">
      <div class="dossier-icon">${iconSvg(ev.icon)}</div>
      <div class="dossier-title">
        <div class="dossier-tags"><span class="stamp">Dossier 0${S.turnIndex + 1}</span><span class="tag">${esc(ev.tag)}</span><span class="place">${esc(ev.place)}</span></div>
        <h2>${esc(ev.title)}</h2>
      </div>
      <div class="dossier-turn">Tour ${S.turnIndex + 1}/${S.deck.length}</div>
    </div>
    <p class="dossier-brief">${esc(ev.briefing)}</p>
    <div class="fleet-row">
      <span class="side-label">Votre flotte</span>
      <div class="fleet-chips">${renderFleet()}</div>
    </div>
    <div class="options-block">
      <div class="options-head">
        <span class="side-label">Votre réponse</span>
        ${eventPhase ? `<span class="locked-hint">Financez une mission ou gardez les crédits pour débloquer les réponses.</span>` : (S.phase === 'respond' ? `<span class="locked-hint ready">Flotte prête : choisissez une action.</span>` : '')}
      </div>
      <div class="options-list">${ev.options.map((o) => renderOption(o, ev)).join('')}</div>
    </div>
    ${S.phase === 'feedback' && fb ? `<div class="outcome ${fb.kind}">
      <div class="outcome-mark">${fb.kind === 'strong' ? '✓' : '!'}</div>
      <div class="outcome-body">
        <div class="outcome-title">${esc(fb.title)} <span class="delta ${fb.trustDelta >= 0 ? 'plus' : 'minus'}">${fb.trustDelta >= 0 ? '+' : ''}${fb.trustDelta} confiance${fb.creditsDelta ? ` · +${fb.creditsDelta} crédits` : ''}</span></div>
        <p class="outcome-text">${esc(fb.text)}</p>
        <p class="outcome-fact">À retenir : ${esc(ev.fact)}</p>
      </div>
      <button class="btn primary" data-ga-action="next-turn">${S.turnIndex + 1 >= S.deck.length ? 'Voir le bilan' : 'Tour suivant'} <span class="arrow">→</span></button>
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
    <footer class="ao-footer">AGENCE ORBITE · jeu de stratégie fondé sur les transcripts NASA ARSET (Arset_program) · seed ${S.seed}</footer>
  </div>`;
}

function renderEnd() {
  const lost = S.trust <= 0;
  const trust = S.trust;
  const rank = lost ? 'D' : trust >= 85 ? 'S' : trust >= 70 ? 'A' : trust >= 50 ? 'B' : 'C';
  const rankTitle = {
    S: 'Mandat exemplaire', A: 'Agence fiable', B: 'Mandat correct', C: 'Mandat fragile', D: 'Confiance perdue',
  }[rank];
  return `<div class="ao-end-wrap">
    <div class="ao-report ${lost ? 'lost' : ''}">
      <span class="ao-eyebrow">${lost ? 'Mandat interrompu · Confiance à zéro' : 'Bilan de mandat · NASA ARSET'}</span>
      <h1>${lost ? 'La confiance a cédé' : 'Relevé de direction'}</h1>
      <p class="ao-lead small">${lost ? "Trop de crises ont été mal traitées ou impossibles à couvrir : l'agence a perdu la confiance du public." : `${S.deck.length} crises traversées. Voici le bilan de votre portefeuille de missions.`}</p>
      <div class="report-top">
        <div class="report-rank"><span>Rang</span><strong>${rank}</strong><em>${rankTitle}</em></div>
        <div class="report-stats">
          <div><span>Confiance</span><b>${trust}%</b></div>
          <div><span>Crédits restants</span><b>${S.credits}</b></div>
          <div><span>Crises réussies</span><b>${S.stats.strong}</b></div>
          <div><span>Erreurs</span><b>${S.stats.weak}</b></div>
          <div><span>Missions financées</span><b>${S.stats.bought}</b></div>
          <div><span>Capacité absente</span><b>${S.stats.missedCap}</b></div>
        </div>
      </div>
      <div class="report-recap">
        <span class="ao-eyebrow">Journal des crises</span>
        <div class="recap-list">
          ${S.history.map((h) => `<div class="recap-item ${h.kind}">
            <span class="recap-mark">${h.kind === 'strong' ? '✓' : '✕'}</span>
            <div class="recap-body">
              <b>${esc(h.title)}</b> <span class="recap-tag">${esc(h.tag)}</span>
              <p class="recap-choice">Votre réponse : ${esc(h.optText)} <em>(${h.trustDelta >= 0 ? '+' : ''}${h.trustDelta} confiance)</em></p>
              <p class="recap-fact">${esc(h.fact)}</p>
              ${h.kind === 'strong' ? '' : `<p class="recap-fix">Bonne réponse : ${esc(h.correctText)} <span>· ${esc(h.correctNeed)}</span></p>`}
            </div>
          </div>`).join('')}
        </div>
      </div>
      <div class="report-fleet">
        <span class="side-label">Flotte financée</span>
        <div class="fleet-chips">${S.fleet.length ? S.fleet.map((id) => `<span class="fleet-chip" style="--pc:${programById(id).color}"><i></i>${esc(programById(id).name)}</span>`).join('') : '<span class="fleet-empty">Aucune mission financée.</span>'}</div>
      </div>
      <div class="report-actions">
        <button class="btn primary big" data-ui="restart">Reprendre un mandat <span class="arrow">↻</span></button>
      </div>
    </div>
  </div>`;
}

function render() {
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
