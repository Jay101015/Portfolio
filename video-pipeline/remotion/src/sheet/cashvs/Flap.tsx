import React from 'react';
import {BOARD, HI, NAVY, SLATE, adv, cut, glyphD, glyphT, lift, mix, tint} from './kit';
import {GR} from './Paper';

// A split-flap year counter, as a paper model: a yellow backing sheet hung from a nail in the wall on two strings,
// with four navy cells on it. Each cell is two half cards on a hinge. A change is one flap, driven by ONE progress
// value p (0 to 1) per change, in two halves that never mix:
//   0 to 90 degrees    the top half of the OLD digit folds down towards us. Behind it the cell is dark and blank,
//                      and the old bottom half goes into the flap's shadow. Only OLD ink is on screen.
//   90 to 180 degrees  the flap's other face, the bottom half of the NEW digit, carries on down and lands. The new
//                      top half comes out of the shade; what is left of the old bottom half is blanked.
//                      Only NEW ink is on screen.
// So no frame ever shows part of the old digit and part of the new one. Only the cells whose digit changes flap
// (unless `all`: then every cell turns, as in the blank-to-blank flap of the last shot). A year of 0 or '' is
// four blank flaps.
// Drawn in SVG (the fold is a vertical squeeze about the hinge with a little widening as the edge comes towards
// us), so it lives in the world and moves with the camera. Its own units are twice world size: pass scale 0.5.
const CW = 80, CH = 118, GAP = 8, PAD = 18;
/** one flap takes this many frames */
export const FLAP = 6;
export const COUNTER_W = 4 * CW + 3 * GAP + 2 * PAD, COUNTER_H = CH + 2 * PAD;
/** how far the top of the backing sheet hangs below the nail */
export const HANG = 62;
const CARD = mix(NAVY, SLATE, 0.14), INK = BOARD, HINGE = NAVY, SIZE = 88;

// one half card: the card, its half of the digit, and a shade over both
const Half: React.FC<{ch: string; part: 'top' | 'bottom'; shade?: number}> = ({ch, part, shade = 0}) => {
  const y = part === 'top' ? 0 : CH / 2 + 1, h = CH / 2 - 1;
  const d = ch ? glyphD(ch) : undefined;
  return (
    <svg x={0} y={y} width={CW} height={h} viewBox={`0 ${y} ${CW} ${h}`} overflow="hidden">
      <rect x={0} y={part === 'top' ? 0 : CH / 2 - 6} width={CW} height={CH / 2 + 6} rx={5} fill={CARD} />
      {d ? <path d={d} transform={glyphT((CW - adv('i8', ch, SIZE)) / 2, CH / 2 + SIZE * 0.364, SIZE)} fill={INK} /> : null}
      <rect x={0} y={y} width={CW} height={h} fill="url(#b-grl)" opacity={0.1} />
      {shade > 0 ? <rect x={0} y={y} width={CW} height={h} fill={NAVY} opacity={Math.min(0.96, shade)} /> : null}
    </svg>
  );
};

