import React from 'react';
import {useCurrentFrame} from 'remotion';
import {BASE, BD, BLUE, Cam, GREEN, HI, P, RED, back, camDrift, drift, eio, eo, lerp, lift, seg} from './kit';
import {Swipe, Tab, Txt} from './Paper';
import {Figure, figWidth} from './Wheels';
import {Bracket, Glass, Hold, Phone, PriceTag, Ring, StampCard, StandCard, through} from './Props';
import {AccountCard, CommentSlip, Disc, Envelope, LevelStrip, MonthPips, PaperHouse, PaperUmbrella, PhoneRows, Rosette, StandSign, StringTag, TissueStack, YearSlip, phoneKnock} from './Objects';
import {PHONE, SINGLE, glassAt, shot} from './shots';
import {World} from './World';
import {BLANK, Cue, makeTimeline, skyOf} from './Timeline';
import {CASH, INVESTED, INVESTED_2020_LOW, REAL, START} from './data';

// Composition "CashVsKit": a 32-second tour that exercises every part of the kit. It is not part of the video.
// It runs its own short timeline (same machinery as the real one, cued on frame numbers instead of words), so
// it also shows how to build a world of your own with makeTimeline(). Every figure printed here is one the voice
// says somewhere in the script, printed the way it is said.
// the shots: the two towers, the glass, the phone, the CARD insert, the ending's frame, then three shelves of the
// shared objects (each one arrives, lives a little and leaves)
const A = 0, B = 266, C = 416, D = 506, E = 566, G = 636, J = 746, K = 856;
export const KIT_FRAMES = 956;
const CUES: Cue[] = [
  {k: 'reset', on: A, cash: START, invested: START, year: 2017, disc: 'vs'},
  {k: 'card', on: 8},
  {k: 'invested', on: 24, to: INVESTED[2017]},
  {k: 'year', on: 56, year: 2018},
  {k: 'invested', on: 66, to: INVESTED[2018]},
  {k: 'stamp', on: 108, n: 1},
  {k: 'year', on: 116, year: 2019},
  {k: 'invested', on: 122, to: INVESTED[2019]},
  // the card is taken down (and the disc leaves) before the frame widens: the card belongs to the close pair shots
  {k: 'card', on: 128, off: true},
  {k: 'disc', on: 150, to: null},
  {k: 'year', on: 140, year: 2020},
  {k: 'invested', on: 146, to: INVESTED_2020_LOW},
  {k: 'invested', on: 162, to: INVESTED[2020]},
  ...[2021, 2022, 2023, 2024, 2025, 2026].map((year, i): Cue => ({k: 'year', on: 176 + 8 * i, year})),
  {k: 'cash', on: 182, to: CASH[2026]},
  {k: 'invested', on: 188, to: INVESTED[2026], until: 228},
  // the phone shot: the end of 2021, then the fall of 2022
  {k: 'reset', on: C, cash: CASH[2021], invested: INVESTED[2021], year: 2022},
  {k: 'invested', on: C + 34, to: INVESTED[2022]},
  // the ending's frame: both towers at the start again, the counter blank, the disc turning from "vs" to "or"
  {k: 'reset', on: E, cash: START, invested: START, year: BLANK, disc: 'vs'},
  {k: 'year', on: E + 18, year: BLANK, frames: 14},
  {k: 'disc', on: E + 36, to: 'or'},
];
const DEMO = makeTimeline(CUES);

