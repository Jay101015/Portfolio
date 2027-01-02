import React from 'react';
import {BASE, BD, BH, BLUE, BOARD, BW, Cam, GREEN, H, HI, NAVY, PAPER, RED, SCREEN, SLATE, STOCK, TABLE_TOP, W, WHITE, back, camT, cl, cut, ei, eio, eo, kick, lerp, lift, mix, pendulum, rnd, rs, seg, tentK, tentY, tint} from './kit';
import {Contact, GR, GRL, Table, Txt, Wall} from './Paper';
import {Bundle, Hollow} from './Bundle';
import type {Placed} from './tower';

// The props every section will want. Each is drawn from cut-paper layers with no outline; each has a one-line
// usage note. Unless it says otherwise a prop is drawn in whatever space you put it in (world units inside World's
// `world` guest layer, screen pixels inside its `screen` layer).

// ---------------------------------------------------------------------------------------------------- tent card
/** A folded card standing on the table with a word on it. (x, y) = the middle of its foot; up = how far it has
 *  flipped up (1 = standing); k scales it about the foot.
 *  <TentCard x={CASHX} y={968} text="IN CASH" stripe={BLUE} /> */
export const TentCard: React.FC<{x: number; y: number; w?: number; h?: number; text: string; stripe: string; up?: number; rot?: number; size?: number; k?: number; seed?: number}> = ({x, y, w = 212, h = 64, text, stripe, up = 1, rot = 0, size = 31, k = 1, seed = 3}) => {
  const lean = 6;
  const j = (i: number) => rs(seed, i) * 1.1;
  const face = `${-w / 2 + j(1)},${j(2) * 0.4} ${j(9) * 6},${0.6 + j(10) * 0.5} ${w / 2 + j(3)},${j(4) * 0.4} ${w / 2 - lean + j(5)},${-h + j(6)} ${j(11) * 6},${-h + j(12) * 0.6} ${-w / 2 + lean + j(7)},${-h + j(8)}`;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(4)})`}>
      {/* its shadow lies on the table, behind and to the right */}
      <polygon points={`${-w / 2 + 8},1 ${w / 2 + 6},1 ${w / 2 + 34},${-h * 0.34 * up} ${-w / 2 + 40},${-h * 0.34 * up}`} fill={NAVY} opacity={0.22} filter="url(#b-soft)" />
      <Contact x={2} y={1} w={w * 1.02} h={4} a={0.34} />
      <g transform={`rotate(${rot.toFixed(3)}) scale(1 ${up.toFixed(4)})`}>
        {/* the back leg of the fold, seen past the right-hand edge */}
        <polygon points={`${w / 2 - 2},0 ${w / 2 + 11},-6 ${w / 2 - lean + 8},${-h + 2} ${w / 2 - lean},${-h}`} fill={mix(PAPER, SLATE, 0.42)} />
        <g style={{filter: lift(2.2, 0.32)}}>
          <polygon points={face} fill={PAPER} />
        </g>
        <g style={{filter: lift(0.9, 0.3)}}>
          <polygon points={`${-w / 2 + lean * 0.84 - 0.5},${-h + 10 + j(13) * 0.5} ${w / 2 - lean * 0.84 + 0.5},${-h + 10 + j(14) * 0.5} ${w / 2 - lean + j(5)},${-h + j(6)} ${-w / 2 + lean + j(7)},${-h + j(8)}`} fill={stripe} />
        </g>
        <Txt x={0} y={-h / 2 + 5 + size * 0.36} size={size} anchor="middle" ls={1.1}>
          {text}
        </Txt>
        <polygon points={face} {...GR} opacity={0.2} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ a standing card
/** A big card that stands on the table: it flips up from lying flat (up 0 to 1), leans back a little, shows the
 *  back leg of its fold and throws its shadow on the table. (x, y) = the middle of its foot. Children are drawn in
 *  the card's own space, origin at its top left.
 *  <StandCard x={1520} y={950} w={640} h={330} up={back(seg(f, t, t + 12), 1.7)}><Txt x={320} y={100} size={64} face="cb" anchor="middle">buys what</Txt></StandCard> */
export const StandCard: React.FC<{x: number; y: number; w: number; h: number; up?: number; rot?: number; stripe?: string; seed?: number; children?: React.ReactNode}> = ({x, y, w, h, up = 1, rot = 0, stripe = BLUE, seed = 5, children}) => {
  const lean = 10;
  const j = (i: number) => rs(seed, i) * 1.8;
  const face = `${-w / 2 + j(1)},${j(2) * 0.3} ${j(9) * 9},${0.8} ${w / 2 + j(3)},${j(4) * 0.3} ${w / 2 - lean * 0.5 + j(13)},${-h * 0.5} ${w / 2 - lean + j(5)},${-h + j(6)} ${j(11) * 9},${-h + j(12)} ${-w / 2 + lean + j(7)},${-h + j(8)} ${-w / 2 + lean * 0.5 + j(14)},${-h * 0.52}`;
  const u = Math.max(0.001, up);
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      <polygon points={`${-w / 2 + 14},2 ${w / 2 + 10},2 ${w / 2 + 120},${-h * 0.3 * u} ${-w / 2 + 130},${-h * 0.3 * u}`} fill={NAVY} opacity={0.2 * Math.min(1, u)} filter="url(#b-soft2)" />
      <Contact x={4} y={2} w={w * 1.0} h={6} a={0.4 * Math.min(1, u)} />
      <g transform={`rotate(${rot.toFixed(3)}) scale(1 ${u.toFixed(4)})`}>
        <polygon points={`${w / 2 - 3},0 ${w / 2 + 22},-12 ${w / 2 - lean + 15},${-h + 4} ${w / 2 - lean},${-h}`} fill={mix(PAPER, SLATE, 0.42)} />
        <g style={{filter: lift(3, 0.32)}}>
          <polygon points={face} fill={PAPER} />
        </g>
        <g style={{filter: lift(1, 0.3)}}>
          <polygon points={`${-w / 2 + lean * 0.93},${-h + 22 + j(15) * 0.5} ${w / 2 - lean * 0.93},${-h + 22 + j(16) * 0.5} ${w / 2 - lean + j(5)},${-h + j(6)} ${j(11) * 9},${-h + j(12)} ${-w / 2 + lean + j(7)},${-h + j(8)}`} fill={stripe} />
        </g>
        <g transform={`translate(${-w / 2} ${-h})`}>{children}</g>
        <polygon points={face} {...GR} opacity={0.2} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------------------------------------------ price tag
/** A luggage-style tag on a string: a damped pendulum. (x, y) = the pin the string hangs from (put it above the
 *  frame), len = the string's length at rest, at = the frame it drops in, a0 = the angle it is let go at (degrees).
 *  Children are drawn in the tag's own space: origin at the eyelet, the tag runs from x -w/2 to w/2 and y -36 to h-36.
 *  <PriceTag x={1690} y={-30} len={170} f={f} at={F('prices went up')}><Txt x={0} y={88} size={64} face="cb" anchor="middle">prices</Txt></PriceTag> */
export const PriceTag: React.FC<{x: number; y: number; len?: number; f: number; at: number; out?: number; a0?: number; w?: number; h?: number; period?: number; paper?: string; children?: React.ReactNode}> = ({x, y, len = 170, f, at, out, a0 = -10, w = 322, h = 334, period = 33, paper = PAPER, children}) => {
  const t = f - at;
  if (t < 0) return null;
  // it leaves the way it came: drawn up on its string and out of the top of the frame (14 frames)
  const away = out === undefined ? 0 : ei(seg(f, out, out + 14));
  if (away >= 1) return null;
  const up = away * (Math.max(0, y) + len + h + 60);
  // the string swings; the tag on its end follows a beat later and a little further
  const th = pendulum(t, a0, period), ph = pendulum(t - 1.6, a0, period) * 1.1;
  const L = len * back(seg(t, 0, 11), 1.1) - 2 * len * (1 - eo(seg(t, 0, 9)));
  const hx = x + L * Math.sin((th * Math.PI) / 180), hy = y + L * Math.cos((th * Math.PI) / 180);
  const a = w / 2, sh = 48;
  const pts = `${-a + sh - 6},-36 ${-a * 0.25},-37.5 ${a - sh + 6},-35 ${a},12 ${a + 1.5},${h * 0.45} ${a},${h - 38} ${a * 0.12},${h - 36.5} ${-a},${h - 38} ${-a - 1.5},${h * 0.42} ${-a},13`;
  return (
    <g transform={up ? `translate(0 ${(-up).toFixed(2)})` : undefined}>
      <line x1={x} y1={y} x2={hx} y2={hy} stroke={tint(NAVY, 0.45)} strokeWidth={4} strokeLinecap="round" />
      <g transform={`translate(${hx.toFixed(2)} ${hy.toFixed(2)}) rotate(${(-ph).toFixed(3)})`}>
        <g style={{filter: lift(5.5, 0.32)}}>
          <polygon points={pts} fill={paper} />
          <polygon points={pts} {...GR} opacity={0.2} />
        </g>
        {/* the eyelet: a ring of blue paper and the hole through it */}
        <g style={{filter: lift(1.2, 0.32)}}>
          <circle r={19} fill={tint(BLUE, 0.35)} />
        </g>
        <circle r={8} fill={mix(NAVY, BLUE, 0.2)} />
        {children}
      </g>
    </g>
  );
};

// --------------------------------------------------------------------------------------------- the magnifying glass
const ring = (ro: number, ri: number) => `M ${-ro} 0 A ${ro} ${ro} 0 1 0 ${ro} 0 A ${ro} ${ro} 0 1 0 ${-ro} 0 Z M ${-ri} 0 A ${ri} ${ri} 0 1 0 ${ri} 0 A ${ri} ${ri} 0 1 0 ${-ri} 0 Z`;
// a band of an annulus between two angles (degrees, clockwise from 12 o'clock)
const arcBand = (ro: number, ri: number, a0: number, a1: number) => {
  const p = (r: number, a: number) => `${(r * Math.sin((a * Math.PI) / 180)).toFixed(2)} ${(-r * Math.cos((a * Math.PI) / 180)).toFixed(2)}`;
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M ${p(ro, a0)} A ${ro} ${ro} 0 ${big} 1 ${p(ro, a1)} L ${p(ri, a1)} A ${ri} ${ri} 0 ${big} 0 ${p(ri, a0)} Z`;
};
/** The rim and handle of the glass: layered and tinted like the bundles. A navy outer ring, a blue-tinted ring laid
 *  on it, a pale inner bevel, a lit edge to the upper left and a shaded one to the lower right, each sheet with its
 *  own short shadow; a banded handle built the same way. What shows inside the lens is not drawn here (see Glass).
 *  It is held well above the table, so its shadow is the longest in the scene. */
