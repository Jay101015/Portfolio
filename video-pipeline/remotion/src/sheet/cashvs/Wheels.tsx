import React from 'react';
import {Face, GREENINK, HI, NAVY, RED, adv, back, cl, ei, glyphD, glyphT, kick, lerp, rgba, rnd, seg} from './kit';
import {Swipe, Tab, tabW} from './Paper';

// A printed figure whose digits are ODOMETER COLUMNS. Each character that changes is a strip of glyphs that scrolls
// DOWN inside its own window: the old one leaves through the bottom, the next comes in from the top.
//   - The glyphs on a strip are PITCH (1.5) sizes apart and the window is 0.88 of a size tall, so only one glyph
//     is ever properly inside it; at most a sliver of its neighbour shows at an edge.
//   - The window runs from 0.8 of a size above the baseline to 0.08 below it. KEEP THAT BAND CLEAR of other type
//     (and a quarter of a size above it for the smear): see README, "Traps".
//   - Every glyph that is not the final one is smeared along its travel (never less than its floor), whatever
//     its speed (0.14 of a size at least; 0.24 for a wheel's lead-in digits), and is never drawn sitting square on
//     the baseline: no frame shows a crisp wrong digit, let alone
//     a complete wrong number. (The `from` value standing still before the roll is sharp: it is a said figure.)
//   - A column runs at full speed until its final glyph enters the window; all the slowing down happens inside
//     that glyph's own travel. It overshoots by 0.04 of a size on its lock and is back two frames later.
//   - Columns lock left to right, `stagger` frames apart (2). The last one locks on frame `lock`.
//   - A digit counts up through the real digits in between (0, 1, 2 ... like a mileometer).
// THE ENTRANCE. A figure never pops in. From frame `at` its prefix tab flips down and its highlighter swipe (if
// any) is drawn, then the characters RISE into their windows from below, left to right: the `from` value if there
// is one (it then rolls), otherwise the wheels come up already spinning. `out` is the reverse: they sink back.
// Characters are placed from the font's own advance widths, so figWidth() is exact.

export type Tone = 'neutral' | 'gain' | 'loss';
/** neutral = navy ink; gain = green ink (gains written as figures); loss = red (a loss or a fee, nothing else) */
export const TONE: Record<Tone, string> = {neutral: NAVY, gain: GREENINK, loss: RED};

const isDigit = (ch: string) => ch >= '0' && ch <= '9';
/** the letter-spacing Figure uses at a size */
export const figLs = (size: number) => -0.02 * size;
/** exact width of a figure at rest */
export const figWidth = (s: string, size: number, face: Face = 'i8', ls = figLs(size)) => {
  const c = [...s];
  return c.reduce((w, ch) => w + adv(face, ch, size), 0) + ls * Math.max(0, c.length - 1);
};

/** the geometry of a wheel, in sizes: glyph spacing, the window above and below the baseline (digits; punctuation
 *  gets the deeper one for its descender), the height of a digit, the overshoot on the lock, the least smear of a
 *  glyph that is not the final one (counting up from a said figure) and of a wheel's lead-in digits */
export const WHEEL = {pitch: 1.5, top: 0.8, bottom: 0.08, deep: 0.26, cap: 0.73, over: 0.04, smear: 0.14, spin: 0.24};
/** frames: the final glyph's slow-down, the rise of one character on the entrance, the sink on the exit */
export const ROLL = {decel: 5, rise: 5, sink: 6};
const OVER = [1, 0.4]; // the overshoot on the lock frame and the one after, as a share of WHEEL.over
const ENTRY = 0.55; // how far (in glyphs) before its rest the final glyph enters the window

export type FigSpec = {to: string; from?: string; size: number; lock?: number; at?: number; out?: number; dur?: number; stagger?: number; spinFrom?: number; face?: Face; ls?: number};
/** one glyph of one column on one frame: dy = px below its rest place; sigma = its vertical smear (px); visible =
 *  the share of it inside the window; final = it is the character the figure ends on; rest = it is standing still */