export const CashVsKit: React.FC = () => {
  const f = useCurrentFrame();
  if (f < B) return <Towers f={f} />;
  if (f < C) return <GlassShot f={f} />;
  if (f < D) return <PhoneShot f={f} />;
  if (f < E) return <CardShot f={f} />;
  if (f < G) return <Ending f={f} />;
  if (f < J) return <ShelfOne f={f} />;
  if (f < K) return <ShelfTwo f={f} />;
  return <ShelfThree f={f} />;
};
// the frames this tour cuts on: World lets the camera's scale jump there and nowhere else
const CUTS = [A, B, C, D, E, G, J, K];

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
  const SZ = 110, xL = 1290, wL = figWidth('£300,000', SZ), yL = 300 + drift(f, 2.6, 67, 2);
  const cTop = P(w.cash.top.x, w.cash.top.y - BD, cam);
  return (
    <World
      frame={f}
      camera={camOf}
      cuts={CUTS}
      state={w}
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
              <Figure x={62} y={cTop.y - 66 + drift(f, 2.4, 67)} size={110} to="£111,000" f={f} at={228} lock={248} prefix="about" anchor="start" rot={drift(f, 0.1, 89)} />
              <Figure x={xL} y={yL} size={SZ} to="£300,000" f={f} at={232} lock={254} tone="gain" prefix="just under" prefixSize={54} prefixDy={-58} anchor="start" rot={drift(f, 0.1, 83, 1)} />
              <Ring cx={xL + wL / 2} cy={yL - SZ * 0.36} rx={wL / 2 + 30} ry={78} p={eio(seg(f, 253, 263))} />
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
  // the SINGLE-CASH composition: SINGLE says where everything in it goes
  const cam: Cam = SINGLE.cam;
  const w = DEMO.at(B - 1, skyOf(cam));
  const cash = {...w.cash, ...DEMO.at(f).cash};
  const Y = SINGLE.y; // screen y of a height in bundles
  // the glass's move is the kit's (glassAt in shots.ts): in from the bottom right along the line of its own
  // handle, a hover, and back out the way it came. Before and after, it stands off the frame
  const g = glassAt(f, T.glass, C - 14) ?? {x: SINGLE.glass.x + 1000, y: SINGLE.glass.y + 1000, handle: 51};
  const gx = g.x, gy = g.y, handle = g.handle;
  const M = 1.15;
  const figX = 640 + cash.topX * 2, bob = drift(f, 2.6, 71);
  // the red label leaves before the glass does: the figure sinks, the words are wiped, the leader and bracket draw back
  const redOut = C - 28;
  const brP = eio(seg(f, T.bracket, T.bracket + 9)) * (1 - eio(seg(f, redOut + 5, redOut + 12)));
  const redP = eo(seg(f, T.red - 3, T.red + 4)) * (1 - eo(seg(f, redOut + 2, redOut + 8)));
  const by0 = through(gx, gy, M, 0, Y(10)).y, by1 = through(gx, gy, M, 0, Y(REAL.cash / 10000)).y, bx = 872;
  // the level strip: unrolled from the left with its words; given again to the glass so the lens shows it too
  const line = <LevelStrip x0={SINGLE.strip.x0} x1={SINGLE.strip.x1} y={Y(10)} f={f} at={T.line} />;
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
          <LevelStrip x0={SINGLE.strip.x0} x1={SINGLE.strip.x1} y={Y(10)} lines={['where it', 'started']} size={68} f={f} at={T.line} />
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
              <polygon points={`${bx + 19},${(by0 + by1) / 2 - 4} ${lerp(bx + 19, 962, redP)},${(by0 + by1) / 2 - 4.5} ${lerp(bx + 19, 962, redP)},${(by0 + by1) / 2 + 4} ${bx + 19},${(by0 + by1) / 2 + 4.5}`} fill={RED} />
            </g>
          ) : null}
          {/* on screen from the first frame of the cut, so it needs no entrance; the highlighter is then drawn under it */}
          <g transform={`rotate(${(0.16 + drift(f, 0.1, 97)).toFixed(4)} ${figX.toFixed(2)} ${(166 + bob).toFixed(2)})`}>
            <Swipe x={figX - figWidth('£111,000', 120) / 2 - 14} y={166 - 30 + bob} w={figWidth('£111,000', 120) + 28} h={34} color={HI} p={seg(f, B + 2, B + 12)} seed={5} />
          </g>
          <Figure x={figX} y={166 + bob} size={120} to="£111,000" f={f} rot={0.16 + drift(f, 0.1, 97)} />
          <PriceTag x={SINGLE.tag.x} y={SINGLE.tag.y} len={SINGLE.tag.len} h={372} f={f} at={T.tag} out={C - 16}>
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
                {'more than'.slice(0, Math.round(9 * seg(f, T.red, T.red + 6) * (1 - seg(f, redOut, redOut + 6))))}
              </Txt>
              <Figure x={978} y={522 + drift(f, 2.4, 63, 1)} size={120} to="£20,000" f={f} at={T.red + 2} lock={T.red + 20} out={redOut} tone="loss" anchor="start" rot={-0.14} />
            </>
          ) : null}
        </>
      }
    />
  );
};

