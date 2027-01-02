// The kit's checks, run in node through tools/check.sh (see there for what each one does).
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {clock} from './shim';
import {CashVs} from '../Main';
import {CashVsKit, KIT_FRAMES} from '../KitDemo';
import {CUES, KIT_CUTS, TIMELINE, solo, twoShot, worldAt} from '../Timeline';
import {END, SECTIONS, clock as mss, sceneAt} from '../time';
import {worldProbe} from '../World';
import {FigSpec, figureAt} from '../Wheels';
import {Cam} from '../kit';
import {CASH, INVESTED, INVESTED_2020_LOW, INVESTED_AFTER_FEE, START} from '../data';

declare const process: {argv: string[]; exitCode?: number; stdout: {write: (s: string) => void}};
declare const require: (m: string) => {existsSync: (p: string) => boolean; readFileSync: (p: string, e: string) => string; writeFileSync: (p: string, s: string) => void};
const args = process.argv.slice(2);
let bad = 0;
const fail = (s: string) => {
  bad += 1;
  if (bad <= 60) console.log('  FAIL  ' + s);
  else if (bad === 61) console.log('  ... more failures not listed');
};
const ok = (s: string) => console.log('  ok    ' + s);

// ------------------------------------------------------------------------------------------------------------ kit
const kit = () => {
  // 1. no camera the kit hands out pushes in: the scale never rises except on the first frame of an epoch
  const starts = new Set(TIMELINE.epochs.map((e) => e.from));
  const walk = (name: string, cam: (f: number) => Cam, from = 0) => {
    let n = 0, prev = cam(from).s;
    for (let f = from + 1; f < END; f++) {
      const s = cam(f).s;
      if (s > prev + 1e-6 && !starts.has(f)) {
        n += 1;
        fail(`${name}: the scale rises on frame ${f} (${prev.toFixed(4)} to ${s.toFixed(4)})`);
      }
      prev = s;
    }
    if (!n) ok(`${name}: never pushes in (frames ${from} to ${END - 1})`);
  };
  walk('twoShot', twoShot);
  for (const id of ['cash', 'invested'] as const) {
    walk(`solo('${id}')`, (f) => solo(id, f));
    // and cut to on the first frame of each section, and just before each loss
    for (const since of [...SECTIONS.map((s) => s.from), 2500, 3550, 5700, 8700]) walk(`solo('${id}', {since: ${since}})`, (f) => solo(id, f, {since}), since);
  }
  // 2. nothing riding on a tower jolts: over every change of either tower, top.y never turns back by more than 2 px
  let jolts = 0, moves = 0;
  for (const ep of TIMELINE.epochs) {
    for (const id of ['cash', 'invested'] as const) {
      for (const c of ep[id].changes) {
        moves += 1;
        const ys: number[] = [];
        for (let f = Math.max(ep.from, Math.floor(c.at) - 3); f <= Math.ceil(c.done) + 16; f++) ys.push(worldAt(f)[id].top.y);
        const dir = c.to > c.from ? -1 : 1; // growing: y falls; shedding: y rises
        let far = ys[0], worst = 0;
        for (const y of ys) {
          if ((y - far) * dir > 0) far = y;
          worst = Math.max(worst, (far - y) * dir);
        }
        if (worst > 2) {
          jolts += 1;
          fail(`${id} tower, change at frame ${Math.round(c.at)} (£${c.from} to £${c.to}): top.y turns back by ${worst.toFixed(1)} px`);
        }
      }
    }
  }
  if (!jolts) ok(`top ride: no reversal over 2 px in any of ${moves} tower changes`);
  // 3. pounds is only ever a figure the cue table names, and progress and counter.p stay in 0..1
  const named = new Set<number>();
  for (const c of CUES) {
    if (c.k === 'reset') named.add(c.cash), named.add(c.invested);
    else if (c.k === 'cash' || c.k === 'invested') named.add(c.to);
  }
  let odd = 0;
  for (let f = 0; f < END; f++) {
    const w = worldAt(f);
    for (const t of [w.cash, w.invested]) if (!named.has(t.pounds) || t.progress < 0 || t.progress > 1) odd += 1;
    if (w.counter.p < 0 || w.counter.p > 1) odd += 1;
  }
  if (odd) fail(`${odd} frames where pounds is not a figure from the cue table, or progress or counter.p leaves 0..1`);
  else ok('pounds is always a figure from the cue table; progress and counter.p stay in 0..1');
  // 4. honesty: once the story is running (from scene 4) the counter never stands over a tower that is two
  // year-ends behind it. (A tower is one year-end behind between the flap and the year's result: that is the
  // rhythm of every year.) The longest such wait is printed for the record.
  const yearOf = (id: 'cash' | 'invested', pounds: number) => {
    const tab = id === 'cash' ? CASH : INVESTED;
    for (const y of Object.keys(tab)) if ((tab as Record<string, number>)[y] === pounds) return Number(y);
    return pounds === START ? 2016 : pounds === INVESTED_2020_LOW ? 2019 : pounds === INVESTED_AFTER_FEE ? 2026 : NaN;
  };
  let stale = 0;
  const wait = {cash: [0, 0], invested: [0, 0]}, run = {cash: 0, invested: 0};
  for (let f = TIMELINE.epochs[TIMELINE.epochs.length - 1].from; f < END; f++) {
    const w = worldAt(f);
    for (const id of ['cash', 'invested'] as const) {
      const behind = w.counter.to - yearOf(id, w[id].pounds);
      if (!(behind < 2)) {
        stale += 1;
        if (stale < 4) fail(`frame ${f}: the counter reads ${w.counter.to} over the ${id} tower at £${w[id].pounds} (${behind} year-ends behind)`);
      }
      run[id] = behind >= 1 ? run[id] + 1 : 0;
      if (run[id] > wait[id][0]) wait[id] = [run[id], f];
    }
  }
  if (!stale) ok(`honesty: the counter is never two year-ends ahead of a tower; the longest a tower waits for its year's result is ${wait.cash[0]} frames (cash, to frame ${wait.cash[1]}) and ${wait.invested[0]} (invested, to frame ${wait.invested[1]})`);
  // 5. figures: on no frame is a glyph that is not the final one crisp while more than a quarter of it shows
  const figs: FigSpec[] = [
    {to: '£111,800', from: '£100,000', size: 110, lock: 60},
    {to: '£3,400', size: 110, lock: 60},
    {to: '£298,677', from: '£269,394', size: 120, lock: 80},
    {to: '42%', size: 120, lock: 60},
    {to: '£300,000', size: 92, lock: 90, spinFrom: 20},
    {to: '£238,930', from: '£169,340', size: 96, lock: 90, spinFrom: 30},
    {to: '£10,000', from: '£9,999', size: 80, lock: 60},
    {to: '£78,000', size: 130, lock: 60, at: 30, out: 90},
  ];
  let crisp = 0, both = 0;
  for (const s of figs) {
    for (let f = -10; f <= 120; f++) {
      const fig = figureAt(s, f);
      if (!fig.shown) continue;
      for (const c of fig.cols) {
        for (const g of c.glyphs) {
          if (!g.final && !g.rest && g.sigma === 0 && g.visible > 0.25) {
            crisp += 1;
            fail(`figure ${s.from ?? ''} > ${s.to}: frame ${f}, column ${c.i} shows a crisp "${g.ch}" (${Math.round(g.visible * 100)}% in view) that is not its final character`);
          }
        }
        if (c.glyphs.filter((g) => g.visible > 0.3).length > 1) {
          both += 1;
          fail(`figure ${s.from ?? ''} > ${s.to}: frame ${f}, column ${c.i} shows two glyphs at once`);
        }
      }
    }
  }
  if (!crisp && !both) ok(`figures: ${figs.length} sample figures, every frame: no crisp wrong digit, never two glyphs in one window`);
  // 6. the cue table
  ok(`cue table: ${CUES.length} rows, every phrase is in the voice (it would have thrown otherwise)`);
};

