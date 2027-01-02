import React from 'react';
import {BASE, BLUE, GREEN, HI, NAVY, PAPER, RED, SCREEN, SLATE, WHITE, Face, back, cl, cut, ei, eio, eo, kick, lerp, lift, mix, pendulum, rs, seg, spring, tint, tw} from './kit';
import {Contact, GR, GRL, Txt} from './Paper';
import {Tower} from './Bundle';
import {StandCard} from './Props';
import {layoutTower, standing} from './tower';

// THE SHARED OBJECTS: things more than one section shows, so they are the same object each time. Each is built
// like the bundles (layered, tinted sheets, each with its own short shadow and a lit edge), arrives and leaves by
// a paper verb of its own, and is never quite still.
//
// THE CONVENTION. Every object takes the frame `f`, the frame it arrives `at` and (optionally) the frame it starts
// to leave `out`. Before `at` and once it has left it draws nothing, so it can simply be left mounted; inside
// <Hold by="own"> it passes Hold's pop-in check. Unless it says otherwise an object is drawn in whatever space you
// put it in (world units inside World's `world` layer, screen pixels inside `screen`), and its sizes are in that
// space's units: in the `world` layer multiply by the camera's scale to know the size on screen (nothing with
// words under 44 px, Caveat Brush 48 px).

/** how long an object takes to leave (frames after `out`) unless it says otherwise */
export const LEAVE = 8;
const gone = (f: number, at: number, out: number, n = LEAVE) => f < at || f >= out + n;
// standing up from flat (about its foot) and lying down again: 0.03 to 1 with an overshoot
const standUp = (f: number, at: number, out: number, n = 9, over = 1.9) => Math.max(0.03, f >= out ? 1 - ei(seg(f, out, out + LEAVE)) : back(seg(f, at, at + n), over));
const halfDisc = (r: number) => `M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0 Z`;
const arc = (ro: number, ri: number, a0: number, a1: number) => {
  // a band of an annulus between two angles, in degrees anticlockwise from the left-hand horizontal (the dial's floor)
  const p = (r: number, a: number) => `${(-r * Math.cos((a * Math.PI) / 180)).toFixed(2)} ${(-r * Math.sin((a * Math.PI) / 180)).toFixed(2)}`;
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M ${p(ro, a0)} A ${ro} ${ro} 0 ${big} 1 ${p(ro, a1)} L ${p(ri, a1)} A ${ri} ${ri} 0 ${big} 0 ${p(ri, a0)} Z`;
};
const ringPath = (ro: number, ri: number) => `M ${-ro} 0 A ${ro} ${ro} 0 1 0 ${ro} 0 A ${ro} ${ro} 0 1 0 ${-ro} 0 Z M ${-ri} 0 A ${ri} ${ri} 0 1 0 ${ri} 0 A ${ri} ${ri} 0 1 0 ${-ri} 0 Z`;

// ------------------------------------------------------------------------------------------------------- the disc
/** The disc that stands between the tent cards: three discs of paper (yellow, navy, a word) with two FACES. It
 *  turns over about its upright axis (p 0 to 1: the old face closes to its edge, the new one opens, with a small
 *  hop), so no frame shows both words. (x, y) = its centre at rest. It arrives by standing up from flat; it leaves
 *  by sliding forward off the front edge of the table (exit "front", `drop` px down) or by rolling away along the
 *  table to the right (exit "roll"). World draws the world's own disc from worldAt(); for one of your own:
 *  <Disc x={MIDX} y={960} face="or" from="vs" p={seg(f, t, t + 10)} f={f} /> */
export const Disc: React.FC<{x: number; y: number; r?: number; face?: string; from?: string; p?: number; rot?: number; f?: number; at?: number; out?: number; exit?: 'front' | 'roll'; drop?: number}> = ({x, y, r = 30, face = 'vs', from, p = 1, rot = 0, f = 0, at = -1e9, out = 1e9, exit = 'front', drop = 260}) => {
  const N = exit === 'roll' ? 26 : 14;
  if (gone(f, at, out, N)) return null;
  const up = Math.max(0.03, back(seg(f, at, at + 8), 2));
  const u = f - out;
  const turning = p > 0 && p < 1 && from !== undefined;
  const ang = turning ? 180 * eio(p) : 0;
  const c = Math.cos((ang * Math.PI) / 180), s = Math.sin((ang * Math.PI) / 180);
  const word = turning && ang < 90 ? (from as string) : face;
  const idle = -5 + 3.5 * Math.sin((2 * Math.PI * f) / 47);
  const dx = u > 0 && exit === 'roll' ? 0.9 * u * u + 3 * u : 0;
  const dy = (u > 0 && exit === 'front' ? drop * ei(u / N) : 0) - (turning ? 0.3 * r * s : 0);
  const roll = exit === 'roll' && u > 0 ? (dx / r) * (180 / Math.PI) : 0;
  const size = r * (word.length > 1 ? 0.74 : 1.05);
  return (
    <g transform={`translate(${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)})`}>
      <Contact x={2} y={r + 2} w={r * 1.9 * Math.max(0.2, Math.abs(c))} h={r * 0.13} a={0.34 * Math.min(1, up)} />
      <g transform={`translate(0 ${r}) scale(1 ${up.toFixed(4)}) translate(0 ${-r}) rotate(${(rot + idle * Math.abs(c) + roll).toFixed(3)})`}>
        {/* its edge, seen while it turns: the thickness of three sheets */}
        {turning ? <rect x={-3.2 * s - 1} y={-r * 0.96} width={6.4 * s + 2} height={r * 1.92} rx={2} fill={mix(HI, NAVY, 0.4)} /> : null}
        <g transform={turning ? `translate(${(2.2 * s * (ang < 90 ? -1 : 1)).toFixed(2)} 0) scale(${Math.max(0.04, Math.abs(c)).toFixed(4)} 1)` : undefined}>
          <g style={{filter: lift(3, 0.36)}}>
            <circle r={r} fill={HI} />
            <circle r={r} {...GR} opacity={0.2} />
          </g>
          {/* lit from the upper left, shaded to the lower right */}
          <path d={`M ${-r * 0.94} ${-r * 0.34} A ${r} ${r} 0 0 1 ${r * 0.34} ${-r * 0.94} L ${r * 0.3} ${-r * 0.86} A ${r * 0.91} ${r * 0.91} 0 0 0 ${-r * 0.86} ${-r * 0.3} Z`} fill={WHITE} opacity={0.55} />
          <path d={`M ${r * 0.94} ${r * 0.34} A ${r} ${r} 0 0 1 ${-r * 0.34} ${r * 0.94} L ${-r * 0.3} ${r * 0.86} A ${r * 0.91} ${r * 0.91} 0 0 0 ${r * 0.86} ${r * 0.3} Z`} fill={NAVY} opacity={0.16} />
          <g style={{filter: lift(1.4, 0.4)}}>
            <circle r={r - r * 0.27} fill={NAVY} />
            <circle r={r - r * 0.27} {...GRL} opacity={0.1} />
          </g>
          <circle r={r - r * 0.36} fill="none" stroke={mix(NAVY, SLATE, 0.45)} strokeWidth={r * 0.035} />
          <Txt x={0} y={size * 0.3} size={size} fill={tint(HI, 0.86)} anchor="middle">
            {word}
          </Txt>
        </g>
      </g>
    </g>
  );
};

// ------------------------------------------------------------------------------------------------- the rate dial
/** One needle of a rate dial. `to` = the rate it shows, in percent (the dial's full sweep is 0 to 6). It swings
 *  there from `from` (default 0, the floor) starting on frame `at` with weight: it overshoots, rings twice and
 *  quivers at rest. slow: it climbs labouring, stalls and sags back a touch instead (the average account).
 *  drop: it is not there before `at`: it drops in from above pointing straight up, then swings down to `to`. */
export type Needle = {to: number; from?: number; at?: number; color?: string; slow?: boolean; drop?: boolean};
/** degrees up from the floor (the left-hand end) for a rate: honest to a full sweep of 6% */
export const dialAngle = (rate: number) => 180 * cl(rate / 6);
const needleAngle = (n: Needle, f: number) => {
  const t = f - (n.at ?? -1e9) - (n.drop ? 6 : 0);
  const a0 = n.drop ? 90 : dialAngle(n.from ?? 0), a1 = dialAngle(n.to);
  const q = t <= 0 ? 0 : n.slow ? eo(seg(t, 0, 46)) * (1 + 0.035 * Math.sin(t / 2.1) * (1 - seg(t, 30, 46))) - 0.05 * eio(seg(t, 50, 64)) : spring(t, 15, 0.17);
  // at rest it is never dead: a quiver, and a slower breath
  const rest = cl(t / 30);
  return a0 + (a1 - a0) * q + rest * (0.32 * Math.sin((2 * Math.PI * f) / 7) * (0.6 + 0.4 * Math.sin(f / 23)) + 0.4 * Math.sin((2 * Math.PI * f) / 61));
};
/** The rate dial: a half disc of cream paper, flat side down, a darker rim strip, eleven navy tick tabs and NO
 *  numbers; paper needles on a blue pin. (x, y) = the middle of the flat side (the pin); r = its radius (150 on
 *  the account card, 350 in the DIAL insert). It stands up from its flat side at `at` and lies down at `out`.
 *  fan = a pale slate wedge opened between two rates (the gap between two needles), p 0 to 1.
 *  <RateDial x={960} y={700} r={350} f={f} at={CUT} needles={[{to: 5.25, at: F('interest rates go')}]} /> */
export const RateDial: React.FC<{x: number; y: number; r?: number; f: number; at?: number; out?: number; needles?: Needle[]; fan?: {from: number; to: number; p: number}; seed?: number}> = ({x, y, r = 150, f, at = -1e9, out = 1e9, needles = [], fan, seed = 31}) => {
  if (gone(f, at, out)) return null;
  const up = standUp(f, at, out);
  const rock = 1.6 * kick(f - at - 7, 13, 0.2);
  const ri = r * 0.87;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rock.toFixed(3)}) scale(1 ${up.toFixed(4)})`}>
      {/* the foot it stands on: a strip folded forward, a shade darker, and its shadow */}
      <g style={{filter: lift(3.6, 0.32)}}>
        <path d={halfDisc(r)} fill={mix(PAPER, SLATE, 0.3)} />
        <polygon points={cut(-r - r * 0.05, -1, r * 2.1, r * 0.085, seed, r * 0.008)} fill={mix(PAPER, SLATE, 0.42)} />
      </g>
      {/* the face: a paler sheet laid inside the rim, with its own short shadow */}
      <g style={{filter: lift(0.9, 0.26)}}>
        <path d={halfDisc(ri)} fill={PAPER} />
      </g>
      <path d={halfDisc(r * 0.5)} fill={tint(HI, 0.93)} />
      {/* the rim is lit from the upper left and shaded to the right */}
      <path d={arc(r, r * 0.975, 18, 100)} fill={WHITE} opacity={0.6} />
      <path d={arc(r, ri, 128, 180)} fill={NAVY} opacity={0.1} />
      {/* the floor: a slate stop at the left-hand end */}
      <path d={arc(ri, r * 0.62, 0, 2.2)} fill={tint(SLATE, 0.25)} />
      {fan && fan.p > 0 ? <path d={arc(r * 0.68, r * 0.13, dialAngle(fan.from), dialAngle(fan.from) + (dialAngle(fan.to) - dialAngle(fan.from)) * eo(fan.p))} fill={tint(SLATE, 0.72)} /> : null}
      {/* eleven tick tabs: navy strips of paper, every other one shorter */}
      <g style={{filter: lift(0.7, 0.3)}}>
        {Array.from({length: 11}, (_, i) => {
          const a = 180 - i * 18, len = r * (i % 5 === 0 ? 0.17 : 0.11), wd = r * (i % 5 === 0 ? 0.034 : 0.026);
          return <rect key={i} x={-wd / 2 + rs(seed, i) * r * 0.003} y={-ri + r * 0.035} width={wd} height={len} rx={wd * 0.2} fill={NAVY} transform={`rotate(${(a - 90).toFixed(2)})`} />;
        })}
      </g>
      <path d={halfDisc(r)} {...GR} opacity={0.18} />
      {/* the needles: a tapered strip, its short tail under the pin (nothing hangs below the dial's floor), lifted
          well clear of the face */}
      {needles.map((n, i) => {
        const t = f - (n.at ?? -1e9);
        if (n.drop && t < 0) return null;
        const col = n.color ?? NAVY;
        const a = needleAngle(n, f);
        const fallIn = n.drop ? -r * 1.5 * (1 - eo(seg(t, 0, 6))) : 0;
        const L = r * 0.8, w0 = r * 0.05, w1 = r * 0.012, tail = r * 0.06;
        return (
          <g key={i} transform={`translate(0 ${fallIn.toFixed(2)}) rotate(${(a - 90).toFixed(3)})`} style={{filter: lift(3 + (n.drop ? 5 * (1 - seg(t, 0, 6)) : 0), 0.34)}}>
            <polygon points={`${-w0},0 ${-w1},${-L} 0,${-L - r * 0.03} ${w1},${-L} ${w0},0 ${w0 * 0.8},${tail} ${-w0 * 0.8},${tail}`} fill={col} />
            <polygon points={`${-w0},0 ${-w1},${-L} 0,${-L - r * 0.03} ${-w0 * 0.25},0`} fill={mix(col, WHITE, 0.22)} />
          </g>
        );
      })}
      {/* the pin: a disc of blue paper and its highlight */}
      <g style={{filter: lift(1.8, 0.4)}}>
        <circle r={r * 0.075} fill={BLUE} />
        <circle cx={-r * 0.02} cy={-r * 0.02} r={r * 0.028} fill={tint(BLUE, 0.45)} />
      </g>
    </g>
  );
};

