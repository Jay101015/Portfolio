import {BASE, BD, BH, BW, CASHX, CLOSE, Cam, H, INVX, MIDX, P, PAIR_RIGHT, SAFE, TABLE_TOP, W, camDrift, camFix, camMove, cl, counterK, eio, lerp, nailAt, pairCam, seg} from './kit';
import {COUNTER_H, COUNTER_W, HANG} from './Flap';
import {CARD_PLACE, STAMP_CARD} from './Props';
import {INVESTED} from './data';
import {TowerId, fitScale, solo, twoShot, worldAt} from './Timeline';
import type {Show} from './World';

// THE NAMED SHOTS. The plan calls every shot by a name (PAIR-A, SINGLE-CASH, TABLE, ...). shot(name) gives the
// camera for it, what of the world it shows, and (for the inserts and the phone and table shots) how far the world
// is pushed back, so that eight sections frame "SINGLE-CASH" identically. Spread a shot into <World>:
//
//   const S = shot('SINGLE-CASH');
//   <World frame={f} camera={S.cam} show={S.show} far={S.far} cuts={[CUT]} screen={...} />
//
// or, for a section with several shots, list them once and let sequence() do the cutting:
//
//   const SEQ = sequence([
//     [SECTIONS[2].from, shot('PAIR')],
//     [CUT1, shot('TOP-CASH', {since: CUT1})],
//     [PULL, pull(shot('TOP-CASH', {since: CUT1}), shot('SINGLE-CASH'), PULL, 20)],   // a move, not a cut
//   ]);
//   <World frame={f} {...SEQ.at(f)} screen={...} />
//
// World still checks every frame against the one before and throws on a push-in: a cut is only allowed on the
// frames sequence() lists (the start of each shot that is not a pull). pull() throws if it is asked to go closer.
//
// ON-SCREEN SIZES (one bundle is 200 world px wide and 24 thick; multiply by the shot's scale):
//   PAIR-A   1.85   bundle 370 x 44 px   2017, 2018; the ending. Counter digits 81 px. (The live two-shot is at
//                   1.79 from 2019's landing until the end-of-2020 rain: a cut to PAIR in those months gets that.)
//   PAIR-B   1.66   bundle 332 x 40      end of 2020
//   PAIR-C   1.44   bundle 288 x 35      2021, 2022 (2023 stands at 1.37: the two-shot steps back a little)
//   PAIR-D   1.19   bundle 238 x 29      2024. From here out the pair sits left: invested tower's right edge at x 1208
//   WIDE     1.00   bundle 200 x 24      2025, November 2026 and everything after; the cold open's result
//   PAIR            whichever of those the two-shot is at on that frame, with its pull-backs: USE THIS for a pair
//                   shot that runs over a landing. The fixed sizes are for a cut to a size at rest.
//   SINGLE-CASH     2.0   bundle 400 x 48. Tower foot at (640, 900). The glass shot: see SINGLE for where things go.
//   SINGLE-SHARP    2.0   the same frame with no kit tower in it: S7 stands its own tower on (CASHX, BASE)
//   SINGLE-INV      to fit (2.0 at most): invested tower's foot at (1280, 900), the left of the frame free
//   TOP-CASH / TOP-INV / TOP-SHARP   4.0   bundle 800 x 96. The tower's top edge at (960, 640): the top two
//                   bundles fill the lower half of the frame.
//   TABLE           2.6   bundle 520 x 62. The table top close: its far edge at y 354, the towers' feet at y 484,
//                   your objects in World's `front` layer (sharp); the world behind is pushed back (far 0.3).
//   TABLE-CLEAR     2.6   the same table further right, no tower in frame, nothing pushed back
//   PHONE-INV / PHONE-CASH   1.25   the phone.png shot: the tower's foot at (250, 800), pushed back (far 0.34),
//                   a slow pull back from 1.266 that never quite stops. The phone is a screen guest at PHONE.
//   COUNTER         4.0   the counter alone on the wall, 760 x 308 px, digits 176 px
//   CARD, DIAL, CAVEAT, COUNT, DISCS, TAG   2.0   bare wall, nothing of the world in frame: your one object,
//                   large, in the `screen` layer. (CARD: <StampCard x={960} y={540} k={2.6} .../>; DIAL: r 350.)
//   TAPE            1.0   the WIDE pair pushed back (far 0.34) behind your tape

