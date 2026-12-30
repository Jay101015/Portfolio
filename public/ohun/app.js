/* Ohùn - audio-first Spanish and Yorùbá. No build step, no dependencies. */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DAY = 864e5;

/* ---------- state ---------- */
const KEY = 'ohun:v1';
const S = Object.assign({ lang: 'yo', done: {}, srs: {}, watch: {}, quiz: [], slow: false, hide: false, pace: 1, pos: {} },
  (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })());
/* a small cookie copy of finished lessons survives some cases where the browser clears site storage */
const CK = 'ohun_done';
(() => {
  try {
    const m = document.cookie.match(new RegExp('(?:^|; )' + CK + '=([^;]*)'));
    if (m) decodeURIComponent(m[1]).split(',').filter(Boolean).forEach(id => { if (!S.done[id]) S.done[id] = Date.now(); });
  } catch (e) {}
})();
let storeOK = true;
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(S)); storeOK = localStorage.getItem(KEY) !== null; } catch (e) { storeOK = false; }
  try { document.cookie = CK + '=' + encodeURIComponent(Object.keys(S.done).join(',')) + '; max-age=31536000; path=/; SameSite=Lax'; } catch (e) {}
};
save();
const keepStorage = () => { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {} };
const markDone = lesson => {
  if (!S.done[lesson.id]) S.done[lesson.id] = Date.now();
  lesson.items.forEach(it => { if (!S.srs[it.id]) S.srs[it.id] = { ivl: 0, ease: 2.5, reps: 0, due: Date.now() }; });
  save();
};
const progressCode = () => btoa(unescape(encodeURIComponent(JSON.stringify({ lang: S.lang, done: S.done, srs: S.srs, watch: S.watch, quiz: S.quiz, pos: S.pos }))));
const loadProgressCode = code => {
  const o = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
  if (!o || typeof o.done !== 'object') throw new Error('bad code');
  ['done', 'srs', 'watch', 'pos'].forEach(k => Object.assign(S[k], o[k] || {}));
  if (Array.isArray(o.quiz) && o.quiz.length > S.quiz.length) S.quiz = o.quiz;
  save();
};
const courses = {};
let clips = null;
const LANGS = { yo: 'Yorùbá', es: 'Español' };

async function course() {
  if (!courses[S.lang]) courses[S.lang] = await (await fetch(`data/${S.lang}.json`)).json();
  return courses[S.lang];
}
const lessonsOf = c => c.units.flatMap(u => u.lessons);
const isDone = l => !!S.done[l.id];

/* ---------- audio ---------- */
const player = new Audio();
player.preload = 'auto';
let endPlay = null;
function play(src, rate = 1) {
  stopAudio();
  if (!src) return Promise.resolve();
  return new Promise(res => {
    endPlay = res;
    player.loop = false;
    player.src = src;
    player.playbackRate = rate;
    player.onended = player.onerror = () => { endPlay = null; res(); };
    player.play().catch(() => { endPlay = null; res(); });
  });
}
const SILENCE = 'audio/silence.mp3';
/* silent audio during answer pauses keeps the lesson running when the phone screen is locked */
function hush() { player.loop = true; player.src = SILENCE; player.playbackRate = 1; player.onended = player.onerror = null; player.play().catch(() => {}); }
function stopAudio() { player.pause(); if (endPlay) { const r = endPlay; endPlay = null; r(); } }
const durs = {};
function duration(src) {
  if (durs[src]) return Promise.resolve(durs[src]);
  return new Promise(res => {
    const a = new Audio();
    a.preload = 'metadata';
    const fin = d => { durs[src] = d; res(d); };
    a.onloadedmetadata = () => fin(isFinite(a.duration) ? a.duration : 2.5);
    a.onerror = () => fin(2.5);
    setTimeout(() => res(durs[src] || 2.5), 3000);
    a.src = src;
  });
}
const warm = src => { if (!durs[src]) duration(src); };

/* ---------- Yorùbá tone strip: one bar per syllable, low / mid / high ---------- */
function tones(text) {
  if (S.lang !== 'yo') return '';
  const words = text.normalize('NFD').toLowerCase().split(/[\s-]+/).map(w => {
    const out = [];
    for (let i = 0; i < w.length; i++) {
      if (!/[aeioumn]/.test(w[i])) continue;
      let j = i + 1, mark = '';
      while (j < w.length && /[\u0300-\u036f]/.test(w[j])) { mark += w[j]; j++; }
      const t = mark.includes('\u0300') ? 'L' : mark.includes('\u0301') ? 'H' : 'M';
      if (/[mn]/.test(w[i]) && t === 'M') continue; // plain consonant, or the n of a nasal vowel
      out.push(t);
      i = j - 1;
    }
    return out;
  }).filter(w => w.length);
  return `<div class="tones" aria-hidden="true">${words.map(w => `<span class="w">${w.map(t => `<i class="${t}"></i>`).join('')}</span>`).join('')}</div>`;
}
const toneLegend = () => S.lang === 'yo'
  ? `<p class="legend">Tone bars show the melody of each syllable: <b class="H">high</b> (á), mid (a), <b class="L">low</b> (à). In Yorùbá the melody is part of the word.</p>` : '';