// --------------------------------------------------------------------------------------------------------- frames
const frames = (what: string, a?: number, b?: number) => {
  let Comp: React.FC = CashVs, first = 0, last = END - 1, cuts = KIT_CUTS;
  const m = /^S([1-8])$/.exec(what);
  if (m) {
    const s = SECTIONS[Number(m[1]) - 1];
    first = s.from;
    last = s.to - 1;
  } else if (what === 'CashVsKit') {
    Comp = CashVsKit;
    last = KIT_FRAMES - 1;
    cuts = [];
  } else if (what !== 'CashVs') throw new Error('frames: say S1..S8, CashVs or CashVsKit');
  if (a !== undefined && b !== undefined) (first = a), (last = b);
  console.log(`${what}: frames ${first} to ${last}`);
  let prev: {s: number; frame: number} | null = null, seen: {frame: number; cam: Cam; cut: boolean; checked: boolean} | null = null;
  worldProbe.on = (r) => (seen = r);
  let unchecked = 0, drawn = 0;
  for (let f = first; f <= last; f++) {
    clock.frame = f;
    seen = null;
    try {
      renderToStaticMarkup(React.createElement(Comp));
      drawn += 1;
    } catch (e) {
      fail(`frame ${f} (${mss(f)}, scene ${what === 'CashVsKit' ? '-' : sceneAt(f)}): ${(e as Error).message}`);
      prev = null;
      continue;
    }
    const r = seen as {frame: number; cam: Cam; cut: boolean; checked: boolean} | null;
    if (r) {
      if (!r.checked) unchecked += 1;
      if (prev && prev.frame === f - 1 && r.cam.s > prev.s + 1e-6 && !r.cut && !cuts.includes(f)) fail(`frame ${f}: the camera's scale rises (${prev.s.toFixed(4)} to ${r.cam.s.toFixed(4)}) and the frame is not a declared cut`);
      prev = {s: r.cam.s, frame: f};
    } else prev = null;
    if ((f - first) % 2000 === 1999) process.stdout.write(`  ... ${f}\n`);
  }
  if (!bad) ok(`${drawn} frames drawn: nothing throws, no rise in camera scale outside a cut`);
  if (unchecked) console.log(`  note  ${unchecked} frames pass World a camera VALUE, not a function: World cannot check those itself (this tool just did)`);
};

