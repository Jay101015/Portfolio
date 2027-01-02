import React from 'react';
import {BASE, BD, BLUE, BW, Cam, GREEN, H, TABLE_TOP, W, back, camT, cardAt, cardK, counterK, guardCam, lift, nailAt, seg, tentK, tentY} from './kit';
import {Board, Contact, Defs, Svg, Table, Wall} from './Paper';
import {Loose, Tower} from './Bundle';
import {COUNTER_H, COUNTER_W, FlapCounter, HANG} from './Flap';
import {STAMP_CARD, StampCard, TentCard} from './Props';
import {KIT_CUTS, TowerState, WorldState, skyOf, twoShot, worldAt} from './Timeline';

// THE WORLD: one table, one wall, two towers of bundles, a year counter and a stamp card. One component draws it
// for the whole video, from worldAt(frame), so every section shows the same thing at the same moment.
//
//   <World frame={f} />                                   the canonical two-shot on that frame
//   <World frame={f} camera={(g) => camDrift(solo('cash', g, {since: CUT}), g)} cuts={[CUT]} show={{invested: false, counter: false, card: false}} />
//   <World frame={f} camera={cam} world={<…/>} screen={<…/>} />     with your own overlays
//
// LAYERS, back to front:
//   wall                       (world)
//   behind     your things on the wall, behind everything          (world units, under the camera)
//   counter, stamp card        (world, on the wall)
//   sheds      bundles a tower has lost: they go off the BACK of the tower and drop behind the table's far edge
//   table                      (world)
//   towers, tent cards         (world)
//   world      your things in the world, in front of the towers    (world units, under the camera)
//   screen     your figures and labels                             (screen pixels; place them with P(wx, wy, cam))
//   air        bundles still falling in                            (world: they pass IN FRONT of your labels)
//   top        anything that must sit over the falling bundles     (screen pixels)
//
// THE CAMERA is {x, y, s}: the world point in the middle of the frame, and a scale. It may hold, drift or pull
// back; it never pushes in; a closer look is a cut. Pass the camera as a FUNCTION of the frame, (g) => Cam, and
// list the frames you cut on in `cuts`: World then works the camera out for this frame and the one before and
// THROWS if the scale rises on a frame that is not a cut. (A plain Cam value still draws, but World cannot see
// the frame before, so nothing checks it: tools/check.sh lists those rises instead.)

/** where things hang on the wall at a camera scale: see nailAt(), cardAt() and the K functions in kit.ts */
export {cardAt, cardK, counterK, nailAt, tentK, tentY} from './kit';
/** nothing on the wall comes nearer a tower than this, in screen pixels, on any frame (World throws if it does) */
export const CLEAR = 48;

/** Set `worldProbe.on` to be told the camera World used on each frame it draws (tools/check uses it to list every
 *  rise in scale, whichever way the camera was passed). Not for use in a section. */
export const worldProbe: {on?: (r: {frame: number; cam: Cam; cut: boolean; checked: boolean}) => void} = {};

// mixes every colour towards the board by m: the back plane
const paler = (m: number) => `${(1 - m).toFixed(3)} 0 0 0 ${(m * 0.973).toFixed(4)}  0 ${(1 - m).toFixed(3)} 0 0 ${(m * 0.976).toFixed(4)}  0 0 ${(1 - m).toFixed(3)} 0 ${(m * 0.973).toFixed(4)}  0 0 0 1 0`;

/** the box a standing tower fills, in world units (its top note included) */
export const towerBox = (tw: TowerState) => {
  const xs = tw.placed.filter((b) => !b.air).map((b) => b.x);
  return {x0: tw.x + Math.min(0, ...xs) - BW / 2, x1: tw.x + Math.max(0, ...xs) + BW / 2, y0: BASE - tw.height - BD, y1: BASE};
};

export type Show = {
  wall?: boolean;
  table?: boolean;
  /** the cash tower, with its tent card and shadow */
  cash?: boolean;
  /** the invested tower, with its tent card and shadow */
  invested?: boolean;
  /** the two tent cards ("IN CASH", "INVESTED") */
  tents?: boolean;
  counter?: boolean;
  card?: boolean;
  /** the 2-frame impact shake */
  shake?: boolean;
};