// ------------------------------------------------------------------------------------------- shot 3: the phone
const PhoneShot: React.FC<{f: number}> = ({f}) => {
  // the named shot: its camera is the slow pull back that never quite stops, and the world is pushed back behind the phone
  const S = shot('PHONE-INV', {since: C});
  const T = {arrow: C + 8, rows: C + 36};
  const FX = PHONE.figures.x;
  return (
    <World
      frame={f}
      camera={S.cam}
      cuts={CUTS}
      state={DEMO.at(f, skyOf(S.cam(f)))}
      show={S.show}
      far={S.far(f)}
      screen={
        <>
          {/* no buzz (there is no sound): only the small knock as each row turns over */}
          <Phone x={PHONE.x} y={PHONE.y} rot={-3 + phoneKnock(f, T.rows)} f={f}>
            <PhoneRows f={f} heading={['Your', 'investments']} tone="loss" arrowAt={T.arrow} flipAt={T.rows} />
          </Phone>
          {/* losses are red and carry NO minus sign: the colour and the voice's own word say which way it went */}
          <Figure x={FX} y={PHONE.figures.y[0] + drift(f, 2.6, 67)} size={200} to="8%" f={f} at={C + 4} lock={C + 20} tone="loss" prefix="falls nearly" prefixSize={84} anchor="start" rot={0.14 + drift(f, 0.1, 83)} />
          <Figure x={FX} y={PHONE.figures.y[1] + drift(f, 2.4, 59, 2)} size={128} to="£14,400" f={f} at={C + 20} lock={C + 40} tone="loss" anchor="start" rot={-0.13 + drift(f, 0.1, 71, 1)} />
        </>
      }
    />
  );
};

// ------------------------------------------------------------------------------------ shot 4: the CARD insert
// An insert is bare wall: nothing of the world is in frame, and the one object is large in the `screen` layer.
const CardShot: React.FC<{f: number}> = ({f}) => {
  const S = shot('CARD');
  return (
    <World
      frame={f}
      camera={S.cam}
      cuts={CUTS}
      show={S.show}
      far={S.far(f)}
      screen={<StampCard x={960} y={540} k={2.6} f={f} at={D - 40} off={D + 46} stamps={[D - 30, D + 10, D + 26]} />}
    />
  );
};

// ------------------------------------------------------------------------------- shot 5: the ending's frame
// The world does all of it: the reset, the blank flap and the disc's turn are cues.
const Ending: React.FC<{f: number}> = ({f}) => {
  const S = shot('PAIR-A');
  return <World frame={f} camera={S.cam} cuts={CUTS} state={DEMO.at(f, skyOf(S.cam(f)))} show={S.show} />;
};

// -------------------------------------------------------------------------------------- the shared objects
// A plain frame of wall and table at scale 1 (world units = screen pixels), nothing of the world in it.
const SHELF: Cam = {x: 960, y: 540, s: 1};
const BARE = {cash: false, invested: false, counter: false, card: false, disc: false, tents: false};
const shelfCam = (g: number) => camDrift(SHELF, g, 2);

