import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
import {ShotView} from './markKit';
import {SHOTS, END} from './roadShots';

// Road to £100K, episode 2, in the "real screen + marker" look: his own app recordings and photo fill the frame,
// with marker and handwriting on top; where there is nothing real to show, a dark page is written on by hand.
export const RoadMarked: React.FC = () => {
  const f = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const t = f / fps;
  let i = 0;
  for (let n = 0; n < SHOTS.length; n++) if (t >= SHOTS[n].t) i = n;
  const shot = SHOTS[i];
  const end = i + 1 < SHOTS.length ? SHOTS[i + 1].t : END;
  return (
    <AbsoluteFill style={{background: '#05080f'}}>
      <ShotView key={i} shot={shot} t={t} end={end} frame={f} W={W} H={H} />
    </AbsoluteFill>
  );
};
