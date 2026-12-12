import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
import {BeatView, Screen} from './phoneKit';
import {BEATS} from './roadBeats';

// Road to £100K, episode 2, in the "phone on white" look: his whole phone on one side, clean type on the other.
// A beat with no phone of its own keeps the last one on screen, so there is always something real in the frame.
export const RoadPhone: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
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
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <BeatView key={i} beat={beat} screen={screen} screenT={screenT} t={t} prevSide={i > 0 && !BEATS[i - 1].end ? BEATS[i - 1].side ?? 'R' : undefined} />
    </AbsoluteFill>
  );
};
