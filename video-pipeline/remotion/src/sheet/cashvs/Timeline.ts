import {BASE, BD, BH, BLUE, CASHX, CLOSE, Cam, GREEN, H, INVX, camFix, cl, eio, kick, seg} from './kit';
import {CASH, INVESTED, INVESTED_2020_LOW, INVESTED_AFTER_FEE, START} from './data';
import {F, SCENE, SECTIONS} from './time';
import {Change, Layout, Piece, Shed, TowerPlan, changeTo, fitHeight, layoutTower, planOf, poundsAt} from './tower';

// THE WORLD'S TIMELINE. One table of cues, read off the voice, decides what the world looks like on every frame of
// the video: the year on the counter, what stands in each tower, which stamps are down. Every section draws the
// same <World>, which reads worldAt(frame), so the eight sections agree with each other by construction.
//
// THIS TABLE BELONGS TO THE KIT. SECTIONS DO NOT EDIT IT.
// The towers are continuous: moving one row changes the state the next section opens on, and a misspelt phrase
// here stops every section and the whole video from rendering. If a beat is wrong for your section, ask the kit's
// owner to move it (and say which frame you need); `tools/state.sh --check` shows in review exactly which hand-off
// states a change to this table moved. Your section's OWN beats (figures, labels, cuts) go in a cue list of your
// own, in your section file: `const C = beats(3, {fall: 'down three percent', gone: ['pounds gone', 1, true]})`
// (see beats() in time.ts). To show the world differently for a moment, pass <World state={...}/> in your section.
//
// HOW TO READ A ROW
//   on    the spoken phrase the beat is cued on: 'phrase', or ['phrase', nth] for the nth time it is said, or
//         ['phrase', nth, true] for the END of the phrase. A plain number is an absolute frame.
//   ofs   frames added to that (default 0).
//   k     'reset'    a cut: both towers stand at the given pounds, the counter shows the year (top bundles settle)
//         'year'     the counter flaps to that year
//         'cash' / 'invested'   that tower changes to `to` pounds: the first bundle LANDS (or the first leaves) on
//                    the cue. `until` (a cue) stretches a long rain so its last bundle lands there. fee: true
//                    marks what leaves as a charge (it reddens as it goes).
//         'card'     the three-slot "CASH LOOKED SMART" card appears
//         'stamp'    stamp n lands on the card
// Towers only ever show honest heights: bundles = pounds / 10,000, and a part bundle is a thinner sliver.
// THE RULE FOR A YEAR: the counter flaps when the voice names the year; each tower takes that year's closing
// figure when the voice gives it. Where the voice gives no figure at that point (the invested pot in 2023 and
// 2024, the cash pot in 2025 and 2026) the tower takes it with the flap, so the counter never stands over a tower
// that is a year or more behind it.
export type On = string | number | [string, number?, boolean?];
export type Cue =
  | {k: 'reset'; on: On; ofs?: number; cash: number; invested: number; year: number}
  | {k: 'year'; on: On; ofs?: number; year: number}
  | {k: 'cash' | 'invested'; on: On; ofs?: number; to: number; until?: On; untilOfs?: number; fee?: boolean}
  | {k: 'card'; on: On; ofs?: number}
  | {k: 'stamp'; on: On; ofs?: number; n: 1 | 2 | 3};

