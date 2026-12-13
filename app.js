/* Tomtens jorden-runt-resa – julquiz. Ren JavaScript, inga byggsteg. */
'use strict';

const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const AVATARS = ['🎅', '🤶', '🦌', '⛄', '🧝', '🎄', '🍪', '🎁', '🌟', '🐧', '🦉', '🔔'];
const MAX_PLAYERS = 8;

function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignorera */ } }
function ord(n) { const t = n % 100, o = n % 10; return n + ((o === 1 || o === 2) && t !== 11 && t !== 12 ? ':a' : ':e'); }

/* ================= Tillstånd ================= */
let S = { setup: null, lobby: null, joinAvatar: '🎅' };
let G = null;          // pågående spel (värd/storbild/turordning)
let ROLE = null;       // 'host' i mobilläget, 'client' för spelare

/* ================= Timer ================= */
let TIMER = null;
function timerHTML() { return '<div id="timer" class="timer"><span class="t-num"></span><span class="t-bar"><i></i></span></div>'; }
function startTimer(sec, onEnd) {
  stopTimer();
  if (!sec || sec <= 0) return;
  TIMER = { end: Date.now() + sec * 1000, sec, onEnd, iv: setInterval(tick, 200) };
  tick();
}
function tick() {
  if (!TIMER) return;
  const left = Math.max(0, (TIMER.end - Date.now()) / 1000);
  const el = $('#timer');
  if (el) {
    el.querySelector('.t-num').textContent = Math.ceil(left);
    el.querySelector('.t-bar i').style.width = (100 * left / TIMER.sec) + '%';
    el.classList.toggle('low', left <= 5);
  }
  if (left <= 0) { const f = TIMER.onEnd; stopTimer(); if (f) f(); }
}
function stopTimer() { if (TIMER) { clearInterval(TIMER.iv); TIMER = null; } }
function timeLeft() { return TIMER ? Math.max(0, (TIMER.end - Date.now()) / 1000) : null; }