export const GlassRim: React.FC<{x: number; y: number; r: number; handle?: number}> = ({x, y, r, handle = 45}) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} style={{filter: lift(11, 0.3)}}>
    <g transform={`rotate(${handle.toFixed(3)})`}>
      {/* the ferrule: a pale collar with two rules and a shaded lower edge */}
      <rect x={r + 14} y={-22} width={72} height={44} rx={5} fill={tint(SLATE, 0.45)} />
      <rect x={r + 14} y={-22} width={72} height={5} rx={2.5} fill={WHITE} opacity={0.55} />
      <rect x={r + 14} y={12} width={72} height={10} rx={4} fill={mix(tint(SLATE, 0.45), NAVY, 0.28)} />
      <rect x={r + 34} y={-22} width={3} height={44} fill={mix(tint(SLATE, 0.45), NAVY, 0.3)} />
      <rect x={r + 46} y={-22} width={3} height={44} fill={mix(tint(SLATE, 0.45), NAVY, 0.3)} />
      {/* the grip: three sheets (shade, body, a lighter face), a yellow band, and its grain */}
      <rect x={r + 63.5} y={-29} width={210} height={62} rx={31} fill={NAVY} opacity={0.35} />
      <rect x={r + 62} y={-31} width={210} height={62} rx={31} fill={NAVY} />
      <rect x={r + 66} y={-31} width={202} height={46} rx={23} fill={mix(NAVY, SLATE, 0.16)} />
      <rect x={r + 106} y={-24} width={150} height={15} rx={7.5} fill={mix(NAVY, SLATE, 0.36)} />
      <rect x={r + 112} y={-22} width={96} height={3.2} rx={1.6} fill={WHITE} opacity={0.32} />
      <rect x={r + 86.5} y={-31} width={18} height={62} fill={NAVY} opacity={0.4} />
      <rect x={r + 84} y={-31} width={18} height={62} fill={HI} />
      <rect x={r + 84} y={15} width={18} height={16} fill={mix(HI, NAVY, 0.28)} />
      <rect x={r + 84} y={-31} width={18} height={5} fill={tint(HI, 0.55)} />
      <rect x={r + 62} y={-31} width={210} height={62} rx={31} {...GRL} opacity={0.1} />
    </g>
    {/* the rim: each ring a sheet lying on the one below, with the short shadow it throws down and to the right */}
    <path d={ring(r + 26, r)} fill={NAVY} fillRule="evenodd" />
    <path d={ring(r + 20.5, r + 4)} fill={NAVY} fillRule="evenodd" opacity={0.5} transform="translate(1 1.8)" />
    <path d={ring(r + 20, r + 5)} fill={mix(NAVY, BLUE, 0.46)} fillRule="evenodd" />
    {/* a second tinted sheet on the rim: a narrower, paler blue band lying on the first, with its own short shadow */}
    <path d={ring(r + 16.5, r + 9)} fill={NAVY} fillRule="evenodd" opacity={0.35} transform="translate(0.8 1.4)" />
    <path d={ring(r + 16, r + 9.5)} fill={mix(NAVY, BLUE, 0.68)} fillRule="evenodd" />
    <path d={ring(r + 9, r)} fill={NAVY} fillRule="evenodd" opacity={0.45} transform="translate(0.8 1.5)" />
    <path d={ring(r + 8, r)} fill={tint(SLATE, 0.5)} fillRule="evenodd" />
    {/* lit from the upper left, in shade to the lower right */}
    <path d={arcBand(r + 26, r + 22.5, -80, 10)} fill={WHITE} opacity={0.3} />
    <path d={arcBand(r + 20, r + 17.5, -70, 0)} fill={WHITE} opacity={0.24} />
    <path d={arcBand(r + 8, r + 5.5, -75, 5)} fill={WHITE} opacity={0.7} />
    <path d={arcBand(r + 8, r, 95, 190)} fill={NAVY} opacity={0.22} />
    <path d={arcBand(r + 20, r + 8, 100, 185)} fill={NAVY} opacity={0.3} />
    <path d={ring(r + 26, r + 8)} {...GRL} fillRule="evenodd" opacity={0.1} />
    <path d={ring(r + 8, r)} {...GR} fillRule="evenodd" opacity={0.16} />
    {/* the shadow the rim throws onto the glass, and a cut-paper glint */}
    <path d={arcBand(r, r - 7, -100, 30)} fill={NAVY} opacity={0.1} />
    <path d={`M ${-r * 0.8} ${-r * 0.32} A ${r * 0.86} ${r * 0.86} 0 0 1 ${-r * 0.32} ${-r * 0.8} L ${-r * 0.29} ${-r * 0.72} A ${r * 0.78} ${r * 0.78} 0 0 0 ${-r * 0.72} ${-r * 0.29} Z`} fill={WHITE} opacity={0.6} />
  </g>
);

