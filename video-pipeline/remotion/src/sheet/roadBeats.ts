import words from '../../../projects/road-to-100k-ep2/words.json';
import {finder} from './kitDark';
import {AMB, Beat, BLU, GRN, Hl, Line, RED, Screen} from './phoneKit';

// Road to £100K, episode 2, in the "phone on white" look: every beat, in order. Times are the voice's own word
// times (at() counts occurrences from 1). Highlight boxes are in the screenshot's pixels (1206 x 2622).

export const at = finder(words as {w: string; s: number; e: number}[]);
export const END = 349;

export const lab = (t: number, text: string): Line => ({k: 'label', at: t, text});
export const big = (t: number, text: string, c?: string): Line => ({k: 'big', at: t, text, c});
export const mid = (t: number, text: string, c?: string, strike?: number): Line => ({k: 'mid', at: t, text, c, strike});
export const sm = (t: number, text: string, c?: string): Line => ({k: 'small', at: t, text, c});
export const bar = (t: number, frac: number, c?: string): Line => ({k: 'bar', at: t, frac, c});

const CBG = '#0c1221';
const noGreen: [number, number, number, number, string] = [30, 925, 560, 64, CBG];
const BAL: [number, number, number, number] = [26, 800, 560, 120];
const CHART: [number, number, number, number] = [40, 1010, 1126, 470];
const DROP: [number, number, number, number] = [790, 1140, 400, 230];
const noBal: [number, number, number, number, string] = [20, 800, 720, 125, CBG];
const HIGH: [number, number, number, number] = [520, 1016, 264, 92];
const noFoot: [number, number, number, number, string] = [0, 2568, 1206, 54, CBG];
export const cr = (hl: Hl[] = []): Screen => ({src: 'c-main.png', covers: [noGreen, noFoot], hl});
const coins = (hl: Hl[] = []): Screen => ({src: 'c-assets.png', covers: [[170, 1185, 330, 44, CBG], [170, 1365, 330, 44, CBG], [0, 1440, 1206, 360, CBG]], hl});
const dec = (hl: Hl[] = []): Screen => ({src: 'c-dec.png', covers: [noBal, noFoot], hl});
export const scrub = (play: number, rate: number, dur?: number): Screen => ({src: 'crypto.mp4', play, rate, dur, then: dur ? 'c-main.png' : undefined, covers: [noGreen, noBal, noFoot]});
export const isa = (hl: Hl[] = []): Screen => ({src: 'i-main.png', hl});
export const list = (hl: Hl[] = []): Screen => ({src: 'i-list.png', covers: [[228, 1250, 362, 48, '#1a1e21'], [0, 200, 1206, 530, '#050c0e']], hl});
const aiCover: [number, number, number, number, string] = [0, 690, 900, 130, '#000000'];
const ai = (hl: Hl[] = []): Screen => ({src: 'i-ai.png', covers: [aiCover], hl});
const spCover: [number, number, number, number, string] = [0, 520, 1000, 280, '#000000'];

