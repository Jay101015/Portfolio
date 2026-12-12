import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';

// The "real screen + marker" kit. Every shot is one real picture (a still or a clip of his own app, his photo, or a
// dark page) that fills the frame, with a slow push. On top: marker strokes and handwriting, placed in the
// picture's own pixels so they stay on the thing they mark. Shots change with a hard cut.

export const RED = '#ff5a52', YEL = '#ffd84d', GRN = '#5fe0a0', INK = '#f4f1e8', DIM = '#9aa6c0', BLU = '#6cb8ff';
export const PAGE = '#0c1221';
export type Crop = [number, number, number, number]; // x, y, w, h in the picture's pixels
type Base = {at: number; until?: number; c?: string};
export type Mark =
  | ({k: 'ring'; x: number; y: number; rx: number; ry: number; w?: number} & Base)
  | ({k: 'line'; x1: number; y1: number; x2: number; y2: number; w?: number; bend?: number} & Base)
  | ({k: 'arrow'; x1: number; y1: number; x2: number; y2: number; bend?: number; w?: number} & Base)
  | ({k: 'bar'; x: number; y: number; len: number; h: number; dur?: number} & Base)
  | ({k: 'text'; x: number; y: number; s: number; text: string; rot?: number; anchor?: 'start' | 'middle' | 'end'} & Base)
  | ({k: 'box'; x: number; y: number; w: number; h: number} & Base)
  | {k: 'cover'; x: number; y: number; w: number; h: number; c: string; at?: number; until?: number};
export type Shot = {t: number; src: string; a: Crop; b?: Crop; play?: number; rate?: number; marks: Mark[]; dim?: number};

const out = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - p, 3));
// a hand moves at a steady speed and the picture updates on twos
const twos = (t: number) => Math.floor(t * 15) / 15;
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const fit = (c: Crop, W: number, H: number) => {
  const s = Math.max(W / c[2], H / c[3]);
  return {s, cx: c[0] + c[2] / 2, cy: c[1] + c[3] / 2};
};

const MarkEl: React.FC<{m: Mark; t: number; s: number; i: number}> = ({m, t, s, i}) => {
  if (m.k === 'cover') return null;
  const tt = twos(t);
  if (tt < m.at) return null;
  // wiped off, not faded: a mark leaves in three steps
  const gone = m.until !== undefined ? Math.min(1, Math.max(0, (tt - m.until) / 0.2)) : 0;
  if (gone >= 1) return null;
  const op = 1 - Math.floor(gone * 3) / 3;
  const c = m.c ?? YEL;
  const sw = (w: number) => w / s;
  const prog = (dur: number) => Math.min(1, (tt - m.at) / dur);
  const dash = (p: number) => ({pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p});
  const j = (n: number, a: number) => (rnd(i * 13 + n) - 0.5) * 2 * a;
  if (m.k === 'ring') {
    const {x, y, rx, ry} = m;
    // an oval that overshoots its own start, like a pen
    const d = `M${x - rx * 0.92},${y - ry * 0.35} C${x - rx * 0.7},${y - ry * 1.25} ${x + rx * 0.85},${y - ry * 1.2} ${x + rx},${y - ry * 0.1} C${x + rx * 1.1},${y + ry * 1.05} ${x - rx * 0.6},${y + ry * 1.3} ${x - rx * 1.02},${y + ry * 0.3} C${x - rx * 1.15},${y - ry * 0.5} ${x - rx * 0.6},${y - ry * 1.0} ${x - rx * 0.2},${y - ry * 1.08}`;
    return <path d={d} fill="none" stroke={c} strokeWidth={sw(m.w ?? 8)} strokeLinecap="round" opacity={op} {...dash(prog(0.5))} />;
  }
  if (m.k === 'line') {
    const ldx = m.x2 - m.x1, ldy = m.y2 - m.y1, lb = m.bend ?? 0;
    const mx = (m.x1 + m.x2) / 2 - ldy * lb, my = (m.y1 + m.y2) / 2 + ldx * lb + j(1, 6 / s);
    return <path d={`M${m.x1},${m.y1} Q${mx},${my} ${m.x2},${m.y2 + j(2, 4 / s)}`} fill="none" stroke={c} strokeWidth={sw(m.w ?? 9)} strokeLinecap="round" opacity={op} {...dash(prog(0.3))} />;
  }
  if (m.k === 'arrow') {
    const dx = m.x2 - m.x1, dy = m.y2 - m.y1, L = Math.hypot(dx, dy);
    const nx = -dy / L, ny = dx / L, b = (m.bend ?? 0.18) * L;
    const qx = (m.x1 + m.x2) / 2 + nx * b, qy = (m.y1 + m.y2) / 2 + ny * b;
    const ax = m.x2 - qx, ay = m.y2 - qy, al = Math.hypot(ax, ay), ux = ax / al, uy = ay / al, hl = 46 / s;
    const p = prog(0.45);
    return (
      <g opacity={op}>
        <path d={`M${m.x1},${m.y1} Q${qx},${qy} ${m.x2},${m.y2}`} fill="none" stroke={c} strokeWidth={sw(m.w ?? 8)} strokeLinecap="round" {...dash(p)} />
        {p >= 1 ? <path {...dash(Math.min(1, (tt - m.at - 0.45) / 0.14 + 0.34))} d={`M${m.x2 - ux * hl - uy * hl * 0.55},${m.y2 - uy * hl + ux * hl * 0.55} L${m.x2},${m.y2} L${m.x2 - ux * hl + uy * hl * 0.55},${m.y2 - uy * hl - ux * hl * 0.55}`} fill="none" stroke={c} strokeWidth={sw(m.w ?? 8)} strokeLinecap="round" strokeLinejoin="round" /> : null}
      </g>
    );
  }
  if (m.k === 'bar') {
    // a marker bar is three chisel passes that do not quite line up
    const p = prog(m.dur ?? 0.7);
    const pass = m.h / 2.3;
    return (
      <g opacity={op * 0.92}>
        {[0, 1, 2].map((n) => {
          const y = m.y + (n - 1) * pass * 0.78 + j(n + 3, pass * 0.08);
          const x0 = m.x + j(n + 6, pass * 0.25), x1 = m.x + m.len + j(n + 9, pass * 0.3);
          const pp = Math.min(1, Math.max(0, p * 3 - n * 0.9) / 1.2);
          return <path key={n} d={`M${x0},${y} L${x0 + (x1 - x0) * 0.5},${y + j(n + 12, pass * 0.1)} L${x1},${y + j(n + 15, pass * 0.12)}`} fill="none" stroke={c} strokeWidth={pass} strokeLinecap="butt" opacity={0.88} {...dash(pp)} />;
        })}
      </g>
    );
  }
  if (m.k === 'box') {
    const {x, y, w, h} = m;
    return <path d={`M${x},${y + j(1, 5 / s)} L${x + w},${y + j(2, 5 / s)} L${x + w + j(3, 5 / s)},${y + h} L${x + j(4, 5 / s)},${y + h + j(5, 5 / s)} L${x},${y - 6 / s}`} fill="none" stroke={c} strokeWidth={sw(7)} strokeLinecap="round" strokeLinejoin="round" opacity={op} {...dash(prog(0.6))} />;
  }
  // handwriting: letter by letter, each letter a little off the line
  const chars = Array.from(m.text);
  const per = 0.042;
  const shown = Math.floor((tt - m.at) / per) + 1;
  const size = m.s / s;
  const rot = chars.map((_, n) => j(n + 20, 2.6).toFixed(1)).join(' ');
  const dys = chars.map((_, n) => (n === 0 ? 0 : (j(n + 60, 0.022) - j(n + 59, 0.022)) * size).toFixed(2)).join(' ');
  return (
    <text x={m.x} y={m.y} fontFamily="Caveat Brush" fontSize={size} fill={m.c ?? INK} textAnchor={m.anchor ?? 'start'} stroke="#05080f" strokeOpacity={0.55} strokeWidth={size * 0.09} paintOrder="stroke" strokeLinejoin="round" rotate={rot} dy={dys} opacity={op} transform={`rotate(${m.rot ?? -1.5} ${m.x} ${m.y})`}>
      {chars.map((ch, n) => (
        <tspan key={n} fillOpacity={n < shown ? 1 : 0} strokeOpacity={n < shown ? 0.55 : 0}>
          {ch}
        </tspan>
      ))}
    </text>
  );
};