/** a tower as the glass needs it: what worldAt() gives for state.cash or state.invested fits */
export type GlassTower = {x: number; band: string; placed: Placed[]; pounds: number};
/** where a screen point appears through a lens at (gx, gy) that magnifies `mag` times */
export const through = (gx: number, gy: number, mag: number, px: number, py: number) => ({x: gx + mag * (px - gx), y: gy + mag * (py - gy)});

/** The magnifying glass, and what it shows: the world behind it (wall, table, the tower and its tent card), drawn
 *  again 1.15 times the size inside the lens under a faint blue tint, so it reads as glass wherever it is, also
 *  while it travels in. The top of the tower is punched out down to what the money REALLY buys (`real`, in pounds
 *  of the start): the bundles go one at a time from the top, `gap` frames apart, from frame `drain`, each bursting
 *  into scraps of its own paper.
 *  Screen space: (x, y) = the middle of the lens on screen, cam = the camera the tower is being seen through.
 *  `tent` = the word and stripe of the tower's tent card (null for none). `inside` = extra things to show through
 *  the lens, in screen space (a start line, a bracket): they are magnified.
 *  <Glass x={668} y={480} f={f} cam={cam} tower={w.cash} real={REAL.cash} drain={F('it now buys')} /> */
export const Glass: React.FC<{x: number; y: number; r?: number; handle?: number; f: number; cam: Cam; tower: GlassTower; tent?: {text: string; stripe: string} | null; real?: number; drain?: number; gap?: number; mag?: number; inside?: React.ReactNode; over?: React.ReactNode}> = ({x, y, r = 244, handle = 45, f, cam, tower, tent, real, drain, gap = 6.5, mag = 1.15, inside, over}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const st = STOCK(tower.band);
  const rest = tower.placed.filter((b) => !b.air);
  // what comes out, from the top down: whole pieces, then the top of the last one
  const out: {b: Placed; take: number; at: number}[] = [];
  if (real !== undefined && drain !== undefined) {
    let left = (tower.pounds - real) / 10000;
    for (let i = rest.length - 1, j = 0; i >= 0 && left > 1e-6; i--, j++) {
      const take = Math.min(rest[i].frac, left);
      out.push({b: rest[i], take, at: drain + gap * j});
      left -= take;
    }
  }
  const started = out.length > 0 && f >= out[0].at;
  return (
    <g>
      <clipPath id={`lens${id}`}>
        <circle cx={x} cy={y} r={r} />
      </clipPath>
      <g clipPath={`url(#lens${id})`}>
        {/* the lens shows the world itself, magnified: the board, the wall's grain, the table, the tower's shadow */}
        <circle cx={x} cy={y} r={r} fill={BOARD} />
        <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${mag}) translate(${(-x).toFixed(2)} ${(-y).toFixed(2)})`}>
          <g transform={camT(cam)}>
            <Wall />
            <Table yTop={TABLE_TOP} />
            <Contact x={tower.x + 6} y={BASE + 2} w={226} />
            <g transform={`translate(${tower.x} ${BASE})`}>
              {/* the holes first, then what is still solid on top of them */}
              {out.map((o) => (f >= o.at ? <Hollow key={`h${o.b.k}`} x={o.b.x} y={o.b.y} frac={o.b.frac} from={o.b.frac - o.take} top={!o.b.covered} rot={o.b.rot} /> : null))}
              {rest.map((b) => {
                const o = out.find((q) => q.b === b);
                // inside the glass only the untouched tower shows its top note: once bundles start to go, the
                // cut-outs behind must stay in view all the way down to the solid top
                const bare = !b.covered && !started;
                if (!o) return <Bundle key={b.k} x={b.x} y={b.y} frac={b.frac} band={tower.band} rot={b.rot} seed={b.seed} top={bare} />;
                const t = f - o.at;
                const up = 6 * eo(cl(t / 2.5));
                const keep = b.frac - o.take;
                return (
                  <React.Fragment key={b.k}>
                    {keep > 1e-6 && t >= 0 ? <Bundle x={b.x} y={b.y} frac={keep} band={tower.band} rot={b.rot} seed={b.seed} top={false} /> : null}
                    {t < 0 ? <Bundle x={b.x} y={b.y} frac={b.frac} band={tower.band} rot={b.rot} seed={b.seed} top={bare} /> : null}
                    {t >= 0 && t < 2.5 ? <Bundle x={b.x} y={b.y - keep * BH - up} frac={o.take} band={tower.band} rot={b.rot} seed={b.seed + 1} cast={0} top={false} /> : null}
                  </React.Fragment>
                );
              })}
              {/* each one bursts into scraps of its own paper, which fall away down the glass */}
              {out.flatMap((o) => {
                const t = f - (o.at + 2.5);
                if (t < 0 || t > 30) return [];
                const n = o.take > 0.5 ? 11 : 5;
                return Array.from({length: n}, (_, i) => {
                  const sd = o.b.slot * 20 + i;
                  const x0 = o.b.x + rs(41, sd) * (BW / 2 - 8), y0 = o.b.y - (o.b.frac - o.take / 2) * BH - 6;
                  const w = 5.4 + rnd(44, sd) * 1.8, h = 2.8 + rnd(45, sd) * 1.6;
                  const col = i % 4 === 0 ? tower.band : i % 4 === 2 ? st.alt : i % 4 === 1 ? st.face : st.top;
                  return (
                    <g key={`${o.b.k}-${i}`} transform={`translate(${(x0 + rs(42, sd) * 3.6 * t).toFixed(2)} ${(y0 - (1.5 + 3 * rnd(46, sd)) * t + 0.42 * t * t).toFixed(2)}) rotate(${(rs(43, sd) * 34 * t).toFixed(1)})`}>
                      <rect x={-w / 2 + 0.5} y={-h / 2 + 0.8} width={w} height={h} fill={NAVY} opacity={0.22} />
                      <polygon points={`${-w / 2},${-h / 2} ${w / 2},${-h / 2 + 0.5} ${w / 2 - 0.7},${h / 2} ${-w / 2 + 0.4},${h / 2 - 0.4}`} fill={col} />
                    </g>
                  );
                });
              })}
            </g>
            {tent !== null ? <TentCard x={tower.x} y={tentY(cam.s)} k={tentK(cam.s)} text={tent?.text ?? (tower.band === GREEN ? 'INVESTED' : 'IN CASH')} stripe={tent?.stripe ?? tower.band} rot={0.45 * Math.sin((2 * Math.PI * f) / 53)} seed={3} /> : null}
          </g>
          {inside}
        </g>
        {/* the glass itself: a faint blue tint over what it shows */}
        <circle cx={x} cy={y} r={r} fill={BLUE} opacity={0.11} />
        {over}
      </g>
      <GlassRim x={x} y={y} r={r} handle={handle} />
    </g>
  );
};
/** how many frames a Glass takes to punch a tower down to `real` (for cueing what follows) */
export const drainFrames = (pounds: number, real: number, gap = 6.5) => Math.ceil((pounds - real) / 10000 + 0.999) * gap + 3;

// ---------------------------------------------------------------------------------------------------------- phone
/** the size of the screen area children are drawn in, for a phone of w by h */
export const phoneScreen = (w = 400, h = 800) => ({w: w - 32, h: h - 32});
/** A paper phone standing on the table on a folded card stand. The body is built like the bundles: a slab of
 *  stacked, tinted sheets with its edge showing to the right and below, a lit upper-left edge, a bezel laid on it
 *  and the screen set into it (a LIGHT sheet, with the shadow of the bezel falling onto it). (x, y) = the middle of
 *  its foot. Children are the screen's content, in the screen's own space: origin at its top left, size
 *  phoneScreen(w, h), clipped to the screen.
 *  <Phone x={930} y={1022} rot={-3} f={f}><Txt x={28} y={88} size={37} face="i7">Your investments</Txt></Phone> */
export const Phone: React.FC<{x: number; y: number; w?: number; h?: number; rot?: number; f?: number; stand?: boolean; children?: React.ReactNode}> = ({x, y, w = 400, h = 800, rot = -3, f = 0, stand = true, children}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const R = w * 0.135;
  const body = (dx: number, dy: number, fill: string, key?: React.Key, inset = 0, op?: number) => <rect key={key} x={-w / 2 + dx + inset} y={-h + dy + inset} width={w - 2 * inset} height={h - 2 * inset} rx={R - inset} fill={fill} opacity={op} />;
  const sx = -w / 2 + 16, sy = -h + 16, sw = w - 32, sh = h - 32, sr = R - 14;
  return (
    <g>
      <Contact x={x + 30} y={y + 2} w={w * 1.25} h={13} a={0.4} />
      <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(rot + 0.12 * Math.sin((2 * Math.PI * f) / 47)).toFixed(4)})`}>
        {stand ? (
          <>
            {/* the stand: a folded card behind, and its shadow on the table */}
            <polygon points={`${w * 0.375},-40 ${w * 1.3},-30 ${w * 1.175},4 ${w * 0.3},4`} fill={NAVY} opacity={0.2} filter="url(#b-soft2)" />
            <g style={{filter: lift(3, 0.3)}}>
              <polygon points={`${w * 0.2},${-h * 0.625} ${w * 0.75},0 ${w * 0.325},0`} fill={mix(tint(SLATE, 0.45), NAVY, 0.08)} />
              <polygon points={`${w * 0.2},${-h * 0.625} ${w * 0.75},0 ${w * 0.66},0`} fill={mix(tint(SLATE, 0.45), NAVY, 0.22)} />
            </g>
          </>
        ) : null}
        {/* the slab: the edges of the sheets under the face, stepping down and to the right */}
        <g style={{filter: lift(9, 0.34)}}>
          {body(7, 6.5, mix(NAVY, SLATE, 0.1), 'e3')}
          {body(5, 4.6, mix(NAVY, SLATE, 0.42), 'e2')}
          {body(2.8, 2.6, mix(NAVY, SLATE, 0.22), 'e1')}
          {body(0, 0, NAVY, 'face')}
        </g>
        {/* the lit upper-left edge of the face, then the bezel and the well the screen sits in */}
        {body(0, 0, mix(NAVY, SLATE, 0.5), 'lit', 0)}
        {body(1.6, 1.8, NAVY, 'face2', 0.4)}
        {/* a second, tinted sheet: the blue-navy bezel, with the short shadow it throws on the face and its lit edge */}
        {body(1, 1.6, mix(NAVY, SLATE, 0.05), 'bezelShade', 3.4, 0.9)}
        {body(0, 0, mix(NAVY, BLUE, 0.4), 'bezel', 4)}
        {body(1.2, 1.4, mix(NAVY, BLUE, 0.26), 'bezel2', 5.2)}
        {body(0.8, 1.2, NAVY, 'well', 10.5)}
        {body(0, 0, 'url(#b-grl)', 'grain', 0, 0.1)}
        {/* the side button: two sheets */}
        <rect x={w / 2 + 2} y={-h + h * 0.21} width={8} height={h * 0.105} rx={2.5} fill={mix(NAVY, SLATE, 0.18)} />
        <rect x={w / 2 + 1} y={-h + h * 0.21} width={5.5} height={h * 0.105 - 3} rx={2.5} fill={mix(NAVY, SLATE, 0.48)} />
        {/* the screen: a light sheet set into the body */}
        <clipPath id={`scr${id}`}>
          <rect x={sx} y={sy} width={sw} height={sh} rx={sr} />
        </clipPath>
        <rect x={sx} y={sy} width={sw} height={sh} rx={sr} fill={SCREEN} />
        <g clipPath={`url(#scr${id})`}>
          <g transform={`translate(${sx} ${sy})`}>{children}</g>
          <rect x={sx} y={sy} width={sw} height={sh} {...GR} opacity={0.12} />
          {/* the bezel stands proud of the screen: its shadow falls along the screen's top and left edges */}
          <rect x={sx} y={sy} width={sw} height={11} fill="url(#b-cast)" opacity={0.5} />
          <rect x={sx} y={sy} width={9} height={sh} fill="url(#b-castx)" opacity={0.5} />
        </g>
        {/* and the lit lower lip of the well */}
        <path d={`M ${sx + sr} ${sy + sh + 0.4} H ${sx + sw - sr}`} stroke={WHITE} strokeWidth={1.2} opacity={0.35} fill="none" />
        <rect x={-w * 0.115} y={-h + 30} width={w * 0.23} height={18} rx={9} fill={NAVY} />
        <rect x={-w * 0.115 + 1} y={-h + 44.5} width={w * 0.23 - 2} height={2} rx={1} fill={WHITE} opacity={0.25} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------- stamps