export const BEATS: Beat[] = [
  // ---- the hook ----
  {
    t: 0,
    phone: cr([{at: -1, box: BAL, c: RED}, {at: at('where it was') - 0.1, box: HIGH}, {at: at('even with that drop') - 0.1, box: CHART, c: RED}]),
    lines: [lab(-1, 'My crypto, this month'), big(-1, '−35%', RED), mid(at('where it was') - 0.1, '£1,031 → £665'), mid(at('and i did nothing'), 'And I did nothing.')],
  },
  {
    t: at("i'm at about nineteen"),
    lines: [lab(0, 'Savings and investments'), big(at('nineteen and a half') - 0.1, 'about £19.5k'), bar(at('on the way') - 0.1, 0.196, GRN), sm(at('on the way') + 0.2, 'on the way to £100k')],
  },
  {
    t: at('the one thing i did'),
    lines: [
      lab(0, 'The one thing I did this payday'),
      bar(at('this payday') - 0.1, 0.92, GRN),
      lab(at("everything i'm down") - 0.1, 'Everything I’m down'),
      bar(at("everything i'm down") + 0.15, 0.5, RED),
      mid(at('with room to spare') - 0.1, 'Covered, with room to spare'),
    ],
  },
  // ---- last time ----
  {t: at('so the reason doing nothing'), phone: cr([{at: at('so the reason doing nothing') + 0.4, box: HIGH}]), lines: [lab(0, 'Why doing nothing'), mid(at('a big deal') - 0.1, 'is a big deal for me')]},
  {
    t: at('just after covid') - 0.15,
    lines: [lab(0, 'Last time, just after Covid'), {k: 'steps', parts: [[at('about three grand') - 0.1, '£3k'], [at('into eleven grand') - 0.25, '→'], [at('into eleven grand') - 0.05, '£11k', GRN]]}, sm(at('in crypto') - 0.1, 'in crypto')],
  },
  {
    t: at('and then i sat there'),
    phone: scrub(4.6, 0.45, 6),
    lines: [
      lab(0, 'Then I sat there and watched it go'),
      {k: 'steps', parts: [[0, '£11k'], [at('ten,') - 0.1, '→ 10'], [at('eight,') - 0.1, '→ 8'], [at('six,') - 0.1, '→ 6']]},
      big(at('four and a half') - 0.1, '£4.5k', RED),
      mid(at('and i sold') + 0.1, 'and I sold.'),
      sm(at('pure emotion') - 0.1, 'Pure emotion. Almost everything wrong.'),
    ],
  },
  // ---- this time ----
  {
    t: at('so a few weeks ago'),
    phone: scrub(1.6, 0.45),
    lines: [lab(0, 'A few weeks ago I opened the app'), mid(at('saw it falling again') - 0.1, 'and saw it falling again', RED), sm(at('not a nice feeling') - 0.1, 'Not a nice feeling.')],
  },
  {
    t: at('that account was sitting'),
    phone: cr([{at: at('one thousand and thirty-one') - 0.1, box: HIGH}, {at: at("today it's six hundred") + 0.2, box: BAL, c: RED}]),
    lines: [lab(0, 'A few weeks ago'), big(at('one thousand and thirty-one') - 0.1, '£1,031'), lab(at("today it's") - 0.05, 'Today'), big(at('six hundred and sixty-five') - 0.1, '£665', RED)],
  },
  {
    t: at("that's three hundred and sixty-six"),
    phone: cr([{at: 0, box: HIGH}, {at: 0, box: BAL, c: RED}]),
    lines: [lab(0, 'Off the top'), big(at('three hundred and sixty-six') - 0.1, '−£366', RED), mid(at('about thirty-five percent') - 0.1, 'about −35%', RED)],
  },
  {
    t: at("and i didn't buy"),
    phone: cr(),
    lines: [mid(at("didn't buy") - 0.05, 'I didn’t buy.'), mid(at("didn't sell") - 0.05, 'I didn’t sell.'), big(at('i just left it') + 0.1, 'I left it.'), sm(at("it's not that i'm brave") + 0.1, 'Not because I’m brave.')],
  },
  {
    t: at('last time the mistake'),
    phone: cr([{at: at('a number on a screen') - 0.1, box: BAL}]),
    lines: [
      lab(0, 'Last time, the mistake'),
      sm(at("wasn't that it fell") + 0.1, 'wasn’t that it fell'),
      {k: 'big', at: at('the eleven grand was mine') - 0.1, text: '£11k = mine', strike: at('never in my bank account') - 0.1},
      mid(at('never in my bank account') - 0.1, 'It was never in my bank account'),
      mid(at('a number on a screen') - 0.1, 'A number on a screen'),
      sm(at('and i planned around it') + 0.1, 'and I planned around it'),
    ],
  },
  {
    t: at('so this time i tried'),
    phone: cr([{at: at('that one thousand and thirty-one') - 0.1, box: HIGH}]),
    lines: [lab(0, 'This time'), big(at('that one thousand and thirty-one') - 0.1, '£1,031'), mid(at('never mine either') - 0.1, 'was never mine either')],
  },
  {
    t: at('and the app still has'),
    phone: coins([{at: at('twenty-two percent') - 0.15, box: [984, 1168, 196, 72], c: GRN}, {at: at('about six', 1) - 0.15, box: [1010, 1349, 170, 72], c: GRN}]),
    lines: [lab(0, 'The app still has'), mid(at('twenty-two percent') - 0.15, 'Ethereum up about 22%', GRN), mid(at('about six', 1) - 0.15, 'Solana up about 6%', GRN)],
  },
  {
    t: at("so what i've lost"),
    phone: cr([{at: at("so what i've lost") + 0.2, box: HIGH}]),
    lines: [lab(0, 'So what I’ve lost'), mid(at('is a number') - 0.1, 'is a number I got used to')],
  },
  // ---- the size ----
  {
    t: at('the other difference'),
    phone: cr([{at: at('six hundred and sixty-five pounds') - 0.1, box: BAL}]),
    lines: [
      lab(0, 'The other difference'),
      big(at('is the size') - 0.1, 'The size'),
      sm(at('last time it was a big chunk') - 0.1, 'Last time: a big chunk of what I had'),
      sm(at("this time it's") - 0.1, 'This time'),
      bar(at('six hundred and sixty-five pounds') - 0.1, 0.034, AMB),
      mid(at('six hundred and sixty-five pounds') + 0.2, '£665 out of nearly £20k'),
      sm(at('if it went to zero') + 0.3, 'At £0: annoyed, not wrecked'),
    ],
  },
  {
    t: at("that's the rule i took"),
    phone: cr([{at: at('only put in') - 0.1, box: [36, 370, 1134, 250]}]),
    lines: [lab(0, 'The rule I took from last time'), mid(at('only put in') - 0.1, 'Only put in what you'), mid(at('afford to lose') - 0.3, 'can afford to lose'), sm(at('the first time') - 0.1, 'This is the first time it’s been tested')],
  },
  {t: at('so would you have sold'), phone: cr([{at: at('so would you have sold') + 0.5, box: CHART}]), lines: [big(at('so would you have sold') + 0.05, 'Would you'), big(at('so would you have sold') + 0.3, 'have sold?'), sm(at('tell me in the comments') - 0.1, 'Tell me in the comments')]},
  // ---- why it fell ----
  {t: at('now why is it down'), phone: dec(), lines: [big(at('now why is it down') + 0.1, 'Why is it down?'), mid(at("it's not one thing") - 0.1, 'It’s not one thing.')]},
  {
    t: at('mine started sliding'),
    phone: scrub(5.6, 0.4),
    lines: [lab(0, 'Mine started sliding in'), big(at('in november') - 0.1, 'November'), sm(at('along with the rest') + 0.1, 'along with the rest of the market')],
  },
  {
    t: at('and then in december'),
    phone: dec([{at: at('in december') - 0.1, box: DROP, c: RED}]),
    lines: [lab(0, 'And then in'), big(at('in december') - 0.1, 'December'), sm(at('i work with ai') - 0.2, 'Interesting to me: I work with AI')],
  },
  {
    t: at('according to cnbc'),
    phone: dec([{at: at('the whole crypto market') - 0.1, box: DROP, c: RED}]),
    lines: [lab(0, 'CNBC and the finance press'), big(at('the whole crypto market') - 0.1, 'Crypto sold off', RED), sm(at('at the start of the month') - 0.1, 'at the start of December'), lab(at('the reason they keep giving') - 0.1, 'The reason they keep giving'), big(at('is ai') - 0.15, 'AI')],
  },
  {
    t: at('crypto is protected by maths'),
    phone: coins([{at: at('private key') - 0.1, box: [24, 1130, 1160, 120]}]),
    lines: [lab(0, 'Crypto is protected by'), big(at('protected by maths') + 0.2, 'Maths'), sm(at('private key') - 0.1, 'Working out a private key'), sm(at('supposed to be impossible') - 0.1, 'is supposed to be impossible')],
  },
  {
    t: at('and the reports say the nsa'),
    phone: dec(),
    lines: [lab(0, 'The reports say'), mid(at('the nsa') - 0.1, 'The NSA told businesses'), mid(at('upgrade their encryption') - 0.2, 'to upgrade their encryption'), sm(at('the newest ai models') - 0.1, 'The newest AI models are good at hard maths')],
  },
  {
    t: at('so people got scared'),
    phone: dec([{at: at('so people got scared') + 0.3, box: DROP, c: RED}]),
    lines: [big(at('so people got scared') + 0.1, 'People got scared'), sm(at('crack that maths') - 0.1, 'If AI could one day crack that maths'), mid(at('the lock on every wallet') - 0.1, 'every wallet is in question')],
  },
  {
    t: at('and when people get scared'),
    phone: cr([{at: at('they sell first') - 0.05, box: CHART, c: RED}]),
    lines: [lab(0, 'When people get scared in crypto'), big(at('they sell first') - 0.05, 'Sell first,'), big(at('ask later') - 0.1, 'ask later.')],
  },
  {
    t: at('to be fair'),
    lines: [lab(0, 'To be fair'), mid(at("don't see it") - 0.1, 'Not an immediate threat'), sm(at("don't see it") + 0.5, 'say officials, in the same reports'), mid(at('prices bounced') - 0.1, 'and prices bounced a bit')],
  },
  {
    t: at("so i'm not telling you"),
    phone: dec([{at: at("why it hasn't come back") - 0.3, box: DROP}]),
    lines: [lab(0, 'Is crypto finished?'), big(at("i don't know") - 0.05, 'I don’t know.'), sm(at("why it hasn't come back") - 0.3, 'Fear is a big part of why it hasn’t come back')],
  },
  {
    t: at('and nothing about my two coins'),
    phone: coins([{at: at('my two coins changed') - 0.3, box: [24, 1130, 1160, 120]}, {at: at('my two coins changed'), box: [24, 1310, 1160, 120]}]),
    lines: [mid(at('my two coins changed') - 0.3, 'Nothing about my two coins changed'), mid(at('how people feel') - 0.1, 'except how people feel', BLU)],
  },
  // ---- the stocks ----
  {t: at('now the stocks'), side: 'L', phone: isa(), lines: [big(at('now the stocks') + 0.1, 'Now the stocks'), sm(at("here's the number") - 0.1, 'and the number that surprised me')]},
  {
    t: at('one of my two investments'),
    side: 'L',
    lines: [lab(0, 'One of my two investments is'), mid(at('two thirds of the money') - 0.1, 'two thirds of the money'), bar(at('two thirds of the money') + 0.15, 0.66), mid(at('a fifth of the loss') - 0.2, 'only a fifth of the loss', RED), bar(at('a fifth of the loss') + 0.1, 0.19, RED)],
  },
  {
    t: at('my stocks and shares isa'),
    side: 'L',
    phone: list([{at: at('five hundred fund') - 0.4, box: [40, 1166, 1126, 160]}, {at: at('a basket of ai stocks') - 0.1, box: [40, 1376, 1126, 160]}]),
    lines: [lab(0, 'My stocks and shares ISA'), mid(at('five hundred fund') - 0.4, 'An S&P 500 fund'), mid(at('a basket of ai stocks') - 0.1, 'A basket of AI stocks')],
  },
  {
    t: at("i've put three thousand"),
    side: 'L',
    phone: isa([{at: at("i've put three thousand") + 0.3, box: [30, 712, 680, 104]}, {at: at("it's worth two thousand") + 0.3, box: [26, 410, 660, 150]}, {at: at('a hundred and eighty down') - 0.1, box: [26, 618, 480, 86], c: RED}]),
    lines: [lab(0, 'Put in'), mid(at("i've put three thousand") + 0.3, '£3,108'), lab(at("it's worth two thousand") - 0.1, 'Worth'), mid(at("it's worth two thousand") + 0.3, '£2,930'), big(at('a hundred and eighty down') - 0.1, 'about −£180', RED), sm(at('just under six percent') - 0.1, 'just under 6%', RED)],
  },
  {
    t: at('the s and p five hundred fund is nineteen'),
    side: 'L',
    phone: list([{at: at('nineteen hundred pounds') - 0.1, box: [40, 1166, 1126, 160]}, {at: at('about a grand') - 0.1, box: [40, 1376, 1126, 160]}]),
    lines: [
      lab(0, 'The S&P 500 fund'),
      mid(at('nineteen hundred pounds') - 0.1, 'about £1,900'),
      mid(at('thirty-five pounds') - 0.1, 'down £35, under 2%', RED),
      lab(at('the ai basket') - 0.1, 'The AI basket'),
      mid(at('about a grand') - 0.1, 'about £1,000'),
      mid(at('a hundred and forty-four') - 0.1, 'down £144', RED),
    ],
  },
  {
    t: at("and that's where nvidia"),
    side: 'L',
    phone: list([{at: at('the fifteen stocks') - 0.2, box: [215, 1456, 290, 70]}]),
    lines: [lab(0, 'That’s where'), big(at("and that's where nvidia") + 0.3, 'Nvidia'), mid(at('the fifteen stocks') - 0.2, 'sits: one of 15 in the basket')],
  },
  {
    t: at("i'm not selling that either"),
    side: 'L',
    phone: {src: 'isa.mp4', play: 5.85, rate: 0.4, dur: 0.9, then: 'i-ai.png', covers: [aiCover]},
    lines: [mid(at("i'm not selling that either") + 0.1, 'Not selling that either.'), sm(at('a basket and not one company') - 0.1, 'A basket, not one company,'), sm(at('no single stock') - 0.1, 'so no single stock can sink it')],
  },
  {t: at('but if all of my money'), side: 'L', phone: ai([{at: at('ai stocks', 2) - 0.1, box: [30, 540, 600, 140]}]), lines: [lab(0, 'If all of my money was in'), big(at('ai stocks', 2) - 0.1, 'AI stocks'), sm(at('a very different video') - 0.1, 'this would be a very different video')]},
  // ---- payday ----
  {
    t: at("so that's about five hundred"),
    side: 'L',
    phone: isa(),
    lines: [
      lab(0, 'Down across the two'),
      big(at('five hundred and forty-five') - 0.1, '−£545', RED),
      lab(at('that covers it') - 0.3, 'What covers it: payday, into savings'),
      big(at('one grand into savings') - 0.1, '+£1,000', GRN),
      sm(at('sixteen grand') - 0.1, 'Savings now: £16,000'),
    ],
  },
  {
    t: at('when i started this series'),
    side: 'L',
    phone: isa([{at: at('when i started this series') + 0.3, box: [30, 712, 680, 104]}, {at: at('the day i got paid') - 0.3, box: [838, 1756, 300, 104], c: GRN}]),
    lines: [lab(0, 'When I started this series'), mid(at('thirteen, fourteen') - 0.1, '£13–14k'), lab(at('two or three grand') - 0.2, 'Added since episode 1'), big(at('two or three grand') - 0.05, '+£2–3k', GRN), sm(at('being clever') - 0.3, 'None of it from being clever.'), mid(at('the day i got paid') - 0.3, 'Moved the day I got paid')],
  },
  {
    t: at('and this payday i put nothing'),
    side: 'L',
    phone: isa([{at: at('nothing into investments') - 0.1, box: [838, 1756, 300, 88], strike: true}]),
    lines: [lab(0, 'Into investments this payday'), big(at('zero', 2) - 0.1, '£0'), sm(at('a harder month') - 0.1, 'It was a harder month')],
  },
  // ---- Portugal ----
  {
    t: at("it was my girlfriend's birthday"),
    phone: {photo: 'portugal.jpg', pos: '50% 20%', push: true},
    lines: [lab(0, 'A birthday, and a trip'), big(at('went to portugal') - 0.1, 'Portugal'), mid(at('about six hundred pounds') - 0.1, 'about £600, all together'), sm(at('the birthday on top') - 0.1, 'and the birthday on top')],
  },
  {
    t: at('i thought about whether'),
    phone: {photo: 'portugal.jpg', pos: '50% 88%', zoom: 1.25},
    lines: [sm(at("doesn't look great") - 0.1, 'Doesn’t look great on an investing channel'), mid(at('more useful than pretending') - 0.1, 'More useful than pretending')],
  },
  {
    t: at('i had to choose between'),
    phone: {photo: 'portugal.jpg', pos: '25% 85%', zoom: 1.3, push: true},
    lines: [lab(0, 'I had to choose'), mid(at('between the savings') - 0.1, 'Savings or investing'), big(at('kept the savings') - 0.1, 'Savings', GRN), sm(at('the house is') - 0.1, 'The house is the thing in front of me'), sm(at('the market can wait') - 0.1, 'The market can wait a month')],
  },
  {t: at('and standing under that waterfall'), phone: {photo: 'portugal.jpg', pos: '55% 22%', zoom: 1.3, push: true}, lines: [mid(at("i wasn't thinking about ethereum") + 0.1, 'Not thinking about Ethereum')]},
  // ---- what he took from the month ----
  {
    t: at('and this is what i actually took'),
    phone: list([{at: at("what i'm down") - 0.1, box: [40, 1166, 1126, 160], c: RED}, {at: at("what i'm down") + 0.2, box: [40, 1376, 1126, 160], c: RED}]),
    lines: [lab(0, 'What I took from the month'), mid(at('the grand i saved') - 0.1, 'Saved £1,000', GRN), bar(at('the grand i saved') + 0.15, 1, GRN), mid(at("what i'm down") - 0.1, 'Down £545', RED), bar(at("what i'm down") + 0.15, 0.545, RED), big(at('nearly double') - 0.1, 'Nearly double')],
  },
  {
    t: at('at my size'),
    phone: isa(),
    lines: [lab(0, 'At my size'), mid(at('on payday is bigger') - 0.4, 'what I do on payday'), mid(at('on payday is bigger') + 0.2, 'is bigger than the market'), sm(at("that doesn't last forever") + 0.1, 'That doesn’t last forever.')],
  },
  {
    t: at('think about it with your own numbers'),
    phone: {src: 'isa.mp4', play: 7.7, rate: 0.35, dur: 5, then: 'i-sp.png', covers: [spCover]},
    lines: [
      lab(0, 'A 5% bad month, with your own numbers'),
      {k: 'steps', parts: [[at('on four grand invested') - 0.1, '£4,000'], [at('is two hundred pounds') - 0.1, '→ −£200', RED]]},
      {k: 'steps', parts: [[at('on twenty grand invested') - 0.1, '£20,000'], [at("it's a thousand") - 0.1, '→ −£1,000', RED]]},
      sm(at('the same as my whole month') - 0.1, 'the same as my whole month of saving'),
      {k: 'steps', parts: [[at('on a hundred grand') - 0.1, '£100,000'], [at("it's five thousand") - 0.1, '→ −£5,000', RED]]},
      sm(at('no payday of mine') - 0.1, 'no payday of mine covers that'),
    ],
  },
  {
    t: at('so right now the saving'),
    phone: list(),
    lines: [lab(0, 'Right now'), mid(at('the saving is the engine') - 0.1, 'Saving is the engine', GRN), mid(at('the investing is the habit') - 0.1, 'Investing is the habit', BLU), sm(at('big enough to matter') - 0.4, 'for when the pot is big enough to matter')],
  },
  {
    t: at("that's why i'm not too worried"),
    phone: ai(),
    lines: [mid(at('a bad month') - 0.2, 'A bad month? Fine.'), mid(at('a month where i saved nothing') - 0.1, 'A month where I saved nothing?'), sm(at('a month where i saved nothing') + 0.9, 'That would worry me a lot more.')],
  },
  // ---- the month ----
  {
    t: at("so that's the month"),
    phone: cr(),
    phones: [[at('the ai stocks down'), ai()], [at('a holiday'), {photo: 'portugal.jpg', pos: '50% 20%'}], [at('and a grand saved'), isa()]],
    lines: [
      lab(0, 'The month'),
      mid(at('about nineteen and a half grand', 2) - 0.1, 'About £19.5k'),
      mid(at('crypto down a third') + 0.05, 'Crypto down a third', RED),
      mid(at('the ai stocks down') + 0.05, 'AI stocks down', RED),
      mid(at('a holiday') + 0.05, 'A holiday, a birthday'),
      mid(at('and a grand saved') + 0.05, '+£1,000 saved', GRN),
    ],
  },
  {
    t: at('next month i want'),
    phone: ai([{at: at('get the investing going') - 0.1, box: [30, 1684, 590, 172], c: BLU}]),
    lines: [lab(0, 'Next month'), mid(at('get the investing going') - 0.1, 'Get the investing going again')],
  },
  {
    t: at("i'm not a financial advisor"),
    lines: [sm(at("i'm not a financial advisor") + 0.1, 'I’m not a financial advisor.'), sm(at('none of this is advice') - 0.1, 'None of this is advice.'), mid(at('my own money') - 0.6, 'Just my own money.')],
  },
  {t: at("i'll see you in the next one"), end: true, lines: []},
];