export type FigGlyph = {ch: string; final: boolean; rest: boolean; dy: number; sigma: number; visible: number};
export type FigCol = {i: number; x: number; slot: number; w: number; clip: boolean; deep: boolean; glyphs: FigGlyph[]};
type Col = {ch: string; from: string; moving: boolean; strip: string[]; start: number; lock: number; u0: number; wheel: boolean};

const plan = (s: FigSpec) => {
  const {to, from, size, dur = 12, stagger = 2, spinFrom, face = 'i8'} = s;
  const L = s.ls ?? figLs(size);
  const b = [...to];
  const a = [...(from ?? '')];
  while (a.length < b.length) a.unshift(' ');
  while (b.length < a.length) b.unshift(' ');
  const fresh = a.every((ch) => ch === ' ');
  const rolls = s.lock !== undefined;
  const lock = s.lock ?? -1e9;
  const moving = b.map((ch, i) => rolls && (a[i] !== ch || (spinFrom !== undefined && isDigit(ch)) || (fresh && isDigit(ch))));
  // a fresh figure's punctuation does not roll: it rises with the entrance and stands
  const order = moving.map((m, i) => (m && (isDigit(b[i]) || !fresh) ? i : -1)).filter((i) => i >= 0);
  const firstLock = lock - Math.max(0, order.length - 1) * stagger;
  // the entrance: a fresh figure comes up already spinning; one with a `from` rises, stands a moment, then rolls
  const spinAt = spinFrom ?? firstLock - dur;
  const at = s.at ?? (!rolls ? -1e9 : fresh ? Math.min(spinAt, firstLock - dur) : Math.min(spinAt, firstLock - dur) - 2 * ROLL.rise);
  const cols: Col[] = b.map((ch, i) => {
    const k = order.indexOf(i);
    if (k < 0) return {ch, from: fresh ? ch : a[i], moving: false, strip: [ch], start: 0, lock: -1e9, u0: 0, wheel: false};
    const lk = lock - (order.length - 1 - k) * stagger;
    const digit = isDigit(ch);
    const wheel = digit && (fresh || spinFrom !== undefined);
    let start: number, K: number, u0 = 0;
    if (wheel) {
      // spinning from the entrance (or from spinFrom) at about half a glyph a frame until the final glyph comes in
      start = Math.min(fresh ? at : (spinFrom as number), lk - ROLL.decel - 2);
      K = Math.max(2, Math.round(0.5 * (lk - ROLL.decel - start)) + 1);
      if (fresh) u0 = 0.45;
    } else if (digit) {
      K = isDigit(a[i]) ? (Number(ch) - Number(a[i]) + 10) % 10 || 10 : 3;
      start = lk - ROLL.decel - Math.max(1.5, Math.min(dur - ROLL.decel, (K - ENTRY) / 0.5));
    } else {
      K = 1;
      start = lk - ROLL.decel - 1.5;
    }
    const d = Number(ch);
    const strip = digit
      ? [fresh ? String((d + 10 - (K % 10)) % 10) : a[i], ...Array.from({length: K}, (_, j) => (wheel && j < K - 1 ? String(Math.floor(rnd(i * 37 + d, j) * 10)) : String((((d - (K - 1 - j)) % 10) + 10) % 10)))]
      : [a[i], ch];
    // a wheel's lead-in digits are a shuffle, never the final digit next to itself
    if (wheel) for (let j = 1; j < K; j++) if (strip[j] === strip[j + 1] || strip[j] === ch) strip[j] = String((Number(strip[j + 1] === ch ? d : Number(strip[j + 1])) + 3 + (j % 4)) % 10);
    return {ch, from: a[i], moving: true, strip, start, lock: lk, u0, wheel};
  });
  const rollStart = Math.min(...cols.filter((c) => c.moving).map((c) => c.start), 1e9);
  return {cols, a, b, L, fresh, at, lock, rolls, rollStart, face};
};

