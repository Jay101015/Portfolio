import {ADV, GLYPH, UPM} from './glyphs';

// The cut-paper kit: palette, easing, seeded random, type metrics and the camera. No React in this file.
// Everything here is deterministic: the same frame renders the same picture on every run.

// ---------------------------------------------------------------------------------------------------------- palette
// Brand colours only. Everything else on screen is a tint or a mix of these.
export const NAVY = '#041B3C', BOARD = '#F8F9F8', GREEN = '#01C77B', GREENINK = '#0B8F58', RED = '#D7263D', HI = '#FFE86B', SLATE = '#6B7A99', BLUE = '#2E6FE8', WHITE = '#FFFFFF';
const h2 = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** mix a towards b by p (0 = a, 1 = b) */
export const mix = (a: string, b: string, p: number) => {
  const A = h2(a), B = h2(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * p).toString(16).padStart(2, '0')).join('');
};
/** a tint: the colour with p of white paper in it */
export const tint = (c: string, p: number) => mix(c, WHITE, p);
export const rgba = (c: string, a: number) => `rgba(${h2(c).join(',')},${a})`;

// Light comes from the upper left, so every shadow falls down and to the right, and a sheet that sits higher
// above the one below throws a longer, softer one. h = how high the sheet sits (1 = a card's thickness).
export const lift = (h = 1, a = 0.34) => `drop-shadow(${(0.7 * h).toFixed(2)}px ${(1.1 * h).toFixed(2)}px ${(0.9 * h).toFixed(2)}px ${rgba(NAVY, a)})`;

// paper stock
export const PAPER = tint(HI, 0.84); // cards, tabs, tags: a warm cream sheet
export const SCREEN = tint(SLATE, 0.93); // the phone's screen: a light sheet
export const TABLE = mix(mix(BOARD, BLUE, 0.13), NAVY, 0.035); // the table: a darker sheet with some blue in it
/** the paper a bundle of notes is cut from: blue-tinted for the cash side, green-tinted for the invested side */
export type Stock = {band: string; face: string; alt: string; edge: string; top: string; panel: string; roundel: string; ink: string; tab: string};
const STOCKS: Record<string, Stock> = {};
export const STOCK = (band: string): Stock =>
  (STOCKS[band] ??=
    band === GREEN
      ? {band, face: tint(GREEN, 0.7), alt: tint(GREEN, 0.62), edge: mix(tint(GREEN, 0.5), SLATE, 0.45), top: tint(GREEN, 0.78), panel: tint(GREEN, 0.92), roundel: tint(GREEN, 0.25), ink: GREENINK, tab: mix(GREEN, WHITE, 0.2)}
      : {band, face: tint(BLUE, 0.8), alt: tint(BLUE, 0.73), edge: mix(tint(BLUE, 0.6), SLATE, 0.45), top: tint(BLUE, 0.86), panel: tint(BLUE, 0.95), roundel: tint(BLUE, 0.3), ink: mix(BLUE, NAVY, 0.3), tab: mix(BLUE, WHITE, 0.2)});

/** a hand-cut sheet: the corners of a w by h rectangle, and a point on each side, each nudged by up to amp px (seeded) */
export const cut = (x: number, y: number, w: number, h: number, seed: number, amp = 1.6) => {
  const j = (i: number) => rs(seed, i) * amp;
  const pts = [
    [x + j(1), y + j(2)], [x + w * (0.42 + 0.16 * rnd(seed, 20)), y + j(3)], [x + w + j(4), y + j(5)],
    [x + w + j(6), y + h * (0.42 + 0.16 * rnd(seed, 21))], [x + w + j(7), y + h + j(8)],
    [x + w * (0.42 + 0.16 * rnd(seed, 22)), y + h + j(9)], [x + j(10), y + h + j(11)], [x + j(12), y + h * (0.42 + 0.16 * rnd(seed, 23))],
  ];
  return pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');
};

// ------------------------------------------------------------------------------------------------------------- maths
export const cl = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** 0 before frame a, 1 after frame b, straight in between */
export const seg = (f: number, a: number, b: number) => cl((f - a) / (b - a));
export const eo = (p: number) => 1 - Math.pow(1 - cl(p), 3);
export const ei = (p: number) => Math.pow(cl(p), 2.2);
export const eio = (p: number) => (cl(p) < 0.5 ? 4 * cl(p) ** 3 : 1 - Math.pow(-2 * cl(p) + 2, 3) / 2);
/** ease out with an overshoot, for things that arrive and settle */
export const back = (p: number, s = 1.5) => {
  const q = cl(p) - 1;
  return 1 + (s + 1) * q * q * q + s * q * q;
};
/** 0 to 1 with a damped ring after it: t in frames since the start */
export const spring = (t: number, period = 12, damp = 0.22) => (t <= 0 ? 0 : 1 - Math.exp(-damp * t) * Math.cos((2 * Math.PI * t) / period));
/** a damped wobble about zero that starts at rest and is kicked at t = 0 (t in frames) */
export const kick = (t: number, period = 14, damp = 0.16) => (t <= 0 ? 0 : Math.exp(-damp * t) * Math.sin((2 * Math.PI * t) / period));
/** a damped pendulum released at angle a0 (degrees) at t = 0; it never quite stops (a slow idle swing is left) */
export const pendulum = (t: number, a0 = 18, period = 33, decay = 30, idle = 0.5) => (t < 0 ? a0 : a0 * Math.exp(-t / decay) * Math.cos((2 * Math.PI * t) / period) + idle * Math.sin((2 * Math.PI * t) / 87));
/** a slow idle drift, for things "at rest": amp px (or degrees), period frames */
export const drift = (f: number, amp = 2.6, period = 71, phase = 0) => amp * Math.sin((2 * Math.PI * f) / period + phase);

