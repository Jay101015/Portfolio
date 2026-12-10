import React from 'react';
import {Img, staticFile} from 'remotion';

// The dark one-sheet kit (the "trading screen" look): the same pieces as kit.tsx, in a dark palette with glow.
// The one-sheet kit: the pieces every one-sheet video is drawn with. A sheet is one picture in world pixels; a
// camera travels over it and never cuts; labels keep their size on screen and stay pinned to their mark; his
// character stands in the picture and strikes poses on words; real pages and clips are taped on.

export const INK = '#e8edf7';
export const BG = '#0a0e16';
export const GREEN = '#3ddc97';
export const GREENLT = 'rgba(61,220,151,0.22)';
export const RED = '#ff4d5e';
export const REDLT = 'rgba(255,77,94,0.22)';
export const PAPER = BG;
export const MARK = '#ffd84d';
export const SOFT = '#1c2638';
export const GREY = '#8391ad';
export const NUM = 'Space Grotesk';
export const TXT = 'Space Grotesk';

export const ease = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));
export const out = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - p, 3));
export const pop = (t: number, at: number, d = 0.35) => {
  const p = (t - at) / d;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return 1 + 0.18 * Math.sin(p * Math.PI) * (1 - p) - Math.pow(1 - p, 3);
};
export const vis = (t: number, a: number, b = 1e9, f = 0.4) => out((t - a) / f) * (1 - out((t - b) / f));
export const count = (t: number, at: number, d: number, n: number) => (t < at ? n : t > at + d ? n : Math.round(n * out((t - at) / d)));
export const money = (n: number) => '£' + Math.round(n).toLocaleString('en-GB');

// ---- the camera: where it looks (world) and how close. It holds on a key until the next one starts moving. ----
export type Pose = {cx: number; cy: number; s: number};
export type Key = {t: number; d: number} & Pose;
export const camera = (keys: Key[], t: number): Pose => {
  let c: Pose = {cx: keys[0].cx, cy: keys[0].cy, s: keys[0].s};
  for (const k of keys.slice(1)) {
    if (t <= k.t) break;
    const p = span(t, k.t, k.t + k.d);
    // pull back a little in the middle of a long move, so the travel reads as travel
    const far = Math.hypot(k.cx - c.cx, k.cy - c.cy) * Math.min(c.s, k.s) > 1500 ? 1 - 0.28 * Math.sin(p * Math.PI) : 1;
    c = {cx: c.cx + (k.cx - c.cx) * p, cy: c.cy + (k.cy - c.cy) * p, s: Math.exp(Math.log(c.s) + (Math.log(k.s) - Math.log(c.s)) * p) * far};
  }
  return c;
};

// ---- labels ----
export type LabelT = {x: number; y: number; t: number; text: string; fn?: (t: number) => string; size?: number; color?: string; font?: string; weight?: number; italic?: boolean; dx?: number; dy?: number; align?: 'left' | 'right' | 'center'; until?: number; bg?: boolean; strike?: number; strikeColor?: string};
export const Label: React.FC<{l: LabelT; t: number; cam: Pose; w: number; h: number; ls?: number}> = ({l, t, cam, w, h, ls = 1}) => {
  if (t < l.t || (l.until !== undefined && t > l.until + 0.3)) return null;
  const sx = (l.x - cam.cx) * cam.s + w / 2 + (l.dx ?? 0) * ls;
  const sy = (l.y - cam.cy) * cam.s + h / 2 + (l.dy ?? 0) * ls;
  if (sx < -1200 || sx > w + 1200 || sy < -300 || sy > h + 300) return null;
  const a = out((t - l.t) / 0.3) * (l.until !== undefined ? 1 - span(t, l.until, l.until + 0.3) : 1);
  const tx = l.align === 'right' ? '-100%' : l.align === 'center' ? '-50%' : '0';
  const struck = l.strike !== undefined ? span(t, l.strike, l.strike + 0.35) : 0;
  return (
    <div style={{position: 'absolute', left: sx, top: sy, transform: `translate(${tx}, -50%) scale(${0.9 + 0.1 * pop(t, l.t)})`, transformOrigin: l.align === 'right' ? 'right center' : l.align === 'center' ? 'center' : 'left center', opacity: a, whiteSpace: 'nowrap', fontFamily: l.font ?? TXT, fontWeight: l.weight ?? 700, fontStyle: l.italic ? 'italic' : 'normal', fontSize: (l.size ?? 52) * ls, color: l.color ?? INK, textShadow: (l.color === RED || l.color === GREEN) && (l.size ?? 52) >= 70 ? `0 0 ${(l.size ?? 52) * ls * 0.22}px ${l.color}66` : 'none', lineHeight: 1, letterSpacing: (l.size ?? 52) >= 70 ? -2 : 0, background: l.bg ? PAPER : 'transparent', padding: l.bg ? '6px 14px' : 0, borderRadius: 8}}>
      {l.fn ? l.fn(t) : l.text}
      {struck > 0 ? <div style={{position: 'absolute', left: '-3%', top: '52%', width: `${106 * struck}%`, height: Math.max(5, (l.size ?? 52) * ls * 0.09), background: l.strikeColor ?? RED, borderRadius: 4}} /> : null}
    </div>
  );
};
export const N = (x: number, y: number, t: number, text: string, o: Partial<LabelT> = {}): LabelT => ({x, y, t, text, font: NUM, weight: 700, size: 84, ...o});
export const T = (x: number, y: number, t: number, text: string, o: Partial<LabelT> = {}): LabelT => ({x, y, t, text, ...o});