const sealPts = (r: number, n = 18, dent = 0.09) => Array.from({length: n * 2}, (_, i) => {
  const a = (Math.PI * i) / n, rr = r * (i % 2 ? 1 - dent : 1);
  return `${(rr * Math.sin(a)).toFixed(2)},${(-rr * Math.cos(a)).toFixed(2)}`;
}).join(' ');
/** One "CASH LOOKED SMART" stamp: a blue paper seal with a white tick. t = frames since it landed (negative while
 *  it is on its way). Six frames before the hit its shadow gathers on the slot; four frames before, the seal comes
 *  in from beyond the card's top right corner on a short arc, smeared along its path; it squashes flat on the hit
 *  and rings once. At rest for t > 12. (x, y) = its centre at rest.
 *  <Stamp x={0} y={0} r={30} t={f - at} /> */
export const STAMP_IN = 6;
export const Stamp: React.FC<{x: number; y: number; r?: number; t: number; seed?: number; color?: string}> = ({x, y, r = 30, t, seed = 1, color = BLUE}) => {
  if (t < -STAMP_IN) return null;
  const air = t < 0;
  const FLY = 4;
  // the shadow that gathers where it is about to land
  const gather = air ? cl((t + STAMP_IN) / STAMP_IN) : 1;
  const shadow = air ? <ellipse cx={x + 3 * (1 - gather)} cy={y + 5 * (1 - gather)} rx={r * (1.55 - 0.5 * gather)} ry={r * (1.45 - 0.45 * gather)} fill={NAVY} opacity={0.08 + 0.2 * gather} filter="url(#b-soft3)" /> : null;
  if (t < -FLY) return shadow;
  const u = air ? 1 + t / FLY : 1;
  // the arc: in from the upper right, dropping faster as it comes
  const ox = air ? r * 6.2 * (1 - u) : 0, oy = air ? -r * 8.4 * (1 - u * u) : 0;
  const sc = air ? lerp(1.28, 1.05, u) : 1 + 0.16 * Math.exp(-t / 1.6) * Math.cos((Math.PI * t) / 2.2) * (t < 9 ? 1 : 0);
  const tilt = -7 + rs(seed, 1) * 5;
  const rot = air ? tilt + 16 * (1 - u) : tilt + 3.5 * kick(t, 9, 0.3);
  // the direction it is travelling in, for the smear (which runs along the group's own vertical)
  const dir = air ? (Math.atan2(r * 16.8 * u, -r * 6.2) * 180) / Math.PI - 90 : 0;
  return (
    <g>
      {shadow}
      <g transform={`translate(${(x + ox).toFixed(2)} ${(y + oy).toFixed(2)}) rotate(${dir.toFixed(2)})`} filter={air ? `url(#b-mb${u < 0.5 ? 1 : 2})` : undefined}>
        <g transform={`rotate(${(rot - dir).toFixed(3)}) scale(${sc.toFixed(4)})`}>
          <g style={{filter: lift(air ? 7 * (1 - u) + 2 : 2, 0.36)}}>
            <polygon points={sealPts(r)} fill={color} />
            <polygon points={sealPts(r)} {...GR} opacity={0.2} />
          </g>
          <circle r={r * 0.74} fill={NAVY} opacity={0.22} transform="translate(0.7 1.2)" />
          <circle r={r * 0.74} fill={mix(color, WHITE, 0.22)} />
          <circle r={r * 0.62} fill={color} />
          {/* the tick: a piece of white paper */}
          <polygon points={`${-r * 0.36},${r * 0.02} ${-r * 0.22},${-r * 0.12} ${-r * 0.08},${r * 0.1} ${r * 0.28},${-r * 0.3} ${r * 0.4},${-r * 0.16} ${-r * 0.07},${r * 0.36}`} fill={NAVY} opacity={0.3} transform="translate(0.8 1.4)" />
          <polygon points={`${-r * 0.36},${r * 0.02} ${-r * 0.22},${-r * 0.12} ${-r * 0.08},${r * 0.1} ${r * 0.28},${-r * 0.3} ${r * 0.4},${-r * 0.16} ${-r * 0.07},${r * 0.36}`} fill={WHITE} />
        </g>
      </g>
    </g>
  );
};