export const CUES: Cue[] = [
  // ------------------------------------------------------------------ S1, scenes 1-3: the cold open shows the END
  {k: 'reset', on: 0, cash: START, invested: START, year: 2017},
  // "ten years ago": the counter runs 2017 to 2026, one flap every 8 frames
  ...[2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026].map((year, i): Cue => ({k: 'year', on: 'ten years ago', ofs: 8 * i, year})),
  {k: 'cash', on: 'eleven grand today', to: CASH[2026]}, // "is about a hundred and ELEVEN grand today"
  {k: 'invested', on: 'invested', ofs: 6, to: INVESTED[2026], until: 'three hundred'}, // "invested, is just under THREE hundred"
  {k: 'card', on: 'stop at three of them'},
  // ------------------------------------------------------------ S2, scenes 4-8: the world REWINDS to 1 January 2017
  {k: 'reset', on: SCENE[4], cash: START, invested: START, year: 2017},
  {k: 'invested', on: 'up nearly twelve percent', to: INVESTED[2017]},
  {k: 'cash', on: 'a hundred and forty eight pounds', to: CASH[2017]},
  // ------------------------------------------------------------------------------------ S3, scenes 9-11: 2018, 2019
  // THE RUNNING GAG: the voice says "cash looks smart" three times, and each time a stamp hits the card on the
  // last syllable of "smart". All three are cued the same way.
  {k: 'stamp', on: ['cash looks smart', 1, true], ofs: -2, n: 1},
  {k: 'year', on: 'twenty eighteen', year: 2018},
  {k: 'invested', on: 'down three percent', to: INVESTED[2018]},
  {k: 'cash', on: 'two hundred and twenty eight pounds', to: CASH[2018]},
  {k: 'year', on: 'twenty nineteen', year: 2019},
  {k: 'invested', on: 'up nearly twenty three percent', to: INVESTED[2019]},
  {k: 'cash', on: 'eight hundred pounds in three years', to: CASH[2019]},
  // ------------------------------------------------------------------------------------------ S4, scenes 12-16: 2020
  {k: 'year', on: 'twenty twenty', year: 2020}, // the first "twenty twenty" in the voice: "and then it's twenty twenty"
  {k: 'invested', on: 'drops roughly sixteen percent', to: INVESTED_2020_LOW}, // spring 2020: about 112,000
  {k: 'stamp', on: ['cash looks smart', 2, true], ofs: -2, n: 2},
  {k: 'invested', on: 'was at a hundred and forty nine thousand', to: INVESTED[2020]},
  {k: 'cash', on: 'sixty pounds a year', to: CASH[2020]},
  // ------------------------------------------------------------------------------------ S5, scenes 17-22: 2021, 2022
  {k: 'year', on: 'twenty twenty one', year: 2021},
  {k: 'invested', on: 'adds another twenty three percent', to: INVESTED[2021]},
  {k: 'cash', on: 'one thousand and eighty pounds', to: CASH[2021]},
  {k: 'year', on: 'twenty twenty two', year: 2022},
  {k: 'invested', on: 'falls nearly eight percent', to: INVESTED[2022]},
  {k: 'stamp', on: ['cash looks smart', 3, true], ofs: -2, n: 3},
  {k: 'cash', on: 'the balance went up', to: CASH[2022]},
  // --------------------------------------------------------------- S6, scenes 23-28: 2023-24 and November 2026
  // Scenes 23 and 24 are about cash; the voice only gives the invested pot's two years afterwards, in scene 25
  // ("went from a hundred and sixty-nine thousand to two hundred and thirty-nine"). The tower does NOT wait for
  // that line: it takes its 2023 and 2024 closing figures as the counter flaps to each year, so every shot of
  // scenes 23-25 shows a true pairing. Scene 25's line is then a figure or a bracket over a tower that is already
  // right (S6: do not re-stage the growth there).
  {k: 'year', on: 'twenty twenty three', year: 2023},
  {k: 'invested', on: 'twenty twenty three', ofs: 12, to: INVESTED[2023]}, // with the flap
  {k: 'cash', on: 'cash is paying again', to: CASH[2023]},
  {k: 'year', on: 'twenty twenty four', year: 2024},
  {k: 'invested', on: 'twenty twenty four', ofs: 12, to: INVESTED[2024]}, // with the flap
  {k: 'cash', on: 'just under a hundred and seven thousand', to: CASH[2024]},
  {k: 'year', on: 'and it kept going', year: 2025},
  {k: 'cash', on: 'and it kept going', ofs: 10, to: CASH[2025]}, // never said: it lands with the flap
  {k: 'invested', on: 'two hundred and sixty nine thousand', to: INVESTED[2025]},
  {k: 'year', on: 'twenty twenty six', year: 2026},
  {k: 'cash', on: 'twenty twenty six', ofs: 10, to: CASH[2026]}, // with the flap; the voice gives the figure in scene 28
  {k: 'invested', on: 'just under two hundred and ninety nine thousand', to: INVESTED[2026]},
  // the charge leaves as the voice names it ("around SIX GRAND") and is gone before "two hundred and ninety-three"
  {k: 'invested', on: 'six grand', to: INVESTED_AFTER_FEE, fee: true},
  // ------------------------------------------------------------------- S7 and S8 (scenes 29-44): the world holds
];