// ---- marks in the world (inside the camera's <g>) ----
export const Pin: React.FC<{x: number; y: number; t: number; at: number; until?: number; n: number | string; s: number}> = ({x, y, t, at, until = 1e9, n, s}) => {
  if (t < at || t > until + 0.4) return null;
  const p = pop(t, at, 0.45) * (1 - out((t - until) / 0.3));
  const drop = (1 - out((t - at) / 0.3)) * -160;
  const k = 1 / s;
  return (
    <g transform={`translate(${x}, ${y + drop * k}) scale(${k * p})`}>
      
      <path d="M0,0 C-10,-26 -30,-40 -30,-64 A30,30 0 1 1 30,-64 C30,-40 10,-26 0,0 Z" fill={MARK} stroke={BG} strokeWidth={5} strokeLinejoin="round" />
      <text x={0} y={-52} textAnchor="middle" fontFamily={NUM} fontWeight={700} fontSize={34} fill={BG}>{n}</text>
    </g>
  );
};
export const Draw: React.FC<{d: string; p: number; color?: string; w: number; o?: number; dash?: string}> = ({d, p, color = INK, w, o = 1, dash}) =>
  p <= 0 || o <= 0 ? null : dash ? (
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} opacity={o * Math.min(1, p * 3)} />
  ) : (
    <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p)} opacity={o} style={color === RED || color === GREEN ? {filter: `drop-shadow(0 0 ${w * 1.2}px ${color})`} : undefined} />
  );
export const Flag: React.FC<{x: number; y: number; t: number; px: (n: number) => number; color?: string; k?: number}> = ({x, y, t, px, color = MARK, k = 1}) =>
  k <= 0 ? null : (
    <g transform={`translate(${x}, ${y}) scale(${k})`}>
      <line x1={0} y1={0} x2={0} y2={-260} stroke={INK} strokeWidth={px(6) / k} strokeLinecap="round" />
      <path d="M0,-260 L-210,-205 L0,-150 Z" fill={color} stroke={INK} strokeWidth={px(5) / k} strokeLinejoin="round" transform={`skewY(${Math.sin(t * 3.2) * 4})`} />
      <circle r={px(9) / k} fill={INK} />
    </g>
  );

