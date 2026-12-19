/* SENTINEL RUN — moteur temps réel + interface. */

const app = document.getElementById('app');
const TARGET = GAME_META.target;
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
      acts.push({ id: `select-${sat.id}`, label: `Sélectionner ${sat.name}`, type: 'select' });
    }
  }
  if (S.selectedSat && availableSat(S.selectedSat)) {
    for (const alert of S.alerts) {
      acts.push({ id: `task-${alert.uid}`, label: `Tasker ${satById(S.selectedSat).name} sur ${scenarioById(alert.sid).title}`, type: 'task' });
    }
  }
  acts.push({ id: 'wait', label: 'Laisser passer le temps', type: 'wait', idle: true, input: { kind: 'time', everyMs: 1000 } });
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
      fail(`⏱ Alerte expirée : « ${sc.title} ». ${sc.fact}`);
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
        text: `✓ ${sat.name} → ${sc.title} : +${points} pts. ${sc.fact}`,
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
        text: `✕ ${sat.name} n'est pas adapté à « ${sc.title} ». ${sc.fact}`,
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
    if (cdLabel) cdLabel.textContent = cooling ? `RECHARGE ${(cd / 1000).toFixed(1)} s` : 'PRÊT';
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
    <div class="sr-hero">
      <div class="hero-radar" aria-hidden="true"><span></span><span></span><span></span><i></i></div>
      <span class="sr-eyebrow"><i class="live-dot"></i> ${esc(GAME_META.eyebrow)}</span>
      <h1>SENTINEL <span>RUN</span></h1>
      <div class="sr-tagline">${esc(GAME_META.tagline)}</div>
      <p class="sr-lead">${esc(GAME_META.lead)}</p>
      <p class="sr-sub">${esc(GAME_META.sub)}</p>
      <div class="sr-actions">
        <button class="btn primary big" data-ga-action="begin">Prendre le service <span class="arrow">→</span></button>
        <span class="sr-note">${TARGET} observations réussies · ~3 min · temps réel</span>
      </div>
    </div>
    <div class="sr-how">
      <div class="how-card"><span class="how-n">01</span><b>Lisez l'alerte</b><p>Chaque alerte décrit un besoin d'observation : thermique, radar, 10 m, hauteur d'eau…</p></div>
      <div class="how-card"><span class="how-n">02</span><b>Choisissez le satellite</b><p>Sélectionnez un capteur disponible dans la flotte. Chacun a ses forces et sa recharge.</p></div>
      <div class="how-card"><span class="how-n">03</span><b>Tenez la garde</b><p>Une erreur ou une alerte expirée coûte de la fiabilité. Objectif : ${TARGET} succès.</p></div>
    </div>
  </div>`;
}

function renderTopbar() {
  const relColor = S.reliability > 60 ? '#4ade80' : S.reliability > 30 ? '#fbbf24' : '#fb7185';
  return `<header class="sr-top">
    <div class="sr-brand"><span class="brand-dot"></span><div><b>SENTINEL RUN</b><small>Centre de veille Terre</small></div></div>
    <div class="sr-goal">
      <span class="goal-label">Observations</span>
      <div class="goal-dots">${Array.from({ length: S.target }, (_, i) => `<span class="${i < S.successes ? 'on' : ''}"></span>`).join('')}</div>
      <b class="goal-count">${S.successes}/${S.target}</b>
    </div>
    <div class="sr-scores">
      <div class="sr-stat"><span>Score</span><b>${S.score}</b></div>
      <div class="sr-stat"><span>Série</span><b>×${S.streak}</b></div>
      <div class="sr-reliability">
        <div class="rel-top"><span>Fiabilité</span><b style="color:${relColor}">${S.reliability}%</b></div>
        <div class="rel-bar"><i style="width:${S.reliability}%;background:${relColor}"></i></div>
      </div>
      <button class="icon-btn" data-ui="sound" title="${SOUND.muted ? 'Activer le son' : 'Couper le son'}" aria-label="Son">${SOUND.muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

function renderAlertCard(alert, slot) {
  const sc = scenarioById(alert.sid);
  const pct = Math.max(0, Math.min(100, (alert.timeLeft / alert.total) * 100));
  const sec = Math.max(0, Math.ceil(alert.timeLeft / 1000));
  const sat = S.selectedSat ? satById(S.selectedSat) : null;
  const taskBtn = sat
    ? `<button class="btn primary task-btn" data-ga-action="task-${alert.uid}">Tasker ${esc(sat.name)} <span class="arrow">→</span></button>`
    : `<button class="btn task-btn is-idle" disabled>Choisissez un satellite</button>`;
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
      <span class="needs-label">Cherche</span>
      ${sc.needs.map((n) => `<span class="need-chip">${esc(n)}</span>`).join('')}
    </div>
    <div class="alert-timer">
      <div class="alert-timer-head"><span>Fenêtre d'acquisition</span><b class="alert-sec">${sec} s</b></div>
      <div class="alert-timer-bar"><i class="alert-timer-fill" style="width:${pct}%"></i></div>
    </div>
    ${taskBtn}
  </article>`;
}

function renderEmptySlot(n) {
  return `<div class="alert-empty"><span class="empty-scan"></span><b>Secteur calme</b><small>Créneau 0${n} · balayage orbital en cours</small></div>`;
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
      <span class="sat-cd-label">${cooling ? `RECHARGE ${(cd / 1000).toFixed(1)} s` : 'PRÊT'}</span>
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
          <div><span class="sr-eyebrow">Secteurs en alerte</span><h2>File d'acquisition</h2></div>
          <div class="zone-hint">${S.selectedSat ? `Ciblez une alerte avec <b style="color:${satById(S.selectedSat).color}">${esc(satById(S.selectedSat).name)}</b>` : 'Sélectionnez un satellite dans la flotte'}</div>
        </div>
        <div class="alert-grid">
          ${slots.map((i) => (S.alerts[i] ? renderAlertCard(S.alerts[i], i) : renderEmptySlot(i + 1))).join('')}
        </div>
      </section>
      <aside class="radio-panel">
        <div class="radio-head"><span class="sr-eyebrow">Journal radio</span><span class="radio-wave">▮▮▮</span></div>
        ${fb ? `<div class="radio-feedback ${fb.kind}">${esc(fb.text)}</div>` : `<div class="radio-feedback idle">Aucune transmission pour l'instant. Les alertes arrivent toutes les 2 secondes environ.</div>`}
        <div class="radio-fleet">
          <span class="sr-eyebrow">Flotte</span>
          <ul>
            <li><b>MODIS</b> · quotidien, thermique, AOD</li>
            <li><b>Sentinel-1</b> · radar, nuages, InSAR</li>
            <li><b>Landsat 8</b> · 30 m, côtière, LST</li>
            <li><b>Sentinel-2</b> · 10 m, végétation</li>
            <li><b>GPM</b> · pluie 30 min · <b>SMAP</b> · humidité</li>
            <li><b>GEDI</b> · lidar 3D · <b>EMIT</b> · méthane</li>
            <li><b>Altimétrie</b> · hauteur d'eau</li>
          </ul>
        </div>
        <div class="radio-tip">Astuce : une recharge longue ne pardonne pas l'erreur. Lisez les besoins <em>Cherche</em>.</div>
      </aside>
    </main>
    <section class="dock">
      <div class="dock-head">
        <span class="sr-eyebrow">Flotte de satellites</span>
        <span class="dock-hint">Sélectionnez un capteur · il reste armé jusqu'à sa tâche</span>
      </div>
      <div class="sat-grid">${SATELLITES.map(renderSatCard).join('')}</div>
    </section>
    <footer class="sr-footer">SENTINEL RUN · données pédagogiques NASA ARSET (Arset_program) · seed ${S.seed}</footer>
  </div>`;
}

function renderEnd() {
  const won = S.phase === 'won';
  const rank = won ? (S.stats.errors === 0 && S.stats.missed === 0 ? 'S' : S.stats.errors + S.stats.missed <= 2 ? 'A' : 'B') : 'C';
  const rankTitle = { S: 'Pilote orbital', A: 'Analyste aguerri', B: 'Opérateur de garde', C: 'Garde interrompue' }[rank];
  return `<div class="sr-end-wrap">
    <div class="sr-report ${won ? 'won' : 'lost'}">
      <span class="sr-eyebrow">${won ? 'Garde terminée · Objectif atteint' : 'Fiabilité à zéro · Garde interrompue'}</span>
      <h1>${won ? 'Terre sous bonne garde' : 'La salle de contrôle sature'}</h1>
      <p class="sr-lead small">${won ? `${S.target} observations réussies. Voici votre relevé de service.` : `Vous avez tenu ${S.successes} observation${S.successes > 1 ? 's' : ''} sur ${S.target}. Rejouez pour consolider les réflexes capteur.`}</p>
      <div class="end-rank">
        <span>Rang</span><strong>${rank}</strong><em>${rankTitle}</em>
      </div>
      <div class="end-stats">
        <div><span>Score</span><b>${S.score}</b></div>
        <div><span>Observations</span><b>${S.successes}/${S.target}</b></div>
        <div><span>Erreurs de capteur</span><b>${S.stats.errors}</b></div>
        <div><span>Alertes expirées</span><b>${S.stats.missed}</b></div>
        <div><span>Meilleure série</span><b>×${S.bestStreak}</b></div>
        <div><span>Fiabilité</span><b>${S.reliability}%</b></div>
      </div>
      <div class="end-recap">
        <span class="sr-eyebrow">Relevé de garde</span>
        <div class="recap-list">
          ${S.log.length ? S.log.map((l) => `<div class="recap-row ${l.ok ? 'ok' : 'miss'}">
            <span class="recap-mark">${l.ok ? '✓' : '✕'}</span>
            <div><b>${esc(l.title)}</b> ${l.sat ? `· <em>${esc(l.sat)}</em>` : ''}<p>${esc(l.fact)}</p></div>
          </div>`).join('') : '<p class="muted">Aucune observation enregistrée.</p>'}
        </div>
      </div>
      <div class="end-actions">
        <button class="btn primary" data-ui="restart">Reprendre le service <span class="arrow">↻</span></button>
      </div>
    </div>
  </div>`;
}

function render() {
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