export const ShotView: React.FC<{shot: Shot; t: number; end: number; frame: number; W: number; H: number}> = ({shot, t, end, frame, W, H}) => {
  const lt = t - shot.t;
  const p = Math.min(1, lt / Math.max(0.1, end - shot.t));
  const A = fit(shot.a, W, H), B = fit(shot.b ?? shot.a, W, H);
  // the push never stops: even with no second crop it creeps in a few percent
  const creep = shot.b ? 1 : 1 + 0.035 * p;
  const s = Math.exp(Math.log(A.s) + (Math.log(B.s) - Math.log(A.s)) * p) * creep;
  const cx = A.cx + (B.cx - A.cx) * p, cy = A.cy + (B.cy - A.cy) * p;
  const tf = `translate(${W / 2 - cx * s}px, ${H / 2 - cy * s}px) scale(${s})`;
  const isPage = shot.src === 'page';
  const isVid = shot.src.endsWith('.mp4');
  const boil = Math.floor(frame / 5) % 3;
  return (
    <AbsoluteFill style={{background: isPage ? PAGE : '#05080f', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, transform: tf, transformOrigin: '0 0'}}>
        {isPage ? null : isVid ? (
          <Sequence from={Math.round(shot.t * 30)} layout="none">
            <OffthreadVideo src={staticFile(`road/${shot.src}`)} muted startFrom={Math.round((shot.play ?? 0) * 30)} playbackRate={shot.rate ?? 1} style={{display: 'block'}} />
          </Sequence>
        ) : <Img src={staticFile(`road/${shot.src}`)} style={{display: 'block'}} />}
        {shot.marks.map((m, i) => (m.k === 'cover' && t >= (m.at ?? 0) && t < (m.until ?? 1e9) ? <div key={i} style={{position: 'absolute', left: m.x, top: m.y, width: m.w, height: m.h, background: m.c}} /> : null))}
      </div>
      {isPage ? <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #16203a 0%, #0c1221 62%, #070b15 100%)'}} /> : null}
      {isPage ? <AbsoluteFill style={{backgroundImage: `url(${staticFile('paper/grain.png')})`, opacity: 0.1, mixBlendMode: 'screen'}} /> : null}
      {shot.dim ? <AbsoluteFill style={{background: '#05080f', opacity: shot.dim}} /> : null}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          {[3, 11, 27].map((seed, n) => (
            <filter key={n} id={`rough${n}`} filterUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
              <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed={seed} />
              <feDisplacementMap in="SourceGraphic" scale="5.5" />
            </filter>
          ))}
        </defs>
        <g filter={`url(#rough${boil})`}>
          <g transform={`translate(${W / 2 - cx * s} ${H / 2 - cy * s}) scale(${s})`}>
            {shot.marks.map((m, i) => (
              <MarkEl key={i} m={m} t={t} s={s} i={i} />
            ))}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