/** the card's own size (its heading is 28 of its units, its handwritten years 30) and the x of its three slots */
export const STAMP_CARD = {w: 344, h: 168};
export const STAMP_SLOTS = [-104, 0, 104];
/** Where World pins the card on the SCREEN in every pair shot: its top left corner and its scale. 550 x 269 px,
 *  the heading 45 px, the years 48 px, each slot 96 px across. It is cash's scorecard: it sits over the cash tower. */
export const CARD_PLACE = {x: 48, y: 36, k: 1.6};
/** the screen point of a point of the world's card given in the card's own units from its centre (for a section's
 *  guest on the card: a swipe under the heading, a ring round a stamp): cardPoint(STAMP_SLOTS[1], 0) = slot 2 */
export const cardPoint = (ux: number, uy: number) => ({x: CARD_PLACE.x + (STAMP_CARD.w / 2 + ux) * CARD_PLACE.k, y: CARD_PLACE.y + (STAMP_CARD.h / 2 + uy) * CARD_PLACE.k});
/** the card has dropped in, swung and been pinned this many frames after `at` */
export const CARD_IN = 24;
/** The three-slot stamp card: a cream card that hangs on two strings, "CASH LOOKED SMART", three punched slots. Each
 *  slot takes a Stamp when its frame comes, and its year is written by the hit (it is there on the impact frame).
 *  (x, y) = its centre; k = its scale. at = the frame it drops in (on its strings from above, swings twice, and a
 *  pin is pressed into its top edge); off = the frame it is taken down (the pin goes, one string lets go, it swings
 *  down on the other and falls; gone 30 frames later); stamps = the frame each stamp lands (null = not yet).
 *  drop / fall = how far (own units) it comes down from and falls to: the defaults clear a 1080 frame at any k.
 *  World draws the world's own card from worldAt(), pinned top left. Draw another for the CARD insert:
 *  <StampCard x={960} y={520} k={2.6} f={f} at={CUT - 40} stamps={w.card.stamps} /> */
