import React from 'react';
import {useCurrentFrame} from 'remotion';
import {BASE, BD, BH, BLUE, CASHX, Cam, GREEN, HI, INVX, MIDX, NAVY, P, RED, SLATE, WHITE, back, camDrift, camFix, camMove, drift, eio, eo, kick, lerp, lift, seg, tint} from './kit';
import {Swipe, Tab, Txt} from './Paper';
import {Figure, figWidth} from './Wheels';
import {Bracket, CardRow, Glass, Hold, Phone, PriceTag, Ring, Rule, StandCard, VsDisc, through} from './Props';
import {World} from './World';
import {Cue, makeTimeline, skyOf} from './Timeline';
import {CASH, INVESTED, INVESTED_2020_LOW, REAL, START} from './data';

// Composition "CashVsKit": a 20-second tour that exercises every part of the kit. It is not part of the video.
// It runs its own short timeline (same machinery as the real one, cued on frame numbers instead of words), so
// it also shows how to build a world of your own with makeTimeline(). Every figure printed here is one the voice
// says somewhere in the script, printed the way it is said.
export const KIT_FRAMES = 600;
const A = 0, B = 266, C = 416, D = 506; // the four shots: the two towers, the glass, the phone, the stamp card
const CUES: Cue[] = [
  {k: 'reset', on: A, cash: START, invested: START, year: 2017},
  {k: 'card', on: 8},
  {k: 'invested', on: 24, to: INVESTED[2017]},
  {k: 'year', on: 56, year: 2018},
  {k: 'invested', on: 66, to: INVESTED[2018]},
  {k: 'stamp', on: 108, n: 1},
  {k: 'year', on: 116, year: 2019},
  {k: 'invested', on: 122, to: INVESTED[2019]},
  {k: 'year', on: 140, year: 2020},
  {k: 'invested', on: 146, to: INVESTED_2020_LOW},
  {k: 'invested', on: 162, to: INVESTED[2020]},
  ...[2021, 2022, 2023, 2024, 2025, 2026].map((year, i): Cue => ({k: 'year', on: 176 + 8 * i, year})),
  {k: 'cash', on: 182, to: CASH[2026]},
  {k: 'invested', on: 188, to: INVESTED[2026], until: 228},
  // the phone shot: the end of 2021, then the fall of 2022
  {k: 'reset', on: C, cash: CASH[2021], invested: INVESTED[2021], year: 2022},
  {k: 'invested', on: C + 34, to: INVESTED[2022]},
  // the stamp card
  {k: 'reset', on: D, cash: CASH[2022], invested: INVESTED[2022], year: 2022},
  {k: 'stamp', on: D + 18, n: 2},
  {k: 'stamp', on: D + 44, n: 3},
];
const DEMO = makeTimeline(CUES);

export const CashVsKit: React.FC = () => {
  const f = useCurrentFrame();
  if (f < B) return <Towers f={f} />;
  if (f < C) return <GlassShot f={f} />;
  if (f < D) return <PhoneShot f={f} />;
  return <CardShot f={f} />;
};
// the frames this tour cuts on: World lets the camera's scale jump there and nowhere else
const CUTS = [A, B, C, D];

