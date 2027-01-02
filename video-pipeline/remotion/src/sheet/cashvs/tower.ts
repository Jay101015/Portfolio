import {BH, BASE, POUNDS_PER_BUNDLE, SKY, TABLE_TOP, cl, eio, eo, rnd, rs, seg} from './kit';

// A tower of bundles as data, and where every bundle is on a given frame. No React here (Bundle.tsx draws it).
//
// A tower is a list of PIECES. A piece sits in a SLOT (0 = on the table) and has a thickness `frac` (1 = one whole
// bundle = £10,000; heights are always honest). It is in the tower from the frame it LANDS until the frame it is
// GONE. Growing and shrinking are both lists of pieces:
//   grow   new pieces fall in from above the frame and land one after another. If the top of the tower is a part
//          bundle, the first thing to land tops it up: the part bundle is replaced by a thicker one in the same slot
//          (`onto` = how thick the part under it already was), so a tower is always whole bundles plus one sliver.
//   shed   the top pieces leave (gone), each becoming a SHED: a loose bundle that slips off the BACK of the tower to
//          one side, tips, and drops behind the far edge of the table (World draws sheds behind the towers and the
//          table, so the table edge hides them by itself). A bundle that only loses part of itself is replaced in
//          its slot by a thinner one, and the part goes.
export type Piece = {
  slot: number;
  frac: number;
  /** frame it touches down (-1e9 = was always there); need not be a whole number */
  land: number;
  /** frame it leaves (default: never) */
  gone?: number;
  /** it replaces a thinner piece in the same slot: while in the air it is only (frac - onto) thick */
  onto?: number;
  /** it appears in place (what is left of a bundle after part of it was shed): no fall */
  inPlace?: boolean;
  /** frames of fall before landing */
  fall?: number;
  /** the world px it falls through. Leave it out: it then starts just above the top of the frame (opts.sky) */
  drop?: number;
  /** degrees of spin in the air, and sideways drift */
  spin?: number;
  dx?: number;
  /** the opening settle: this many world px above its place at `from`, down by `land` */
  hover?: number;
  from?: number;
  /** how hard it lands: 1 = normal. Scales the squash, the press it sends down the tower and the sway */
  heavy?: number;
  /** how far down the tower its press travels (bundles), default 7 */
  reach?: number;
};
export type Shed = {
  slot: number;
  frac: number;
  /** frame it leaves the tower */
  at: number;
  /** height of its underside above the table when it left, in bundles */
  y0: number;
  /** +1 = it goes off to the right, -1 to the left */
  dir: number;
  seed: number;
  /** a fee (true) is tinted red as it goes; a market fall keeps its own colour */
  fee?: boolean;
  /** it lifts straight off the top and goes UP out of the frame (the rewind), instead of off the back */
  lift?: boolean;
};
export type Placed = {
  k: number;
  slot: number;
  x: number;
  y: number;
  frac: number;
  rot: number;
  sx: number;
  sy: number;
  air: boolean;
  cast: number;
  seed: number;
  covered: boolean;
  blur: 0 | 1 | 2;
  /** frames until it lands (negative once it has) */
  eta: number;
  restY: number;
  restX: number;
};
export type Flying = {
  k: number;
  /** its middle, relative to the tower's foot */
  x: number;
  y: number;
  frac: number;
  rot: number;
  seed: number;
  fee: boolean;
  /** frames since it left */
  t: number;
  /** how much of its top note still shows (1 as it leaves, 0 once it has tipped away: then only its edge, the slab) */
  depth: number;
  /** motion smear along the fall */
  blur: 0 | 1 | 2;
};
/** one change of a tower, as the cue table asked for it: from `from` pounds to `to`, starting on frame `at` and
 *  complete on `done`. `steps` (a shed only) = when each piece leaves and how thick it is. */
