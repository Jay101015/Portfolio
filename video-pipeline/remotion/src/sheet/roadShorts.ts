import {Beat, GRN, RED} from './phoneKit';
import {at, bar, BEATS, big, isa, lab, mid, sm} from './roadBeats';

// The Shorts cut from episode 2. Each is one or more stretches of the long video's voice (segs, in its seconds) and
// the long video's beats, with the few a Short needs changed: a Short has to say its number in its first frame, and
// has to stand without the minutes before it.

const swap = (changes: [number, Partial<Beat>][]): Beat[] =>
  BEATS.map((b) => {
    const c = changes.find(([t]) => Math.abs(t - b.t) < 0.01);
    return c ? {...b, ...c[1]} : b;
  });

export type ShortDef = {segs: [number, number][]; beats: Beat[]};

export const SHORTS: Record<string, ShortDef> = {
  // the hook, then the Covid story to "I just left it". The old story is type alone: today's account on the phone
  // under it read as the wrong numbers.
  panic: {
    segs: [
      [0, 5.96],
      [21.1, 54.6],
    ],
    beats: swap([
      [at('just after covid') - 0.15, {bare: true, lines: [lab(0, 'Last time, just after Covid'), big(at('about three grand') - 0.1, '£3k'), big(at('into eleven grand') - 0.05, '→ £11k', GRN), sm(at('in crypto') - 0.1, 'in crypto')]}],
      [
        at('and then i sat there'),
        {
          bare: true,
          phone: undefined,
          lines: [
            lab(0, 'Then I sat there and watched it go'),
            big(0, '£11k'),
            {k: 'steps', cap: 130, parts: [[at('ten,') - 0.1, '→ 10'], [at('eight,') - 0.1, '→ 8'], [at('six,') - 0.1, '→ 6']]},
            big(at('four and a half') - 0.1, '£4.5k', RED),
            mid(at('and i sold') + 0.1, 'and I sold.'),
            sm(at('pure emotion') - 0.1, 'Pure emotion. Almost everything wrong.'),
          ],
        },
      ],
    ]),
  },
  // "this payday I put nothing into investments", Portugal, "I wasn't thinking about Ethereum"
  portugal: {
    segs: [[248.715, 281.15]],
    beats: swap([
      [
        at('and this payday i put nothing'),
        {phone: isa([{at: at('nothing into investments') - 0.1, box: [838, 1756, 300, 104]}]), lines: [lab(-1, 'Into investments this payday'), {k: 'big', at: -1, text: '£0', pop: at('zero', 2) + 0.12}, sm(at('it was a harder month') - 0.05, 'It was a harder month')]},
      ],
      [at('i thought about whether'), {lines: [lab(0, 'I thought about whether to tell you'), sm(at("doesn't look great") - 0.1, 'Doesn’t look great on an investing channel'), mid(at('more useful than pretending') - 0.1, 'More useful than pretending')]}],
      [
        at('i had to choose between'),
        {
          phone: isa([{at: at('the market can wait') - 0.1, box: [838, 1756, 300, 104]}]),
          lines: [lab(0, 'I had to choose: savings or investing'), big(at('kept the savings') - 0.1, 'Savings', GRN), mid(at('so the grand went there') - 0.1, '£1,000 → the house', GRN), sm(at('the market can wait') - 0.1, 'The market can wait a month')],
        },
      ],
      [
        at('and standing under that waterfall'),
        {phone: {photo: 'portugal.jpg', pos: '55% 15%', zoom: 1.2, push: true}, lines: [mid(0, 'Under that waterfall, in the rain'), lab(at("i wasn't thinking") - 0.05, 'I wasn’t thinking about'), big(at('about ethereum') + 0.2, 'Ethereum')]},
      ],
    ]),
  },
  // "the grand I saved is nearly double what I'm down", to "big enough to matter"
  // the two boxes of the long video ring the stock rows alone, so here the list is left unmarked
  payday: {
    segs: [[283.8, 315.45]],
    beats: swap([
      [
        at('and this is what i actually took'),
        {phone: {src: 'i-main.png'}, lines: [big(-1, '£1,000 saved', GRN), bar(-1, 1, GRN), mid(at("what i'm down") - 0.1, 'Down about £545, crypto + stocks', RED), bar(at("what i'm down") + 0.15, 0.545, RED), mid(at('nearly double') - 0.1, 'Nearly double')]},
      ],
      // the three rows a size up: one small line fewer
      [at('think about it with your own numbers'), {lines: (BEATS.find((b) => Math.abs(b.t - at('think about it with your own numbers')) < 0.01) as Beat).lines.filter((l) => !(l.k === 'small' && l.text.startsWith('the same as')))}],
    ]),
  },
};

export const shortSeconds = (id: string) => SHORTS[id].segs.reduce((a, [f, t]) => a + t - f, 0) + 0.5;