export const StampCard: React.FC<{x: number; y: number; k?: number; f: number; at?: number | null; off?: number | null; stamps: (number | null)[]; years?: (string | null)[]; seed?: number; drop?: number; fall?: number}> = ({x, y, k = 1, f, at = -1e9, off = null, stamps, years = ['2018', '2020', '2022'], seed = 17, drop, fall}) => {
  if (at === null || f < at) return null;
  const {w, h} = STAMP_CARD;
  const t = f - at, u = off === null ? -1 : f - off;
  if (u >= 30) return null;
  const dropFrom = drop ?? 1200 / k, fallTo = fall ?? 1250 / k;
  // it comes down on its strings with a little overshoot, then swings twice (nearly a sideways shift: the
  // strings are long) before the pin holds it
  const dy = -dropFrom * (1 - back(seg(t, 0, 11), 1.15));
  const sway = t < 60 ? 15 * Math.exp(-Math.max(0, t - 9) / 6.5) * Math.cos((2 * Math.PI * (t - 9)) / 15) * seg(t, 2, 9) : 0;
  // every stamp that lands knocks the card on its pin
  const knock = stamps.reduce((a: number, st) => (st === null || f < st ? a : a + 1.5 * kick(f - st, 10, 0.24)), 0);
  const rot = -0.8 + 2.4 * kick(t - 9, 15, 0.13) + knock + 0.3 * Math.sin((2 * Math.PI * f) / 91);
  const pts = cut(-w / 2, -h / 2, w, h, seed, 2);
  const hole = {l: {x: -w / 2 + 30, y: -h / 2 + 11}, r: {x: w / 2 - 30, y: -h / 2 + 11}};
  // taken down: the right-hand string lets go on frame 2, the card swings down about the left-hand hole, and on
  // frame 15 that string lets go too
  const hinge = u >= 2 ? 78 * (1 - Math.exp(-(u - 2) / 4.2) * Math.cos((2 * Math.PI * (u - 2)) / 21)) + Math.max(0, u - 15) * 2.4 : 0;
  const drop2 = u > 15 ? (fallTo * (u - 15) * (u - 15)) / 196 : 0;
  const string = (hx: number, hy: number, free: number) => {
    // free = frames since this string let go (negative while it holds): the loose end whips up out of the frame
    const y1 = free < 0 ? hy : hy - 170 * free - 16 * free * free;
    return y1 < -dropFrom - 200 ? null : <line x1={hx + (free > 0 ? 5 * Math.sin(free * 1.3) : 0)} y1={y1} x2={hx} y2={-h / 2 - dropFrom - 260} stroke={tint(SLATE, 0.15)} strokeWidth={2.6} strokeLinecap="round" />;
  };
  const pinT = t - (CARD_IN - 5);
  const pin = (() => {
    if (pinT < -4 || u >= 7) return null;
    // the pin comes in from the upper right on a short arc and is pressed home; taken out, it goes back the same way
    const q = u >= 0 ? 1 - u / 7 : pinT < 0 ? 1 + pinT / 4 : 1;
    const sc = pinT >= 0 && u < 0 ? 1 + 0.25 * Math.exp(-pinT / 1.5) * Math.cos((Math.PI * pinT) / 2.2) : lerp(1.5, 1, q);
    return (
      <g transform={`translate(${(70 * (1 - q)).toFixed(2)} ${(-h / 2 + 9 - 120 * (1 - q * q)).toFixed(2)}) scale(${sc.toFixed(4)})`} style={{filter: lift(2.2 + 6 * (1 - q), 0.4)}}>
        <circle r={7.2} fill={NAVY} />
        <circle cx={-1.8} cy={-1.8} r={2.7} fill={mix(NAVY, SLATE, 0.5)} />
      </g>
    );
  })();
  return (
    <g transform={`translate(${(x + sway * k).toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(4)})`}>
      <g transform={`translate(0 ${(dy + drop2).toFixed(2)}) rotate(${rot.toFixed(3)} 0 ${-h / 2 + 9})`}>
        <g style={{filter: lift(1, 0.26)}}>
          {string(hole.l.x, hole.l.y, u - 15)}
          {string(hole.r.x, hole.r.y, u - 2)}
        </g>
        <g transform={hinge ? `rotate(${hinge.toFixed(3)} ${hole.l.x} ${hole.l.y})` : undefined}>
          <g style={{filter: lift(3.4, 0.34)}}>
            <polygon points={pts} fill={PAPER} />
            <polygon points={pts} {...GR} opacity={0.2} />
          </g>
          {/* a second sheet: the paler panel the slots are punched in, with its own short shadow */}
          <g style={{filter: lift(0.8, 0.22)}}>
            <polygon points={cut(-w / 2 + 12, -34, w - 24, 68, seed + 9, 1.2)} fill={tint(HI, 0.93)} />
          </g>
          {/* the two punched holes the strings go through */}
          <circle cx={hole.l.x} cy={hole.l.y} r={4.2} fill={mix(PAPER, NAVY, 0.5)} />
          <circle cx={hole.r.x} cy={hole.r.y} r={4.2} fill={mix(PAPER, NAVY, 0.5)} />
          <Txt x={0} y={-h / 2 + 43} size={28} anchor="middle" ls={0.9}>
            CASH LOOKED SMART
          </Txt>
          {STAMP_SLOTS.map((sx, i) => {
            const st = stamps[i];
            const yr = years[i];
            // the year is written by the hit: there on the impact frame, squashed for that one frame
            const q = st === null ? 0 : f - st;
            const sq = q < 1 ? 0.72 : q < 2 ? 1.1 : 1;
            return (
              <g key={i}>
                {/* the slot: a hole punched in the card, the shadow of its upper left edge falling into it */}
                <circle cx={sx} cy={0} r={29} fill={tint(SLATE, 0.72)} />
                <path d={`M ${sx - 29} 0 A 29 29 0 0 1 ${sx + 20.5} -20.5 A 33 33 0 0 0 ${sx - 24} 14 Z`} fill={NAVY} opacity={0.2} />
                <path d={`M ${sx - 20.5} 20.5 A 29 29 0 0 0 ${sx + 29} 0 A 31 31 0 0 1 ${sx - 19} 22 Z`} fill={WHITE} opacity={0.7} />
                {st !== null && yr && f >= st ? (
                  <g transform={`translate(0 64) scale(1 ${sq}) translate(0 -64)`}>
                    <Txt x={sx} y={64} size={30} face="cb" anchor="middle">
                      {yr}
                    </Txt>
                  </g>
                ) : null}
              </g>
            );
          })}
          {STAMP_SLOTS.map((sx, i) => (stamps[i] === null ? null : <Stamp key={i} x={sx} y={0} r={31} t={f - (stamps[i] as number)} seed={seed + i} />))}
        </g>
        {pin}
      </g>
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ pointer, rule, bracket
/** A hand-cut paper arrow from (x0, y0) to (x1, y1): it grows from its tail (p 0 to 1). Green for a gain, red only
 *  for a loss or a fee, navy otherwise. <Arrow x0={1270} y0={275} x1={1240} y1={275} color={GREEN} p={eo(seg(f, t, t + 6))} /> */
export const Arrow: React.FC<{x0: number; y0: number; x1: number; y1: number; color?: string; p?: number; th?: number; head?: number; seed?: number}> = ({x0, y0, x1, y1, color = NAVY, p = 1, th = 9, head = 26, seed = 2}) => {
  if (p <= 0) return null;
  const q = cl(p);
  const len = Math.hypot(x1 - x0, y1 - y0) * q;
  if (len < 2) return null;
  const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  const hd = Math.min(head, len * 0.7), j = (i: number) => rs(seed, i) * 0.9;
  const pts = `0,${-th / 2 + j(1)} ${len - hd},${-th / 2 + j(2)} ${len - hd - 2},${-hd * 0.62 + j(3)} ${len},${j(4) * 0.5} ${len - hd - 2},${hd * 0.62 + j(5)} ${len - hd},${th / 2 + j(6)} 0,${th / 2 + j(7)}`;
  return (
    <g transform={`translate(${x0.toFixed(2)} ${y0.toFixed(2)}) rotate(${ang.toFixed(3)})`} style={{filter: lift(2, 0.34)}}>
      <polygon points={pts} fill={color} />
    </g>
  );
};

/** A thin strip of paper laid across: a level line (where it started). Unrolled left to right (p 0 to 1).
 *  <Rule x0={60} x1={896} y={420} p={eio(seg(f, t, t + 14))} /> */
export const Rule: React.FC<{x0: number; x1: number; y: number; p?: number; color?: string; th?: number; seed?: number}> = ({x0, x1, y, p = 1, color = NAVY, th = 7.2, seed = 9}) => {
  if (p <= 0) return null;
  const xe = x0 + (x1 - x0) * cl(p);
  const n = Math.max(1, Math.round(Math.abs(xe - x0) / 90));
  const top: string[] = [], bot: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, xe, i / n);
    top.push(`${x.toFixed(1)},${(y - th / 2 + rs(seed, i) * 0.8).toFixed(2)}`);
    bot.unshift(`${x.toFixed(1)},${(y + th / 2 + rs(seed + 1, i) * 0.8).toFixed(2)}`);
  }
  return (
    <g style={{filter: lift(2.2, 0.36)}}>
      <polygon points={[...top, ...bot].join(' ')} fill={color} />
    </g>
  );
};