export type Change = {at: number; done: number; from: number; to: number; steps: {at: number; frac: number}[]};
export type Layout = {
  placed: Placed[];
  flying: Flying[];
  /** honest height of what stands in the tower on this frame, world px (one bundle = BH) */
  height: number;
  /** the figure the tower is AT or ON ITS WAY TO: the old value until a cue, the new one from the cue's frame on.
   *  It never reads an in-between value, so it is safe to compare with what the voice says (do not print it) */
  pounds: number;
  /** what it was before the change that is under way (equal to pounds when nothing has ever changed) */
  poundsFrom: number;
  /** 0 to 1: how far the change from poundsFrom to pounds has got (1 = complete, the tower is at `pounds`) */
  progress: number;
  /** the height as something riding on the tower should feel it: eased over each landing (3 to 4 frames) and, for
   *  a shed, one eased curve from the old top to the new one however many pieces leave */
  ride: number;
  sway: number;
  /** offset of the top bundle from the tower's own x, and its tilt */
  topX: number;
  topRot: number;
};

// a piece counts as part of the tower from its landing (a settling piece from the frame its shot opens) until it leaves
const alive = (p: Piece, t: number) => (p.hover !== undefined ? t >= (p.from ?? -1e9) : p.land <= t) && t < (p.gone ?? 1e12);
/** a shed bundle is behind the table within this many frames of leaving, however tall the tower */
export const SHED_LIFE = 22;
/** a bundle that lifts off (the rewind) is above any frame within this many frames */
export const LIFT_LIFE = 18;
/** the flight of one shed piece: frames in the air, sideways speed, upward kick, gravity, total turn (degrees) */
export const shedFlight = (s: Shed) => {
  // it has to drop from where it sat to below the far edge of the table (its own half length below it)
  const fallTo = TABLE_TOP - BASE + 125;
  const dist = fallTo + s.y0 * BH;
  const T = Math.max(16, Math.min(SHED_LIFE, Math.round(8 + 0.5 * Math.sqrt(Math.max(0, dist)))));
  const vx = s.dir * (9 + 5 * rnd(s.seed, 1)), vy = -(3 + 2 * rnd(s.seed, 2));
  const g = (2 * (dist - vy * T)) / (T * T);
  // it tips over its falling end: never more than a quarter turn
  const turn = s.dir * (42 + 40 * rnd(s.seed, 3));
  return {T, vx, vy, g, turn};
};

/** Where every bundle of a tower is on frame f: falling, squashing on landing, settling, and the knock-on (the
 *  bundles under a landing are pressed down for a moment, a ripple that travels down, and the whole tower sways,
 *  more at the top). It is never quite still: `idle` is the world px the top drifts either side at rest. */