/** The account card: the kit's stand card with a blue stripe, printed "instant access" / "savings account", and
 *  (from `dialAt`, if needles are given) the rate dial standing on it. (x, y) = the middle of its foot; it is
 *  w by h of the units it is drawn in (640 x 372 is the slot at the bottom right of the SINGLE-CASH shot: foot at
 *  SINGLE.card). It flips up at `at` with an overshoot and rocks; it flips down at `out`.
 *  <AccountCard x={1520} y={950} f={f} at={t} needles={[{to: 0.15, at: t + 14, drop: true}]} dialAt={t + 8} /> */
export const AccountCard: React.FC<{x: number; y: number; w?: number; h?: number; f: number; at?: number; out?: number; lines?: [string, string]; size?: number; needles?: Needle[]; dialAt?: number; fan?: {from: number; to: number; p: number}; seed?: number}> = ({x, y, w = 640, h = 372, f, at = -1e9, out = 1e9, lines = ['instant access', 'savings account'], size = 46, needles, dialAt, fan, seed = 6}) => {
  if (gone(f, at, out)) return null;
  const up = standUp(f, at, out, 10, 1.7);
  const rot = 1.5 * kick(f - at - 7, 13, 0.2) + 0.25 * Math.sin((2 * Math.PI * f) / 83);
  const dial = needles !== undefined;
  const y1 = dial ? 30 + size : h * 0.5 - size * 0.25, y2 = y1 + size * 1.12;
  return (
    <StandCard x={x} y={y} w={w} h={h} up={up} rot={rot} stripe={BLUE} seed={seed}>
      <Txt x={w / 2} y={y1} size={size} anchor="middle">
        {lines[0]}
      </Txt>
      <Txt x={w / 2} y={y2} size={size} anchor="middle">
        {lines[1]}
      </Txt>
      {/* the dial stands clear of the card's foot by the length of a needle's counterweight */}
      {dial ? <RateDial x={w / 2} y={h - 50} r={Math.min(w * 0.25, h - y2 - 76)} f={f} at={dialAt ?? at + 6} needles={needles} fan={fan} /> : null}
    </StandCard>
  );
};

// ---------------------------------------------------------------------------------------------------- comment slip
/** the width a comment slip gives itself for its words (Inter 700) */
export const slipW = (text: string | undefined, size = 44, h = 96) => (text ? h + tw('i7', text, size) + size * 0.9 : 420);
/** A comment slip: a cream strip with one rounded end, a slate dot at the left and either a few words (Inter 700)
 *  or two slate bars. What a viewer, or "everyone", says: never a bubble with a tail. It is sized to its words.
 *  (x, y) = its centre. It pops up from its lower edge with a small overshoot and folds down again. caret = a
 *  paper caret after the words (or the bars) that turns edge-on and back, about once a second.
 *  <CommentSlip x={960} y={300} f={f} at={t} out={t + 90} text="why bother investing?" /> */
