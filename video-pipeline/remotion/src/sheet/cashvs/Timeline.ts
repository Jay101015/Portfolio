import {BASE, BD, BH, BLUE, CASHX, CLOSE, Cam, GREEN, H, INVX, camFix, cl, eio, kick, lerp, pairCam, pairShift, seg} from './kit';
import {CASH, INVESTED, INVESTED_2020_LOW, INVESTED_AFTER_FEE, START} from './data';
import {F, SCENE, SECTIONS} from './time';
import {Change, Layout, Piece, Shed, TowerPlan, changeTo, fitHeight, layoutTower, planOf, poundsAt, standing} from './tower';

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
//   k     'reset'    a cut: both towers stand at the given pounds, the counter shows the year (0 = four blank flaps).
//                    The top bundles settle unless still: true. disc: 'vs' stands the disc between the tent cards.
//         'year'     the counter flaps to that year, over `frames` frames (default 6; a slow, heavy flap is 10 to 14).
//                    A flap to the year it already shows turns all four cells (the blank-to-blank flap of the close).
//         'cash' / 'invested'   that tower changes to `to` pounds: the first bundle LANDS (or the first leaves) on
//                    the cue. `until` (a cue) stretches a long rain so its last bundle lands there. fee: true
//                    marks what leaves as a charge (it reddens as it goes). lift: true = what leaves goes UP and
//                    out of the top of the frame (the rewind), `gap` frames apart.
//         'card'     the three-slot "CASH LOOKED SMART" card drops in on its strings; off: true takes it down (one
//                    string lets go, it swings and falls behind the table). A reset clears it.
//         'stamp'    stamp n lands on the card
//         'disc'     the disc between the tent cards turns over to `to` ('vs' or 'or'), or (to: null) slides forward
//                    off the front edge of the table (it stands in front of the towers)
// Towers only ever show honest heights: bundles = pounds / 10,000, and a part bundle is a thinner sliver.
// THE RULE FOR A YEAR: the counter flaps when the voice names the year (timed so the flap LANDS on the year's last
// word); each tower takes that year's closing figure when the voice gives it. Where the voice gives no figure at
// that point (the invested pot in 2023 and 2024, the cash pot in 2025) the tower takes it with the flap. The
// counter is never more than one year-end ahead of a tower, and a tower is never ahead of the counter.
export type On = string | number | [string, number?, boolean?];
export type DiscFace = 'vs' | 'or';
export type Cue =
  | {k: 'reset'; on: On; ofs?: number; cash: number; invested: number; year: number; still?: boolean; disc?: DiscFace}
  | {k: 'year'; on: On; ofs?: number; year: number; frames?: number}
  | {k: 'cash' | 'invested'; on: On; ofs?: number; to: number; until?: On; untilOfs?: number; fee?: boolean; lift?: boolean; gap?: number}
  | {k: 'card'; on: On; ofs?: number; off?: boolean}
  | {k: 'stamp'; on: On; ofs?: number; n: 1 | 2 | 3}
  | {k: 'disc'; on: On; ofs?: number; to: DiscFace | null};
/** the year a blank counter "shows" */
export const BLANK = 0;