/* ================= Små UI-hjälpare ================= */
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2800);
  setTimeout(() => t.remove(), 3400);
}
function modal(html) {
  closeModal();
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="m-box">${html}<button class="btn ghost" data-act="m-close">Avbryt</button></div>`;
  document.body.appendChild(m);
}
function closeModal() { document.querySelectorAll('.modal').forEach(m => m.remove()); }

function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  const cols = ['#e63946', '#f4c430', '#2a9d8f', '#ffffff', '#e76f51', '#8ecae6'];
  for (let i = 0; i < 140; i++) {
    const c = document.createElement('i');
    c.style.left = Math.random() * 100 + '%';
    c.style.background = cols[i % cols.length];
    c.style.animationDelay = (Math.random() * 1.5) + 's';
    c.style.animationDuration = (2.5 + Math.random() * 2.5) + 's';
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(c);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 7000);
}

function makeSnow() {
  const s = $('#snow');
  if (!s || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let h = '';
  for (let i = 0; i < 45; i++) {
    const size = 2 + Math.random() * 5;
    h += `<i style="left:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-duration:${8 + Math.random() * 12}s;animation-delay:-${Math.random() * 20}s;opacity:${0.3 + Math.random() * 0.6}"></i>`;
  }
  s.innerHTML = h;
}

function routeHTML(active) {
  const pts = [{ icon: '🏔️', sub: 'Nordpolen' }, ...STOPS, { icon: '🎄', sub: 'Hemma' }];
  return '<div class="route">' + pts.map((p, i) => {
    const idx = i - 1;
    let cls = '';
    if (active >= 0) cls = idx < active ? 'done' : (idx === active ? 'here' : '');
    return `<div class="rp ${cls}"><span class="ri">${p.icon}</span><small>${p.sub}</small></div>`;
  }).join('<span class="rl"></span>') + '</div>';
}

/* ================= Frågor och poäng ================= */
function buildQuestions(perStop) {
  const qs = [];
  for (const st of STOPS) {
    const pick = shuffle(BANK[st.id]).slice(0, perStop);
    if (st.id === 'historia') pick.sort((a, b) => a.year - b.year);
    for (const q of pick) {
      const order = shuffle([0, 1, 2, 3, 4]);
      qs.push(Object.assign({}, q, { stop: st.id, opts: order.map(i => q.opts[i]), correct: order.indexOf(0) }));
    }
  }
  return qs;
}
const cur = () => G.qs[G.qi];
const stopIndex = qi => Math.floor(qi / G.perStop);
function optText(q, i) { return q.type === 'flagpick' ? FLAG_NAMES[q.opts[i]] : q.opts[i]; }

function scoreAnswer(q, a) {
  if (!a || a.opt !== q.correct) return 0;
  let p = q.type === 'clues' ? (3 - (a.clue || 0)) * 100 : 100;
  if (a.timeLeft != null && a.limit) p += Math.round(50 * a.timeLeft / a.limit);
  if (a.double) p *= 2;
  return p;
}

function ranking(players) {
  const s = players.slice().sort((a, b) => b.score - a.score);
  let rank = 0, last = null;
  return s.map((p, i) => { if (p.score !== last) { rank = i + 1; last = p.score; } return { p, rank }; });
}

/* Själva frågan – används av alla lägen */
function qBody(q, o) {
  o = o || {};
  const clue = o.clue || 0, hidden = o.hidden || [];
  let top = '';
  if (q.type === 'flag') top = `<div class="bigflag">${flagSVG(q.flag)}</div>`;
  if (q.type === 'clues') {
    top = '<ol class="clues">' + [0, 1, 2].map(i =>
      (i <= clue && q.clues && q.clues[i])
        ? `<li class="clue"><span class="cp">${(3 - i) * 100} p</span>${esc(q.clues[i])}</li>`
        : `<li class="clue locked"><span class="cp">${(3 - i) * 100} p</span>🔒 Ledtråd ${i + 1}</li>`).join('') + '</ol>';
  }
  const opts = q.opts.map((t, i) => {
    const cls = ['opt'];
    if (hidden.includes(i)) cls.push('gone');
    if (o.selected === i) cls.push('on');
    if (o.reveal != null) cls.push(i === o.reveal ? 'correct' : 'dim');
    const content = q.type === 'flagpick' ? `<span class="optflag">${flagSVG(t)}</span>` : `<span class="ot">${esc(t)}</span>`;
    const clickable = o.act && !hidden.includes(i) && !o.disabled;
    return clickable
      ? `<button class="${cls.join(' ')}" data-act="${o.act}" data-o="${i}"><span class="ol">${LETTERS[i]}</span>${content}</button>`
      : `<div class="${cls.join(' ')}"><span class="ol">${LETTERS[i]}</span>${content}</div>`;
  }).join('');
  return `${top}<h2 class="qtext">${esc(q.q)}</h2><div class="opts ${q.type === 'flagpick' ? 'flaggrid' : ''}">${opts}</div>`;
}

function qHeader() {
  const st = STOPS[stopIndex(G.qi)];
  const inStop = G.qi % G.perStop + 1;
  const pct = 100 * G.qi / G.qs.length;
  return `<div class="qhead"><span class="pill">${st.icon} ${st.sub}</span>
    <span class="qcount">Fråga ${inStop}/${G.perStop} · totalt ${G.qi + 1}/${G.qs.length}</span>
    <div class="sledbar"><i style="width:${pct}%"></i><span class="sl" style="left:${pct}%">🛷</span></div></div>`;
}

/* ================= Startsida ================= */
let installPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; const b = $('#installbtn'); if (b) b.hidden = false; });

function renderHome() {
  stopTimer(); G = null; ROLE = null; closeModal();
  document.querySelectorAll('.confetti').forEach(c => c.remove());
  app.innerHTML = `
  <section class="home">
    <div class="hero">
      <div class="sled" aria-hidden="true">🦌🦌🛷</div>
      <h1>Tomtens jorden-runt-resa</h1>
      <p class="lead">En julquiz i fem stopp – flaggor, huvudstäder, matte, kända personer och historia. Hjälp tomten att leverera alla paket!</p>
    </div>
    ${routeHTML(-1)}
    <h2 class="center">Välj spelläge</h2>
    <div class="modes">
      <button class="mode" data-act="setup" data-mode="storbild"><span class="m-ico">📺</span><b>Storbild</b><span>Frågan visas på tv:n. En spelledare klickar in allas svar. Fungerar utan internet.</span></button>
      <button class="mode" data-act="setup" data-mode="tur"><span class="m-ico">📱</span><b>Turordning</b><span>En telefon eller platta går runt – var och en svarar i hemlighet.</span></button>
      <button class="mode" data-act="setup" data-mode="mobil"><span class="m-ico">📡</span><b>Egen mobil – värd</b><span>Tv:n visar frågan och alla svarar i sin egen mobil via en rumskod.</span></button>
      <button class="mode alt" data-act="join-form"><span class="m-ico">🙋</span><b>Gå med i ett spel</b><span>Har du fått en rumskod? Anslut här.</span></button>
    </div>
    <details class="rules"><summary>Regler och poäng</summary>
      <ul>
        <li>Resan har fem stopp. Varje spel slumpar fram 1–5 frågor per stopp (högst 25) ur en bank på över 90 frågor.</li>
        <li>Rätt svar ger <b>100 p</b>. På <i>Vem är jag?</i> ger rätt svar 300, 200 eller 100 p beroende på hur många ledtrådar som visats.</li>
        <li>Med timer i lägena Turordning och Egen mobil får snabba svar upp till <b>50 p</b> i tidsbonus.</li>
        <li>Jokrar (en av varje per spelare): 🎁 <b>Dubbla poäng</b> på en fråga (alla lägen), ✂️ <b>50/50</b> tar bort två fel svar och ❄️ <b>Frys</b> ger en motståndare halva tiden på nästa fråga (Turordning och Egen mobil).</li>
        <li>Upp till 8 spelare. I slutet blir det prispall och diplom att skriva ut.</li>
      </ul>
    </details>
    <button id="installbtn" class="btn ghost" data-act="install" ${installPrompt ? '' : 'hidden'}>📲 Installera som app</button>
  </section>`;
}

/* ================= Inställningar ================= */
function defaultSetup(mode) {
  const saved = lsGet('jq-players');
  return {
    mode, perStop: mode === 'tur' ? 3 : 5, limit: mode === 'storbild' ? 0 : 30, jokers: true,
    players: mode === 'mobil' ? [] :
      (Array.isArray(saved) && saved.length ? saved.slice(0, MAX_PLAYERS) : [{ name: '', avatar: '🎅' }, { name: '', avatar: '🤶' }])
  };
}
function summaryHint() {
  const s = S.setup, n = s.perStop * 5;
  let t = `${n} frågor totalt, ${s.perStop} per stopp.`;
  if (s.mode === 'tur') t += ' Tips: i turordning blir det många överlämningar med många spelare – 2–3 frågor per stopp är lagom.';
  if (s.mode === 'storbild') t += ' Timern i storbild är bara en klocka på skärmen – spelledaren avgör.';
  return t;
}
function canStart() {
  const s = S.setup;
  if (s.mode === 'mobil') return HOST.players.length > 0;
  return s.players.length > 0;
}
function renderSetup() {
  const s = S.setup, m = s.mode;
  const title = { storbild: '📺 Storbild', tur: '📱 Turordning', mobil: '📡 Egen mobil – värd' }[m];
  let players;
  if (m !== 'mobil') {
    players = `<h3>Spelare (${s.players.length}/${MAX_PLAYERS})</h3><div class="plist">` + s.players.map((p, i) => `
      <div class="prow"><button class="av" data-act="av-cycle" data-i="${i}" title="Byt figur" aria-label="Byt figur">${p.avatar}</button>
      <input data-bind="pname" data-i="${i}" maxlength="16" placeholder="Spelare ${i + 1}" value="${esc(p.name)}" aria-label="Namn på spelare ${i + 1}">
      <button class="x" data-act="p-del" data-i="${i}" aria-label="Ta bort spelare">✕</button></div>`).join('') + '</div>' +
      (s.players.length < MAX_PLAYERS ? '<button class="btn ghost" data-act="p-add">+ Lägg till spelare</button>' : '');
  } else {
    players = `<div id="lobby">${lobbyInner()}</div>`;
  }
  app.innerHTML = `<section class="setup card">
    <div class="top"><button class="btn ghost small" data-act="home">← Tillbaka</button><h2>${title}</h2></div>
    ${players}
    <h3>Inställningar</h3>
    <div class="settings">
      <label>Frågor per stopp <select data-bind="perStop">${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${n === s.perStop ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Tid per fråga <select data-bind="limit">${[[0, 'Ingen timer'], [20, '20 s'], [30, '30 s'], [45, '45 s'], [60, '60 s']].map(([v, t]) => `<option value="${v}" ${v === s.limit ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="chk"><input type="checkbox" data-bind="jokers" ${s.jokers ? 'checked' : ''}> Jokrar</label>
    </div>
    <p class="hint" id="sumhint">${summaryHint()}</p>
    <button class="btn big" id="startbtn" data-act="start" ${canStart() ? '' : 'disabled'}>Starta resan 🛷</button>
  </section>`;
}

/* ================= Spelstart och flöde ================= */
function startGame() {
  const s = S.setup;
  let players;
  if (s.mode === 'mobil') {
    players = HOST.players;
  } else {
    lsSet('jq-players', s.players);
    players = s.players.map((p, i) => ({ id: 'p' + i, name: (p.name || '').trim() || `Spelare ${i + 1}`, avatar: p.avatar }));
  }
  players.forEach(p => {
    p.score = 0; p.frozen = false; p.history = [];
    p.jokers = { double: s.jokers, fifty: s.jokers && s.mode !== 'storbild', freeze: s.jokers && s.mode !== 'storbild' && s.limit > 0 };
  });
  G = { mode: s.mode, players, qs: buildQuestions(s.perStop), perStop: s.perStop, limit: s.limit, jokersOn: s.jokers, qi: 0 };
  showStop();
}

function showStop() {
  stopTimer(); closeModal();
  G.phase = 'stop';
  const si = stopIndex(G.qi), st = STOPS[si];
  app.innerHTML = `<section class="stopintro card">
    ${routeHTML(si)}
    <div class="stop-ico">${st.icon}</div>
    <p class="kicker">Stopp ${si + 1} av 5 · ${st.sub}</p>
    <h2>${st.title}</h2>
    <p class="lead">${st.intro}</p>
    <p class="hint">${st.rule}</p>
    <button class="btn big" data-act="q-start">Kör! ${G.perStop} ${G.perStop === 1 ? 'fråga' : 'frågor'}</button>
  </section>`;
  if (G.mode === 'mobil') HOST.broadcast({ t: 'stop', icon: st.icon, title: st.title, sub: st.sub, n: si + 1 });
}

function startQuestion() {
  closeModal();
  G.phase = 'question'; G.answers = {}; G.clue = 0; G.dbl = {}; G.hidden = {};
  if (G.mode === 'storbild') {
    renderSB();
    startTimer(G.limit, () => toast('⏰ Tiden är ute!'));
  } else if (G.mode === 'tur') {
    G.turn = 0; renderHandover();
  } else {
    hostStartQuestion();
  }
}

function doReveal() {
  if (G.phase !== 'question') return;
  stopTimer(); closeModal();
  if (G.mode === 'mobil') hostStopQ();
  const q = cur();
  G.phase = 'reveal';
  const res = G.players.map(p => {
    const a = G.answers[p.id];
    if (G.mode === 'storbild' && G.dbl[p.id]) { p.jokers.double = false; if (a) a.double = true; }
    const pts = scoreAnswer(q, a);
    p.score += pts;
    p.history.push({ stop: q.stop, ok: !!(a && a.opt === q.correct), pts });
    return { p, a, pts };
  });
  const isLastInStop = (G.qi + 1) % G.perStop === 0;
  const isLast = G.qi + 1 >= G.qs.length;
  app.innerHTML = `<section class="qscreen reveal">
    ${qHeader()}
    <div class="qwrap">${qBody(q, { clue: 2, reveal: q.correct })}</div>
    <div class="info">💡 ${esc(q.info || '')}</div>
    <div class="results">${res.map(({ p, a, pts }) => {
      let r;
      if (!a) r = '<span class="r-none">– inget svar</span>';
      else if (a.opt === q.correct) r = `<span class="r-ok">✅ ${LETTERS[a.opt]} · +${pts} p${a.double ? ' 🎁' : ''}</span>`;
      else r = `<span class="r-bad">❌ ${LETTERS[a.opt]}${a.double ? ' 🎁' : ''}</span>`;
      return `<div class="res"><span class="who">${p.avatar} ${esc(p.name)}</span>${r}<span class="sc">${p.score} p</span></div>`;
    }).join('')}</div>
    <button class="btn big gold" data-act="next">${isLast ? 'Till prisutdelningen 🏆' : isLastInStop ? 'Se ställningen' : 'Nästa fråga →'}</button>
  </section>`;
  if (G.mode === 'mobil') {
    const rk = ranking(G.players);
    res.forEach(({ p, a, pts }) => HOST.send(p.id, {
      t: 'reveal', ok: !!(a && a.opt === q.correct), answered: a ? a.opt : null, pts,
      correct: q.correct, correctText: optText(q, q.correct), info: q.info || '',
      score: p.score, rank: rk.find(x => x.p === p).rank, n: G.players.length
    }));
  }
}

function nextQ() {
  const prev = stopIndex(G.qi);
  G.qi++;
  if (G.qi >= G.qs.length) return showFinal();
  if (stopIndex(G.qi) !== prev) return showStandings(prev);
  startQuestion();
}

function standingsList() {
  return '<ol class="standing">' + ranking(G.players).map(({ p, rank }) =>
    `<li><span class="rk">${rank}</span><span class="who">${p.avatar} ${esc(p.name)}</span><span class="sc">${p.score} p</span></li>`).join('') + '</ol>';
}
function showStandings(stopDone) {
  G.phase = 'standings';
  app.innerHTML = `<section class="card standings">
    ${routeHTML(stopDone + 1)}
    <p class="kicker">Paketen levererade!</p>
    <h2>Ställning efter stopp ${stopDone + 1}: ${STOPS[stopDone].sub}</h2>
    ${standingsList()}
    <button class="btn big" data-act="to-stop">Vidare till nästa stopp 🛷</button>
  </section>`;
  if (G.mode === 'mobil') {
    ranking(G.players).forEach(({ p, rank }) => HOST.send(p.id, { t: 'standings', rank, score: p.score, n: G.players.length, stop: STOPS[stopDone].sub }));
  }
}

function showFinal() {
  stopTimer(); closeModal();
  G.phase = 'final';
  const r = ranking(G.players);
  const podium = [r[1], r[0], r[2]].map((x, i) => x ? `<div class="pod p${[2, 1, 3][i]}">
      <div class="pav">${x.p.avatar}</div><div class="pname">${esc(x.p.name)}</div><div class="psc">${x.p.score} p</div>
      <div class="block">${x.rank}</div></div>` : '<div class="pod empty"></div>').join('');
  app.innerHTML = `<section class="card final">
    ${routeHTML(5)}
    <p class="kicker">Alla paket är levererade – God jul!</p>
    <h2>🏆 Prisutdelning</h2>
    <div class="podium">${podium}</div>
    ${standingsList()}
    <div class="row">
      <button class="btn gold" data-act="print">🖨️ Skriv ut diplom</button>
      <button class="btn" data-act="again">🔁 Spela igen med samma spelare</button>
      <button class="btn ghost" data-act="home">Till start</button>
    </div>
  </section>`;
  confetti();
  if (G.mode === 'mobil') {
    const list = r.map(({ p, rank }) => ({ name: p.name, avatar: p.avatar, score: p.score, rank }));
    r.forEach(({ p, rank }) => HOST.send(p.id, { t: 'final', rank, score: p.score, list }));
  }
}

function printDiplomas() {
  const r = ranking(G.players), year = new Date().getFullYear();
  $('#print').innerHTML = r.map(({ p, rank }) => `<div class="diploma"><div class="d-in">
    <p class="d-k">✦ Diplom ✦</p>
    <div class="d-av">${p.avatar}</div>
    <h1>${esc(p.name)}</h1>
    <p>har hjälpt tomten på jorden-runt-resan ${year} och kom på</p>
    <div class="d-rank">${ord(rank)} plats</div>
    <p>med <b>${p.score}</b> poäng</p>
    <p class="d-f">Tomtens jorden-runt-resa · Julquiz</p></div></div>`).join('');
  window.print();
}

/* ================= Läge: Storbild ================= */
function sbRow(p) {
  const a = G.answers[p.id], q = cur();
  const letters = LETTERS.map((L, i) => {
    const on = a && a.opt === i;
    return `<button class="lt ${on ? 'on' : ''}" data-act="sb-ans" data-p="${p.id}" data-o="${i}" aria-label="${esc(p.name)} svarar ${L}">${L}${on && q.type === 'clues' ? `<sup>${(3 - a.clue) * 100}</sup>` : ''}</button>`;
  }).join('');
  const dbl = G.jokersOn ? `<button class="jk ${G.dbl[p.id] ? 'on' : ''}" data-act="sb-dbl" data-p="${p.id}" ${(!p.jokers.double && !G.dbl[p.id]) ? 'disabled' : ''} title="Dubbla poäng">🎁 2×</button>` : '';
  return `<div class="sbrow"><span class="who">${p.avatar} ${esc(p.name)}</span><span class="letters">${letters}</span>${dbl}</div>`;
}
function renderSB() {
  const q = cur();
  app.innerHTML = `<section class="qscreen">
    ${qHeader()}
    <div class="qwrap">${qBody(q, { clue: G.clue })}</div>
    <div class="controls">${G.limit ? timerHTML() : ''}
      ${q.type === 'clues' && G.clue < 2 ? `<button class="btn" data-act="clue-next">Visa nästa ledtråd (${(2 - G.clue) * 100} p)</button>` : ''}
      <button class="btn gold" data-act="reveal">Visa rätt svar</button></div>
    <div class="sbpanel" id="sbpanel">${G.players.map(sbRow).join('')}</div>
    <p class="hint">Spelledaren klickar på bokstaven som varje spelare svarar.${q.type === 'clues' ? ' Svaret får poäng efter den ledtråd som visas när det registreras.' : ''}</p>
  </section>`;
  tick();
}
function refreshSB() { const el = $('#sbpanel'); if (el) el.innerHTML = G.players.map(sbRow).join(''); }

/* ================= Läge: Turordning ================= */
function renderHandover(saved) {
  stopTimer();
  const p = G.players[G.turn];
  app.innerHTML = `<section class="handover card">
    ${qHeader()}
    ${saved ? '<p class="saved">✔ Svaret är sparat</p>' : ''}
    <div class="big-av">${p.avatar}</div>
    <h2>${esc(p.name)}s tur</h2>
    <p class="lead">Lämna över enheten till ${esc(p.name)}. Ingen tjuvtitt! 🙈</p>
    ${p.frozen && G.limit ? '<p class="warn">❄️ Du är frusen – bara halva tiden på den här frågan!</p>' : ''}
    <button class="btn big" data-act="tur-show">Jag är ${esc(p.name)} – visa frågan</button>
  </section>`;
}
function turShow() {
  const p = G.players[G.turn];
  G.t = { clue: 0, hidden: [], double: false, limit: G.limit ? (p.frozen ? Math.round(G.limit / 2) : G.limit) : 0 };
  p.frozen = false;
  renderTurQ();
  startTimer(G.t.limit, () => turAnswer(null));
}
function jokerBar(j, st) {
  if (!G.jokersOn) return '';
  return `<div class="jokers">
    <button class="jk" data-act="jk-fifty" ${j.fifty && !st.hidden.length ? '' : 'disabled'}>✂️ 50/50</button>
    <button class="jk ${st.double ? 'on' : ''}" data-act="jk-double" ${j.double || st.double ? '' : 'disabled'}>🎁 2×</button>
    ${G.limit ? `<button class="jk" data-act="jk-freeze" ${j.freeze ? '' : 'disabled'}>❄️ Frys</button>` : ''}
  </div>`;
}
function renderTurQ() {
  const p = G.players[G.turn], q = cur(), t = G.t;
  app.innerHTML = `<section class="qscreen">
    ${qHeader()}
    <p class="whoturn">${p.avatar} ${esc(p.name)} svarar</p>
    <div class="qwrap">${qBody(q, { clue: t.clue, hidden: t.hidden, act: 'tur-ans' })}</div>
    <div class="controls">${t.limit ? timerHTML() : ''}
      ${q.type === 'clues' && t.clue < 2 ? `<button class="btn" data-act="tur-clue">Visa nästa ledtråd (sänker till ${(2 - t.clue) * 100} p)</button>` : ''}</div>
    ${jokerBar(p.jokers, t)}
  </section>`;
  tick();
}
function pickFifty(q) { return shuffle([0, 1, 2, 3, 4].filter(i => i !== q.correct)).slice(0, 2); }
function turAnswer(o) {
  const p = G.players[G.turn], t = G.t;
  const tl = timeLeft();
  stopTimer(); closeModal();
  if (o != null) G.answers[p.id] = { opt: o, clue: t.clue, double: t.double, timeLeft: t.limit ? tl : null, limit: t.limit };
  else toast(`⏰ Tiden är ute för ${p.name}!`);
  G.turn++;
  if (G.turn < G.players.length) renderHandover(true);
  else {
    app.innerHTML = `<section class="handover card">${qHeader()}<p class="saved">✔ Alla har svarat</p>
      <div class="big-av">🎁</div><h2>Dags för facit!</h2><p class="lead">Samla alla runt skärmen.</p>
      <button class="btn big gold" data-act="reveal">Visa rätt svar</button></section>`;
  }
}

/* ================= Läge: Egen mobil – VÄRD ================= */
const HOST = {
  peer: null, code: null, conns: {}, players: [],
  send(pid, msg) { const c = this.conns[pid]; if (c && c.open) { try { c.send(msg); } catch (e) { /* tyst */ } } },
  broadcast(msg) { Object.keys(this.conns).forEach(pid => this.send(pid, msg)); },
  reset() { try { if (this.peer) this.peer.destroy(); } catch (e) { /* tyst */ } this.peer = null; this.code = null; this.conns = {}; this.players = []; }
};
function joinURL() { return location.href.split('#')[0] + '#join=' + HOST.code; }
function lobbyInner() {
  const L = S.lobby || {};
  if (L.status === 'error') return `<div class="lobby err"><p>⚠️ ${esc(L.err)}</p><button class="btn" data-act="host-retry">Försök igen</button></div>`;
  if (L.status !== 'open') return '<div class="lobby"><p class="lead">⏳ Skapar rum…</p></div>';
  const qr = NET.qrSVG(joinURL());
  const pl = HOST.players.map(p => `<li class="${p.online === false ? 'off' : ''}">${p.avatar} ${esc(p.name)} <button class="x" data-act="kick" data-p="${esc(p.id)}" aria-label="Ta bort">✕</button></li>`).join('');
  return `<div class="lobby">
    <div class="codebox">
      <div><p class="kicker">Rumskod</p><div class="code">${HOST.code}</div>
      <p class="hint">Öppna <b>${esc(location.host + location.pathname)}</b> i mobilen, välj <i>Gå med i ett spel</i> och skriv koden – eller skanna QR-koden.</p></div>
      ${qr ? `<div class="qr">${qr}</div>` : ''}
    </div>
    <h3>Anslutna spelare (${HOST.players.length}/${MAX_PLAYERS})</h3>
    <ul class="joined">${pl || '<li class="wait">Väntar på spelare…</li>'}</ul>
  </div>`;
}
function refreshLobby() {
  if (G || !S.setup || S.setup.mode !== 'mobil') return;
  const l = $('#lobby'); if (l) l.innerHTML = lobbyInner();
  const b = $('#startbtn'); if (b) b.disabled = !canStart();
}
async function hostOpen() {
  ROLE = 'host';
  S.lobby = { status: 'loading' };
  renderSetup();
  try { await NET.load(); } catch (e) {
    S.lobby = { status: 'error', err: 'Kunde inte ladda anslutningsbiblioteket. Kontrollera att enheten har internet.' };
    refreshLobby(); return;
  }
  createHostPeer(0);
}
function createHostPeer(tries) {
  const code = NET.makeCode();
  const peer = new Peer(PEER_PREFIX + code, { debug: 0 });
  peer.on('open', () => {
    HOST.peer = peer; HOST.code = code;
    S.lobby = { status: 'open' }; refreshLobby();
    NET.loadQR().then(refreshLobby).catch(() => {});
  });
  peer.on('error', err => {
    if (err.type === 'unavailable-id' && tries < 5) { peer.destroy(); createHostPeer(tries + 1); return; }
    if (err.type === 'peer-unavailable') return; // en spelare som försvann – ofarligt
    if (!HOST.peer) { S.lobby = { status: 'error', err: 'Anslutningsfel (' + (err.type || err.message) + ').' }; refreshLobby(); }
    else toast('⚠️ Nätverksstörning: ' + (err.type || ''));
  });
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { /* tyst */ } });
  peer.on('connection', conn => {
    conn.on('data', d => hostOnData(conn, d));
    conn.on('close', () => hostOnClose(conn));
  });
}
function hostOnClose(conn) {
  const p = HOST.players.find(x => x.id === conn.pid);
  if (p && HOST.conns[p.id] === conn) { p.online = false; delete HOST.conns[p.id]; }
  refreshLobby(); if (G && G.phase === 'question') refreshAnswered();
}
function hostOnData(conn, d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'join') {
    const pid = String(d.pid || '').slice(0, 40);
    if (!pid) return;
    let p = HOST.players.find(x => x.id === pid);
    if (!p) {
      if (G) { conn.send({ t: 'deny', msg: 'Spelet har redan startat.' }); return; }
      if (HOST.players.length >= MAX_PLAYERS) { conn.send({ t: 'deny', msg: 'Rummet är fullt (max 8 spelare).' }); return; }
      p = { id: pid, name: String(d.name || 'Spelare').slice(0, 16), avatar: AVATARS.includes(d.avatar) ? d.avatar : '🎅' };
      HOST.players.push(p);
    }
    p.online = true;
    const old = HOST.conns[pid];
    if (old && old !== conn) { try { old.close(); } catch (e) { /* tyst */ } }
    HOST.conns[pid] = conn; conn.pid = pid;
    conn.send({ t: 'welcome', you: { id: p.id, name: p.name, avatar: p.avatar } });
    if (!G) refreshLobby();
    else {
      if (G.phase === 'question') { HOST.send(pid, qMsg(p)); refreshAnswered(); }
      else if (G.phase === 'stop') { const st = STOPS[stopIndex(G.qi)]; HOST.send(pid, { t: 'stop', icon: st.icon, title: st.title, sub: st.sub, n: stopIndex(G.qi) + 1 }); }
      else HOST.send(pid, { t: 'wait', msg: 'Du är tillbaka! Nästa fråga kommer strax.' });
    }
    return;
  }
  if (!G || !conn.pid) return;
  const p = G.players.find(x => x.id === conn.pid);
  if (!p) return;
  if (d.t === 'answer') hostAnswer(p, d);
  if (d.t === 'joker') hostJoker(p, d);
}
function qMsg(p) {
  const q = cur(), st = STOPS[stopIndex(G.qi)];
  const a = G.answers[p.id];
  return {
    t: 'q', n: G.qi + 1, total: G.qs.length, icon: st.icon, sub: st.sub,
    type: q.type || 'text', q: q.q, flag: q.flag || null, opts: q.opts,
    clues: q.type === 'clues' ? q.clues.slice(0, G.clue + 1) : null, clue: G.clue,
    limit: p.qlimit, remaining: p.qlimit ? Math.max(0, (p.qdead - Date.now()) / 1000) : 0,
    jokers: G.jokersOn ? Object.assign({}, p.jokers) : null, timerOn: !!G.limit,
    players: G.players.filter(x => x.id !== p.id).map(x => ({ id: x.id, name: x.name, avatar: x.avatar })),
    frozen: !!(G.limit && p.qlimit < G.limit), answered: a ? a.opt : null, hidden: G.hidden[p.id] || [], score: p.score
  };
}
function hostStartQuestion() {
  const q = cur(), now = Date.now();
  G.qStart = now;
  G.players.forEach(p => {
    p.qlimit = G.limit ? (p.frozen ? Math.round(G.limit / 2) : G.limit) : 0;
    p.frozen = false;
    p.qdead = p.qlimit ? now + p.qlimit * 1000 : Infinity;
  });
  renderHostQ();
  startTimer(G.limit, () => doReveal());
  G.clueTimers = [];
  if (q.type === 'clues' && G.limit) {
    G.clueTimers.push(setTimeout(() => hostClue(1), G.limit * 1000 / 3), setTimeout(() => hostClue(2), G.limit * 2000 / 3));
  }
  G.players.forEach(p => HOST.send(p.id, qMsg(p)));
  G.watch = setInterval(hostCheckDone, 400);
}
function hostStopQ() { clearInterval(G.watch); (G.clueTimers || []).forEach(clearTimeout); }
function hostClue(n) {
  if (G.phase !== 'question' || G.clue >= n) return;
  G.clue = n; renderHostQ();
  HOST.broadcast({ t: 'clue', clues: cur().clues.slice(0, n + 1), clue: n });
}
function hostCheckDone() {
  if (G.phase !== 'question' || G.revealing) return;
  const now = Date.now();
  const anyAnswer = G.players.some(p => G.answers[p.id]);
  const done = G.players.every(p => G.answers[p.id] || now > p.qdead || p.online === false);
  if (done && anyAnswer) { G.revealing = true; setTimeout(() => { G.revealing = false; doReveal(); }, 900); }
}
function hostAnswer(p, d) {
  if (G.phase !== 'question' || G.answers[p.id]) return;
  const now = Date.now();
  if (now > p.qdead + 1500) return;
  const o = Number(d.opt);
  if (!(o >= 0 && o <= 4)) return;
  let dbl = false;
  if (d.double && p.jokers.double) { dbl = true; p.jokers.double = false; }
  G.answers[p.id] = { opt: o, clue: G.clue, double: dbl, timeLeft: p.qlimit ? Math.max(0, (p.qdead - now) / 1000) : null, limit: p.qlimit };
  refreshAnswered();
}
function hostJoker(p, d) {
  if (G.phase !== 'question') return;
  if (d.j === 'fifty' && p.jokers.fifty && !G.answers[p.id]) {
    p.jokers.fifty = false;
    G.hidden[p.id] = pickFifty(cur());
    HOST.send(p.id, { t: 'fifty', hide: G.hidden[p.id] });
  }
  if (d.j === 'freeze' && p.jokers.freeze) {
    const target = G.players.find(x => x.id === d.target && x.id !== p.id);
    if (!target) return;
    p.jokers.freeze = false; target.frozen = true;
    HOST.send(target.id, { t: 'toast', msg: `❄️ ${p.name} frös dig! Halva tiden på nästa fråga.` });
    HOST.send(p.id, { t: 'toast', msg: `❄️ Du frös ${target.name}!` });
    toast(`❄️ ${p.avatar} ${p.name} frös ${target.avatar} ${target.name}!`);
  }
}
function answeredHTML() {
  return G.players.map(p => {
    const st = G.answers[p.id] ? 'done' : (p.online === false ? 'off' : 'wait');
    const ic = st === 'done' ? '✔' : st === 'off' ? '📴' : '…';
    return `<span class="ans ${st}">${p.avatar} ${esc(p.name)} <b>${ic}</b></span>`;
  }).join('');
}
function refreshAnswered() { const el = $('#answered'); if (el) el.innerHTML = answeredHTML(); }
function renderHostQ() {
  const q = cur();
  app.innerHTML = `<section class="qscreen">
    ${qHeader()}
    <div class="qwrap">${qBody(q, { clue: G.clue })}</div>
    <div class="controls">${G.limit ? timerHTML() : ''}
      ${q.type === 'clues' && G.clue < 2 ? `<button class="btn" data-act="host-clue">Visa nästa ledtråd</button>` : ''}
      <button class="btn gold" data-act="reveal">Visa rätt svar</button></div>
    <div class="answered" id="answered">${answeredHTML()}</div>
    <p class="hint">Svara i mobilen! Rumskod: <b>${HOST.code}</b></p>
  </section>`;
  tick();
}

/* ================= Läge: Egen mobil – SPELARE ================= */
const CLIENT = { peer: null, conn: null, me: null, q: null, dbl: false, code: '' };
function clientPid() {
  try {
    let id = sessionStorage.getItem('jq-pid');
    if (!id) { id = 'u' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem('jq-pid', id); }
    return id;
  } catch (e) { return CLIENT.pid || (CLIENT.pid = 'u' + Math.random().toString(36).slice(2, 10)); }
}
function renderJoinForm(err, code) {
  ROLE = 'client';
  const saved = lsGet('jq-me') || {};
  if (saved.avatar && !S.joinTouched) S.joinAvatar = saved.avatar;
  app.innerHTML = `<section class="card join">
    <div class="top"><button class="btn ghost small" data-act="home">← Tillbaka</button><h2>🙋 Gå med i ett spel</h2></div>
    ${err ? `<p class="warn">⚠️ ${esc(err)}</p>` : ''}
    <label>Rumskod <input id="j-code" maxlength="4" autocapitalize="characters" autocomplete="off" placeholder="ABCD" value="${esc(code || CLIENT.code || '')}"></label>
    <label>Ditt namn <input id="j-name" maxlength="16" placeholder="Namn" value="${esc(saved.name || '')}"></label>
    <p class="kicker">Välj figur</p>
    <div class="avpick">${AVATARS.map(a => `<button class="av ${a === S.joinAvatar ? 'on' : ''}" data-act="j-av" data-a="${a}">${a}</button>`).join('')}</div>
    <button class="btn big" data-act="join-go">Gå med 🎄</button>
  </section>`;
}
function clientWait(title, text) {
  const me = CLIENT.me;
  app.innerHTML = `<section class="card cwait">
    ${me ? `<div class="big-av">${me.avatar}</div><p class="kicker">${esc(me.name)}</p>` : ''}
    <h2>${title}</h2><p class="lead">${text}</p></section>`;
}
async function clientJoin() {
  const code = ($('#j-code').value || '').trim().toUpperCase();
  const name = ($('#j-name').value || '').trim();
  if (!/^[A-Z]{4}$/.test(code)) return renderJoinForm('Rumskoden består av fyra bokstäver.', code);
  if (!name) return renderJoinForm('Skriv ditt namn.', code);
  CLIENT.code = code;
  lsSet('jq-me', { name, avatar: S.joinAvatar });
  clientWait('Ansluter…', 'Letar efter rum ' + code + '.');
  try { await NET.load(); } catch (e) { return renderJoinForm('Kunde inte ladda anslutningen. Har mobilen internet?', code); }
  try { if (CLIENT.peer) CLIENT.peer.destroy(); } catch (e) { /* tyst */ }
  const peer = new Peer({ debug: 0 });
  CLIENT.peer = peer;
  let connected = false;
  peer.on('open', () => {
    const conn = peer.connect(PEER_PREFIX + code, { reliable: true });
    CLIENT.conn = conn;
    conn.on('open', () => { connected = true; conn.send({ t: 'join', pid: clientPid(), name, avatar: S.joinAvatar }); });
    conn.on('data', clientOnData);
    conn.on('close', () => { if (connected) clientLost(); });
    setTimeout(() => { if (!connected) renderJoinForm('Hittade inget spel med koden ' + code + '.', code); }, 10000);
  });
  peer.on('error', err => {
    if (!connected) renderJoinForm(err.type === 'peer-unavailable' ? 'Hittade inget spel med koden ' + code + '.' : 'Anslutningsfel (' + err.type + ').', code);
  });
}
function clientLost() {
  stopTimer();
  app.innerHTML = `<section class="card cwait"><div class="big-av">📴</div><h2>Anslutningen bröts</h2>
    <p class="lead">Ingen fara – dina poäng finns kvar hos värden.</p>
    <button class="btn big" data-act="rejoin">Anslut igen</button></section>`;
}
function clientOnData(d) {
  if (!d || typeof d !== 'object') return;
  switch (d.t) {
    case 'welcome': CLIENT.me = d.you; clientWait('Du är med! 🎉', 'Titta på storbilden. Resan börjar när värden startar.'); break;
    case 'deny': renderJoinForm(d.msg, CLIENT.code); break;
    case 'wait': clientWait('⏳', esc(d.msg)); break;
    case 'stop': stopTimer(); clientWait(`${d.icon} Stopp ${d.n}: ${esc(d.title)}`, 'Titta på storbilden – frågan kommer strax!'); break;
    case 'q':
      CLIENT.q = d; CLIENT.dbl = false; d.timeout = false;
      renderClientQ();
      startTimer(d.limit ? d.remaining : 0, () => { if (CLIENT.q && CLIENT.q.answered == null) { CLIENT.q.timeout = true; closeModal(); renderClientQ(); } });
      if (d.frozen) toast('❄️ Du är frusen – halva tiden!');
      break;
    case 'clue': if (CLIENT.q) { CLIENT.q.clues = d.clues; CLIENT.q.clue = d.clue; renderClientQ(); } break;
    case 'fifty': if (CLIENT.q) { CLIENT.q.hidden = d.hide; renderClientQ(); } break;
    case 'toast': toast(d.msg); break;
    case 'reveal': stopTimer(); closeModal(); CLIENT.q = null; renderClientReveal(d); break;
    case 'standings':
      clientWait(`${ord(d.rank)} plats`, `Efter stoppet ${esc(d.stop)} har du <b>${d.score} p</b> (av ${d.n} spelare). Nästa stopp kommer snart!`); break;
    case 'final': renderClientFinal(d); break;
  }
}
function renderClientQ() {
  const d = CLIENT.q; if (!d) return;
  const done = d.answered != null || d.timeout;
  const j = d.jokers;
  let jk = '';
  if (j && !done) {
    jk = `<div class="jokers">
      <button class="jk" data-act="c-fifty" ${j.fifty && !(d.hidden || []).length ? '' : 'disabled'}>✂️ 50/50</button>
      <button class="jk ${CLIENT.dbl ? 'on' : ''}" data-act="c-dbl" ${j.double ? '' : 'disabled'}>🎁 2×</button>
      ${d.timerOn ? `<button class="jk" data-act="c-freeze" ${j.freeze && d.players.length ? '' : 'disabled'}>❄️ Frys</button>` : ''}
    </div>`;
  }
  let status = '';
  if (d.answered != null) status = `<p class="saved">✔ Du svarade ${LETTERS[d.answered]}${CLIENT.dbl ? ' med 🎁 2×' : ''} – vänta på facit!</p>`;
  else if (d.timeout) status = '<p class="warn">⏰ Tiden är ute!</p>';
  app.innerHTML = `<section class="qscreen client">
    <div class="qhead"><span class="pill">${d.icon} ${esc(d.sub)}</span><span class="qcount">Fråga ${d.n}/${d.total} · ${d.score} p</span></div>
    ${d.limit ? timerHTML() : ''}
    <div class="qwrap">${qBody(d, { clue: d.clue, hidden: d.hidden || [], act: done ? null : 'c-ans', selected: d.answered })}</div>
    ${status}${jk}
  </section>`;
  tick();
}
function renderClientReveal(d) {
  const me = CLIENT.me || {};
  app.innerHTML = `<section class="card cwait ${d.ok ? 'good' : 'bad'}">
    <div class="big-av">${d.ok ? '🎉' : d.answered == null ? '⏰' : '😬'}</div>
    <h2>${d.ok ? `Rätt! +${d.pts} p` : d.answered == null ? 'Inget svar' : 'Tyvärr fel'}</h2>
    <p class="lead">Rätt svar: <b>${LETTERS[d.correct]} – ${esc(d.correctText)}</b></p>
    <p class="hint">💡 ${esc(d.info)}</p>
    <p class="kicker">${me.avatar || ''} ${esc(me.name || '')} · ${d.score} p · ${ord(d.rank)} plats av ${d.n}</p>
  </section>`;
}
function renderClientFinal(d) {
  stopTimer();
  app.innerHTML = `<section class="card final">
    <div class="big-av">${['🏆', '🥈', '🥉'][d.rank - 1] || '🎄'}</div>
    <h2>Du kom på ${ord(d.rank)} plats!</h2>
    <p class="lead">${d.score} poäng. God jul! 🎅</p>
    <ol class="standing">${d.list.map(x => `<li><span class="rk">${x.rank}</span><span class="who">${x.avatar} ${esc(x.name)}</span><span class="sc">${x.score} p</span></li>`).join('')}</ol>
  </section>`;
  if (d.rank === 1) confetti();
}
function clientSend(msg) { if (CLIENT.conn && CLIENT.conn.open) CLIENT.conn.send(msg); else toast('⚠️ Ingen anslutning'); }

/* ================= Händelser ================= */
const ACT = {
  home() {
    if (G && G.phase !== 'final' && !confirm('Avsluta spelet och gå till start?')) return;
    stopTimer(); if (G && G.mode === 'mobil') hostStopQ();
    HOST.reset(); S.setup = null; location.hash = ''; renderHome();
  },
  install() { if (installPrompt) { installPrompt.prompt(); installPrompt = null; const b = $('#installbtn'); if (b) b.hidden = true; } },
  setup(ds) {
    S.setup = defaultSetup(ds.mode);
    if (ds.mode === 'mobil') { HOST.reset(); hostOpen(); } else renderSetup();
  },
  'av-cycle'(ds) { const p = S.setup.players[+ds.i]; p.avatar = AVATARS[(AVATARS.indexOf(p.avatar) + 1) % AVATARS.length]; renderSetup(); },
  'p-add'() { if (S.setup.players.length < MAX_PLAYERS) { S.setup.players.push({ name: '', avatar: AVATARS[S.setup.players.length % AVATARS.length] }); renderSetup(); const ins = document.querySelectorAll('.prow input'); if (ins.length) ins[ins.length - 1].focus(); } },
  'p-del'(ds) { S.setup.players.splice(+ds.i, 1); renderSetup(); },
  kick(ds) { HOST.players = HOST.players.filter(p => p.id !== ds.p); const c = HOST.conns[ds.p]; if (c) { try { c.send({ t: 'deny', msg: 'Värden tog bort dig från rummet.' }); setTimeout(() => c.close(), 300); } catch (e) { /* tyst */ } delete HOST.conns[ds.p]; } refreshLobby(); },
  'host-retry'() { HOST.reset(); hostOpen(); },
  start() { if (canStart()) startGame(); },
  'q-start'() { startQuestion(); },
  'to-stop'() { showStop(); },
  reveal() { doReveal(); },
  next() { nextQ(); },
  print() { printDiplomas(); },
  again() { startGame(); },
  'm-close'() { closeModal(); },

  // Storbild
  'sb-ans'(ds) {
    if (G.phase !== 'question') return;
    const o = +ds.o, a = G.answers[ds.p];
    if (a && a.opt === o) delete G.answers[ds.p];
    else G.answers[ds.p] = { opt: o, clue: G.clue };
    refreshSB();
  },
  'sb-dbl'(ds) { G.dbl[ds.p] = !G.dbl[ds.p]; refreshSB(); },
  'clue-next'() { if (G.clue < 2) { G.clue++; renderSB(); } },

  // Turordning
  'tur-show'() { turShow(); },
  'tur-ans'(ds) { turAnswer(+ds.o); },
  'tur-clue'() { if (G.t.clue < 2) { G.t.clue++; renderTurQ(); } },
  'jk-fifty'() { const p = G.players[G.turn]; if (!p.jokers.fifty) return; p.jokers.fifty = false; G.t.hidden = pickFifty(cur()); renderTurQ(); },
  'jk-double'() { const p = G.players[G.turn]; if (G.t.double) { G.t.double = false; p.jokers.double = true; } else if (p.jokers.double) { G.t.double = true; p.jokers.double = false; } renderTurQ(); },
  'jk-freeze'() {
    const p = G.players[G.turn];
    if (!p.jokers.freeze) return;
    modal('<h3>❄️ Vem vill du frysa?</h3><p class="hint">Personen får halva tiden på sin nästa fråga.</p><div class="pickl">' +
      G.players.filter(x => x !== p).map(x => `<button class="btn" data-act="freeze-pick" data-p="${x.id}">${x.avatar} ${esc(x.name)}</button>`).join('') + '</div>');
  },
  'freeze-pick'(ds) {
    const p = G.players[G.turn], t = G.players.find(x => x.id === ds.p);
    if (!t || !p.jokers.freeze) return;
    p.jokers.freeze = false; t.frozen = true; closeModal();
    toast(`❄️ ${t.name} är frusen nästa gång!`); renderTurQ();
  },

  // Mobil – värd
  'host-clue'() { hostClue(G.clue + 1); },

  // Mobil – spelare
  'join-form'() { renderJoinForm(); },
  'j-av'(ds) {
    S.joinAvatar = ds.a; S.joinTouched = true;
    document.querySelectorAll('.avpick .av').forEach(b => b.classList.toggle('on', b.dataset.a === ds.a));
  },
  'join-go'() { clientJoin(); },
  rejoin() { renderJoinForm(null, CLIENT.code); },
  'c-ans'(ds) {
    const d = CLIENT.q; if (!d || d.answered != null || d.timeout) return;
    d.answered = +ds.o;
    if (CLIENT.dbl && d.jokers) d.jokers.double = false;
    clientSend({ t: 'answer', opt: d.answered, double: CLIENT.dbl });
    closeModal(); renderClientQ();
  },
  'c-dbl'() { if (CLIENT.q && CLIENT.q.jokers && CLIENT.q.jokers.double) { CLIENT.dbl = !CLIENT.dbl; renderClientQ(); } },
  'c-fifty'() { const d = CLIENT.q; if (d && d.jokers && d.jokers.fifty) { d.jokers.fifty = false; clientSend({ t: 'joker', j: 'fifty' }); renderClientQ(); } },
  'c-freeze'() {
    const d = CLIENT.q; if (!d || !d.jokers || !d.jokers.freeze) return;
    modal('<h3>❄️ Vem vill du frysa?</h3><p class="hint">Personen får halva tiden på sin nästa fråga.</p><div class="pickl">' +
      d.players.map(x => `<button class="btn" data-act="c-freeze-pick" data-p="${esc(x.id)}">${x.avatar} ${esc(x.name)}</button>`).join('') + '</div>');
  },
  'c-freeze-pick'(ds) {
    const d = CLIENT.q; if (!d || !d.jokers.freeze) return;
    d.jokers.freeze = false; clientSend({ t: 'joker', j: 'freeze', target: ds.p }); closeModal(); renderClientQ();
  }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const f = ACT[el.dataset.act];
  if (f) { e.preventDefault(); f(el.dataset, el); }
});
document.addEventListener('input', e => {
  const b = e.target.dataset && e.target.dataset.bind;
  if (b === 'pname' && S.setup) S.setup.players[+e.target.dataset.i].name = e.target.value;
});
document.addEventListener('change', e => {
  const b = e.target.dataset && e.target.dataset.bind;
  if (!b || !S.setup) return;
  if (b === 'perStop') S.setup.perStop = +e.target.value;
  if (b === 'limit') S.setup.limit = +e.target.value;
  if (b === 'jokers') S.setup.jokers = e.target.checked;
  const h = $('#sumhint'); if (h) h.textContent = summaryHint();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id && e.target.id.startsWith('j-')) clientJoin();
});
window.addEventListener('beforeunload', e => {
  if ((G && G.phase !== 'final') || (ROLE === 'host' && HOST.players.length)) { e.preventDefault(); e.returnValue = ''; }
});

/* ================= Start ================= */
makeSnow();
(function boot() {
  const m = location.hash.match(/^#join=([A-Za-z]{4})/);
  if (m) renderJoinForm(null, m[1].toUpperCase());
  else renderHome();
})();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