// -------------------------------------------------------------------------------------------------------- handoff
const handoff = (update: boolean) => {
  const fs = require('fs');
  const file = 'handoff.json';
  const row = (f: number) => {
    const w = worldAt(f), c = twoShot(f);
    return {frame: f, year: w.year, cash: w.cash.pounds, cashProgress: +w.cash.progress.toFixed(3), invested: w.invested.pounds, investedProgress: +w.invested.progress.toFixed(3), stamps: w.card.down.filter(Boolean).length, card: w.card.at !== null, twoShotScale: +c.s.toFixed(3)};
  };
  const now = SECTIONS.map((s) => ({section: s.id, opens: row(s.from), closes: row(s.to - 1)}));
  for (const s of now) console.log(`  ${s.section}  opens ${JSON.stringify(s.opens)}\n      closes ${JSON.stringify(s.closes)}`);
  if (update || !fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(now, null, 1) + '\n');
    console.log(`  wrote tools/${file}`);
    return;
  }
  const was = JSON.parse(fs.readFileSync(file, 'utf8')) as typeof now;
  now.forEach((s, i) => {
    for (const k of ['opens', 'closes'] as const) if (JSON.stringify(s[k]) !== JSON.stringify(was[i]?.[k])) fail(`${s.section} ${k} on a different world than tools/${file} records:\n          was ${JSON.stringify(was[i]?.[k])}\n          now ${JSON.stringify(s[k])}`);
  });
  if (!bad) ok(`every section opens and closes on the world recorded in tools/${file}`);
  else console.log('  If the cue table was meant to change, the kit owner runs: tools/check.sh handoff --update');
};

if (args[0] === 'kit') kit();
else if (args[0] === 'frames') frames(args[1] ?? 'CashVs', args[2] === undefined ? undefined : Number(args[2]), args[3] === undefined ? undefined : Number(args[3]));
else if (args[0] === 'handoff') handoff(args.includes('--update'));
else console.log('usage: check.sh kit | frames <S1..S8|CashVs|CashVsKit> [first last] | handoff [--update]');
if (bad) {
  console.log(`${bad} failure${bad === 1 ? '' : 's'}`);
  process.exitCode = 1;
}