export const layoutTower = (pieces: Piece[], f: number, seed: number, opts: {idle?: number; swayGain?: number; period?: number; sheds?: Shed[]; changes?: Change[]; start?: number; sky?: number} = {}): Layout => {
  // sky = the world y that falling bundles start from (World passes a point just above its camera's frame)
  const {idle = 1.1, swayGain = 1, period = 64, sheds = [], changes = [], sky = SKY} = opts;
  // only what matters now: in the tower, in the air, or landed or left recently enough to still be felt
  const thin = (p: Piece) => p.frac - (p.onto ?? 0) < 0.15;
  const live = pieces.filter((p) => f >= p.land - (p.hover !== undefined ? 1e12 : thin(p) ? 46 : (p.fall ?? 10)) - 1 && f < (p.gone ?? 1e12) + 1);
  let sway = 0, height = 0, ride = 0;
  for (const b of pieces) {
    const t = f - b.land;
    if (t >= 0 && t < 140 && b.land > -1e8 && !b.inPlace) {
      const hv = b.heavy ?? (b.hover !== undefined ? 0.5 : 1);
      const fr = b.frac - (b.onto ?? 0);
      sway += (0.35 + 0.65 * rs(seed, 400 + b.slot)) * (b.slot % 2 ? 1 : -1) * Math.min(1, fr + 0.15) * 0.5 * hv * Math.exp(-t / 19) * Math.sin((2 * Math.PI * t) / 27);
    }
    if (alive(b, f)) height += b.frac * BH;
    // the eased height: what each landing adds counts in over the frames around the landing, not on one frame
    if (b.land > -1e8 && !b.inPlace && b.hover === undefined) ride += (b.frac - (b.onto ?? 0)) * BH * (eo(seg(f, b.land - 1, b.land + 3)) - (f >= b.land ? 1 : 0));
  }
  ride += height;
  // a shed: the pieces leave one after another, but the top comes down on ONE eased curve from the old height to
  // the new one (so a label riding on the tower never jolts between pieces)
  for (const c of changes) {
    if (c.to >= c.from || f < c.at - 1 || f > c.done + 12) continue;
    const gone = c.steps.reduce((h, st) => (f >= st.at ? h + st.frac * BH : h), 0);
    const all = c.steps.reduce((h, st) => h + st.frac * BH, 0);
    ride += gone - all * eo(seg(f, c.at - 1, Math.max(c.at + 7, c.done + 3)));
  }
  // a bundle leaving gives the tower a small jolt the other way
  for (const s of sheds) {
    const t = f - s.at;
    if (t >= 0 && t < 120) sway += -s.dir * 0.32 * Math.min(1, s.frac + 0.2) * Math.exp(-t / 17) * Math.sin((2 * Math.PI * t) / 25);
  }
  sway *= swayGain;
  const leanOf = (yRest: number) => Math.pow(yRest / (30 * BH), 1.5);
  const leanTop = Math.max(leanOf(Math.max(height, BH)), 0.02);
  const idleS = Math.sin((2 * Math.PI * f) / period + seed) + 0.35 * Math.sin((2 * Math.PI * f) / (period * 0.37) + seed * 2.1);
  const placed: Placed[] = [];
  const restOf = (b: Piece, t: number) => pieces.reduce((h, q) => (q.slot < b.slot && alive(q, t) ? h + q.frac * BH : h), 0);
  live.forEach((b) => {
    const k = pieces.indexOf(b);
    const t = f - b.land;
    if (t >= 0 && !alive(b, f)) return;
    if (b.hover !== undefined && f < (b.from ?? -1e9)) return;
    const inAir = t < 0;
    const onto = (b.onto ?? 0) * BH;
    const yRest = restOf(b, inAir ? b.land : f);
    const fall = b.fall ?? 10;
    const hv = b.heavy ?? 1;
    const jx = rs(seed, b.slot) * 3.4, jr = rs(seed, 100 + b.slot) * 0.8;
    const lean = leanOf(yRest);
    const sw = sway * 9 * lean + (idle * idleS * lean) / leanTop;
    let frac = b.frac;
    let x = jx + sw, y = -yRest, rot = jr + sway * 0.55 * lean + ((idle * idleS * lean) / leanTop) * 0.06, sx = 1, sy = 1, air = false, blur: 0 | 1 | 2 = 0;
    if (inAir) {
      if (b.inPlace) return;
      if (b.hover !== undefined) {
        const u = cl((f - (b.from ?? 0)) / Math.max(1e-6, b.land - (b.from ?? 0)));
        y -= b.hover * (1 - u * u);
        air = true;
      } else if (thin(b)) {
        // a sliver is a few notes, not a wad: it comes down slower, swaying and rocking, and settles
        const drop = b.drop ?? Math.max(140, BASE - yRest - onto - sky);
        const slow = Math.max(fall, Math.min(44, drop / 22));
        if (t < -slow) return;
        const u = 1 + t / slow;
        frac = b.frac - (b.onto ?? 0);
        y -= onto + drop * (1 - (0.7 * u + 0.3 * u * u));
        const ph = 2 * Math.PI * 1.6 * u + rnd(seed, 300 + b.slot) * 6;
        x += 16 * Math.sin(ph) * (1 - u) + (b.dx ?? 0) * 0.4 * (1 - u);
        rot += (12 * Math.cos(ph) + (b.spin ?? 0) * 0.2) * (1 - u * u);
        air = true;
      } else {
        if (t < -fall) return;
        const u = 1 + t / fall;
        const drop = b.drop ?? Math.max(140, BASE - yRest - onto - sky);
        frac = b.frac - (b.onto ?? 0);
        y -= onto;
        // it falls, so it speeds up: most of the distance goes in the last frames
        y -= drop * (1 - (0.15 * u + 0.85 * u * u));
        rot += (b.spin ?? 0) * (1 - u * u);
        x += (b.dx ?? 0) * (1 - u);
        // stretched along the fall
        sy = 1 + 0.12 * u;
        sx = 1 - 0.035 * u;
        const v = (drop * (0.15 + 1.7 * u)) / fall; // world px a frame
        blur = v > 34 ? 2 : v > 16 ? 1 : 0;
        air = true;
      }
    } else if (t < 12) {
      const amt = (b.hover !== undefined ? 0.8 : b.inPlace ? 0.35 : 1) * Math.min(1.6, hv) * Math.min(1, 0.35 + b.frac);
      if (t < 3) {
        sy = 1 - 0.3 * amt * Math.sin((Math.PI * (t + 0.5)) / 3.5);
      } else {
        sy = 1 + 0.08 * amt * Math.exp(-(t - 3) / 2.4) * Math.sin((Math.PI * (t - 3)) / 2.6);
      }
      sx = 1 + (1 - sy) * 0.3;
    }
    // pressed down by what lands above: the press arrives later the further down it has to travel
    let press = 0;
    if (!air) {
      for (const j of live) {
        const dj = j.slot - b.slot;
        if (dj <= 0 || dj > 16 || j.inPlace || j.land < -1e8) continue;
        const reach = j.reach ?? 7;
        if (dj > reach) continue;
        const tj = f - j.land - dj * 0.55;
        if (tj < 0 || tj > 10) continue;
        const hj = (j.heavy ?? 1) * Math.min(1, j.frac - (j.onto ?? 0) + 0.25);
        const amp = (j.hover !== undefined ? 1.3 : 2.6) * hj * Math.exp(-dj / (reach * 0.42));
        press += tj < 4 ? amp * Math.sin((Math.PI * tj) / 4) : -0.32 * amp * Math.sin((Math.PI * (tj - 4)) / 6);
      }
    }
    y += press;
    const covered = !air && pieces.some((q) => q.slot > b.slot && alive(q, f));
    placed.push({k, slot: b.slot, x, y, frac, rot, sx, sy, air, cast: air ? 0 : 1, seed: seed * 31 + b.slot, covered, blur, eta: -t, restY: -yRest - onto, restX: jx + sw});
  });
  placed.sort((a, b) => a.slot - b.slot || (a.air ? 1 : 0) - (b.air ? 1 : 0));
  // the loose bundles: each is shoved off the back of the tower to one side (clear of it in three or four frames),
  // tips over its falling end (a quarter turn at most) and drops behind the far edge of the table. It is heavy:
  // a small kick up, then it is gone in 16 to 22 frames.
  const flying: Flying[] = [];
  sheds.forEach((s, k) => {
    const t = f - s.at;
    if (t < 0) return;
    if (s.lift) {
      // the rewind: it peels up off the stack (a short hang as it unsticks), then goes, faster and faster, with
      // a little sideways drift and tilt, and is out of the top of the closest frame inside LIFT_LIFE frames
      if (t > LIFT_LIFE) return;
      const up = 2.2 * t + 0.5 * 5.6 * t * t;
      const v = 2.2 + 5.6 * t;
      flying.push({k, x: rs(seed, s.slot) * 3.4 + s.dir * rs(s.seed, 4) * 2.2 * t, y: -s.y0 * BH - up - (s.frac * BH) / 2, frac: s.frac, rot: rs(s.seed, 6) * 1.4 * t, seed: seed * 31 + s.slot + 977, fee: false, t, depth: 1, blur: v > 34 ? 2 : v > 15 ? 1 : 0});
      return;
    }
    const {T, vx, vy, g, turn} = shedFlight(s);
    if (t > T) return;
    let x = rs(seed, s.slot) * 3.4 + vx * t + (s.dir * 64 * t) / (t + 2.5);
    const y = -s.y0 * BH + vy * t + 0.5 * g * t * t;
    let rot = turn * Math.pow(t / T, 1.35);
    const v = vy + g * t; // world px a frame, downwards
    let depth = cl(1 - t / 3), blur: 0 | 1 | 2 = v > 34 ? 2 : v > 15 ? 1 : 0;
    if (s.frac < 0.3) {
      // a few loose notes, not a wad: they show their faces, turning over and swaying as they go down
      const ph = rnd(s.seed, 5) * 6;
      depth = 0.62 + 0.38 * Math.cos((2 * Math.PI * t) / 9 + ph * 0.2);
      rot = turn * 0.45 * Math.pow(t / T, 1.2) + 9 * Math.sin((2 * Math.PI * t) / 11 + ph) * cl(t / 3);
      x += 13 * Math.sin((2 * Math.PI * t) / 10 + ph) * cl(t / 3);
      blur = v > 30 ? 1 : 0;
    }
    flying.push({k, x, y: y - (s.frac * BH) / 2, frac: s.frac, rot, seed: seed * 31 + s.slot + 977, fee: !!s.fee, t, depth, blur});
  });
  const top = placed.filter((p) => !p.air).pop();
  // pounds: the figure the tower is at or on its way to (never an in-between one), and how far it has got
  const honest = Math.round((height / BH) * POUNDS_PER_BUNDLE);
  let pounds = opts.start ?? honest, poundsFrom = pounds, progress = 1;
  if (opts.start === undefined && !changes.length) poundsFrom = pounds = honest;
  for (const c of changes) {
    if (f < c.at) break;
    poundsFrom = c.from;
    pounds = c.to;
    progress = c.done > c.at ? cl((f - c.at) / (c.done - c.at)) : 1;
  }
  return {placed, flying, height, pounds, poundsFrom, progress, ride, sway, topX: top ? top.x : 0, topRot: top ? top.rot : 0};
};

