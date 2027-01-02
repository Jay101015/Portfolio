import React from 'react';
import {AbsoluteFill} from 'remotion';
import '../../fonts';
import {BOARD, H, HI, NAVY, PAPER, TABLE, W, WHITE, FONT, Face, adv, back, cl, cut, glyphD, glyphT, lift, mix, rs, tint, tw} from './kit';

// The paper itself: shared definitions (grain, soft shadows, motion smear), the board, the wall, the table, type,
// the highlighter swipe and the taped tab.

/** Shared filter, pattern and gradient definitions. Mount once per <Svg> (World does it for you). */
export const Defs: React.FC = () => (
  <defs>
    {/* Paper grain. One small tile of noise (fixed seed, stitched so it repeats without a seam) used as a pattern
        fill. A pattern is drawn in the user space of the shape it fills, so the grain belongs to each sheet: it
        travels and turns with the object and grows and shrinks with the camera. */}
    <filter id="b-grf" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.62" numOctaves={2} seed={11} stitchTiles="stitch" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.016  0 0 0 0 0.106  0 0 0 0 0.235  1.6 0 0 0 -0.66" />
    </filter>
    <pattern id="b-gr" width={180} height={180} patternUnits="userSpaceOnUse">
      <rect width={180} height={180} filter="url(#b-grf)" />
    </pattern>
    {/* the same grain in white, for dark sheets (navy card, the phone, the glass), where navy grain would not show */}
    <filter id="b-grfl" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.62" numOctaves={2} seed={23} stitchTiles="stitch" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.6 0 0 0 -0.66" />
    </filter>
    <pattern id="b-grl" width={180} height={180} patternUnits="userSpaceOnUse">
      <rect width={180} height={180} filter="url(#b-grfl)" />
    </pattern>
    <filter id="b-soft3" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2.5" />
    </filter>
    <filter id="b-soft" x="-50%" y="-200%" width="200%" height="500%">
      <feGaussianBlur stdDeviation="5" />
    </filter>
    <filter id="b-soft2" x="-50%" y="-200%" width="200%" height="500%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
    {/* the smear on something falling fast: along its own vertical only */}
    <filter id="b-mb1" x="-10%" y="-120%" width="120%" height="340%">
      <feGaussianBlur stdDeviation="0 3.2" />
    </filter>
    <filter id="b-mb2" x="-10%" y="-160%" width="120%" height="420%">
      <feGaussianBlur stdDeviation="0 6" />
    </filter>
    <linearGradient id="b-cast" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={NAVY} stopOpacity={0.5} />
      <stop offset="1" stopColor={NAVY} stopOpacity={0} />
    </linearGradient>
    <linearGradient id="b-castx" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={NAVY} stopOpacity={0.4} />
      <stop offset="1" stopColor={NAVY} stopOpacity={0} />
    </linearGradient>
    <linearGradient id="b-edge" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={NAVY} stopOpacity={0} />
      <stop offset="1" stopColor={NAVY} stopOpacity={0.24} />
    </linearGradient>
    <linearGradient id="b-tableg" x1="0" y1="0" x2="0" y2="0.1">
      <stop offset="0" stopColor={mix(TABLE, WHITE, 0.3)} />
      <stop offset="1" stopColor={TABLE} />
    </linearGradient>
  </defs>
);

/** the grain of a sheet: put it last inside the shape's group, with the same outline, e.g. <rect … {...GR} opacity={0.18} /> */
export const GR = {fill: 'url(#b-gr)'} as const;
/** the grain of a DARK sheet (white specks): <rect … {...GRL} opacity={0.1} /> */
export const GRL = {fill: 'url(#b-grl)'} as const;

/** The board: the full frame in the board colour. shake = the 2-frame, 6 px impact (see Timeline's shakeAt). */
export const Board: React.FC<{children: React.ReactNode; shake?: {x: number; y: number}}> = ({children, shake}) => (
  <AbsoluteFill style={{background: BOARD}}>
    <AbsoluteFill style={{transform: shake && (shake.x || shake.y) ? `translate(${shake.x}px, ${shake.y}px)` : undefined}}>{children}</AbsoluteFill>
  </AbsoluteFill>
);

/** One full-frame SVG layer in screen pixels. */
export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
    {children}
  </svg>
);

/** The wall: the board itself, with its grain in world units. */
export const Wall: React.FC = () => <rect x={-1200} y={-1400} width={4400} height={3900} {...GR} opacity={0.15} />;

/** The table: a darker, bluer sheet laid over the board. World units; yTop is its far edge. */
export const Table: React.FC<{yTop: number}> = ({yTop}) => (
  <g>
    {/* the sheet lies on the board: a short soft shadow along its far edge (drawn, so it costs nothing at any scale) */}
    <rect x={-1200} y={yTop - 9} width={4400} height={9} fill="url(#b-edge)" />
    <rect x={-1200} y={yTop} width={4400} height={1600} fill="url(#b-tableg)" />
    <rect x={-1200} y={yTop} width={4400} height={1.6} fill={WHITE} opacity={0.85} />
    <rect x={-1200} y={yTop} width={4400} height={1600} {...GR} opacity={0.2} />
  </g>
);

/** A soft contact shadow on the table under something standing on it. Pushed a little to the right (the light). */
export const Contact: React.FC<{x: number; y: number; w: number; h?: number; a?: number}> = ({x, y, w, h = 9, a = 0.36}) => (
  <ellipse cx={x + w * 0.03} cy={y} rx={w / 2} ry={h} fill={NAVY} opacity={a} filter="url(#b-soft)" />
);