// the account card with its rate dial, comment slips, month pips, year slips, an envelope
const ShelfOne: React.FC<{f: number}> = ({f}) => {
  const t = G;
  return (
    <World
      frame={f}
      camera={shelfCam}
      cuts={CUTS}
      show={BARE}
      screen={
        <>
          {/* the needle swings up with weight; a second, blue one drops in and labours up to the average */}
          <AccountCard x={380} y={985} f={f} at={t + 4} out={t + 96} dialAt={t + 12} needles={[{to: 5.2, at: t + 24}, {to: 2.4, at: t + 48, color: BLUE, drop: true}]} fan={{from: 2.4, to: 5.2, p: seg(f, t + 66, t + 76)}} />
          <CommentSlip x={1040} y={250} text="why not just wait?" f={f} at={t + 10} out={t + 92} caret />
          <CommentSlip x={944} y={372} f={f} at={t + 16} out={t + 94} seed={4} rot={-1} />
          <MonthPips x={1050} y={560} f={f} at={t + 22} out={t + 96} fillAt={t + 32} upto={11} ring={11} ringAt={t + 62} />
          <Envelope x={1570} y={380} word="fund charge" open={1 - eo(seg(f, t + 56, t + 64))} f={f} at={t + 14} out={t + 94} />
          {['2017', '2018', '2019'].map((year, i) => (
            <YearSlip key={year} x={1410 + 170 * i} y={[905, 890, 910][i]} year={year} from={{x: 1580, y: 1240}} rot={[-8, 2, 9][i]} f={f} at={t + 26 + 5 * i} out={t + 92 + 2 * i} seed={15 + i} />
          ))}
        </>
      }
    />
  );
};

// stand signs, string tags (a small one and the big one), a rosette
const ShelfTwo: React.FC<{f: number}> = ({f}) => {
  const t = J;
  return (
    <World
      frame={f}
      camera={shelfCam}
      cuts={CUTS}
      show={BARE}
      screen={
        <>
          <StringTag x={330} y={-20} len={250} lines={['the index', 'itself']} f={f} at={t + 6} out={t + 90} drop />
          <Rosette x={860} y={300} r={84} f={f} at={t + 20} out={t + 88} />
          {/* the big tag is the same object, bigger: it hangs blank, then its one word is written on */}
          <StringTag x={1420} y={-40} len={150} size={150} lines={['When?']} a0={14} period={37} f={f} at={t + 10} out={t + 94} print={t + 44} />
          <StandSign x={300} y={990} text="HANDS OFF" f={f} at={t + 8} out={t + 98} />
          <StandSign x={740} y={990} text="SELL" f={f} at={t + 16} out={t + 98} tip={t + 60} seed={11} />
          <StandSign x={1070} y={990} text="HOLD" f={f} at={t + 24} out={t + 98} seed={13} />
          <StandSign x={1500} y={990} text="Subscribe" f={f} at={t + 32} out={t + 98} seed={17} />
        </>
      }
    />
  );
};

// a paper house, a paper umbrella, a disc that rolls away, and two what-if stacks in the pale tissue stock
const ShelfThree: React.FC<{f: number}> = ({f}) => {
  const t = K;
  return (
    <World
      frame={f}
      camera={shelfCam}
      cuts={CUTS}
      show={BARE}
      // bundles are world things: honest heights, 4.11 and 1.13 bundles (the plan's "what the best year made" and
      // "what the cash pot made in ten years")
      world={
        <>
          <TissueStack x={1290} band={GREEN} pounds={41124} f={f} at={t + 30} out={t + 84} />
          <TissueStack x={1590} band={BLUE} pounds={11282} f={f} at={t + 44} out={t + 86} light seed={5} />
        </>
      }
      screen={
        <>
          <PaperHouse x={300} y={990} w={330} f={f} at={t + 6} out={t + 90} />
          <PaperUmbrella x={760} y={990} r={170} f={f} at={t + 14} out={t + 80} />
          <Disc x={1010} y={930} r={58} face="or" from="vs" p={seg(f, t + 44, t + 54)} f={f} at={t + 24} out={t + 70} exit="roll" />
        </>
      }
    />
  );
};