// -------------------------------------------------------------------------------------------------- building towers
/** a tower that has always stood there at `pounds`: whole bundles and one sliver (for a tower of your own) */
export const standing = (pounds: number): Piece[] => {
  const b = pounds / POUNDS_PER_BUNDLE, n = Math.floor(b + 1e-9), r = b - n;
  const out: Piece[] = Array.from({length: n}, (_, slot) => ({slot, frac: 1, land: -1e9}));
  if (r > 1e-6) out.push({slot: n, frac: r, land: -1e9});
  return out;
};
/** the same, but the top three bundles are still coming down the last few pixels from frame `from` and land with a
 *  small squash: a tower that is fully there on the first frame of a shot without being dead */
export const settling = (pounds: number, from: number): Piece[] => {
  const ps = standing(pounds);
  const whole = ps.filter((p) => p.frac === 1);
  const hov = [[3, 2], [5, 5], [8, 10]];
  whole.slice(-3).forEach((p, i) => {
    p.land = from + hov[i][0];
    p.hover = hov[i][1];
    p.from = from;
  });
  return ps;
};

export type TowerPlan = {pieces: Piece[]; sheds: Shed[]; changes: Change[]; start: number};
/** a plan for a tower that stands at `pounds` from frame `from` (its top three bundles still settling) */
export const planOf = (pounds: number, from: number): TowerPlan => ({pieces: settling(pounds, from), sheds: [], changes: [], start: pounds});
const EPS = 1e-6;
const topOf = (plan: TowerPlan, t: number) => plan.pieces.filter((p) => alive(p, t)).sort((a, b) => a.slot - b.slot);
/** pounds standing in a plan at time t (after everything that has landed by then) */
export const poundsAt = (plan: TowerPlan, t: number) => Math.round(topOf(plan, t).reduce((s, p) => s + p.frac, 0) * POUNDS_PER_BUNDLE);
/** The height (world px) a camera should allow for on frame f if it has been on this tower since frame `since`:
 *  the tallest the tower has stood from `since` to f, each new record eased in from 10 frames before it lands to
 *  14 after. It never comes down, so a camera fitted to it never pushes in, however much the tower sheds. */
