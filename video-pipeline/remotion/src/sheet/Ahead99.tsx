import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
// Times are the voice's own word times (projects/ahead-of-99-percent/words.json, from voice.json);
import words from '../../../projects/ahead-of-99-percent/words.json';
import {finder} from './kitDark';

// "How to Get Ahead of 99% of People in 2027": the knockout (the director's plan, 26 Dec 2026). A block of flats with a
// hundred lit windows; the windows "go out" as people do. Every section is one full-page drawing with a moving part,
// and type is the guest. All drawings are made here in code, so every part can move. White page, navy line,
// highlighter yellow for a lit window, slate for one that is out, red only for a loss.
const at0 = finder(words as {w: string; s: number; e: number}[]);
// The voice already pauses half a second before the comment question; the mix adds AIR more at AIR_AT (the middle
// of that pause), so the question gets about a second of quiet in front of it. scripts used to mux must cut there too.
export const AIR_AT = at0('tell me in the comments') - 0.48, AIR = 0.6;
const A = (phrase: string, nth = 1, end = false) => {
  const v = at0(phrase, nth, end);
  return v >= AIR_AT ? v + AIR : v;
};
export const AHEAD_END = 504;

const LINE = '#041B3C', HI = '#FFE86B', GRN = '#01C77B', GRNINK = '#0B8F58', RED = '#D7263D', SLATE = '#6B7A99', PALE = '#EEF2F8', GLASS = '#E3EEF9';
const NOTE = '#BFE8CF', WOOD = '#E6C99C', WATER = '#BFE0F5', STONE = '#D9DEE8', COIN = '#FFD34D';
const cl = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p);
const ease = (p: number) => 1 - Math.pow(1 - cl(p), 3);
const io = (p: number) => (cl(p) < 0.5 ? 4 * cl(p) ** 3 : 1 - Math.pow(-2 * cl(p) + 2, 3) / 2);
const up = (t: number, a: number, d = 0.35) => ease((t - a) / d);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const bounce = (p: number) => (cl(p) >= 1 ? 1 : 1 - Math.pow(1 - cl(p), 3) * Math.cos(cl(p) * 7));
const T: React.CSSProperties = {position: 'absolute', fontFamily: 'Inter', fontWeight: 800, color: LINE, letterSpacing: '-0.02em', whiteSpace: 'nowrap', lineHeight: 1.05};
const S: React.CSSProperties = {...T, fontWeight: 600, color: SLATE, letterSpacing: 0};
const K = {stroke: LINE, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

// type that lands on its word: there at once, a size up for a sixth of a second
const Tx: React.FC<{t: number; a: number; until?: number; x: number; y: number; size: number; c?: string; w?: number; align?: 'left' | 'center' | 'right'; dim?: boolean; children: React.ReactNode}> = ({t, a, until, x, y, size, c, w, align = 'left', dim, children}) =>
  t < a || (until !== undefined && t >= until) ? null : (
    <div style={{...(dim ? S : T), left: x, top: y, width: w, textAlign: align, fontSize: size, color: c ?? (dim ? SLATE : LINE), transform: `scale(${1 + 0.1 * (1 - up(t, a, 0.18))})`, transformOrigin: align === 'center' ? 'center' : align === 'right' ? 'right center' : 'left center'}}>{children}</div>
  );
const Head: React.FC<{t: number; a: number; k: string; big: string; b?: number; corner?: boolean}> = ({t, a, k, big, b, corner = true}) => (
  <>
    <div style={{...S, left: 110, top: 58, fontSize: 34, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: up(t, a, 0.2)}}>{k}</div>
    <Tx t={t} a={b ?? a + 0.1} x={110} y={102} size={80}>{big}</Tx>
    {corner ? <Corner t={t} /> : null}
  </>
);
const Src: React.FC<{t: number; a: number; until?: number; x?: number; children: React.ReactNode}> = ({t, a, until, x = 110, children}) =>
  t < a || (until !== undefined && t >= until) ? null : <div style={{...S, left: x, top: 1012, fontSize: 28, opacity: up(t, a, 0.3)}}>{children}</div>;
const Chip: React.FC<{t: number; a: number; until?: number; x: number; y: number; c?: string; fg?: string; size?: number; children: React.ReactNode}> = ({t, a, until, x, y, c = LINE, fg = '#fff', size = 38, children}) =>
  t < a || (until !== undefined && t >= until) ? null : (
    <div style={{...T, left: x, top: y, fontSize: size, color: fg, background: c, padding: `${size * 0.32}px ${size * 0.6}px`, borderRadius: size, transform: `scale(${bounce((t - a) / 0.45)})`, transformOrigin: 'left center'}}>{children}</div>
  );
const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>{children}</svg>
);

// ----------------------------------------------------------------------------------------------------- small props
const Note: React.FC<{x: number; y: number; w?: number; o?: number; r?: number; c?: string}> = ({x, y, w = 150, o = 1, r = 0, c = NOTE}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`} opacity={o}>
    <rect x={-w / 2} y={-w * 0.21} width={w} height={w * 0.42} rx={w * 0.05} fill={c} {...K} strokeWidth={5} />
    <circle cx={0} cy={0} r={w * 0.11} fill="none" stroke={LINE} strokeWidth={4} />
  </g>
);
const Coin: React.FC<{x: number; y: number; r?: number; o?: number; c?: string}> = ({x, y, r = 26, o = 1, c = COIN}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={c} {...K} strokeWidth={5} />
    <circle cx={x} cy={y} r={r * 0.58} fill="none" stroke={LINE} strokeWidth={3} opacity={0.5} />
  </g>
);

// ---------------------------------------------------------------------------------------------------------- the block
// A long block of flats, straight on: five storeys, twenty windows a floor. Each window is a person; lit is "still in".
const BX = 180, BW = 1560, CW = BW / 20, FH = 104;
const winAt = (id: number, by: number) => ({x: BX + (id % 20) * CW + (CW - 50) / 2, y: by + 26 + Math.floor(id / 20) * FH});
// a fixed shuffle of the hundred, so the ones that go out are scattered and the same on every frame
const ORDER: number[] = (() => {
  const a = Array.from({length: 100}, (_, i) => i);
  let s = 20270101;
  for (let i = 99; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  const keep = 2 * 20 + 10, k = a.indexOf(keep); // the last one lit sits near the middle
  [a[0], a[k]] = [a[k], a[0]];
  return a;
})();
const RANK = ORDER.reduce<number[]>((r, id, i) => ((r[id] = i), r), []); // 0 = the last one lit, 99 = the first to go
const KEEP = ORDER[0];
// every group that goes out: ranks [lo, hi) go between `from` and `to` (the last on `to`), in the order `key` gives
type Out = {lo: number; hi: number; from: number; to: number; key?: (id: number) => number};
const OUTS: Out[] = [
  {lo: 90, hi: 100, from: A('one in ten has no savings'), to: A('no savings at all', 1, true)},
  {lo: 69, hi: 90, from: A('another fifth have less'), to: A('less than a thousand pounds', 1, true), key: (id) => id % 20},
  {lo: 35, hi: 69, from: A('thirty-five people in a hundred'), to: A('any investments at all', 1, true), key: (id) => (id % 2) * 50 + (id % 20)},
  {lo: 11, hi: 35, from: A('only eleven percent'), to: A('say they invest regularly', 1, true), key: (id) => id % 20},
  {lo: 4, hi: 11, from: A('eleven becomes about four'), to: A('eleven becomes about four') + 0.7},
  {lo: 1, hi: 4, from: A("and that's the one person left"), to: A('the one person left') + 0.2},
];
const OUT_AT: number[] = (() => {
  const when = Array(100).fill(Infinity);
  for (const o of OUTS) {
    const ids = ORDER.slice(o.lo, o.hi).sort((p, q) => (o.key ? o.key(p) - o.key(q) : RANK[q] - RANK[p]));
    ids.forEach((id, i) => (when[id] = lerp(o.from, o.to, ids.length > 1 ? i / (ids.length - 1) : 1)));
  }
  return when;
})();
const lit = (id: number, t: number) => {
  const p = (t - OUT_AT[id]) / 0.22;
  return p <= 0 ? 1 : p >= 1 ? 0 : p < 0.3 ? 0.35 : p < 0.55 ? 0.9 : 1 - p; // dip, catch, die
};
// the count is only ever a number the voice has said
const SAID: {n: string; on: number}[] = [
  {n: '100', on: A('take a hundred people')},
  {n: 'about 69', on: A('down to sixty-nine') + 0.3},
  {n: 'about 35', on: A("we're at thirty-five") + 0.2},
  {n: 'about 11', on: A('eleven in a hundred')},
  {n: 'about 4', on: A('eleven becomes about four') + 1.0},
  {n: '1', on: A('the one person left') + 0.2},
];
const said = (t: number) => SAID.filter((x) => t >= x.on).pop();
// the score, small, in the corner of every page that is not the block itself
const Corner: React.FC<{t: number}> = ({t}) => {
  const s = said(t);
  if (!s) return null;
  return (
    <div style={{...T, right: 110, top: 32, fontSize: 40, background: PALE, borderRadius: 30, padding: '10px 22px 10px 16px', display: 'flex', alignItems: 'center', gap: 12, transform: `scale(${1 + 0.25 * (1 - up(t, s.on, 0.4))})`, transformOrigin: 'right center'}}>
      <span style={{display: 'inline-block', width: 22, height: 28, borderRadius: 4, background: HI, border: `3px solid ${LINE}`}} />
      {s.n} <span style={{color: SLATE, fontWeight: 600}}>still in</span>
    </div>
  );
};

const Tree: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 0.9 + x) * 2.6})`}>
    <rect x={-7} y={-70} width={14} height={70} fill="#8a6a4a" stroke={LINE} strokeWidth={4} />
    <circle cx={0} cy={-112} r={52} fill="#9fdcb9" stroke={LINE} strokeWidth={5} />
    <circle cx={-34} cy={-84} r={30} fill="#9fdcb9" stroke={LINE} strokeWidth={5} />
    <circle cx={34} cy={-86} r={32} fill="#9fdcb9" stroke={LINE} strokeWidth={5} />
    <circle cx={0} cy={-98} r={40} fill="#9fdcb9" />
  </g>
);
// `v(id)`: how lit each window is. `mark(id)`: 'ring' a green ring, 'dash' a dashed outline. `cam`: push-in on the kept window.
const Block: React.FC<{t: number; by?: number; v?: (id: number) => number; ghost?: number; mark?: (id: number) => 'ring' | 'dash' | null; cam?: number; smoke?: boolean}> = ({t, by = 360, v, ghost = 1, mark, cam = 0, smoke = true}) => {
  const top = by, foot = by + FH * 5 + 12, k0 = winAt(KEEP, by);
  const z = lerp(1, 2.6, cam), ox = lerp(0, 960 - (k0.x + 25) * z, cam), oy = lerp(0, 540 - (k0.y + 31) * z, cam);
  return (
    <Svg style={{opacity: lerp(0.28, 1, ghost)}}>
      <g transform={`translate(${ox} ${oy}) scale(${z})`}>
        <rect x={40} y={foot} width={1840} height={16} rx={6} fill="#dfe4ec" stroke={LINE} strokeWidth={5} />
        <Tree x={92} y={foot} s={0.95} t={t} />
        <Tree x={1830} y={foot} s={1.08} t={t} />
        {[330, 720, 1150, 1500].map((x, i) => (
          <g key={x}>
            <rect x={x} y={top - 62} width={46} height={50} fill="#e8ecf3" stroke={LINE} strokeWidth={5} />
            <rect x={x - 6} y={top - 72} width={58} height={12} rx={3} fill="#cfd6e2" stroke={LINE} strokeWidth={5} />
            {i % 2 === 0 ? <path d={`M${x + 120} ${top - 14} v-70 m-22 14 h44 m-34 16 h24`} fill="none" stroke={LINE} strokeWidth={4} strokeLinecap="round" /> : null}
            {i === 3 && smoke ? [0, 1, 2].map((j) => {
              const q = (t * 0.33 + j / 3 + i * 0.2) % 1; // smoke: somebody is home
              return <circle key={j} cx={x + 23 + Math.sin(q * 5 + j) * 14 + q * 26} cy={top - 84 - q * 120} r={10 + q * 20} fill="#e8ecf3" stroke="#c4ccd9" strokeWidth={3} opacity={(1 - q) * 0.95} />;
            }) : null}
          </g>
        ))}
        <rect x={BX - 14} y={top - 14} width={BW + 28} height={18} rx={4} fill="#cfd6e2" stroke={LINE} strokeWidth={5} />
        <rect x={BX} y={top} width={BW} height={foot - top} fill="#f4f6fa" stroke={LINE} strokeWidth={6} />
        {[1, 2, 3, 4].map((f) => <line key={f} x1={BX} x2={BX + BW} y1={top + f * FH + 8} y2={top + f * FH + 8} stroke="#dde2ea" strokeWidth={4} />)}
        {Array.from({length: 100}, (_, id) => {
          const {x, y} = winAt(id, by), k = cl(v ? v(id) : lit(id, t)), on = k > 0.5, m = mark ? mark(id) : null;
          const flick = on ? 0.94 + 0.06 * Math.sin(t * 2.1 + id * 2.3) : 1; // lit windows breathe, so the page is never frozen
          const sh = on ? Math.max(0, 1 - Math.abs((id % 20) + Math.floor(id / 20) * 0.7 - (((t * 7) % 34) - 3)) / 2.2) : 0; // and a shimmer crosses them
          const fill = on ? HI : '#dfe4ec', line = on ? LINE : '#9aa5b8';
          return (
            <g key={id}>
              {on ? <rect x={x - 9} y={y - 9} width={68} height={80} rx={12} fill={HI} opacity={0.34 * k * flick} /> : null}
              <rect x={x} y={y} width={50} height={62} rx={5} fill={fill} stroke={line} strokeWidth={5} />
              {sh > 0 ? <rect x={x + 3} y={y + 3} width={44} height={56} rx={3} fill="#fff" opacity={0.75 * sh} /> : null}
              <path d={`M${x + 25} ${y} v62 M${x} ${y + 28} h50`} stroke={line} strokeWidth={3.5} opacity={0.5} />
              <rect x={x - 5} y={y + 62} width={60} height={7} rx={2} fill={line} />
              {m === 'ring' ? <rect x={x - 14} y={y - 14} width={78} height={92} rx={14} fill="none" stroke={GRN} strokeWidth={8} /> : null}
              {m === 'dash' ? <rect x={x - 12} y={y - 12} width={74} height={88} rx={12} fill="none" stroke={LINE} strokeWidth={5} strokeDasharray="12 9" strokeDashoffset={-t * 30} /> : null}
            </g>
          );
        })}
      </g>
    </Svg>
  );
};
const Count: React.FC<{t: number; n: string; a: number; label?: string; x?: number; y?: number; size?: number; est?: boolean}> = ({t, n, a, label = 'still in', x = 110, y = 104, size = 140, est}) =>
  t < a ? null : (
    <div style={{...T, left: x, top: y, fontSize: size, transform: `scale(${1 + 0.16 * (1 - up(t, a, 0.3))})`, transformOrigin: 'left center', fontVariantNumeric: 'tabular-nums'}}>
      {n}
      <span style={{...S, position: 'static', fontSize: size * 0.3, marginLeft: size * 0.12}}>{label}</span>
      {est ? <span style={{...S, position: 'static', fontSize: size * 0.24, marginLeft: size * 0.2, border: `4px dashed ${SLATE}`, borderRadius: 14, padding: '4px 16px'}}>my estimate</span> : null}
    </div>
  );