export type ShotName =
  | 'PAIR' | 'PAIR-A' | 'PAIR-B' | 'PAIR-C' | 'PAIR-D' | 'WIDE'
  | 'SINGLE-CASH' | 'SINGLE-INV' | 'SINGLE-SHARP'
  | 'TOP-CASH' | 'TOP-INV' | 'TOP-SHARP'
  | 'TABLE' | 'TABLE-CLEAR' | 'PHONE-INV' | 'PHONE-CASH'
  | 'COUNTER' | 'CARD' | 'DIAL' | 'CAVEAT' | 'COUNT' | 'DISCS' | 'TAPE' | 'TAG';
export type Shot = {
  name: string;
  /** the camera on a frame */
  cam: (f: number) => Cam;
  /** what of the world is in the shot */
  show: Show;
  /** how far the world is pushed back (World's `far`), on a frame */
  far: (f: number) => number;
  /** true for a pull(): it continues the shot before it, so its first frame is not a cut */
  move?: boolean;
};

const h = (pounds: number) => (pounds / 10000) * BH;
/** the scale of each pair size at rest */
export const PAIR_SCALE = {A: CLOSE, B: fitScale(h(INVESTED[2020])), C: fitScale(h(INVESTED[2021])), D: fitScale(h(INVESTED[2024])), WIDE: 1};
/** Where things go in the SINGLE-CASH composition (screen px), so every glass shot is the same frame: the tower's
 *  foot, the baseline of the figure above it, the tag's pin and string, the stand card's foot and size, the level
 *  strip's ends, the glass, and the screen y of a height of b bundles. */
export const SINGLE = {
  cam: camFix(2, CASHX, BASE, 640, 900),
  foot: {x: 640, y: 900},
  figure: {x: 640, y: 166, size: 120},
  tag: {x: 1690, y: -30, len: 150},
  card: {x: 1520, y: 950, w: 640, h: 372},
  strip: {x0: 60, x1: 896},
  glass: {x: 668, y: 480, r: 244},
  y: (bundles: number) => 900 - bundles * BH * 2,
};
/** THE MAGNIFYING GLASS'S MOVE in a SINGLE shot, the same every time it is used (0:15, 3:32, 5:35, 8:40): it
 *  comes in from the bottom right along the line of its own handle, overshoots and settles over SINGLE.glass,
 *  then hovers; after `out` it is drawn back the way it came (12 frames). Spread the result into <Glass>:
 *      const g = glassAt(f, at, out);   g && <Glass {...g} f={f} cam={SINGLE.cam} tower={...} real={...} ... />
 *  Returns null before `at` has a glass in frame and once it has left. `to` moves the resting point. */
export const glassAt = (f: number, at: number, out?: number, to: {x: number; y: number} = SINGLE.glass): {x: number; y: number; handle: number} | null => {
  const gt = f - at;
  if (gt < 0) return null;
  const gone = out === undefined ? 0 : cl((f - out) / 12);
  if (gone >= 1) return null;
  const along = 1300 * Math.exp(-gt / 4.3) * Math.cos((2 * Math.PI * gt) / 34) + 1400 * gone * gone;
  return {
    x: to.x + along * 0.7071 + 3 * Math.sin((2 * Math.PI * f) / 79),
    y: to.y + along * 0.7071 + 3.5 * Math.sin((2 * Math.PI * f) / 61 + 1),
    handle: 45 + 6 * Math.exp(-gt / 8) * Math.cos((2 * Math.PI * gt) / 22) + 0.6 * Math.sin((2 * Math.PI * f) / 53) - 5 * gone,
  };
};
/** where the phone stands in a PHONE shot (screen px: the middle of its foot) and where the figures beside it start */
export const PHONE = {x: 930, y: 1022, figures: {x: 1192, y: [470, 690]}};

const PAIR_ONLY: Show = {};
const alone = (id: TowerId): Show => ({[id === 'cash' ? 'invested' : 'cash']: false, counter: false, card: false, disc: false});
const NOTHING: Show = {cash: false, invested: false, counter: false, card: false, disc: false, tents: false};

/** The named shot. opts.since = the frame you cut to it (needed by the shots that are fitted to a tower: TOP-CASH,
 *  TOP-INV, SINGLE-INV, and by the phone shots, whose slow pull back starts there). opts.x = the world x a TABLE
 *  shot is centred on (default: between the towers). opts.height = the height in world px of your own tower, for
 *  TOP-SHARP. opts.drift = the px of idle drift on a held camera (default 3; 0 for none). */