/** One line of type, drawn from outlines so it sits at sub-pixel positions and its width is exactly tw(). y = baseline.
 *  <Txt x={960} y={300} size={64} face="cb" anchor="middle">buys what</Txt> */
export const Txt: React.FC<{x: number; y: number; size: number; face?: Face; fill?: string; anchor?: 'start' | 'middle' | 'end'; ls?: number; children: string; opacity?: number}> = ({x, y, size, face = 'i8', fill = NAVY, anchor = 'start', ls = 0, children, opacity}) => {
  const chars = [...children];
  if (chars.every((ch) => ch === ' ' || glyphD(ch, face))) {
    const w = tw(face, children, size, ls);
    let cx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return (
      <g opacity={opacity} fill={fill}>
        {chars.map((ch, i) => {
          const x0 = cx;
          cx += adv(face, ch, size) + ls;
          return ch === ' ' ? null : <path key={i} d={glyphD(ch, face)} transform={glyphT(x0, y, size, face)} />;
        })}
      </g>
    );
  }
  // a character the outline table does not have: browser text (whole-pixel placement, kerned)
  return (
    <text x={x} y={y} fontFamily={FONT[face].family} fontWeight={FONT[face].weight} fontSize={size} fill={fill} textAnchor={anchor} letterSpacing={ls} opacity={opacity} textRendering="geometricPrecision" style={{whiteSpace: 'pre'}}>
      {children}
    </text>
  );
};

/** A highlighter swipe: a strip of coloured paper laid under a figure, unrolled from the left (p 0 to 1).
 *  <Swipe x={left - 14} y={baseline - 30} w={width + 28} h={34} color={HI} p={seg(f, t, t + 10)} /> */
export const Swipe: React.FC<{x: number; y: number; w: number; h: number; color?: string; p: number; seed?: number}> = ({x, y, w, h, color = HI, p, seed = 1}) => {
  if (p <= 0) return null;
  const q = back(cl(p), 1.1);
  const ww = Math.max(2, w * q);
  const a = 3 + rs(seed, 1) * 2, b = 4 + rs(seed, 2) * 2;
  const pts = `${x - a},${y + 1} ${x + ww * 0.5},${y - 1 + rs(seed, 3) * 1.5} ${x + ww + b},${y - 2} ${x + ww - 2},${y + h + 1} ${x + ww * 0.45},${y + h + rs(seed, 4) * 1.5} ${x + 2},${y + h - 1}`;
  return (
    <g style={{filter: lift(1.6, 0.3)}}>
      <polygon points={pts} fill={color} />
      <polygon points={pts} {...GR} opacity={0.18} />
      {/* the leading edge is still lifted while it unrolls */}
      {p < 1 ? <polygon points={`${x + ww - 10},${y - 2} ${x + ww + b},${y - 2} ${x + ww - 2},${y + h + 1} ${x + ww - 14},${y + h + 1}`} fill={tint(color, 0.45)} /> : null}
    </g>
  );
};

/** A small hand-cut paper tab with a handwritten word on it (what the narrator adds), held on by a strip of yellow
 *  tape. x, y = its centre; w defaults to the width of the word plus a margin. It ENTERS by flipping down from
 *  its tape: pass up = back(seg(f, t, t + 6), 1.3) (0 = folded up out of sight, 1 = flat on the wall).
 *  <Tab x={400} y={200} size={72} rot={-4} up={back(seg(f, t, t + 6), 1.3)}>about</Tab> */
export const Tab: React.FC<{x: number; y: number; w?: number; h?: number; rot?: number; size: number; color?: string; paper?: string; children: string; dy?: number; seed?: number; tape?: boolean; face?: Face; up?: number}> = ({x, y, w, h, rot = 0, size, color = NAVY, paper = PAPER, children, dy = 0, seed = 7, tape = true, face = 'cb', up = 1}) => {
  const ww = w ?? tabW(children, size, face), hh = h ?? size * 1.14;
  const pts = cut(-ww / 2, -hh / 2, ww, hh, seed, 2.2);
  const tpw = Math.min(64, ww * 0.3), tx = -ww * 0.5 + ww * (0.16 + 0.1 * rs(seed, 40));
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(3)})`}>
      {/* the slip hangs from its tape: it flips down about its top edge */}
      <g transform={up === 1 ? undefined : `translate(0 ${(-hh / 2).toFixed(2)}) scale(1 ${Math.max(0.02, up).toFixed(4)}) translate(0 ${(hh / 2).toFixed(2)})`}>
        <g style={{filter: lift(3.2)}}>
          <polygon points={pts} fill={paper} />
          <polygon points={pts} {...GR} opacity={0.2} />
        </g>
        <Txt x={0} y={size * 0.3 + dy} size={size} face={face} fill={color} anchor="middle">
          {children}
        </Txt>
      </g>
      {tape ? (
        <g transform={`translate(${tx.toFixed(2)} ${(-hh / 2 - 2).toFixed(2)}) rotate(${(-7 + rs(seed, 41) * 5).toFixed(2)})`} style={{filter: lift(1.2, 0.3)}}>
          <polygon points={cut(-tpw / 2, -11, tpw, 22, seed + 3, 1.2)} fill={HI} />
          <polygon points={cut(-tpw / 2, -11, tpw, 22, seed + 3, 1.2)} {...GR} opacity={0.16} />
        </g>
      ) : null}
    </g>
  );
};
/** the width a Tab gives itself for a word at a size */
export const tabW = (s: string, size: number, face: Face = 'cb') => tw(face, s, size) + size * 0.8;