// ------------------------------------------------------------------------------------- shot 1: the towers grow
const Towers: React.FC<{f: number}> = ({f}) => {
  // the camera as a function of the frame: World checks it against the frame before and throws on a push-in
  const camOf = (g: number) => camDrift(DEMO.twoShot(g), g, 2);
  const cam = camOf(f);
  const w = DEMO.at(f, skyOf(cam));
  // a figure that rides on the invested tower: its baseline sits above the top note
  const top = P(w.invested.top.x, w.invested.top.y - BD, cam);
  const rideY = top.y - 50 + drift(f, 2.6, 71);
  const wide = f >= 226;
  const SZ = 84, xL = 1404, wL = figWidth('£300,000', SZ), yL = 300 + drift(f, 2.6, 67, 2);
  const cTop = P(w.cash.top.x, w.cash.top.y - BD, cam);
  return (
    <World
      frame={f}
      camera={camOf}
      cuts={CUTS}
      state={w}
      world={f < 172 ? <VsDisc x={MIDX} y={960 + drift(f, 2, 59)} r={30} rot={-6 + 4 * Math.sin((2 * Math.PI * f) / 47)} /> : null}
      screen={
        <>
          {/* a gain: green ink. The old figure rises into its windows, stands, rolls to the new one and locks;
              then it sinks away. by="own": the Figure brings its own entrance (at) and exit (out) */}
          <Hold f={f} from={29} to={60} x={top.x} y={rideY} by="own">
            <Figure x={top.x} y={rideY} size={110} from="£100,000" to="£111,800" f={f} at={29} lock={48} out={60} tone="gain" rot={drift(f, 0.12, 97)} />
          </Hold>
          {/* a loss: red, no minus sign. The wheels come up already spinning; the word the voice uses drops in on a string */}
          <Hold f={f} from={82} to={116} x={top.x} y={rideY} by="own">
            <Figure x={top.x} y={rideY} size={110} to="£3,400" f={f} at={82} lock={102} out={116} tone="loss" rot={drift(f, 0.12, 97)} />
          </Hold>
          <Hold f={f} from={98} to={116} x={top.x - 316} y={rideY - 44} by="string" hang={44}>
            <Tab x={top.x - 316} y={rideY - 44} size={66} color={RED} rot={-3} tape={false}>
              gone
            </Tab>
          </Hold>
          {/* the other ways a thing may arrive and leave. slide: in from off the frame and back the way it came */}
          <Hold f={f} from={122} to={142} x={cTop.x} y={cTop.y - 84} by="slide" dx={-(cTop.x + 320)} dy={0}>
            <Tab x={cTop.x} y={cTop.y - 84} size={62} rot={-2} seed={3}>
              at least yours is safe
            </Tab>
          </Hold>
          {/* draw: written on left to right inside its box, wiped off right to left */}
          <Hold f={f} from={150} to={170} x={cTop.x} y={cTop.y - 70} by="draw" box={{x: cTop.x - 260, y: cTop.y - 150, w: 520, h: 110}}>
            <Txt x={cTop.x} y={cTop.y - 70} size={68} face="cb" anchor="middle">
              which is nothing
            </Txt>
          </Hold>
          {/* flip: it stands up from flat on the table, about its foot */}
          <Hold f={f} from={238} to={1e9} x={1640} y={968} by="flip">
            <Tab x={1640} y={930} size={58} tape={false} seed={8}>
              ten years later
            </Tab>
          </Hold>
          {wide ? (
            <>
              <Figure x={64} y={cTop.y - 66 + drift(f, 2.4, 67)} size={104} to="£111,000" f={f} at={228} lock={248} prefix="about" anchor="start" rot={drift(f, 0.1, 89)} />
              <Figure x={xL} y={yL} size={SZ} to="£300,000" f={f} at={232} lock={254} tone="gain" prefix="just under" prefixSize={54} prefixDy={-58} anchor="start" rot={drift(f, 0.1, 83, 1)} />
              <Ring cx={xL + wL / 2} cy={yL - SZ * 0.36} rx={wL / 2 + 34} ry={66} p={eio(seg(f, 253, 263))} />
            </>
          ) : null}
        </>
      }
    />
  );
};