export const shot = (name: ShotName, opts: {since?: number; x?: number; height?: number; drift?: number; frames?: number} = {}): Shot => {
  const amp = opts.drift ?? 3;
  const held = (c: Cam) => (f: number) => (amp ? camDrift(c, f, amp) : c);
  const zero = () => 0;
  const since = opts.since;
  const need = () => {
    if (since === undefined) throw new Error(`shot('${name}'): pass {since: the frame you cut to it}`);
    return since;
  };
  switch (name) {
    case 'PAIR':
      return {name, cam: (f) => (amp ? camDrift(twoShot(f), f, amp) : twoShot(f)), show: PAIR_ONLY, far: zero};
    case 'PAIR-A':
      return {name, cam: held(pairCam(PAIR_SCALE.A)), show: PAIR_ONLY, far: zero};
    case 'PAIR-B':
      return {name, cam: held(pairCam(PAIR_SCALE.B)), show: PAIR_ONLY, far: zero};
    case 'PAIR-C':
      return {name, cam: held(pairCam(PAIR_SCALE.C)), show: PAIR_ONLY, far: zero};
    case 'PAIR-D':
      return {name, cam: held(pairCam(PAIR_SCALE.D)), show: PAIR_ONLY, far: zero};
    case 'WIDE':
      return {name, cam: held(pairCam(PAIR_SCALE.WIDE)), show: PAIR_ONLY, far: zero};
    case 'SINGLE-CASH':
      return {name, cam: held(SINGLE.cam), show: alone('cash'), far: zero};
    case 'SINGLE-SHARP':
      return {name, cam: held(SINGLE.cam), show: NOTHING, far: zero};
    case 'SINGLE-INV': {
      const s0 = need();
      return {name, cam: (f) => (amp ? camDrift(solo('invested', f, {since: s0, sx: 1280}), f, amp) : solo('invested', f, {since: s0, sx: 1280})), show: alone('invested'), far: zero};
    }
    case 'TOP-CASH':
    case 'TOP-INV': {
      const id: TowerId = name === 'TOP-CASH' ? 'cash' : 'invested';
      const w = worldAt(need())[id];
      return {name, cam: held(camFix(4, w.x, BASE - w.height, 960, 640)), show: {...alone(id), tents: false}, far: zero};
    }
    case 'TOP-SHARP': {
      if (opts.height === undefined) throw new Error("shot('TOP-SHARP'): pass {height: the height of your tower in world px}");
      return {name, cam: held(camFix(4, CASHX, BASE - opts.height, 960, 640)), show: NOTHING, far: zero};
    }
    case 'TABLE':
      return {name, cam: held(camFix(2.6, opts.x ?? MIDX, 960, 960, 640)), show: {counter: false, card: false, disc: false, tents: false}, far: () => 0.3};
    case 'TABLE-CLEAR':
      return {name, cam: held(camFix(2.6, opts.x ?? 1900, 960, 960, 640)), show: NOTHING, far: zero};
    case 'PHONE-INV':
    case 'PHONE-CASH': {
      const s0 = need(), n = opts.frames ?? 110;
      const x = name === 'PHONE-INV' ? INVX : CASHX;
      // the lab's phone shot: a slow pull back that never quite stops (1.266 easing to 1.25, never the other way)
      return {name, cam: (f) => camFix(1.25 * (1 + 0.013 * Math.pow(1 - cl((f - s0) / n), 1.5)), x, BASE, 250, 800), show: {...alone(name === 'PHONE-INV' ? 'invested' : 'cash'), tents: false}, far: () => 0.34};
    }
    case 'COUNTER': {
      const nail = nailAt(4);
      return {name, cam: held(camFix(4, nail.x, nail.y + (HANG + COUNTER_H / 2) * counterK(4), 960, 540)), show: {cash: false, invested: false, card: false, disc: false, tents: false}, far: zero};
    }
    case 'TAPE':
      return {name, cam: held(pairCam(PAIR_SCALE.WIDE)), show: {counter: false, card: false, disc: false}, far: () => 0.34};
    case 'CARD':
    case 'DIAL':
    case 'CAVEAT':
    case 'COUNT':
    case 'DISCS':
    case 'TAG':
      // bare wall: above the towers and clear of the counter
      return {name, cam: held({x: MIDX, y: -200, s: 2}), show: NOTHING, far: zero};
  }
};

/** A pull back from shot a to shot b over `frames` frames from frame `from` (eased; the scale only ever goes
 *  down: it throws if b is closer than a). What the world shows switches to b's on the first frame, so anything b
 *  shows that a hid comes into view as the frame widens; the push-back (far) eases from a's to b's.
 *  pull(shot('TOP-CASH', {since: CUT}), shot('SINGLE-CASH'), F('on a hundred grand'), 20) */
export const pull = (a: Shot, b: Shot, from: number, frames = 24): Shot => ({
  name: `${a.name} > ${b.name}`,
  cam: (f) => camMove(a.cam(f), b.cam(f), seg(f, from, from + frames)),
  show: b.show,
  far: (f) => lerp(a.far(f), b.far(f), eio(seg(f, from, from + frames))),
  move: true,
});