export const CommentSlip: React.FC<{x: number; y: number; text?: string; w?: number; h?: number; size?: number; f: number; at?: number; out?: number; caret?: boolean; rot?: number; seed?: number}> = ({x, y, text, w, h = 96, size = 44, f, at = -1e9, out = 1e9, caret = false, rot = 0, seed = 12}) => {
  if (gone(f, at, out)) return null;
  const ww = w ?? slipW(text, size, h);
  const up = standUp(f, at, out, 8, 2.1);
  const t = f - at;
  const j = (i: number) => rs(seed, i) * 1.6;
  const body = `M ${-ww / 2 + j(1)} ${-h / 2 + j(2)} L ${ww / 2 - h / 2} ${-h / 2 + j(3) * 0.5} A ${h / 2} ${h / 2} 0 0 1 ${ww / 2 - h / 2} ${h / 2 + j(4) * 0.5} L ${-ww / 2 + j(5)} ${h / 2 + j(6)} Z`;
  const tx = -ww / 2 + h * 0.98;
  const textW = text ? tw('i7', text, size) : ww * 0.5;
  // the caret is a strip of navy paper that turns edge-on and back: a flip, not a fade
  const cph = ((f + seed) % 30) / 30;
  const cw = caret ? Math.max(0.12, cph < 0.5 ? 1 : cph < 0.58 ? 1 - (cph - 0.5) / 0.08 : cph < 0.92 ? 0.12 : 0.12 + (0.88 * (cph - 0.92)) / 0.08) : 0;
  return (
    <g transform={`translate(${x.toFixed(2)} ${(y - 6 * kick(t, 10, 0.3)).toFixed(2)}) rotate(${(rot + 1.2 * kick(t - 5, 12, 0.22) + 0.3 * Math.sin((2 * Math.PI * f) / 73 + seed)).toFixed(3)}) translate(0 ${h / 2}) scale(1 ${up.toFixed(4)}) translate(0 ${-h / 2})`}>
      <g style={{filter: lift(3.2, 0.32)}}>
        <path d={body} fill={PAPER} />
      </g>
      {/* a second, paler sheet laid on it, a hair smaller, and the lit top edge */}
      <path d={`M ${-ww / 2 + 7} ${-h / 2 + 7} L ${ww / 2 - h / 2} ${-h / 2 + 7} A ${h / 2 - 7} ${h / 2 - 7} 0 0 1 ${ww / 2 - h / 2} ${h / 2 - 7} L ${-ww / 2 + 7} ${h / 2 - 7} Z`} fill={tint(HI, 0.93)} />
      <rect x={-ww / 2 + 2} y={-h / 2 + 0.5} width={ww - h / 2} height={1.4} fill={WHITE} opacity={0.8} />
      <g style={{filter: lift(1, 0.3)}}>
        <circle cx={-ww / 2 + h * 0.5} cy={0} r={h * 0.25} fill={tint(SLATE, 0.3)} />
      </g>
      <path d={`M ${-ww / 2 + h * 0.5 - h * 0.25} 0 A ${h * 0.25} ${h * 0.25} 0 0 1 ${-ww / 2 + h * 0.5} ${-h * 0.25} L ${-ww / 2 + h * 0.5} ${-h * 0.19} A ${h * 0.19} ${h * 0.19} 0 0 0 ${-ww / 2 + h * 0.5 - h * 0.19} 0 Z`} fill={WHITE} opacity={0.45} />
      {text ? (
        <Txt x={tx} y={size * 0.355} size={size} face="i7">
          {text}
        </Txt>
      ) : (
        <>
          <rect x={tx} y={-h * 0.2} width={ww * 0.5} height={h * 0.15} rx={h * 0.075} fill={tint(SLATE, 0.5)} />
          <rect x={tx} y={h * 0.07} width={ww * 0.32} height={h * 0.15} rx={h * 0.075} fill={tint(SLATE, 0.66)} />
        </>
      )}
      {caret ? <rect x={tx + (text ? textW + 8 : ww * 0.32 + 10) + 3 * (1 - cw)} y={text ? -size * 0.42 : h * 0.03} width={6 * cw} height={text ? size * 0.86 : h * 0.23} fill={NAVY} /> : null}
      <path d={body} {...GR} opacity={0.18} />
    </g>
  );
};

// ------------------------------------------------------------------------------------------------------ month pips
/** the width of a strip of n month pips */
export const pipsW = (n = 12, cell = 34) => n * cell + (n - 1) * 8 + 36;
/** Month pips: a cream strip hanging from a strip of tape, with n punched squares that fill with navy one at a
 *  time. (x, y) = its centre. It flips down from its tape at `at` and is peeled up again at `out`. fillAt = the
 *  frame the first pip fills, `every` frames apart, `upto` of them (default all); or `filled` = how many are
 *  already full. ring = the index of a pip a yellow paper ring slides round, from frame ringAt.
 *  <MonthPips x={960} y={560} f={f} at={t} fillAt={t + 8} upto={11} ring={11} ringAt={F('short')} /> */
