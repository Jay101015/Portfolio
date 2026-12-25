import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
// ESTIMATED word times until the voice is made (projects/ahead-of-99-percent/words-estimate.json is the script's own
// words at an even pace). Swap this import for words.json once the voice exists; every time below is asked for by phrase.
import words from '../../../projects/ahead-of-99-percent/words-estimate.json';
import {finder} from './kitDark';
import {DIM, GRN, INK} from './phoneKit';

// "How to Get Ahead of 99% of People in 2027": a block of flats with a hundred lit windows, five steps, and the
// windows "go out" as people do (the director's plan, 26 Dec 2026). White page, navy line, highlighter yellow for a
// lit window, slate for one that is out. Nothing here is shared with First100k's road, bars or jars.
const at = finder(words as {w: string; s: number; e: number}[]);
export const AHEAD_END = 500;

const HI = '#FFE86B', LINE = '#041B3C';
const cl = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p);
const ease = (p: number) => 1 - Math.pow(1 - cl(p), 3);
const up = (t: number, a: number, d = 0.35) => ease((t - a) / d);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const T: React.CSSProperties = {position: 'absolute', fontFamily: 'Inter', fontWeight: 800, color: INK, letterSpacing: '-0.02em', whiteSpace: 'nowrap', lineHeight: 1.05};
const S: React.CSSProperties = {...T, fontWeight: 600, color: DIM, letterSpacing: 0};