export const fitHeight = (plan: TowerPlan, since: number, f: number): number => {
  const hAt = (t: number) => plan.pieces.reduce((h, p) => (alive(p, t) ? h + p.frac * BH : h), 0);
  let max = hAt(since), fit = max;
  const times = plan.pieces.map((p) => p.land).filter((t) => t > since && t <= f + 10).sort((a, b) => a - b);
  for (const t of times) {
    const h = hAt(t);
    if (h > max + 1e-9) {
      fit += (h - max) * eio(seg(f, t - 10, t + 14));
      max = h;
    }
  }
  return fit;
};

/** Add a change of the tower to `pounds` to a plan. `at` = the frame the first piece lands (or leaves); `end` (for a
 *  long rain) = the frame the last piece lands. Returns the frame the change is complete. seed keeps it repeatable. */
export const changeTo = (plan: TowerPlan, pounds: number, at: number, opts: {end?: number; seed?: number; dir?: number; fee?: boolean; gap?: number; lift?: boolean} = {}): number => {
  const {seed = 1, dir = 1, fee = false} = opts;
  const now = topOf(plan, at - 1e-3);
  // everything before `at` must be finished: take the tower as it will stand once all earlier pieces have landed
  const pending = plan.pieces.filter((p) => p.land >= at - 1e-3 && (p.gone ?? 1e12) > at);
  if (pending.length) throw new Error(`changeTo: a change at frame ${at.toFixed(1)} starts before the one before it has finished (frame ${Math.max(...pending.map((p) => p.land)).toFixed(1)})`);
  const have = now.reduce((s, p) => s + p.frac, 0);
  const want = pounds / POUNDS_PER_BUNDLE;
  if (Math.abs(want - have) < EPS) return at;
  if (want > have) {
    // ---- grow: top up the part bundle, then whole ones, then the new sliver
    const adds: {slot: number; frac: number; onto?: number; replace?: Piece}[] = [];
    let left = want - have;
    const top = now[now.length - 1];
    let slot = top ? top.slot + 1 : 0;
    if (top && top.frac < 1 - EPS) {
      const up = Math.min(1 - top.frac, left);
      adds.push({slot: top.slot, frac: top.frac + up, onto: top.frac, replace: top});
      left -= up;
    }
    while (left > EPS) {
      const fr = Math.min(1, left);
      adds.push({slot, frac: fr});
      slot += 1;
      left -= fr;
    }
    const n = adds.length;
    const change: Change = {at, done: at, from: Math.round(have * POUNDS_PER_BUNDLE), to: pounds, steps: []};
    plan.changes.push(change);
    let done = at;
    adds.forEach((a, i) => {
      const last = i === n - 1 && n > 2;
      let land: number;
      if (opts.end !== undefined && n > 1) {
        // a long rain: the gaps shrink as it goes on, and the last one waits a beat, then lands heaviest
        land = last ? opts.end : at + (opts.end - at - 2.5) * Math.pow(i / Math.max(1, n - 2), 0.72) + rs(seed + 81, i) * 0.45;
      } else {
        const gap = opts.gap ?? 3.1;
        land = at + i * gap + (i ? rs(seed + 81, i) * 0.45 : 0) + (last ? 1.6 : 0);
      }
      const thick = a.frac - (a.onto ?? 0);
      const third = i % 3 === 2;
      const fall = thick < 0.15 ? 17 + rnd(seed + 82, i) * 4 : (last ? 9 : 9.5) + rnd(seed + 82, i) * 3;
      const piece: Piece = {
        slot: a.slot, frac: a.frac, land, onto: a.onto, fall,
        spin: rs(seed + 77, i) * (last ? 3 : 9) * (thick < 0.3 ? 2.2 : 1),
        dx: rs(seed + 78, i) * (thick < 0.3 ? 38 : 24),
        heavy: (last ? 1.9 : third ? 1.5 : n === 1 ? 1.2 : 1) * (thick < 0.3 ? 0.6 : 1),
        reach: last ? 16 : third ? 12 : 5,
      };
      if (a.replace) a.replace.gone = land;
      plan.pieces.push(piece);
      done = Math.max(done, land);
    });
    change.done = done;
    return done;
  }
  // ---- shed: from the top down, two frames apart
  let left = have - want;
  let t = at;
  let y = have;
  const change: Change = {at, done: at, from: Math.round(have * POUNDS_PER_BUNDLE), to: pounds, steps: []};
  plan.changes.push(change);
  for (let i = now.length - 1; i >= 0 && left > EPS; i--) {
    const p = now[i];
    const take = Math.min(p.frac, left);
    y -= p.frac;
    p.gone = t;
    if (take < p.frac - EPS) plan.pieces.push({slot: p.slot, frac: p.frac - take, land: t, inPlace: true});
    plan.sheds.push({slot: p.slot, frac: take, at: t, y0: y + (p.frac - take), dir, seed: seed * 53 + plan.sheds.length, fee, lift: opts.lift});
    change.steps.push({at: t, frac: take});
    change.done = t;
    left -= take;
    t += opts.gap ?? 2.4;
  }
  return change.done;
};
