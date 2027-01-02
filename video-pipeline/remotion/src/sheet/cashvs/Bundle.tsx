import React from 'react';
import {BD, BH, BINS, BOARD, BW, NAVY, RED, STOCK, WHITE, cl, glyphD, mix, rs, tint} from './kit';
import {GR} from './Paper';
import type {Flying, Placed} from './tower';

// One bundle of notes = £10,000, built from cut-paper layers with no outline:
//   1. the wad: four strata of tinted note paper (blue-tinted for cash, green-tinted for invested), each cut a
//      hair differently so the ends are not flush, with a darker strip at the bottom where the wad is in shade;
//   2. the top note, seen from above: the note, a lighter printed panel, a roundel with a pound sign, two rules;
//   3. the paper band round the middle, with its folded end overlapping, and the short shadow it throws on the notes.
// x, y = centre of the bottom edge, in world units. frac = how much of a full bundle (heights are honest).
const BAND = 56;
export const topPts = (h: number, inset = 0, back = 0) => {
  // a sheet lying on top, seen from above and in front: inset shrinks it towards its own middle
  const f = inset / BD;
  const y0 = -h - inset * 0.55, y1 = -h - BD + inset * 0.55 + back;
  const x0 = BW / 2 - inset - BINS * f * 0.55, x1 = BW / 2 - BINS - inset + BINS * f * 0.55;
  return `${-x0},${y0} ${x0},${y0} ${x1},${y1} ${-x1},${y1}`;
};

/** how far the TISSUE stock is mixed towards the board: what is left is about 35% of the real bundle's strength */
export const TISSUE = 0.56;
/** <Bundle x={0} y={0} band={BLUE} /> one bundle; frac for a thinner one; top={false} when another lies on it.
 *  depth (0 to 1) foreshortens the top note: 1 = as it lies in a tower, 0 = seen edge on (only the slab).
 *  tissue = the pale stock that means "what if" or "not yet": the same wad cut from tissue paper (about 35% of the
 *  strength, no pound roundel, a lighter shadow). Real money is never tissue. <Bundle x={0} y={0} band={GREEN} tissue /> */