// ---------------------------------------------------------------------------------------------------------- types
export type TowerId = 'cash' | 'invested';
export type TowerState = Layout & {
  id: TowerId;
  /** world x of the middle of its foot; its foot is on BASE */
  x: number;
  band: string;
  seed: number;
  /** the plan (every piece and shed of this tower in this epoch): for a glass, or a copy of the tower */
  pieces: Piece[];
  sheds: Shed[];
  changes: Change[];
  /** world point of the middle of the top note's near edge, riding smoothly over landings: hang labels from it */
  top: {x: number; y: number};
};
export type WorldState = {
  frame: number;
  /** the frame the current epoch began (the last reset) */
  since: number;
  /** what the counter reads (the year it is flapping to, if it is mid-flap) */
  year: number;
  /** the counter: it shows `to`; p runs 0 to 1 over the flap from `from` and is 1 whenever it is at rest */
  counter: {from: number; to: number; p: number; swing: number};
  cash: TowerState;
  invested: TowerState;
  /** the stamp card: the frame it appeared (or null); for each of the three stamps the frame it lands (given from
   *  STAMP_LEAD frames before, while it is on its way down; null before that); and whether each is down yet */
  card: {at: number | null; stamps: (number | null)[]; down: boolean[]};
  /** the 2-frame impact shake (px), zero on every other frame */
  shake: {x: number; y: number};
};
export type Timeline = {
  at: (f: number, sky?: number) => WorldState;
  /** the canonical two-shot: it fits both towers and only ever pulls back within an epoch */
  twoShot: (f: number) => Cam;
  /** a close shot of one tower that only ever pulls back (see solo below) */
  solo: (which: TowerId, f: number, opts?: {since?: number; sx?: number; max?: number}) => Cam;
  /** frames on which something hits hard (a stamp, the last bundle of a long rain) */
  impacts: number[];
  epochs: Epoch[];
};
type Epoch = {from: number; year0: number; flips: {at: number; year: number}[]; cash: TowerPlan; invested: TowerPlan; cam: {a: number; b: number; s0: number; s1: number}[]};

const TOWER = {
  cash: {x: CASHX, band: BLUE, seed: 5, idle: 0.9, period: 61, swayGain: 1, dir: -1},
  invested: {x: INVX, band: GREEN, seed: 9, idle: 1.0, period: 73, swayGain: 1.25, dir: 1},
} as const;
/** a stamp is in the air for this many frames before it lands: card.stamps gives its landing frame from then on */
export const STAMP_LEAD = 6;
export const FLAP_FRAMES = 6;
/** the two-shot keeps this world point fixed on the screen while it pulls back */
export const PIVOT = {x: 731, y: 900};
/** the scale at which a tower of h world px (and the label above it) fits the two-shot: CLOSE at the start, 1 at the end */
export const fitScale = (h: number) => Math.min(CLOSE, Math.max(1, 900 / (h + BD + 149)));

const frameOf = (on: On, ofs = 0): number => (typeof on === 'number' ? on : typeof on === 'string' ? F(on) : F(on[0], on[1] ?? 1, on[2] ?? false)) + ofs;