export const MonthPips: React.FC<{x: number; y: number; n?: number; cell?: number; f: number; at?: number; out?: number; fillAt?: number; every?: number; upto?: number; filled?: number; ring?: number; ringAt?: number; color?: string; rot?: number; seed?: number}> = ({x, y, n = 12, cell = 34, f, at = -1e9, out = 1e9, fillAt, every = 2, upto, filled = 0, ring, ringAt = -1e9, color = NAVY, rot = 0, seed = 14}) => {
  if (gone(f, at, out)) return null;
  const w = pipsW(n, cell), h = cell + 30;
  const up = f >= out ? Math.max(0.03, 1 - ei(seg(f, out, out + LEAVE))) : Math.max(0.03, back(seg(f, at, at + 7), 1.5));
  const t = f - at;
  const pts = cut(-w / 2, -h / 2, w, h, seed, 1.8);
  const cx = (i: number) => -w / 2 + 18 + cell / 2 + i * (cell + 8);
  const last = Math.min(n, upto ?? n);
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(rot + 3 * kick(t - 6, 12, 0.22) + 0.3 * Math.sin((2 * Math.PI * f) / 79)).toFixed(3)} 0 ${-h / 2})`}>
      <g transform={`translate(0 ${-h / 2}) scale(1 ${up.toFixed(4)}) translate(0 ${h / 2})`}>
        <g style={{filter: lift(3, 0.32)}}>
          <polygon points={pts} fill={PAPER} />
          <polygon points={pts} {...GR} opacity={0.2} />
        </g>
        {Array.from({length: n}, (_, i) => {
          const q = fillAt !== undefined ? (i < last ? f - (fillAt + i * every) : -1) : i < filled ? 99 : -1;
          // a pip is a square of navy paper pressed into its hole: it comes down onto it and squashes
          const sc = q < 0 ? 0 : 1 + 0.32 * Math.exp(-q / 1.3) * Math.cos((Math.PI * q) / 2.4) * (q < 8 ? 1 : 0);
          return (
            <g key={i} transform={`translate(${cx(i).toFixed(2)} 0)`}>
              <rect x={-cell / 2} y={-cell / 2} width={cell} height={cell} rx={3} fill={tint(SLATE, 0.72)} />
              <rect x={-cell / 2} y={-cell / 2} width={cell} height={5} fill="url(#b-cast)" opacity={0.6} />
              <rect x={-cell / 2} y={-cell / 2} width={5} height={cell} fill="url(#b-castx)" opacity={0.6} />
              <rect x={-cell / 2} y={cell / 2 - 1.2} width={cell} height={1.2} fill={WHITE} opacity={0.8} />
              {q >= 0 ? (
                <g transform={`scale(${sc.toFixed(4)})`} style={{filter: lift(q < 2 ? 2.4 : 0.9, 0.36)}}>
                  <rect x={-cell / 2 + 2} y={-cell / 2 + 2} width={cell - 4} height={cell - 4} rx={2.5} fill={color} />
                  <rect x={-cell / 2 + 2} y={-cell / 2 + 2} width={cell - 4} height={3} rx={1.5} fill={WHITE} opacity={0.22} />
                </g>
              ) : null}
            </g>
          );
        })}
        {ring !== undefined && f >= ringAt ? (
          <g transform={`translate(${(cx(ring) + 90 * (1 - back(seg(f, ringAt, ringAt + 8), 1.4))).toFixed(2)} 0)`} style={{filter: lift(2.2, 0.34)}}>
            <path d={ringPath(cell * 0.92, cell * 0.74)} fill={HI} fillRule="evenodd" />
            <path d={ringPath(cell * 0.92, cell * 0.74)} {...GR} fillRule="evenodd" opacity={0.18} />
          </g>
        ) : null}
      </g>
      <g transform={`translate(0 ${-h / 2 - 1}) rotate(-4)`} style={{filter: lift(1.2, 0.3)}}>
        <polygon points={cut(-30, -10, 60, 20, seed + 3, 1.2)} fill={HI} />
        <polygon points={cut(-30, -10, 60, 20, seed + 3, 1.2)} {...GR} opacity={0.16} />
      </g>
    </g>
  );
};

// -------------------------------------------------------------------------------------------------------- year slip
/** A year slip: a paper slip the size of a till receipt, with a blue (cash) or green (invested) edge, a handwritten
 *  year and a few pale printed rules; one per year of interest. (x, y) = its centre at rest. It slides out from
 *  `from` (a point: the foot of the tower, say) with an overshoot, turning to `rot`, and slides back there at `out`.
 *  <YearSlip x={700} y={990} year="2019" from={{x: 500, y: 960}} rot={-8} f={f} at={t} /> */
export const YearSlip: React.FC<{x: number; y: number; w?: number; h?: number; year?: string; size?: number; color?: string; f: number; at?: number; out?: number; from?: {x: number; y: number}; rot?: number; seed?: number}> = ({x, y, w = 150, h = 214, year, size = 52, color = BLUE, f, at = -1e9, out = 1e9, from, rot = 0, seed = 15}) => {
  if (gone(f, at, out)) return null;
  const p = f >= out ? 1 - ei(seg(f, out, out + LEAVE)) : back(seg(f, at, at + 9), 1.2);
  const fx = from?.x ?? x, fy = from?.y ?? y + h;
  const px = lerp(fx, x, p), py = lerp(fy, y, p);
  const j = (i: number) => rs(seed, i) * 1.4;
  // a till receipt: straight sides, a pinked (zigzag) lower edge
  const teeth = 9;
  const zig = Array.from({length: teeth * 2 + 1}, (_, i) => `${(w / 2 - (i * w) / (teeth * 2)).toFixed(2)},${(h / 2 - (i % 2 ? 6 : 0)).toFixed(2)}`).join(' ');
  const pts = `${-w / 2 + j(1)},${-h / 2 + j(2)} ${w / 2 + j(3)},${-h / 2 + j(4)} ${zig}`;
  return (
    <g transform={`translate(${px.toFixed(2)} ${py.toFixed(2)}) rotate(${(rot * p + 0.5 * Math.sin((2 * Math.PI * f) / 67 + seed)).toFixed(3)})`}>
      <g style={{filter: lift(2.4, 0.32)}}>
        <polygon points={pts} fill={tint(HI, 0.92)} />
        <polygon points={pts} {...GR} opacity={0.18} />
      </g>
      {/* the coloured edge: a strip of the side's paper laid across the top, with its shadow */}
      <g style={{filter: lift(0.9, 0.3)}}>
        <polygon points={cut(-w / 2 + 1, -h / 2 + 1, w - 2, 15, seed + 4, 0.8)} fill={color} />
        <rect x={-w / 2 + 2} y={-h / 2 + 1.5} width={w - 4} height={2.2} fill={WHITE} opacity={0.3} />
      </g>
      {year ? (
        <Txt x={0} y={-h / 2 + 34 + size * 0.62} size={size} face="cb" anchor="middle">
          {year}
        </Txt>
      ) : null}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-w / 2 + 18} y={h / 2 - 78 + i * 20} width={(w - 36) * [1, 0.72, 0.86][i]} height={6.5} rx={3.2} fill={tint(SLATE, 0.68)} />
      ))}
    </g>
  );
};

// ------------------------------------------------------------------------------------------------------- string tag
/** the size a string tag gives itself for its lines of words */
export const tagSize = (lines: string[], size = 50, face: Face = 'cb') => ({
  w: Math.max(size * 3, ...lines.map((l) => tw(face, l, size))) + size * 1.1,
  h: size * 0.95 + Math.max(1, lines.length) * size * 1.08 + size * 0.42,
});
/** A string tag: the kit's luggage tag on a string, SIZED TO ITS WORDS (Caveat Brush 48 px or more, or a figure
 *  child). A blank one and a printed one are the same object: give the same `lines` and set blank, or give
 *  `print` = the frame the words are written on (left to right). (x, y) = the point the string is tied to;
 *  len = the string's length. It swings in as a damped pendulum from angle a0 and never quite stops.
 *  turn = the frame it turns round to face us (before that it hangs edge-on, showing its back).
 *  It leaves at `out` lifted away on its string, or (drop) it lets go and falls.
 *  The big tag is the same object at a bigger size: <StringTag x={520} y={-40} len={240} size={150} lines={['When?']} blank f={f} at={t} print={t2} />
 *  <StringTag x={x} y={y} len={90} lines={['the index itself']} f={f} at={t} out={t + 60} drop /> */
export const StringTag: React.FC<{x: number; y: number; len?: number; f: number; at?: number; out?: number; drop?: boolean; lines?: string[]; blank?: boolean; print?: number; size?: number; face?: Face; color?: string; a0?: number; period?: number; paper?: string; turn?: number; w?: number; h?: number; seed?: number; children?: React.ReactNode}> = ({x, y, len = 110, f, at = -1e9, out = 1e9, drop = false, lines = [], blank = false, print, size = 50, face = 'cb', color = NAVY, a0 = -13, period = 29, paper = PAPER, turn, w, h, seed = 16, children}) => {
  const N = drop ? 22 : 10;
  if (gone(f, at, out, N)) return null;
  const t = f - at, u = f - out;
  const sz = tagSize(lines, size, face);
  const W = w ?? sz.w, Hh = h ?? sz.h;
  const th = pendulum(t, a0, period), ph = pendulum(t - 1.6, a0, period) * 1.12;
  // it is lowered in on its string; lifted out the same way
  const L = u > 0 && !drop ? len - (len + Hh + 400) * ei(u / N) : len * back(seg(t, 0, 10), 1.1) - (len + Hh + 300) * (1 - eo(seg(t, 0, 8)));
  const hx = x + L * Math.sin((th * Math.PI) / 180), hy = y + L * Math.cos((th * Math.PI) / 180);
  const fall = drop && u > 0 ? {y: 0.9 * u * u, r: 5 * u + 0.5 * u * u, x: 1.5 * u} : {y: 0, r: 0, x: 0};
  const a = W / 2, sh = Math.min(size * 0.8, W * 0.2), top = -size * 0.5;
  const pts = `${-a + sh},${top} ${-a * 0.25},${top - 1.2} ${a - sh},${top + 0.8} ${a},${top + sh * 0.95} ${a + 1.2},${top + Hh * 0.5} ${a},${top + Hh} ${a * 0.12},${top + Hh + 1.2} ${-a},${top + Hh} ${-a - 1.2},${top + Hh * 0.46} ${-a},${top + sh}`;
  // turning round to face us: it closes to its edge and opens again
  const tq = turn === undefined ? 1 : seg(f, turn, turn + 9);
  const ang = 180 * eio(tq), c = Math.cos((ang * Math.PI) / 180);
  const facing = turn === undefined || ang >= 90;
  const shown = facing && !blank && lines.length > 0;
  const wq = print === undefined ? 1 : eio(seg(f, print, print + 9));
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      {!(drop && u > 0) || u < 6 ? <line x1={x} y1={y} x2={hx} y2={hy} stroke={tint(NAVY, 0.45)} strokeWidth={Math.max(2.4, size * 0.06)} strokeLinecap="round" /> : null}
      <g transform={`translate(${(hx + fall.x).toFixed(2)} ${(hy + fall.y).toFixed(2)}) rotate(${(-ph + fall.r).toFixed(3)}) scale(${Math.max(0.05, Math.abs(c)).toFixed(4)} 1)`}>
        <g style={{filter: lift(4.5, 0.32)}}>
          <polygon points={pts} fill={facing ? paper : mix(paper, SLATE, 0.16)} />
          <polygon points={pts} {...GR} opacity={0.2} />
        </g>
        {/* a second sheet: the reinforcing patch round the eyelet, and the lit top edge */}
        <g style={{filter: lift(0.8, 0.26)}}>
          <polygon points={`${-size * 0.62},${top + 1} ${size * 0.62},${top + 1} ${size * 0.48},${size * 0.44} ${-size * 0.48},${size * 0.44}`} fill={facing ? tint(HI, 0.93) : mix(paper, SLATE, 0.24)} />
        </g>
        <g style={{filter: lift(1.1, 0.32)}}>
          <circle r={size * 0.26} fill={tint(BLUE, 0.35)} />
        </g>
        <circle r={size * 0.11} fill={mix(NAVY, BLUE, 0.2)} />
        {shown ? (
          <>
            <clipPath id={`tg${id}`}>
              <rect x={-a} y={top} width={W * wq} height={Hh} />
            </clipPath>
            <g clipPath={`url(#tg${id})`}>
              {lines.map((l, i) => (
                <Txt key={i} x={0} y={size * 0.95 + size * 0.72 + i * size * 1.08 - size * 0.5} size={size} face={face} fill={color} anchor="middle">
                  {l}
                </Txt>
              ))}
            </g>
          </>
        ) : null}
        {facing ? children : null}
      </g>
    </g>
  );
};

// --------------------------------------------------------------------------------------------------------- envelope
/** the size an envelope gives itself for its printed word (Inter 800) */
export const envelopeSize = (word: string | undefined, size = 44) => {
  const w = Math.max(300, word ? tw('i8', word, size) + size * 2.2 : 0);
  return {w, h: Math.max(190, w * 0.6)};
};
/** An envelope: cream, flap on the long edge, a printed word on the front. open = 1 (flap up, you can see in) to
 *  0 (flap folded shut): animate it yourself, e.g. open={1 - eo(seg(f, t, t + 8))}; the flap passes through edge-on.
 *  (x, y) = its centre. by "tape": it flips down from a strip of tape on the wall and is peeled up again; by
 *  "slide": it slides in from `from` (lying on the table) and back. It is sized to its word.
 *  <Envelope x={1500} y={380} word="fund charge" open={1 - eo(seg(f, shut, shut + 8))} f={f} at={t} /> */
