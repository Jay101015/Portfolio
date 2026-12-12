import words from '../../../projects/road-to-100k-ep2/words.json';
import {finder} from './kitDark';
import {BLU, Crop, DIM, GRN, INK, Mark, RED, Shot, YEL} from './markKit';

// Road to £100K, episode 2: every shot, in order. Times are the voice's own word times. Coordinates are in the
// pixels of the picture the shot shows (the app stills are 1206 x 2622, the photo 1512 x 2016, a page 1920 x 1080).

const at = finder(words as {w: string; s: number; e: number}[]);
export const END = 349;

type X = Partial<{until: number; rot: number; anchor: 'start' | 'middle' | 'end'; w: number; bend: number; dur: number}>;
const T = (t: number, x: number, y: number, s: number, text: string, c: string = INK, e: X = {}): Mark => ({k: 'text', at: t, x, y, s, text, c, ...e});
const R = (t: number, x: number, y: number, rx: number, ry: number, c: string = YEL, e: X = {}): Mark => ({k: 'ring', at: t, x, y, rx, ry, c, ...e});
const L = (t: number, x1: number, y1: number, x2: number, y2: number, c: string = YEL, e: X = {}): Mark => ({k: 'line', at: t, x1, y1, x2, y2, c, ...e});
const A = (t: number, x1: number, y1: number, x2: number, y2: number, c: string = YEL, e: X = {}): Mark => ({k: 'arrow', at: t, x1, y1, x2, y2, c, ...e});
const B = (t: number, x: number, y: number, len: number, h: number, c: string, e: X = {}): Mark => ({k: 'bar', at: t, x, y, len, h, c, ...e});
const BOX = (t: number, x: number, y: number, w: number, h: number, c: string = INK): Mark => ({k: 'box', at: t, x, y, w, h, c});
const C = (x: number, y: number, w: number, h: number, c: string): Mark => ({k: 'cover', x, y, w, h, c});

const PAGE: Crop = [0, 0, 1920, 1080];
const CBG = '#0c1221';
// the crypto app: the three-month gain line under the balance is true but is not what he is talking about
const noGreen = C(30, 925, 560, 64, CBG);
const C_HERO: Crop = [0, 790, 1206, 678]; // balance, the high, the chart
const C_CHART: Crop = [0, 1010, 1206, 678];
const C_HIGH: Crop = [250, 900, 800, 450];
const C_FALL: Crop = [430, 990, 776, 436];
const C_COINS: Crop = [0, 1040, 1206, 678];
// the coins shot: hide how many coins, and every row under Solana
const coinsOnly = [C(170, 1185, 330, 44, CBG), C(170, 1365, 330, 44, CBG), C(0, 1450, 1206, 400, CBG)];
const I_TOP: Crop = [0, 330, 1206, 678]; // ISA value, result, amount invested
const I_ROWS: Crop = [0, 1090, 1206, 678];
const rowsOnly = [C(228, 1250, 362, 48, '#1a1e21'), C(0, 1572, 1206, 300, '#000000')];
const I_LIST: Crop = [0, 1090, 1206, 678];