const Cell: React.FC<{x: number; oldCh: string; newCh: string; p: number; all?: boolean}> = ({x, oldCh, newCh, p, all = false}) => {
  const changed = all || oldCh !== newCh;
  const before = !changed || p <= 0, after = changed && p >= 1;
  const ang = before ? 0 : after ? 180 : 180 * Math.pow(p, 1.5); // it falls, so it speeds up
  const c = Math.cos((ang * Math.PI) / 180), s = Math.sin((ang * Math.PI) / 180);
  const fold = (k: number) => `translate(${CW / 2} ${CH / 2}) scale(${(1 + 0.05 * s).toFixed(4)} ${Math.max(0.02, k).toFixed(4)}) translate(${-CW / 2} ${-CH / 2})`;
  return (
    <g transform={`translate(${x} 0)`}>
      {/* the cell's own short shadow on the backing sheet */}
      <rect x={2.5} y={4} width={CW} height={CH} rx={5} fill={NAVY} opacity={0.3} filter="url(#b-soft3)" />
      {before ? (
        <>
          <Half ch={oldCh} part="top" />
          <Half ch={oldCh} part="bottom" />
        </>
      ) : after ? (
        <>
          <Half ch={newCh} part="top" />
          <Half ch={newCh} part="bottom" />
        </>
      ) : ang < 90 ? (
        <>
          <Half ch="" part="top" shade={0.55} />
          <Half ch={oldCh} part="bottom" shade={0.75 * Math.pow(s, 0.8)} />
          <g transform={fold(c)}>
            <Half ch={oldCh} part="top" shade={0.7 * s} />
          </g>
        </>
      ) : (
        <>
          <Half ch={newCh} part="top" shade={Math.min(0.9, 1.0 * Math.pow(s, 1.2))} />
          <Half ch="" part="bottom" shade={0.55} />
          <g transform={fold(-c)}>
            <Half ch={newCh} part="bottom" shade={0.7 * s} />
          </g>
        </>
      )}
      {/* the hinge and its two pins */}
      <rect x={0} y={CH / 2 - 1.5} width={CW} height={3} fill={HINGE} />
      <rect x={-3} y={CH / 2 - 7} width={7} height={14} rx={2} fill={tint(SLATE, 0.3)} />
      <rect x={CW - 4} y={CH / 2 - 7} width={7} height={14} rx={2} fill={tint(SLATE, 0.3)} />
    </g>
  );
};

/** The counter. (x, y) = the nail it hangs from. It shows `to`; while p is between 0 and 1 it is flapping there
 *  from `from` (p = frames since the flap began / its length). swing = degrees about the nail.
 *  <FlapCounter x={MIDX} y={436} scale={0.5} from={2017} to={2018} p={(f - at) / FLAP} /> */
export const FlapCounter: React.FC<{x: number; y: number; scale?: number; from: number | string; to: number | string; p: number; swing?: number; all?: boolean}> = ({x, y, scale = 0.5, from, to, p, swing = 0, all = false}) => {
  const a = String(from || '').padStart(4, ' '), b = String(to || '').padStart(4, ' ');
  const Wd = COUNTER_W, Hd = COUNTER_H;
  const plate = cut(-Wd / 2, HANG, Wd, Hd, 31, 2.2);
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${swing.toFixed(4)}) scale(${scale.toFixed(5)})`}>
      {/* two strings from the nail to the punched holes */}
      <g style={{filter: lift(1.2, 0.3)}}>
        <line x1={0} y1={0} x2={-Wd / 2 + 34} y2={HANG + 10} stroke={tint(SLATE, 0.15)} strokeWidth={3.2} strokeLinecap="round" />
        <line x1={0} y1={0} x2={Wd / 2 - 34} y2={HANG + 10} stroke={tint(SLATE, 0.15)} strokeWidth={3.2} strokeLinecap="round" />
      </g>
      <g style={{filter: lift(4.5, 0.36)}}>
        <polygon points={plate} fill={HI} />
        <polygon points={plate} {...GR} opacity={0.2} />
      </g>
      <circle cx={-Wd / 2 + 34} cy={HANG + 10} r={5} fill={mix(HI, NAVY, 0.55)} />
      <circle cx={Wd / 2 - 34} cy={HANG + 10} r={5} fill={mix(HI, NAVY, 0.55)} />
      <g style={{filter: lift(2.5, 0.4)}}>
        <circle r={11} fill={NAVY} />
        <circle cx={-2.5} cy={-2.5} r={4} fill={mix(NAVY, SLATE, 0.5)} />
      </g>
      <g transform={`translate(${-Wd / 2 + PAD} ${HANG + PAD})`}>
        {[0, 1, 2, 3].map((i) => (
          <Cell key={i} x={i * (CW + GAP)} oldCh={a[i].trim()} newCh={b[i].trim()} p={p} all={all} />
        ))}
      </g>
    </g>
  );
};
