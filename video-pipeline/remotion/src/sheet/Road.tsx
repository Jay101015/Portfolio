import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
import {BG, Draw, Flag, GREEN, GREENLT, GREY, Guy, GuyT, INK, Key, Label, LabelT, MARK, N, NUM, PAPER, Pin, RED, REDLT, SOFT, T, Tape, camera, count, finder, money, out, pop, span, vis} from './kitDark';
import words from '../../../projects/road-to-100k-ep2/words.json';

// Road to £100K, episode 2, as one sheet: the road itself (a bar from £0 to £100,000, filled to where he stands),
// with this month's stops drawn around it: the crypto chart, last time's chart, the lock, the two investments under
// the road, payday and the trip on it. Every time below is the voice's own word time (words.json).

const at = finder(words as {w: string; s: number; e: number}[]);

// ---- the world: x is pounds / 10 along the road ----
const RY = 2000; // the road's top edge
const RH = 60;
const SAV = 1600; // £16,000 of savings
const ISAX = 1893; // + £2,930 in the ISA
const NOW = 1960; // + £665 of crypto: about £19,600
// this year's crypto chart, traced from his app: (share of the three months, pounds)
const CH: [number, number][] = [[0, 518], [0.03, 523], [0.05, 512], [0.08, 530], [0.1, 560], [0.115, 980], [0.15, 1004], [0.2, 996], [0.25, 1010], [0.29, 985], [0.33, 1022], [0.37, 990], [0.42, 1015], [0.46, 1000], [0.5, 1031], [0.54, 1012], [0.58, 985], [0.61, 960], [0.64, 905], [0.67, 880], [0.7, 790], [0.73, 800], [0.77, 760], [0.82, 772], [0.87, 760], [0.92, 765], [0.96, 742], [1, 665]];
const cx = (u: number) => 2050 + 1200 * u;
const cy = (v: number) => 1600 - ((v - 400) / 700) * 1100;
const chartPts = CH.map(([u, v]) => `${cx(u).toFixed(0)},${cy(v).toFixed(0)}`);
const chartD = 'M' + chartPts.join(' L');
const dropD = 'M' + CH.filter(([u]) => u >= 0.5).map(([u, v]) => `${cx(u).toFixed(0)},${cy(v).toFixed(0)}`).join(' L');
// last time: about £3,000 to £11,000, then ten, eight, six, four and a half
const lx = (u: number) => 3500 + 1000 * u;
const ly = (v: number) => 1600 - (v / 11000) * 1000;
const upD = `M${lx(0)},${ly(3000)} L${lx(0.1)},${ly(3600)} L${lx(0.18)},${ly(3300)} L${lx(0.27)},${ly(6200)} L${lx(0.33)},${ly(5600)} L${lx(0.42)},${ly(9300)} L${lx(0.46)},${ly(8800)} L${lx(0.52)},${ly(11000)}`;
const steps: [number, number, string][] = [[0.62, 10000, '10'], [0.72, 8000, '8'], [0.82, 6000, '6'], [0.94, 4500, '4.5']];
// the lock above the chart
const LX = 2650;
const LY = 120;

const KEYS: Key[] = [
  {t: 0, d: 0, cx: 2400, cy: 1050, s: 0.95},
  {t: at('nineteen and a half grand') - 0.9, d: 1.4, cx: 1600, cy: 1700, s: 0.62}, // down to the road
  {t: at('last time') - 0.6, d: 1.6, cx: 4000, cy: 1050, s: 0.85}, // last time's chart
  {t: at('a few weeks ago', 2) - 0.5, d: 1.5, cx: 2760, cy: 1050, s: 0.9}, // back to this one
  {t: at('the mistake was') - 0.3, d: 1.5, cx: 3350, cy: 1050, s: 0.6}, // both charts
  {t: at('this time I tried') - 0.2, d: 1.4, cx: 2760, cy: 1050, s: 0.9},
  {t: at('the size') - 0.6, d: 1.6, cx: 1300, cy: 1900, s: 0.95}, // the sliver of road that is crypto
  {t: at('would you have sold') - 0.5, d: 1.3, cx: 2700, cy: 1050, s: 0.95},
  {t: at('protected by maths') - 1.0, d: 1.6, cx: 2900, cy: 300, s: 0.8}, // up to the lock
  {t: at('to be fair') - 0.4, d: 1.6, cx: 3000, cy: 1200, s: 1.1},
  {t: at("that's crypto") - 0.3, d: 1.8, cx: 1280, cy: 2720, s: 0.8}, // under the road: the two investments
  {t: at('five hundred and forty-five') - 1.0, d: 1.6, cx: 1500, cy: 1750, s: 1.0}, // payday, on the road
  {t: at('harder month') - 0.4, d: 1.5, cx: 1080, cy: 1040, s: 0.95}, // the trip
  {t: at('six hundred pounds'), d: 10, cx: 1120, cy: 1010, s: 1.03}, // a slow push while he owns up
  {t: at('the house') - 0.6, d: 1.4, cx: 1950, cy: 1700, s: 0.9}, // the house ahead
  {t: at('waterfall') - 1.6, d: 1.5, cx: 900, cy: 1020, s: 1.25},
  {t: at('nearly double') - 2.2, d: 1.6, cx: 1600, cy: 1700, s: 0.75},
  {t: at('four grand invested') - 1.6, d: 1.5, cx: 520, cy: 2150, s: 1.25}, // your own numbers
  {t: at('twenty grand invested') - 0.8, d: 1.3, cx: 2050, cy: 2200, s: 1.0},
  {t: at('a hundred grand', 1) - 0.9, d: 1.6, cx: 6000, cy: 2700, s: 0.19},
  {t: at('the engine') - 1.6, d: 1.7, cx: 1600, cy: 1700, s: 0.7},
  {t: at("that's the month") - 0.4, d: 1.6, cx: 2450, cy: 1500, s: 0.42},
  {t: at('financial advisor') - 1.2, d: 2.0, cx: 6300, cy: 1050, s: 0.62}, // the end screen
];