/** where a column's strip is on frame t: 0 = its first glyph on the baseline, K = its final one */
const posOf = (c: Col, t: number): number => {
  const K = c.strip.length - 1, ov = WHEEL.over / WHEEL.pitch;
  if (t >= c.lock) return K + ov * (OVER[Math.round(t - c.lock)] ?? 0);
  if (t <= c.start) return c.u0;
  const t1 = c.lock - ROLL.decel, uIn = K - ENTRY;
  let u: number;
  if (t <= t1) u = lerp(c.u0, uIn, (t - c.start) / (t1 - c.start));
  // the final glyph comes in fast and does all the slowing down itself
  else u = uIn + (K + ov - uIn) * (1 - Math.pow(1 - (t - t1) / ROLL.decel, 3));
  // never square on a glyph that is neither the first nor the last
  const k = Math.round(u);
  if (k >= 1 && k <= K - 1 && Math.abs(u - k) < 0.25) u = k + (u >= k ? 0.25 : -0.25);
  return u;
};

/** Everything Figure draws on frame f, as plain numbers (no React): the columns, each glyph's offset, smear and
 *  how much of it is in its window. tools/check.ts walks this on every frame of a figure. */
export const figureAt = (s: FigSpec, f: number): {cols: FigCol[]; total: number; restW: number; at: number; shown: boolean} => {
  const {size} = s;
  const p = plan(s);
  const {cols, L, face} = p;
  const out = s.out ?? 1e12;
  const n = cols.length;
  const wOf = (ch: string) => (ch === ' ' ? 0 : adv(face, ch, size) + L);
  const us = cols.map((c) => (c.moving ? posOf(c, f) : 0));
  // slot widths ease from the old character's to the new one's (a character that arrives from nothing has its
  // full slot from the start, so the line does not reflow)
  const widths = cols.map((c, i) => (c.moving && c.from !== ' ' && !p.fresh ? lerp(wOf(c.from), wOf(c.ch), cl(us[i] / (c.strip.length - 1))) : wOf(c.ch)));
  const total = widths.reduce((a, w) => a + w, 0) - L;
  const restW = figWidth(s.to.trim(), size, face, L);
  const shown = f >= p.at && f < out + ROLL.sink + 0.3 * n + 1;
  const pitch = WHEEL.pitch * size;
  let x = 0;
  const res: FigCol[] = cols.map((c, i) => {
    const x0 = x;
    x += widths[i];
    const slot = widths[i] - L;
    const punct = !isDigit(c.ch);
    // the entrance and the exit move the whole column: up into its window from below, and back down out of it
    const rise = f < p.at + 0.6 * i + ROLL.rise ? 1.1 * size * (1 - back(seg(f, p.at + 0.6 * i, p.at + 0.6 * i + ROLL.rise), 1.0)) : 0;
    const sink = f > out + 0.3 * i ? 1.1 * size * ei(seg(f, out + 0.3 * i, out + 0.3 * i + ROLL.sink)) : 0;
    const shift = rise + sink;
    const rolling = c.moving && f > c.start && f < c.lock + OVER.length;
    const clip = rolling || shift !== 0;
    const bottom = (punct ? WHEEL.deep : WHEEL.bottom) * size;
    const vis = (dy: number) => cl((Math.min(bottom, dy) - Math.max(-WHEEL.top * size, dy - WHEEL.cap * size)) / (WHEEL.cap * size));
    const glyphs: FigGlyph[] = [];
    const K = c.strip.length - 1;
    const u = us[i];
    const v = c.moving ? Math.abs(u - posOf(c, f - 1)) * pitch : 0; // px this frame
    const ww = Math.max(slot, ...c.strip.map((g) => (g === ' ' ? 0 : adv(face, g, size)))) + size * 0.08;
    c.strip.forEach((g, j) => {
      if (g === ' ') return;
      if (!c.moving && j !== 0) return;
      const dy = (c.moving ? (u - j) * pitch : 0) + shift;
      if (c.moving && Math.abs(u - j) >= 1) return;
      const final = !c.moving || j === K;
      const rest = !rolling && (c.moving ? (f <= c.start ? j === 0 && c.u0 === 0 : j === K) : true);
      // the final glyph sharpens as it slows; any other is smeared however slow it is
      const sigma = rest ? 0 : final ? (f >= c.lock ? 0 : Math.min(size * 0.13, v * 0.3)) : Math.max(size * (c.wheel ? WHEEL.spin : WHEEL.smear), Math.min(size * 0.3, v * 0.3));
      const visible = clip ? vis(dy) : 1;
      if (visible <= 0) return;
      glyphs.push({ch: g, final, rest, dy, sigma: sigma < 0.7 ? 0 : sigma, visible});
    });
    return {i, x: x0, slot, w: ww, clip, deep: punct, glyphs};
  });
  return {cols: res, total, restW, at: p.at, shown};
};

