// Prints the voice clock and the world's state from the shell (run through tools/state.sh).
import {worldAt, twoShot, CUES} from '../Timeline';
import {F, SCENE, SECTIONS, END, said, clock, sceneAt} from '../time';

declare const process: {argv: string[]};
const args = process.argv.slice(2);
const row = (f: number) => {
  const w = worldAt(f), c = twoShot(f);
  return {frame: f, time: clock(f), scene: sceneAt(f), year: w.year, cash: w.cash.pounds, cashProgress: +w.cash.progress.toFixed(2), invested: w.invested.pounds, investedProgress: +w.invested.progress.toFixed(2), stamps: w.card.down.filter(Boolean).length, card: w.card.at !== null, disc: w.disc ? w.disc.face : null, twoShotScale: +c.s.toFixed(3)};
};
if (args[0] === '--scenes') {
  console.log(JSON.stringify({end: END, scenes: SCENE.slice(1, 45).map((f) => row(f)), sections: SECTIONS}));
} else if (args[0] === '--f') {
  const nth = Number(args[2] ?? 1);
  console.log(`"${args[1]}" is said ${said(args[1])} time(s); occurrence ${nth} starts on frame ${F(args[1], nth)} and ends on frame ${F(args[1], nth, true)}`);
} else if (args[0] === '--cues') {
  for (const c of CUES) {
    const f = (typeof c.on === 'number' ? c.on : typeof c.on === 'string' ? F(c.on) : F(c.on[0], c.on[1] ?? 1, c.on[2] ?? false)) + (c.ofs ?? 0);
    console.log(String(f).padStart(6), clock(f).padStart(7), ' scene', String(sceneAt(f)).padStart(2), ' ', c.k.padEnd(9), c.k === 'disc' ? (c.to ?? 'off') : c.k === 'card' ? (c.off ? 'off' : 'up') : 'to' in c ? `to £${c.to.toLocaleString('en-GB')}` : 'year' in c ? c.year || 'blank' : 'n' in c ? `stamp ${c.n}` : '', typeof c.on === 'number' ? '' : `  on ${JSON.stringify(c.on)}`);
  }
} else {
  for (const a of args) console.log(JSON.stringify(row(Number(a))));
}
