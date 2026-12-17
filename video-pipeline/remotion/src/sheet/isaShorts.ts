import words from '../../../projects/isa-millionaires/words.json';
import cuts from './isaShorts.json';

// The 8-second Shorts cut from the ISA video. Each is one to three stretches of the long video's voice (isaShorts.json,
// in its seconds, cut on the pauses measured in the sound: the word times run up to 0.3 s late) laid end to end from
// its lead. The pictures are in IsaShort.tsx.
export const SHORT_SECONDS = 8;
type Cut = {lead: number; gap: number; segs: number[][]};
const CUTS = cuts as Record<string, Cut>;
const W = words as {w: string; s: number; e: number}[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9£%'-]/g, '');

// when a phrase is said, in the Short's own seconds: found inside the Short's stretches only
export const clock = (id: string) => (phrase: string, nth = 1): number => {
  const q = phrase.split(/\s+/).map(norm).filter(Boolean);
  let o = CUTS[id].lead, seen = 0;
  for (const [from, to] of CUTS[id].segs) {
    for (let i = 0; i + q.length <= W.length; i++) {
      if (W[i].s < from - 0.1 || W[i].s > to + 0.05) continue;
      if (q.every((x, j) => norm(W[i + j].w) === x) && ++seen === nth) return Math.max(0, o + W[i].s - from - 0.1);
    }
    o += to - from + CUTS[id].gap;
  }
  throw new Error(`Short ${id}: the voice never says "${phrase}" (occurrence ${nth})`);
};