// ---- real material taped onto the sheet (screen-space, placed by the camera) ----
export const Tape: React.FC<{x: number; y: number; w: number; h: number; t: number; at: number; until?: number; cam: Pose; W: number; H: number; rot?: number; phone?: boolean; children: React.ReactNode}> = ({x, y, w, h, t, at, until = 1e9, cam, W, H, rot = -1.2, phone, children}) => {
  if (t < at - 0.1 || t > until + 0.5) return null;
  const a = vis(t, at, until);
  const sx = (x - cam.cx) * cam.s + W / 2;
  const sy = (y - cam.cy) * cam.s + H / 2;
  const r = phone ? 46 * cam.s : 0;
  return (
    <div style={{position: 'absolute', left: sx, top: sy, width: w * cam.s, height: h * cam.s, opacity: a, transform: `rotate(${rot}deg) scale(${0.96 + 0.04 * out((t - at) / 0.5)})`, boxShadow: `0 0 ${50 * cam.s}px rgba(90,130,255,0.28)`, border: `${Math.max(2, (phone ? 8 : 5) * cam.s)}px solid ${phone ? '#34425e' : INK}`, borderRadius: r, background: '#000'}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: Math.max(0, r - 10 * cam.s)}}>{children}</div>
      {phone ? null : <div style={{position: 'absolute', left: '42%', top: -22 * cam.s, width: '16%', height: 44 * cam.s, background: MARK, opacity: 0.85, transform: 'rotate(-2deg)'}} />}
    </div>
  );
};

// ---- his character ----
export type GuyT = {x: number; y: number; h: number; from: number; until: number; flip?: boolean; ground?: boolean; poses: ([number, string] | [number, string, {k?: number; up?: number}])[]};
const INB = new Set(['facepalm', 'fist-pump', 'hand-over', 'point-board', 'shrug', 'thumbs-up', 'welcome']);
export const Guy: React.FC<{g: GuyT; t: number; cam: Pose; W: number; H: number}> = ({g, t, cam, W, H}) => {
  if (t < g.from || t > g.until + 0.3) return null;
  let pose = g.poses[0][1];
  let at = g.poses[0][0];
  let o: {k?: number; up?: number} = {};
  for (const [pt, name, opt] of g.poses) {
    if (INB.has(name) && t >= pt - 0.27 && t < pt) {
      pose = t < pt - 0.13 ? `${name}-1` : `${name}-2`;
      at = pt - 0.27;
      break;
    }
    if (t >= pt) {
      pose = name;
      at = pt;
      o = opt ?? {};
    }
  }
  const a = out((t - g.from) / 0.25) * (1 - out((t - g.until) / 0.25));
  const k = 1 + 0.035 * (1 - out((t - at) / 0.18));
  const sx = (g.x - cam.cx) * cam.s + W / 2;
  const sy = (g.y - cam.cy) * cam.s + H / 2;
  const full = g.h * cam.s;
  const hh = full * (o.k ?? 1);
  if (sx < -600 || sx > W + 600 || sy < -200 || sy - full > H + 200) return null;
  return (
    <>
      {g.ground ? <div style={{position: 'absolute', left: sx - full * 0.42, top: sy - 2, width: full * 0.84, height: Math.max(3, full * 0.008), background: INK, borderRadius: 4, opacity: a}} /> : null}
      <div style={{position: 'absolute', left: sx - full * 0.17, top: sy - full * 0.022, width: full * 0.34, height: full * 0.045, borderRadius: '50%', background: 'rgba(120,150,220,0.16)', opacity: a * (o.up ? 0.5 : 1)}} />
      <Img src={staticFile(`poses/solid/${pose}.png`)} style={{position: 'absolute', left: sx, top: sy - (o.up ?? 0) * cam.s, height: hh, opacity: a, transform: `translate(-50%, -100%) scale(${(g.flip ? -1 : 1) * k}, ${k})`, transformOrigin: '50% 100%'}} />
    </>
  );
};

// ---- word times: at('thirty-five percent') is when he starts saying it; nth picks a later occurrence ----
export type Word = {w: string; s: number; e: number};
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9£%'-]/g, '');
export const finder = (words: Word[]) => {
  const ws = words.map((x) => norm(x.w));
  return (phrase: string, nth = 1, end = false): number => {
    const q = phrase.split(/\s+/).map(norm).filter(Boolean);
    let seen = 0;
    for (let i = 0; i + q.length <= ws.length; i++) {
      if (q.every((x, j) => ws[i + j] === x)) {
        seen += 1;
        if (seen === nth) return end ? words[i + q.length - 1].e : words[i].s;
      }
    }
    throw new Error(`the voice never says "${phrase}" (occurrence ${nth})`);
  };
};