// ------------------------------------------------------------------------------------------- shot 2: the glass
const GlassShot: React.FC<{f: number}> = ({f}) => {
  const T = {line: B + 8, tag: B + 12, glass: B + 42, drain: B + 62, card: B + 88, bracket: B + 100, red: B + 106};
  const cam: Cam = camFix(2, CASHX, BASE, 640, 900);
  const w = DEMO.at(B - 1, skyOf(cam));
  const cash = {...w.cash, ...DEMO.at(f).cash};
  const Y = (b: number) => 900 - b * BH * 2; // screen y of a height in bundles
  // the glass comes in from the bottom right, along the line of its own handle, and hovers
  const gt = f - T.glass;
  const along = gt < 0 ? 1400 : 1300 * Math.exp(-gt / 4.3) * Math.cos((2 * Math.PI * gt) / 34);
  const gx = 668 + along * 0.7071 + 3 * Math.sin((2 * Math.PI * f) / 79), gy = 480 + along * 0.7071 + 3.5 * Math.sin((2 * Math.PI * f) / 61 + 1);
  const handle = 45 + (gt >= 0 ? 6 * Math.exp(-gt / 8) * Math.cos((2 * Math.PI * gt) / 22) : 6) + 0.6 * Math.sin((2 * Math.PI * f) / 53);
  const M = 1.15;
  const figX = 640 + cash.topX * 2, bob = drift(f, 2.6, 71);
  const brP = eio(seg(f, T.bracket, T.bracket + 9));
  const by0 = through(gx, gy, M, 0, Y(10)).y, by1 = through(gx, gy, M, 0, Y(REAL.cash / 10000)).y, bx = 872;
  const line = <Rule x0={60} x1={896} y={Y(10)} p={eio(seg(f, T.line, T.line + 14))} />;
  const CW = 640, CH = 372;
  return (
    <World
      frame={f}
      camera={() => cam}
      cuts={CUTS}
      state={{...w, frame: f, cash}}
      show={{invested: false, counter: false, card: false}}
      screen={
        <>
          {line}
          <StandCard x={1520} y={950} w={CW} h={CH} up={back(seg(f, T.card, T.card + 12), 1.7)} rot={0.25 * Math.sin((2 * Math.PI * f) / 57)} stripe={BLUE} seed={5}>
            {/* a rolling figure needs its band (0.8 of its size above the baseline, 0.08 below) clear of other type */}
            <Txt x={CW / 2} y={104} size={62} face="cb" anchor="middle">
              buys about what
            </Txt>
            <Figure x={CW / 2} y={254} size={124} to="£78,000" f={f} at={T.card + 10} lock={T.card + 28} />
            <Txt x={CW / 2} y={330} size={62} face="cb" anchor="middle">
              bought back then
            </Txt>
          </StandCard>
          <Glass x={gx} y={gy} handle={handle} f={f} cam={cam} tower={cash} real={REAL.cash} drain={T.drain} mag={M} inside={line} over={<Bracket x={bx} y0={by0} y1={by1} p={brP} />} />
          {f >= T.red - 3 ? (
            <g style={{filter: lift(2, 0.34)}}>
              <polygon points={`${bx + 19},${(by0 + by1) / 2 - 4} ${lerp(bx + 19, 962, eo(seg(f, T.red - 3, T.red + 4)))},${(by0 + by1) / 2 - 4.5} ${lerp(bx + 19, 962, eo(seg(f, T.red - 3, T.red + 4)))},${(by0 + by1) / 2 + 4} ${bx + 19},${(by0 + by1) / 2 + 4.5}`} fill={RED} />
            </g>
          ) : null}
          <Txt x={64} y={346} size={68} face="cb">
            {'where it'.slice(0, Math.round(8 * seg(f, T.line + 3, T.line + 10)))}
          </Txt>
          <Txt x={64} y={401} size={68} face="cb">
            {'started'.slice(0, Math.round(7 * seg(f, T.line + 10, T.line + 17)))}
          </Txt>
          {/* on screen from the first frame of the cut, so it needs no entrance; the highlighter is then drawn under it */}
          <g transform={`rotate(${(0.16 + drift(f, 0.1, 97)).toFixed(4)} ${figX.toFixed(2)} ${(166 + bob).toFixed(2)})`}>
            <Swipe x={figX - figWidth('£111,000', 120) / 2 - 14} y={166 - 30 + bob} w={figWidth('£111,000', 120) + 28} h={34} color={HI} p={seg(f, B + 2, B + 12)} seed={5} />
          </g>
          <Figure x={figX} y={166 + bob} size={120} to="£111,000" f={f} rot={0.16 + drift(f, 0.1, 97)} />
          <PriceTag x={1690} y={-30} len={150} h={372} f={f} at={T.tag}>
            <Txt x={0} y={84} size={62} face="cb" anchor="middle">
              prices
            </Txt>
            <Txt x={0} y={142} size={62} face="cb" anchor="middle">
              up nearly
            </Txt>
            <Figure x={0} y={292} size={118} to="42%" f={f} at={B + 24} lock={B + 42} swipe />
          </PriceTag>
          {f >= T.red ? (
            <>
              <Txt x={982} y={392} size={66} face="cb" fill={RED}>
                {'more than'.slice(0, Math.round(9 * seg(f, T.red, T.red + 6)))}
              </Txt>
              <Figure x={978} y={522 + drift(f, 2.4, 63, 1)} size={120} to="£20,000" f={f} at={T.red + 2} lock={T.red + 20} tone="loss" anchor="start" rot={-0.14} />
            </>
          ) : null}
        </>
      }
    />
  );
};