// a fixed shuffle of the hundred, so the ones that go out are scattered and the same on every frame
const ORDER: number[] = (() => {
  const a = Array.from({length: 100}, (_, i) => i);
  let s = 20270101;
  for (let i = 99; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  // the last one standing sits near the middle of the field: column 10, row 2
  const keep = 2 * 20 + 10, k = a.indexOf(keep);
  [a[0], a[k]] = [a[k], a[0]];
  return a;
})();
const RANK = ORDER.reduce<number[]>((r, id, i) => ((r[id] = i), r), []); // 0 = the last one lit, 99 = the first to go

// the cuts: after each, this many are still lit; `on` is the word the count lands on
export const CUTS: {left: number; on: number}[] = [
  {left: 69, on: at('down to sixty-nine')},
  {left: 35, on: at("we're at thirty-five")},
  {left: 11, on: at('thirty-five becomes eleven')},
  {left: 4, on: at('eleven becomes about four')},
  {left: 1, on: at("that's the one person left")},
];
// how lit bulb `id` is at time t: 1 lit, 0 out, with a flicker on the way down
const lit = (id: number, t: number) => {
  const r = RANK[id];
  for (let c = 0; c < CUTS.length; c++) {
    const prev = c ? CUTS[c - 1].left : 100;
    if (r >= CUTS[c].left && r < prev) {
      // spread the group over the 1.1 s before the word, last one on the word
      const start = CUTS[c].on - 1.1 + (1.0 * (prev - 1 - r)) / Math.max(1, prev - CUTS[c].left);
      const p = (t - start) / 0.22;
      if (p <= 0) return 1;
      if (p >= 1) return 0;
      return p < 0.3 ? 0.35 : p < 0.55 ? 0.9 : 1 - p; // dip, catch, die
    }
  }
  return 1;
};
export const leftAt = (t: number) => CUTS.reduce((n, c) => (t >= c.on ? c.left : n), 100);

// ---------------------------------------------------------------------------------------------------------- the block
// A long block of flats, straight on: five storeys, twenty windows a floor. Each window is a person; lit is "still in".
const BX = 180, BW = 1560, CW = BW / 20, FH = 104; // wall left, wall width, column width, storey height
const winAt = (id: number, by: number) => ({x: BX + (id % 20) * CW + (CW - 50) / 2, y: by + 26 + Math.floor(id / 20) * FH});
const Tree: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 0.9 + x) * 1.2})`}>
    <rect x={-7} y={-70} width={14} height={70} fill="#8a6a4a" stroke={LINE} strokeWidth={4} />
    <circle cx={0} cy={-112} r={52} fill="#9fdcb9" stroke={LINE} strokeWidth={5} />
    <circle cx={-34} cy={-84} r={30} fill="#9fdcb9" stroke={LINE} strokeWidth={5} />
    <circle cx={34} cy={-86} r={32} fill="#9fdcb9" stroke={LINE} strokeWidth={5} />
    <circle cx={0} cy={-98} r={40} fill="#9fdcb9" />
  </g>
);
// `v(id)` is how lit each window is (0 to 1); `ghost` draws the whole block pale before it is "switched on"
const Block: React.FC<{t: number; by: number; v: (id: number) => number; ghost?: number; ring?: number | null}> = ({t, by, v, ghost = 1, ring = null}) => {
  const top = by, foot = by + FH * 5 + 12;
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: lerp(0.28, 1, ghost)}}>
      {/* pavement */}
      <rect x={40} y={foot} width={1840} height={16} rx={6} fill="#dfe4ec" stroke={LINE} strokeWidth={5} />
      <Tree x={92} y={foot} s={0.95} t={t} />
      <Tree x={1830} y={foot} s={1.08} t={t} />
      {/* roof furniture */}
      {[330, 720, 1150, 1500].map((x, i) => (
        <g key={x}>
          <rect x={x} y={top - 62} width={46} height={50} fill="#e8ecf3" stroke={LINE} strokeWidth={5} />
          <rect x={x - 6} y={top - 72} width={58} height={12} rx={3} fill="#cfd6e2" stroke={LINE} strokeWidth={5} />
          {i % 2 === 0 ? <path d={`M${x + 120} ${top - 14} v-70 m-22 14 h44 m-34 16 h24`} fill="none" stroke={LINE} strokeWidth={4} strokeLinecap="round" /> : null}
        </g>
      ))}
      {/* wall and roof line */}
      <rect x={BX - 14} y={top - 14} width={BW + 28} height={18} rx={4} fill="#cfd6e2" stroke={LINE} strokeWidth={5} />
      <rect x={BX} y={top} width={BW} height={foot - top} fill="#f4f6fa" stroke={LINE} strokeWidth={6} />
      {[1, 2, 3, 4].map((f) => <line key={f} x1={BX} x2={BX + BW} y1={top + f * FH + 8} y2={top + f * FH + 8} stroke="#dde2ea" strokeWidth={4} />)}
      {/* the hundred windows */}
      {Array.from({length: 100}, (_, id) => {
        const {x, y} = winAt(id, by), k = cl(v(id));
        const fill = k > 0.5 ? HI : '#dfe4ec', line = k > 0.5 ? LINE : '#9aa5b8';
        return (
          <g key={id}>
            {k > 0.5 ? <rect x={x - 9} y={y - 9} width={68} height={80} rx={12} fill={HI} opacity={0.32 * k} /> : null}
            <rect x={x} y={y} width={50} height={62} rx={5} fill={fill} stroke={line} strokeWidth={5} opacity={k > 0.5 ? 1 : 0.9} />
            <path d={`M${x + 25} ${y} v62 M${x} ${y + 28} h50`} stroke={line} strokeWidth={3.5} opacity={k > 0.5 ? 0.55 : 0.5} />
            <rect x={x - 5} y={y + 62} width={60} height={7} rx={2} fill={k > 0.5 ? LINE : '#9aa5b8'} />
          </g>
        );
      })}
      {ring !== null ? (() => {
        const {x, y} = winAt(ring, by);
        return <rect x={x - 14} y={y - 14} width={78} height={92} rx={14} fill="none" stroke={GRN} strokeWidth={8} />;
      })() : null}
    </svg>
  );
};

const Count: React.FC<{t: number; x: number; y: number; size: number; n?: number | string; label?: string}> = ({t, x, y, size, n, label}) => {
  const left = leftAt(t), last = CUTS.filter((c) => t >= c.on).pop();
  const pop = last ? 1 + 0.16 * (1 - up(t, last.on, 0.3)) : 1;
  return (
    <div style={{...T, left: x, top: y, fontSize: size, transform: `scale(${pop})`, transformOrigin: 'left center', fontVariantNumeric: 'tabular-nums'}}>
      {n ?? left}
      <span style={{...S, position: 'static', fontSize: size * 0.3, marginLeft: size * 0.12}}>{label ?? (left === 1 ? 'light left on' : 'still in')}</span>
    </div>
  );
};

// ------------------------------------------------------------------------------------------------------- the opening
const Opening: React.FC<{t: number}> = ({t}) => {
  const a = at('take a hundred people'), ninety = at('cross off ninety-nine'), five = at('only takes five steps');
  const three = at('go out in the first three'), you = at('watch for the step you go out on'), last = at('stay for the last step');
  const hop = t >= you && t < last ? Math.min(11, Math.floor((t - you) / 0.16)) : null;
  const ringId = hop === null ? null : [3, 27, 51, 14, 78, 62, 39, 85, 8, 46, 71, 33][hop];
  const v = (id: number) => {
    const sweep = up(t, a + 0.25 + (id % 20) * 0.028 + Math.floor(id / 20) * 0.01, 0.12); // the lights come on left to right
    if (t >= ninety && t < five) return RANK[id] === 0 ? 1 : 1 - up(t, ninety + RANK[id] * 0.004, 0.1); // a glimpse of the end
    if (t >= three && t < you) return RANK[id] < 11 ? 1 : lerp(1, 0, up(t, three + (99 - RANK[id]) * 0.006, 0.15));
    return sweep * (t >= five ? up(t, five + (id % 20) * 0.015, 0.12) : 1) * lit(id, t);
  };
  const n = t < a + 0.25 ? '' : t >= ninety && t < five ? 1 : 100;
  return (
    <AbsoluteFill>
      <div style={{...S, left: 110, top: 64, fontSize: 34, textTransform: 'uppercase', letterSpacing: '0.08em'}}>A hundred people in the UK</div>
      {n === '' ? null : <Count t={t} x={110} y={104} size={140} n={n} label={n === 1 ? 'left' : 'still in'} />}
      <Block t={t} by={360} v={v} ghost={up(t, a, 0.4)} ring={ringId} />
      {t >= five && t < three ? <div style={{...T, left: 0, width: 1920, textAlign: 'center', top: 940, fontSize: 60}}>Five steps. Which one do you go out on?</div> : null}
      {hop !== null && hop >= 11 ? <div style={{...T, left: 0, width: 1920, textAlign: 'center', top: 940, fontSize: 60, color: GRN}}>you?</div> : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------- a cut: the block comes back, full page
const Cut: React.FC<{t: number; n: number}> = ({t, n}) => {
  const c = CUTS[n];
  return (
    <AbsoluteFill>
      <div style={{...S, left: 110, top: 64, fontSize: 34, textTransform: 'uppercase', letterSpacing: '0.08em'}}>After step {n + 1}</div>
      <Count t={t} x={110} y={104} size={140} n={(t >= c.on && n < 4 ? 'about ' : '') + leftAt(t)} />
      <Block t={t} by={360} v={(id) => lit(id, t)} />
    </AbsoluteFill>
  );
};

export const Ahead99: React.FC = () => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      {t < at('step one') - 0.4 ? <Opening t={t} /> : <Cut t={t} n={CUTS.findIndex((c) => t < c.on + 6) < 0 ? 4 : CUTS.findIndex((c) => t < c.on + 6)} />}
    </AbsoluteFill>
  );
};