/** seeded, deterministic random in [0,1): the same on every render of every frame */
export const rnd = (seed: number, i = 0) => {
  let t = (Math.imul(seed | 0, 0x9e3779b1) + Math.imul((i | 0) + 1, 0x85ebca6b)) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** seeded random in [-1,1) */
export const rs = (seed: number, i = 0) => rnd(seed, i) * 2 - 1;

// --------------------------------------------------------------------------------------------------------------- type
// Three faces, all drawn from their outlines (glyphs.ts): i8 = Inter 800 (printed figures and labels),
// i7 = Inter 700 (small print, the phone's own text), cb = Caveat Brush (what the narrator adds by hand).
export type Face = 'i8' | 'i7' | 'cb';
export const FONT: Record<Face, {family: string; weight: number}> = {
  i8: {family: 'Inter', weight: 800},
  i7: {family: 'Inter', weight: 700},
  cb: {family: 'Caveat Brush', weight: 400},
};
/** advance of one character at a size, from the font file's own table */
export const adv = (face: Face, ch: string, size: number) => ((ADV[face][ch] ?? 600) * size) / 1000;
/** width of a string (no kerning, which is how Txt sets it), letter-spacing ls px between characters */
export const tw = (face: Face, s: string, size: number, ls = 0) => {
  const c = [...s];
  return c.reduce((w, ch) => w + adv(face, ch, size), 0) + ls * Math.max(0, c.length - 1);
};
export const glyphD = (ch: string, face: Face = 'i8'): string | undefined => GLYPH[face][ch];
export const glyphT = (x: number, y: number, size: number, face: Face = 'i8') => `translate(${x.toFixed(3)} ${y.toFixed(3)}) scale(${(size / UPM[face]).toFixed(6)})`;

// ------------------------------------------------------------------------------------------------------------- frame
export const W = 1920, H = 1080, FPS = 30;
/** nothing with words on it comes closer to the frame edge than this */
export const SAFE = 48;

// ------------------------------------------------------------------------------------------------------------- camera
// A camera is the world point that sits in the middle of the frame, and a scale. RULES (the channel owner has turned
// zoom-ins down repeatedly): a camera may hold, drift or pull back. It never pushes in. A closer look is a CUT:
// switch to another camera on one frame. camMove() throws if it is asked to push in.
export type Cam = {x: number; y: number; s: number};
/** the world is painted this far; the edge guard keeps the frame inside it */
export const PAINTED = {x0: -1100, x1: 3100, y0: -1300, y1: 2400};
/** the edge guard: the nearest camera that shows nothing outside the painted world */
export const guardCam = (c: Cam): Cam => {
  const s = Math.max(c.s, W / (PAINTED.x1 - PAINTED.x0), H / (PAINTED.y1 - PAINTED.y0));
  const hw = W / 2 / s, hh = H / 2 / s;
  return {s, x: Math.min(PAINTED.x1 - hw, Math.max(PAINTED.x0 + hw, c.x)), y: Math.min(PAINTED.y1 - hh, Math.max(PAINTED.y0 + hh, c.y))};
};
/** the SVG transform of a camera */
export const camT = (c: Cam) => `translate(${(W / 2 - c.x * c.s).toFixed(3)} ${(H / 2 - c.y * c.s).toFixed(3)}) scale(${c.s.toFixed(5)})`;
/** where a world point is on screen under a camera: for screen-space guests that ride on world things */
export const P = (wx: number, wy: number, c: Cam) => ({x: W / 2 + (wx - c.x) * c.s, y: H / 2 + (wy - c.y) * c.s});
/** the camera at scale s that puts the world point (wx, wy) at the screen point (sx, sy) */
export const camFix = (s: number, wx: number, wy: number, sx: number, sy: number): Cam => ({s, x: wx + (W / 2 - sx) / s, y: wy + (H / 2 - sy) / s});
/** a move from camera a to camera b (p 0 to 1, eased in and out). It throws if b is closer than a. */
export const camMove = (a: Cam, b: Cam, p: number): Cam => {
  if (b.s > a.s + 1e-9) throw new Error(`camMove: the camera never pushes in (${a.s.toFixed(3)} to ${b.s.toFixed(3)}). Cut to the closer shot instead.`);
  const q = eio(p);
  // the scale is eased in its logarithm so the pull-back has an even speed on screen
  const s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), q));
  const k = a.s === b.s ? q : (1 / s - 1 / a.s) / (1 / b.s - 1 / a.s);
  return {s, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)};
};
/** a slow drift added to a held camera so a long hold is never frozen (world px; scale untouched) */
export const camDrift = (c: Cam, f: number, amp = 3): Cam => ({s: c.s, x: c.x + (amp / c.s) * Math.sin((2 * Math.PI * f) / 211), y: c.y + (0.6 * amp / c.s) * Math.sin((2 * Math.PI * f) / 157 + 1)});
/** keep a screen-space box inside the safe frame: returns the x (or y) nearest to the asked one that fits */
export const keepX = (x: number, w: number, margin = SAFE) => Math.min(W - margin - w, Math.max(margin, x));
export const keepY = (y: number, h: number, margin = SAFE) => Math.min(H - margin - h, Math.max(margin, y));

