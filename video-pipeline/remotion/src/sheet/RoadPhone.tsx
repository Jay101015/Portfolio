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
  let screen: Screen | undefined, screenT = 0;
  for (let n = i; n >= 0; n--) {
    const p = BEATS[n].phone;
    if (p) {
      // a clip that has ended is not carried over: fall back to the still before it
      if (n !== i && 'src' in p && p.src.endsWith('.mp4')) continue;
      screen = n === i || !('src' in p) ? p : {...p, hl: []};
      screenT = BEATS[n].t;
      break;
    }
  }
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <BeatView key={i} beat={beat} screen={screen} screenT={screenT} t={t} />
    </AbsoluteFill>
  );
};