/** A section's shots, in time order: [[frame, shot], ...]. at(f) gives what to spread into <World> on frame f
 *  (camera, cuts, show, far); shot(f) gives the Shot that is up. The cuts are the first frames of the shots that
 *  are not pulls. */
export const sequence = (list: [number, Shot][]) => {
  for (let i = 1; i < list.length; i++) if (list[i][0] <= list[i - 1][0]) throw new Error(`sequence: the shots must be in time order (${list[i - 1][1].name} at ${list[i - 1][0]}, then ${list[i][1].name} at ${list[i][0]})`);
  const up = (f: number) => {
    let s = list[0][1];
    for (const [from, sh] of list) if (f >= from) s = sh;
    return s;
  };
  const cuts = list.filter(([, s]) => !s.move).map(([from]) => from);
  const camera = (f: number) => up(f).cam(f);
  return {
    shot: up,
    cuts,
    camera,
    at: (f: number) => ({camera, cuts, show: up(f).show, far: up(f).far(f)}),
  };
};

// --------------------------------------------------------------------------------------------- where figures go
export type Box = {x0: number; y0: number; x1: number; y1: number};
/** THE FREE ZONES OF A PAIR SHOT at rest scale s (screen px). Every pair size leaves one zone of at least 600 x 200
 *  for the invested pot's figure, clear of the frame edge, both towers, the counter and the stamp card by 48 px (SAFE):
 *    s 1.36 and closer (PAIR-A, PAIR-B, PAIR-C, and 2023's 1.37)   the GAP between the towers, below the counter
 *                                                 and the stamp card: 848 x 407 at PAIR-A down to 602 x 397
 *    s 1.2 and wider (PAIR-D, WIDE)               the RIGHT-HAND COLUMN, x 1256 to 1872, from the top of the frame
 *                                                 down to the table (616 x 745 or more)
 *  `cash` = where the cash pot's figure goes. With the stamp card down (opts.card false) that is above the cash
 *  tower, left of the counter. While the card is up there is no room there, so the cash figure takes the TOP
 *  HALF of the gap and an invested figure on screen with it takes the bottom half (each 200 px or more tall).
 *  Also returned: the counter's plate, the stamp card and the two towers at the tallest they stand at that size. */
export const pairZones = (s: number, opts: {card?: boolean; cashPounds?: number} = {}): {invested: Box; cash: Box; counter: Box; card: Box; cashTower: Box; investedTower: Box} => {
  const cam = pairCam(s);
  const nail = nailAt(s), cK = counterK(s);
  const n = P(nail.x, nail.y, cam);
  const counter: Box = {x0: n.x - (COUNTER_W * cK * s) / 2, x1: n.x + (COUNTER_W * cK * s) / 2, y0: n.y + HANG * cK * s, y1: n.y + (HANG + COUNTER_H) * cK * s};
  const card: Box = {x0: CARD_PLACE.x, y0: CARD_PLACE.y, x1: CARD_PLACE.x + STAMP_CARD.w * CARD_PLACE.k, y1: CARD_PLACE.y + STAMP_CARD.h * CARD_PLACE.k};
  // the tallest the invested tower stands at this size (what the size was fitted to), and the cash tower
  const invH = Math.min(h(INVESTED[2026]), 900 / s - BD - 149), cashH = h(opts.cashPounds ?? 111282);
  const box = (x: number, hh: number): Box => ({x0: P(x - BW / 2, 0, cam).x, x1: P(x + BW / 2, 0, cam).x, y0: P(0, BASE - hh - BD, cam).y, y1: P(0, BASE, cam).y});
  const cashTower = box(CASHX, cashH), investedTower = box(INVX, invH);
  const tableY = P(0, TABLE_TOP, cam).y;
  const M = SAFE;
  const close = s >= 1.36;
  const invested: Box = close ? {x0: cashTower.x1 + M, x1: investedTower.x0 - M, y0: Math.max(counter.y1, card.y1) + M, y1: tableY - M} : {x0: PAIR_RIGHT + M, x1: W - M, y0: M, y1: tableY - M};
  const above: Box = {x0: M, x1: Math.min(counter.x0, investedTower.x0) - M, y0: M, y1: cashTower.y0 - M};
  // while the card is up: the top half of the gap (close sizes), or what is left above the cash tower under the card
  const cash: Box = close && opts.card ? {...invested, y1: (invested.y0 + invested.y1) / 2} : opts.card ? {...above, y0: card.y1 + M} : above;
  return {invested, cash, counter, card, cashTower, investedTower};
};
/** the frame, for reference */
export const FRAME = {w: W, h: H};
