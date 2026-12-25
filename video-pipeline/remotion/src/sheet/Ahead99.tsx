import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
// ESTIMATED word times until the voice is made (projects/ahead-of-99-percent/words-estimate.json is the script's own
// words at an even pace). Swap this import for words.json once the voice exists; every time below is asked for by phrase.
import words from '../../../projects/ahead-of-99-percent/words-estimate.json';
import {finder} from './kitDark';
import {DIM, GRN, INK} from './phoneKit';

// "How to Get Ahead of 99% of People in 2027": a hundred lights, five steps, and the lights "go out" as people do.
// White page, navy line, one warm colour (the lit bulb). Nothing here is shared with First100k's road, bars or jars.
const at = finder(words as {w: string; s: number; e: number}[]);
export const AHEAD_END = 500;

const GOLD = '#ffc531', GLOW = '#ffe9a8', OFF = '#eef0f4', LINE = '#14213d', GREY = '#aab1bd';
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

const Bulb: React.FC<{x: number; y: number; s: number; v: number; halo?: number}> = ({x, y, s, v, halo = 1}) => {
  const fill = v > 0.5 ? GOLD : OFF, line = v > 0.05 ? LINE : GREY;
  return (
    <div style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s}}>
      {v > 0.02 ? <div style={{position: 'absolute', left: -s * 0.3, top: -s * 0.42, width: s * 1.6, height: s * 1.6, borderRadius: '50%', background: `radial-gradient(circle, ${GLOW} 0%, ${GLOW}00 68%)`, opacity: v * halo}} /> : null}
      <svg viewBox="0 0 100 100" width={s} height={s} style={{position: 'absolute', overflow: 'visible'}}>
        <path d="M50 8 C28 8 14 24 14 43 C14 56 22 64 30 71 C34 75 36 78 36 82 L64 82 C64 78 66 75 70 71 C78 64 86 56 86 43 C86 24 72 8 50 8 Z" fill={fill} stroke={line} strokeWidth={6} strokeLinejoin="round" />
        <path d="M40 60 L44 46 L50 56 L56 46 L60 60" fill="none" stroke={line} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={v > 0.5 ? 0.9 : 0.45} />
        <rect x={37} y={82} width={26} height={12} rx={3} fill={v > 0.05 ? '#c9ced8' : '#e3e6ec'} stroke={line} strokeWidth={5} />
        {v > 0.5 ? <path d="M30 26 C34 19 41 16 46 16" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} /> : null}
      </svg>
    </div>
  );
};

// the field: 20 across, 5 down. `box` places it; `t` drives who is lit
const Field: React.FC<{t: number; x: number; y: number; w: number; o?: number; halo?: number}> = ({t, x, y, w, o = 1, halo = 1}) => {
  const cell = w / 20, s = cell * 0.74;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {Array.from({length: 100}, (_, id) => {
        const cx = x + (id % 20) * cell + cell / 2, cy = y + Math.floor(id / 20) * cell * 1.12 + cell / 2;
        const sway = Math.sin(t * 1.3 + id * 1.7) * 0.02; // lit bulbs breathe a little so the page is never frozen
        const v = lit(id, t);
        return <Bulb key={id} x={cx} y={cy} s={s * (1 + (v > 0.5 ? sway : 0))} v={v} halo={halo} />;
      })}
    </div>
  );
};

const Count: React.FC<{t: number; x: number; y: number; size: number}> = ({t, x, y, size}) => {
  const n = leftAt(t), last = CUTS.filter((c) => t >= c.on).pop();
  const pop = last ? 1 + 0.16 * (1 - up(t, last.on, 0.3)) : 1;
  return (
    <div style={{...T, left: x, top: y, fontSize: size, transform: `scale(${pop})`, transformOrigin: 'left center', fontVariantNumeric: 'tabular-nums'}}>
      {n}
      <span style={{...S, position: 'static', fontSize: size * 0.3, marginLeft: size * 0.12}}>{n === 1 ? 'left' : 'still in'}</span>
    </div>
  );
};

const Opening: React.FC<{t: number}> = ({t}) => {
  const a = at('take a hundred people'), five = at('only takes five steps');
  return (
    <AbsoluteFill>
      <div style={{...S, left: 110, top: 70, fontSize: 34, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: up(t, a, 0.3)}}>The UK, in a hundred lights</div>
      <Count t={t} x={110} y={118} size={150} />
      <Field t={t} x={80} y={360} w={1760} />
      <div style={{...T, left: 110, top: 930, fontSize: 56, opacity: up(t, five, 0.25)}}>Five steps. One light left on.</div>
    </AbsoluteFill>
  );
};

export const Ahead99: React.FC = () => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <Opening t={t} />
    </AbsoluteFill>
  );
};
