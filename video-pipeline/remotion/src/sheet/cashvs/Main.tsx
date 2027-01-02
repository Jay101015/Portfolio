import React from 'react';
import {useCurrentFrame} from 'remotion';
import {END, sectionAt} from './time';
import {S1} from './sections/S1';
import {S2} from './sections/S2';
import {S3} from './sections/S3';
import {S4} from './sections/S4';
import {S5} from './sections/S5';
import {S6} from './sections/S6';
import {S7} from './sections/S7';
import {S8} from './sections/S8';

// Composition "CashVs": the whole video, END frames long. It shows the right section for the current frame.
// Sections are NOT wrapped in a Sequence: inside a section useCurrentFrame() is the absolute video frame.
// To work on one section, replace its file in sections/ and render only its range (tools/render.sh CashVs a b).
const PARTS = [S1, S2, S3, S4, S5, S6, S7, S8];
export const CASHVS_FRAMES = END;

export const CashVs: React.FC = () => {
  const f = useCurrentFrame();
  const Part = PARTS[sectionAt(f)];
  return <Part />;
};