export const Bundle: React.FC<{x: number; y: number; frac?: number; band: string; rot?: number; sx?: number; sy?: number; seed?: number; cast?: number; top?: boolean; flut?: number; blur?: 0 | 1 | 2; wash?: number; depth?: number; tissue?: boolean}> = React.memo(
  ({x, y, frac = 1, band, rot = 0, sx = 1, sy = 1, seed = 0, cast = 1, top = true, flut = 0, blur = 0, wash = 0, depth = 1, tissue = false}) => {
    const h = BH * frac;
    const st = STOCK(band);
    const k = (BW - 2 * BINS) / BW;
    const n = frac > 0.6 ? 4 : frac > 0.3 ? 2 : 1;
    const sh = h / n;
    const tabOut = 2.6 + flut;
    // wash = how far the paper has turned to the red of a fee (0 to 1): only ever used on what a charge takes
    const pale = (col: string) => (tissue ? mix(col, BOARD, TISSUE) : col);
    const c = (col: string) => pale(wash > 0 ? mix(col, tint(RED, 0.55), wash) : col);
    const bandC = pale(wash > 0 ? mix(band, RED, wash) : band);
    const ink = tissue ? 0.4 : 1;
    return (
      <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`} filter={blur ? `url(#b-mb${blur})` : undefined}>
        {/* the short soft shadow this wad throws on whatever is under it: down and to the right */}
        {cast > 0 ? <rect x={-BW / 2 + 5} y={-0.5} width={BW - 1} height={7.5} fill="url(#b-cast)" opacity={cast * (tissue ? 0.45 : 1)} /> : null}
        {top && depth > 0.02 ? (
          <g transform={depth < 1 ? `translate(0 ${(-h).toFixed(2)}) scale(1 ${depth.toFixed(3)}) translate(0 ${h.toFixed(2)})` : undefined}>
            <polygon points={topPts(h)} fill={c(st.top)} />
            <polygon points={topPts(h, 5)} fill={c(st.panel)} />
            {/* the print: a roundel with a pound sign on the left, a small roundel and two rules on the right */}
            {tissue ? null : (
              <>
                <ellipse cx={-62} cy={-h - BD / 2} rx={19} ry={11} fill={c(st.roundel)} />
                <path d={glyphD('£')} transform={`translate(${-62 - 5.6} ${-h - BD / 2 + 5.9}) scale(${25 / 2048} ${(25 / 2048) * 0.64})`} fill={WHITE} />
              </>
            )}
            <ellipse cx={72} cy={-h - BD / 2 - 1} rx={7.5} ry={4.6} fill={c(st.roundel)} opacity={0.75} />
            <rect x={38} y={-h - BD / 2 - 6} width={22} height={2.6} rx={1.3} fill={c(st.roundel)} opacity={0.8} />
            <rect x={38} y={-h - BD / 2 + 1} width={15} height={2.6} rx={1.3} fill={c(st.roundel)} opacity={0.8} />
            {/* the band crosses the top note, and throws its shadow to the right */}
            <polygon points={`${BAND / 2},${-h} ${BAND / 2 + 4.5},${-h} ${(BAND / 2) * k + 4.5},${-h - BD} ${(BAND / 2) * k},${-h - BD}`} fill={NAVY} opacity={0.16 * ink} />
            <polygon points={`${-BAND / 2},${-h} ${BAND / 2},${-h} ${(BAND / 2) * k},${-h - BD} ${(-BAND / 2) * k},${-h - BD}`} fill={tint(bandC, 0.22)} />
            <polygon points={`${BAND / 2 - 18},${-h} ${BAND / 2 + tabOut},${-h} ${(BAND / 2 + tabOut) * k},${-h - BD} ${(BAND / 2 - 12) * k},${-h - BD}`} fill={tint(bandC, 0.36)} />
            <polygon points={topPts(h)} {...GR} opacity={0.16} />
          </g>
        ) : null}
        {/* the wad */}
        {Array.from({length: n}, (_, i) => {
          const o = n > 1 ? rs(seed, 10 + i) * 1.7 : 0, w = BW + (n > 1 ? rs(seed, 20 + i) * 2.2 : 0);
          const last = i === n - 1;
          return (
            <React.Fragment key={i}>
              <rect x={-w / 2 + o} y={-h + i * sh} width={w} height={sh + Math.min(0.35, h * 0.5)} fill={c(last && n > 1 ? st.edge : i % 2 ? st.alt : st.face)} />
              {i > 0 ? <rect x={-w / 2 + o} y={-h + i * sh - 0.45} width={w} height={0.9} fill={NAVY} opacity={0.13 * ink} /> : null}
            </React.Fragment>
          );
        })}
        {/* the band sits a sheet higher than the notes: its shadow, the band, its two printed rules, the folded end */}
        <rect x={BAND / 2} y={-h} width={5} height={h} fill="url(#b-castx)" opacity={ink} />
        <rect x={-BAND / 2} y={-h} width={BAND} height={h} fill={bandC} />
        {frac > 0.3 ? (
          <>
            <rect x={-BAND / 2 + 5} y={-h} width={1.8} height={h} fill={WHITE} opacity={0.34} />
            <polygon points={`${BAND / 2 - 19.5},${-h} ${BAND / 2 - 18},${-h} ${BAND / 2 - 12},0 ${BAND / 2 - 13.5},0`} fill={NAVY} opacity={0.26 * ink} />
            <polygon points={`${BAND / 2 - 18},${-h} ${BAND / 2 + tabOut},${-h} ${BAND / 2 + tabOut - flut * 0.6},0 ${BAND / 2 - 12},0`} fill={pale(wash > 0 ? mix(st.tab, RED, wash) : st.tab)} />
          </>
        ) : null}
        <rect x={-BW / 2} y={-h} width={BW} height={Math.min(1.1, h * 0.3)} fill={WHITE} opacity={0.75} />
        <rect x={-BW / 2} y={-h} width={BW} height={h} {...GR} opacity={0.17} />
      </g>
    );
  },
);

/** The same bundle as a hole punched in the board: a pale red cut-out with the shadow of the hole's upper and
 *  left edges falling into it. No line anywhere. Used inside the glass for what the money no longer buys. */
export const Hollow: React.FC<{x: number; y: number; frac?: number; top?: boolean; from?: number; rot?: number; a?: number}> = ({x, y, frac = 1, top = false, from = 0, rot = 0, a = 1}) => {
  // from = the share of a whole bundle (from the bottom) that is still solid, so the hole starts above it
  const h = BH * frac, h0 = BH * from, hh = h - h0;
  if (hh <= 0.05) return null;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(3)})`} opacity={a}>
      {top ? <polygon points={topPts(h, 0, 0)} fill={tint(RED, 0.87)} /> : null}
      <rect x={-BW / 2} y={-h} width={BW} height={hh} fill={tint(RED, 0.78)} />
      {/* inside the hole: the shadow of its upper edge and of its left edge */}
      <rect x={-BW / 2} y={-h} width={BW} height={Math.min(6, hh)} fill="url(#b-cast)" opacity={0.75} />
      <rect x={-BW / 2} y={-h} width={6} height={hh} fill="url(#b-castx)" opacity={0.75} />
      {/* and the lit lower lip */}
      <rect x={-BW / 2} y={-h0 - Math.min(1.1, hh * 0.3)} width={BW} height={Math.min(1.1, hh * 0.3)} fill={WHITE} opacity={0.9} />
      <rect x={-BW / 2} y={-h} width={BW} height={hh} {...GR} opacity={0.15} />
    </g>
  );
};

/** The tower, from a layout (tower.ts). which = 'rest' draws what has landed (and the shadow of what is about to),
 *  'air' draws only what is still falling, so a shot can put the falling bundles in front of things the tower
 *  stands behind. x, y = the middle of its foot.
 *  <Tower x={CASHX} y={BASE} band={BLUE} placed={layout.placed} f={frame} />
 *  A what-if stack in the pale tissue stock, standing at rest (see tissueStack() in Objects.tsx for one that is set
 *  down): <Tower x={x} y={BASE} band={GREEN} placed={layoutTower(standing(41124), f, 3).placed} tissue /> */
export const Tower: React.FC<{x: number; y: number; band: string; placed: Placed[]; which?: 'all' | 'rest' | 'air'; f?: number; tissue?: boolean}> = ({x, y, band, placed, which = 'all', f = 0, tissue = false}) => (
  <g transform={`translate(${x} ${y})`}>
    {placed.map((b, i) => {
      if (b.air && which === 'rest') {
        // the shadow that grows on the top of the tower in the last frames before it lands
        if (b.eta > 3.5 || b.frac < 0.3) return null;
        const a = cl(1 - b.eta / 3.5);
        const w = BW * (0.5 + 0.42 * a);
        return <polygon key={b.k} points={`${b.restX - w / 2},${b.restY - 2} ${b.restX + w / 2},${b.restY - 2} ${b.restX + (w / 2) * 0.86},${b.restY - BD + 4} ${b.restX - (w / 2) * 0.86},${b.restY - BD + 4}`} fill={NAVY} opacity={(tissue ? 0.12 : 0.3) * a} />;
      }
      if (!b.air && which === 'air') return null;
      const isTop = !b.covered;
      // the loose end of the top bundle's band lifts and drops a little, all the time
      const flut = isTop && !b.air ? 0.9 + 0.9 * Math.sin(f / 5.3 + i) : 0;
      return <Bundle key={b.k} x={b.x} y={b.y} frac={b.frac} band={band} rot={b.rot} sx={b.sx} sy={b.sy} seed={b.seed} cast={b.cast} top={isTop || b.air} flut={flut} blur={b.blur} tissue={tissue} />;
    })}
  </g>
);

/** The loose bundles a tower has shed. Each leaves as the slab it was in the tower (its top note foreshortens away
 *  in three frames as it tips off the back), turns a quarter turn at most, and drops with a smear along its fall.
 *  Draw it BEHIND the tower and the table (World does): the table's far edge then hides it with no clip, and it
 *  never crosses the front of the stack. */
export const Loose: React.FC<{x: number; y: number; band: string; flying: Flying[]}> = ({x, y, band, flying}) => (
  <g transform={`translate(${x} ${y})`}>
    {flying.map((b) => {
      const h = b.frac * BH;
      return (
        // the smear is on this outer group, which does not turn: it runs down the screen, along the fall
        <g key={b.k} filter={b.blur ? `url(#b-mb${b.blur})` : undefined}>
          <g transform={`translate(${b.x.toFixed(2)} ${b.y.toFixed(2)}) rotate(${b.rot.toFixed(2)}) translate(0 ${(h / 2).toFixed(2)})`}>
            <Bundle x={0} y={0} frac={b.frac} band={band} seed={b.seed} cast={0} top depth={b.depth} wash={b.fee ? cl(b.t / 4) : 0} />
          </g>
        </g>
      );
    })}
  </g>
);