export const SHOTS: Shot[] = [
  // ---- the hook ----
  {
    t: 0,
    src: 'c-main.png',
    a: C_HERO,
    marks: [
      noGreen,
      L(-1, 46, 914, 400, 908, RED, {w: 11}),
      T(-1, 500, 955, 190, 'down 35%', RED, {rot: -3}),
      R(at('where it was') - 0.1, 652, 1062, 128, 44),
      A(at('a few weeks ago') - 0.1, 800, 1068, 1090, 1235, YEL, {bend: -0.16}),
    ],
  },
  {
    t: at('and i did nothing'),
    src: 'c-main.png',
    a: C_CHART,
    marks: [T(at('and i did nothing') + 0.05, 230, 1525, 190, 'and I did', INK), T(at('nothing about it') - 0.05, 700, 1525, 190, 'nothing.', YEL)],
  },
  {
    t: at("i'm at about nineteen"),
    src: 'page',
    a: PAGE,
    marks: [
      T(at('nineteen and a half') - 0.1, 200, 470, 300, 'about £19.5k', GRN, {rot: -2}),
      L(at('on the way') - 0.1, 200, 700, 1720, 692, '#56617c', {w: 12}),
      B(at('on the way') + 0.2, 200, 698, 298, 44, GRN, {dur: 0.4}),
      T(at('a hundred') - 0.15, 1720, 830, 130, '£100k', INK, {anchor: 'end'}),
      T(at('nineteen and a half') + 0.5, 200, 830, 90, 'so far', DIM),
    ],
  },
  {
    t: at('and even with that drop'),
    src: 'c-main.png',
    a: C_FALL,
    marks: [A(at('that drop') - 0.15, 780, 1075, 1010, 1255, RED, {bend: -0.2, w: 10})],
  },
  {
    t: at('the one thing i did'),
    src: 'page',
    a: PAGE,
    marks: [
      T(at('the one thing i did') + 0.1, 200, 300, 120, 'one thing I did on payday', DIM),
      B(at('this payday') - 0.1, 200, 420, 1100, 80, GRN, {dur: 0.9}),
      T(at("everything i'm down") - 0.1, 200, 790, 120, 'everything I’m down', DIM),
      B(at("everything i'm down") + 0.15, 200, 900, 600, 80, RED, {dur: 0.6}),
      L(at('with room to spare') - 0.1, 815, 520, 1295, 520, INK, {w: 6}),
      T(at('with room to spare'), 860, 610, 96, 'room to spare', INK),
      T(at('show you what that was') - 0.1, 1380, 500, 260, '?', GRN, {rot: 6}),
    ],
  },
  // ---- last time ----
  {t: at('so the reason doing nothing'), src: 'c-main.png', a: [0, 770, 800, 450], marks: [noGreen, T(at('doing nothing') - 0.05, 60, 1090, 170, 'did nothing', YEL), L(at('a big deal') - 0.1, 60, 1120, 520, 1112, YEL, {w: 9})]},
  {
    t: at('is what happened last time') + 1.6,
    src: 'page',
    a: PAGE,
    marks: [
      T(0, 200, 260, 150, 'last time', DIM),
      L(0, 200, 290, 640, 284, DIM, {w: 6}),
      T(at('about three grand') - 0.1, 220, 640, 260, '£3k', INK),
      A(at('into eleven grand') - 0.3, 680, 560, 1010, 470, YEL, {bend: -0.15}),
      T(at('into eleven grand') - 0.05, 1060, 520, 380, '£11k', GRN, {rot: -3}),
      T(at('in crypto') - 0.1, 1080, 700, 100, 'in crypto, after Covid', DIM),
    ],
  },
  {
    t: at('and then i sat there'),
    src: 'page',
    a: PAGE,
    marks: [
      T(at('and then i sat there') + 0.1, 150, 250, 200, '£11k', GRN),
      L(at('watched it go') - 0.1, 560, 230, 760, 330, RED, {w: 10}),
      T(at('ten,') - 0.1, 790, 420, 190, '10', INK),
      L(at('eight,') - 0.25, 960, 400, 1090, 490, RED, {w: 10}),
      T(at('eight,') - 0.1, 1120, 580, 190, '8', INK),
      L(at('six,') - 0.25, 1230, 560, 1340, 650, RED, {w: 10}),
      T(at('six,') - 0.1, 1370, 740, 190, '6', INK),
      A(at('all the way down') - 0.1, 1470, 720, 1580, 850, RED, {bend: 0.05, w: 10}),
      T(at('four and a half') - 0.1, 1340, 1010, 220, '£4.5k', RED),
      T(at('and i sold') + 0.1, 250, 820, 220, 'sold.', YEL, {rot: -4}),
      R(at('pure emotion') - 0.1, 440, 760, 260, 110, YEL),
      T(at('i did almost everything wrong') + 0.2, 200, 1000, 96, 'almost everything wrong', DIM),
    ],
  },
  // ---- this time ----
  {t: at('so a few weeks ago'), src: 'crypto.mp4', play: 5.3, rate: 0.38, a: [0, 740, 1206, 678], marks: [noGreen, T(at('saw it falling again') + 0.1, 640, 1370, 110, 'falling again', RED)]},
  {
    t: at('that account was sitting'),
    src: 'c-main.png',
    a: C_HIGH,
    marks: [noGreen, R(at('one thousand and thirty-one') - 0.1, 652, 1062, 130, 46), T(at('one thousand and thirty-one') + 0.5, 300, 1000, 110, 'a few weeks ago', DIM)],
  },
  {
    t: at("today it's six hundred"),
    src: 'c-main.png',
    a: [0, 760, 800, 450],
    marks: [noGreen, L(at('six hundred and sixty-five') - 0.1, 46, 914, 400, 908, RED, {w: 11}), T(at("today it's") + 0.1, 560, 895, 130, 'today', DIM)],
  },
  {
    t: at("that's three hundred and sixty-six"),
    src: 'c-main.png',
    a: C_HERO,
    marks: [
      noGreen,
      R(at("that's three hundred and sixty-six"), 652, 1062, 128, 44),
      T(at('three hundred and sixty-six') - 0.1, 520, 945, 170, '−£366', RED, {rot: -2}),
      T(at('about thirty-five percent') + 0.2, 880, 945, 150, '−35%', RED, {rot: -2}),
      A(at('off the top') - 0.15, 800, 1068, 1090, 1235, RED, {bend: -0.16}),
    ],
  },
  {
    t: at("and i didn't buy"),
    src: 'c-main.png',
    a: C_CHART,
    marks: [
      T(at("didn't buy") - 0.05, 240, 1520, 190, 'buy', DIM),
      L(at("didn't buy") + 0.3, 220, 1478, 470, 1462, INK, {w: 11}),
      T(at("didn't sell") - 0.05, 620, 1520, 190, 'sell', DIM),
      L(at("didn't sell") + 0.3, 600, 1478, 880, 1462, INK, {w: 11}),
      T(at('i just left it') + 0.1, 150, 1150, 170, 'left it.', YEL),
      T(at("it's not that i'm brave") + 0.1, 700, 1330, 110, 'not brave', DIM),
    ],
  },
  {
    t: at('last time the mistake'),
    src: 'page',
    a: PAGE,
    marks: [
      T(0, 200, 300, 110, 'last time, the mistake:', DIM),
      T(at("wasn't that it fell") + 0.2, 1150, 300, 110, 'it fell', DIM, {until: at('the eleven grand was mine') + 3}),
      L(at("wasn't that it fell") + 0.75, 1130, 272, 1420, 258, INK, {w: 9, until: at('the eleven grand was mine') + 3}),
      T(at('the eleven grand was mine') - 0.1, 200, 600, 330, '£11k', GRN),
      T(at('the eleven grand was mine') + 0.6, 900, 600, 240, '= mine', INK),
      L(at('never in my bank account') - 0.1, 880, 540, 1480, 500, INK, {w: 14}),
      T(at('a number on a screen') - 0.1, 200, 860, 150, 'a number on a screen', YEL),
      T(at('and i planned around it') + 0.1, 200, 1000, 96, '…and I planned around it', DIM),
    ],
  },
  {
    t: at('so this time i tried'),
    src: 'c-main.png',
    a: C_HIGH,
    marks: [
      noGreen,
      T(at('so this time i tried') + 0.2, 300, 990, 110, 'this time', DIM),
      R(at('that one thousand and thirty-one') - 0.1, 652, 1062, 130, 46),
      T(at('never mine either') - 0.1, 560, 1220, 150, 'never mine either', YEL),
    ],
  },
  {
    t: at('and the app still has'),
    src: 'c-assets.png',
    a: C_COINS,
    b: [0, 1052, 1206, 678],
    marks: [
      ...coinsOnly,
      R(at('twenty-two percent') - 0.15, 1078, 1204, 98, 34, GRN),
      R(at('about six', 1) - 0.15, 1092, 1385, 82, 34, GRN),
      T(at('and the solana') + 0.9, 240, 1600, 130, 'both still up', GRN),
    ],
  },
  {
    t: at("so what i've lost"),
    src: 'c-main.png',
    a: C_HERO,
    b: C_HIGH,
    marks: [noGreen, R(at("so what i've lost") + 0.2, 652, 1062, 128, 44), T(at('is a number') - 0.1, 290, 1265, 84, 'a number I got used to', YEL, {rot: -2})],
  },
  // ---- the size ----
  {
    t: at('the other difference'),
    src: 'page',
    a: PAGE,
    marks: [
      T(at('is the size') - 0.1, 200, 210, 170, 'the size', YEL),
      T(at('last time it was a big chunk') - 0.1, 200, 380, 100, 'last time', DIM),
      B(at('last time it was a big chunk') + 0.2, 200, 470, 1500, 70, '#3a4560', {dur: 0.5}),
      B(at('a big chunk') - 0.05, 200, 470, 820, 70, YEL, {dur: 0.6}),
      T(at('of what i had') - 0.1, 1040, 600, 90, 'a big chunk of what I had', DIM, {anchor: 'start'}),
      T(at("this time it's") - 0.1, 200, 730, 100, 'this time', DIM),
      B(at("this time it's") + 0.2, 200, 820, 1500, 70, '#3a4560', {dur: 0.5}),
      B(at('six hundred and sixty-five pounds') - 0.1, 200, 820, 52, 70, YEL, {dur: 0.2}),
      T(at('six hundred and sixty-five pounds') + 0.2, 200, 950, 110, '£665', YEL),
      T(at('nearly twenty grand') - 0.1, 1700, 950, 110, 'nearly £20k', INK, {anchor: 'end'}),
      T(at('if it went to zero') + 0.3, 200, 1040, 70, 'at £0: annoyed, not wrecked', DIM),
    ],
  },
  {
    t: at("that's the rule i took"),
    src: 'c-main.png',
    a: [0, 330, 1206, 678],
    marks: [
      noGreen,
      L(at('only put in') - 0.1, 615, 438, 1015, 436, YEL, {w: 7}),
      L(at('afford to lose') - 0.3, 158, 482, 462, 480, YEL, {w: 7}),
      T(at('the first time') - 0.1, 640, 900, 130, 'first real test', YEL),
    ],
  },
  {
    t: at('so would you have sold'),
    src: 'c-main.png',
    a: C_CHART,
    dim: 0.5,
    marks: [T(at('so would you have sold') + 0.05, 90, 1260, 220, 'would you have sold?', YEL, {rot: -3}), T(at('tell me in the comments') - 0.1, 260, 1430, 120, 'tell me in the comments', INK), A(at('tell me in the comments') + 0.6, 900, 1440, 1040, 1530, INK, {bend: -0.25})],
  },
  // ---- why it fell ----
  {
    t: at('now why is it down'),
    src: 'c-main.png',
    a: C_CHART,
    marks: [
      T(at('now why is it down') + 0.1, 230, 1525, 190, 'why?', YEL),
      T(at("it's not one thing") - 0.1, 620, 1525, 110, 'not one thing', INK),
    ],
  },
  {t: at('mine started sliding'), src: 'crypto.mp4', play: 5.6, rate: 0.4, a: C_CHART, marks: [T(at('in november') - 0.1, 90, 1090, 140, 'November', YEL), T(at('along with the rest') + 0.2, 330, 1510, 100, '+ the rest of the market', INK)]},
  {t: at('and then in december'), src: 'c-dec.png', a: [450, 1000, 756, 425], marks: [R(at('in december') - 0.1, 1086, 1064, 62, 34, YEL), T(at('in december') + 0.3, 520, 1090, 130, 'December', YEL), T(at('i work with ai') - 0.2, 520, 1390, 110, 'I work with AI', INK)]},
  {
    t: at('according to cnbc'),
    src: 'page',
    a: PAGE,
    marks: [
      T(at('according to cnbc') + 0.1, 200, 260, 100, 'CNBC and the finance press:', DIM),
      T(at('the whole crypto market') - 0.1, 200, 500, 190, 'crypto sold off', RED),
      T(at('at the start of the month') - 0.1, 200, 640, 100, 'start of December', DIM),
      T(at('the reason they keep giving') - 0.1, 200, 860, 110, 'the reason they keep giving:', INK),
      T(at('is ai', 1) - 0.15, 1400, 890, 260, 'AI', YEL),
      R(at('is ai', 1) + 0.4, 1490, 800, 190, 120, YEL),
    ],
  },
  {
    t: at('crypto is protected by maths'),
    src: 'c-assets.png',
    a: C_COINS,
    b: [0, 1052, 1206, 678],
    marks: [
      ...coinsOnly,
      C(980, 1180, 200, 52, CBG),
      C(980, 1360, 200, 52, CBG),
      BOX(at('protected by maths') - 0.1, 250, 1590, 150, 95, YEL),
      L(at('protected by maths') + 0.3, 285, 1588, 285, 1545, YEL, {w: 11}),
      L(at('protected by maths') + 0.4, 285, 1545, 365, 1545, YEL, {w: 11, bend: -0.6}),
      L(at('protected by maths') + 0.5, 365, 1545, 365, 1588, YEL, {w: 11}),
      R(at('protected by maths') + 0.6, 325, 1628, 11, 11, YEL),
      L(at('protected by maths') + 0.7, 325, 1638, 325, 1660, YEL, {w: 7}),
      T(at('protected by maths') + 0.2, 460, 1560, 110, 'protected by maths', INK),
      T(at('private key') - 0.1, 460, 1670, 80, 'private key: supposed to be impossible', DIM),
    ],
  },
  {
    t: at('and the reports say the nsa'),
    src: 'page',
    a: PAGE,
    marks: [
      T(at('and the reports say the nsa') + 0.1, 200, 260, 100, 'the reports say:', DIM),
      T(at('the nsa') - 0.1, 200, 470, 200, 'NSA', INK),
      T(at('told businesses') - 0.1, 520, 400, 90, 'told businesses:', DIM),
      T(at('upgrade their encryption') - 0.2, 520, 520, 130, 'upgrade their encryption', YEL),
      T(at('the newest ai models') - 0.1, 200, 760, 130, 'newest AI models', INK),
      T(at('at hard maths') - 0.1, 260, 930, 150, 'good at hard maths', YEL),
    ],
  },
  {
    t: at('so people got scared'),
    src: 'c-assets.png',
    a: C_COINS,
    b: [0, 1052, 1206, 678],
    marks: [
      ...coinsOnly,
      C(980, 1180, 200, 52, CBG),
      C(980, 1360, 200, 52, CBG),
      BOX(0, 250, 1590, 150, 95, YEL),
      L(0, 285, 1588, 285, 1545, YEL, {w: 11}),
      L(0, 285, 1545, 365, 1545, YEL, {w: 11, bend: -0.6}),
      L(0, 365, 1545, 365, 1588, YEL, {w: 11}),
      {...R(0, 325, 1628, 11, 11, YEL), until: at('in question') - 0.3},
      {...L(0, 325, 1638, 325, 1660, YEL, {w: 7}), until: at('in question') - 0.3},
      T(at('so people got scared') + 0.1, 460, 1590, 140, 'people got scared', INK),
      T(at('crack that maths') - 0.1, 460, 1680, 90, 'if AI could crack the maths…', DIM, {until: at('in question') + 2.4}),
      T(at('in question') - 0.2, 304, 1668, 110, '?', YEL),
    ],
  },
  {
    t: at('and when people get scared'),
    src: 'c-main.png',
    a: C_FALL,
    marks: [A(at('they sell first') - 0.1, 780, 1075, 1010, 1255, RED, {bend: -0.2, w: 10}), T(at('they sell first'), 470, 1330, 110, 'sell first,', RED), T(at('ask later') - 0.1, 470, 1400, 110, 'ask later', INK)],
  },
  {
    t: at('to be fair'),
    src: 'page',
    a: PAGE,
    marks: [
      T(at('to be fair') + 0.05, 200, 280, 130, 'to be fair:', DIM),
      T(at("don't see it") - 0.1, 200, 520, 150, 'not an immediate threat', GRN),
      T(at('prices bounced') - 0.1, 200, 800, 150, 'prices bounced a bit', INK),
      A(at('prices bounced') + 0.5, 1180, 820, 1400, 680, GRN, {bend: 0.2}),
    ],
  },
  {
    t: at("so i'm not telling you"),
    src: 'c-dec.png',
    a: [0, 1010, 1206, 678],
    marks: [
      T(at("i don't know") - 0.05, 230, 1400, 160, 'I don’t know.', INK, {rot: -2}),
      A(at("why it hasn't come back") - 0.3, 960, 1450, 1135, 1338, RED, {bend: 0.2}),
      T(at("why it hasn't come back") + 0.2, 560, 1520, 100, 'hasn’t come back', RED),
    ],
  },
  {
    t: at('and nothing about my two coins'),
    src: 'c-assets.png',
    a: C_COINS,
    b: [0, 1052, 1206, 678],
    marks: [...coinsOnly, T(at('my two coins changed') - 0.1, 240, 1540, 130, 'same two coins', INK), T(at('how people feel') - 0.1, 240, 1650, 110, 'only the feeling changed', YEL)],
  },
  // ---- the stocks ----
  {t: at('now the stocks'), src: 'i-main.png', a: [0, 100, 1206, 678], b: I_TOP, marks: [T(at('now the stocks') + 0.1, 720, 560, 170, 'the stocks', YEL)]},
  {
    t: at('one of my two investments'),
    src: 'page',
    a: PAGE,
    marks: [
      T(at('one of my two investments') + 0.1, 200, 230, 100, 'one of my two investments is…', DIM),
      B(at('two thirds of the money') - 0.2, 200, 420, 1500, 70, '#3a4560', {dur: 0.4}),
      B(at('two thirds of the money') + 0.1, 200, 420, 1000, 70, YEL, {dur: 0.5}),
      T(at('two thirds of the money') + 0.3, 200, 560, 120, '⅔ of the money', YEL),
      B(at('a fifth of the loss') - 0.5, 200, 760, 1500, 70, RED, {dur: 0.4}),
      B(at('a fifth of the loss') - 0.1, 200, 760, 300, 70, YEL, {dur: 0.3}),
      T(at('a fifth of the loss') + 0.2, 200, 900, 120, 'only ⅕ of the loss', YEL),
    ],
  },
  {
    t: at('my stocks and shares isa'),
    src: 'i-list.png',
    a: I_ROWS,
    marks: [...rowsOnly, L(at('five hundred fund', 1) - 0.4, 228, 1246, 790, 1243, YEL, {w: 7}), L(at('a basket of ai stocks') - 0.1, 228, 1462, 905, 1459, YEL, {w: 7})],
  },
  {
    t: at("i've put three thousand"),
    src: 'i-main.png',
    a: I_TOP,
    marks: [
      R(at("i've put three thousand") + 0.3, 200, 766, 116, 40, YEL),
      T(at("i've put three thousand") + 0.8, 720, 790, 110, 'put in', YEL),
      L(at("it's worth two thousand") + 0.3, 44, 560, 640, 554, INK, {w: 9}),
      T(at("it's worth two thousand") + 0.7, 720, 520, 110, 'worth', INK),
      L(at('a hundred and eighty down') - 0.1, 44, 692, 476, 688, RED, {w: 9}),
    ],
  },
  {
    t: at('the s and p five hundred fund is nineteen'),
    src: 'i-list.png',
    a: I_LIST,
    marks: [
      ...rowsOnly,
      L(at('the s and p five hundred fund is nineteen') + 0.1, 228, 1246, 790, 1243, YEL, {w: 7}),
      R(at('nineteen hundred pounds') - 0.1, 1004, 1220, 128, 40, YEL),
      L(at('less than two percent') - 0.1, 982, 1306, 1114, 1304, RED, {w: 7}),
      T(at('thirty-five pounds') - 0.1, 240, 1650, 110, 'only −£35', RED),
      R(at('about a grand') - 0.1, 1024, 1430, 108, 40, YEL),
      L(at('a hundred and forty-four') - 0.1, 786, 1516, 946, 1514, RED, {w: 7}),
      T(at('a hundred and forty-four') - 0.1, 760, 1650, 110, '−£144', RED),
    ],
  },
  {
    t: at("and that's where nvidia"),
    src: 'i-ai.png',
    a: [0, 150, 1206, 678],
    marks: [C(0, 690, 900, 130, '#000000'), T(at("and that's where nvidia") + 0.3, 80, 760, 120, 'Nvidia is in here', YEL), R(at('the fifteen stocks') - 0.2, 876, 396, 120, 40, YEL), T(at('the fifteen stocks') + 0.2, 700, 620, 130, '1 of 15', INK)],
  },
  {
    t: at("i'm not selling that either"),
    src: 'i-ai.png',
    a: [0, 900, 1206, 678],
    marks: [C(0, 1496, 1206, 100, '#000000'), T(at("i'm not selling that either") + 0.1, 80, 990, 130, 'not selling this either', YEL), T(at('a basket and not one company') - 0.1, 80, 1490, 110, 'a basket, not one company', INK)],
  },
  {
    t: at('but if all of my money'),
    src: 'page',
    a: PAGE,
    marks: [T(at('but if all of my money') + 0.1, 220, 480, 200, 'all of it in AI stocks?', YEL, {rot: -2}), T(at('a very different video') - 0.1, 240, 760, 120, 'a very different video', DIM)],
  },
  // ---- payday ----
  {
    t: at("so that's about five hundred"),
    src: 'page',
    a: PAGE,
    marks: [
      T(at("so that's about five hundred") + 0.1, 200, 230, 100, 'down across the two', DIM),
      B(at('five hundred and forty-five') - 0.1, 200, 370, 763, 80, RED, {dur: 0.6}),
      T(at('five hundred and forty-five') + 0.2, 1010, 410, 170, '−£545', RED),
      T(at('on payday i put') - 0.1, 200, 640, 100, 'payday, into savings', DIM),
      T(at('that covers it') - 0.1, 700, 840, 240, '?', GRN, {rot: 6, until: at('one grand into savings') - 0.2}),
      B(at('one grand into savings') - 0.1, 200, 780, 1400, 80, GRN, {dur: 0.8}),
      T(at('one grand into savings') + 0.3, 1320, 940, 150, '+£1k', GRN),
      T(at('sixteen grand') - 0.1, 200, 990, 130, 'savings: £16,000', INK),
    ],
  },
  {
    t: at('when i started this series'),
    src: 'page',
    a: PAGE,
    marks: [
      T(at('when i started this series') + 0.1, 200, 880, 100, 'episode 1', DIM),
      T(at('when i started this series') + 0.5, 200, 660, 150, '£13–14k', INK),
      A(at('two or three grand') - 0.3, 660, 640, 1000, 470, GRN, {bend: -0.15}),
      T(at('two or three grand') - 0.05, 660, 420, 120, '+£2–3k', GRN),
      T(at('two or three grand') + 0.6, 1080, 480, 180, '£16k', GRN),
      T(at('two or three grand') + 0.9, 1080, 600, 100, 'now', DIM),
      T(at('being clever') - 0.3, 1100, 800, 120, 'being clever', DIM),
      L(at('being clever') + 0.1, 1080, 770, 1520, 750, INK, {w: 10}),
      T(at('the day i got paid') - 0.3, 1000, 960, 130, 'moved on payday', YEL),
    ],
  },
  {
    t: at('and this payday i put nothing'),
    src: 'i-main.png',
    a: [0, 1560, 1206, 678],
    marks: [C(0, 1935, 1206, 400, '#000000'), L(at('nothing into investments') - 0.1, 850, 1808, 1125, 1790, INK, {w: 11}), T(at('nothing into investments') + 0.3, 80, 2050, 120, 'into investments this payday:', DIM), T(at('zero', 2) - 0.1, 870, 2060, 190, '£0', INK), T(at('a harder month') - 0.1, 80, 2180, 130, 'a harder month', INK)],
  },
  // ---- Portugal ----
  {
    t: at("it was my girlfriend's birthday"),
    src: 'portugal.jpg',
    a: [0, 300, 1512, 850],
    b: [0, 560, 1512, 850],
    marks: [T(at('went to portugal') - 0.1, 90, 790, 190, 'Portugal', INK), T(at('about six hundred pounds') - 0.1, 90, 960, 130, 'about £600, all together', YEL)],
  },
  {t: at('i thought about whether'), src: 'portugal.jpg', a: [0, 1100, 1512, 850], b: [150, 1180, 1250, 703], marks: [T(at('more useful than pretending') - 0.1, 240, 1300, 110, 'more useful than pretending', INK)]},
  {
    t: at('i had to choose between'),
    src: 'page',
    a: PAGE,
    marks: [
      T(at('between the savings') - 0.1, 220, 380, 190, 'savings', GRN),
      T(at('and the investing') - 0.1, 1080, 380, 190, 'investing', DIM),
      R(at('kept the savings') - 0.1, 470, 320, 330, 120, GRN),
      // a house, drawn in four strokes
      BOX(at('the house is') - 0.1, 320, 720, 300, 220, INK),
      L(at('the house is') + 0.4, 280, 730, 470, 580, INK, {w: 8}),
      L(at('the house is') + 0.6, 470, 580, 660, 730, INK, {w: 8}),
      T(at('the grand went there') - 0.1, 1080, 800, 150, '£1k', GRN),
      A(at('the grand went there') + 0.3, 1050, 780, 700, 800, GRN, {bend: -0.15}),
      T(at('the market can wait') - 0.1, 760, 990, 96, 'the market can wait a month', DIM),
    ],
  },
  {t: at('and standing under that waterfall'), src: 'portugal.jpg', a: [330, 150, 1182, 665], b: [560, 420, 800, 450], marks: [T(at("i wasn't thinking about ethereum") + 0.1, 590, 790, 96, 'not thinking about Ethereum', INK)]},
  // ---- what he took from the month ----
  {
    t: at('and this is what i actually took'),
    src: 'page',
    a: PAGE,
    marks: [
      T(at('and this is what i actually took') + 0.2, 200, 230, 100, 'what I took from the month', DIM),
      B(at('the grand i saved') - 0.1, 200, 400, 1400, 80, GRN, {dur: 0.7}),
      T(at('the grand i saved') + 0.2, 200, 540, 120, 'saved: £1,000', GRN),
      B(at("what i'm down on crypto") - 0.1, 200, 400, 763, 80, RED, {dur: 0.5}),
      T(at("what i'm down on crypto") + 0.2, 200, 680, 120, 'down: £545', RED),
      T(at('nearly double') - 0.1, 1000, 640, 170, 'nearly double', YEL, {rot: -4}),
    ],
  },
  {
    t: at('at my size'),
    src: 'i-main.png',
    a: [0, 930, 1206, 678],
    marks: [C(0, 1538, 1206, 90, '#000000'), T(at('what the market does') - 0.1, 60, 1530, 120, 'what the market does', DIM), T(at('on payday is bigger') - 0.3, 60, 1050, 170, 'payday is bigger', GRN), T(at("that doesn't last forever") + 0.1, 760, 1050, 110, '…for now', INK)],
  },
  {
    t: at('think about it with your own numbers') + 1.3,
    src: 'page',
    a: PAGE,
    marks: [
      T(0, 200, 200, 110, 'a 5% bad month, on…', DIM),
      T(at('on four grand invested') - 0.1, 200, 400, 140, '£4,000', INK),
      B(at('is two hundred pounds') - 0.1, 660, 360, 46, 60, RED, {dur: 0.2}),
      T(at('is two hundred pounds'), 760, 400, 140, '£200', RED),
      T(at('on twenty grand invested') - 0.1, 200, 640, 140, '£20,000', INK),
      B(at("it's a thousand") - 0.1, 660, 600, 230, 60, RED, {dur: 0.35}),
      T(at("it's a thousand"), 980, 640, 140, '£1,000', RED),
      T(at('the same as my whole month') - 0.1, 990, 730, 84, '= my whole month of saving', GRN),
      T(at('on a hundred grand') - 0.1, 200, 880, 140, '£100,000', INK),
      B(at("it's five thousand") - 0.1, 660, 840, 1150, 60, RED, {dur: 0.7}),
      T(at("it's five thousand") + 0.3, 700, 1010, 140, '£5,000', RED),
      T(at('no payday of mine') - 0.1, 1100, 1010, 90, 'no payday covers that', DIM),
    ],
  },
  {
    t: at('so right now the saving'),
    src: 'i-sp.png',
    a: [0, 815, 1206, 678],
    marks: [
      C(1050, 780, 156, 780, '#000000'),
      T(at('so right now the saving') + 0.1, 60, 895, 70, 'the S&P fund, 1 year', DIM),
      T(at('the saving is the engine') - 0.1, 60, 1100, 104, 'saving = the engine', GRN),
      T(at('the investing is the habit') - 0.1, 60, 1200, 104, 'investing = the habit', BLU),
      A(at('big enough to matter') - 0.2, 640, 1420, 1000, 965, YEL, {bend: 0.12}),
    ],
  },
  {
    t: at("that's why i'm not too worried"),
    src: 'i-ai.png',
    a: [0, 900, 1206, 678],
    marks: [C(0, 1500, 1206, 90, '#000000'), R(at('a bad month') - 0.2, 565, 1415, 80, 95, INK), T(at('a bad month') + 0.1, 420, 1010, 120, 'a bad month: fine', INK), T(at('a month where i saved nothing') - 0.1, 60, 1550, 96, 'a month with nothing saved?', YEL)],
  },
  // ---- the month, in five cuts ----
  {t: at("so that's the month"), src: 'page', a: PAGE, marks: [T(at("so that's the month") + 0.05, 220, 480, 220, 'the month:', DIM), T(at('about nineteen and a half grand', 2) - 0.1, 220, 760, 240, 'about £19.5k', GRN)]},
  {t: at('crypto down a third'), src: 'c-main.png', a: C_HERO, marks: [noGreen, T(at('crypto down a third') + 0.05, 570, 945, 150, 'down a third', RED, {rot: -2}), R(at('from its high') - 0.1, 652, 1062, 128, 44)]},
  {t: at('the ai stocks down'), src: 'i-list.png', a: [0, 1120, 1206, 678], marks: [...rowsOnly, L(at('the ai stocks down') + 0.1, 786, 1516, 946, 1514, RED, {w: 7})]},
  {t: at('a holiday'), src: 'portugal.jpg', a: [0, 1100, 1512, 850], marks: [T(at('a holiday') + 0.05, 90, 1240, 150, 'a holiday, a birthday', INK)]},
  {t: at('and a grand saved'), src: 'page', a: PAGE, marks: [T(at('and a grand saved') + 0.05, 220, 600, 300, '+£1,000 saved', GRN, {rot: -3})]},
  {t: at('next month i want'), src: 'i-ai.png', a: [0, 1190, 1206, 678], marks: [R(at('get the investing going') - 0.1, 325, 1770, 285, 82, YEL), T(at('next month i want') + 0.1, 690, 1672, 120, 'next month', INK)]},
  {
    t: at("i'm not a financial advisor"),
    src: 'page',
    a: PAGE,
    marks: [T(at("i'm not a financial advisor") + 0.1, 220, 440, 150, 'not a financial advisor.', DIM), T(at('none of this is advice') - 0.1, 220, 620, 150, 'none of this is advice.', DIM), T(at('my own money') - 0.6, 220, 860, 170, 'just my own money.', INK)],
  },
  {
    t: at("i'll see you in the next one"),
    src: 'page',
    a: PAGE,
    marks: [
      T(at("i'll see you in the next one") + 0.1, 960, 150, 130, 'see you in the next one', INK, {anchor: 'middle'}),
      BOX(at("i'll see you in the next one") + 0.9, 190, 230, 720, 405, YEL),
      T(at("i'll see you in the next one") + 1.3, 550, 730, 90, 'start with episode 1', YEL, {anchor: 'middle'}),
      BOX(at("i'll see you in the next one") + 1.7, 1010, 230, 720, 405, INK),
      T(at("i'll see you in the next one") + 2.1, 1370, 730, 90, 'watch next', INK, {anchor: 'middle'}),
      L(at("i'll see you in the next one") + 3, 200, 900, 1720, 892, '#56617c', {w: 12}),
      B(at("i'll see you in the next one") + 3.6, 200, 898, 298, 44, GRN, {dur: 2.5}),
      T(at("i'll see you in the next one") + 5.6, 200, 1010, 100, 'about £19.5k', GRN),
      T(at("i'll see you in the next one") + 6.2, 1720, 1010, 100, '£100k', INK, {anchor: 'end'}),
    ],
  },
];