export const CUES: Cue[] = [
  // ------------------------------------------------------------------ S1, scenes 1-3: the cold open shows the END
  {k: 'reset', on: 0, cash: START, invested: START, year: 2017, disc: 'vs'},
  // "ten years ago": the counter runs 2017 to 2025, one flap every 8 frames; the last flap is slower and heavier
  // and LANDS on "today" (0:04.2)
  ...[2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025].map((year, i): Cue => ({k: 'year', on: 'ten years ago', ofs: 8 * i, year})),
  {k: 'cash', on: 'eleven grand today', to: CASH[2026]}, // "is about a hundred and ELEVEN grand today" (0:03.4)
  {k: 'year', on: 'today', ofs: -10, year: 2026, frames: 10},
  {k: 'disc', on: 'the same hundred grand', to: null}, // 0:05.0: the "vs" disc slides off the front edge of the table
  {k: 'invested', on: 'invested', ofs: 6, to: INVESTED[2026], until: 'three hundred'}, // 0:06.5 to 0:08.1
  {k: 'card', on: 'but a few times along the way'}, // 0:25.2, scene 3: the teaser (empty; it goes on the cut at 0:33.3)
  // ------------------------------------------------------------ S2, scenes 4-8: the world REWINDS to 1 January 2017
  // The cut at 0:33.3 changes only the size: the counter still reads 2026 and both towers are at their final
  // heights (the invested one runs out of the top of the close frame). Then the counter flaps back, eight flaps
  // of 5 frames and a slow last one that lands on "seventeen" (0:35.1), while the bundles lift off the towers and
  // go up out of frame: invested down to ten by 0:35.2, cash at 0:34.5.
  {k: 'reset', on: SCENE[4], cash: CASH[2026], invested: INVESTED[2026], year: 2026, still: true},
  ...[2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018].map((year, i): Cue => ({k: 'year', on: SCENE[4], ofs: 2 + 5 * i, year, frames: 5})),
  {k: 'invested', on: SCENE[4], ofs: 2, to: START, lift: true, gap: 2.7},
  {k: 'cash', on: SCENE[4], ofs: 35, to: START, lift: true, gap: 3},
  {k: 'year', on: SCENE[4], ofs: 44, year: 2017, frames: 10},
  {k: 'invested', on: 'up nearly twelve percent', to: INVESTED[2017]},
  {k: 'cash', on: 'a hundred and forty eight pounds', ofs: 20, to: CASH[2017]}, // the sheet lands on "forty-eight" (1:04.6)
  // ------------------------------------------------------------------------------------ S3, scenes 9-11: 2018, 2019
  // THE RUNNING GAG: the card drops in on "the first time cash looks smart" (1:17.7) and takes a stamp each time
  // the voice counts one: on "good" of "feeling pretty good about yourself" (1:38.3), on "second" (2:06.7) and on
  // "third" (3:19.6).
  {k: 'card', on: 'the first time cash looks smart'},
  {k: 'year', on: 'twenty eighteen', year: 2018},
  {k: 'invested', on: 'markets drop', ofs: 1, to: INVESTED[2018]}, // 1:21.6
  {k: 'cash', on: 'two hundred and twenty eight pounds', to: CASH[2018]},
  {k: 'stamp', on: 'feeling pretty good about yourself', ofs: 14, n: 1},
  {k: 'year', on: 'twenty nineteen', ofs: 4, year: 2019},
  {k: 'invested', on: 'up nearly twenty three percent', to: INVESTED[2019]},
  {k: 'cash', on: 'eight hundred pounds in three years', to: CASH[2019]},
  // ------------------------------------------------------------------------------------------ S4, scenes 12-16: 2020
  // one slow, heavy flap (12 frames) that lands on the second "twenty" of "and then it's twenty twenty" (1:55.3)
  {k: 'year', on: 'twenty twenty', ofs: 6, year: 2020, frames: 12},
  {k: 'invested', on: 'drops roughly sixteen percent', to: INVESTED_2020_LOW}, // spring 2020: about 112,000
  {k: 'stamp', on: "that's the second time", ofs: 11, n: 2},
  // "By the end of that same year" (2:27.7): the rain starts at 2:28.0 and is complete before the figure at 2:30.1
  {k: 'invested', on: 'by the end of that same year', ofs: 10, to: INVESTED[2020], until: 'by the end of that same year', untilOfs: 52},
  {k: 'cash', on: 'sixty pounds a year', to: CASH[2020]},
  // ------------------------------------------------------------------------------------ S5, scenes 17-22: 2021, 2022
  {k: 'year', on: 'twenty twenty one', ofs: 4, year: 2021},
  {k: 'invested', on: 'adds another twenty three percent', to: INVESTED[2021]},
  {k: 'cash', on: 'one thousand and eighty pounds', to: CASH[2021]},
  {k: 'year', on: 'twenty twenty two', ofs: 2, year: 2022, frames: 12}, // slow: it lands on "twenty-two" (3:05.1)
  {k: 'invested', on: 'falls nearly eight percent', to: INVESTED[2022]},
  {k: 'stamp', on: "that's the third time", ofs: 12, n: 3},
  {k: 'cash', on: 'the balance went up', to: CASH[2022]},
  // --------------------------------------------------------------- S6, scenes 23-28: 2023-24 and November 2026
  {k: 'card', on: 'then cash gets its moment', ofs: 6, off: true}, // 3:45.8: taken down, for good
  // Scenes 23 and 24 are about cash; the voice only gives the invested pot's two years afterwards, in scene 25
  // ("went from a hundred and sixty-nine thousand to two hundred and thirty-nine"). The tower does NOT wait for
  // that line: it takes its 2023 and 2024 closing figures as the counter flaps to each year, so every shot of
  // scenes 23-25 shows a true pairing. Scene 25's line is then a level strip and a figure over a tower that is
  // already right (S6: do not re-stage the growth there; see KIT AMENDMENTS in the plan).
  {k: 'year', on: 'twenty twenty three', ofs: 6, year: 2023},
  {k: 'invested', on: 'twenty twenty three', ofs: 14, to: INVESTED[2023]}, // with the flap
  {k: 'cash', on: 'cash is paying again', ofs: 13, to: CASH[2023]}, // the slab lands on "paying" (3:53.9)
  {k: 'year', on: 'twenty twenty four', ofs: 2, year: 2024},
  {k: 'invested', on: 'twenty twenty four', ofs: 12, to: INVESTED[2024]}, // with the flap
  {k: 'cash', on: 'two best years', ofs: 8, to: CASH[2024]}, // the second slab lands on "best" (4:06.2)
  // 2025: the counter flaps on "And it kept going" (4:26.0), not on "twenty twenty-five" three seconds later, so
  // "£269,000" never stands under a counter that still reads 2024. The cash slab lands with the flap; the rain on
  // the invested tower starts with it and its last bundle lands as the figure settles.
  {k: 'year', on: 'and it kept going', year: 2025},
  {k: 'cash', on: 'and it kept going', ofs: 10, to: CASH[2025]}, // never said: it lands with the flap
  {k: 'invested', on: 'and it kept going', ofs: 14, to: INVESTED[2025], until: 'two hundred and sixty nine thousand', untilOfs: 30},
  {k: 'year', on: 'twenty twenty six', year: 2026},
  // 4:38.1: the last three bundles, the final one on "ninety-nine" (4:39.3); the last cash slab lands with them
  {k: 'invested', on: 'just under two hundred and ninety nine thousand', to: INVESTED[2026], until: 'just under two hundred and ninety nine thousand', untilOfs: 38},
  {k: 'cash', on: 'just under two hundred and ninety nine thousand', ofs: 8, to: CASH[2026]},
  // the charge leaves from 4:49.6 ("over ten YEARS that's around six grand") and is gone before the red figure
  // settles on "grand"
  {k: 'invested', on: 'six grand', ofs: -27, to: INVESTED_AFTER_FEE, fee: true},
  // ------------------------------------------------------------------- S7 and S8 (scenes 29-43): the world holds
  // -------------------------------------------------------- scene 44 (8:43.5): the ending is the opening frame again
  // Both towers at £100,000, the counter's four flaps blank, the disc reading "vs". This is the one moment the
  // towers are not the pots at their real heights, and it is on purpose. On "now" the counter makes one slow flap
  // from blank to blank; on "or" the disc turns over.
  {k: 'reset', on: SCENE[44], cash: START, invested: START, year: BLANK, disc: 'vs'},
  {k: 'year', on: 'right now', ofs: 5, year: BLANK, frames: 14},
  {k: 'disc', on: 'cash or invested', ofs: 13, to: 'or'},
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
  /** the counter: it shows `to`; p runs 0 to 1 over the flap from `from` and is 1 whenever it is at rest. A year
   *  of BLANK (0) is four blank flaps. all = every cell turns (a flap to the year it already shows) */
  counter: {from: number; to: number; p: number; swing: number; all: boolean};
  cash: TowerState;
  invested: TowerState;
  /** the stamp card: the frame it dropped in (null while it is not up: before its cue, after a reset, and once it
   *  has fallen behind the table, CARD_OUT frames after it is taken down); off = the frame it is taken down (null
   *  until then); for each of the three stamps the frame it lands (given from STAMP_LEAD frames before, while it is
   *  on its way down; null before that); and whether each is down yet */
  card: {at: number | null; off: number | null; stamps: (number | null)[]; down: boolean[]};
  /** the disc between the tent cards (null = none): the face it shows or is turning to, the face before, p 0 to 1
   *  over the turn (1 at rest), the frame it appeared, and the frame it started to slide off the front of the table (or null) */
  disc: {face: DiscFace; from: DiscFace; p: number; at: number; out: number | null} | null;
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
type Epoch = {from: number; year0: number; flips: {at: number; year: number; frames: number}[]; cash: TowerPlan; invested: TowerPlan; cam: {a: number; b: number; s0: number; s1: number}[]; card: {on: number; off: number | null} | null; disc0: DiscFace | null; disc: {at: number; to: DiscFace | null}[]};

const TOWER = {
  cash: {x: CASHX, band: BLUE, seed: 5, idle: 0.9, period: 61, swayGain: 1, dir: -1},
  invested: {x: INVX, band: GREEN, seed: 9, idle: 1.0, period: 73, swayGain: 1.25, dir: 1},
} as const;
/** a stamp is in the air for this many frames before it lands: card.stamps gives its landing frame from then on */
export const STAMP_LEAD = 6;
export const FLAP_FRAMES = 6;
/** the card has fallen behind the table this many frames after it is taken down; the disc takes DISC_OUT to slide
 *  off the front of the table and DISC_TURN to turn over */
export const CARD_OUT = 30, DISC_OUT = 14, DISC_TURN = 10;
/** the two-shot keeps this world point fixed on the screen while it pulls back (see pairCam() in kit.ts: from
 *  PAIR-D outward the pair also slides left, to leave the right-hand column free) */
export {PIVOT} from './kit';
/** the scale at which a tower of h world px (and the label above it) fits the two-shot: CLOSE at the start, 1 at the end */
export const fitScale = (h: number) => Math.min(CLOSE, Math.max(1, 900 / (h + BD + 149)));

const frameOf = (on: On, ofs = 0): number => (typeof on === 'number' ? on : typeof on === 'string' ? F(on) : F(on[0], on[1] ?? 1, on[2] ?? false)) + ofs;

/** Build a timeline from a table of cues. The video's own is TIMELINE (below); KitDemo builds a short one. */
export const makeTimeline = (cues: Cue[]): Timeline => {
  const epochs: Epoch[] = [];
  const impacts: number[] = [];
  const stamps: (number | null)[] = [null, null, null];
  cues.forEach((c, i) => {
    const at = frameOf(c.on, c.ofs);
    const what = `cue ${i} (${c.k} on ${JSON.stringify(c.on)})`;
    if (c.k === 'reset') {
      const plan = (pounds: number): TowerPlan => (c.still ? {pieces: standing(pounds), sheds: [], changes: [], start: pounds} : planOf(pounds, at));
      epochs.push({from: at, year0: c.year, flips: [], cash: plan(c.cash), invested: plan(c.invested), cam: [], card: null, disc0: c.disc ?? null, disc: []});
      return;
    }
    const ep = epochs[epochs.length - 1];
    if (!ep) throw new Error(`Timeline: ${what} comes before the first reset`);
    if (at < ep.from) throw new Error(`Timeline: ${what} lands on frame ${at}, before its epoch starts (${ep.from}). Keep the rows in time order.`);
    if (c.k === 'year') {
      const prev = ep.flips[ep.flips.length - 1];
      if (prev && at < prev.at + prev.frames) throw new Error(`Timeline: ${what} starts before the flap before it has landed`);
      ep.flips.push({at, year: c.year, frames: c.frames ?? FLAP_FRAMES});
    } else if (c.k === 'card') {
      if (c.off) {
        if (!ep.card || ep.card.off !== null) throw new Error(`Timeline: ${what} takes the card down, but it is not up`);
        ep.card.off = at;
      } else ep.card = {on: at, off: null};
    } else if (c.k === 'disc') {
      ep.disc.push({at, to: c.to});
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
        done = changeTo(plan, c.to, at, {end, seed: t.seed * 100 + i, dir: t.dir, fee: c.fee, lift: c.lift, gap: c.gap});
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
    let from = ep.year0, to = ep.year0, flipAt = -1e9, flipN = FLAP_FRAMES, knock = 0;
    for (const fl of ep.flips) {
      if (f > fl.at) {
        from = to;
        to = fl.year;
        flipAt = fl.at;
        flipN = fl.frames;
        // each landing flap gives the hanging sheet a small push: a slow, heavy flap a bigger one, and the sign
        // dips a little as a slow flap starts
        const heavy = fl.frames / FLAP_FRAMES;
        knock += 0.16 * heavy * heavy * kick(f - fl.at - fl.frames, 16, 0.14) - (heavy > 1.5 ? 0.12 * heavy * kick(f - fl.at, 2 * fl.frames, 0.2) : 0);
      }
    }
    // the stamp card and the disc belong to the epoch: a reset clears both
    const cd = ep.card;
    const cardUp = cd !== null && f >= cd.on && (cd.off === null || f < cd.off + CARD_OUT);
    // a disc the epoch opens with is standing from its first frame (a cut shows it there)
    let disc: WorldState['disc'] = ep.disc0 ? {face: ep.disc0, from: ep.disc0, p: 1, at: ep.from - 100, out: null} : null;
    for (const d of ep.disc) {
      if (f < d.at) break;
      if (d.to === null) disc = disc && f < d.at + DISC_OUT ? {...disc, out: d.at} : null;
      else disc = disc ? {...disc, from: disc.face, face: d.to, p: cl((f - d.at) / DISC_TURN)} : {face: d.to, from: d.to, p: 1, at: d.at, out: null};
    }
    const t = f - ep.from;
    // a slow swing on its strings that never quite dies
    const swing = 1.0 * Math.exp(-t / 40) * Math.cos((2 * Math.PI * t) / 37) + 0.55 * Math.sin((2 * Math.PI * f) / 83 + 1) + knock;
    const hit = impacts.find((x) => f === x || f === x + 1);
    return {
      frame: f,
      since: ep.from,
      year: to,
      counter: {from, to, p: cl((f - flipAt) / flipN), swing, all: from === to && flipAt > -1e8},
      cash: tower('cash', ep, f, sky),
      invested: tower('invested', ep, f, sky),
      card: {at: cardUp && cd ? cd.on : null, off: cardUp && cd && cd.off !== null && f >= cd.off ? cd.off : null, stamps: stamps.map((s) => (s !== null && f >= s - STAMP_LEAD ? s : null)), down: stamps.map((s) => s !== null && f >= s)},
      disc,
      shake: hit === undefined ? {x: 0, y: 0} : f === hit ? {x: 0, y: 5} : {x: 0, y: -3},
    };
  };
  const twoShot = (f: number): Cam => {
    const ep = epochAt(f);
    let s = fitScale((START / 10000) * BH), shift = pairShift(s);
    for (const m of ep.cam) {
      if (f >= m.b) {
        s = m.s1;
        shift = pairShift(s);
      } else if (f > m.a) {
        // one eased move: the scale in its logarithm, and the pair's slide to the left along with it
        const q = eio(seg(f, m.a, m.b));
        s = Math.exp(Math.log(m.s0) + (Math.log(m.s1) - Math.log(m.s0)) * q);
        shift = lerp(pairShift(m.s0), pairShift(m.s1), q);
      }
    }
    return pairCam(s, shift);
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
/** The canonical two-shot on any frame: both towers and the counter, as close as the taller tower allows (1.85 in
 *  2017 down to 1.0 at the end). It only pulls back within an epoch. See shots.ts for the named sizes. */
export const twoShot = (frame: number): Cam => TIMELINE.twoShot(frame);
/** A close shot of one tower: its foot at screen (sx, 900), as close as the tower allows (at most `max`). CUT to
 *  it, never move to it, and pass the frame of that cut as `since`:
 *    const cam = solo('invested', f, {since: CUT});
 *  It is fitted to the TALLEST the tower has stood between `since` and f, so it holds or pulls back and never pushes
 *  in, even while the tower sheds (2018, the 2020 crash, 2022, the fee). Without `since` it is fitted to the
 *  tallest the tower has stood since the world last reset (frame 0 or scene 4): safe, but wider than need be. */
export const solo = (which: TowerId, frame: number, opts: {since?: number; sx?: number; max?: number} = {}): Cam => TIMELINE.solo(which, frame, opts);
/** Frames on which any camera may jump in scale without it being a push-in: the first frame of each section and of
 *  each epoch (frame 0, scene 4, scene 44). World adds the `cuts` you declare. */
export const KIT_CUTS: number[] = [...new Set([...SECTIONS.map((s) => s.from), ...TIMELINE.epochs.map((e) => e.from)])].sort((a, b) => a - b);
/** the top of the frame in world y under a camera, less a margin: where World lets bundles fall in from */
export const skyOf = (c: Cam) => c.y - H / 2 / c.s - 70;
/** 0 to 1 over the first frames of the epoch (for things that pop up when a shot opens) */
export const opening = (w: WorldState, frames = 8) => cl((w.frame - w.since) / frames);

/** A run of the counter that is a SECTION's own (the kit's world does not change): from frame `at` the counter
 *  flaps through `years`, one every `frames` frames, and stays on the last. Spread it over the kit's state:
 *  state={{...w, ...counterRun(w, f, F('same ten years'), [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026])}}.
 *  End on the year the kit's world is on: the hand-in check compares the two at a section's edges. */
export const counterRun = (w: WorldState, f: number, at: number, years: number[], frames = 3): Pick<WorldState, 'counter' | 'year'> => {
  if (f < at || !years.length) return {counter: w.counter, year: w.year};
  const i = Math.min(years.length - 1, Math.floor((f - at) / frames));
  const from = i === 0 ? w.counter.to : years[i - 1], to = years[i];
  return {year: to, counter: {from, to, p: cl((f - at - i * frames) / frames), swing: w.counter.swing + 0.3 * kick(f - at - years.length * frames, 16, 0.14), all: false}};
};