export const World: React.FC<{
  /** the ABSOLUTE video frame */
  frame: number;
  /** The camera, best as a function of the frame: (g) => camDrift(solo('cash', g, {since: CUT}), g). World calls
   *  it for this frame and the one before and throws on a push-in. Default: the canonical two-shot. */
  camera?: Cam | ((frame: number) => Cam);
  /** the frames this shot cuts on (the first frame of each new camera): a jump in scale is allowed there and on
   *  the first frame of a section or of an epoch, and nowhere else */
  cuts?: number[];
  /** hide parts: everything is shown unless its flag is false */
  show?: Show;
  /** override the world's state (default worldAt(frame)): e.g. {...worldAt(f), year: 2017}. See README. */
  state?: WorldState;
  behind?: React.ReactNode;
  world?: React.ReactNode;
  screen?: React.ReactNode;
  top?: React.ReactNode;
  /** words on the two tent cards */
  labels?: {cash: string; invested: string};
  /** 0 to 1: push the whole world back (paler, a touch soft) when something stands in front of it in `screen`,
   *  e.g. the phone. Depth comes from tint, not from a camera blur. 0.34 is a good back plane. */
  far?: number;
}> = ({frame, camera, cuts, show = {}, state, behind, world, screen, top, labels = {cash: 'IN CASH', invested: 'INVESTED'}, far = 0}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const f = frame;
  const camOf = typeof camera === 'function' ? camera : camera === undefined ? twoShot : null;
  const cam = guardCam(camOf ? camOf(f) : (camera as Cam));
  const isCut = KIT_CUTS.includes(f) || (cuts ?? []).includes(f) || (state !== undefined && state.since === f);
  if (camOf && !isCut && f > 0) {
    const before = guardCam(camOf(f - 1));
    if (cam.s > before.s + 1e-6) throw new Error(`World: the camera pushes in on frame ${f} (scale ${before.s.toFixed(4)} to ${cam.s.toFixed(4)}). It may hold, drift or pull back; a closer look is a cut: list the frame in cuts={[...]}.`);
  }
  worldProbe.on?.({frame: f, cam, cut: isCut, checked: !!camOf});
  const w = state ?? worldAt(frame, skyOf(cam));
  const on = (k: keyof Show) => show[k] !== false;
  const t = f - w.since;
  const up = 0.7 + 0.3 * back(seg(t, 0, 8), 3);
  const k = tentK(cam.s), ty = tentY(cam.s);
  const towers = [w.cash, w.invested].filter((tw) => on(tw.id));
  const nail = nailAt(cam.s), cK = counterK(cam.s), card = cardAt(cam.s), dK = cardK(cam.s);
  // the signs on the wall keep clear of the towers: at least CLEAR screen px on every frame
  const signs = [
    ...(on('counter') ? [{name: 'year counter', x0: nail.x - (COUNTER_W * cK) / 2, x1: nail.x + (COUNTER_W * cK) / 2, y0: nail.y + HANG * cK, y1: nail.y + (HANG + COUNTER_H) * cK}] : []),
    ...(on('card') && w.card.at !== null ? [{name: 'stamp card', x0: card.x - (STAMP_CARD.w * dK) / 2, x1: card.x + (STAMP_CARD.w * dK) / 2, y0: card.y - (STAMP_CARD.h * dK) / 2, y1: card.y + (STAMP_CARD.h * dK) / 2}] : []),
  ];
  for (const tw of towers) {
    const box = towerBox(tw);
    for (const sg of signs) {
      if (sg.y1 < box.y0 || sg.y0 > box.y1) continue;
      const gap = Math.max(box.x0 - sg.x1, sg.x0 - box.x1) * cam.s;
      if (gap < CLEAR) throw new Error(`World: on frame ${f} the ${sg.name} is ${gap.toFixed(0)} px from the ${tw.id} tower (the least is ${CLEAR}). Hide it (show={{${sg.name === 'stamp card' ? 'card' : 'counter'}: false}}) or use a wider camera.`);
    }
  }
  return (
    <Board shake={on('shake') ? w.shake : undefined}>
      <Svg>
        <Defs />
        {far > 0 ? (
          <filter id={`far${id}`} x={0} y={0} width={W} height={H} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={(3.2 * far).toFixed(2)} />
            <feColorMatrix type="matrix" values={paler(far)} />
          </filter>
        ) : null}
        <g filter={far > 0 ? `url(#far${id})` : undefined}>
        <g transform={camT(cam)}>
          {on('wall') ? <Wall /> : null}
          {behind}
          {on('counter') ? <FlapCounter x={nail.x} y={nail.y} scale={cK} from={w.counter.from} to={w.counter.to} p={w.counter.p} swing={w.counter.swing} /> : null}
          {on('card') ? <StampCard x={card.x} y={card.y} k={dK} f={f} at={w.card.at} stamps={w.card.stamps} /> : null}
          {/* what a tower has shed goes off its back and drops behind the table: drawn under both, so the table's
              far edge hides it and it never crosses the front of the stack */}
          {towers.map((tw) => (tw.flying.length ? <Loose key={tw.id} x={tw.x} y={BASE} band={tw.band} flying={tw.flying} /> : null))}
          {on('table') ? <Table yTop={TABLE_TOP} /> : null}
          {towers.map((tw) => (
            <Contact key={tw.id} x={tw.x + 6} y={BASE + 2} w={226} />
          ))}
          {towers.map((tw) => (
            <g key={tw.id} style={{filter: lift(8, 0.3)}}>
              <Tower x={tw.x} y={BASE} band={tw.band} placed={tw.placed} which="rest" f={f + (tw.id === 'invested' ? 11 : 0)} />
            </g>
          ))}
          {on('tents') && on('cash') ? <TentCard x={w.cash.x} y={ty} k={k} text={labels.cash} stripe={BLUE} up={up} rot={0.45 * Math.sin((2 * Math.PI * f) / 53)} seed={3} /> : null}
          {on('tents') && on('invested') ? <TentCard x={w.invested.x} y={ty} k={k} text={labels.invested} stripe={GREEN} up={up} rot={0.45 * Math.sin((2 * Math.PI * f) / 57 + 1)} seed={4} /> : null}
          {world}
        </g>
        </g>
        {screen}
        {/* whatever is still falling in passes in front of the figures */}
        <g transform={camT(cam)}>
          {towers.map((tw) => (
            <Tower key={tw.id} x={tw.x} y={BASE} band={tw.band} placed={tw.placed} which="air" />
          ))}
        </g>
        {top}
      </Svg>
    </Board>
  );
};