/** Build a timeline from a table of cues. The video's own is TIMELINE (below); KitDemo builds a short one. */
export const makeTimeline = (cues: Cue[]): Timeline => {
  const epochs: Epoch[] = [];
  const impacts: number[] = [];
  let cardAt: number | null = null;
  const stamps: (number | null)[] = [null, null, null];
  cues.forEach((c, i) => {
    const at = frameOf(c.on, c.ofs);
    const what = `cue ${i} (${c.k} on ${JSON.stringify(c.on)})`;
    if (c.k === 'reset') {
      epochs.push({from: at, year0: c.year, flips: [], cash: planOf(c.cash, at), invested: planOf(c.invested, at), cam: []});
      return;
    }
    const ep = epochs[epochs.length - 1];
    if (!ep) throw new Error(`Timeline: ${what} comes before the first reset`);
    if (at < ep.from) throw new Error(`Timeline: ${what} lands on frame ${at}, before its epoch starts (${ep.from}). Keep the rows in time order.`);
    if (c.k === 'year') {
      const prev = ep.flips[ep.flips.length - 1];
      if (prev && at < prev.at + FLAP_FRAMES) throw new Error(`Timeline: ${what} starts before the flap before it has landed`);
      ep.flips.push({at, year: c.year});
    } else if (c.k === 'card') {
      cardAt = at;
    } else if (c.k === 'stamp') {
      stamps[c.n - 1] = at;
      impacts.push(at);
    } else {
      const plan = ep[c.k];
      const t = TOWER[c.k];
      const before = poundsAt(plan, at - 1e-3);
      const end = c.until !== undefined ? frameOf(c.until, c.untilOfs) : undefined;
      let done: number;
      try {
        done = changeTo(plan, c.to, at, {end, seed: t.seed * 100 + i, dir: t.dir, fee: c.fee});
      } catch (e) {
        throw new Error(`Timeline: ${what}: ${(e as Error).message}`);
      }
      if (c.to > before) {
        // the last bundle of a long rain lands hardest
        if (end !== undefined) impacts.push(Math.round(done));
        if (c.k === 'invested') {
          // the two-shot pulls back to fit the taller tower, starting as the rain does
          const sPrev = ep.cam.length ? ep.cam[ep.cam.length - 1].s1 : fitScale((START / 10000) * BH);
          const s1 = Math.min(sPrev, fitScale((c.to / 10000) * BH));
          if (s1 < sPrev - 1e-6) ep.cam.push({a: at - 10, b: Math.max(done + 12, at + 26), s0: sPrev, s1});
        }
      }
    }
  });
  if (!epochs.length) throw new Error('Timeline: no reset cue');
  const epochAt = (f: number) => {
    let e = epochs[0];
    for (const x of epochs) if (f >= x.from) e = x;
    return e;
  };
  const tower = (id: TowerId, ep: Epoch, f: number, sky?: number): TowerState => {
    const t = TOWER[id], plan = ep[id];
    const lay = layoutTower(plan.pieces, f, t.seed, {idle: t.idle, period: t.period, swayGain: t.swayGain, sheds: plan.sheds, changes: plan.changes, start: plan.start, sky});
    return {...lay, id, x: t.x, band: t.band, seed: t.seed, pieces: plan.pieces, sheds: plan.sheds, changes: plan.changes, top: {x: t.x + lay.topX, y: BASE - lay.ride}};
  };
  const at = (f: number, sky?: number): WorldState => {
    const ep = epochAt(f);
    let from = ep.year0, to = ep.year0, flipAt = -1e9, knock = 0;
    for (const fl of ep.flips) {
      if (f > fl.at) {
        from = to;
        to = fl.year;
        flipAt = fl.at;
        // each landing flap gives the hanging sheet a very small push
        knock += 0.16 * kick(f - fl.at - FLAP_FRAMES, 16, 0.14);
      }
    }
    const t = f - ep.from;
    // a slow swing on its strings that never quite dies
    const swing = 1.0 * Math.exp(-t / 40) * Math.cos((2 * Math.PI * t) / 37) + 0.55 * Math.sin((2 * Math.PI * f) / 83 + 1) + knock;
    const hit = impacts.find((x) => f === x || f === x + 1);
    return {
      frame: f,
      since: ep.from,
      year: to,
      counter: {from, to, p: cl((f - flipAt) / FLAP_FRAMES), swing},
      cash: tower('cash', ep, f, sky),
      invested: tower('invested', ep, f, sky),
      card: {at: cardAt !== null && f >= cardAt ? cardAt : null, stamps: stamps.map((s) => (s !== null && f >= s - STAMP_LEAD ? s : null)), down: stamps.map((s) => s !== null && f >= s)},
      shake: hit === undefined ? {x: 0, y: 0} : f === hit ? {x: 0, y: 5} : {x: 0, y: -3},
    };
  };
  const twoShot = (f: number): Cam => {
    const ep = epochAt(f);
    let s = fitScale((START / 10000) * BH);
    for (const m of ep.cam) {
      if (f >= m.b) s = m.s1;
      else if (f > m.a) s = Math.exp(Math.log(m.s0) + (Math.log(m.s1) - Math.log(m.s0)) * eio(seg(f, m.a, m.b)));
    }
    return camFix(s, PIVOT.x, PIVOT.y, PIVOT.x, PIVOT.y);
  };
  const solo = (which: TowerId, f: number, opts: {since?: number; sx?: number; max?: number} = {}): Cam => {
    const ep = epochAt(f);
    const {sx = 640, max = 2} = opts;
    const since = Math.max(ep.from, Math.min(f, opts.since ?? ep.from));
    const s = Math.min(max, (900 - 120) / (fitHeight(ep[which], since, f) + BD + 60));
    return camFix(s, TOWER[which].x, BASE, sx, 900);
  };
  return {at, twoShot, solo, impacts, epochs};
};