const GUYS: GuyT[] = [
  {x: 2300, y: 1600, h: 400, from: 0, until: at('nineteen and a half grand') - 1.0, poses: [[0, 'worried'], [at('did nothing'), 'shrug']]},
  {x: 230, y: RY, h: 380, from: at('nineteen and a half grand'), until: at('last time') - 0.7, poses: [[0, 'stand-3q'], [at('covers everything'), 'point-board'], [at('room to spare'), 'thumbs-up']]},
  {x: 4880, y: 1600, h: 400, from: at('last time') + 0.9, until: at('a few weeks ago', 2) - 0.6, flip: true, poses: [[0, 'explain'], [at('eleven grand'), 'phone-excited'], [at('go ten'), 'shocked'], [at('sold out'), 'facepalm']]},
  {x: 2300, y: 1600, h: 400, from: at('opened the app'), until: at('the mistake was') - 0.4, poses: [[0, 'worried'], [at("didn't buy"), 'stop'], [at('just left it'), 'sit'], [at('not that'), 'shrug']]},
  {x: 2300, y: 1600, h: 400, from: at('this time I tried') + 1.0, until: at('the size') - 0.7, poses: [[0, 'ponder'], [at('ethereum up'), 'phone-chart-up'], [at('got used to'), 'shrug']]},
  {x: 2215, y: RY, h: 300, from: at('the size') + 0.9, until: at('would you have sold') - 0.6, flip: true, poses: [[0, 'explain'], [at('six hundred and sixty-five', 2), 'point-board'], [at('zero tomorrow'), 'empty-pockets'], [at('afford to lose'), 'but-finger'], [at('first time'), 'thumbs-up']]},
  {x: 2300, y: 1600, h: 400, from: at('would you have sold') + 0.4, until: at('protected by maths') - 1.1, poses: [[0, 'welcome'], [at('why is it down'), 'thinking'], [at('november'), 'point-board'], [at('cnbc'), 'bill-shock']]},
  {x: 2060, y: 420, h: 420, from: at('protected by maths'), until: at('to be fair') - 0.5, ground: true, poses: [[0, 'explain'], [at('nsa'), 'but-finger'], [at('got scared'), 'worried'], [at('crack that maths'), 'shocked'], [at('sell first'), 'money-flies']]},
  {x: 2170, y: 1600, h: 400, from: at('to be fair') + 1.0, until: at("that's crypto") - 0.4, poses: [[0, 'explain'], [at("don't know"), 'shrug'], [at('fear'), 'thinking']]},
  {x: 320, y: 3240, h: 420, from: at("that's crypto") + 1.4, until: at('five hundred and forty-five') - 1.1, ground: true, poses: [[0, 'explain'], [at('two thirds'), 'count-fingers'], [at('three thousand one hundred and eight'), 'calculator'], [at('twelve and a half percent'), 'bill-shock'], [at('nvidia'), 'magnifier'], [at('not selling'), 'stop'], [at('all of my money'), 'worried']]},
  {x: 1130, y: RY, h: 430, from: at('five hundred and forty-five') + 0.4, until: at('harder month') - 0.5, poses: [[0, 'explain'], [at('one grand into savings'), 'hand-over'], [at('sixteen grand'), 'thumbs-up'], [at('nothing into investments'), 'empty-pockets']]},
  {x: 1800, y: 1500, h: 420, from: at("girlfriend's birthday"), until: at('the house') - 0.7, flip: true, ground: true, poses: [[0, 'explain'], [at('six hundred pounds'), 'count-notes'], [at('whether to tell you'), 'ponder'], [at('kept the savings'), 'thumbs-up']]},
  {x: 1420, y: RY, h: 420, from: at('the house') + 0.6, until: at('waterfall') - 1.7, poses: [[0, 'point-board'], [at('wait a month'), 'shrug']]},
  {x: 480, y: RY, h: 430, from: at('nearly double') - 0.9, until: at('four grand invested') - 1.7, poses: [[0, 'explain'], [at('nearly double'), 'fist-pump'], [at('bigger than what the market'), 'point-board']]},
  {x: 800, y: RY, h: 220, from: at('four grand invested') - 0.3, until: at('twenty grand invested') - 0.9, flip: true, poses: [[0, 'explain'], [at('two hundred pounds'), 'thumbs-up']]},
  {x: 1560, y: RY, h: 300, from: at('twenty grand invested') + 0.3, until: at('a hundred grand', 1) - 1.0, poses: [[0, 'ponder'], [at("it's a thousand"), 'worried']]},
  {x: 8300, y: RY, h: 1500, from: at('a hundred grand', 1) + 0.4, until: at('the engine') - 1.7, flip: true, poses: [[0, 'stand-3q'], [at('five thousand'), 'bill-shock']]},
  {x: 380, y: RY, h: 380, from: at('the engine') - 0.2, until: at("that's the month") - 0.5, poses: [[0, 'explain'], [at('the habit'), 'idea'], [at('not too worried'), 'relieved'], [at('saved nothing'), 'worried']]},
  {x: 3900, y: RY, h: 760, from: at("that's the month") + 1.0, until: at('financial advisor') - 1.3, poses: [[0, 'count-fingers'], [at('a grand saved'), 'thumbs-up'], [at('next month'), 'point-board']]},
  {x: 4950, y: 1390, h: 760, from: at('financial advisor') + 0.9, until: 400, ground: true, poses: [[0, 'explain'], [at('see you'), 'welcome'], [345, 'point-board']]},
];

const PHONE_C = {x: 3290, y: 560, w: 330, h: 300};
const PHONE_I = {x: 2110, y: 2290, w: 330, h: 300};
const PHOTO = {x: 560, y: 560, w: 480, h: 640};
const END = {x: 6300, y: 1050};

const hex = (t: number) => {
  let s = '';
  for (let i = 0; i < 28; i++) s += '0123456789abcdef'[Math.floor((Math.sin(i * 12.9898 + Math.floor(t * 9) * 78.233) * 43758.5453) % 1 * 16 + 16) % 16];
  return s;
};

