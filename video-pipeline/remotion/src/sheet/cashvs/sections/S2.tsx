import React from 'react';
import {useCurrentFrame} from 'remotion';
import {World} from '../World';
import {twoShot} from '../Timeline';
import {camDrift} from '../kit';

// Section S2: scenes 4-8, the rules, 2017 (the world has rewound to 1 January 2017).
//
// STUB. Replace this file and nothing else. The contract:
//   - export a component called S2 that takes no props;
//   - useCurrentFrame() here is the ABSOLUTE frame of the whole video (Main does not wrap sections in a Sequence),
//     so cue everything with F('phrase') from ../time and never subtract the section's start. Keep your beats in
//     one list of your own at the top of this file: const B = beats(2, {name: 'phrase', ...}) (it throws if a
//     phrase is not said inside this section). The kit's cue table in ../Timeline.ts is not yours to edit;
//   - this section owns frames SECTIONS[1].from up to (not including) SECTIONS[1].to and is not mounted outside them;
//   - draw the world with <World frame={f} .../> so it agrees with the sections either side.
export const S2: React.FC = () => {
  const f = useCurrentFrame();
  // the camera is passed as a FUNCTION of the frame: World then checks every frame against the one before it and
  // throws on a push-in. List the frames you cut on in cuts={[...]}.
  return <World frame={f} camera={(g) => camDrift(twoShot(g), g)} />;
};