/** the video's timeline */
export const TIMELINE = makeTimeline(CUES);
/** The state of the world on any frame of the video. sky = world y that falling bundles start from (World passes
 *  the top of its own frame; leave it out otherwise). */
export const worldAt = (frame: number, sky?: number): WorldState => TIMELINE.at(frame, sky);
/** The canonical two-shot on any frame: both towers, the counter and the card, as close as the taller tower allows
 *  (1.85 in 2017 down to 1.0 at the end). It only pulls back. */
export const twoShot = (frame: number): Cam => TIMELINE.twoShot(frame);
/** A close shot of one tower: its foot at screen (sx, 900), as close as the tower allows (at most `max`). CUT to
 *  it, never move to it, and pass the frame of that cut as `since`:
 *    const cam = solo('invested', f, {since: CUT});
 *  It is fitted to the TALLEST the tower has stood between `since` and f, so it holds or pulls back and never pushes
 *  in, even while the tower sheds (2018, the 2020 crash, 2022, the fee). Without `since` it is fitted to the
 *  tallest the tower has stood since the world last reset (frame 0 or scene 4): safe, but wider than need be. */
export const solo = (which: TowerId, frame: number, opts: {since?: number; sx?: number; max?: number} = {}): Cam => TIMELINE.solo(which, frame, opts);
/** Frames on which any camera may jump in scale without it being a push-in: the first frame of each section and of
 *  each epoch (frame 0, scene 4). World adds the `cuts` you declare. */
export const KIT_CUTS: number[] = [...new Set([...SECTIONS.map((s) => s.from), ...TIMELINE.epochs.map((e) => e.from)])].sort((a, b) => a - b);
/** the top of the frame in world y under a camera, less a margin: where World lets bundles fall in from */
export const skyOf = (c: Cam) => c.y - H / 2 / c.s - 70;
/** 0 to 1 over the first frames of the epoch (for things that pop up when a shot opens) */
export const opening = (w: WorldState, frames = 8) => cl((w.frame - w.since) / frames);