// ---------------------------------------------------------------------------------------------------------- the world
// One bundle is £10,000. Its size in world pixels: width, thickness, depth of the top note, inset of the far edge.
export const BW = 200, BH = 24, BD = 34, BINS = 16;
export const POUNDS_PER_BUNDLE = 10000;
/** world x of the two towers, world y of the table surface they stand on, and of the table's far edge. The gap
 *  between the towers (510 world px) is what the counter and the stamp card hang in, with 48 px to spare. */
export const CASHX = 500, INVX = 1210, MIDX = (CASHX + INVX) / 2, BASE = 900, TABLE_TOP = 850;
/** bundles fall in from here (world y): above the top of the widest frame */
export const SKY = -230;

// The signs in the world (the counter, the tent cards) are laid out by the camera's scale, so their type stays
// readable as the two-shot pulls back: at CLOSE (the closest the two-shot ever is) they are their own size, at
// WIDE (the end of the video) the counter is twice that and the tent cards 1.5 times, so nothing on them is under
// 44 px. (The stamp card is not in the world: it is pinned at a fixed place on the screen, see CARD_PLACE.)
export const CLOSE = 1.85, WIDE = 1;
/** 0 at the closest two-shot (and anything closer), 1 at the widest (and anything wider) */
export const wideness = (s: number) => cl((CLOSE - s) / (CLOSE - WIDE));
/** the tent cards: their scale about the foot, and the world y of the foot */
export const tentK = (s: number) => 1 + 0.5 * wideness(s);
export const tentY = (s: number) => 968 + 34 * wideness(s);
/** the counter: its scale (its own units are twice world size) and the world point of the nail it hangs from.
 *  Its scale is the inverse of the camera's between the closest and the widest pair, so the plate is the SAME
 *  size on the screen at every pair size (352 x 142 px, digits 81 px): a sign that got bigger while the camera
 *  pulled back would read as a push-in. Closer than the closest pair (the COUNTER insert) it scales with the
 *  world. In the wide it hangs lower, between the towers, clear of the stamp card's corner of the screen. */
export const counterK = (s: number) => (0.5 * CLOSE) / Math.min(CLOSE, Math.max(WIDE, s));
export const nailAt = (s: number) => ({x: MIDX, y: lerp(400, 300, wideness(s))});

// THE PAIR SHOT. The two-shot keeps the world point PIVOT at the same place on the screen while it pulls back, so
// the towers grow out of one spot. From the 2024 size outward (scale 1.2 and wider) the pair also slides to the
// left, so that the invested tower's right-hand edge stays at screen x PAIR_RIGHT and the column to the right of
// it is free for the invested figure: see pairZones() in shots.ts.
export const PIVOT = {x: 731, y: 900};
export const PAIR_RIGHT = 1208;
const SHIFT_FROM = 1.36, SHIFT_FULL = 1.2;
const fullShift = (s: number) => PIVOT.x + (INVX + BW / 2 - PIVOT.x) * s - PAIR_RIGHT;
/** how far left of its close position (screen px) the pair sits when the two-shot RESTS at scale s */
export const pairShift = (s: number) => (s >= SHIFT_FROM ? 0 : s <= SHIFT_FULL ? fullShift(s) : lerp(0, fullShift(SHIFT_FULL), (SHIFT_FROM - s) / (SHIFT_FROM - SHIFT_FULL)));
/** the two-shot's camera at scale s (shift: see pairShift; leave it out for a shot at rest) */
export const pairCam = (s: number, shift = pairShift(s)): Cam => camFix(s, PIVOT.x, PIVOT.y, PIVOT.x - shift, PIVOT.y);

/** Where the disc stands between the tent cards at a camera scale (world units): its centre and its radius. It is
 *  64 px across the radius on screen at every scale, so its word is 47 px. World places the world's own disc
 *  here; a disc of your own goes here too: <Disc {...discAt(cam.s)} face="=" f={f} at={t} /> in the `world` layer. */
export const discAt = (s: number) => {
  const r = 64 / s;
  return {x: MIDX, y: tentY(s) - 6 * tentK(s) - r, r};
};