/** <Figure x={960} y={400} size={120} to="£111,800" from="£100,000" f={f} lock={F('eight hundred', 1, true)} tone="gain" prefix="about" />
 *  y = baseline. `from` defaults to nothing (the wheels come up spinning). It enters by itself from frame `at`
 *  (worked out from `lock` if you leave it out) and leaves from frame `out`. With neither `lock` nor `at` it has
 *  always been there: only for a figure that is on screen from the first frame of a shot you cut to. */
export const Figure: React.FC<{
  /** x of the centre (anchor middle), the left edge (start) or the right edge (end); y = baseline */
  x: number;
  y: number;
  size: number;
  /** what it reads once locked, exactly as the voice says it ("£111,800", "42%") */
  to: string;
  /** what it reads before the roll: a figure the voice has already said. Default: nothing */
  from?: string;
  /** the current frame */
  f: number;
  /** the frame the LAST column locks: cue it on the end of the spoken figure. Without it nothing rolls */
  lock?: number;
  /** the frame the entrance starts (tab and swipe first, then the characters rise). Default: just before the roll */
  at?: number;
  /** the frame it starts to leave (the characters sink out of their windows, the tab flips up, the swipe rolls back) */
  out?: number;
  /** frames each column rolls for (default 12 = 0.4 s) */
  dur?: number;
  /** frames between one column's lock and the next, left to right */
  stagger?: number;
  tone?: Tone;
  /** overrides the tone's colour (palette only) */
  color?: string;
  face?: Face;
  anchor?: 'start' | 'middle' | 'end';
  ls?: number;
  shadow?: boolean;
  /** degrees about the middle of the baseline. A figure at rest should keep drifting a little: pass a slow sine */
  rot?: number;
  /** every digit wheel runs from this frame until its lock (for a figure that spins while a tower is still growing) */
  spinFrom?: number;
  /** a handwritten word on a taped tab above the left of the figure: "about", "just under", "nearly", "roughly" */
  prefix?: string;
  prefixSize?: number;
  /** the frame the tab flips down (default: four frames before the characters rise) */
  prefixAt?: number;
  /** move the prefix tab up (negative) or down, e.g. to clear a Ring drawn round the figure */
  prefixDy?: number;
  /** a highlighter stroke under the figure, drawn just before the characters rise: true (yellow) or a palette colour */
  swipe?: boolean | string;
}> = ({x, y, size, to, from, f, lock, at, out, dur = 12, stagger = 2, tone = 'neutral', color, face = 'i8', anchor = 'middle', ls, shadow = true, rot = 0.12, spinFrom, prefix, prefixSize, prefixAt, prefixDy = 0, swipe}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const ink = color ?? TONE[tone];
  const fig = figureAt({to, from, size, lock, at, out, dur, stagger, spinFrom, face, ls}, f);
  const lead = prefix || swipe ? 4 : 0;
  if (f < fig.at - lead) return null;
  const {total, restW} = fig;
  const xL = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x;
  const x0r = anchor === 'middle' ? x - restW / 2 : anchor === 'end' ? x - restW : x;
  const glyph = (key: React.Key, ch: string, gx: number, gy: number) => {
    const d = glyphD(ch, face);
    return d ? <path key={key} d={d} transform={glyphT(gx, gy, size, face)} /> : null;
  };
  const body: React.ReactNode[] = [];
  const defs: React.ReactNode[] = [];
  const smears = new Map<number, string>();
  const smear = (sigma: number) => {
    const q = Math.round(sigma * 2);
    let id = smears.get(q);
    if (!id) {
      id = `fg${uid}b${q}`;
      smears.set(q, id);
      defs.push(
        <filter key={id} id={id} x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation={`0 ${(q / 2).toFixed(1)}`} />
        </filter>,
      );
    }
    return `url(#${id})`;
  };
  if (fig.shown) {
    fig.cols.forEach((c) => {
      const gx = xL + c.x;
      const parts = c.glyphs.map((g, j) => {
        // each strip glyph is centred on the slot, so narrow and wide digits share a wheel
        const el = glyph(j, g.ch, gx + (c.slot - adv(face, g.ch, size)) / 2, y + g.dy);
        return g.sigma > 0 ? (
          <g key={j} filter={smear(g.sigma)}>
            {el}
          </g>
        ) : (
          el
        );
      });
      if (!c.clip) {
        body.push(<g key={c.i}>{parts}</g>);
        return;
      }
      const cid = `fg${uid}c${c.i}`;
      defs.push(
        <clipPath key={cid} id={cid}>
          <rect x={gx + c.slot / 2 - c.w / 2} y={y - size * WHEEL.top} width={c.w} height={size * (WHEEL.top + (c.deep ? WHEEL.deep : WHEEL.bottom))} />
        </clipPath>,
      );
      body.push(
        <g key={c.i} clipPath={`url(#${cid})`}>
          {parts}
        </g>,
      );
    });
  }
  const d = Math.max(2, size * 0.024);
  // what comes first: the prefix tab flips down on its tape, the highlighter is drawn; both leave after the digits
  const leaving = out !== undefined && f >= out;
  const pAt = prefixAt ?? fig.at - lead;
  const pSize = prefixSize ?? Math.max(48, size * 0.6);
  const pUp = leaving ? 1 - ei(seg(f, (out as number) + 3, (out as number) + 8)) : back(seg(f, pAt, pAt + 6), 1.3);
  const pW = prefix ? tabW(prefix, pSize) : 0;
  const sP = leaving ? 1 - seg(f, (out as number) + 3, (out as number) + 8) : seg(f, fig.at - lead, fig.at - lead + 7);
  return (
    <g>
      {swipe && sP > 0 ? (
        <g transform={`rotate(${rot.toFixed(4)} ${(x0r + restW / 2).toFixed(2)} ${y.toFixed(2)})`}>
          <Swipe x={x0r - size * 0.12} y={y - size * 0.26} w={restW + size * 0.24} h={size * 0.29} color={swipe === true ? HI : swipe} p={sP} seed={Math.round(restW)} />
        </g>
      ) : null}
      <g transform={`rotate(${rot.toFixed(4)} ${(xL + total / 2).toFixed(2)} ${y.toFixed(2)})`} fill={ink} style={shadow ? {filter: `drop-shadow(${(d * 0.6).toFixed(2)}px ${d.toFixed(2)}px ${(d * 0.75).toFixed(2)}px ${rgba(NAVY, 0.32)})`} : undefined}>
        <defs>{defs}</defs>
        {body}
      </g>
      {prefix && f >= pAt && pUp > 0.02 ? (
        <Tab x={x0r + pW / 2 - size * 0.06} y={y - size * 0.8 - pSize * 0.68 + prefixDy} size={pSize} up={pUp} rot={-4 + 5 * kick(f - (pAt + 5), 13, 0.2) + 0.7 * Math.sin(f / 16)} color={tone === 'loss' ? RED : NAVY} seed={7 + prefix.length}>
          {prefix}
        </Tab>
      ) : null}
    </g>
  );
};
