import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
import {Beat, BeatView, BeatViewTall, Screen} from './phoneKit';
import {BEATS as ALL} from './roadBeats';
import {SHORTS} from './roadShorts';
import {ISA_BEATS} from './isaBeats';
import {ISA_SHORTS} from './isaShorts';

// Road to £100K, episode 2, in the "phone on white" look: his whole phone on one side, clean type on the other.
// A beat with no phone of its own keeps the last one on screen, so there is always something real in the frame.
// which beat is live at t, and which screen is on the phone (the latest screen change at or before t)
export const pick = (t: number, BEATS: Beat[] = ALL) => {
  let i = 0;
  for (let n = 0; n < BEATS.length; n++) if (t >= BEATS[n].t) i = n;
  const beat = BEATS[i];
  // every screen change, in order: a beat's own phone, then any further screens inside it
  let screen: Screen | undefined, screenT = 0;
  outer: for (let n = i; n >= 0; n--) {
    const all: [number, Screen][] = [...(BEATS[n].phone ? ([[BEATS[n].t, BEATS[n].phone]] as [number, Screen][]) : []), ...(BEATS[n].phones ?? [])];
    for (let m = all.length - 1; m >= 0; m--) {
      const [st, p] = all[m];
      if (st > t) continue;
      const live = n === i;
      if (!live && 'src' in p && p.src.endsWith('.mp4')) {
        // a clip from an earlier beat is not carried over: its closing still is, or the screen before it
        if (!p.then) continue;
        screen = {src: p.then, covers: p.covers};
      } else screen = live || !('src' in p) ? p : {...p, hl: []};
      screenT = st;
      break outer;
    }
  }
  if (beat.bare) screen = undefined;
  return {i, beat, screen, screenT};
};

export const RoadPhone: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const {i, beat, screen, screenT} = pick(t);
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <BeatView key={i} beat={beat} screen={screen} screenT={screenT} t={t} prevSide={i > 0 && !ALL[i - 1].end ? ALL[i - 1].side ?? 'R' : undefined} />
    </AbsoluteFill>
  );
};

// A Short cut from the episode: one or more stretches of the long video, upright. Inside each stretch the frame
// count is the long video's own, so a clip on the phone starts where it does there. The picture holds on the last
// word for the half second the composition runs past it.
const ShortInner: React.FC<{to: number; beats: Beat[]}> = ({to, beats}) => {
  const {fps} = useVideoConfig();
  const t = Math.min(useCurrentFrame() / fps, to - 0.02);
  const {i, beat, screen, screenT} = pick(t, beats);
  return <BeatViewTall key={i} beat={beat} screen={screen} screenT={screenT} t={t} />;
};
export const RoadPhoneShort: React.FC<{short: string}> = ({short}) => {
  const {fps} = useVideoConfig();
  const {segs, beats} = SHORTS[short];
  let start = 0;
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      {segs.map(([from, to], n) => {
        const at = start;
        const last = n === segs.length - 1;
        start += Math.round((to - from) * fps);
        return (
          <Sequence key={n} from={at} durationInFrames={last ? undefined : Math.round((to - from) * fps)}>
            <Sequence from={-Math.round(from * fps)}>
              <ShortInner to={to} beats={beats} />
            </Sequence>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// "7,730 People in the UK Did This": the same look, type and charts first, his ISA on the phone twice.
export const IsaPhone: React.FC = () => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const {i, beat, screen, screenT} = pick(t, ISA_BEATS);
  const prev = i > 0 ? ISA_BEATS[i - 1] : undefined;
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <BeatView key={i} beat={beat} screen={screen} screenT={screenT} t={t} prevSide={prev && !prev.bare && !prev.end ? prev.side ?? 'R' : undefined} />
    </AbsoluteFill>
  );
};

// An 8-second Short from the ISA video: one upright page on its own clock (isaShorts.ts).
export const IsaShort: React.FC<{short: string}> = ({short}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const {i, beat, screen, screenT} = pick(t, ISA_SHORTS[short]);
  return <BeatViewTall key={i} beat={beat} screen={screen} screenT={screenT} t={t} />;
};
