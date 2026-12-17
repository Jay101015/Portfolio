import words from '../../../projects/isa-millionaires/words.json';
import cuts from './isaShorts.json';
import {Beat, GRN, RED} from './phoneKit';
import {big, lab, mid, sm} from './roadBeats';

// The 8-second Shorts cut from the ISA video. Each is one to three stretches of the long video's voice (isaShorts.json,
// in its seconds, cut on the pauses measured in the sound) laid end to end from LEAD, with one upright page of its
// own: the number is on frame 0, and the picture holds to 8 s after the last word.
export const SHORT_SECONDS = 8;
const LEAD = 0.06;
type Cut = {gap: number; segs: number[][]};
const CUTS = cuts as Record<string, Cut>;
const W = words as {w: string; s: number; e: number}[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9£%'-]/g, '');

// when a phrase is said, in the Short's own seconds: found inside the Short's stretches only
const clock = (id: string) => (phrase: string, nth = 1): number => {
  const q = phrase.split(/\s+/).map(norm).filter(Boolean);
  let o = LEAD, seen = 0;
  for (const [from, to] of CUTS[id].segs) {
    for (let i = 0; i + q.length <= W.length; i++) {
      if (W[i].s < from - 0.1 || W[i].s > to) continue;
      if (q.every((x, j) => norm(W[i + j].w) === x) && ++seen === nth) return Math.max(0, o + W[i].s - from - 0.07);
    }
    o += to - from + CUTS[id].gap;
  }
  throw new Error(`Short ${id}: the voice never says "${phrase}" (occurrence ${nth})`);
};

const race = clock('race'), fees = clock('fees'), first = clock('first100k'), sal = clock('salary'), cry = clock('crypto'), five = clock('fivehundred');
const GREY = '#9aa1ad';

export const ISA_SHORTS: Record<string, Beat[]> = {
  race: [
    {
      t: 0,
      bare: true,
      lines: [
        big(-1, '£300 a month'),
        lab(-1, 'Two people. Same money. 30 years.'),
        {
          k: 'rows',
          rows: [
            {at: race('for thirty years') - 0.9, label: 'In a cash ISA, at about 3%', value: 175000, frac: 0.478, c: GREY, grow: 1.0},
            {at: race('for thirty years') - 0.3, label: 'Invested, at about 7%', value: 366000, frac: 1, c: GRN, grow: 1.6},
          ],
        },
        big(race('a hundred and ninety') - 0.05, '£190,000 apart', GRN),
        sm(race('a hundred and ninety') + 0.9, '7% is the long-run average, not a promise'),
      ],
    },
  ],
  fees: [
    {
      t: 0,
      bare: true,
      lines: [
        big(-1, '1% more in fees'),
        lab(-1, '£500 a month for 36 years'),
        {
          k: 'rows',
          rows: [
            {at: fees("you don't end up") - 0.2, label: 'With low fees', value: 1000000, frac: 1, c: GRN, grow: 0.8},
            {at: fees('you end up with') - 0.1, label: 'Paying 1% a year more', value: 784000, frac: 0.784, c: GREY, grow: 1.2},
          ],
        },
        big(fees('seven hundred and eighty-four') + 0.9, '−£216,000', RED),
        sm(fees('seven hundred and eighty-four') + 1.4, 'for a number most people never check'),
      ],
    },
  ],
  first100k: [
    {
      t: 0,
      bare: true,
      lines: [
        big(-1, 'Your first £100k'),
        lab(-1, 'on £500 a month'),
        mid(first('about eleven years') - 0.1, 'takes about 11 years'),
        {k: 'bar', at: first('about eleven years'), frac: 1},
        mid(first('so most of the money') - 0.25, 'The last £100k: 17 months', GRN),
        {k: 'bar', at: first('so most of the money') - 0.15, frac: 0.13, c: GRN},
        sm(first('turns up at the end') - 0.1, 'Most of the money turns up at the end'),
      ],
    },
  ],
  salary: [
    {
      t: 0,
      bare: true,
      lines: [
        big(-1, '£1m in an ISA'),
        mid(sal('forty grand') - 0.1, '= £40,000 a year, tax free', GRN),
        lab(sal('a fifty-one grand') - 0.2, 'From a job, that takes'),
        big(sal('a fifty-one grand') - 0.1, 'a £51,000 salary'),
        mid(sal('for doing nothing') - 0.1, 'for doing nothing'),
        sm(sal('that the taxman') - 0.1, 'that the taxman can’t touch'),
      ],
    },
  ],
  crypto: [
    {
      t: 0,
      bare: true,
      lines: [
        big(-1, '£3k → £11k'),
        lab(-1, 'Me, just after Covid, in crypto'),
        {
          k: 'path',
          max: 11000,
          pts: [
            {at: -1, x: 0.14, v: 3000, label: '£3k'},
            {at: cry('eleven grand') - 0.1, x: 0.38, v: 11000, label: '£11k', c: GRN},
            {at: cry('and then it started') + 0.5, x: 0.55, v: 9000, label: '', c: RED},
            {at: cry('and then it started') + 1.0, x: 0.72, v: 6500, label: '', c: RED},
            {at: cry('out of pure emotion') - 0.15, x: 0.9, v: 4500, label: '£4.5k', c: RED, tag: 'SOLD'},
          ],
        },
        mid(cry('and then it started') - 0.05, 'Then it started falling', RED),
        mid(cry('out of pure emotion') - 0.1, 'I sold. Out of pure emotion.'),
        big(cry('out of pure emotion') + 0.9, '−£6,500', RED),
      ],
    },
  ],
  fivehundred: [
    {
      t: 0,
      bare: true,
      lines: [
        big(-1, '£500 a month'),
        lab(-1, 'invested, at about 7% a year'),
        mid(five('for thirty years') - 0.1, '30 years'),
        big(five('six hundred and ten') - 0.1, '£610,000', GRN),
        mid(five('a bit over thirty-six') - 0.1, 'a bit over 36 years'),
        big(five("that's the million") - 0.05, '£1,000,000', GRN),
        sm(five("that's the million") + 0.5, 'Not a promise. Some years are horrible.'),
      ],
    },
  ],
};