/** A paper bracket down the right-hand side of a span, from y0 to y1 at x: red for a loss, green for a gain.
 *  It is drawn top to bottom (p 0 to 1); tick = the length of its leader. <Bracket x={872} y0={412} y1={530} p={p} /> */
export const Bracket: React.FC<{x: number; y0: number; y1: number; color?: string; p?: number; tick?: number}> = ({x, y0, y1, color = RED, p = 1, tick = 0}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (p <= 0) return null;
  const ym = (y0 + y1) / 2;
  return (
    <g>
      <clipPath id={`br${id}`}>
        <rect x={x - 30} y={y0 - 8} width={120 + tick} height={(y1 - y0 + 16) * cl(p)} />
      </clipPath>
      <g clipPath={`url(#br${id})`}>
        <g style={{filter: lift(2, 0.34)}}>
          <polygon points={`${x},${y0 - 4} ${x + 19},${y0 - 4.5} ${x + 19.5},${y1 + 4} ${x},${y1 + 4.5} ${x + 0.5},${y1 - 4} ${x + 10.5},${y1 - 4.5} ${x + 10},${y0 + 4.5} ${x + 0.5},${y0 + 4}`} fill={color} />
          {tick > 0 ? <polygon points={`${x + 19},${ym - 4} ${x + 19 + tick},${ym - 4.5} ${x + 19 + tick},${ym + 4} ${x + 19},${ym + 4.5}`} fill={color} /> : null}
        </g>
      </g>
    </g>
  );
};

/** A loop drawn round something in one stroke (a felt pen on the board), p 0 to 1. cx, cy = centre; rx, ry = radii.
 *  <Ring cx={1560} cy={273} rx={300} ry={80} p={eio(seg(f, t, t + 12))} /> */
export const Ring: React.FC<{cx: number; cy: number; rx: number; ry: number; color?: string; p?: number; th?: number}> = ({cx, cy, rx, ry, color = GREEN, p = 1, th = 9}) => {
  if (p <= 0) return null;
  const q = (x: number, y: number) => `${(cx + x * rx).toFixed(1)} ${(cy + y * ry).toFixed(1)}`;
  const d = `M ${q(-0.88, -0.42)} C ${q(-0.53, -1.05)}, ${q(0.6, -1.13)}, ${q(0.94, -0.5)} C ${q(1.15, -0.08)}, ${q(1.06, 0.63)}, ${q(0.66, 0.84)} C ${q(0.17, 1.09)}, ${q(-0.57, 1.07)}, ${q(-0.89, 0.69)} C ${q(-1.15, 0.38)}, ${q(-1.09, -0.34)}, ${q(-0.73, -0.71)}`;
  return (
    <g style={{filter: lift(2.4, 0.34)}}>
      <path d={d} fill="none" stroke={color} strokeWidth={th} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cl(p)} />
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ a row of small cards
/** A row of small paper cards that flip down from their top edges one after another (stagger frames apart) from
 *  frame `at`, each with a little swing. (x, y) = the centre of the row. card(i) draws card i's content in its own space, origin at the
 *  card's centre. stripe(i) = an optional coloured strip along its top.
 *  <CardRow x={960} y={700} n={3} w={220} h={130} f={f} at={t} card={(i) => <Txt x={0} y={12} size={40} face="cb" anchor="middle">{['soon', 'later', 'no date'][i]}</Txt>} /> */
export const CardRow: React.FC<{x: number; y: number; n: number; w?: number; h?: number; gap?: number; f: number; at?: number; stagger?: number; card: (i: number) => React.ReactNode; stripe?: (i: number) => string | undefined; seed?: number}> = ({x, y, n, w = 200, h = 120, gap = 28, f, at = -1e9, stagger = 4, card, stripe, seed = 21}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const t = f - at - i * stagger;
      if (t < 0) return null;
      const cx = x + (i - (n - 1) / 2) * (w + gap);
      const up = t < 9 ? Math.max(0.03, back(seg(t, 0, 7), 1.5)) : 1;
      const rot = rs(seed, i) * 1.6 + 4 * kick(t - 6, 11, 0.22) * (i % 2 ? 1 : -1) + 0.3 * Math.sin((2 * Math.PI * f) / (79 + 7 * i));
      const pts = cut(-w / 2, -h / 2, w, h, seed + i, 1.8);
      const col = stripe?.(i);
      return (
        <g key={i} transform={`translate(${cx.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(3)} 0 ${-h / 2}) translate(0 ${-h / 2}) scale(1 ${up.toFixed(4)}) translate(0 ${h / 2})`}>
          <g style={{filter: lift(3, 0.32)}}>
            <polygon points={pts} fill={PAPER} />
            <polygon points={pts} {...GR} opacity={0.2} />
          </g>
          {col ? (
            <g style={{filter: lift(0.9, 0.3)}}>
              <polygon points={cut(-w / 2 + 1, -h / 2 + 1, w - 2, 11, seed + i + 50, 0.8)} fill={col} />
            </g>
          ) : null}
          {card(i)}
        </g>
      );
    })}
  </g>
);