export const Road: React.FC<{W?: number; H?: number; ls?: number}> = ({W: W0, H: H0, ls = 1}) => {
  const frame = useCurrentFrame();
  const cfg = useVideoConfig();
  const fps = cfg.fps;
  const w = W0 ?? cfg.width;
  const t = frame / fps;
  const STRIP = 84;
  const h = (H0 ?? cfg.height) - STRIP;
  const cam0 = camera(KEYS, t);
  const cam = {...cam0, s: cam0.s * (h / (H0 ?? cfg.height))}; // the strip takes 84 px: keep the same height of sheet in view
  const tr = `translate(${w / 2 - cam.cx * cam.s}, ${h / 2 - cam.cy * cam.s}) scale(${cam.s})`;
  const px = (n: number) => n / cam.s;

  const tRoad = at('nineteen and a half grand') - 0.4;
  const fill = span(t, tRoad, tRoad + 1.4); // the road fills to where he stands
  const tDrop = at('covers everything');
  const tPay = at('one grand into savings');
  const sliver = 1 - span(t, at('zero tomorrow') - 0.2, at('zero tomorrow') + 0.5) + span(t, at('wreck my month'), at('wreck my month') + 0.6);
  const lock = span(t, at('protected by maths') - 0.2, at('protected by maths') + 1.0);
  const crack = span(t, at('crack that maths') - 0.1, at('crack that maths') + 0.5);
  const stocksO = vis(t, at("that's crypto") + 0.6, at('five hundred and forty-five') - 0.8);
  const hangO = vis(t, at('four grand invested') - 1.2, at('the engine') - 1.4);
  const lastP = 0.22 * span(t, at('last time') + 0.2, at('last time') + 1.1) + 0.78 * span(t, at('just after covid'), at('eleven grand') + 0.5);
  const tS = at('stocks and shares isa');

  const L: LabelT[] = [
    // ---- 0:00 the number ----
    N(1440, 780, -1, '−35%', {size: 270, color: RED, until: at('nineteen and a half grand') - 1.0}),
    N(1450, 780, -1, 'my crypto', {size: 76, dy: -205, until: at('nineteen and a half grand') - 1.0}),
    N(1450, 780, -1, 'down from its high', {size: 60, color: RED, dy: 190, until: at('nineteen and a half grand') - 1.0}),
    N(1450, 780, -1, 'and I did', {size: 110, dy: 330, until: at('nineteen and a half grand') - 1.0}),
    N(1450, 780, -1, 'nothing', {size: 110, dy: 440, until: at('nineteen and a half grand') - 1.0}),
    N(NOW, RY, tRoad + 0.6, '£19,600', {fn: (tt) => money(count(tt, tRoad + 0.6, 1.0, 19600)), size: 130, align: 'right', dx: 20, dy: -120, until: at('last time') - 0.7}),
    T(NOW + 80, RY + RH / 2, at('to a hundred') - 0.2, '£100,000 this way  →', {size: 54, dx: 0, dy: 80, until: at('last time') - 0.7}),
    T(500, RY - 330, tDrop + 0.2, 'one thing', {size: 46, color: GREEN, align: 'center', dy: -150, until: at('last time') - 0.7}),
    N(500, RY - 230, tDrop + 0.15, '?', {size: 96, color: GREEN, align: 'center', until: at('last time') - 0.7}),
    T(765, RY - 200, at('covers everything') + 0.2, 'covers', {size: 44, align: 'center', until: at('last time') - 0.7}),
    N(985, RY - 330, at('everything') + 0.1, '£545', {size: 90, color: RED, align: 'center', dy: -150, until: at('last time') - 0.7}),
    T(985, RY - 330, at('everything') + 0.3, "what I'm down", {size: 44, color: RED, align: 'center', dy: -80, until: at('last time') - 0.7}),
    // ---- 0:17 last time ----
    T(lx(0), ly(3000), at('just after covid'), 'just after Covid', {size: 46, dy: 70, until: at('a few weeks ago', 2) - 0.6}),
    N(lx(0), ly(3000), at('three grand') - 0.25, '£3,000', {size: 80, align: 'right', dx: -24, until: at('a few weeks ago', 2) - 0.6}),
    N(lx(0.52), ly(11000), at('eleven grand'), '£11,000', {fn: (tt) => money(count(tt, at('eleven grand'), 0.7, 11000)), size: 110, align: 'center', dy: -66, until: at('a few weeks ago', 2) - 0.6}),
    ...steps.map(([u, v, s], i): LabelT => N(lx(u), ly(v), at(['go ten', 'eight', 'six', 'four and a half'][i]), s, {size: 76, dx: 34, dy: -30, color: i === 3 ? RED : INK, until: at('a few weeks ago', 2) - 0.6})),
    N(lx(0.94), ly(4500), at('sold out'), 'sold', {size: 110, color: RED, align: 'center', dy: 120, until: at('a few weeks ago', 2) - 0.6}),
    T(lx(0.94), ly(4500), at('pure emotion'), 'out of pure emotion', {size: 46, color: RED, align: 'center', dy: 200, until: at('a few weeks ago', 2) - 0.6}),
    // ---- 0:36 this time ----
    N(cx(0.5), cy(1031), at('one thousand and thirty-one'), '£1,031', {size: 110, align: 'center', dy: -90, until: at('the mistake was') - 0.4}),
    N(cx(1), cy(665), at('six hundred and sixty-five'), '£665', {size: 110, align: 'right', dx: -10, dy: 110, until: at('the mistake was') - 0.4}),
    N(cx(1), cy(850), at('three hundred and sixty-six'), '−£366', {size: 96, color: RED, dx: 60, dy: 40, until: at('the mistake was') - 0.4}),
    T(cx(1), cy(850), at('thirty-five percent', 2), '35% off the top', {size: 46, color: RED, dx: 62, dy: 116, until: at('the mistake was') - 0.4}),
    N(cx(0.52), 1600, at("didn't buy"), 'buy', {size: 110, align: 'right', dx: -30, dy: -150, strike: at("didn't buy") + 0.25, strikeColor: INK, until: at('the mistake was') - 0.4, color: GREY}),
    N(cx(0.52), 1600, at("didn't sell"), 'sell', {size: 110, dx: 30, dy: -150, strike: at("didn't sell") + 0.25, strikeColor: INK, until: at('the mistake was') - 0.4, color: GREY}),
    N(lx(0.52), ly(11000), at('the eleven grand was mine') - 0.3, '£11,000', {size: 120, align: 'center', dy: -90, strike: at('never in my bank'), until: at('this time I tried') - 0.3}),
    T(lx(0.52), ly(11000), at('the eleven grand was mine') + 0.6, 'I thought this was mine', {size: 48, align: 'center', dy: -190, until: at('this time I tried') - 0.3}),
    T(lx(0.5), 1600, at('number on a screen'), 'a number on a screen', {size: 60, align: 'center', dy: 90, until: at('this time I tried') - 0.3}),
    N(cx(0.5), cy(1031), at('this time I tried') + 0.9, '£1,031', {size: 110, align: 'center', dy: -90, strike: at('never mine either'), until: at('the size') - 0.7}),
    T(cx(0.5), cy(1031), at('never mine either'), 'never mine either', {size: 46, align: 'center', dy: -170, until: at('the size') - 0.7}),
    N(cx(0.62), 1600, at('ethereum up'), 'Ethereum +22%', {size: 76, color: GREEN, dy: -260, until: at('the size') - 0.7}),
    N(cx(0.62), 1600, at('solana up'), 'Solana +6%', {size: 76, color: GREEN, dy: -160, until: at('the size') - 0.7}),
    T(cx(0.62), 1600, at('ethereum up') + 0.4, 'what the app shows', {size: 38, color: GREY, dy: -80, until: at('the size') - 0.7, weight: 600}),
    // the sliver
    N((ISAX + NOW) / 2, RY, at('six hundred and sixty-five', 2), '£665', {size: 130, align: 'center', dy: -190, until: at('would you have sold') - 0.6}),
    T((ISAX + NOW) / 2, RY, at('out of nearly twenty grand'), 'of nearly £20,000', {size: 56, align: 'center', dy: -100, until: at('would you have sold') - 0.6}),
    N(1780, RY + RH, at('afford to lose') - 0.3, 'only what I can afford to lose', {size: 64, align: 'center', dy: 110, until: at('would you have sold') - 0.6}),
    T(1780, RY + RH, at('been tested'), 'tested for the first time', {size: 46, align: 'center', dy: 190, until: at('would you have sold') - 0.6, color: GREEN}),
    N(cx(0.5), 1100, at('would you have sold'), 'Would you have sold?', {size: 170, align: 'center', until: at('why is it down') - 0.3, bg: true}),
    // ---- 1:46 why it fell ----
    N(cx(0.62), cy(1000), at('november'), 'November', {size: 66, align: 'center', dy: -100, until: at('protected by maths') - 1.1, bg: true}),
    T(cx(0.62), cy(1000), at('rest of the market'), 'with the rest of the market', {size: 38, align: 'center', dy: -46, until: at('protected by maths') - 1.1, bg: true}),
    N(cx(0.96), cy(742), at('december'), 'December', {size: 76, align: 'center', dy: 110, until: at('protected by maths') - 1.1, bg: true}),
    T(cx(0.86), cy(742), at('sold off') - 0.2, 'the whole market sold off', {size: 44, color: RED, align: 'center', dy: 190, until: at('protected by maths') - 1.1, bg: true}),
    T(cx(0.66), 1380, at('cnbc'), 'CNBC and the finance press:', {size: 50, align: 'center', until: at('protected by maths') - 1.1}),
    N(cx(0.66), 1380, at('they keep giving') , 'the reason given is AI', {size: 70, align: 'center', dy: 80, until: at('protected by maths') - 1.1}),
    N(LX, LY - 330, at('protected by maths'), 'protected by maths', {size: 84, align: 'center', dy: -60, until: at('to be fair') - 0.5}),
    T(LX, LY + 330, at('private key') - 0.3, 'private key', {fn: (tt) => `private key  ${hex(tt)}`, size: 40, align: 'center', dy: 60, font: 'monospace', until: at('to be fair') - 0.5}),
    N(LX + 520, LY - 100, at('nsa'), 'NSA', {size: 110, dx: 0, until: at('to be fair') - 0.5}),
    T(LX + 520, LY - 100, at('upgrade their encryption'), 'upgrade your encryption', {size: 46, dy: 84, until: at('to be fair') - 0.5}),
    T(LX + 520, LY - 100, at('upgrade their encryption') + 0.4, 'as reported', {size: 34, dy: 138, color: GREY, until: at('to be fair') - 0.5, weight: 600}),
    N(LX + 520, LY + 150, at('ai models'), 'AI', {size: 150, color: INK, dx: 0, dy: 40, until: at('to be fair') - 0.5}),
    T(LX + 520, LY + 150, at('hard maths') - 0.4, 'getting good at hard maths', {size: 44, dy: 140, until: at('to be fair') - 0.5}),
    N(LX, LY + 110, at('in question'), '?', {size: 220, align: 'center', color: INK, until: at('to be fair') - 0.5}),
    T(LX, LY + 330, at('impossible') - 0.2, 'supposed to be impossible', {size: 46, align: 'center', dy: 118, until: at('to be fair') - 0.5}),
    N(LX + 60, 810, at('sell first'), 'sell first, ask later', {size: 56, align: 'center', dy: 72, until: at('to be fair') - 0.5}),
    N(LX + 60, 810, at('protected by maths') + 1.2, 'my crypto: £1,031 → £665', {size: 56, color: RED, align: 'center', until: at('to be fair') - 0.5}),
    T(cx(0.98), 1480, at('immediate threat') - 0.6, 'officials: not an immediate threat', {size: 50, align: 'right', until: at("that's crypto") - 0.4}),
    T(cx(0.9), cy(742), at('calmed') - 0.1, 'panic calmed', {size: 44, color: GREEN, align: 'center', dy: -70, until: at("that's crypto") - 0.4}),
    T(cx(1), cy(665), at('bounced'), 'bounced a bit', {size: 46, color: GREEN, dx: 30, dy: -40, until: at("that's crypto") - 0.4}),
    N(cx(0.6), 1300, at('fear'), 'fear', {size: 150, color: INK, align: 'center', until: at("that's crypto") - 0.4}),
    T(cx(0.6), 1300, at('my two coins'), 'the coins: unchanged', {size: 50, align: 'center', dy: 110, until: at("that's crypto") - 0.4}),
    // ---- 2:54 the stocks ----
    N(500, 2370, at('two thirds') - 0.2, 'the money', {size: 50, align: 'right', dx: -24, until: tS - 0.2}),
    N(500 + 330, 2370, at('two thirds'), '2/3', {size: 80, align: 'center', color: INK, until: tS - 0.2}),
    N(500, 2510, at('a fifth') - 0.5, 'the loss', {size: 50, align: 'right', dx: -24, color: RED, until: tS - 0.2}),
    N(500 + 95, 2510, at('a fifth'), '1/5', {size: 80, align: 'center', color: INK, until: tS - 0.2}),
    T(500, 2370, at('two thirds') + 0.6, 'one of my two investments', {size: 44, dy: -100, until: tS - 0.2}),
    N(700, 3240 - 1935 * 0.45, at('s and p five hundred fund'), 'S&P 500 fund', {size: 56, align: 'center', dy: -116, until: at('five hundred and forty-five') - 1.1}),
    N(1250, 3240 - 995 * 0.45, at('basket of ai stocks'), 'AI basket', {size: 56, align: 'center', dy: -176, until: at('five hundred and forty-five') - 1.1}),
    N(1490, 2300, at('three thousand one hundred and eight'), '£3,108 in', {size: 76, dx: 0, until: at('nineteen hundred pounds') - 0.3}),
    N(1490, 2300, at('two thousand nine hundred and thirty'), '£2,930 now', {size: 76, dx: 0, dy: 90, until: at('nineteen hundred pounds') - 0.3}),
    N(1490, 2300, at('a hundred and eighty'), 'about −£180', {size: 90, color: RED, dx: 0, dy: 190, until: at('nineteen hundred pounds') - 0.3}),
    T(1490, 2300, at('just under six percent'), 'just under 6%', {size: 44, color: RED, dx: 0, dy: 262, until: at('nineteen hundred pounds') - 0.3}),
    N(700, 3240 - 1935 * 0.45, at('nineteen hundred pounds'), '£1,935', {size: 70, align: 'center', dy: -54, until: at('five hundred and forty-five') - 1.1}),
    N(810, 3240 - 1935 * 0.45, at('thirty-five pounds'), '−£35', {size: 84, color: RED, dx: 16, dy: 30, until: at('five hundred and forty-five') - 1.1}),
    T(810, 3240 - 1935 * 0.45, at('less than two percent'), 'under 2%', {size: 42, color: RED, dx: 18, dy: 94, until: at('five hundred and forty-five') - 1.1}),
    N(1250, 3240 - 995 * 0.45, at('about a grand'), '£995', {size: 70, align: 'center', dy: -112, until: at('five hundred and forty-five') - 1.1}),
    N(1360, 3240 - 995 * 0.45, at('a hundred and forty-four'), '−£144', {size: 84, color: RED, dx: 16, dy: -20, until: at('five hundred and forty-five') - 1.1}),
    T(1360, 3240 - 995 * 0.45, at('twelve and a half percent'), '12.5% down', {size: 42, color: RED, dx: 18, dy: 44, until: at('five hundred and forty-five') - 1.1}),
    T(1350, 3240 - (995 * 0.45 * 8.5) / 15, at('nvidia'), '← Nvidia: 1 of 15', {size: 38, dx: 16, until: at('five hundred and forty-five') - 1.1}),
    T(1920, 3240 - 995 * 0.45 - 1935 * 0.45, at('all of my money') + 0.2, 'all in AI', {size: 42, color: GREY, align: 'center', dy: -40, until: at('five hundred and forty-five') - 1.1}),
    T(1000, 3240, at('no single stock'), 'no single stock can sink it', {size: 46, align: 'center', dy: 60, until: at('five hundred and forty-five') - 1.1}),
    // ---- 3:48 payday ----
    N(2115, RY - 190, at('five hundred and forty-five'), '−£545', {size: 100, color: RED, align: 'center', dy: -110, until: at('harder month') - 0.5}),
    T(2115, RY - 190, at('across the two'), 'crypto + stocks', {size: 42, color: RED, align: 'center', dy: -40, until: at('harder month') - 0.5}),
    N(1550, RY - 320, tPay, '+£1,000', {size: 110, color: GREEN, align: 'center', dy: -130, until: at('harder month') - 0.5}),
    N(SAV, RY + RH, at('sixteen grand'), '£16,000 saved', {fn: (tt) => `${money(15000 + count(tt, at('sixteen grand'), 0.7, 1000))} saved`, size: 84, align: 'right', dx: 0, dy: 80, until: at('harder month') - 0.5}),
    T(1350, RY + RH, at('thirteen, fourteen'), 'episode 1: about £13,000 to £14,000', {size: 40, align: 'right', dx: 0, dy: 170, until: at('harder month') - 0.5}),
    T(1500, RY + RH, at('the day I got paid') - 0.6, 'moved the day I got paid', {size: 46, align: 'right', dy: 240, until: at('harder month') - 0.5, color: GREEN}),
    N(1740, 1370, at('being clever') - 0.3, 'being clever', {size: 80, color: GREY, align: 'center', strike: at('clever') + 0.3, strikeColor: INK, until: at('harder month') - 0.5}),
    N((SAV + ISAX) / 2, RY - 120, at('nothing into investments'), '£0', {size: 100, align: 'center', dy: -100, color: GREY, until: at('harder month') - 0.5}),
    T((SAV + ISAX) / 2, RY - 120, at('nothing into investments') + 0.4, 'invested', {size: 40, align: 'center', dy: -30, color: GREY, until: at('harder month') - 0.5}),
    N(PHOTO.x + PHOTO.w, PHOTO.y + 120, at('portugal'), 'Portugal', {size: 96, dx: 50, until: at('the house') - 0.7}),
    N(PHOTO.x + PHOTO.w, PHOTO.y + 120, at('six hundred pounds'), 'about £600', {size: 84, dx: 50, dy: 110, until: at('the house') - 0.7}),
    T(PHOTO.x + PHOTO.w, PHOTO.y + 120, at('birthday on top'), "+ my girlfriend's birthday", {size: 48, dx: 52, dy: 200, until: at('the house') - 0.7}),
    T(PHOTO.x + PHOTO.w, PHOTO.y + 120, at('kept the savings'), 'savings first, investing can wait a month', {size: 44, dx: 52, dy: 280, color: GREEN, until: at('the house') - 0.7}),
    N(1170, 1350, at('choose between') - 0.1, '£1,000', {size: 56, color: GREEN, align: 'center', dy: 44, until: at('the house') - 0.7}),
    T(1170, 1350, at('the savings', 1) , 'savings', {size: 40, align: 'center', dy: 96, until: at('the house') - 0.7}),
    N(1415, 1350, at('and the investing'), '£0', {size: 56, color: GREY, align: 'center', dy: 44, until: at('the house') - 0.7}),
    T(1415, 1350, at('and the investing') + 0.1, 'investing', {size: 40, align: 'center', dy: 96, until: at('the house') - 0.7}),
    N(2240, RY - 230, at('the house') + 0.3, 'the house', {size: 84, align: 'right', dx: -36, until: at('waterfall') - 1.7}),
    T(2240, RY - 230, at('in front of me'), 'the thing in front of me', {size: 44, align: 'right', dx: -38, dy: 70, until: at('waterfall') - 1.7}),
    N(PHOTO.x + PHOTO.w, 900, at('thinking about ethereum') + 0.5, 'Ethereum +22%', {size: 60, color: GREY, dx: 50, strike: at('thinking about ethereum') + 1.1, strikeColor: INK, until: at('nearly double') - 2.3}),
    // ---- 4:41 why saving wins ----
    N(1500, RY - 300, at('nearly double') - 1.6, '£1,000 saved', {size: 96, color: GREEN, align: 'right', dx: -30, dy: 30, until: at('four grand invested') - 1.7}),
    N(1500, RY - 300, at('what I\'m down', 1) , '£545 down', {size: 96, color: RED, dx: 190, dy: 30, until: at('four grand invested') - 1.7}),
    N(1560, RY - 300, at('nearly double'), 'nearly double', {size: 70, align: 'center', dy: -190, until: at('four grand invested') - 1.7}),
    T(1560, RY - 300, at('bigger than what the market'), 'at my size, payday beats the market', {size: 46, align: 'center', dy: 330, until: at('four grand invested') - 1.7, bg: true}),
    N(400, RY, at('four grand invested'), '£4,000 invested', {size: 60, align: 'center', dy: -150, until: at('twenty grand invested') - 0.9}),
    N(370, RY + RH + 50, at('two hundred pounds'), '−£200', {size: 76, color: RED, align: 'right', dx: -30, until: at('twenty grand invested') - 0.9}),
    T(370, RY + RH + 50, at('five percent bad month'), 'a 5% bad month', {size: 56, color: RED, align: 'right', dx: -30, dy: 76, until: at('twenty grand invested') - 0.9}),
    N(560, RY + RH + 250, at('two hundred pounds') + 0.5, '+£1,000 saved', {size: 64, color: GREEN, dx: 30, until: at('twenty grand invested') - 0.9}),
    N(2000, RY, at('twenty grand invested'), '£20,000 invested', {size: 60, align: 'center', dy: -150, until: at('a hundred grand', 1) - 1.0}),
    N(1960, RY + RH + 250, at("it's a thousand"), '−£1,000', {size: 84, color: RED, align: 'right', dx: -30, until: at('a hundred grand', 1) - 1.0}),
    T(2150, RY + RH + 560, at('the same as'), 'the same as a whole month of saving', {size: 44, align: 'center', dy: 40, until: at('a hundred grand', 1) - 1.0}),
    N(10000, RY, at('a hundred grand', 1) + 0.4, '£100,000', {size: 80, align: 'right', dx: -40, dy: -318, until: at('the engine') - 1.7}),
    N(9960, RY + 1300, at('five thousand'), '−£5,000', {size: 130, color: RED, align: 'right', dx: -50, until: at('the engine') - 1.7}),
    T(9960, RY + 1300, at('no payday'), 'no payday of mine covers that', {size: 50, align: 'right', dx: -50, dy: 100, until: at('the engine') - 1.7}),
    N(1150, RY, at('the engine'), 'saving: the engine', {size: 84, color: INK, align: 'center', dy: -90, until: at("that's the month") - 0.5}),
    N((SAV + NOW) / 2, RY + RH, at('the habit'), 'investing: the habit', {size: 70, color: GREEN, align: 'center', dy: 90, until: at("that's the month") - 0.5}),
    T((SAV + NOW) / 2, RY + RH, at('big enough to matter') - 0.8, 'for when the pot is big enough', {size: 42, align: 'center', dy: 160, until: at("that's the month") - 0.5}),
    // ---- 5:22 next ----
    N(NOW, RY, at('about nineteen and a half grand', 2), '£19,600', {size: 130, align: 'right', dx: 10, dy: -100, until: at('financial advisor') - 1.3}),
    T(cx(0.8), cy(800), at('down a third'), 'crypto: a third off its high', {size: 48, color: RED, align: 'center', dy: -170, until: at('financial advisor') - 1.3, bg: true}),
    T(PHOTO.x + PHOTO.w / 2, PHOTO.y, at('a holiday'), 'a holiday, a birthday', {size: 48, align: 'center', dy: -50, until: at('financial advisor') - 1.3}),
    T(760, RY + RH, at('a grand saved'), '+£1,000 saved', {size: 60, color: GREEN, align: 'center', dy: 70, until: at('financial advisor') - 1.3}),
    T(NOW + 100, RY + RH / 2, at('next month'), 'next month: investing again  →', {size: 52, dx: 0, dy: 110, until: at('financial advisor') - 1.3}),
    T(END.x, END.y - 575, at('financial advisor') + 1.0, 'The Everyday Investor', {size: 46, align: 'center'}),
    N(END.x, END.y - 430, at('financial advisor') + 1.0, 'Road to £100K', {size: 110, align: 'center'}),
    T(PHONE_C.x + PHONE_C.w / 2, PHONE_C.y, at('opened the app') + 0.3, 'my app, 10 Dec 2026', {size: 30, color: GREY, align: 'center', dy: -34, weight: 600, until: at('the mistake was') - 0.5}),
    T(END.x, END.y - 320, at('financial advisor') + 1.4, "Not financial advice: it's what I'm doing with my own money", {size: 40, align: 'center', dy: 16, weight: 600, color: GREY}),
    T(END.x, END.y + 440, at('see you') - 0.4, 'Episode 3 next month', {size: 56, align: 'center'}),
  ];

  const tUp = at('last time') - 0.2;
  const stepT = [at('go ten'), at('eight'), at('six'), at('four and a half')];
  const stepsShown = stepT.filter((x) => t >= x).length;
  const drawn = (i: number) => span(t, stepT[i], stepT[i] + 0.45);
  let stepPath = `M${lx(0.52)},${ly(11000)}`;
  let prev: [number, number] = [0.52, 11000];
  steps.forEach(([u, v], i) => {
    if (i < stepsShown) {
      const p = drawn(i);
      stepPath += ` L${lx(prev[0] + (u - prev[0]) * p)},${ly(prev[1] + (v - prev[1]) * p)}`;
      prev = [u, v];
    }
  });
  const colS = 1935 * 0.45;
  const colA = 995 * 0.45;
  const AX = 1150; // the AI column's left edge
  const slices = span(t, at('nvidia') - 0.5, at('nvidia') + 0.6);

  return (
    <AbsoluteFill style={{background: BG}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <pattern id="rhatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
            <line x1={0} y1={0} x2={0} y2={16} stroke={INK} strokeWidth={3} opacity={0.18} />
          </pattern>
          <linearGradient id="cfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={RED} stopOpacity={0.26} />
            <stop offset="1" stopColor={RED} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <g transform={tr}>
          {/* the terminal's grid, fixed to the sheet so the travel shows */}
          {cam.s > 0.3 ? (
            <g stroke="#141c2b" strokeWidth={px(2)}>
              {Array.from({length: Math.ceil(w / cam.s / 250) + 2}, (_, i) => { const x = (Math.floor((cam.cx - w / 2 / cam.s) / 250) + i) * 250; return <line key={`v${i}`} x1={x} x2={x} y1={cam.cy - h / cam.s} y2={cam.cy + h / cam.s} />; })}
              {Array.from({length: Math.ceil(h / cam.s / 250) + 2}, (_, i) => { const y = (Math.floor((cam.cy - h / 2 / cam.s) / 250) + i) * 250; return <line key={`h${i}`} y1={y} y2={y} x1={cam.cx - w / cam.s} x2={cam.cx + w / cam.s} />; })}
            </g>
          ) : null}
          {/* ---- the road: £0 to £100,000 ---- */}
          <rect x={0} y={RY} width={10000} height={RH} fill="url(#rhatch)" stroke={INK} strokeWidth={px(3)} strokeDasharray={`${px(14)} ${px(10)}`} opacity={0.7} />
          {[2500, 5000, 7500, 10000].map((x, i) => (
            <g key={x} opacity={0.85}>
              <Flag x={x} y={RY} t={t + i} px={px} color={x === 10000 ? MARK : SOFT} k={x === 10000 ? 1.2 : 0.7} />
            </g>
          ))}
          <rect x={0} y={RY} width={Math.min(SAV, NOW * fill)} height={RH} fill="#3d6bff" stroke={INK} strokeWidth={px(4)} />
          {NOW * fill > SAV ? <rect x={SAV} y={RY} width={Math.min(ISAX, NOW * fill) - SAV} height={RH} fill={GREEN} stroke={INK} strokeWidth={px(4)} /> : null}
          {NOW * fill > ISAX ? <rect x={ISAX} y={RY} width={(NOW * fill - ISAX) * Math.max(0, Math.min(1, sliver))} height={RH} fill={MARK} stroke={INK} strokeWidth={px(4)} /> : null}
          {NOW * fill > ISAX ? <rect x={ISAX} y={RY} width={NOW - ISAX} height={RH} fill="none" stroke={INK} strokeWidth={px(4)} /> : null}
          {fill > 0.95 ? (
            <g opacity={vis(t, tRoad + 1.4, at('last time') - 0.7) + vis(t, at('five hundred and forty-five') - 0.4, at('harder month') - 0.5) + vis(t, at('the engine') - 0.6, at('financial advisor') - 1.3)}>
              <text x={SAV / 2} y={RY + RH - 14} textAnchor="middle" fontFamily={NUM} fontWeight={700} fontSize={44} fill="#fff">savings</text>
              <text x={(SAV + ISAX) / 2} y={RY - 16} textAnchor="middle" fontFamily={NUM} fontWeight={700} fontSize={36} fill={GREEN}>stocks</text>
              <text x={(ISAX + NOW) / 2 + 60} y={RY - 16} textAnchor="middle" fontFamily={NUM} fontWeight={700} fontSize={36} fill={INK}>crypto</text>
            </g>
          ) : null}

          {/* the opening's two blocks: what he did, and what he is down */}
          {t > tDrop - 0.2 && t < at('last time') ? (
            <g opacity={vis(t, tDrop - 0.1, at('last time') - 0.7)}>
              <rect x={400} y={RY - 330 + 200 * (1 - out((t - tDrop) / 0.5))} width={200} height={200} fill={GREENLT} stroke={GREEN} strokeWidth={px(5)} />
              {t > at('everything') ? <rect x={930} y={RY - 330 + 91} width={109} height={109} fill={REDLT} stroke={RED} strokeWidth={px(5)} /> : null}
              {t > at('room to spare') ? <path d={`M620,${RY - 330} l40,0 l0,91 l-40,0`} fill="none" stroke={GREEN} strokeWidth={px(5)} /> : null}
            </g>
          ) : null}

          {/* ---- this year's crypto chart ---- */}
          <g opacity={(1 - vis(t, at('nineteen and a half grand') - 0.2, at('last time') - 1.0) * 0.75) * (1 - 0.88 * vis(t, at('protected by maths') - 0.8, at('to be fair') - 0.4))}>
            <path d={`${chartD} L${cx(1)},1600 L${cx(0)},1600 Z`} fill="url(#cfill)" />
            <line x1={cx(0) - 40} y1={1600} x2={cx(1) + 40} y2={1600} stroke={INK} strokeWidth={px(4)} strokeLinecap="round" />
            <path d={chartD} fill="none" stroke="#6f80a3" strokeWidth={px(6)} strokeLinejoin="round" strokeLinecap="round" />
            <Draw d={dropD} p={t < 3 ? span(t, 0.1, 1.5) : 1} w={px(9)} color={RED} />
            <circle cx={cx(0.5)} cy={cy(1031)} r={px(11)} fill={INK} />
            <circle cx={cx(1)} cy={cy(665)} r={px(11)} fill={RED} />
            {t > at('three hundred and sixty-six') - 0.3 && t < at('the mistake was') ? <path d={`M${cx(1) + 24},${cy(1031)} l22,0 L${cx(1) + 46},${cy(665)} l-22,0`} fill="none" stroke={RED} strokeWidth={px(5)} opacity={vis(t, at('three hundred and sixty-six') - 0.2, at('the mistake was') - 0.4)} /> : null}
            {t > at('one thousand and thirty-one') - 0.2 && t < at('the mistake was') ? <line x1={cx(0.5)} y1={cy(1031)} x2={cx(1) + 46} y2={cy(1031)} stroke={INK} strokeWidth={px(3)} strokeDasharray={`${px(12)} ${px(10)}`} opacity={vis(t, at('one thousand and thirty-one'), at('the mistake was') - 0.4)} /> : null}
            {t > at('november') - 0.2 && t < at('protected by maths') ? <path d={`M${cx(0.52)},${cy(1031) - 40} l0,-26 L${cx(0.74)},${cy(1031) - 66} l0,26`} fill="none" stroke={INK} strokeWidth={px(5)} opacity={vis(t, at('november') - 0.1, at('protected by maths') - 1.1)} /> : null}
            <Pin x={cx(0.62)} y={cy(960)} t={t} at={at('not one thing')} until={at('protected by maths') - 1.1} n="1" s={cam.s} />
            <Pin x={cx(0.96)} y={cy(742)} t={t} at={at('not one thing') + 0.35} until={at('protected by maths') - 1.1} n="2" s={cam.s} />
            {t > at('bounced') - 0.2 && t < at("that's crypto") ? <Draw d={`M${cx(0.93)},${cy(700)} L${cx(0.96)},${cy(742)} L${cx(1)},${cy(665)}`} p={span(t, at('bounced') - 0.2, at('bounced') + 0.6)} w={px(9)} color={GREEN} o={vis(t, at('bounced') - 0.2, at("that's crypto") - 0.4)} /> : null}
          </g>

          {/* ---- last time: three grand to eleven, then down ---- */}
          {t > tUp - 0.2 ? (
            <g opacity={vis(t, tUp, at('this time I tried') - 0.1) * 0.999 + (t > at('this time I tried') ? 0.28 : 0)}>
              <line x1={lx(0) - 40} y1={1600} x2={lx(1) + 540} y2={1600} stroke={INK} strokeWidth={px(4)} strokeLinecap="round" />
              <Draw d={upD} p={lastP} w={px(7)} color={GREY} />
              {stepsShown > 0 ? <path d={stepPath} fill="none" stroke={RED} strokeWidth={px(8)} strokeLinejoin="round" strokeLinecap="round" /> : null}
              {steps.map(([u, v], i) => (i < stepsShown ? <circle key={i} cx={lx(u)} cy={ly(v)} r={px(10) * pop(t, stepT[i])} fill={RED} /> : null))}
              {t > at('sold out') ? (
                <g stroke={RED} strokeWidth={px(9)} strokeLinecap="round" opacity={out((t - at('sold out')) / 0.3)}>
                  <line x1={lx(0.94) - 34} y1={ly(4500) - 34} x2={lx(0.94) + 34} y2={ly(4500) + 34} />
                  <line x1={lx(0.94) + 34} y1={ly(4500) - 34} x2={lx(0.94) - 34} y2={ly(4500) + 34} />
                </g>
              ) : null}
              {t > at('number on a screen') - 0.3 && t < at('this time I tried') ? <rect x={lx(0.52) - 330} y={ly(11000) - 300} width={660} height={1180} rx={70} fill="none" stroke={INK} strokeWidth={px(6)} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - span(t, at('number on a screen') - 0.3, at('number on a screen') + 0.9)} /> : null}
            </g>
          ) : null}

          {/* ---- the lock: crypto is protected by maths ---- */}
          {lock > 0 && t < at("that's crypto") ? (
            <g opacity={vis(t, at('protected by maths') - 0.2, at('to be fair') - 0.3)}>
              <Draw d={`M${LX - 130},${LY} L${LX - 130},${LY - 170} A130,130 0 0 1 ${LX + 130},${LY - 170} L${LX + 130},${LY}`} p={lock * 1.4} w={px(22)} />
              <rect x={LX - 210} y={LY} width={420} height={330} rx={36} fill={MARK} stroke={MARK} strokeWidth={px(8)} opacity={Math.min(1, lock * 2)} />
              <circle cx={LX} cy={LY + 140} r={34} fill={BG} opacity={Math.min(1, lock * 2)} />
              <rect x={LX - 12} y={LY + 150} width={24} height={90} fill={BG} opacity={Math.min(1, lock * 2)} />
              {crack > 0 ? <Draw d={`M${LX + 210},${LY + 40} l-90,60 l50,40 l-110,70 l60,50 l-100,70`} p={crack} w={px(9)} color={BG} /> : null}
              {t > at('ai models') ? <Draw d={`M${LX + 500},${LY + 190} L${LX + 240},${LY + 170}`} p={span(t, at('ai models') + 0.3, at('hard maths'))} w={px(7)} color={INK} /> : null}
              {/* every wallet has the same lock */}
              {t > at('every wallet') - 0.4 ? Array.from({length: 7}, (_, i) => {
                const k = pop(t, at('every wallet') - 0.4 + i * 0.09);
                const q = t > at('in question') + i * 0.05;
                return (
                  <g key={i} transform={`translate(${LX - 420 + i * 160}, 700) scale(${k})`}>
                    <path d="M-22,0 L-22,-26 A22,22 0 0 1 22,-26 L22,0" fill="none" stroke={MARK} strokeWidth={8} />
                    <rect x={-36} y={0} width={72} height={58} rx={8} fill={q ? PAPER : MARK} stroke={MARK} strokeWidth={5} />
                    {q ? <text x={0} y={46} textAnchor="middle" fontFamily={NUM} fontWeight={700} fontSize={50} fill={MARK}>?</text> : null}
                  </g>
                );
              }) : null}
            </g>
          ) : null}

          {/* ---- under the road: the two investments ---- */}
          {stocksO > 0 ? (
            <g opacity={stocksO}>
              <Draw d={`M${(SAV + ISAX) / 2},${RY + RH} L${(SAV + ISAX) / 2},${RY + RH + 120} L300,${RY + RH + 120} L300,${RY + RH + 190}`} p={span(t, at("that's crypto") + 0.6, at("that's crypto") + 1.6)} w={px(4)} color={GREEN} />
              {/* the money and the loss, as two bars of the same length */}
              <g opacity={vis(t, at('two thirds') - 0.5, tS - 0.2)}>
                <rect x={500} y={2330} width={660 * span(t, at('two thirds') - 0.4, at('two thirds') + 0.4)} height={80} fill={SOFT} stroke={INK} strokeWidth={px(4)} />
                <rect x={1160} y={2330} width={340 * span(t, at('two thirds') + 0.2, at('two thirds') + 0.8)} height={80} fill={GREENLT} stroke={INK} strokeWidth={px(4)} />
                <rect x={500} y={2470} width={194 * span(t, at('a fifth') - 0.3, at('a fifth') + 0.3)} height={80} fill={REDLT} stroke={RED} strokeWidth={px(4)} />
                <rect x={694} y={2470} width={806 * span(t, at('a fifth'), at('a fifth') + 0.7)} height={80} fill={RED} stroke={RED} strokeWidth={px(4)} />
              </g>
              {/* the two columns, to scale, each with its bite */}
              <g opacity={vis(t, tS, 1e9)}>
                <line x1={180} y1={3240} x2={2060} y2={3240} stroke={INK} strokeWidth={px(4)} strokeLinecap="round" />
                <rect x={600} y={3240 - colS * span(t, at('s and p five hundred fund'), at('s and p five hundred fund') + 0.7)} width={200} height={colS * span(t, at('s and p five hundred fund'), at('s and p five hundred fund') + 0.7)} fill={SOFT} stroke={INK} strokeWidth={px(5)} />
                <rect x={AX} y={3240 - colA * span(t, at('basket of ai stocks'), at('basket of ai stocks') + 0.7)} width={200} height={colA * span(t, at('basket of ai stocks'), at('basket of ai stocks') + 0.7)} fill={GREENLT} stroke={INK} strokeWidth={px(5)} />
                {t > at('thirty-five pounds') - 0.3 ? <rect x={600} y={3240 - colS - 16} width={200} height={16 * span(t, at('thirty-five pounds') - 0.3, at('thirty-five pounds') + 0.3)} fill={RED} /> : null}
                {t > at('a hundred and forty-four') - 0.3 ? <rect x={AX} y={3240 - colA - 65} width={200} height={65 * span(t, at('a hundred and forty-four') - 0.3, at('a hundred and forty-four') + 0.3)} fill={RED} /> : null}
                {slices > 0 ? Array.from({length: 14}, (_, i) => <line key={i} x1={AX} y1={3240 - (colA * (i + 1)) / 15} x2={AX + 200 * slices} y2={3240 - (colA * (i + 1)) / 15} stroke={INK} strokeWidth={px(2.5)} />) : null}
                {slices > 0.9 ? <rect x={AX} y={3240 - (colA * 9) / 15} width={200} height={colA / 15} fill={MARK} stroke={INK} strokeWidth={px(3)} /> : null}
                {t > at('all of my money') ? <rect x={1820} y={3240 - colA - colS} width={200} height={colA + colS} fill="none" stroke={RED} strokeWidth={px(4)} strokeDasharray={`${px(12)} ${px(9)}`} opacity={vis(t, at('all of my money'), 1e9)} /> : null}
              </g>
            </g>
          ) : null}

          {/* ---- payday: the grand lands on the savings; nothing lands on the investments ---- */}
          {t > at('five hundred and forty-five') - 0.3 && t < at('harder month') ? (
            <g opacity={vis(t, at('five hundred and forty-five') - 0.2, at('harder month') - 0.5)}>
              <rect x={2060} y={RY - 190 + 81} width={109} height={109} fill={REDLT} stroke={RED} strokeWidth={px(5)} />
              {t > tPay - 0.2 ? <rect x={1500} y={RY - 320 + 120 * (1 - 0) - 0 + (t > at('sixteen grand') ? 0 : -260 * (1 - out((t - tPay) / 0.6)))} width={100} height={200} fill={GREENLT} stroke={GREEN} strokeWidth={px(5)} /> : null}
              {t > at('the day I got paid') - 0.5 ? (
                <g opacity={out((t - at('the day I got paid') + 0.5) / 0.3)}>
                  <rect x={1270} y={RY - 320} width={160} height={150} rx={10} fill={SOFT} stroke={INK} strokeWidth={px(4)} />
                  <rect x={1270} y={RY - 320} width={160} height={44} rx={10} fill={MARK} />
                  <text x={1350} y={RY - 289} textAnchor="middle" fontFamily={NUM} fontWeight={700} fontSize={28} fill={BG}>PAYDAY</text>
                  <Draw d={`M1310,${RY - 225} l28,30 l56,-64`} p={span(t, at('the day I got paid'), at('the day I got paid') + 0.5)} w={px(8)} color={GREEN} />
                  <Draw d={`M1436,${RY - 245} L1490,${RY - 245}`} p={span(t, at('the day I got paid') + 0.3, at('the day I got paid') + 0.7)} w={px(6)} color={GREEN} />
                </g>
              ) : null}
              <Pin x={1350} y={RY + RH} t={t} at={at('thirteen, fourteen')} until={at('harder month') - 0.5} n="1" s={cam.s} />
              {t > at('nothing into investments') - 0.2 ? <rect x={SAV + 60} y={RY - 120} width={170} height={120} fill="none" stroke={GREY} strokeWidth={px(4)} strokeDasharray={`${px(12)} ${px(9)}`} /> : null}
            </g>
          ) : null}

          {t > at('choose between') - 0.4 && t < at('the house') ? (
            <g opacity={vis(t, at('choose between') - 0.3, at('the house') - 0.7)}>
              <rect x={1120} y={1150} width={100} height={200} fill={GREENLT} stroke={GREEN} strokeWidth={px(5)} />
              <rect x={1330} y={1230} width={170} height={120} fill="none" stroke={GREY} strokeWidth={px(4)} strokeDasharray={`${px(12)} ${px(9)}`} />
              <Draw d="M1140,1250 l28,38 l56,-92" p={span(t, at('kept the savings'), at('kept the savings') + 0.5)} w={px(9)} />
            </g>
          ) : null}

          {/* the house ahead */}
          {t > at('the house') - 0.2 && t < at('nearly double') ? (
            <g opacity={vis(t, at('the house') - 0.1, at('waterfall') - 1.7)}>
              <Draw d={`M2240,${RY} L2240,${RY - 220} L2420,${RY - 360} L2600,${RY - 220} L2600,${RY} Z M2370,${RY} L2370,${RY - 130} L2470,${RY - 130} L2470,${RY}`} p={span(t, at('the house') - 0.1, at('the house') + 1.4)} w={px(8)} />
            </g>
          ) : null}

          {/* ---- your own numbers: a 5% bad month hangs under the road, beside a month of saving ---- */}
          {hangO > 0 ? (
            <g opacity={hangO}>
              <rect x={370} y={RY + RH} width={60} height={100 * span(t, at('two hundred pounds') - 0.3, at('two hundred pounds') + 0.4)} fill={REDLT} stroke={RED} strokeWidth={px(4)} />
              <rect x={470} y={RY + RH} width={60} height={500 * span(t, at('two hundred pounds') + 0.4, at('two hundred pounds') + 1.2)} fill={GREENLT} stroke={GREEN} strokeWidth={px(4)} />
              <rect x={1970} y={RY + RH} width={60} height={500 * span(t, at("it's a thousand") - 0.4, at("it's a thousand") + 0.5)} fill={REDLT} stroke={RED} strokeWidth={px(4)} />
              <rect x={2070} y={RY + RH} width={60} height={500 * span(t, at('the same as') - 0.2, at('the same as') + 0.6)} fill={GREENLT} stroke={GREEN} strokeWidth={px(4)} />
              <rect x={9700} y={RY + RH} width={300} height={2500 * span(t, at('five thousand') - 0.5, at('five thousand') + 0.6)} fill={REDLT} stroke={RED} strokeWidth={px(4)} />
              <rect x={9320} y={RY + RH} width={300} height={500 * span(t, at('no payday') - 0.3, at('no payday') + 0.4)} fill={GREENLT} stroke={GREEN} strokeWidth={px(4)} />
              <Pin x={400} y={RY} t={t} at={at('four grand invested') - 0.2} until={at('the engine') - 1.7} n="£" s={cam.s} />
              <Pin x={2000} y={RY} t={t} at={at('twenty grand invested') - 0.2} until={at('the engine') - 1.7} n="£" s={cam.s} />
            </g>
          ) : null}

          {/* "nearly double": the two blocks side by side again */}
          {t > at('nearly double') - 1.9 && t < at('four grand invested') ? (
            <g opacity={vis(t, at('nearly double') - 1.8, at('four grand invested') - 1.7)}>
              <rect x={1500} y={RY - 300} width={100} height={200} fill={GREENLT} stroke={GREEN} strokeWidth={px(5)} />
              <rect x={1620} y={RY - 300 + 91} width={109} height={109} fill={REDLT} stroke={RED} strokeWidth={px(5)} />
            </g>
          ) : null}

          {/* the end screen */}
          {t > at('financial advisor') ? (
            <g opacity={vis(t, at('financial advisor') + 0.9)}>
              <rect x={END.x - 1010} y={END.y - 200} width={960} height={540} fill="none" stroke={INK} strokeWidth={px(4)} rx={18} />
              <rect x={END.x + 50} y={END.y - 200} width={960} height={540} fill="none" stroke={INK} strokeWidth={px(4)} rx={18} />
            </g>
          ) : null}

          <Pin x={cx(0.8)} y={cy(790)} t={t} at={at('down a third')} until={at('financial advisor') - 1.3} n="1" s={cam.s} />
          <Pin x={PHOTO.x + PHOTO.w / 2} y={PHOTO.y + PHOTO.h} t={t} at={at('a holiday')} until={at('financial advisor') - 1.3} n="2" s={cam.s} />
          <Pin x={760} y={RY} t={t} at={at('a grand saved')} until={at('financial advisor') - 1.3} n="3" s={cam.s} />
        </g>
      </svg>

      {/* ---- his own screens, small, and the trip ---- */}
      <Tape {...PHONE_C} t={t} at={at('opened the app') - 0.2} until={at('the mistake was') - 0.5} cam={cam} W={w} H={h} rot={2} phone>
        <Sequence from={Math.round((at('opened the app') - 0.2) * fps)} layout="none">
          <OffthreadVideo src={staticFile('road/crypto-a.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
      </Tape>
      <Tape {...PHONE_C} t={t} at={at('ethereum up') - 1.4} until={at('the size') - 0.8} cam={cam} W={w} H={h} rot={2} phone>
        <Sequence from={Math.round((at('ethereum up') - 1.4) * fps)} layout="none">
          <OffthreadVideo src={staticFile('road/crypto-b.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
      </Tape>
      <Tape {...PHONE_I} t={t} at={tS - 0.2} until={at('five hundred and forty-five') - 1.1} cam={cam} W={w} H={h} rot={-2} phone>
        <Sequence from={Math.round((tS - 0.2) * fps)} layout="none">
          <OffthreadVideo src={staticFile('road/isa-a.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
      </Tape>
      <Tape {...PHOTO} t={t} at={at('harder month') + 0.5} until={at('financial advisor') - 1.3} cam={cam} W={w} H={h} rot={-2}>
        <Img src={staticFile('road/portugal.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.06 * span(t, at('waterfall') - 2, at('waterfall') + 4)})`}} />
      </Tape>

      {GUYS.map((gy, i) => (
        <Guy key={i} g={{...gy, poses: gy.poses.map((p) => (p[0] === 0 ? [gy.from, p[1]] : p)) as GuyT['poses']}} t={t} cam={cam} W={w} H={h} />
      ))}
      {L.map((l, i) => (
        <Label key={i} l={l} t={t} cam={cam} w={w} h={h} ls={ls} />
      ))}
      {/* the ticker strip: where the three pots stand, the one being talked about lit */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: STRIP, background: '#111827', borderTop: '2px solid #1f2a3d', display: 'flex', alignItems: 'center', gap: 44, paddingLeft: 70, whiteSpace: 'nowrap', fontFamily: NUM, fontSize: 34, fontWeight: 500, color: GREY, }}>
        <span style={{letterSpacing: 2}}>ROAD TO £100K · EP 2</span>
        {([['SAVINGS', t < tPay ? '· · ·' : '£16,000', t >= tPay, t > tPay - 0.5 && t < at('harder month')], ['ISA', '£2,930', false, t > at("that's crypto") && t < at('five hundred and forty-five')], ['CRYPTO', '£665', false, t < at("that's crypto") && !(t > at('nineteen and a half grand') - 1 && t < at('last time'))]] as [string, string, boolean, boolean][]).map(([k, v, up, on]) => (
          <span key={k} style={{padding: '8px 18px', borderRadius: 10, background: on ? '#1c2638' : 'transparent', color: on ? INK : GREY}}>
            {k} <b style={{color: k === 'SAVINGS' ? GREEN : RED, fontWeight: 700}}>{v} {up ? '▲' : k === 'SAVINGS' ? '' : '▼'}</b>
          </span>
        ))}
        <span style={{marginLeft: 'auto', paddingRight: 70}}>TOTAL <b style={{color: INK, fontWeight: 700}}>£19,600</b></span>
      </div>
    </AbsoluteFill>
  );
};