export const Envelope: React.FC<{x: number; y: number; w?: number; h?: number; word?: string; size?: number; open?: number; f: number; at?: number; out?: number; by?: 'tape' | 'slide'; from?: {x: number; y: number}; rot?: number; seed?: number}> = ({x, y, w, h, word, size = 44, open = 0, f, at = -1e9, out = 1e9, by = 'tape', from, rot = 0, seed = 18}) => {
  if (gone(f, at, out)) return null;
  const sz = envelopeSize(word, size);
  const W = w ?? sz.w, Hh = h ?? sz.h;
  const t = f - at;
  const p = f >= out ? 1 - ei(seg(f, out, out + LEAVE)) : by === 'tape' ? back(seg(f, at, at + 8), 1.5) : back(seg(f, at, at + 10), 1.1);
  const up = by === 'tape' ? Math.max(0.03, p) : 1;
  const px = by === 'slide' ? lerp(from?.x ?? x, x, p) : x, py = by === 'slide' ? lerp(from?.y ?? y + 400, y, p) : y;
  // the flap: -1 = standing up (open), +1 = folded down (shut); an open flap wobbles
  const s = lerp(1, -1, cl(open)) + (open > 0.9 ? 0.05 * Math.sin((2 * Math.PI * f) / 41 + seed) : 0);
  const body = cut(-W / 2, -Hh / 2, W, Hh, seed, 1.8);
  const flapH = Hh * 0.56;
  const flap = `${-W / 2 + 2},${-Hh / 2} ${W / 2 - 2},${-Hh / 2} ${W * 0.05},${-Hh / 2 + flapH * s} ${-W * 0.05},${-Hh / 2 + flapH * s}`;
  const sway = by === 'tape' ? 2.4 * kick(t - 6, 12, 0.22) + 0.3 * Math.sin((2 * Math.PI * f) / 77 + seed) : 0.3 * Math.sin((2 * Math.PI * f) / 77 + seed);
  return (
    <g transform={`translate(${px.toFixed(2)} ${py.toFixed(2)}) rotate(${(rot + sway).toFixed(3)} 0 ${(-Hh / 2 - flapH * 0.4).toFixed(2)})`}>
      <g transform={`translate(0 ${(-Hh / 2 - flapH * 0.5).toFixed(2)}) scale(1 ${up.toFixed(4)}) translate(0 ${(Hh / 2 + flapH * 0.5).toFixed(2)})`}>
        {/* open: the flap stands up behind the pocket, showing its shaded inside */}
        {s < 0 ? (
          <g style={{filter: lift(2.4, 0.3)}}>
            <polygon points={flap} fill={mix(PAPER, SLATE, 0.2)} />
            <polygon points={flap} {...GR} opacity={0.18} />
          </g>
        ) : null}
        <g style={{filter: lift(3, 0.33)}}>
          <polygon points={body} fill={PAPER} />
        </g>
        {/* open: the dark of the mouth along the top edge */}
        {s < 0 ? <rect x={-W / 2 + 3} y={-Hh / 2} width={W - 6} height={Math.min(9, -s * 9)} fill={mix(PAPER, NAVY, 0.3)} /> : null}
        {/* the pocket's folds: two side pieces, and the lower one laid over them with its own short shadow */}
        <polygon points={`${-W / 2 + 1},${-Hh / 2 + 2} ${-W * 0.04},${Hh * 0.06} ${-W / 2 + 1},${Hh / 2 - 1}`} fill={mix(PAPER, SLATE, 0.1)} />
        <polygon points={`${W / 2 - 1},${-Hh / 2 + 2} ${W * 0.04},${Hh * 0.06} ${W / 2 - 1},${Hh / 2 - 1}`} fill={mix(PAPER, SLATE, 0.14)} />
        <g style={{filter: lift(0.9, 0.26)}}>
          <polygon points={`${-W / 2 + 1},${Hh / 2 - 1} ${-W * 0.05},${-Hh * 0.02} ${W * 0.05},${-Hh * 0.02} ${W / 2 - 1},${Hh / 2 - 1}`} fill={tint(HI, 0.9)} />
        </g>
        {word ? (
          <Txt x={0} y={Hh * 0.5 - size * 0.42} size={size} anchor="middle">
            {word}
          </Txt>
        ) : null}
        {/* shut: the flap folded down over the front, a sheet higher than the pocket */}
        {s >= 0 ? (
          <g style={{filter: lift(0.6 + 1.4 * s, 0.3)}}>
            <polygon points={flap} fill={mix(tint(HI, 0.88), SLATE, 0.05 * (1 - s))} />
            <rect x={-W / 2 + 2} y={-Hh / 2} width={W - 4} height={1.6} fill={WHITE} opacity={0.8} />
          </g>
        ) : null}
        <polygon points={body} {...GR} opacity={0.18} />
      </g>
      {by === 'tape' ? (
        <g transform={`translate(${(-W * 0.18).toFixed(2)} ${(-Hh / 2 - (s < 0 ? flapH * 0.5 : 0) * 0 - 2).toFixed(2)}) rotate(-6)`} style={{filter: lift(1.2, 0.3)}}>
          <polygon points={cut(-32, -11, 64, 22, seed + 3, 1.2)} fill={HI} />
          <polygon points={cut(-32, -11, 64, 22, seed + 3, 1.2)} {...GR} opacity={0.16} />
        </g>
      ) : null}
    </g>
  );
};

// ------------------------------------------------------------------------------------------------------ level strip
/** A level strip: the navy "where it started" strip, with any words. A thin strip of paper unrolled from x0 to x1
 *  at height y from frame `at` (14 frames), with handwritten words standing on its left-hand (or right-hand) end,
 *  written on as the strip passes. pulse = a frame on which it thickens and relaxes. It is wiped back at `out`.
 *  <LevelStrip x0={60} x1={896} y={420} lines={['where it', 'started']} f={f} at={t} pulse={F('it went backwards')} /> */
export const LevelStrip: React.FC<{x0: number; x1: number; y: number; f: number; at?: number; out?: number; lines?: string[]; size?: number; side?: 'left' | 'right'; color?: string; ink?: string; th?: number; pulse?: number; seed?: number}> = ({x0, x1, y, f, at = -1e9, out = 1e9, lines = [], size = 62, side = 'left', color = NAVY, ink, th = 7.2, pulse, seed = 9}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (gone(f, at, out)) return null;
  const p = f >= out ? 1 - ei(seg(f, out, out + LEAVE)) : eio(seg(f, at, at + 14));
  if (p <= 0) return null;
  const xe = x0 + (x1 - x0) * p;
  const pt = pulse === undefined ? -1 : f - pulse;
  const thick = th * (1 + (pt >= 0 && pt < 16 ? 1.1 * Math.sin((Math.PI * pt) / 7) * Math.exp(-pt / 5) : 0)) + 0.25 * Math.sin((2 * Math.PI * f) / 53);
  const n = Math.max(1, Math.round(Math.abs(xe - x0) / 90));
  const top: string[] = [], bot: string[] = [];
  for (let i = 0; i <= n; i++) {
    const xx = lerp(x0, xe, i / n);
    top.push(`${xx.toFixed(1)},${(y - thick / 2 + rs(seed, i) * 0.8).toFixed(2)}`);
    bot.unshift(`${xx.toFixed(1)},${(y + thick / 2 + rs(seed + 1, i) * 0.8).toFixed(2)}`);
  }
  const lw = Math.max(0, ...lines.map((l) => tw('cb', l, size)));
  const lx = side === 'left' ? Math.min(x0, x1) + 6 : Math.max(x0, x1) - lw - 6;
  return (
    <g>
      <g style={{filter: lift(2.2, 0.36)}}>
        <polygon points={[...top, ...bot].join(' ')} fill={color} />
      </g>
      {/* the lit upper edge of the strip */}
      <polygon points={`${top[0]} ${top[top.length - 1]} ${xe.toFixed(1)},${(y - thick / 2 + 1.6).toFixed(2)} ${x0.toFixed(1)},${(y - thick / 2 + 1.6).toFixed(2)}`} fill={WHITE} opacity={0.22} />
      {lines.length ? (
        <>
          <clipPath id={`ls${id}`}>
            <rect x={Math.min(x0, xe)} y={y - lines.length * size - 40} width={Math.abs(xe - x0)} height={lines.length * size + 40} />
          </clipPath>
          <g clipPath={`url(#ls${id})`}>
            {lines.map((l, i) => (
              <Txt key={i} x={lx} y={y - 22 - (lines.length - 1 - i) * size * 0.86} size={size} face="cb" fill={ink ?? color}>
                {l}
              </Txt>
            ))}
          </g>
        </>
      ) : null}
    </g>
  );
};