/* ---------- record yourself and compare ---------- */
let recBusy = false;
async function recordCompare(btn, src) {
  if (recBusy) return;
  if (!navigator.mediaDevices || !window.MediaRecorder) { btn.title = 'Recording is not supported in this browser'; btn.disabled = true; return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { btn.title = 'Microphone permission was denied'; btn.disabled = true; return; }
  recBusy = true;
  await play(src);
  const rec = new MediaRecorder(stream), parts = [];
  rec.ondataavailable = e => parts.push(e.data);
  btn.classList.add('rec'); btn.textContent = '●';
  rec.start();
  const d = await duration(src);
  await new Promise(r => setTimeout(r, d * 1300 + 1200));
  await new Promise(r => { rec.onstop = r; rec.stop(); });
  stream.getTracks().forEach(t => t.stop());
  btn.classList.remove('rec'); btn.textContent = '🎙';
  const url = URL.createObjectURL(new Blob(parts, { type: rec.mimeType }));
  await play(src);
  await play(url);
  URL.revokeObjectURL(url);
  recBusy = false;
}
function phraseRow(it, opts = {}) {
  return `<div class="phrase">
    <button class="ic" data-play="${it.a}" aria-label="Play">▶</button>
    <div class="tx"><div class="tgt" lang="${S.lang}">${esc(it.t)}</div>${tones(it.t)}
      <div class="mut">${esc(it.en)}</div>${it.unsure ? '<div class="small mut" title="An automatic pronunciation check could not confirm this clip">△ Audio not confirmed by the automatic check. Trust the tone bars and a native speaker over this clip.</div>' : ''}${it.note && !opts.plain ? `<div class="note">${esc(it.note)}</div>` : ''}</div>
    <button class="ic" data-rec="${it.a}" aria-label="Record yourself and compare" title="Listen, record yourself, then compare">🎙</button>
  </div>`;
}
document.addEventListener('click', e => {
  const p = e.target.closest('[data-play]');
  if (p) play(p.dataset.play, S.slow ? 0.8 : 1);
  const r = e.target.closest('[data-rec]');
  if (r) recordCompare(r, r.dataset.rec);
});

/* ---------- spaced repetition (SM-2, simplified) ---------- */
function grade(id, q) { // q: 0 again, 1 hard, 2 good, 3 easy
  const c = S.srs[id] || { ivl: 0, ease: 2.5, reps: 0 };
  if (q === 0) { c.ivl = 0; c.reps = 0; c.ease = Math.max(1.3, c.ease - 0.2); c.due = Date.now() + 60e3; }
  else {
    c.reps++;
    c.ease = Math.max(1.3, c.ease + (q === 1 ? -0.15 : q === 3 ? 0.15 : 0));
    c.ivl = c.reps === 1 ? (q === 3 ? 3 : 1) : c.reps === 2 ? (q === 1 ? 2 : 4) : Math.round(c.ivl * (q === 1 ? 1.2 : c.ease));
    c.due = Date.now() + c.ivl * DAY;
  }
  S.srs[id] = c; save();
}
function deck(c) {
  const seen = new Set(), all = [];
  for (const l of lessonsOf(c)) if (isDone(l)) for (const it of l.items) if (!seen.has(it.id)) { seen.add(it.id); all.push(it); }
  const now = Date.now();
  return { all, due: all.filter(it => !S.srs[it.id] || S.srs[it.id].due <= now) };
}

/* ---------- lesson session script ----------
   The narrator fades out of English as the course goes on:
   unit 1  English narrator, "How do you say ...?" prompts
   unit 2  narrator's instructions switch to the target language; you also answer lines spoken to you, with an English hint
   unit 3  no hints: you are spoken to in the language and answer in it; English only cues individual phrases
   unit 4+ English is heard once per new phrase, to give its meaning; everything else is in the language */
function buildSession(c, lesson) {
  const L = c.leadins, T = c.tl, u = lesson.u, steps = [];
  const narr = key => steps.push(u >= 2 && T[key]
    ? { kind: 'narr', a: T[key].a, who: 'Narrator', it: T[key] }
    : { kind: 'narr', a: L[key], who: 'Narrator', en: { welcome: 'Listen to this conversation.', review: 'First, a quick review.', again: 'Listen to the conversation again.', respond: 'Now you take part. Say the reply before you hear it.', done: "Well done. That's the end of this lesson." }[key] });
  const answer = (it, en) => {
    steps.push({ kind: 'wait', forA: it.a, mul: 1.15, add: 1.1, who: 'Your turn', en });
    steps.push({ kind: 'say', a: it.a, it, who: 'Answer' });
    steps.push({ kind: 'wait', forA: it.a, mul: 1, add: 0.3, who: 'Repeat', it });
  };
  const prompt = it => { // English cue -> you say it
    steps.push({ kind: 'narr', a: it.qh || it.q, who: 'Narrator', en: it.direct ? it.en : `How do you say: ${it.en}`, start: true });
    answer(it, it.en);
  };
  const shadow = it => { // hear it in the language -> repeat it
    steps.push({ kind: 'say', a: it.a, it, who: 'Listen and repeat', start: true });
    steps.push({ kind: 'wait', forA: it.a, mul: 1.1, add: 0.5, who: 'Repeat', it });
  };
  const exchange = (a, b) => { // spoken to in the language -> you answer in the language
    steps.push({ kind: 'say', a: a.a, it: a, who: 'Speaker ' + a.sp, gap: 150, start: true });
    if (u <= 2) steps.push({ kind: 'narr', a: b.h, who: 'Narrator', en: 'Say: ' + b.en });
    answer(b, u <= 2 ? b.en : 'Answer in ' + c.name);
  };
  const pairs = l => l.dialogue.slice(1).map((b, i) => [l.dialogue[i], b]);
  const dialogue = () => lesson.dialogue.forEach(d => steps.push({ kind: 'say', a: d.a, it: d, who: 'Speaker ' + d.sp, gap: 250 }));
  const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const earlier = lessonsOf(c).filter(l => l.n < lesson.n);

  narr('welcome');
  dialogue();
  // review: English-cued recall early on, then conversation in the language
  if (earlier.length) {
    narr('review');
    if (u <= 2) {
      const now = Date.now(), pool = earlier.flatMap(l => l.items).slice(-40);
      const due = pool.filter(it => S.srs[it.id] && S.srs[it.id].due <= now + DAY);
      shuffle(due.length >= 3 ? due : pool).slice(0, 3).forEach(prompt);
    }
    if (u >= 2) shuffle(earlier.slice(-4).flatMap(pairs)).slice(0, u === 2 ? 2 : 4).forEach(p => exchange(...p));
  }
  // new material; each new phrase comes back after 2 more items, and again after 5 in the early units
  const recalls = [];
  let told = false;
  lesson.items.forEach((it, i) => {
    if (it.k === 'N') {
      steps.push({ kind: 'narr', a: it.q, who: 'New', en: it.en, start: true });
      steps.push({ kind: 'say', a: it.a, it, who: 'Listen', note: true });
      if (u >= 2 && !told) { told = true; steps.push({ kind: 'narr', a: T.listen.a, who: 'Narrator', it: T.listen }); }
      steps.push({ kind: 'say', a: it.a, it, who: 'Listen and repeat' });
      steps.push({ kind: 'wait', forA: it.a, mul: 1.1, add: 0.5, who: 'Repeat', it });
      recalls.push({ at: i + 2, it });
      if (u <= 2) recalls.push({ at: i + 5, it });
    } else if (u >= 4) shadow(it);
    else prompt(it);
    recalls.filter(r => r.at === i).forEach(r => (u >= 4 ? shadow(r.it) : prompt(r.it)));
  });
  recalls.filter(r => r.at >= lesson.items.length).slice(0, 4).forEach(r => (u >= 4 ? shadow(r.it) : prompt(r.it)));
  narr('again');
  dialogue();
  narr('respond');
  pairs(lesson).forEach(p => exchange(...p));
  narr('done');
  return steps;
}

/* ---------- views ---------- */
let stopSession = null;
const views = {};

views.home = async () => {
  const c = await course(), ls = lessonsOf(c), d = deck(c);
  const next = ls.find(l => !isDone(l)) || ls[ls.length - 1];
  const qs = S.quiz.filter(q => q.lang === S.lang).slice(-5);
  const qavg = qs.length ? Math.round(100 * qs.reduce((a, q) => a + q.score / q.total, 0) / qs.length) + '%' : '–';
  const watched = Object.keys(S.watch).filter(k => k.startsWith(S.lang + ':')).length;
  app.innerHTML = `
    <h1>${esc(c.name)} <span class="mut" lang="${c.lang}">· ${esc(c.native)}</span></h1>
    <p class="mut">Listen, answer out loud, hear the answer. The narrator starts in English and hands over to the language unit by unit, until you are simply being spoken to and answering. Works best with your eyes off the screen.</p>
    <div class="stats">
      <div class="stat"><b>${ls.filter(isDone).length}/${ls.length}</b><span>lessons done</span></div>
      <div class="stat"><b>${d.due.length}</b><span>cards due</span></div>
      <div class="stat"><b>${qavg}</b><span>listening score</span></div>
      <div class="stat"><b>${watched}</b><span>clips rated</span></div>
    </div>
    <a class="btn pri" href="#/lesson/${next.id}">▶ ${ls.some(isDone) ? 'Continue' : 'Start'}: Lesson ${next.n} · ${esc(next.title)}</a>
    ${c.units.map((u, i) => `<h2>Unit ${i + 1} · ${esc(u.title)}</h2><p class="mut small">${esc(u.desc)}</p>
      ${u.lessons.map(l => `<a class="lesson ${isDone(l) ? 'done' : ''}" href="#/lesson/${l.id}">
        <span class="num">${isDone(l) ? '✓' : l.n}</span><span><span class="t">${esc(l.title)}</span><br><span class="mut small">${esc(l.goal)}</span></span></a>`).join('')}`).join('')}
    <h2>Your progress</h2>
    ${storeOK ? '' : '<p class="note">This browser is not letting the app save (private browsing or blocked storage). Open the app in a normal Safari or Chrome tab, or progress will be lost when you close it.</p>'}
    <p class="mut small">Progress is saved automatically on this device, in this browser. The home-screen app and the browser keep separate copies, so pick one. To move progress to another browser or phone, copy the code here and paste it there.</p>
    <div class="row"><button class="btn" id="pcopy">Copy progress code</button> <button class="btn" id="ppaste">Enter progress code</button></div>
    <p class="mut small" style="margin-top:28px">
      ${c.lang === 'yo' ? 'Yorùbá audio is synthetic (F5-TTS and Meta MMS voices built from native-speaker recordings); it follows the written tone marks but is not a human recording. Phrases marked △ did not pass the automatic check. Confirm anything important with a native speaker.' : 'Spanish audio uses Piper neural voices: Mexican Spanish for the narrator and speaker A, Castilian Spanish for speaker B.'}</p>`;
  $('#pcopy').onclick = async e => {
    const code = progressCode();
    try { await navigator.clipboard.writeText(code); e.target.textContent = 'Copied ✓'; } catch (err) { prompt('Copy this code:', code); }
  };
  $('#ppaste').onclick = () => {
    const code = prompt('Paste your progress code:');
    if (!code) return;
    try { loadProgressCode(code); views.home(); } catch (err) { alert('That code could not be read.'); }
  };
};

views.lesson = async id => {
  const c = await course(), lesson = lessonsOf(c).find(l => l.id === id);
  if (!lesson) return views.home();
  app.innerHTML = `
    <p class="mut small"><a href="#/">← All lessons</a></p>
    <h1>Lesson ${lesson.n} · ${esc(lesson.title)}</h1>
    <p class="mut">${esc(lesson.goal)}</p>
    <div class="card" id="playerBox">
      <div class="stage"><div class="who">Audio lesson</div>
        <div class="en">You'll hear a conversation, then be asked to speak. Answer out loud in the pauses.</div>
        <button class="btn pri" id="start">▶ Start lesson</button></div>
    </div>
    <p><button class="btn" id="mark"></button></p>
    <h2>Conversation</h2>
    <div class="card">${lesson.dialogue.map(d => phraseRow(d, { plain: true })).join('')}</div>
    <h2>Phrases in this lesson</h2>${toneLegend()}
    <div class="card">${lesson.items.filter(i => i.k === 'N').map(i => phraseRow(i)).join('')}</div>
    <h2>Put it together</h2>
    <div class="card">${lesson.items.filter(i => i.k === 'C').map(i => phraseRow(i)).join('')}</div>`;
  const at = S.pos[lesson.id];
  if (at) {
    $('#start').textContent = '▶ Resume where you left off';
    $('#start').insertAdjacentHTML('afterend', ' <button class="btn" id="restart">Start over</button>');
    $('#restart').onclick = () => { delete S.pos[lesson.id]; save(); runSession(c, lesson); };
  }
  $('#start').onclick = () => { keepStorage(); runSession(c, lesson, at); };
  const mark = $('#mark'), label = () => { mark.textContent = isDone(lesson) ? '✓ Done · mark as not done' : 'Mark this lesson as done'; };
  label();
  mark.onclick = () => { if (isDone(lesson)) { delete S.done[lesson.id]; save(); } else markDone(lesson); label(); };
};

function runSession(c, lesson, from) {
  const steps = buildSession(c, lesson), box = $('#playerBox');
  let i = Math.min(from || 0, steps.length - 1), paused = false, token = 0, alive = true, lock = null;
  const wake = async () => { try { if (alive && navigator.wakeLock && document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen'); } catch (e) {} };
  const onVis = () => wake();
  wake(); document.addEventListener('visibilitychange', onVis);
  box.innerHTML = `<div class="stage" id="stage" aria-live="polite"></div>
    <div class="bar"><i id="prog"></i></div>
    <div class="controls">
      <button class="ic" id="back" aria-label="Back one item">⏮</button>
      <button class="ic sk" id="b15" aria-label="Back 15 seconds">−15</button>
      <button class="ic main" id="pp" aria-label="Pause">⏸</button>
      <button class="ic sk" id="f15" aria-label="Forward 15 seconds">+15</button>
      <button class="ic" id="fwd" aria-label="Skip to next item">⏭</button>
    </div>
    <div class="opts">
      <label>Pace <select id="pace">${[['Relaxed', 1.35], ['Normal', 1], ['Brisk', 0.7]].map(o => `<option value="${o[1]}" ${S.pace === o[1] ? 'selected' : ''}>${o[0]}</option>`).join('')}</select></label>
      <label><input type="checkbox" id="slow" ${S.slow ? 'checked' : ''}> Slower voice</label>
      <label><input type="checkbox" id="hide" ${S.hide ? 'checked' : ''}> Audio only (hide text)</label>
    </div>`;
  const stage = $('#stage');
  const show = (s, reveal) => {
    const it = s.it, you = /Your turn|Repeat/.test(s.who);
    const tgt = it && reveal && !S.hide ? `<div class="big" lang="${S.lang}">${esc(it.t)}</div>${tones(it.t)}` : '';
    const en = (it ? it.en : s.en) || '';
    stage.innerHTML = `<div class="who ${you ? 'you' : ''}">${esc(s.who)}</div>
      ${s.kind === 'wait' ? '<div class="ring" id="ring"></div>' : ''}${tgt}
      <div class="en">${S.hide && s.kind !== 'narr' && !you ? '' : esc(en)}</div>
      ${s.note && it.note && !S.hide ? `<div class="note">${esc(it.note)}</div>` : ''}`;
  };
  const sleep = (ms, tk, ring) => new Promise(res => {
    const t0 = performance.now(); let spent = 0, last = t0;
    const tick = () => {
      if (tk !== token || !alive) return res();
      const now = performance.now();
      if (!paused) spent += now - last;
      last = now;
      if (ring) { const r = $('#ring'); if (r) r.style.setProperty('--p', Math.min(100, 100 * spent / ms)); }
      spent >= ms ? res() : setTimeout(tick, 50);
    };
    tick();
  });
  async function loop() {
    const tk = ++token;
    while (alive && tk === token && i < steps.length) {
      const s = steps[i];
      if (s.start && S.pos[lesson.id] !== i) { S.pos[lesson.id] = i; save(); }
      if (i === steps.length - 1) { delete S.pos[lesson.id]; markDone(lesson); }
      $('#prog').style.width = (100 * i / steps.length) + '%';
      for (let k = 1; k <= 4; k++) { const n = steps[i + k]; if (n && (n.a || n.forA)) warm(n.a || n.forA); }
      if (s.kind === 'narr') { show(s, !!s.it); await play(s.a); }
      else if (s.kind === 'say') { show(s, true); await play(s.a, (s.rate || 1) * (S.slow ? 0.85 : 1)); await sleep((s.gap || 150) * S.pace, tk); }
      else if (s.kind === 'wait') { show(s, !!s.it); const d = s.forA ? await duration(s.forA) : 2; if (tk !== token || !alive) return; hush(); await sleep((d * s.mul + s.add * S.pace) * 1000 * (S.slow ? 1.15 : 1), tk, true); if (tk === token && alive) player.pause(); }
      if (tk !== token || !alive) return;
      while (paused && tk === token && alive) await new Promise(r => setTimeout(r, 120));
      if (tk !== token || !alive) return;
      i++;
    }
    if (alive && i >= steps.length) finish();
  }
  const jump = dir => {
    let j = i;
    if (dir > 0) { j++; while (j < steps.length && !steps[j].start) j++; }
    else { j--; while (j > 0 && !steps[j].start) j--; }
    i = Math.max(0, Math.min(steps.length, j));
    paused = false; $('#pp').textContent = '⏸';
    stopAudio(); loop();
  };
  $('#pp').onclick = () => {
    paused = !paused; $('#pp').textContent = paused ? '▶' : '⏸'; $('#pp').setAttribute('aria-label', paused ? 'Resume' : 'Pause');
    if (paused) stopAudio(); else { token++; loop(); }
  };
  const stepSecs = async s => s.kind === 'wait' ? (s.forA ? await duration(s.forA) : 2) * s.mul + s.add * S.pace : (s.a ? await duration(s.a) : 0) / (s.rate || 1) + (s.kind === 'say' ? (s.gap || 150) * S.pace / 1000 : 0);
  let seeking = false;
  const seek = async dir => {
    if (seeking) return;
    seeking = true;
    let j = i, t = 0;
    try {
      if (dir > 0) { while (j < steps.length && t < 15) t += await stepSecs(steps[j++]); while (j < steps.length && steps[j].kind === 'wait') j++; }
      else { while (j > 0 && t < 15) t += await stepSecs(steps[--j]); while (j > 0 && steps[j].kind === 'wait') j--; }
    } finally { seeking = false; }
    if (!alive) return;
    i = j; paused = false; $('#pp').textContent = '⏸';
    stopAudio(); loop();
  };
  $('#f15').onclick = () => seek(1);
  $('#b15').onclick = () => seek(-1);
  $('#fwd').onclick = () => jump(1);
  $('#back').onclick = () => jump(-1);
  $('#slow').onchange = e => { S.slow = e.target.checked; save(); };
  $('#pace').onchange = e => { S.pace = +e.target.value; save(); };
  $('#hide').onchange = e => { S.hide = e.target.checked; save(); };
  function finish() {
    cleanup();
    delete S.pos[lesson.id];
    S.done[lesson.id] = Date.now();
    lesson.items.forEach(it => { if (!S.srs[it.id]) S.srs[it.id] = { ivl: 0, ease: 2.5, reps: 0, due: Date.now() }; });
    save();
    const ls = lessonsOf(c), nx = ls.find(l => l.n === lesson.n + 1);
    $('#prog').style.width = '100%';
    stage.innerHTML = `<div class="who">Lesson complete</div><div class="big">${S.lang === 'yo' ? 'Ẹ kú iṣẹ́!' : '¡Buen trabajo!'}</div>
      <div class="en">${lesson.items.length} phrases added to your flashcards.</div>
      <div class="row" style="justify-content:center"><a class="btn" href="#/cards">Review cards</a>
      ${nx ? `<a class="btn pri" href="#/lesson/${nx.id}">Next lesson →</a>` : ''}</div>`;
  }
  const cleanup = () => {
    document.removeEventListener('visibilitychange', onVis);
    if (lock) { lock.release().catch(() => {}); lock = null; }
    if (ms) ['play', 'pause', 'seekforward', 'seekbackward', 'nexttrack', 'previoustrack'].forEach(a => { try { ms.setActionHandler(a, null); } catch (e) {} });
  };
  const ms = navigator.mediaSession;
  if (ms) {
    try { ms.metadata = new MediaMetadata({ title: `Lesson ${lesson.n} · ${lesson.title}`, artist: 'Ohùn · ' + c.name }); } catch (e) {}
    const on = (a, f) => { try { ms.setActionHandler(a, f); } catch (e) {} };
    on('play', () => { if (paused) $('#pp').click(); });
    on('pause', () => { if (!paused) $('#pp').click(); });
    on('seekforward', () => seek(1)); on('seekbackward', () => seek(-1));
    on('nexttrack', () => jump(1)); on('previoustrack', () => jump(-1));
  }
  stopSession = () => { alive = false; token++; stopAudio(); cleanup(); };
  loop();
}

views.cards = async () => {
  const c = await course(), d = deck(c);
  if (!d.all.length) {
    app.innerHTML = `<h1>Flashcards</h1><p class="mut">Finish a lesson and its sentences appear here for reading practice. Cards come back just before you would forget them.</p>
      <a class="btn pri" href="#/">Go to lessons</a>`;
    return;
  }
  const queue = d.due.slice(0, 20);
  let n = 0;
  const next = () => {
    if (n >= queue.length) {
      app.innerHTML = `<h1>Flashcards</h1><div class="card flash"><div class="big" style="font-size:24px">${queue.length ? 'Session done' : 'Nothing due right now'}</div>
        <p class="mut">${d.all.length} cards unlocked · ${Math.max(0, d.due.length - queue.length)} more due.</p>
        <div class="row"><a class="btn" href="#/">Lessons</a>${d.due.length > queue.length ? '<button class="btn pri" id="more">Keep going</button>' : ''}</div></div>`;
      const m = $('#more'); if (m) m.onclick = () => views.cards();
      return;
    }
    const it = queue[n];
    app.innerHTML = `<h1>Flashcards</h1><p class="mut small">Read it, say it, work out what it means. Then check. ${n + 1} of ${queue.length}</p>
      <div class="card flash">
        <div class="tgt" style="font-size:26px" lang="${S.lang}">${esc(it.t)}</div>${tones(it.t)}
        <div class="row"><button class="ic" data-play="${it.a}" aria-label="Play">▶</button>
          <button class="ic" data-rec="${it.a}" aria-label="Record yourself and compare">🎙</button></div>
        <div id="back" hidden><div class="en" style="font-size:20px">${esc(it.en)}</div>${it.note ? `<div class="note">${esc(it.note)}</div>` : ''}</div>
        <button class="btn pri" id="flip">Show meaning</button>
      </div>
      <div class="grade" id="grade" hidden>
        <button class="btn" data-q="0">Again</button><button class="btn" data-q="1">Hard</button>
        <button class="btn" data-q="2">Good</button><button class="btn" data-q="3">Easy</button></div>`;
    $('#flip').onclick = () => { $('#back').hidden = false; $('#grade').hidden = false; $('#flip').hidden = true; play(it.a); };
    $('#grade').onclick = e => {
      const b = e.target.closest('[data-q]'); if (!b) return;
      const q = +b.dataset.q; grade(it.id, q);
      if (q === 0) queue.push(it);
      n++; next();
    };
  };
  next();
};

views.listen = async () => {
  const c = await course(), ls = lessonsOf(c);
  const done = ls.filter(isDone);
  const pool = (done.length ? done : ls.slice(0, 1)).flatMap(l => l.items);
  const uniq = [...new Map(pool.map(i => [i.en, i])).values()];
  const hist = S.quiz.filter(q => q.lang === S.lang).slice(-8);
  app.innerHTML = `<h1>Listening check</h1>
    <p class="mut">Ten clips from the lessons you've finished${done.length ? '' : ' (lesson 1 until you finish one)'}. No text: just listen and pick the meaning. Your score tracks how much you really understand by ear.</p>
    ${hist.length ? `<p class="small mut">Recent scores: ${hist.map(h => `<span class="pill">${Math.round(100 * h.score / h.total)}%</span>`).join(' ')}</p>` : ''}
    <button class="btn pri" id="go" ${uniq.length < 4 ? 'disabled' : ''}>▶ Start</button>`;
  $('#go').onclick = () => {
    const sh = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const qs = sh(uniq).slice(0, 10);
    let n = 0, score = 0;
    const ask = () => {
      if (n >= qs.length) {
        S.quiz.push({ lang: S.lang, score, total: qs.length, ts: Date.now() }); save();
        app.innerHTML = `<h1>Listening check</h1><div class="card flash"><div class="big" style="font-size:40px">${Math.round(100 * score / qs.length)}%</div>
          <p class="mut">${score} of ${qs.length} understood by ear.</p><div class="row"><button class="btn pri" id="again">Try again</button><a class="btn" href="#/watch">Watch real clips</a></div></div>`;
        $('#again').onclick = () => views.listen();
        return;
      }
      const it = qs[n], opts = sh([it, ...sh(uniq.filter(x => x !== it)).slice(0, 3)]);
      app.innerHTML = `<h1>Listening check</h1><p class="mut small">${n + 1} of ${qs.length}</p>
        <div class="card" style="text-align:center"><button class="ic" style="margin:auto;width:64px;height:64px;font-size:24px" data-play="${it.a}" aria-label="Play again">▶</button>
        <p class="mut small">What did you hear?</p></div>
        ${opts.map((o, k) => `<button class="choice" data-k="${k}">${esc(o.en)}</button>`).join('')}<div id="after"></div>`;
      play(it.a);
      app.querySelectorAll('.choice').forEach(b => b.onclick = () => {
        if ($('#nx')) return;
        const ok = opts[+b.dataset.k] === it; if (ok) score++;
        b.classList.add(ok ? 'ok' : 'no');
        app.querySelectorAll('.choice')[opts.indexOf(it)].classList.add('ok');
        $('#after').innerHTML = `<div class="card"><div class="tgt" lang="${S.lang}">${esc(it.t)}</div>${tones(it.t)}</div><button class="btn pri" id="nx">Next</button>`;
        $('#nx').onclick = () => { n++; ask(); };
        $('#nx').focus();
      });
    };
    ask();
  };
};

const LEVELS = ['', 'Beginner · slow, made for learners', 'Intermediate · natural but clear', 'Advanced · native speed'];
const RATES = [10, 30, 50, 70, 90];
views.watch = async () => {
  if (!clips) clips = await (await fetch('data/clips.json')).json();
  const c = await course(), set = clips[S.lang];
  const q = t => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(t);
  const more = S.lang === 'yo'
    ? [['Yoruba for beginners', 'learn Yoruba conversation for beginners'], ['Yoruba folktales (àlọ́)', 'alo ijapa Yoruba folktale'], ['BBC News Yorùbá', 'BBC News Yoruba'], ['Yoruba films with subtitles', 'Yoruba movie English subtitles']]
    : [['Comprehensible input, beginner', 'spanish comprehensible input superbeginner'], ['Street interviews', 'Easy Spanish street interviews'], ['Slow news', 'noticias en español lento'], ['Native talk shows', 'entrevista completa en español']];
  const avg = lvl => {
    const r = set.clips.filter(k => k.level === lvl).map(k => S.watch[S.lang + ':' + k.id]).filter(Boolean);
    return r.length ? `Your average: ${Math.round(r.reduce((a, b) => a + b.pct, 0) / r.length)}% over ${r.length} clip${r.length > 1 ? 's' : ''}` : 'Not rated yet';
  };
  app.innerHTML = `<h1>Watch and test yourself</h1>
    <p class="mut">Real ${esc(c.name)} on YouTube, sorted by difficulty. Watch once without subtitles, then rate how much you followed. When a level averages above 70%, move up.</p>
    ${[1, 2, 3].map(lvl => `<h2>${LEVELS[lvl]}</h2><p class="small mut">${avg(lvl)}</p><div class="card">
      ${set.clips.filter(k => k.level === lvl).map(k => {
        const r = S.watch[S.lang + ':' + k.id];
        return `<div class="clip"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${k.id}/mqdefault.jpg" onerror="this.style.visibility='hidden'">
          <div class="tx"><a class="ti" href="https://www.youtube.com/watch?v=${k.id}" target="_blank" rel="noopener">${esc(k.title)} ↗</a>
          <div class="small mut">${k.channel && k.channel !== 'unknown' ? esc(k.channel) + ' · ' : ''}${k.minutes ? k.minutes + ' min · ' : ''}${esc(k.about)}</div>
          <div class="rate" data-id="${k.id}" role="group" aria-label="How much did you understand?">
            ${RATES.map(p => `<button class="${r && r.pct === p ? 'on' : ''}" data-p="${p}">${p - 10}–${p + 10}%</button>`).join('')}</div></div></div>`;
      }).join('')}</div>`).join('')}
    <h2>Find more</h2><div class="row">${more.map(m => `<a class="btn sm" href="${q(m[1])}" target="_blank" rel="noopener">${esc(m[0])} ↗</a>`).join('')}</div>
    <h2>Channels worth following</h2><div class="row">${set.channels.map(h => `<a class="btn sm ghost" href="${esc(h.url)}" target="_blank" rel="noopener">${esc(h.name)} ↗</a>`).join('')}</div>
    <p class="small mut" style="margin-top:20px">Videos belong to their creators and can be removed at any time. If a link is dead, use "Find more".</p>`;
  app.querySelectorAll('.rate').forEach(g => g.onclick = e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    S.watch[S.lang + ':' + g.dataset.id] = { pct: +b.dataset.p, ts: Date.now() }; save();
    views.watch();
  });
};

/* ---------- router ---------- */
function route() {
  if (stopSession) { stopSession(); stopSession = null; }
  stopAudio();
  const [, name = '', arg] = location.hash.split('/');
  const tab = name === 'lesson' || !name ? 'learn' : name;
  document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  $('#langs').innerHTML = Object.entries(LANGS).map(([k, v]) => `<button aria-pressed="${k === S.lang}" data-lang="${k}">${v}</button>`).join('');
  (views[name] || views.home)(arg).then(() => window.scrollTo(0, 0)).catch(err => {
    app.innerHTML = `<div class="card"><b>Couldn't load the course.</b><p class="mut small">${esc(err.message)}. This app needs to be opened from a web server, not as a local file.</p></div>`;
  });
}
$('#langs').onclick = e => {
  const b = e.target.closest('[data-lang]'); if (!b) return;
  S.lang = b.dataset.lang; save();
  if (location.hash.startsWith('#/lesson')) location.hash = '#/'; else route();
};
window.addEventListener('hashchange', route);
route();
})();