// ------------------------------------------------------------------------------------------------------ the drawings
// Each is a group in its own coordinates, placed with <At>. Parts that move take a 0-to-1 value.
const At: React.FC<{x: number; y: number; s?: number; r?: number; o?: number; children: React.ReactNode}> = ({x, y, s = 1, r = 0, o = 1, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${r})`} opacity={o}>{children}</g>
);
// a wall-mounted emergency glass case, 520 by 420. notes: how many of ten are in it. sheet: a dust sheet drawn down over it. crack: the glass breaking
const Case: React.FC<{notes?: number; sheet?: number; crack?: number; c?: string}> = ({notes = 0, sheet = 0, crack = 0, c = NOTE}) => (
  <g>
    <rect x={-16} y={-36} width={552} height={36} rx={8} fill="#cfd6e2" {...K} />
    <rect x={0} y={0} width={520} height={420} rx={14} fill={GLASS} {...K} strokeWidth={10} />
    {Array.from({length: 10}, (_, i) => {
      const f = cl(notes - i);
      return f <= 0 ? null : <Note key={i} x={260 + (i % 2 ? 10 : -10)} y={372 - i * 31 + (1 - ease(f)) * 70} w={210} o={ease(f)} r={i % 2 ? 1.5 : -1.5} c={c} />;
    })}
    <path d="M44 74 l58 -42 M44 132 l128 -98" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.85} />
    <path d="M536 30 q46 40 30 120" fill="none" stroke={SLATE} strokeWidth={4} strokeDasharray="6 7" />
    <g transform="translate(566 150) rotate(18)">
      <rect x={-8} y={0} width={16} height={86} rx={5} fill="#8a6a4a" {...K} strokeWidth={4} />
      <rect x={-30} y={-22} width={60} height={30} rx={6} fill="#3B4A6B" {...K} strokeWidth={4} />
    </g>
    {crack > 0 ? <path d="M250 190 l-70 -90 l-40 10 M250 190 l90 -60 l20 -50 M250 190 l-30 110 l-70 40 M250 190 l110 70 l10 70 M250 190 l-120 20" fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cl(crack)} /> : null}
    {sheet > 0 ? (
      <g>
        <path d={`M-30 -50 H540 V${-50 + 440 * ease(sheet)} q-47.5 26 -95 0 q-47.5 -26 -95 0 q-47.5 26 -95 0 q-47.5 -26 -95 0 q-47.5 26 -95 0 q-47.5 -26 -95 0 Z`} fill="#cdd5e3" {...K} />
        <path d={`M70 -40 V${-76 + 440 * ease(sheet)} M200 -40 V${-60 + 440 * ease(sheet)} M330 -40 V${-76 + 440 * ease(sheet)} M450 -40 V${-60 + 440 * ease(sheet)}`} stroke="#aab5c8" strokeWidth={5} strokeLinecap="round" />
      </g>
    ) : null}
  </g>
);
// a wall boiler, 220 by 300. gauge: 0 full pressure to 1 empty. broken: drip and steam
const Boiler: React.FC<{gauge?: number; broken?: number; t: number}> = ({gauge = 0, broken = 0, t}) => (
  <g>
    <path d="M70 300 v70 M150 300 v70" stroke={LINE} strokeWidth={16} strokeLinecap="round" />
    <path d="M70 300 v70 M150 300 v70" stroke="#cfd6e2" strokeWidth={8} strokeLinecap="round" />
    <rect x={0} y={0} width={220} height={300} rx={18} fill="#fff" {...K} />
    <rect x={24} y={206} width={172} height={64} rx={10} fill={PALE} stroke={LINE} strokeWidth={4} />
    <circle cx={60} cy={238} r={12} fill={broken > 0.5 ? RED : GRN} stroke={LINE} strokeWidth={4} />
    <circle cx={110} cy={110} r={58} fill="#fff" {...K} strokeWidth={5} />
    {Array.from({length: 9}, (_, i) => {
      const a = ((-120 + i * 30) * Math.PI) / 180;
      return <line key={i} x1={110 + Math.sin(a) * 44} y1={110 - Math.cos(a) * 44} x2={110 + Math.sin(a) * 52} y2={110 - Math.cos(a) * 52} stroke={i < 3 ? RED : LINE} strokeWidth={4} />;
    })}
    <line x1={110} y1={110} x2={110} y2={70} stroke={LINE} strokeWidth={6} strokeLinecap="round" transform={`rotate(${lerp(70, -105, gauge) + (broken > 0 ? Math.sin(t * 9) * 4 : 0)} 110 110)`} />
    <circle cx={110} cy={110} r={8} fill={LINE} />
    {broken > 0 ? [0, 1].map((i) => {
      const p = (t * 0.9 + i * 0.5) % 1;
      return <path key={i} d="M0 0 q-9 14 0 22 q9 -8 0 -22 Z" transform={`translate(${70 + i * 80} ${372 + p * 120})`} fill={WATER} stroke={LINE} strokeWidth={3} opacity={(1 - p) * broken} />;
    }) : null}
    {broken > 0 ? [0, 1, 2].map((i) => {
      const p = (t * 0.6 + i * 0.33) % 1;
      return <circle key={i} cx={200 + i * 14 + Math.sin(p * 6 + i) * 10} cy={-10 - p * 90} r={12 + p * 16} fill="#e8ecf3" stroke="#c4ccd9" strokeWidth={3} opacity={(1 - p) * 0.9 * broken} />;
    }) : null}
  </g>
);
// a safe with its door open, body 560 by 600. shelves: how full each of the four is (top first). web: the cobweb drawn. lift: notes leaving the bottom shelf
const Safe: React.FC<{shelves: number[]; web?: number; lift?: number; t?: number}> = ({shelves, web = 0, lift = 0, t}) => (
  <g>
    <path d="M0 0 L-230 44 L-230 556 L0 600 Z" fill="#b5c1d4" {...K} />
    <circle cx={-118} cy={300} r={50} fill="#dfe5ee" {...K} strokeWidth={5} />
    <path d="M-118 262 v76 M-156 300 h76" stroke={LINE} strokeWidth={6} strokeLinecap="round" />
    <rect x={0} y={0} width={560} height={600} rx={18} fill="#c5cfdf" {...K} />
    <rect x={40} y={40} width={480} height={520} rx={6} fill="#f4f6fa" stroke={LINE} strokeWidth={5} />
    {[1, 2, 3].map((i) => <line key={i} x1={40} x2={520} y1={40 + i * 130} y2={40 + i * 130} stroke={LINE} strokeWidth={6} />)}
    <rect x={40} y={600} width={70} height={22} fill={LINE} />
    <rect x={450} y={600} width={70} height={22} fill={LINE} />
    {shelves.map((f, i) => Array.from({length: 6}, (_, j) => {
      const g = cl(f * 6 - j);
      if (g <= 0) return null;
      const up2 = i === 3 ? ease(cl(lift * 6 - (5 - j))) : 0;
      return up2 >= 1 ? null : <Note key={`${i}-${j}`} x={160 + (j % 2) * 240} y={150 + i * 130 - Math.floor(j / 2) * 26 - up2 * 160} w={190} o={ease(g) * (1 - up2)} />;
    }))}
    {web > 0 ? (
      <g fill="none" stroke={SLATE} strokeWidth={3.5} strokeLinecap="round">
        {['M520 40 L330 40', 'M520 40 L360 150', 'M520 40 L420 230', 'M520 40 L520 260', 'M440 40 Q452 78 474 74 Q500 96 520 100', 'M380 40 Q402 112 438 112 Q478 150 520 170', 'M340 40 Q368 150 404 176 Q450 216 520 236'].map((d, i) => (
          <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cl(web * 7 - i)} />
        ))}
      </g>
    ) : null}
    {web >= 1 && t !== undefined ? (
      <g transform={`translate(${440 + Math.sin(t * 0.7) * 5} ${150 + Math.sin(t * 1.3) * 30})`}>
        <line x1={0} y1={0} x2={-Math.sin(t * 0.7) * 5} y2={-110 - Math.sin(t * 1.3) * 30} stroke={SLATE} strokeWidth={3} />
        <path d="M-16 -8 L16 8 M-16 8 L16 -8 M-18 0 H18" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
        <circle cx={0} cy={0} r={9} fill={LINE} />
      </g>
    ) : null}
  </g>
);
// an open wooden crate, 520 by 360, seen slightly from above. fill: 0 to 1 dots inside. band: the navy band round it
const DOTS: {x: number; y: number}[] = Array.from({length: 90}, (_, i) => ({x: 46 + ((i * 97) % 430), y: 14 + ((i * 53) % 50)}));
const Crate: React.FC<{fill?: number; band?: number; label?: string}> = ({fill = 0, band = 0, label}) => (
  <g>
    <path d="M44 0 H476 L520 74 H0 Z" fill="#b89466" {...K} />
    {DOTS.slice(0, Math.round(cl(fill) * 90)).map((d, i) => <circle key={i} cx={d.x + (d.y - 14) * (d.x < 260 ? -0.3 : 0.3)} cy={d.y} r={11} fill={GRN} stroke={LINE} strokeWidth={3} />)}
    <rect x={0} y={74} width={520} height={286} rx={6} fill={WOOD} {...K} />
    <path d="M130 74 V360 M260 74 V360 M390 74 V360" stroke={LINE} strokeWidth={4} opacity={0.5} />
    <rect x={0} y={74} width={520} height={34} fill="#d6b582" {...K} strokeWidth={5} />
    <rect x={0} y={326} width={520} height={34} fill="#d6b582" {...K} strokeWidth={5} />
    {band > 0 ? (
      <g>
        <rect x={-12} y={166} width={544 * ease(band)} height={96} rx={8} fill={LINE} />
        {band > 0.7 && label ? <text x={260} y={236} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={64} fill="#fff" opacity={cl((band - 0.7) / 0.3)}>{label}</text> : null}
      </g>
    ) : null}
  </g>
);
// a wall timer box, 820 by 400, three dials. d: each dial's turn (0 to 1). labels shown from l[i] > 0. lid: 0 open, 1 shut
const Timer: React.FC<{d: number[]; l?: number[]; names?: string[]; lid?: number; bump?: number; t: number; plate?: number}> = ({d, l = [0, 0, 0], names = ['amount', 'date', 'fund'], lid = 0, bump = 0, t, plate = 0}) => (
  <g>
    <rect x={0} y={0} width={820} height={400} rx={28} fill="#f4f6fa" {...K} />
    <rect x={310} y={356} width={200} height={20} rx={8} fill={LINE} />
    {plate > 0 ? (
      <g transform={`translate(410 366) scale(${bounce(plate)}) translate(-410 -366)`}>
        <rect x={210} y={338} width={400} height={52} rx={10} fill={LINE} />
        <text x={410} y={376} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={34} fill="#fff" letterSpacing="0.08em">STANDING ORDER</text>
      </g>
    ) : null}
    {[150, 410, 670].map((cx, i) => (
      <g key={cx}>
        <circle cx={cx} cy={160} r={96} fill="#fff" {...K} />
        {Array.from({length: 12}, (_, j) => {
          const a = (j * 30 * Math.PI) / 180;
          return <line key={j} x1={cx + Math.sin(a) * 76} y1={160 - Math.cos(a) * 76} x2={cx + Math.sin(a) * 88} y2={160 - Math.cos(a) * 88} stroke={LINE} strokeWidth={j % 3 ? 3 : 6} />;
        })}
        <path d={`M${cx} 160 L${cx} 96`} stroke={d[i] >= 1 ? GRNINK : LINE} strokeWidth={9} strokeLinecap="round" transform={`rotate(${Math.round(cl(d[i]) * 7) * 30 + (i === 0 ? bump * 30 : 0) + (d[i] > 0 && d[i] < 1 ? Math.sin(t * 40) * 3 : 0)} ${cx} 160)`} />
        <circle cx={cx} cy={160} r={13} fill={LINE} />
        {l[i] > 0 ? <text x={cx} y={316} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={44} fill={LINE} opacity={cl(l[i])}>{names[i]}</text> : null}
      </g>
    ))}
    <g transform={`translate(0 ${-20 - (1 - bounce(lid)) * 70}) scale(1 ${lerp(0.16, 1, bounce(lid))})`}>
      <rect x={-14} y={0} width={848} height={300} rx={26} fill={GLASS} opacity={0.5} />
      <rect x={-14} y={0} width={848} height={300} rx={26} fill="none" {...K} />
      <path d="M40 70 l60 -44 M40 130 l130 -100" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.9} />
    </g>
    <rect x={-30} y={-34} width={880} height={22} rx={8} fill="#cfd6e2" {...K} strokeWidth={5} />
  </g>
);
const Boat: React.FC<{c?: string; line?: string}> = ({c = '#fff', line = LINE}) => (
  <g>
    <path d="M-120 0 Q-104 66 -70 66 L70 66 Q104 66 120 0 Z" fill={c} stroke={line} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-104 22 H104 M-40 0 V22 M40 0 V22" stroke={line} strokeWidth={4} opacity={0.7} />
    <path d="M-120 0 H120" stroke={line} strokeWidth={8} strokeLinecap="round" />
  </g>
);
// a hot-air balloon centred on its envelope. flame: the burner's puff
const Balloon: React.FC<{c: string; flame?: number}> = ({c, flame = 0}) => (
  <g>
    <path d="M-34 120 L-24 168 M34 120 L24 168" stroke={LINE} strokeWidth={4} />
    <path d="M0 -150 C95 -150 130 -80 130 -30 C130 40 60 90 34 120 L-34 120 C-60 90 -130 40 -130 -30 C-130 -80 -95 -150 0 -150 Z" fill={c} {...K} />
    <path d="M0 -150 C-50 -90 -50 40 -14 120 M0 -150 C50 -90 50 40 14 120" fill="none" stroke={LINE} strokeWidth={4} opacity={0.45} />
    {flame > 0 ? <path d="M0 96 q-22 26 0 48 q22 -22 0 -48 Z" fill="#FF9F1C" stroke={LINE} strokeWidth={3} opacity={flame} transform={`scale(${1 + flame * 0.5}) translate(0 ${-flame * 20})`} /> : null}
    <rect x={-30} y={166} width={60} height={44} rx={6} fill={WOOD} {...K} strokeWidth={5} />
  </g>
);

// ------------------------------------------------------------------------------------------------------- the opening
const Opening: React.FC<{t: number}> = ({t}) => {
  const a = A('take a hundred people'), hund = A('hundred people'), ninety = A('cross off ninety-nine'), five = A('only takes five steps');
  const hard = A('none of the five is hard'), salary = A("you don't need a big salary"), three = A('go out in the first three'), you = A('watch for the step you go out on');
  const real = A('a real number on it'), end = A("at the end i'll tell you"), last = A('stay for the last step'), nothing = A('costs you nothing'), nobody = A('almost nobody does it');
  const hops = [3, 27, 51, 14, 78, 62, 39, 85, 8, 46, 71, 33], hop = t >= you && t < end ? (t - you < 1.8 ? Math.floor((t - you) / 0.15) : 12 + Math.floor((t - you - 1.8) / 0.45)) % hops.length : -1;
  const v = (id: number) => {
    if (t >= ninety && t < five) return id === KEEP ? 1 : 1 - up(t, ninety + RANK[id] * 0.005, 0.1); // a glimpse of the end
    if (t >= three && t < you) return RANK[id] < 11 ? 1 : 1 - up(t, three + (99 - RANK[id]) * 0.008, 0.15);
    if (t >= nobody) return id === KEEP ? 1 : 1 - up(t, nobody + RANK[id] * 0.006, 0.12); // almost nobody
    const back = t >= you ? up(t, you + (id % 20) * 0.01, 0.1) : t >= five ? up(t, five + (id % 20) * 0.012, 0.1) : 1;
    return back; // lit from the first frame
  };
  const line = (from: number, to: number, s: string, c = LINE, size = 68) => (t >= from && t < to ? <Tx t={t} a={from} x={0} w={1920} align="center" y={988} size={size} c={c}>{s}</Tx> : null);
  // the five steps as numbered discs, the same ones the comment question ends on
  const disc = (i: number) => {
    const out = i < 3 && t >= three + i * 0.25 && t < you, mine = t >= you && t < real, green = i === 4 && t >= last;
    const pulse = mine ? 1 + 0.2 * Math.max(0, Math.sin((t - you) * 6 - i * 0.9)) : green ? 1.18 + 0.05 * Math.sin((t - last) * 5) : 1;
    return (
      <div key={i} style={{...T, left: 540 + i * 180, top: 842, width: 124, height: 124, lineHeight: '114px', textAlign: 'center', borderRadius: 70, fontSize: 76, background: out ? '#dfe4ec' : green ? GRN : HI, color: out ? '#9aa5b8' : LINE, border: `7px solid ${out ? '#9aa5b8' : LINE}`, transform: `scale(${bounce((t - five - i * 0.12) / 0.45) * pulse})`}}>{i + 1}</div>
    );
  };
  return (
    <AbsoluteFill>
      <div style={{...S, left: 110, top: 58, fontSize: 34, textTransform: 'uppercase', letterSpacing: '0.08em'}}>A hundred people in the UK</div>
      {t >= ninety && t < five ? <Count t={t} n="99" a={ninety} label="crossed off" /> : (t >= three && t < you) || t >= nobody ? null : <Count t={t} n="100" a={hund - 9} />}
      <AbsoluteFill style={{transform: 'scale(0.86)', transformOrigin: '960px 250px'}}>
        <Block t={t} v={v} mark={(id) => (hop >= 0 && id === hops[hop] ? 'ring' : null)} />
      </AbsoluteFill>
      {t >= five ? [0, 1, 2, 3, 4].map(disc) : null}
      {t < five ? <div style={{...T, left: 0, width: 1920, textAlign: 'center', top: 880, fontSize: 84}}>99 of them get crossed off. One step at a time.</div> : null}
      {line(five, hard, 'Five steps.')}
      {line(hard, salary, 'None of the five is hard.')}
      {line(salary, three, 'No big salary needed.')}
      {line(three, you, 'Most people go out in the first three.')}
      {line(you, real, 'Which step do you go out on?', GRNINK, 76)}
      {line(real, end, 'Real UK survey numbers on the way.')}
      {line(end, last, 'At the end: what I\u2019m setting up for 2027')}
      {line(last, nothing, 'And stay for the last step\u2026')}
      {line(nothing, 1e9, 'Step 5 costs you nothing. Almost nobody does it.', GRNINK)}
      {t >= end && t < last ? (
        <div style={{...T, left: 1470, top: 836, width: 150, height: 136, borderRadius: 14, background: '#fff', border: `6px solid ${LINE}`, overflow: 'hidden', transform: `scale(${bounce((t - end) / 0.45)}) rotate(3deg)`}}>
          <div style={{background: LINE, color: '#fff', fontSize: 34, textAlign: 'center', lineHeight: '46px'}}>2027</div>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, padding: '10px 14px'}}>
            {Array.from({length: 12}, (_, i) => <span key={i} style={{width: 20, height: 20, borderRadius: 12, background: t >= end + 0.5 + i * 0.12 ? GRN : PALE, border: `2px solid ${LINE}`}} />)}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// the page a step opens on: its number, the same token the comment question ends on
const StepCard: React.FC<{t: number; a: number; n: number; note?: string; noteAt?: number}> = ({t, a, n, note, noteAt}) => (
  <AbsoluteFill>
    <div style={{...T, left: 420, top: 330, width: 420, height: 420, lineHeight: '404px', textAlign: 'center', borderRadius: 220, fontSize: 250, background: n === 5 ? GRN : HI, border: `10px solid ${LINE}`, transform: `scale(${0.55 + 0.45 * bounce((t - a + 0.3) / 0.45)}) rotate(${Math.sin(t * 3) * 2}deg)`}}>{n}</div>
    <div style={{...T, left: 930, top: 440, fontSize: 130}}>Step {n}</div>
    <div style={{...S, left: 936, top: 590, fontSize: 52}}>of 5</div>
    {note && noteAt !== undefined && t >= noteAt ? <div style={{...T, left: 1090, top: 586, fontSize: 52, color: GRNINK}}>{note}</div> : null}
    <Corner t={t} />
  </AbsoluteFill>
);

// -------------------------------------------------------------------------------------------------------- step one
const Step1: React.FC<{t: number}> = ({t}) => {
  const s1 = A('step one'), k = A('a thousand pounds in cash'), whole = A("that's the whole step"), t31 = A('takes out thirty-one'), fca = A('the regulator');
  const ten = A('one in ten has no savings'), fifth = A('another fifth have less'), d69 = A('down to sixty-nine');
  const why = A("i'm putting this one first"), make = A("isn't there to make you money"), boiler = A('when the boiler goes'), car = A('or the car');
  const sell = A("don't have to sell anything"), card = A('stick it on a card'), hold = A('hold on to that');
  const ifs = A('if this is the step you go out on'), year = A('this is your whole year'), e85 = A('eighty-five pounds a month'), dec = A('a thousand by december');
  const bank = A('different bank'), penny = A("don't invest a penny"), passed = A("you've passed thirty-one");
  if (t < k - 0.05) return <StepCard t={t} a={s1} n={1} />;
  if (t < t31 - 0.25) {
    return (
      <AbsoluteFill>
        <Head t={t} a={s1} k="Step 1 of 5" big="A thousand pounds you don&rsquo;t touch" b={k} />
        <Svg><At x={330} y={340} s={1.5}><Case notes={((t - k) / 1.3) * 10} /></At></Svg>
        <Tx t={t} a={k + 0.25} x={1250} y={470} size={190} c={GRNINK}>£1,000</Tx>
        <Tx t={t} a={A('that you don\'t touch')} x={1258} y={690} size={56} dim>in cash, behind glass</Tx>
        <Tx t={t} a={whole} x={1258} y={790} size={50}>That&rsquo;s the whole step.</Tx>
      </AbsoluteFill>
    );
  }
  if (t < why + 0.9) {
    const on69 = d69 + 0.3;
    return (
      <AbsoluteFill>
        <Head t={t} a={t31 - 0.25} k="Step 1 of 5 · who goes out" big="" corner={false} />
        {t >= on69 ? <Count t={t} n="about 69" a={on69} /> : <Count t={t} n="31" a={t31 + 0.4} label="go out at step 1" />}
        <Block t={t} mark={(id) => (RANK[id] >= 69 && t >= t31 && t < OUT_AT[id] ? 'dash' : null)} />
        <Chip t={t} a={ten} x={300} y={936} c={PALE} fg={LINE}>1 in 10: no savings at all</Chip>
        <Chip t={t} a={fifth} x={900} y={936} c={PALE} fg={LINE}>about another fifth: under £1,000</Chip>
        <Src t={t} a={fca}>FCA Financial Lives survey, 2024 · nearly 18,000 adults</Src>
      </AbsoluteFill>
    );
  }
  if (t < ifs - 0.25) {
    const fly = cl((t - sell) / 0.9);
    return (
      <AbsoluteFill>
        <Head t={t} a={why - 0.25} k="Step 1 of 5" big="Why it comes first" b={why + 0.9} />
        <Svg>
          <At x={230} y={400}><Case notes={10 - (t >= sell ? 3 * ease(fly) : 0)} /></At>
          {t >= sell && fly < 1 ? <Note x={lerp(490, 1280, io(fly))} y={lerp(560, 520, io(fly)) - Math.sin(fly * Math.PI) * 180} w={210} r={fly * 200} /> : null}
          {t >= boiler ? <At x={1210} y={330} s={1.35 * bounce((t - boiler) / 0.5)}><Boiler t={t} gauge={up(t, boiler + 0.2, 0.8)} broken={t >= sell + 0.9 ? 1 - up(t, sell + 0.9, 0.6) : up(t, boiler + 0.3, 0.4)} /></At> : null}
          {t >= card ? (
            <g transform={`translate(1700 640) rotate(-8) scale(${bounce((t - card) / 0.4)})`}>
              <rect x={-110} y={-70} width={220} height={140} rx={16} fill="#fff" {...K} />
              <rect x={-110} y={-40} width={220} height={30} fill={LINE} />
              <rect x={-84} y={16} width={70} height={26} rx={6} fill={COIN} stroke={LINE} strokeWidth={4} />
              <path d="M-130 -90 L130 90" stroke={RED} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - up(t, card + 0.25, 0.3)} />
            </g>
          ) : null}
        </Svg>
        <Tx t={t} a={make} until={boiler} x={860} y={520} size={64}>Not there to make you money.</Tx>
        <Tx t={t} a={boiler} x={1150} y={250} size={46} dim>the boiler goes</Tx>
        <Chip t={t} a={car} x={1540} y={420} c={PALE} fg={LINE} size={36}>or the car</Chip>
        <Chip t={t} a={sell + 0.9} x={840} y={880} c={GRN} fg={LINE}>Nothing sold</Chip>
        <Chip t={t} a={card + 0.5} x={1180} y={880} c={GRN} fg={LINE}>Nothing on a card</Chip>
        <Chip t={t} a={hold} x={230} y={930} c={LINE}>This comes back at step 4</Chip>
      </AbsoluteFill>
    );
  }
  const n = cl((t - e85) / (dec - e85 + 0.5)) * 10;
  return (
    <AbsoluteFill>
      <Head t={t} a={ifs - 0.25} k="Step 1 of 5" big="If this is your step" b={ifs} />
      <Svg><At x={300} y={400} s={1.15}><Case notes={n} sheet={t >= bank ? cl((t - bank) / 0.7) : 0} /></At></Svg>
      <Tx t={t} a={year} until={e85} x={1060} y={470} size={72}>This is your whole year.</Tx>
      <Tx t={t} a={e85} x={1060} y={420} size={120} c={GRNINK}>£85 a month</Tx>
      <Tx t={t} a={dec} x={1066} y={566} size={56}>£1,000 by December</Tx>
      <Tx t={t} a={bank} x={1066} y={670} size={48} dim>in a different bank, out of sight</Tx>
      <Tx t={t} a={penny} x={1066} y={750} size={48} dim>nothing invested until it&rsquo;s there</Tx>
      <Tx t={t} a={passed} x={1066} y={850} size={56} c={GRNINK}>31 people in 100 behind you</Tx>
    </AbsoluteFill>
  );
};

// -------------------------------------------------------------------------------------------------------- step two
const Step2: React.FC<{t: number}> = ({t}) => {
  const s2 = A('step two'), any = A('any of it'), same = A('same survey'), at35 = A("we're at thirty-five");
  const mad = A("here's the bit i find mad"), ten = A('more than ten grand'), six = A('six in ten of them'), tq = A('three quarters of it in cash');
  const think = A('think about that'), hardp = A("done the hard part"), sat = A('most of it is sat there');
  const why = A('and i get why'), safe = A('cash feels safe'), few = A('next few years belongs in savings'), teny = A("won't touch for ten years"), hist = A("that's history");
  const pick = A("doesn't have to mean picking shares"), fund = A("what i'm using is one fund"), f500 = A('five hundred of the biggest'), boring = A("it's boring"), broad = A("it's broad"), frac = A('a small fraction of one percent');
  const isa = A('stocks and shares eye-sah'), tax = A("not the taxman's"), twenty = A('twenty thousand pound'), april = A('fifth of april'), gone = A('is just gone'), fine = A("and that's fine"), open = A('have one open');
  if (t < A('some of your money is invested') - 0.05) return <StepCard t={t} a={s2} n={2} />;
  if (t < same - 0.2) {
    const drop = cl((t - any) / 0.5);
    return (
      <AbsoluteFill>
        <Head t={t} a={s2} k="Step 2 of 5" big="Some of it invested" b={A('some of your money is invested')} />
        <Svg>
          <At x={700} y={520}><Crate fill={t >= any + 0.5 ? 0.02 : 0} /></At>
          {t >= any && drop < 1 ? <circle cx={960} cy={lerp(300, 560, drop * drop)} r={13} fill={GRN} stroke={LINE} strokeWidth={3} /> : null}
        </Svg>
        <Tx t={t} a={any} x={1290} y={600} size={84}>Any of it.</Tx>
      </AbsoluteFill>
    );
  }
  if (t < mad + 0.9) {
    const in100 = A('thirty-five people in a hundred'), on35 = at35 + 0.2;
    return (
      <AbsoluteFill>
        <Head t={t} a={same - 0.2} k="Step 2 of 5 · who holds any investments" big={t < in100 ? 'Who holds any investments at all' : ''} b={same - 0.2} corner={false} />
        {t >= on35 ? <Count t={t} n="about 35" a={on35} /> : <Count t={t} n="35 in 100" a={in100} label="hold any investments" />}
        <Block t={t} />
        <Src t={t} a={same}>FCA Financial Lives survey, 2024</Src>
      </AbsoluteFill>
    );
  }
  if (t < why - 0.2) {
    const z = 1 + 0.1 * io((t - sat) / 4);
    return (
      <AbsoluteFill>
        <Head t={t} a={mad - 0.2} k="Step 2 of 5" big="The bit I find mad" b={mad + 0.9} />
        <Svg><g transform={`translate(1500 600) scale(${z}) translate(-1500 -600)`}><At x={1270} y={300}><Safe shelves={[0, 1, 2, 3].map((i) => (i < 3 ? cl((t - tq - i * 0.25) / 0.5) : 0.34 * up(t, tq + 0.9, 0.4)))} web={t >= sat ? (t - sat) / 2.2 : 0} t={t} /></At></g></Svg>
        <Tx t={t} a={ten} x={110} y={330} size={44} dim>people with £10,000 or more to invest</Tx>
        <Tx t={t} a={six} x={110} y={410} size={170}>6 in 10</Tx>
        <Tx t={t} a={tq} x={116} y={600} size={58}>keep at least &frac34; of it in cash</Tx>
        <Tx t={t} a={hardp} until={sat} x={116} y={720} size={48} dim>they&rsquo;ve done the hard part</Tx>
        <Tx t={t} a={sat} x={116} y={720} size={56}>And most of it is sat there.</Tx>
        <Src t={t} a={ten}>FCA Financial Lives survey, 2024</Src>
        {t >= think && t < hardp ? null : null}
      </AbsoluteFill>
    );
  }
  if (t < pick - 0.2) {
    const lift = cl((t - teny) / 1.4);
    return (
      <AbsoluteFill>
        <Head t={t} a={why - 0.2} k="Step 2 of 5" big="Cash feels safe" b={safe} />
        <Svg>
          <At x={380} y={330} s={0.92}><Safe shelves={[1, 1, 1, 0.34]} web={1} lift={lift} t={t} /></At>
          <At x={1250} y={660}><Crate fill={0.04 + 0.1 * lift} /></At>
          {[0, 1].map((i) => {
            const p = cl((t - teny - i * 0.35) / 1.0);
            return p <= 0 || p >= 1 ? null : <Note key={i} x={lerp(640, 1500, io(p))} y={lerp(760, 690, io(p)) - Math.sin(p * Math.PI) * 260} w={170} r={p * 160} />;
          })}
        </Svg>
        <Tx t={t} a={A('the number never goes down')} until={few} x={1010} y={330} size={54}>The number never goes down.</Tx>
        <Tx t={t} a={few} x={1010} y={300} size={46} dim>needed in the next few years</Tx>
        <Tx t={t} a={few + 0.3} x={1010} y={356} size={64}>Savings.</Tx>
        <Tx t={t} a={teny} x={1010} y={456} size={46} dim>not touched for ten years</Tx>
        <Tx t={t} a={teny + 0.5} x={1010} y={512} size={64} c={GRNINK}>Invested.</Tx>
        <Src t={t} a={hist}>History, not a promise.</Src>
      </AbsoluteFill>
    );
  }
  if (t < isa - 0.2) {
    const pour = cl((t - f500) / 2.0);
    return (
      <AbsoluteFill>
        <Head t={t} a={pick - 0.2} k="Step 2 of 5" big="Invested doesn&rsquo;t mean picking shares" b={pick} />
        <Svg>
          {Array.from({length: 40}, (_, i) => {
            const p = cl((t - f500 - i * 0.045) / 0.55);
            return p <= 0 || p >= 1 ? null : <circle key={i} cx={300 + ((i * 61) % 460)} cy={lerp(210, 520, p * p)} r={11} fill={GRN} stroke={LINE} strokeWidth={3} />;
          })}
          {t >= f500 + 2.3 ? (() => {
            const n = Math.floor((t - f500 - 2.3) / 0.9), q = ((t - f500 - 2.3) % 0.9) / 0.6;
            return q >= 1 ? null : <circle cx={300 + ((n * 137) % 460)} cy={lerp(210, 530, q * q)} r={11} fill={GRN} stroke={LINE} strokeWidth={3} />;
          })() : null}
          <At x={180} y={470} s={1.4}><Crate fill={0.1 + 0.9 * pour} /></At>
          {t >= frac ? (
            <g>
              <rect x={1060} y={800} width={520} height={34} rx={8} fill={PALE} stroke={LINE} strokeWidth={4} />
              <rect x={1060} y={800} width={9 * up(t, frac + 0.2, 0.4)} height={34} fill={RED} />
            </g>
          ) : null}
        </Svg>
        <Tx t={t} a={fund} x={1060} y={320} size={96}>One fund.</Tx>
        <Tx t={t} a={f500} x={1060} y={440} size={150} c={GRNINK}>500</Tx>
        <Tx t={t} a={f500 + 0.4} x={1066} y={596} size={44} dim>of the biggest American companies</Tx>
        <Chip t={t} a={boring} x={1060} y={676} c={PALE} fg={LINE}>boring</Chip>
        <Chip t={t} a={broad} x={1260} y={676} c={PALE} fg={LINE}>broad</Chip>
        <Tx t={t} a={frac} x={1060} y={850} size={40} c={RED}>the fee: a small fraction of 1% a year</Tx>
      </AbsoluteFill>
    );
  }
  const used = 0.18, fade = t >= gone ? up(t, gone, 0.8) : 0;
  return (
    <AbsoluteFill>
      <Head t={t} a={isa - 0.2} k="Step 2 of 5" big="Inside a stocks and shares ISA" b={isa} />
      <Svg>
        <At x={250} y={430} s={1.2}><Crate fill={1} band={cl((t - isa) / 0.7)} label="ISA" /></At>
        {t >= twenty ? (
          <g>
            <rect x={1040} y={560} width={700} height={70} rx={12} fill="#fff" {...K} />
            <rect x={1040} y={560} width={700 * used} height={70} rx={12} fill={GRN} {...K} />
            <rect x={1040 + 700 * used + 6} y={566} width={700 * (1 - used) - 12} height={58} rx={8} fill={HI} opacity={(t >= april ? 0.9 : 0) * (1 - fade)} />
          </g>
        ) : null}
      </Svg>
      <Tx t={t} a={tax} x={1040} y={300} size={54}>What it grows by is yours.</Tx>
      <Tx t={t} a={twenty} x={1040} y={400} size={120}>£20,000</Tx>
      <Tx t={t} a={twenty + 0.5} x={1600} y={466} size={42} dim>a tax year</Tx>
      <Tx t={t} a={april} until={gone} x={1040} y={660} size={46} dim>use it by 5 April&hellip;</Tx>
      <Tx t={t} a={gone} x={1040} y={660} size={46} dim>&hellip;or the unused part is gone</Tx>
      <Tx t={t} a={fine} x={1040} y={740} size={40} dim>Most of us are nowhere near. That&rsquo;s fine.</Tx>
      <Chip t={t} a={open} x={1040} y={850} c={GRN} fg={LINE}>One open, with something in it</Chip>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------------ step three
const Step3: React.FC<{t: number}> = ({t}) => {
  const s3 = A('step three'), every = A('you invest every month'), without = A('it happens without you'), big = A('this is the big cut'), jp = A("j.p. morgan's");
  const among = A('even among the people who do invest'), four = A('fewer than one in four'), d11 = A('eleven in a hundred'), was = A('thirty-five becomes eleven');
  const loads = A('loads of people nearly do this one'), save = A('they save every month'), lands = A('lands in a savings account'), round = A('get round to moving it'), hardly = A('which is hardly ever'), not = A("that's not this step");
  const so = A('this step is a standing order'), payday = A('the day after payday'), boring = A('the same boring fund'), nodec = A('no decision to make'), tenm = A('about ten minutes');
  const amt = A('pick the amount'), date = A('pick the date'), fund = A('pick the fund'), lastt = A("that's the last time you think about it");
  const day = A('make it the day after payday'), endm = A('not the end of the month'), left = A("investing what's left"), never = A('never anything left');
  const because = A('because the months you have to decide'), bad = A('a bad month at work'), hol = A('a holiday coming up'), news = A('all over the news'), vote = A('none of that gets a vote');
  const on300 = A('on three hundred pounds a month'), twelve = A("that's twelve payments"), k37 = A('three thousand seven hundred'), life = A("it's not life-changing"), ahead = A('ahead of eighty-nine'), undo = A('the one that undoes');
  const drip = (from: number, every2: number, x: number, y0: number, fall = 220) => {
    if (t < from) return null;
    const p = ((t - from) % every2) / 0.6;
    return p >= 1 ? null : <Coin x={x} y={y0 + p * p * fall} o={1 - p * 0.3} />;
  };
  if (t < every - 0.05) return <StepCard t={t} a={s3} n={3} />;
  if (t < big - 0.2) {
    return (
      <AbsoluteFill>
        <Head t={t} a={s3} k="Step 3 of 5" big="Every month, on its own" b={every} />
        <Svg><At x={450} y={330} s={1.25}><Timer t={t} d={[1, 1, 1]} l={[1, 1, 1]} lid={1} /></At>{drip(without, 1.1, 962, 830, 110)}</Svg>
        <Tx t={t} a={without} x={0} w={1920} align="center" y={950} size={64}>It happens without you.</Tx>
      </AbsoluteFill>
    );
  }
  if (t < loads + 1.0) {
    return (
      <AbsoluteFill>
        <Head t={t} a={big - 0.2} k="Step 3 of 5 · the big cut" big={t < d11 ? 'The big cut: who invests every month' : ''} b={big} corner={false} />
        <Count t={t} n="about 11" a={d11} />
        <Tx t={t} a={was} x={1090} y={112} size={120}><span style={{color: SLATE, textDecoration: 'line-through', textDecorationThickness: 8}}>35</span> &rarr; <span style={{color: GRNINK}}>11</span></Tx>
        <Block t={t} smoke={false} />
        <Chip t={t} a={A('only eleven percent')} until={four} x={300} y={936} c={PALE} fg={LINE}>Only 11% say they invest regularly</Chip>
        <Chip t={t} a={four} x={300} y={936} c={PALE} fg={LINE}>Even among investors: fewer than 1 in 4 have it automatic</Chip>
        <Src t={t} a={jp} until={among}>J.P. Morgan Personal Investing survey of UK adults</Src>
      </AbsoluteFill>
    );
  }
  if (t < so - 0.2) {
    return (
      <AbsoluteFill>
        <Head t={t} a={loads - 0.2} k="Step 3 of 5" big="Nearly doing it" b={loads + 1.0} />
        <Svg><g transform="translate(-170 -150) scale(1.18)">
          <rect x={300} y={640} width={620} height={90} rx={14} fill={PALE} {...K} />
          {Array.from({length: 6}, (_, i) => <Coin key={i} x={360 + i * 100} y={lerp(420, 612, bounce((t - save - i * 0.12) / 0.5))} r={34} o={t >= save + i * 0.12 ? 1 : 0} />)}
          <path d="M1080 700 h340" stroke={LINE} strokeWidth={10} strokeLinecap="round" />
          <path d="M1250 700 L1180 470" stroke={LINE} strokeWidth={16} strokeLinecap="round" />
          <circle cx={1180} cy={470} r={34} fill="#3B4A6B" {...K} />
          <rect x={1190} y={690} width={120} height={40} rx={10} fill="#cfd6e2" {...K} />
          {t >= hardly ? (
            <g fill="none" stroke={SLATE} strokeWidth={3.5} strokeLinecap="round">
              {['M1180 470 L1330 700', 'M1196 520 Q1240 540 1268 600', 'M1214 580 Q1262 600 1296 648', 'M1180 470 L1130 700', 'M1168 540 Q1150 600 1150 640'].map((d, i) => (
                <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cl((t - hardly) * 2.5 - i * 0.4)} />
              ))}
            </g>
          ) : null}
        </g></Svg>
        <Tx t={t} a={save} x={190} y={290} size={56}>Saved every month.</Tx>
        <Tx t={t} a={lands} x={190} y={750} size={44} dim>it lands in a savings account</Tx>
        <Tx t={t} a={round} x={1310} y={330} size={56}>Invested when they</Tx>
        <Tx t={t} a={round} x={1310} y={394} size={56}>get round to it.</Tx>
        <Tx t={t} a={hardly} x={1110} y={750} size={44} dim>which is hardly ever</Tx>
        <Tx t={t} a={not} x={0} w={1920} align="center" y={900} size={64}>That&rsquo;s not this step.</Tx>
      </AbsoluteFill>
    );
  }
  if (t < because - 0.2) {
    const d = [cl((t - amt) / 0.5), cl((t - date) / 0.5), cl((t - fund) / 0.5)];
    return (
      <AbsoluteFill>
        <Head t={t} a={so - 0.2} k="Step 3 of 5" big="A standing order" b={so} />
        <Svg>
          <At x={250} y={370} s={1.12}><Timer t={t} d={d} l={d} lid={t >= lastt ? (t - lastt) / 0.6 : 0} plate={(t - so) / 0.45} /></At>
          {/* the fund it pays into, and the route the money takes on its own */}
          {t >= boring ? <At x={1500} y={720} s={0.6 * bounce((t - boring) / 0.45)}><Crate fill={cl(0.08 + (t - boring) / 30)} /></At> : null}
          {t >= boring && t < day ? (
            <g>
              <path d="M710 822 V884 H1656 V790" fill="none" stroke={SLATE} strokeWidth={5} strokeDasharray="14 12" strokeDashoffset={-t * 40} opacity={up(t, boring + 0.3, 0.5)} />
              {[0, 1, 2].map((k) => {
                const u = (t - boring - 1.1) / 1.8 - k / 3;
                if (u < 0) return null;
                const L = (u % 1) * 1128, x = L < 62 ? 710 : L < 1008 ? 710 + (L - 62) : 1656, y = L < 62 ? 822 + L : L < 1008 ? 884 : 884 - (L - 1008);
                return <Coin key={k} x={x} y={y} r={22} />;
              })}
            </g>
          ) : null}
          {t >= day ? (
            <g>
              <path d="M360 920 H1240" stroke={LINE} strokeWidth={8} strokeLinecap="round" />
              <path d="M360 895 V945 M1240 895 V945" stroke={LINE} strokeWidth={8} strokeLinecap="round" />
              <Coin x={lerp(360, 440, bounce((t - day) / 0.5))} y={868} r={30} c={GRN} />
              {t >= endm ? Array.from({length: 8}, (_, i) => {
                const goneAt = left + i * ((never - left) / 8), o = 1 - up(t, goneAt, 0.25);
                return o <= 0 ? null : <Coin key={i} x={540 + i * 78} y={874} r={20} o={o * up(t, endm + i * 0.04, 0.2)} />;
              }) : null}
              {t >= endm ? <circle cx={1190} cy={868} r={30} fill="none" stroke={SLATE} strokeWidth={5} strokeDasharray="10 8" /> : null}
            </g>
          ) : null}
        </Svg>
        <Tx t={t} a={payday} until={tenm} x={1260} y={440} size={52} dim>the day after payday</Tx>
        <Tx t={t} a={nodec} until={tenm} x={1260} y={520} size={52} dim>no decision to make</Tx>
        <Tx t={t} a={boring} until={day} x={1500} y={960} size={36} w={312} align="center" dim>the same fund</Tx>
        <Tx t={t} a={tenm} x={1260} y={440} size={72}>Ten minutes.</Tx>
        <Tx t={t} a={lastt} x={1260} y={540} size={72} c={GRNINK}>Set once.</Tx>
        <Tx t={t} a={day} x={300} y={960} size={38} dim>payday</Tx>
        <Tx t={t} a={day} x={450} y={960} size={38} c={GRNINK}>the day after: it goes</Tx>
        <Tx t={t} a={endm} x={1060} y={960} size={38} dim>end of the month</Tx>
        <Tx t={t} a={never} x={1250} y={846} size={38} dim>nothing left</Tx>
        {t >= left && t < never ? null : null}
      </AbsoluteFill>
    );
  }
  if (t < on300 - 0.2) {
    // each excuse flies at the glass, bounces off and waits; all three are struck out together
    const tag = (a: number, y: number, s: string) => {
      if (t < a) return null;
      const p = cl((t - a) / 0.7), x = p < 0.4 ? lerp(1940, 1150, ease(p / 0.4)) : lerp(1150, 1230, ease((p - 0.4) / 0.6)), k = up(t, vote, 0.3);
      return <div style={{...T, left: x, top: y, fontSize: 46, background: PALE, border: `4px solid ${LINE}`, padding: '14px 28px', borderRadius: 44, opacity: 1 - 0.4 * k, transform: `rotate(${p > 0.4 ? -2 + 4 * ((y / 120) % 2) : 0}deg)`, textDecoration: k > 0 ? 'line-through' : 'none', textDecorationThickness: 5}}>{s}</div>;
    };
    return (
      <AbsoluteFill>
        <Head t={t} a={because - 0.2} k="Step 3 of 5" big="The months you&rsquo;d have to decide" b={because} />
        <Svg><At x={300} y={360}><Timer t={t} d={[1, 1, 1]} l={[1, 1, 1]} lid={1} plate={1} /></At>{drip(because, 1.2, 710, 770, 120)}</Svg>
        {tag(bad, 400, 'a bad month at work')}
        {tag(hol, 520, 'a holiday coming up')}
        {tag(news, 640, 'the market on the news')}
        <Tx t={t} a={vote} x={0} w={1920} align="center" y={940} size={64}>None of that gets a vote.</Tx>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Head t={t} a={on300 - 0.2} k="Step 3 of 5" big="£300 a month" b={on300} />
      <Svg>
        <At x={170} y={330} s={0.72}><Timer t={t} d={[1, 1, 1]} l={[1, 1, 1]} lid={1} /></At>
        {Array.from({length: 12}, (_, i) => {
          const a = twelve + i * ((k37 - twelve - 0.3) / 12), p = cl((t - a) / 0.4);
          return (
            <g key={i}>
              <rect x={170 + i * 132} y={820} width={110} height={110} rx={14} fill={PALE} stroke={LINE} strokeWidth={4} />
              {p > 0 ? <Coin x={225 + i * 132} y={lerp(650, 875, p * p)} r={34} o={1} /> : null}
            </g>
          );
        })}
      </Svg>
      <Tx t={t} a={twelve} x={880} y={330} size={84}>12 payments</Tx>
      <Tx t={t} a={k37} x={880} y={440} size={150} c={GRNINK}>about £3,700</Tx>
      <Tx t={t} a={life} x={886} y={610} size={46} dim>by next Christmas. Not life-changing.</Tx>
      <Tx t={t} a={ahead} x={886} y={690} size={56} c={GRNINK}>ahead of 89 people in 100</Tx>
      <Src t={t} a={undo}>Next: the step that undoes most of the eleven.</Src>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------------------------------------- three steps in
const Where: React.FC<{t: number}> = ({t}) => {
  const a = A("so that's three steps"), k = A('a thousand pounds, something invested'), inv = A('something invested'), so = A('and a standing order'), top = A('top eleven');
  const cost = A("don't cost any more money"), ten = A('ten of the eleven');
  const pop = (at2: number) => bounce((t - at2) / 0.45);
  return (
    <AbsoluteFill>
      <div style={{...S, left: 110, top: 58, fontSize: 34, textTransform: 'uppercase', letterSpacing: '0.08em'}}>Three steps in</div>
      <Count t={t} n="about 11" a={a - 0.3} />
      <Block t={t} smoke={false} mark={(id) => (t >= ten + (RANK[id] - 1) * 0.06 && RANK[id] >= 1 && RANK[id] <= 10 ? 'dash' : null)} />
      <Svg>
        {t >= k ? <At x={1010} y={96} s={0.3 * pop(k)}><Case notes={10} /></At> : null}
        {t >= inv ? <At x={1270} y={112} s={0.3 * pop(inv)}><Crate fill={1} band={1} label="ISA" /></At> : null}
        {t >= so ? <At x={1520} y={110} s={0.26 * pop(so)}><Timer t={t} d={[1, 1, 1]} lid={1} /></At> : null}
      </Svg>
      <Chip t={t} a={top} until={cost} x={300} y={936} c={GRN} fg={LINE}>Just those three: the top 11 in 100</Chip>
      <Chip t={t} a={cost} x={300} y={936} c={PALE} fg={LINE}>The last two cost no more money</Chip>
      <Chip t={t} a={ten} x={960} y={936} c={LINE}>and they take out ten of the eleven</Chip>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------------- step four
const Paper: React.FC<{x: number; y: number; r: number; s?: number}> = ({x, y, r, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-70} y={-48} width={140} height={96} rx={4} fill="#fff" {...K} strokeWidth={4} />
    <rect x={-56} y={-36} width={112} height={18} fill={LINE} />
    <path d="M-56 -6 H56 M-56 10 H56 M-56 26 H20" stroke="#b9c2d2" strokeWidth={5} />
  </g>
);
const Step4: React.FC<{t: number}> = ({t}) => {
  const s4 = A('step four', 2), still = A("you're still doing it"), decm = A('in december'), honest = A('i have to be honest'), stops = A('the proper counting stops here'), nobody = A('nobody surveys');
  const est = A('my estimate'), yg = A('you gov asks'), made = A('of the people who made one'), third = A('about a third kept'), athird = A('a third', 2), inv = A('if investors are anything like'), four = A('eleven becomes about four') + 1.0, last2 = A('these last two cuts'), basing = A("i'll show you what i'm basing");
  const lazy = A("it's not usually laziness"), two = A("it's one of two things"), breaks = A('something breaks'), need = A('you need the money'), s1 = A('which is what the thousand pounds');
  const drops = A('or the market drops'), red = A("everything's red"), will = A('and it will drop'), d20 = A('down twenty percent'), k2 = A('two thousand pounds gone'), head = A('every headline'), moment = A("that's the moment"), takes = A('takes people out');
  const sell = A('what selling there'), num = A('turns a number'), real = A('a real loss'), second = A('a second decision'), getin = A('most people get back in'), back = A("after it's already gone up again"), price = A('that has a price');
  const ms = A('morningstar measured'), p12 = A('one point two percent'), same = A('same funds'), inout = A('moving in and out'), sound = A("one point two doesn't sound"), k21 = A('twenty-one thousand'), fid = A('for fiddling');
  const rule = A("so the rule i'm setting"), look = A('four times a year'), nosell = A("i don't sell because of a headline"), avgi = A('average investor');
  if (t < still - 0.05) return <StepCard t={t} a={s4} n={4} />;
  if (t < honest - 0.2) {
    return (
      <AbsoluteFill>
        <Head t={t} a={s4} k="Step 4 of 5" big="Still going in December" b={still} />
        <Svg>
          {'JFMAMJJASOND'.split('').map((m, i) => {
            const p = cl((t - still - i * 0.13) / 0.35), x = 170 + i * 132;
            return (
              <g key={i}>
                <rect x={x} y={470} width={110} height={150} rx={14} fill={PALE} stroke={LINE} strokeWidth={4} />
                <text x={x + 55} y={452} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={40} fill={i === 11 ? LINE : SLATE}>{m}</text>
                {p > 0 ? <Coin x={x + 55} y={lerp(300, 566, p * p)} r={36} /> : null}
                {i === 11 && t >= decm ? <rect x={x - 14} y={390} width={138} height={250} rx={22} fill="none" stroke={GRN} strokeWidth={9} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - up(t, decm, 0.4)} /> : null}
              </g>
            );
          })}
        </Svg>
        <Tx t={t} a={decm} x={0} w={1920} align="center" y={760} size={56} dim>the same payment, every month, to the end of the year</Tx>
      </AbsoluteFill>
    );
  }
  if (t < yg - 0.15) {
    // the tally so far: three cuts counted by a survey, two that nobody has counted
    const rows = [['£1,000 untouched', 'FCA survey'], ['Some invested', 'FCA survey'], ['Every month, on its own', 'J.P. Morgan survey'], ['Still going in December', ''], ['Up with your pay', '']];
    return (
      <AbsoluteFill>
        <Head t={t} a={honest - 0.2} k="Step 4 of 5 · the count so far" big="Where the surveys stop" b={stops} />
        <div style={{position: 'absolute', left: 110, top: 250, width: 1060, height: 730, background: '#fff', border: `6px solid ${LINE}`, borderRadius: 22}} />
        <div style={{position: 'absolute', left: 520, top: 226, width: 240, height: 52, background: '#cfd6e2', border: `6px solid ${LINE}`, borderRadius: 14}} />
        {rows.map(([name, src], i) => {
          const counted = i < 3, at2 = counted ? stops + i * 0.3 : nobody + (i - 3) * 0.35, hot = !counted && t >= last2;
          return (
            <div key={name} style={{position: 'absolute', left: 150, top: 304 + i * 132, width: 980, height: 108, display: 'flex', alignItems: 'center', gap: 26, borderRadius: 18, background: hot ? '#FFF6C7' : 'transparent', opacity: 0.3 + 0.7 * up(t, at2, 0.25)}}>
              <div style={{...T, position: 'static', width: 84, height: 84, lineHeight: '78px', textAlign: 'center', borderRadius: 50, fontSize: 50, background: i === 4 ? GRN : HI, border: `5px solid ${LINE}`, flex: 'none', marginLeft: 12}}>{i + 1}</div>
              <div style={{...T, position: 'static', fontSize: 42, flex: 1}}>{name}</div>
              {counted ? (t >= at2 ? <div style={{...T, position: 'static', fontSize: 30, color: GRNINK, marginRight: 28, transformOrigin: 'right center', transform: `scale(${bounce((t - at2) / 0.4)})`}}>&#10003; {src}</div> : null) : t >= est ? (
                <div style={{...S, position: 'static', fontSize: 34, border: `4px dashed ${SLATE}`, borderRadius: 14, padding: '6px 18px', marginRight: 20, transform: `scale(${bounce((t - est - (i - 3) * 0.15) / 0.4)}) rotate(-3deg)`}}>my estimate</div>
              ) : t >= at2 ? <div style={{...S, position: 'static', fontSize: 34, marginRight: 20}}>no survey</div> : null}
            </div>
          );
        })}
        <Tx t={t} a={stops} until={nobody} x={1230} y={420} size={64}>The proper</Tx>
        <Tx t={t} a={stops} until={nobody} x={1230} y={492} size={64}>counting stops.</Tx>
        <Tx t={t} a={nobody} until={last2} x={1230} y={420} size={50}>Nobody surveys who</Tx>
        <Tx t={t} a={nobody} until={last2} x={1230} y={480} size={50}>kept it going.</Tx>
        <Tx t={t} a={last2} x={1230} y={420} size={64}>The last two cuts</Tx>
        <Tx t={t} a={est} x={1230} y={492} size={64} c={GRNINK}>are my estimate.</Tx>
        <Tx t={t} a={basing} x={1230} y={600} size={44} dim>Here&rsquo;s what it&rsquo;s built on.</Tx>
      </AbsoluteFill>
    );
  }
  if (t < inv - 0.2) {
    // three lists of New Year's resolutions: one is kept, two are dropped
    return (
      <AbsoluteFill>
        <Head t={t} a={yg - 1} k="Step 4 of 5 · what the estimate is built on" big="New Year&rsquo;s resolutions" b={yg} />
        <Svg>
          {[0, 1, 2].map((i) => {
            const pop = bounce((t - yg - i * 0.18) / 0.45), kept = i === 0, d = t >= third ? ease((t - third - i * 0.25) / 0.6) : 0;
            return (
              <g key={i} transform={`translate(${330 + i * 440} ${300 + (kept ? -14 * d : 46 * d)}) rotate(${kept ? 0 : (i === 1 ? -5 : 6) * d}) scale(${pop})`} opacity={kept ? 1 : 1 - 0.45 * d}>
                <rect x={0} y={0} width={360} height={470} rx={16} fill={kept ? '#fff' : d > 0.5 ? '#e8ecf3' : '#fff'} {...K} />
                <rect x={0} y={0} width={360} height={74} rx={16} fill={LINE} />
                <text x={180} y={52} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={40} fill="#fff" opacity={t >= made ? 1 : 0}>2026</text>
                {[0, 1, 2].map((j) => (
                  <g key={j} transform={`translate(40 ${130 + j * 108})`}>
                    <rect x={0} y={0} width={56} height={56} rx={10} fill="#fff" stroke={LINE} strokeWidth={5} />
                    <rect x={84} y={16} width={[210, 170, 190][j]} height={22} rx={11} fill="#c9d1de" />
                    {kept && d > 0 ? <path d="M10 30 L24 44 L48 12" fill="none" stroke={GRNINK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cl(d * 3 - j)} /> : null}
                    {!kept && d > 0 ? <path d="M70 28 H300" stroke={LINE} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cl(d * 3 - j)} /> : null}
                  </g>
                ))}
                {kept && t >= athird ? <rect x={-16} y={-16} width={392} height={502} rx={26} fill="none" stroke={GRN} strokeWidth={10} opacity={0.6 + 0.4 * Math.sin((t - athird) * 6)} /> : null}
              </g>
            );
          })}
        </Svg>
        <Tx t={t} a={third} x={0} w={1920} align="center" y={860} size={76}>About a third kept all of them.</Tx>
        <Src t={t} a={yg}>YouGov, UK · resolutions made for 2026</Src>
      </AbsoluteFill>
    );
  }
  if (t < two - 0.15) {
    return (
      <AbsoluteFill>
        <div style={{...S, left: 110, top: 58, fontSize: 34, textTransform: 'uppercase', letterSpacing: '0.08em'}}>Step 4 of 5 · who is still going in December</div>
        <Count t={t} n={t >= four ? 'about 4' : 'about 11'} a={t >= four ? four : 0} est={t >= four} />
        <Tx t={t} a={four} x={1290} y={112} size={120}><span style={{color: SLATE, textDecoration: 'line-through', textDecorationThickness: 8}}>11</span> &rarr; <span style={{color: GRNINK}}>4</span></Tx>
        <Block t={t} smoke={false} />
        <Chip t={t} a={inv} until={lazy} x={300} y={936} c={PALE} fg={LINE}>If investors are like everybody else: a third</Chip>
        <Chip t={t} a={lazy} x={300} y={936} c={LINE}>And it&rsquo;s not usually laziness</Chip>
      </AbsoluteFill>
    );
  }
  if (t < drops - 0.15) {
    const fly = (i: number) => cl((t - need - i * 0.3) / 0.9);
    return (
      <AbsoluteFill>
        <Head t={t} a={lazy - 0.2} k="Step 4 of 5" big="Why people stop" b={two - 0.15} />
        <Svg>
          <At x={330} y={420}><Case notes={10 - [0, 1, 2].reduce((n, i) => n + (fly(i) > 0 ? 1 : 0), 0)} sheet={1 - up(t, two, 0.5)} crack={t >= breaks ? (t - breaks) / 0.35 : 0} /></At>
          {[0, 1, 2].map((i) => {
            const p = fly(i);
            return p <= 0 || p >= 1 ? null : <Note key={i} x={lerp(590, 1330, io(p))} y={lerp(560, 600, io(p)) - Math.sin(p * Math.PI) * 200} w={210} r={p * 200} />;
          })}
          {t >= breaks ? <At x={1240} y={400} s={1.25 * bounce((t - breaks) / 0.5)}><Boiler t={t} gauge={1} broken={1 - up(t, need + 1.5, 0.6)} /></At> : null}
        </Svg>
        <Tx t={t} a={two} x={1010} y={300} size={46} dim>one of two things</Tx>
        <Tx t={t} a={breaks} x={330} y={290} size={56}>1 &middot; Something breaks</Tx>
        <Chip t={t} a={s1} x={330} y={900} c={GRN} fg={LINE}>That&rsquo;s what the £1,000 from step 1 was for</Chip>
      </AbsoluteFill>
    );
  }
  // the harbour: the tide is the market, a tied boat is money left alone, the other boat is hauled out at low water
  const HI_Y = 560, LO_Y = 660;
  const fall = 0.25 * up(t, drops, 0.8) + 0.75 * io((t - will) / 1.4), rise = io((t - getin) / 2.2);
  const lvl = lerp(HI_Y, LO_Y, fall * (1 - rise));
  const hauled = t >= sell ? io((t - sell) / 1.0) * (1 - io((t - back - 0.5) / 0.8)) : 0;
  const fiddle = t >= inout && t < sound ? Math.max(0, Math.sin((t - inout) * 2.6)) * 0.45 : 0;
  const lift = Math.max(hauled, fiddle);
  const bob = (ph: number) => Math.sin(t * 1.7 + ph) * 9;
  const aY = lvl - 26 + bob(0), bY = lerp(lvl - 26 + bob(2), 380, lift);
  const wave = Array.from({length: 37}, (_, i) => `${i ? 'L' : 'M'}${520 + i * 40} ${lvl + Math.sin(i * 0.9 + t * 2.6) * 10}`).join(' ');
  const papers = (from: number, n: number, lane = 462) => Array.from({length: n}, (_, i) => {
    const p = (t - from - i * 0.35) / 2.2, x = lerp(2040, 420, p);
    return p <= 0 || p >= 1 ? null : <g key={i} opacity={cl((x - 540) / 160)}><Paper x={x} y={lane + ((i * 47) % 14) + Math.sin(p * 9 + i) * 5} r={Math.sin(p * 7 + i) * 14} s={0.66} /></g>;
  });
  const tied = t >= rule;
  return (
    <AbsoluteFill>
      <Head t={t} a={drops - 0.15} k="Step 4 of 5" big={t < price - 0.1 ? '2 · The market drops' : t < rule - 0.1 ? 'What stopping costs' : 'My rule for next year'} b={t < price - 0.1 ? drops : t < rule - 0.1 ? price : rule} />
      <Svg>
        {lift > 0.05 ? null : [0, 1].map((i) => {
          const tri = Math.abs((((t * (0.11 + i * 0.04) + i * 0.6) % 2) + 2) % 2 - 1), flap = Math.sin(t * 7 + i * 2);
          return <path key={i} d={`M-22 0 q11 ${-14 * flap - 4} 22 0 q11 ${-14 * flap - 4} 22 0`} transform={`translate(${560 + tri * 420} ${400 + i * 44 + Math.sin(t * 1.1 + i) * 10})`} fill="none" stroke={LINE} strokeWidth={4} strokeLinecap="round" />;
        })}
        {/* the mooring post and the boat that stays tied */}
        <rect x={1622} y={430} width={36} height={660} fill="#8a6a4a" {...K} strokeWidth={5} />
        <rect x={1614} y={418} width={52} height={18} rx={5} fill="#6f553b" {...K} strokeWidth={5} />
        <path d={`M1622 486 Q1540 ${aY + 60} 1468 ${aY + 4}`} fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" />
        <At x={1350} y={aY}><Boat /></At>
        {/* the davit on the quay and the boat it hauls out */}
        <path d="M330 470 V250 H990" fill="none" stroke={LINE} strokeWidth={14} strokeLinejoin="round" />
        <path d="M330 330 L410 250" stroke={LINE} strokeWidth={10} />
        {lift > 0.01 || tied ? null : <path d="M900 250 V300 q0 16 -14 16" fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" />}
        {lift > 0.01 ? <path d={`M820 250 L820 ${bY} M980 250 L980 ${bY}`} stroke={LINE} strokeWidth={5} /> : null}
        {tied ? <path d={`M452 448 Q620 ${bY + 70} 782 ${bY + 4}`} fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - up(t, rule, 0.5)} /> : null}
        <At x={900} y={bY}><Boat c={hauled > 0.05 ? '#fde3e6' : '#fff'} line={hauled > 0.05 ? RED : LINE} /></At>
        <path d={`${wave} L1920 1080 L520 1080 Z`} fill={WATER} opacity={0.82} />
        <path d={wave} fill="none" stroke={LINE} strokeWidth={5} />
        {/* the quay */}
        <path d="M-10 470 H520 V1090 H-10 Z" fill={STONE} {...K} />
        <path d="M0 590 H520 M0 710 H520 M0 830 H520 M0 950 H520 M130 470 V590 M390 470 V590 M260 590 V710 M130 710 V830 M390 710 V830 M260 830 V950" stroke="#b6bfce" strokeWidth={4} />
        <rect x={432} y={420} width={40} height={50} rx={8} fill={LINE} />
        <rect x={424} y={412} width={56} height={16} rx={8} fill={LINE} />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={488} x2={520} y1={HI_Y + i * 50} y2={HI_Y + i * 50} stroke={LINE} strokeWidth={5} />)}
        {t >= d20 && t < sell ? <path d={`M470 ${HI_Y} h-22 V${LO_Y} h22`} fill="none" stroke={RED} strokeWidth={7} strokeLinejoin="round" /> : null}
        {t >= real && t < ms ? <path d={`M520 ${LO_Y} h-110`} stroke={RED} strokeWidth={8} strokeLinecap="round" /> : null}
        {t >= back + 1.3 && t < ms ? <path d={`M520 ${HI_Y} h-110`} stroke={LINE} strokeWidth={8} strokeLinecap="round" /> : null}
        {t >= back + 1.6 && t < ms ? <path d={`M396 ${HI_Y + 8} V${LO_Y - 8}`} stroke={RED} strokeWidth={7} strokeDasharray="10 9" /> : null}
        {t >= head && t < moment + 1 ? papers(head, 6) : null}
        {t >= nosell ? papers(nosell, 3, 690) : null}
        {t >= avgi && t < inout ? (
          <g fontFamily="Inter" fontWeight={800} fontSize={34} textAnchor="middle">
            <text x={1350} y={aY - 26} fill={LINE} opacity={up(t, avgi, 0.3)}>the fund</text>
            <text x={900} y={bY - 26} fill={RED} opacity={up(t, avgi + 0.3, 0.3)}>the investor</text>
          </g>
        ) : null}
      </Svg>
      <Tx t={t} a={red} until={will} x={1100} y={260} size={46} dim>everything&rsquo;s red, and you stop</Tx>
      <Tx t={t} a={will} until={d20} x={1100} y={250} size={72}>And it will drop.</Tx>
      <Tx t={t} a={d20} until={sell} x={60} y={520} size={56} c={RED}>down 20%</Tx>
      <Tx t={t} a={k2} until={sell} x={1100} y={220} size={130} c={RED}>&minus;£2,000</Tx>
      <Tx t={t} a={k2 + 0.4} until={sell} x={1106} y={366} size={44} dim>on £10,000, off the screen</Tx>
      <Tx t={t} a={moment} until={sell} x={50} y={870} size={46}>That&rsquo;s the moment.</Tx>
      <Tx t={t} a={takes} until={sell} x={50} y={936} size={32} dim>the one that takes people out</Tx>
      <Tx t={t} a={num} until={ms} x={1100} y={206} size={50} dim>a number on a screen&hellip;</Tx>
      <Tx t={t} a={real} until={ms} x={1100} y={262} size={72} c={RED}>&hellip;a real loss</Tx>
      <Tx t={t} a={real} until={ms} x={60} y={LO_Y - 26} size={44} c={RED}>sold here</Tx>
      <Tx t={t} a={second} until={ms} x={1100} y={352} size={42} dim>then: when to get back in?</Tx>
      <Tx t={t} a={back + 1.3} until={ms} x={60} y={HI_Y - 60} size={44}>back in here</Tx>
      <Tx t={t} a={back + 1.6} until={ms} x={50} y={880} size={34} c={RED}>the rise in between: missed</Tx>
      <Tx t={t} a={ms} until={p12} x={1040} y={220} size={62}>Morningstar measured it.</Tx>
      <Tx t={t} a={ms + 2.0} until={p12} x={1046} y={310} size={44} dim>US funds, over ten years</Tx>
      <Tx t={t} a={p12} until={k21} x={1040} y={200} size={130} c={RED}>about 1.2%</Tx>
      <Tx t={t} a={p12 + 0.5} until={sound + 2.1} x={1046} y={346} size={38} dim>a year less than the funds they were in</Tx>
      <Chip t={t} a={same} until={k21} x={1040} y={410} c={PALE} fg={LINE} size={36}>Same funds</Chip>
      <Tx t={t} a={inout} until={k21} x={50} y={858} size={40} dim>in and out,</Tx>
      <Tx t={t} a={inout + 0.9} until={k21} x={50} y={906} size={40} dim>at the wrong times</Tx>
      <Tx t={t} a={sound + 2.1} until={k21} x={1046} y={346} size={38} dim>on £300 a month, over 20 years&hellip;</Tx>
      <Tx t={t} a={k21} until={rule - 0.1} x={1040} y={214} size={100} c={RED}>about £21,000</Tx>
      <Tx t={t} a={k21 + 0.5} until={rule - 0.1} x={1046} y={356} size={42} dim>on £300 a month over 20 years</Tx>
      <Tx t={t} a={fid} until={rule - 0.1} x={1046} y={420} size={56}>For fiddling.</Tx>
      <Src t={t} a={ms} until={rule - 0.1} x={560}>Morningstar, Mind the Gap · US funds, ten years to the end of 2025</Src>
      {t >= look ? [0, 1, 2, 3].map((i) => (
        <div key={i} style={{...T, left: 1100 + i * 120, top: 240, width: 92, height: 92, borderRadius: 60, border: `7px solid ${GRNINK}`, color: GRNINK, fontSize: 56, textAlign: 'center', lineHeight: '86px', transform: `scale(${bounce((t - look - i * 0.14) / 0.4)})`}}>&#10003;</div>
      )) : null}
      <Tx t={t} a={look} x={1100} y={366} size={60}>4 looks a year</Tx>
      <Tx t={t} a={nosell} x={1100} y={436} size={42} dim>no selling because</Tx>
      <Tx t={t} a={nosell} x={1100} y={482} size={42} dim>of a headline</Tx>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------------- step five
const Step5: React.FC<{t: number}> = ({t}) => {
  const s5 = A('step five'), when = A('when your pay goes up'), same = A('goes up the same month'), guess = A('this is my guess'), nosurvey = A("there's no survey"), normal = A('think about what normally happens');
  const rise = A('you get a rise'), quiet = A('quietly got that much more expensive'), where = A('where it went'), before = A('so before that happens'), bit = A('you move a bit of it'), notall = A('not all of it'), t25 = A('twenty-five pounds a month more'), jan = A('every january');
  const does = A("here's what that does"), n1 = A('three hundred a month, never changed'), yrs = A('for twenty years'), pc = A('at seven percent'), k156 = A('a hundred and fifty-six thousand'), n2 = A('three hundred a month that goes up'), k250 = A('two hundred and fifty thousand');
  const more = A('nearly a hundred grand more'), poorer = A('never once felt poorer'), one = A("and that's the one person left");
  if (t < when - 0.05) return <StepCard t={t} a={s5} n={5} note="the last one" noteAt={A('the last one')} />;
  if (t < does - 0.2) {
    const crumble = cl((t - quiet) / 2.6), slice = cl((t - t25) / 0.8);
    return (
      <AbsoluteFill>
        <Head t={t} a={s5} k="Step 5 of 5 · the last one" big="Pay goes up, the standing order goes up" b={when} />
        <Svg>
          {(() => {
            // the "amount" dial on its own: one notch up when the pay goes up, and again each January
            const bump = io((t - same) / 0.5) + (t >= t25 ? io((t - t25 - 0.6) / 0.5) : 0), cx = 500, cy = 610, r = 250;
            const q = ((t - s5) % 1.4) / 0.6;
            return (
              <g>
                <rect x={cx - 320} y={cy - 320} width={640} height={640} rx={40} fill="#f4f6fa" {...K} />
                <circle cx={cx} cy={cy - 20} r={r} fill="#fff" {...K} />
                {Array.from({length: 12}, (_, j) => {
                  const a = (j * 30 * Math.PI) / 180, on = j === 8 || j === 9 || j === 10, hot = (j === 9 && bump >= 1) || (j === 10 && bump >= 2);
                  return <line key={j} x1={cx + Math.sin(a) * (r - 46)} y1={cy - 20 - Math.cos(a) * (r - 46)} x2={cx + Math.sin(a) * (r - 14)} y2={cy - 20 - Math.cos(a) * (r - 14)} stroke={hot ? GRN : LINE} strokeWidth={hot ? 16 : on ? 9 : 5} strokeLinecap="round" />;
                })}
                <path d={`M${cx} ${cy - 20} L${cx} ${cy - 20 - r + 70}`} stroke={bump > 0 ? GRNINK : LINE} strokeWidth={16} strokeLinecap="round" transform={`rotate(${240 + bump * 30 + (bump % 1 > 0 ? Math.sin(t * 40) * 2 : 0)} ${cx} ${cy - 20})`} />
                <circle cx={cx} cy={cy - 20} r={24} fill={LINE} />
                <text x={cx} y={cy + 290} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={54} fill={LINE}>amount</text>
                {t < same || q >= 1 ? null : <Coin x={cx} y={cy + 330 + q * q * 90} o={1 - q * 0.3} />}
              </g>
            );
          })()}
          {t >= rise && t < before ? (
            crumble <= 0 ? <At x={1400} y={560} s={bounce((t - rise) / 0.5)}><Note x={0} y={0} w={380} /><text x={0} y={34} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={100} fill={LINE}>+</text></At> : (
              Array.from({length: 60}, (_, i) => {
                const gx = (i % 12) - 5.5, gy = Math.floor(i / 12) - 2, d = cl(crumble * 1.6 - ((i * 37) % 60) / 100);
                return <circle key={i} cx={1400 + gx * 32 + Math.sin(i) * d * 60} cy={560 + gy * 32 + d * d * 300} r={13} fill={d > 0 ? '#c9d1de' : NOTE} stroke={d > 0 ? '#9aa5b8' : LINE} strokeWidth={3} opacity={1 - d} />;
              })
            )
          ) : null}
          {t >= before ? (
            <g>
              <At x={1400} y={560} s={bounce((t - before) / 0.5)}><Note x={t >= bit ? 46 * up(t, bit, 0.3) : 0} y={0} w={380} /></At>
              {slice < 1 ? <rect x={lerp(1170, 465, io(slice))} y={lerp(480, 510, io(slice)) - Math.sin(slice * Math.PI) * 160} width={t >= bit ? 70 : 0} height={160} rx={10} fill={GRN} {...K} strokeWidth={5} opacity={1 - cl((slice - 0.85) / 0.15)} transform={`rotate(${slice * -180} ${lerp(1205, 500, io(slice))} ${lerp(560, 590, io(slice))})`} /> : null}
            </g>
          ) : null}
        </Svg>
        <Tx t={t} a={same} until={guess} x={1010} y={330} size={64}>The same month.</Tx>
        <Tx t={t} a={guess} until={rise} x={1010} y={330} size={64}>My guess at the last cut.</Tx>
        <Tx t={t} a={nosurvey} until={rise} x={1016} y={420} size={46} dim>There&rsquo;s no survey for it.</Tx>
        <Tx t={t} a={normal} until={rise} x={1016} y={560} size={46} dim>But think what normally happens&hellip;</Tx>
        <Tx t={t} a={rise} until={before} x={1090} y={330} size={64}>A pay rise.</Tx>
        <Tx t={t} a={where} until={before} x={1090} y={800} size={56}>Where did it go?</Tx>
        <Tx t={t} a={bit} until={t25} x={1090} y={330} size={56}>Move a bit of it first.</Tx>
        <Tx t={t} a={notall} until={t25} x={1096} y={404} size={42} dim>not all of it</Tx>
        <Tx t={t} a={t25} x={1090} y={300} size={110} c={GRNINK}>+£25 a month</Tx>
        <Tx t={t} a={jan} x={1096} y={420} size={50}>every January</Tx>
        {t >= normal && t < rise ? null : null}
      </AbsoluteFill>
    );
  }
  if (t < one - 0.3) {
    const G = 720, TOP = 356, yA = lerp(G, lerp(G, TOP, 156 / 250), io((t - n1) / (k156 - n1)));
    const p2 = cl((t - n2) / (k250 - n2)), yB = t < n2 ? lerp(G, lerp(G, TOP, 0.66), io((t - n1) / (k156 - n1))) - 0 : lerp(lerp(G, TOP, 0.66), TOP, io(p2));
    const puff = t >= n2 && t < k250 ? Math.max(0, Math.sin((t - n2) * 7)) : t >= n1 && t < k156 ? Math.max(0, Math.sin((t - n1) * 3)) * 0.5 : 0;
    const sway = (ph: number) => Math.sin(t * 0.9 + ph) * 8;
    return (
      <AbsoluteFill>
        <Head t={t} a={does - 0.2} k="Step 5 of 5" big="What £25 more each January does" b={does} />
        <Svg>
          {[0, 1, 2].map((i) => {
            const x = ((t * (14 + i * 6) + i * 700) % 2300) - 200, y = 260 + i * 130;
            return <g key={i} opacity={0.8}><ellipse cx={x} cy={y} rx={90} ry={26} fill="#eef2f8" /><ellipse cx={x + 50} cy={y - 18} rx={56} ry={24} fill="#eef2f8" /></g>;
          })}
          <path d="M60 920 Q380 740 760 920 Z M820 920 Q1300 790 1860 920 Z" fill="#e2f3e8" stroke="#b9dcc6" strokeWidth={4} />
          <path d="M60 920 H1860" stroke={LINE} strokeWidth={6} strokeLinecap="round" />
          {t >= k156 ? <path d={`M1140 ${yA} H1200`} stroke={SLATE} strokeWidth={4} strokeDasharray="10 10" /> : null}
          {t >= k250 ? <path d={`M1140 ${TOP} H1200`} stroke={GRNINK} strokeWidth={4} strokeDasharray="10 10" /> : null}
          {t >= more ? <path d={`M1196 ${TOP} h26 V${yA} h-26`} fill="none" stroke={GRNINK} strokeWidth={7} strokeLinejoin="round" /> : null}
          <At x={560 + sway(0)} y={yA} s={0.95}><Balloon c="#e3e8f0" /></At>
          <At x={1000 + sway(2)} y={yB} s={0.95}><Balloon c="#9fdcb9" flame={puff} /></At>
        </Svg>
        <Tx t={t} a={n1} x={360} y={930} size={34} w={400} align="center">£300 a month</Tx>
        <Tx t={t} a={n1 + 0.8} x={360} y={970} size={34} w={400} align="center" dim>never changed</Tx>
        <Tx t={t} a={n2} x={800} y={930} size={34} w={400} align="center" c={GRNINK}>£300 a month</Tx>
        <Tx t={t} a={n2 + 0.8} x={800} y={970} size={34} w={400} align="center" c={GRNINK}>that goes up</Tx>
        <Tx t={t} a={yrs} x={110} y={330} size={44} dim>20 years</Tx>
        <Tx t={t} a={pc} x={110} y={390} size={44} dim>at 7% a year</Tx>
        <Tx t={t} a={k156} x={1250} y={yA - 38} size={72}>about £156,000</Tx>
        <Tx t={t} a={k250} x={1250} y={TOP - 38} size={72} c={GRNINK}>about £250,000</Tx>
        <Tx t={t} a={more} x={1250} y={(TOP + yA) / 2 - 22} size={44} c={GRNINK}>nearly £100,000 more</Tx>
        <Tx t={t} a={poorer} x={110} y={1030} size={28} dim>Money you hadn&rsquo;t got used to yet. An example at 7% a year, not a forecast.</Tx>
      </AbsoluteFill>
    );
  }
  const s = said(t);
  return (
    <AbsoluteFill>
      <div style={{...S, left: 110, top: 58, fontSize: 34, textTransform: 'uppercase', letterSpacing: '0.08em'}}>{s && s.n === '1' ? 'After step 5' : 'Step 5 of 5 · the last cut'}</div>
      {s && s.n === '1' ? <Tx t={t} a={s.on} x={1000} y={130} size={96} c={GRNINK}>99 crossed off</Tx> : null}
      <Count t={t} n={s && s.n === '1' ? '1' : 'about 4'} a={s && s.n === '1' ? s.on : 0} est={!(s && s.n === '1')} />
      <Block t={t} smoke={false} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------ 31 December 2027
// The last lit window, close up: its sill is a shelf, and the five things the year needed stand on it.
const SILL = 800, IX = [380, 680, 1010, 1310, 1550], BIG = 1.12;
const Dec31: React.FC<{t: number}> = ({t}) => {
  const a = A("so here's that person"), d31 = A('thirty-first of december'), i1 = A("a thousand pounds they didn't touch"), i2 = A('some money invested, inside'), i3 = A('twelve payments that went out'), i4 = A('nothing sold'), i5 = A('one small rise');
  const order = A('in that order'), o1 = A('the thousand first'), o2 = A('then the fund'), o3 = A('then the standing order'), try3 = A('start at step three'), boil = A('the first broken boiler'), out = A('straight back out');
  const thats = A("that's it"), hustle = A('no side hustle'), picks = A('no stock picks'), clever = A('nothing clever'), four = A('under four grand'), avg = A('seven percent is a long-run average');
  const fifty = A('do it with fifty'), mean = A('i mean that'), works = A('works exactly the same'), still1 = A('the standing order still goes out'), still2 = A("you still don't sell"), still3 = A('you still put it up in january'), fix = A('you can fix the amount later'), year = A("what you can't get back");
  const notamt = A("it's not the amount"), all5 = A('hardly anyone does all five');
  const cut = d31 + 1.9;
  if (t < cut || t >= year) {
    const cam = t < cut ? io((t - a) / (cut - a - 0.2)) : 1 - io((t - year) / 1.6);
    return (
      <AbsoluteFill>
        <Block t={t} cam={cam} by={t < cut ? 360 : 420} v={(id) => (id === KEEP ? 1 : 0)} />
        {t < a + 0.25 ? <Count t={t} n="1" a={0} /> : null}
        {t < a + 0.25 ? <Tx t={t} a={0} x={1000} y={130} size={96} c={GRNINK}>99 crossed off</Tx> : null}
        <Chip t={t} a={a + 0.25} until={cut} x={110} y={90} c={LINE} size={56}>1 still in &middot; 99 crossed off</Chip>
        <Chip t={t} a={d31} until={cut} x={110} y={900} c={LINE} size={64}>31 December 2027</Chip>
        <Tx t={t} a={year} until={notamt} x={0} w={1920} align="center" y={130} size={72}>The year is what you can&rsquo;t get back.</Tx>
        <Tx t={t} a={notamt} x={0} w={1920} align="center" y={96} size={60} dim>It&rsquo;s not the amount.</Tx>
        <Tx t={t} a={all5} x={0} w={1920} align="center" y={176} size={84}>All five, in the same year.</Tx>
      </AbsoluteFill>
    );
  }
  const gone = t >= try3 && t < thats, dark = t >= out && t < thats ? up(t, out, 0.5) : 0;
  const small = t >= fifty ? lerp(1, 0.62, io((t - fifty) / 0.7)) : 1;
  const lands = [i1, i2, i3, i4, i5], names = ['£1,000 untouched', 'Invested, ISA', '12 payments', 'Nothing sold', 'A rise booked'];
  const hot = t >= still3 ? 4 : t >= still2 ? 3 : t >= still1 ? 2 : t >= o3 && t < try3 ? 2 : t >= o2 && t < try3 ? 1 : t >= o1 && t < try3 ? 0 : -1;
  const item = (i: number, el: React.ReactNode, h: number) => {
    if (t < lands[i]) return null;
    const ghost = gone && i !== 2 ? 0.14 : 1, fallen = gone && i === 2 && t >= boil ? io((t - boil) / 0.9) : 0;
    const k = bounce((t - (t >= thats && t < thats + 0.6 ? thats : lands[i])) / 0.5) * small * BIG;
    const m = io((t - lands[i] - 0.75) / 0.45); // shown large in the pane on its line, then set down on the sill
    return <g key={i} opacity={ghost * cl(1 - fallen * 1.7)} transform={`translate(${lerp(i < 2 ? 960 : i === 4 ? 1500 : 1330, IX[i], m)} ${lerp(i < 2 ? 690 : i === 4 ? 740 : 650, SILL, m) + fallen * 320}) rotate(${fallen * 70}) scale(${k * lerp(2.0, 1, m)}) translate(0 ${-h})`}>{el}</g>;
  };
  const zoom = 1 + 0.5 * (1 - up(t, cut, 0.5));
  return (
    <AbsoluteFill>
      <Head t={t} a={cut} k="The one person left" big="31 December 2027" b={cut} corner={false} />
      <Chip t={t} a={cut + 0.4} x={900} y={58} c={LINE} size={46}>Next: what I&rsquo;m setting up for 2027</Chip>
      <Svg>
        <g transform={`translate(960 520) scale(${zoom}) translate(-960 -520)`}>
          <rect x={250} y={215} width={1420} height={SILL - 215} rx={12} fill={dark > 0 ? '#dfe4ec' : HI} opacity={1} {...K} strokeWidth={10} />
          {dark > 0 ? null : <rect x={250} y={215} width={1420} height={SILL - 215} rx={12} fill="#fff" opacity={0.45 + 0.05 * Math.sin(t * 1.3)} />}
          <path d={`M960 215 V${SILL} M250 420 H1670`} stroke={LINE} strokeWidth={6} opacity={0.22} />
          {item(0, <g transform="translate(-109 0) scale(0.42)"><Case notes={10} /></g>, 176)}
          {item(1, <g transform="translate(-109 0) scale(0.42)"><Crate fill={1} band={1} label="ISA" /></g>, 151)}
          {item(2, <g transform="translate(-148 0) scale(0.36)"><Timer t={t} d={[1, 1, 1]} lid={1} /></g>, 144)}
          {item(3, <g transform="translate(0 0) scale(0.8)"><Boat /></g>, 53)}
          {item(4, <g transform="translate(0 -6) scale(0.6)"><Balloon c="#9fdcb9" /></g>, 126)}
          {t >= boil && t < thats ? <At x={300} y={300} s={0.9 * bounce((t - boil) / 0.45)}><Boiler t={t} gauge={1} broken={1} /></At> : null}
          {t >= avg + 2.4 && t < fifty ? (
            <g>
              <path d="M1010 330 L1090 270 L1170 350 L1250 290 L1330 380 L1410 300 L1490 260 L1570 340 L1640 300" fill="none" stroke={LINE} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cl((t - avg - 2.4) / 2.2)} />
            </g>
          ) : null}
          <rect x={190} y={SILL} width={1540} height={30} rx={8} fill="#cfd6e2" {...K} />
        </g>
      </Svg>
      {names.map((n, i) => (t < lands[i] + 0.15 ? null : (
        <div key={n} style={{position: 'absolute', left: IX[i] - 140, top: 852, width: 280, textAlign: 'center', opacity: gone && i !== 2 ? 0.25 : 1}}>
          <div style={{...T, position: 'static', display: 'inline-block', width: 56, height: 56, lineHeight: '56px', borderRadius: 40, fontSize: 34, background: hot === i ? GRN : LINE, color: hot === i ? LINE : '#fff', transform: `scale(${hot === i ? 1.25 : 1})`}}>{i + 1}</div>
          <div style={{...T, position: 'static', fontSize: 30, marginTop: 10}}>{n}</div>
        </div>
      )))}
      <Tx t={t} a={order} until={try3} x={0} w={1920} align="center" y={990} size={50}>In that order.</Tx>
      <Tx t={t} a={try3} until={boil} x={0} w={1920} align="center" y={990} size={46} dim>Start at step 3, with nothing behind it&hellip;</Tx>
      <Tx t={t} a={boil} until={thats} x={0} w={1920} align="center" y={990} size={50}>&hellip;and the first broken boiler takes you out.</Tx>
      <Tx t={t} a={hustle} until={four} x={310} y={240} size={72}>No side hustle.</Tx>
      <Tx t={t} a={picks} until={four} x={310} y={326} size={72}>No stock picks.</Tx>
      <Tx t={t} a={clever} until={four} x={310} y={440} size={72}>Nothing clever.</Tx>
      <Tx t={t} a={four} until={fifty} x={310} y={246} size={90} c={GRNINK}>under £4,000</Tx>
      <Tx t={t} a={four + 0.6} until={fifty} x={316} y={356} size={38} dim>in the account, on £300 a month</Tx>
      <Tx t={t} a={avg} until={fifty} x={0} w={1920} align="center" y={994} size={40} dim>7% is a long-run average: some years up 20, some years down 20.</Tx>
      <Tx t={t} a={fifty} x={310} y={236} size={104} c={GRNINK}>£50 a month</Tx>
      <Tx t={t} a={mean} until={works} x={316} y={356} size={38} dim>I mean that.</Tx>
      <Tx t={t} a={works} x={316} y={356} size={38}>All five work exactly the same.</Tx>
      <Tx t={t} a={fix} x={0} w={1920} align="center" y={990} size={46} dim>You can fix the amount later.</Tx>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------- what I'm doing in 2027
const Mine: React.FC<{t: number}> = ({t}) => {
  const a = A("so here's what i'm setting up"), same5 = A("it's the same five"), k1 = A('the thousand stays where it is'), own = A('in its own account'), so = A("there's a standing order going out"), pay = A('the day after payday', 3), sp = A('straight into the s and p'), think = A("before i've had a chance");
  const look = A('i look at it four times a year', 2), rise = A('when my pay goes up'), adv = A("i'm not a financial adviser"), show = A("i'll show you on here"), did = A('whether i actually did it');
  const X0 = 430, CW2 = 96, Y0 = 330;
  return (
    <AbsoluteFill>
      <Head t={t} a={a} k={t >= same5 ? 'The same five' : 'My plan'} big="What I&rsquo;m setting up for 2027" b={a + 0.1} corner={false} />
      <Svg>
        <rect x={X0 - 30} y={Y0 - 90} width={CW2 * 12 + 60} height={620} rx={18} fill="#fff" {...K} />
        <rect x={X0 - 30} y={Y0 - 90} width={CW2 * 12 + 60} height={70} rx={18} fill={LINE} />
        {t >= a + 1.6 && t < so ? <text x={X0 + CW2 * 6} y={Y0 + 350} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={320} fill="#e9edf4" opacity={up(t, a + 1.6, 0.4) * (1 - up(t, so - 0.4, 0.4))}>2027</text> : null}
        <circle cx={X0 + 200} cy={Y0 - 96} r={14} fill={HI} stroke={LINE} strokeWidth={4} />
        <circle cx={X0 + CW2 * 12 - 200} cy={Y0 - 96} r={14} fill={HI} stroke={LINE} strokeWidth={4} />
        {'JFMAMJJASOND'.split('').map((m, i) => {
          const x = X0 + i * CW2, q = i % 3 === 2, dot = so + 0.2 + i * ((sp - so) / 12);
          return (
            <g key={i}>
              {i ? <line x1={x} x2={x} y1={Y0 - 20} y2={Y0 + 530} stroke="#dde2ea" strokeWidth={4} /> : null}
              <text x={x + CW2 / 2} y={Y0 - 40} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={36} fill="#fff">{m}</text>
              {t >= dot ? <circle cx={x + CW2 / 2} cy={Y0 + 110} r={26 * bounce((t - dot) / 0.4)} fill={GRN} {...K} strokeWidth={5} /> : null}
              {q && t >= look ? <circle cx={x + CW2 / 2} cy={Y0 + 250} r={38} fill="none" stroke={LINE} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - up(t, look + (i / 3) * 0.14, 0.4)} /> : null}
              {t >= did ? <rect x={x + CW2 / 2 - 28} y={Y0 + 420} width={56} height={56} rx={10} fill="#fff" stroke={LINE} strokeWidth={5} opacity={up(t, did + i * 0.05, 0.2)} /> : null}
            </g>
          );
        })}
        {[180, 320, 390].map((dy) => <line key={dy} x1={X0 - 30} x2={X0 + CW2 * 12 + 30} y1={Y0 + dy} y2={Y0 + dy} stroke="#dde2ea" strokeWidth={4} />)}
        {t >= rise ? <path d={`M${X0 + 40} ${Y0 + 366} H${X0 + CW2 * 12 - 70} m-26 -22 l26 22 l-26 22`} fill="none" stroke={GRNINK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - up(t, rise, 0.8)} /> : null}
        {t >= k1 ? <At x={96} y={Y0 + 20} s={0.44 * bounce((t - k1) / 0.5)}><Case notes={10} sheet={t >= own ? cl((t - own) / 0.6) : 0} /></At> : null}
      </Svg>
      <Tx t={t} a={k1} x={60} y={578} size={32} w={300} align="center">£1,000, untouched</Tx>
      <Tx t={t} a={so} x={X0 + CW2 * 12 + 56} y={Y0 + 76} size={34}>standing order</Tx>
      <Tx t={t} a={pay} x={X0 + CW2 * 12 + 56} y={Y0 + 122} size={28} dim>day after payday</Tx>
      <Tx t={t} a={look} x={X0 + CW2 * 12 + 56} y={Y0 + 232} size={34}>4 looks</Tx>
      <Tx t={t} a={rise} x={X0 + CW2 * 12 + 56} y={Y0 + 346} size={34} c={GRNINK}>up with pay</Tx>
      <Tx t={t} a={did} x={X0 + CW2 * 12 + 56} y={Y0 + 430} size={34}>did I?</Tx>
      <Chip t={t} a={sp} until={adv} x={X0} y={900} c={PALE} fg={LINE} size={34}>straight into the S&amp;P 500</Chip>
      <Chip t={t} a={think} until={adv} x={X0 + 560} y={900} c={PALE} fg={LINE} size={34}>before I can think about it</Chip>
      <Tx t={t} a={show} x={X0} y={900} size={44}>I&rsquo;ll show you on here whether I did it.</Tx>
      <Src t={t} a={adv}>I&rsquo;m not a financial adviser. This is what I&rsquo;m doing.</Src>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------------- the close
const Close: React.FC<{t: number}> = ({t}) => {
  const tell = A('tell me in the comments'), which = A('which step you go out on'), just = A('just the number'), ifw = A('and if you want to see'), first = A('your first hundred thousand'), y11 = A('eleven years'), lastt = A('your last one'), m17 = A('seventeen months'), next = A("that one's next");
  const names = ['£1,000 untouched', 'Some invested', 'Every month, on its own', 'Still going in December', 'Up with your pay'];
  if (t < ifw - 0.05) {
    return (
      <AbsoluteFill>
        <Tx t={t} a={tell} x={0} w={1920} align="center" y={150} size={104}>Which step do you go out on?</Tx>
        {names.map((n, i) => {
          const pulse = t >= which ? 1 + 0.16 * Math.max(0, Math.sin((t - which) * 5 - i * 0.7)) : 1;
          return (
            <div key={n} style={{position: 'absolute', left: 130 + i * 340, top: 380, width: 300, textAlign: 'center', opacity: 0.25 + 0.75 * up(t, AIR_AT + i * 0.1, 0.3)}}>
              <div style={{...T, position: 'static', display: 'inline-block', width: 250, height: 250, lineHeight: '240px', borderRadius: 130, fontSize: 140, background: i === 4 ? GRN : HI, border: `8px solid ${LINE}`, transform: `scale(${pulse})`}}>{i + 1}</div>
              <div style={{...T, position: 'static', fontSize: 38, marginTop: 30, whiteSpace: 'normal'}}>{n}</div>
            </div>
          );
        })}
        <Chip t={t} a={just} x={610} y={900} c={LINE} size={48}>Just the number, in the comments</Chip>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <div style={{...T, left: 110, top: 70, fontSize: 60}}>What those payments turn into</div>
      <Svg>
        {Array.from({length: 10}, (_, i) => {
          const hot = (i === 0 && t >= y11) || (i === 9 && t >= m17), k = bounce((t - ifw - 0.1 - i * 0.14) / 0.45) * (hot ? 1.12 + 0.06 * Math.sin(t * 5) : 1);
          return <rect key={i} x={110 + i * 84} y={196} width={70} height={70} rx={12} fill={i === 0 && t >= y11 ? LINE : i === 9 && t >= m17 ? GRN : HI} {...K} strokeWidth={5} transform={`translate(${145 + i * 84} 231) scale(${k}) translate(${-145 - i * 84} -231)`} />;
        })}
        <rect x={1010} y={260} width={800} height={450} rx={24} fill={PALE} stroke={SLATE} strokeWidth={6} strokeDasharray="18 14" strokeDashoffset={-t * 24} />
        <text x={1410} y={330} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={40} fill={SLATE} letterSpacing="0.1em">WATCH NEXT</text>
        <path d="M1370 425 L1470 485 L1370 545 Z" fill="#fff" stroke={SLATE} strokeWidth={6} strokeLinejoin="round" transform={`translate(1410 485) scale(${1 + 0.06 * Math.sin(t * 3)}) translate(-1410 -485)`} />
      </Svg>
      <Tx t={t} a={A('leave them alone')} until={first} x={110} y={300} size={48} dim>when you leave them alone</Tx>
      <Tx t={t} a={first} x={110} y={300} size={48} dim>your first £100,000</Tx>
      <Tx t={t} a={y11} x={110} y={360} size={150}>11 years</Tx>
      <Tx t={t} a={lastt} x={110} y={570} size={48} dim>your last one</Tx>
      <Tx t={t} a={m17} x={110} y={630} size={150} c={GRNINK}>17 months</Tx>
      <Chip t={t} a={next} x={1250} y={760} c={GRN} fg={LINE} size={44}>That one&rsquo;s next</Chip>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------------------- the film
const CUTS: {until: number; C: React.FC<{t: number}>}[] = [
  {until: A('step one') - 0.3, C: Opening},
  {until: A('step two') - 0.3, C: Step1},
  {until: A('step three') - 0.3, C: Step2},
  {until: A("so that's three steps") - 0.25, C: Step3},
  {until: A('step four', 2) - 0.3, C: Where},
  {until: A('step five') - 0.3, C: Step4},
  {until: A("so here's that person") - 0.05, C: Step5},
  {until: A("so here's what i'm setting up") - 0.2, C: Dec31},
  {until: AIR_AT, C: Mine},
  {until: Infinity, C: Close},
];
export const Ahead99: React.FC = () => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const {C} = CUTS.find((c) => t < c.until) ?? CUTS[CUTS.length - 1];
  return (
    <AbsoluteFill style={{background: '#F8F9F8'}}>
      <C t={t} />
    </AbsoluteFill>
  );
};