// ------------------------------------------------------------------------------------------- shot 3: the phone
const ROWS = [
  {label: 'Global fund', dot: tint(BLUE, 0.25), w: 128},
  {label: 'UK fund', dot: HI, w: 96},
  {label: 'Bond fund', dot: tint(GREEN, 0.3), w: 112},
];
const CHART = [[0, 0.3], [0.09, 0.24], [0.18, 0.29], [0.27, 0.17], [0.36, 0.2], [0.45, 0.1], [0.53, 0.16], [0.6, 0.3], [0.68, 0.27], [0.76, 0.5], [0.84, 0.46], [0.92, 0.72], [1, 0.86]];
const PhoneShot: React.FC<{f: number}> = ({f}) => {
  const t = f - C;
  // the camera only ever pulls back: a slow one that never quite stops
  const camOf = (g: number) => camFix(1.25 * (1 + 0.013 * Math.pow(1 - Math.min(1, (g - C) / 110), 1.5)), INVX, BASE, 250, 800);
  const cam = camOf(f);
  const rowStart = (i: number) => 36 + 5 * i;
  const buzz = t >= 1 && t < 15 ? 1.5 * Math.sin((2 * Math.PI * (t - 1)) / 3) * Math.exp(-(t - 1) / 5) : 0;
  const knock = [0, 1, 2].reduce((a, i) => a + 0.4 * kick(t - rowStart(i) - 3, 7, 0.3), 0);
  const FX = 1192;
  return (
    <World
      frame={f}
      camera={camOf}
      cuts={CUTS}
      state={DEMO.at(f, skyOf(cam))}
      show={{cash: false, counter: false, card: false, tents: false}}
      far={0.34}
      screen={
        <>
          <Phone x={930} y={1022} rot={-3 + buzz + knock} f={f}>
            <Screen t={t} f={f} rowStart={rowStart} />
          </Phone>
          {/* losses are red and carry NO minus sign: the colour and the voice's own word say which way it went */}
          <Figure x={FX} y={470 + drift(f, 2.6, 67)} size={200} to="8%" f={f} at={C + 4} lock={C + 20} tone="loss" prefix="falls nearly" prefixSize={84} anchor="start" rot={0.14 + drift(f, 0.1, 83)} />
          <Figure x={FX} y={690 + drift(f, 2.4, 59, 2)} size={128} to="£14,400" f={f} at={C + 20} lock={C + 40} tone="loss" anchor="start" rot={-0.13 + drift(f, 0.1, 71, 1)} />
        </>
      }
    />
  );
};
// what is on the phone, in the screen's own space (368 by 768)
const Screen: React.FC<{t: number; f: number; rowStart: (i: number) => number}> = ({t, f, rowStart}) => {
  const totalRed = t >= rowStart(0) + 3;
  const CX0 = 16, CY0 = 160, CWd = 336, CHt = 188;
  const px = (p: number[]) => CX0 + 22 + p[0] * (CWd - 44), py = (p: number[]) => CY0 + 24 + p[1] * (CHt - 48);
  const drawn = eio(seg(t, 4, 34));
  const shown = CHART.filter((p) => p[0] <= drawn + 1e-6);
  const strip = (pts: number[][], th: number) => (pts.length < 2 ? '' : [...pts.map((p) => `${px(p).toFixed(1)},${(py(p) - th).toFixed(1)}`), ...[...pts].reverse().map((p) => `${px(p).toFixed(1)},${(py(p) + th).toFixed(1)}`)].join(' '));
  const end = CHART[CHART.length - 1];
  const pulse = 1 + 0.22 * Math.sin((2 * Math.PI * f) / 14);
  return (
    <g>
      <Txt x={20} y={88} size={37} face="i7">
        Your investments
      </Txt>
      <rect x={20} y={108} width={176} height={30} rx={9} fill={totalRed ? RED : tint(SLATE, 0.45)} />
      <rect x={212} y={111} width={76} height={24} rx={12} fill={totalRed ? tint(RED, 0.65) : tint(SLATE, 0.7)} />
      <g style={{filter: lift(1.6, 0.26)}}>
        <rect x={CX0} y={CY0} width={CWd} height={CHt} rx={16} fill={WHITE} />
      </g>
      <g style={{filter: lift(1.2, 0.3)}}>
        <polygon points={strip(shown.filter((_, i) => i <= 6), 3.6)} fill={NAVY} />
        <polygon points={strip(shown.filter((_, i) => i >= 6), 4.2)} fill={RED} />
      </g>
      {drawn >= 1 ? (
        <g style={{filter: lift(1.2, 0.3)}}>
          <circle cx={px(end)} cy={py(end)} r={15 * pulse} fill={tint(RED, 0.7)} />
          <circle cx={px(end)} cy={py(end)} r={8} fill={RED} />
        </g>
      ) : null}
      {ROWS.map((row, i) => {
        const y = 372 + i * 126, Hh = 112;
        const q = (t - rowStart(i)) / 7;
        const red = q >= 0.5;
        const sy = q <= 0 || q >= 1 ? 1 : Math.max(0.04, Math.abs(Math.cos(Math.PI * q)));
        const bump = q >= 1 ? 1 + 0.05 * kick((q - 1) * 7, 6, 0.4) : 1;
        return (
          <g key={i} transform={`translate(184 ${y + Hh / 2}) scale(${bump.toFixed(4)} ${(sy * bump).toFixed(4)}) translate(-184 ${-(y + Hh / 2)})`}>
            <g style={{filter: lift(1.8, 0.26)}}>
              <rect x={16} y={y} width={336} height={Hh} rx={18} fill={red ? tint(RED, 0.88) : WHITE} />
            </g>
            <circle cx={56} cy={y + Hh / 2} r={25} fill={row.dot} />
            <Txt x={92} y={y + 51} size={31} face="i7">
              {row.label}
            </Txt>
            <rect x={92} y={y + 69} width={row.w} height={13} rx={6.5} fill={red ? tint(RED, 0.5) : tint(SLATE, 0.6)} />
            <circle cx={312} cy={y + Hh / 2} r={28} fill={red ? RED : tint(SLATE, 0.75)} />
            {red ? <polygon points={`295,${y + Hh / 2 - 9} 329,${y + Hh / 2 - 9} 312,${y + Hh / 2 + 14}`} fill={WHITE} transform={`translate(0 ${(q >= 1 ? 3.2 * Math.sin((2 * Math.PI * f) / 19 - i * 1.1) : 0).toFixed(2)})`} /> : <rect x={298} y={y + Hh / 2 - 3.5} width={28} height={7} rx={3.5} fill={tint(SLATE, 0.35)} />}
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------- shot 4: the stamp card, and the pull-back
const CardShot: React.FC<{f: number}> = ({f}) => {
  const close: Cam = camFix(2.4, MIDX, 742, 960, 540);
  const camOf = (g: number) => camDrift(camMove(close, DEMO.twoShot(g), seg(g, D + 56, D + 90)), g, 2);
  const cam = camOf(f);
  return (
    <World
      frame={f}
      camera={camOf}
      cuts={CUTS}
      state={DEMO.at(f, skyOf(cam))}
      // this close, the tent cards would be cut by the frame's edges, and type never crosses an edge: they are left out
      show={{tents: false}}
      screen={
        <CardRow
          x={352}
          y={236}
          n={3}
          w={170}
          h={104}
          gap={22}
          f={f}
          at={D + 78}
          stagger={5}
          stripe={() => BLUE}
          card={(i) => (
            <Txt x={0} y={24} size={54} face="cb" anchor="middle">
              {['2018', '2020', '2022'][i]}
            </Txt>
          )}
        />
      }
    />
  );
};