// ------------------------------------------------------------------------------------------------------- stand signs
/** the size a stand sign gives itself for its word */
export const signSize = (text: string, size = 64) => ({w: tw('i8', text, size, size * 0.03) + size * 1.5, h: size * 1.5 + 34});
/** A stand sign: the kit's stand card sized to ONE printed word or two (navy Inter 800 on cream, a navy stripe;
 *  never red: a SELL card is not a loss). "HANDS OFF", "SELL", "HOLD", "Subscribe" are all this object.
 *  (x, y) = the middle of its foot; k scales it about the foot (in the world layer use k = tentK(cam.s) so its
 *  letters stay 44 px or more as the camera pulls back). It flips up at `at`, overshoots and rocks; at `tip` it
 *  tips over backwards on its own and lies flat; at `out` it flips down and is gone.
 *  <StandSign x={MIDX} y={1000} text="SELL" f={f} at={F('people sell')} /> */
export const StandSign: React.FC<{x: number; y: number; text: string; size?: number; k?: number; f: number; at?: number; out?: number; tip?: number; stripe?: string; seed?: number}> = ({x, y, text, size = 64, k = 1, f, at = -1e9, out = 1e9, tip, stripe = NAVY, seed = 8}) => {
  if (gone(f, at, out)) return null;
  const {w, h} = signSize(text, size);
  const t = f - at;
  let up = standUp(f, at, out, 10, 2.4);
  // tipping over backwards: it leans, goes, and bounces once flat
  if (tip !== undefined && f >= tip && f < out) up = Math.max(0.045, 1 - ei(seg(f, tip, tip + 9))) + 0.05 * Math.max(0, kick(f - tip - 9, 8, 0.4));
  const rot = 2.6 * kick(t - 7, 13, 0.19) + 0.3 * Math.sin((2 * Math.PI * f) / 71 + seed);
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(4)})`}>
      <StandCard x={0} y={0} w={w} h={h} up={up} rot={rot} stripe={stripe} seed={seed}>
        <Txt x={w / 2} y={28 + (h - 28) / 2 + size * 0.36 - 2} size={size} anchor="middle" ls={size * 0.03}>
          {text}
        </Txt>
      </StandCard>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------- rosette
const star = (n: number, ro: number, ri: number, a0 = 0) => Array.from({length: n * 2}, (_, i) => {
  const a = a0 + (Math.PI * i) / n, rr = i % 2 ? ri : ro;
  return `${(rr * Math.sin(a)).toFixed(2)},${(-rr * Math.cos(a)).toFixed(2)}`;
}).join(' ');
/** A rosette: two ribbon tails, a pleated ring of tinted paper, a second pleated ring, a cream centre with a
 *  small star. (x, y) = its centre. It is pinned on at `at` (it comes in from the upper right on a short arc and
 *  squashes, its tails swinging after it) and drops off at `out`.
 *  <Rosette x={1180} y={300} f={f} at={t} /> */
export const Rosette: React.FC<{x: number; y: number; r?: number; color?: string; f: number; at?: number; out?: number; seed?: number}> = ({x, y, r = 64, color = BLUE, f, at = -1e9, out = 1e9, seed = 19}) => {
  if (gone(f, at - 4, out, 18)) return null;
  const t = f - at, u = f - out;
  const q = t < 0 ? 1 + t / 4 : 1;
  const ox = t < 0 ? r * 3.2 * (1 - q) : 0, oy = (t < 0 ? -r * 4.4 * (1 - q * q) : 0) + (u > 0 ? 1.1 * u * u : 0);
  const sc = t < 0 ? lerp(1.22, 1.04, q) : 1 + 0.12 * Math.exp(-t / 1.8) * Math.cos((Math.PI * t) / 2.4) * (t < 10 ? 1 : 0);
  const rot = -6 + 3 * kick(t, 11, 0.25) + (u > 0 ? 4 * u : 0) + 0.5 * Math.sin((2 * Math.PI * f) / 89 + seed);
  const sw = pendulum(Math.max(0, t), 16, 24, 22, 1.2);
  const tail = (a: number, col: string, k: number) => (
    <g transform={`rotate(${(a + sw * k).toFixed(3)})`} style={{filter: lift(1.6, 0.3)}}>
      <polygon points={`${-r * 0.23},${r * 0.3} ${r * 0.23},${r * 0.3} ${r * 0.27},${r * 1.78} 0,${r * 1.55} ${-r * 0.27},${r * 1.78}`} fill={col} />
      <polygon points={`${-r * 0.23},${r * 0.3} ${-r * 0.1},${r * 0.3} ${-r * 0.12},${r * 1.66} ${-r * 0.27},${r * 1.78}`} fill={WHITE} opacity={0.16} />
    </g>
  );
  return (
    <g transform={`translate(${(x + ox).toFixed(2)} ${(y + oy).toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${sc.toFixed(4)})`}>
      {tail(15, mix(color, NAVY, 0.28), 1.15)}
      {tail(-13, color, 0.85)}
      <g style={{filter: lift(3.2, 0.34)}}>
        <polygon points={star(16, r, r * 0.87)} fill={tint(color, 0.45)} />
      </g>
      {/* the pleats: every other fold is in shade */}
      {Array.from({length: 16}, (_, i) => {
        const a0 = (Math.PI * (2 * i)) / 16, a1 = (Math.PI * (2 * i + 1)) / 16;
        return <polygon key={i} points={`0,0 ${(r * Math.sin(a0)).toFixed(2)},${(-r * Math.cos(a0)).toFixed(2)} ${(r * 0.87 * Math.sin(a1)).toFixed(2)},${(-r * 0.87 * Math.cos(a1)).toFixed(2)}`} fill={NAVY} opacity={0.09} />;
      })}
      <g style={{filter: lift(1.4, 0.32)}}>
        <polygon points={star(16, r * 0.74, r * 0.64, Math.PI / 16)} fill={color} />
      </g>
      <g style={{filter: lift(1.8, 0.36)}}>
        <circle r={r * 0.5} fill={PAPER} />
        <circle r={r * 0.5} {...GR} opacity={0.2} />
      </g>
      <path d={`M ${-r * 0.47} ${-r * 0.17} A ${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.17} ${-r * 0.47} L ${r * 0.15} ${-r * 0.42} A ${r * 0.45} ${r * 0.45} 0 0 0 ${-r * 0.42} ${-r * 0.15} Z`} fill={WHITE} opacity={0.7} />
      <circle r={r * 0.4} fill="none" stroke={tint(color, 0.35)} strokeWidth={r * 0.04} />
      <g style={{filter: lift(0.7, 0.3)}}>
        <polygon points={star(5, r * 0.26, r * 0.11)} fill={NAVY} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------------------------------------------ paper house
/** A paper house: a folded card standing on the table (front wall, the side wall seen past its right-hand edge, a
 *  roof laid over both with its shadow on the wall, a door, a window cut through to a light sheet, a chimney).
 *  (x, y) = the middle of its foot; w = its width (its height is about 0.95 w). It stands up from flat at `at`,
 *  rocks and settles; it lies down at `out`.
 *  <PaperHouse x={700} y={1000} w={240} f={f} at={t} /> */
export const PaperHouse: React.FC<{x: number; y: number; w?: number; f: number; at?: number; out?: number; color?: string; seed?: number}> = ({x, y, w = 240, f, at = -1e9, out = 1e9, color = BLUE, seed = 22}) => {
  if (gone(f, at, out)) return null;
  const up = standUp(f, at, out, 10, 1.8);
  const rot = 1.8 * kick(f - at - 7, 13, 0.2) + 0.25 * Math.sin((2 * Math.PI * f) / 81 + seed);
  const wallH = w * 0.52, roofH = w * 0.42, side = w * 0.16;
  const j = (i: number) => rs(seed, i) * w * 0.006;
  const wall = `${-w / 2 + j(1)},0 ${w / 2 + j(2)},0 ${w / 2 + j(3)},${-wallH} 0,${-wallH - roofH + j(4)} ${-w / 2 + j(5)},${-wallH}`;
  const roofC = mix(color, NAVY, 0.3);
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      <polygon points={`${-w / 2 + 10},2 ${w / 2 + side},2 ${w / 2 + side + w * 0.34},${-wallH * 0.3 * up} ${-w / 2 + w * 0.36},${-wallH * 0.3 * up}`} fill={NAVY} opacity={0.2 * Math.min(1, up)} filter="url(#b-soft2)" />
      <Contact x={side / 2} y={2} w={w + side} h={6} a={0.4 * Math.min(1, up)} />
      <g transform={`rotate(${rot.toFixed(3)}) scale(1 ${up.toFixed(4)})`}>
        {/* the chimney, behind the roof */}
        <rect x={w * 0.2} y={-wallH - roofH * 0.86} width={w * 0.11} height={roofH * 0.5} fill={mix(PAPER, SLATE, 0.34)} />
        <rect x={w * 0.185} y={-wallH - roofH * 0.9} width={w * 0.14} height={w * 0.035} fill={mix(PAPER, SLATE, 0.5)} />
        {/* the side wall and the side of the roof, in shade */}
        <polygon points={`${w / 2 - 2},0 ${w / 2 + side},${-side * 0.42} ${w / 2 + side},${-wallH - side * 0.3} ${w / 2 - 2},${-wallH}`} fill={mix(PAPER, SLATE, 0.42)} />
        <polygon points={`${w / 2 + w * 0.05},${-wallH + w * 0.04} ${w / 2 + side + w * 0.04},${-wallH - side * 0.3 + w * 0.03} ${side * 0.8},${-wallH - roofH - side * 0.22} 0,${-wallH - roofH - w * 0.03}`} fill={mix(roofC, NAVY, 0.3)} />
        <g style={{filter: lift(2.6, 0.32)}}>
          <polygon points={wall} fill={PAPER} />
          <polygon points={wall} {...GR} opacity={0.2} />
        </g>
        {/* the window: cut through to a light sheet, the shadow of its upper and left edges falling in */}
        <rect x={-w * 0.36} y={-wallH * 0.82} width={w * 0.27} height={w * 0.24} fill={SCREEN} />
        <rect x={-w * 0.36} y={-wallH * 0.82} width={w * 0.27} height={5} fill="url(#b-cast)" opacity={0.6} />
        <rect x={-w * 0.36} y={-wallH * 0.82} width={5} height={w * 0.24} fill="url(#b-castx)" opacity={0.6} />
        <rect x={-w * 0.36 + w * 0.125} y={-wallH * 0.82} width={w * 0.02} height={w * 0.24} fill={PAPER} />
        <rect x={-w * 0.36} y={-wallH * 0.82 + w * 0.11} width={w * 0.27} height={w * 0.02} fill={PAPER} />
        {/* the door: a sheet of the side's colour, its lit edge and a yellow knob */}
        <g style={{filter: lift(0.9, 0.3)}}>
          <polygon points={cut(w * 0.1, -wallH * 0.7, w * 0.2, wallH * 0.7, seed + 5, w * 0.004)} fill={tint(color, 0.12)} />
        </g>
        <rect x={w * 0.1} y={-wallH * 0.7} width={w * 0.02} height={wallH * 0.7} fill={WHITE} opacity={0.2} />
        <circle cx={w * 0.26} cy={-wallH * 0.34} r={w * 0.016} fill={HI} />
        {/* the roof: laid over the wall, overhanging it, with its shadow on the wall and a paler strip along the eaves */}
        <g style={{filter: lift(2.2, 0.36)}}>
          <polygon points={`${-w / 2 - w * 0.07},${-wallH + w * 0.045} ${-w / 2 - w * 0.02},${-wallH - w * 0.02} 0,${-wallH - roofH - w * 0.05} ${w / 2 + w * 0.02},${-wallH - w * 0.02} ${w / 2 + w * 0.07},${-wallH + w * 0.045} 0,${-wallH - roofH + w * 0.055}`} fill={roofC} />
        </g>
        <polygon points={`${-w / 2 - w * 0.02},${-wallH - w * 0.02} 0,${-wallH - roofH - w * 0.05} 0,${-wallH - roofH - w * 0.02} ${-w / 2 - w * 0.035},${-wallH + w * 0.005}`} fill={WHITE} opacity={0.3} />
        <polygon points={`${-w / 2 - w * 0.07},${-wallH + w * 0.045} 0,${-wallH - roofH + w * 0.055} ${w / 2 + w * 0.07},${-wallH + w * 0.045} ${w / 2 + w * 0.045},${-wallH + w * 0.02} 0,${-wallH - roofH + w * 0.025} ${-w / 2 - w * 0.045},${-wallH + w * 0.02}`} fill={tint(roofC, 0.3)} />
        <polygon points={`${-w / 2 - w * 0.07},${-wallH + w * 0.045} 0,${-wallH - roofH - w * 0.05} ${w / 2 + w * 0.07},${-wallH + w * 0.045} 0,${-wallH - roofH + w * 0.055}`} {...GRL} opacity={0.1} />
      </g>
    </g>
  );
};

// -------------------------------------------------------------------------------------------------- paper umbrella
/** A paper umbrella standing on the table on its handle: a canopy of four panels in two tints with a scalloped
 *  edge, its ribs, a ferrule, a shaft and a hooked handle. (x, y) = the foot of the handle; r = half the canopy's
 *  width. It stands up from flat at `at` with the canopy furled, then the canopy opens with an overshoot; it furls
 *  and lies down at `out`. open = 0 to 1 overrides how far the canopy is open.
 *  <PaperUmbrella x={1200} y={1000} r={150} f={f} at={t} /> */
export const PaperUmbrella: React.FC<{x: number; y: number; r?: number; f: number; at?: number; out?: number; open?: number; color?: string; seed?: number}> = ({x, y, r = 150, f, at = -1e9, out = 1e9, open, color = BLUE, seed = 23}) => {
  if (gone(f, at, out, 14)) return null;
  const leaving = f >= out;
  const up = leaving ? Math.max(0.03, 1 - ei(seg(f, out + 6, out + 14))) : Math.max(0.03, back(seg(f, at, at + 8), 1.6));
  const op = open ?? (leaving ? 1 - ei(seg(f, out, out + 7)) : back(seg(f, at + 6, at + 16), 2.2));
  const sx = lerp(0.14, 1, op);
  const H = r * 2.1, domeH = r * 0.78 * lerp(1.25, 1, cl(op));
  const lean = 7 + 1.4 * kick(f - at - 14, 15, 0.16) + 0.5 * Math.sin((2 * Math.PI * f) / 69 + seed);
  // the canopy: a dome over four scallops
  const scal = (x0: number, x1: number) => `Q ${((x0 + x1) / 2).toFixed(2)} ${(-r * 0.2).toFixed(2)} ${x1.toFixed(2)} 0`;
  const edge = [-r, -r / 2, 0, r / 2, r];
  const dome = `M ${-r} 0 C ${-r} ${-domeH * 0.75} ${-r * 0.55} ${-domeH} 0 ${-domeH} C ${r * 0.55} ${-domeH} ${r} ${-domeH * 0.75} ${r} 0 ${scal(r, r / 2)} ${scal(r / 2, 0)} ${scal(0, -r / 2)} ${scal(-r / 2, -r)} Z`;
  const panel = (i: number) => `M 0 ${-domeH} C ${edge[i] * 0.55} ${-domeH} ${edge[i]} ${-domeH * 0.7} ${edge[i]} 0 ${scal(edge[i], edge[i + 1])} C ${edge[i + 1]} ${-domeH * 0.7} ${edge[i + 1] * 0.55} ${-domeH} 0 ${-domeH} Z`;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      <ellipse cx={r * 0.5} cy={3} rx={r * 0.8 * sx * Math.min(1, up)} ry={r * 0.09} fill={NAVY} opacity={0.24 * Math.min(1, up)} filter="url(#b-soft2)" />
      <Contact x={0} y={2} w={r * 0.3} h={4} a={0.4 * Math.min(1, up)} />
      <g transform={`rotate(${lean.toFixed(3)}) scale(1 ${up.toFixed(4)})`}>
        {/* the shaft and the hooked handle: navy paper, with a lit edge */}
        <g style={{filter: lift(2, 0.32)}}>
          <rect x={-r * 0.024} y={-H + r * 0.1} width={r * 0.048} height={H - r * 0.22} fill={NAVY} />
          <path d={`M 0 ${-r * 0.14} V ${-r * 0.1} A ${r * 0.11} ${r * 0.11} 0 0 0 ${r * 0.22} ${-r * 0.1} V ${-r * 0.16}`} fill="none" stroke={HI} strokeWidth={r * 0.075} strokeLinecap="round" />
        </g>
        <rect x={-r * 0.024} y={-H + r * 0.1} width={r * 0.014} height={H - r * 0.3} fill={WHITE} opacity={0.22} />
        <g transform={`translate(0 ${(-H + domeH + r * 0.12).toFixed(2)}) scale(${sx.toFixed(4)} 1)`}>
          {/* the underside, seen through the scallops */}
          <path d={`M ${-r} 0 ${scal(-r, -r / 2)} ${scal(-r / 2, 0)} ${scal(0, r / 2)} ${scal(r / 2, r)} L ${r} ${r * 0.02} L ${-r} ${r * 0.02} Z`} fill={mix(color, NAVY, 0.45)} />
          <g style={{filter: lift(4, 0.32)}}>
            <path d={dome} fill={color} />
          </g>
          {/* two of the four panels are a paler sheet laid on, each with its own short shadow */}
          <g style={{filter: lift(0.8, 0.26)}}>
            <path d={panel(0)} fill={tint(color, 0.34)} />
            <path d={panel(2)} fill={tint(color, 0.34)} />
          </g>
          {/* the light catches the upper left of the dome; the right-hand panel is in shade */}
          <path d={`M ${-r * 0.93} ${-domeH * 0.36} C ${-r * 0.8} ${-domeH * 0.82} ${-r * 0.42} ${-domeH * 0.97} ${-r * 0.1} ${-domeH * 0.99} L ${-r * 0.1} ${-domeH * 0.93} C ${-r * 0.4} ${-domeH * 0.9} ${-r * 0.74} ${-domeH * 0.76} ${-r * 0.87} ${-domeH * 0.36} Z`} fill={WHITE} opacity={0.4} />
          <path d={panel(3)} fill={NAVY} opacity={0.12} />
          <path d={dome} {...GRL} opacity={0.1} />
          {/* the ferrule */}
          <rect x={-r * 0.03} y={-domeH - r * 0.13} width={r * 0.06} height={r * 0.15} rx={r * 0.02} fill={NAVY} />
        </g>
      </g>
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ tissue stack
/** A what-if stack in the pale tissue stock: `pounds` of bundles (honest heights, like everything else) that are
 *  NOT real money in the story: a copy, a comparison, a "what if". (x, y) = the middle of its foot. It is set down
 *  from above at `at` (light: it floats down and lands with no squash; otherwise it lands with a small one) and
 *  lifts away again at `out`.
 *  <TissueStack x={700} y={BASE} band={GREEN} pounds={41124} f={f} at={t} /> */
export const TissueStack: React.FC<{x: number; y?: number; band?: string; pounds: number; f: number; at?: number; out?: number; light?: boolean; from?: number; seed?: number}> = ({x, y = BASE, band = GREEN, pounds, f, at = -1e9, out = 1e9, light = false, from = 700, seed = 27}) => {
  if (gone(f, at, out, 12)) return null;
  const n = light ? 16 : 10;
  const t = f - at, u = f - out;
  const q = u > 0 ? 1 - ei(u / 12) : light ? eo(seg(t, 0, n)) : Math.pow(seg(t, 0, n), 2);
  const dy = -from * (1 - q);
  const land = t - n;
  const sy = light || land < 0 || u > 0 ? 1 : 1 - 0.07 * Math.exp(-land / 2.2) * Math.cos((Math.PI * land) / 3);
  const swayIn = light && t < n + 8 ? 14 * (1 - seg(t, 0, n + 8)) * Math.sin(t / 2.6) : 0;
  const lay = layoutTower(standing(pounds), f, seed, {idle: 0.7, period: 67});
  return (
    <g>
      <Contact x={x + 6} y={y + 2} w={226} a={0.2 * cl(q * q)} />
      <g transform={`translate(${(x + swayIn).toFixed(2)} ${(y + dy).toFixed(2)}) scale(1 ${sy.toFixed(4)})`} style={{filter: lift(6, 0.16)}}>
        <Tower x={0} y={0} band={band} placed={lay.placed} f={f} tissue />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------- the phone's screen
/** the knock the phone takes as each of its rows turns over (degrees; add it to <Phone rot>). No buzz: there is no sound. */
export const phoneKnock = (f: number, flipAt: number, every = 9, n = 3) => Array.from({length: n}, (_, i) => 0.5 * kick(f - flipAt - i * every - 3, 9, 0.3)).reduce((a, b) => a + b, 0);
/** What the paper phone shows (children of <Phone>, in the screen's own space, 368 x 768 for the standard phone):
 *  a heading on TWO lines ("Your" / "investments", "Your" / "savings"), a panel, and three rows, "Today",
 *  "This month", "This year". All type is 44 px or more at the phone's standard size. There is no chart and no
 *  figure on it. tone "loss": from `arrowAt` a plain red paper DOWN-ARROW drops into the panel, and from `flipAt`
 *  the rows turn over one after another (`every` frames apart) to pale red with a red down-arrow chip. tone
 *  "calm": the rows turn to small green up-arrows and the panel stays quiet. Before that (and with tone "idle")
 *  every row is a pale sheet with a slate dash.
 *  <Phone x={930} y={1022} rot={-3 + phoneKnock(f, t2)} f={f}><PhoneRows f={f} heading={['Your', 'investments']} tone="loss" arrowAt={t1} flipAt={t2} /></Phone> */
export const PhoneRows: React.FC<{f: number; heading: [string, string]; rows?: [string, string, string]; tone?: 'loss' | 'calm' | 'idle'; arrowAt?: number; flipAt?: number; every?: number; w?: number; h?: number}> = ({f, heading, rows = ['Today', 'This month', 'This year'], tone = 'idle', arrowAt = 1e9, flipAt = 1e9, every = 9, w = 368, h = 768}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const col = tone === 'loss' ? RED : GREEN;
  const panel = {x: 18, y: 208, w: w - 36, h: 196};
  const rowH = 100, rowY = (i: number) => h - 26 - (3 - i) * (rowH + 12);
  const at = f - arrowAt;
  // the arrow is a piece of red paper: it drops into the panel from behind its top edge and settles
  const ay = panel.h * 0.5 - (panel.h + 60) * (1 - back(seg(at, 0, 9), 1.3));
  const arrowPts = (s: number) => `${-0.2 * s},${-0.62 * s} ${0.2 * s},${-0.63 * s} ${0.21 * s},${0.02 * s} ${0.47 * s},${0.01 * s} ${0.01 * s},${0.64 * s} ${-0.46 * s},${0.03 * s} ${-0.2 * s},${0.02 * s}`;
  return (
    <g>
      <Txt x={22} y={122} size={46} face="i7">
        {heading[0]}
      </Txt>
      <Txt x={22} y={176} size={46} face="i7">
        {heading[1]}
      </Txt>
      {/* the panel: a white sheet set on the screen, with its shadow */}
      <g style={{filter: lift(1.6, 0.22)}}>
        <rect x={panel.x} y={panel.y} width={panel.w} height={panel.h} rx={16} fill={WHITE} />
      </g>
      <clipPath id={`pp${id}`}>
        <rect x={panel.x} y={panel.y} width={panel.w} height={panel.h} rx={16} />
      </clipPath>
      <g clipPath={`url(#pp${id})`}>
        {tone === 'loss' && at >= 0 ? (
          <g transform={`translate(${panel.x + panel.w / 2} ${(panel.y + ay).toFixed(2)}) rotate(${(2.5 * kick(at - 8, 11, 0.25)).toFixed(3)})`}>
            <g style={{filter: lift(2.6, 0.34)}}>
              <polygon points={arrowPts(138)} fill={RED} />
            </g>
            <polygon points={`${-0.2 * 138},${-0.62 * 138} ${-0.1 * 138},${-0.62 * 138} ${-0.1 * 138},${0.02 * 138} ${-0.2 * 138},${0.02 * 138}`} fill={WHITE} opacity={0.2} />
            <polygon points={arrowPts(138)} {...GRL} opacity={0.1} />
          </g>
        ) : (
          <>
            <rect x={panel.x + 26} y={panel.y + 62} width={panel.w * 0.56} height={20} rx={10} fill={tint(SLATE, 0.62)} />
            <rect x={panel.x + 26} y={panel.y + 106} width={panel.w * 0.34} height={20} rx={10} fill={tint(SLATE, 0.76)} />
          </>
        )}
      </g>
      {rows.map((label, i) => {
        const t = f - (flipAt + i * every);
        const turned = tone !== 'idle' && t >= 3;
        // a row turns over about its top edge: it closes to the edge and opens again showing its other side
        const sc = tone === 'idle' || t < 0 || t >= 6 ? 1 : Math.max(0.05, Math.abs(Math.cos((Math.PI * t) / 6)));
        const y0 = rowY(i);
        const cx = w - 22 - 32, cy = y0 + rowH / 2;
        return (
          <g key={i} transform={`translate(0 ${y0}) scale(1 ${sc.toFixed(4)}) translate(0 ${-y0})`}>
            <g style={{filter: lift(1.4, 0.22)}}>
              <rect x={12} y={y0} width={w - 24} height={rowH} rx={18} fill={turned && tone === 'loss' ? tint(RED, 0.88) : WHITE} />
            </g>
            <Txt x={26} y={cy + 16} size={44} face="i7">
              {label}
            </Txt>
            <g style={{filter: lift(1, 0.3)}}>
              <circle cx={cx} cy={cy} r={30} fill={turned ? col : tint(SLATE, 0.7)} />
            </g>
            {turned ? (
              <polygon points={tone === 'loss' ? `${cx - 15},${cy - 9} ${cx + 15},${cy - 9} ${cx},${cy + 15}` : `${cx - 15},${cy + 9} ${cx + 15},${cy + 9} ${cx},${cy - 15}`} fill={WHITE} />
            ) : (
              <rect x={cx - 13} y={cy - 3.5} width={26} height={7} rx={3.5} fill={WHITE} />
            )}
          </g>
        );
      })}
    </g>
  );
};