// ------------------------------------------------------------------------------------------------------- hold
/** How a thing held by <Hold> arrives and leaves. Nothing in this world pops in from nothing, fades, or scales up
 *  from a point: paper slides, hangs, stands up or is drawn.
 *    'slide'   it slides in from off the nearest frame edge (or from dx, dy px away; `clip` makes it come out from
 *              behind an edge or an object) and slides back the way it came
 *    'string'  it drops in on a string from above the frame, swings once, and is lifted out again
 *    'flip'    it stands up from lying flat on the table (about its foot, y) and falls flat again
 *    'draw'    it is drawn on left to right inside `box`, and wiped off right to left
 *    'own'     the children bring their own entrance (or exit): each must have an `at`, `lock` or `p` prop (and an
 *              `out` prop for the exit). Hold THROWS if one has not: that is how a pop-in is caught. */
export type Verb = 'slide' | 'string' | 'flip' | 'draw' | 'own';
export const HOLD_FRAMES = 7;
const elements = (children: React.ReactNode): React.ReactElement[] =>
  React.Children.toArray(children).flatMap((c) => (React.isValidElement(c) ? (c.type === React.Fragment ? elements((c.props as {children?: React.ReactNode}).children) : [c]) : []));
const nameOf = (el: React.ReactElement) => (typeof el.type === 'string' ? el.type : ((el.type as {displayName?: string; name?: string}).displayName ?? (el.type as {name?: string}).name ?? 'a child'));
/** Something that arrives on frame `from`, holds, and leaves from frame `to`, by a paper verb (see Verb). (x, y) =
 *  the point it is about: its centre for slide and string, its foot for flip.
 *    <Hold f={f} from={a} to={b} x={cx} y={cy} by="string"><Tab x={cx} y={cy} size={64}>gone</Tab></Hold>
 *    <Hold f={f} from={a} to={b} x={cx} y={cy} by="own"><Figure … at={a} out={b} /></Hold> */
export const Hold: React.FC<{f: number; from?: number; to?: number; x: number; y: number; by?: Verb; exit?: Verb; dx?: number; dy?: number; clip?: {x: number; y: number; w: number; h: number}; box?: {x: number; y: number; w: number; h: number}; hang?: number; children: React.ReactNode}> = ({f, from = -1e9, to = 1e9, x, y, by = 'slide', exit, dx, dy, clip, box, hang = 90, children}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const ex = exit ?? by;
  if (by === 'own' || ex === 'own') {
    for (const el of elements(children)) {
      const p = el.props as Record<string, unknown>;
      if (by === 'own' && p.at === undefined && p.lock === undefined && p.p === undefined) throw new Error(`Hold: by="own", but <${nameOf(el)}> has no entrance of its own (no at, lock or p prop): it would pop in on frame ${from}. Give it one, or choose a verb: by="slide" | "string" | "flip" | "draw".`);
      if (ex === 'own' && to < 1e8 && p.out === undefined && p.p === undefined) throw new Error(`Hold: exit="own", but <${nameOf(el)}> has no exit of its own (no out prop): it would vanish on frame ${to}. Give it one, or choose a verb: exit="slide" | "string" | "flip" | "draw".`);
    }
  }
  if ((by === 'draw' || ex === 'draw') && !box) throw new Error('Hold: by="draw" needs box={{x, y, w, h}}, the area to draw across.');
  const N = HOLD_FRAMES;
  if (f < from || f >= to + (ex === 'own' ? 14 : N)) return null;
  const leaving = f >= to;
  const verb = leaving ? ex : by;
  // 0 = away, 1 = in place
  const p = leaving ? 1 - ei(seg(f, to, to + N)) : verb === 'own' ? 1 : seg(f, from, from + N);
  if (verb === 'own') return <g>{children}</g>;
  let inner: React.ReactNode = children;
  let transform: string | undefined;
  let extra: React.ReactNode = null;
  if (verb === 'slide') {
    // from off the nearest edge of the frame, unless told where from
    let ox = dx ?? 0, oy = dy ?? 0;
    if (dx === undefined && dy === undefined) {
      const d = [x, W - x, y, H - y];
      const i = d.indexOf(Math.min(...d));
      if (i === 0) ox = -(x + 420);
      else if (i === 1) ox = W - x + 420;
      else if (i === 2) oy = -(y + 320);
      else oy = H - y + 320;
    }
    const q = leaving ? p : back(p, 0.7);
    transform = `translate(${(ox * (1 - q)).toFixed(2)} ${(oy * (1 - q)).toFixed(2)})`;
  } else if (verb === 'string') {
    const q = leaving ? p : back(p, 0.9);
    const off = -(y + 260) * (1 - q);
    const t = f - from - N;
    const sw = leaving ? 0 : 3.2 * kick(t + 3, 17, 0.12) + 0.4 * Math.sin((2 * Math.PI * f) / 67);
    // it hangs from a point far above the frame, so the swing is nearly a sideways shift
    transform = `translate(0 ${off.toFixed(2)}) rotate(${sw.toFixed(3)} ${x.toFixed(2)} ${(y - hang - 900).toFixed(2)})`;
    extra = <line x1={x} y1={-40} x2={x} y2={y - hang} stroke={tint(NAVY, 0.45)} strokeWidth={3.2} strokeLinecap="round" />;
  } else if (verb === 'flip') {
    const q = Math.max(0.02, leaving ? p : back(p, 1.6));
    transform = `translate(0 ${y.toFixed(2)}) scale(1 ${q.toFixed(4)}) translate(0 ${(-y).toFixed(2)})`;
  } else if (verb === 'draw' && box) {
    const q = leaving ? p : eio(p);
    inner = (
      <>
        <clipPath id={`hd${id}`}>
          <rect x={box.x} y={box.y} width={Math.max(0, box.w * q)} height={box.h} />
        </clipPath>
        <g clipPath={`url(#hd${id})`}>{children}</g>
      </>
    );
  }
  const moved = (
    <g transform={transform}>
      {extra}
      {inner}
    </g>
  );
  if (!clip) return moved;
  return (
    <g>
      <clipPath id={`hc${id}`}>
        <rect x={clip.x} y={clip.y} width={clip.w} height={clip.h} />
      </clipPath>
      <g clipPath={`url(#hc${id})`}>{moved}</g>
    </g>
  );
};
