import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
import words from '../../../projects/first-100k/words.json';
import {finder} from './kitDark';
import {DIM, GRN, INK, RED} from './phoneKit';

// "Your First £100,000 Takes 11 Years. The Last Takes 17 Months": the white page and type of the phone look, with no
// phone. One chart per chapter that stays and builds, and "the road" along the bottom of every frame: ten blocks, one
// per £100,000, as wide as the time each took. Times are the voice's own word times.
const at0 = finder(words as {w: string; s: number; e: number}[]);
// one second of air is cut into the sound after the closing line (493.18 s of the voice), so every later word is a second late
export const AIR_AT = 493.05, AIR = 1.0; // a second of air after his last line, cut into the silence before "Tell me"
const at = (phrase: string, nth = 1, end = false) => {
  const v = at0(phrase, nth, end);
  return v >= AIR_AT - 0.05 ? v + AIR : v;
};
export const FIRST_END = 509;

const GREY = '#9aa1ad', PALE = '#e9ebf0', X0 = 110, WD = 1700;
const cl = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p);
const ease = (p: number) => 1 - Math.pow(1 - cl(p), 3);
const up = (t: number, a: number, d = 0.35) => ease((t - a) / d);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const gbp = (v: number, to = 1000) => `£${(Math.round(v / to) * to).toLocaleString('en-GB')}`;
const bal = (m: number, r: number, n: number, b = 0) => {
  for (let i = 0; i < n; i++) b = b * (1 + r / 12) + m;
  return b;
};
const monthsTo = (m: number, r: number, target: number, b = 0) => {
  let n = 0;
  while (b < target) {
    b = b * (1 + r / 12) + m;
    n++;
  }
  return n;
};
const ym = (n: number) => (n % 12 ? `${Math.floor(n / 12)} yrs ${n % 12} m` : `${n / 12} yrs`);
// the months each £100,000 takes on £500 a month at 7%
const M: number[] = (() => {
  const out: number[] = [];
  let prev = 0;
  for (let k = 1; k <= 10; k++) {
    const n = monthsTo(500, 0.07, k * 100000);
    out.push(n - prev);
    prev = n;
  }
  return out;
})();
const TOTAL = M.reduce((a, b) => a + b, 0);
const CUM = M.map((_, i) => M.slice(0, i).reduce((a, b) => a + b, 0));

const T: React.CSSProperties = {position: 'absolute', fontFamily: 'Inter', fontWeight: 800, color: INK, letterSpacing: '-0.02em', whiteSpace: 'nowrap', lineHeight: 1.05};
const S: React.CSSProperties = {...T, fontWeight: 600, color: DIM, letterSpacing: 0};
let NOW = 0; // set once a frame, so hatched (lost) areas crawl instead of sitting still
const hatch = (c: string) => {
  const o = ((NOW * 22) % 28) - 28;
  return `repeating-linear-gradient(135deg, ${c} ${o}px, ${c} ${o + 14}px, ${c}bb ${o + 14}px, ${c}bb ${o + 28}px)`;
};

// type that lands on its word: there at once, a size up for a sixth of a second
const Pop: React.FC<{t: number; at: number; until?: number; style: React.CSSProperties; children: React.ReactNode}> = ({t, at: a, until, style, children}) =>
  t < a || (until !== undefined && t >= until) ? null : <div style={{...T, ...style, transformOrigin: style.textAlign === 'center' ? 'center' : style.textAlign === 'right' ? 'right center' : 'left center', transform: `scale(${1 + 0.12 * (1 - ease((t - a) / 0.18))})`}}>{children}</div>;
const Head: React.FC<{t: number; at: number; kicker: string; big: string; mid?: boolean}> = ({t, at: a, kicker, big, mid}) => (
  <div style={{opacity: up(t, a, 0.25)}}>
    <div style={{...S, left: mid ? 0 : X0, width: mid ? 1920 : undefined, textAlign: mid ? 'center' : 'left', top: 58, fontSize: 34, textTransform: 'uppercase', letterSpacing: '0.08em'}}>{kicker}</div>
    <div style={{...T, left: mid ? 0 : X0, width: mid ? 1920 : undefined, textAlign: mid ? 'center' : 'left', top: 104, fontSize: 84}}>{big}</div>
  </div>
);
const Rect: React.FC<{x: number; y: number; w: number; h: number; c: string; r?: number; o?: number; bg?: string}> = ({x, y, w, h, c, r = 10, o = 1, bg}) => (
  <div style={{position: 'absolute', left: x, top: y, width: Math.max(0, w), height: Math.max(0, h), background: bg ?? c, borderRadius: r, opacity: o}} />
);

// a glass jar that fills from the bottom: layers are fractions of the jar, bottom first
const Jar: React.FC<{id: string; x: number; y: number; w: number; h: number; t: number; layers: {f: number; c: string}[]}> = ({id, x, y, w, h, t, layers}) => {
  const tops: {top: number; c: string}[] = [];
  let acc = 0;
  for (const l of layers) {
    acc += l.f;
    if (l.f > 0.002) tops.push({top: y + h - acc * h, c: l.c});
  }
  const wave = (top: number, k: number) => {
    let d = `M ${x} ${y + h} L ${x} ${top}`;
    for (let i = 0; i <= 12; i++) d += ` L ${x + (w * i) / 12} ${top + 5 * Math.sin(t * 2.2 + i * 0.9 + k)}`;
    return `${d} L ${x + w} ${y + h} Z`;
  };
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={48} /></clipPath>
      </defs>
      <ellipse cx={x + w / 2} cy={y + h + 14} rx={w * 0.56} ry={16} fill="#0f172a" opacity={0.1} />
      <rect x={x} y={y} width={w} height={h} rx={48} fill="#f1f3f7" />
      <g clipPath={`url(#${id})`}>{tops.slice().reverse().map((l, i) => <path key={i} d={wave(l.top, i * 1.7)} fill={l.c} />)}</g>
      <rect x={x + 28} y={y + 40} width={14} height={h - 90} rx={7} fill="#fff" opacity={0.3} />
      <rect x={x} y={y} width={w} height={h} rx={48} fill="none" stroke={INK} strokeWidth={7} />
      <rect x={x + w * 0.12} y={y - 36} width={w * 0.76} height={32} rx={10} fill={INK} />
    </svg>
  );
};

// ------------------------------------------------------------------------------------------------------- the road
type RoadP = {y: number; h: number; shown?: number; ink?: number[]; red?: number[]; labels?: boolean; times?: number; o?: number; quit?: number; me?: number; meText?: string; lit?: number; timeIdx?: number[]; timeO?: number[]; dim?: number; redFrom?: number; dy?: number[]; inside?: number};
// the time each block takes, in the words the voice uses for it (blocks eight and nine are never said)
const SAID = ['11 yrs', '6 yrs', '4 yrs', '3 yrs', 'under 3', '2 yrs', 'under 2', '', '', '1½ yrs'];
const Road: React.FC<RoadP> = ({y, h, shown = 10, ink = [0], red = [], labels = true, times = 0, o = 1, quit = 0, me = 0, meText = 'me', lit = 10, timeIdx, timeO, dim = 0.28, redFrom, dy, inside = 0}) => (
  <div style={{opacity: o}}>
    {M.map((m, i) => {
      const p = cl(shown - i);
      if (p <= 0) return null;
      const x = X0 + (CUM[i] / TOTAL) * WD, w = (m / TOTAL) * WD - 5, yy = y + (dy?.[i] ?? 0);
      const col = red.includes(i) ? hatch(RED) : ink.includes(i) ? INK : i === 9 ? GRN : '#c9cdd6';
      const fs = Math.min(40, (w + 44) / (SAID[i].length * 0.56 + 0.01)), from = redFrom === undefined ? 1 : cl((redFrom - CUM[i]) / m);
      return (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: x, top: yy, width: w * ease(p), height: h, background: col, borderRadius: Math.min(10, h / 4), opacity: lerp(dim, 1, cl(lit - i))}} />
          {from < 1 ? <div style={{position: 'absolute', left: x + w * from, top: yy, width: w * (1 - from), height: h, background: hatch(RED), borderRadius: Math.min(10, h / 4)}} /> : null}
          {inside > 0 && p >= 1 ? <div style={{...T, left: x - 10, width: w + 20, top: yy + h / 2 - Math.min(40, w * 0.26) * 0.55, textAlign: 'center', fontSize: Math.min(40, w * 0.26), color: i === 0 || i === 9 ? '#fff' : '#5d6470', opacity: cl(inside - i)}}>{i === 9 ? '£1m' : `£${i + 1}00k`}</div> : null}
          {times > 0 && p >= 1 && i < lit && SAID[i] && (!timeIdx || timeIdx.includes(i)) ? <div style={{...T, left: x - 40, width: w + 80, top: yy - 14 - fs * 1.05, textAlign: 'center', fontSize: fs, color: i === 0 ? INK : i === 9 ? GRN : '#5d6470', opacity: times * (timeO?.[i] ?? 1), transformOrigin: 'center bottom', transform: `scale(${1 + 0.25 * (1 - cl((lit - i - 1) / 1))})`}}>{SAID[i]}</div> : null}
          {labels && p >= 1 && (i === 0 || i === 4 || i === 9) ? <div style={{...S, left: x, width: w, top: y + h + 10, textAlign: i === 9 ? 'right' : i === 0 ? 'left' : 'center', fontSize: 26}}>{i === 0 ? 'the first £100,000' : i === 4 ? '£500k' : '£1m'}</div> : null}
        </React.Fragment>
      );
    })}
    {quit > 0 ? (
      <>
        <div style={{position: 'absolute', left: X0 + (M[0] / TOTAL) * WD * 0.42 - (h > 100 ? 18 : 0), top: y - (h > 100 ? 0 : 16), width: h > 100 ? 44 : 8, height: h + 16, background: h > 100 ? hatch(RED) : RED, borderRadius: 6, opacity: quit}} />
        <div style={{...T, left: h > 100 ? X0 + 330 : X0 + (M[0] / TOTAL) * WD * 0.42 - 300, width: h > 100 ? undefined : 608, textAlign: h > 100 ? 'left' : 'center', top: h > 100 ? y + h + 34 : y - 62, fontSize: h > 100 ? 64 : 32, color: RED, opacity: quit}}>most people quit here</div>
      </>
    ) : null}
    {me > 0 ? (
      <>
        <div style={{position: 'absolute', left: X0 + (M[0] / TOTAL) * WD * 0.22 - (h > 100 ? 7 : 4), top: y - (h > 100 ? 0 : 14), width: h > 100 ? 14 : 8, height: h + 14, background: GRN, borderRadius: 4, opacity: me}} />
        <div style={{...T, left: X0 + (M[0] / TOTAL) * WD * 0.22 - 100, width: 200, textAlign: 'center', top: h > 100 ? y + h + 40 : y - 54, fontSize: h > 100 ? 72 : 32, color: GRN, opacity: me}}>{meText}</div>
      </>
    ) : null}
  </div>
);
const RY = 938, RH = 46; // where the road rests

// --------------------------------------------------------------------------------------------------- 1. the answer
const C1 = 0, C2 = 24.4, C3 = 86.6, C4 = 133.5, C5 = 184.4, C6 = 234.3, C7 = 316.4, C8 = 347.8, C9 = 386.8, C10 = 441.1, CARD = 494.1;

const Opening: React.FC<{t: number}> = ({t}) => {
  const a = cl((t - 0.05) / 3.9), last = at('your last one'), sev = at('seventeen months') - 0.1, b = up(t, sev, 0.8), same = at('same five hundred pounds'), game = 14.7;
  const L = 1560, out = 1 - up(t, game - 0.5, 0.25), gw = (L * 17) / 133, mo = up(t, game - 0.5, 0.5), stamp = at('eleven years for the first');
  const w1 = (M[0] / TOTAL) * WD - 5, x10 = X0 + (CUM[9] / TOTAL) * WD, w10 = (M[9] / TOTAL) * WD - 5;
  return (
    <>
      <div style={{opacity: out}}>
        <div style={{...T, left: X0, top: 64, fontSize: 112}}>Your first £100,000: 11 years</div>
        <div style={{...S, left: X0 + Math.max(14, L * ease(a)) + 20, top: 256, fontSize: 44}}>{a < 1 ? `year ${Math.max(1, Math.round(11 * ease(a)))}` : ''}</div>
        <div style={{...T, left: X0, top: 410, fontSize: 112, color: t >= last ? INK : '#c9cdd6'}}>Your last £100,000: <span style={{color: t >= sev ? GRN : '#c9cdd6'}}>{t >= sev ? '17 months' : '?'}</span></div>
        <Pop t={t} at={at('the one that gets you')} style={{left: X0 + gw + 30, top: 566, fontSize: 40, color: DIM, fontWeight: 600}}>the one that gets you to £1,000,000</Pop>
        <Pop t={t} at={same} style={{left: X0, top: 770, fontSize: 72}}>Same £500 a month.</Pop>
        <Pop t={t} at={at('same account')} style={{left: X0 + 790, top: 770, fontSize: 72}}>Same account.</Pop>
        <div style={{...S, left: X0, top: 890, fontSize: 30, opacity: up(t, 1.0)}}>invested at about 7% a year, a long-run average and not a promise</div>
      </div>
      {/* the two bars of the answer slide straight to the two ends of the road, and the eight between them fill in */}
      {t >= game ? <Road y={430} h={170} labels={false} shown={1 + (t - game) / 0.05} /> : null}
      {t < game + 0.6 ? (
        <>
          <Rect x={X0} y={lerp(204, 430, mo)} w={lerp(Math.max(14, L * ease(a)), w1, mo)} h={lerp(150, 170, mo)} c={INK} r={lerp(18, 10, mo)} />
          {t >= sev ? <Rect x={lerp(X0, x10, mo)} y={lerp(550, 430, mo)} w={lerp(Math.max(14, gw * b), w10, mo)} h={lerp(150, 170, mo)} c={GRN} r={lerp(18, 10, mo)} /> : null}
        </>
      ) : null}
      {/* seventeen months, stamped along the eleven years: each one stays where it lands */}
      {t >= stamp && t < game ? Array.from({length: 7}, (_, k) => (t < stamp + k * 0.3 ? null : <div key={k} style={{position: 'absolute', left: X0 + 8 + k * (gw + 8), top: 214, width: gw, height: 130, borderRadius: 12, background: GRN, opacity: 1 - up(t, game - 0.85, 0.3), transform: `scale(${1 + 0.2 * (1 - up(t, stamp + k * 0.3, 0.18))})`}} />)) : null}
      {t >= game - 0.35 ? (
        <>
          <div style={{...T, left: X0, top: 64, fontSize: 104, opacity: up(t, game - 0.35, 0.3)}}>The whole game is the first one</div>
          <div style={{...T, left: X0, top: 352, fontSize: 60, opacity: up(t, game + 2.0)}}>11 years</div>
          <div style={{...T, left: X0 + WD - 500, width: 500, textAlign: 'right', top: 352, fontSize: 60, color: GRN, opacity: up(t, game + 2.0)}}>17 months</div>
          <Road y={430} h={170} labels={false} shown={0} quit={up(t, at('quit in the middle'))} me={up(t, at('where i am'))} meText="me?" />
          <Pop t={t} at={at("it's not pretty") - 0.1} style={{left: X0, top: 752, fontSize: 56}}>my spot on this line: at the end of the video</Pop>
        </>
      ) : null}
    </>
  );
};

// ----------------------------------------------------------------------------------------- 2. the ten hundred-thousands
const POT_Y = 860, POT_H = 560; // the pot chart stands on the road's own time axis
const potX = (months: number) => X0 + (months / TOTAL) * WD, potY = (v: number) => POT_Y - (v / 1000000) * POT_H;
const Curve: React.FC<{upTo: number; from?: number; c?: string; w?: number; fill?: string}> = ({upTo, from = 0, c = INK, w = 8, fill}) => {
  const pts: string[] = [];
  for (let n = from; n <= Math.max(from, Math.round(upTo)); n += 2) pts.push(`${potX(n)},${potY(bal(500, 0.07, n))}`);
  if (pts.length < 2) return null;
  const last = Math.max(from, Math.round(upTo));
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      {fill ? <polygon points={`${potX(from)},${POT_Y} ${pts.join(' ')} ${potX(last)},${POT_Y}`} fill={fill} /> : null}
      <polyline points={pts.join(' ')} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Ten: React.FC<{t: number}> = ({t}) => {
  const lands = [at('the first hundred thousand eleven'), at('the second one'), at('the third just'), at('the fourth just'), at('the fifth under'), at('just over two years'), at('then under two'), 45.4, 46.0, 46.6];
  const shown = lands.reduce((n, a, i) => (t >= a ? i + up(t, a, 0.3) : n), 0);
  // the moment each time is said, and the words said (blocks eight and nine go by unsaid)
  const said = [29.6, 31.7, 35.4, 37.3, 39.5, 42.5, 43.9, 0, 0, 46.9], BIG = ['11 years', '6 years', 'just over 4', 'just over 3', 'under 3', 'just over 2 years', 'under 2', '', '', 'a year and a half'];
  const listEnd = 47.5, push = up(t, 40.6, 0.9) * (1 - up(t, listEnd - 0.2, 0.7)), cur = Math.ceil(shown) - 1;
  const pot = at('as a pot'), mv = up(t, pot, 0.6), sum = at('add it all up'), third = at('nearly a third');
  const marks: [number, number, string, string][] = [[at('ten years in'), 120, '£86,000', '10 years'], [at('twenty years in'), 240, '£260,000', '20 years'], [at('thirty years in'), 360, '£610,000', '30 years']];
  const drawn = t < marks[0][0] ? 0 : t < marks[1][0] ? lerp(0, 120, up(t, marks[0][0], 1.6)) : t < marks[2][0] ? lerp(120, 240, up(t, marks[1][0], 1.6)) : t < at('and then in the last') ? lerp(240, 360, up(t, marks[2][0], 1.6)) : lerp(360, TOTAL, up(t, at('and then in the last'), 2.2));
  const wrong = at("this isn't working"), look = at("so if you've ever looked"), couple = at('a couple of years') - 0.1, wend = at('wrong end of the line') - 0.3;
  // the camera goes down to the flat first three years while he talks about them, and back out to the far end
  const z = up(t, look, 1.0) * (1 - up(t, wend, 0.8)), zs = 1 + 2 * z;
  return (
    <>
      <Head t={t} at={C2} kicker="£500 a month, one hundred thousand at a time" big={t < pot ? 'The road to £1,000,000' : 'The same road, as a pot'} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '1810px 430px', transform: `scale(${1 + 1.2 * push})`}}>
        <Road y={lerp(430, RY, mv)} h={lerp(170, RH, mv)} dim={1} lit={t >= pot ? 10 : shown} times={t < listEnd ? 1 : 0} timeIdx={[0, 1, 2, 3, 9]} timeO={M.map((_, i) => (i < 5 ? 1 - up(t, 40.4, 0.3) : 1))} labels={mv > 0.9} inside={t < 28.3 ? (t - 26.5) / 0.09 : 12 * (1 - up(t, 28.3, 0.3))} dy={M.map((_, i) => (t >= pot ? 0 : (i === cur ? -14 * (1 - up(t, said[i] + 0.9, 0.5)) : 0) - (i >= 5 ? 46 * Math.sin(Math.PI * cl((t - 41.0 - (i - 5) * 0.17) / 0.34)) : 0)))} />
        {t >= 45.2 && t < listEnd + 0.4 ? <div style={{position: 'absolute', left: X0 + (CUM[9] / TOTAL) * WD - 7, top: 423, width: (M[9] / TOTAL) * WD + 9, height: 184, borderRadius: 12, border: `5px solid ${GRN}`, boxSizing: 'border-box', opacity: 1 - up(t, listEnd, 0.4), transform: `scale(${1 + 0.25 * (1 - up(t, 45.2, 0.25))})`}} /> : null}
      </div>
      {said.map((a, i) => (BIG[i] && t >= a && t < (i === 9 ? listEnd : said.slice(i + 1).find((x) => x > 0) ?? listEnd) ? (
        <div key={i} style={{...T, left: i >= 5 ? 0 : Math.min(X0 + (CUM[i] / TOTAL) * WD, 900), width: i >= 5 ? 1810 : undefined, textAlign: i >= 5 ? 'right' : 'left', top: lerp(668, 836, push), fontSize: [150, 150, 130, 130, 130, 120, 120, 0, 0, 130][i], color: i === 0 ? INK : i === 9 ? GRN : '#5d6470', transformOrigin: i >= 5 ? 'right center' : 'left center', transform: `scale(${1 + 0.14 * (1 - up(t, a, 0.2))})`}}>{BIG[i]}</div>
      ) : null))}
      {t >= listEnd && t < pot ? (
        <>
          <div style={{...T, left: X0, top: 352, fontSize: 60, opacity: up(t, listEnd, 0.3) * (1 - mv)}}>11 years</div>
          <div style={{...T, left: X0 + WD - 500, width: 500, textAlign: 'right', top: 352, fontSize: 60, color: GRN, opacity: up(t, listEnd, 0.3) * (1 - mv)}}>17 months</div>
        </>
      ) : null}
      {t >= 47.7 && t < pot ? <div style={{position: 'absolute', left: X0, top: 640, width: WD * up(t, 47.7, 2.2), height: 6, background: INK, opacity: (1 - mv) * (1 - up(t, sum - 0.15, 0.2))}} /> : null}
      <Pop t={t} at={47.9} until={sum - 0.15} style={{left: X0, top: 664, fontSize: 60}}>£500 a month</Pop>
      <Pop t={t} at={49.7} until={sum - 0.15} style={{left: X0 + WD - 800, width: 800, textAlign: 'right', top: 664, fontSize: 60, color: GRN}}>still £500 a month</Pop>
      {t >= sum && t < pot ? (
        <>
          <Pop t={t} at={sum + 0.4} style={{left: X0, width: WD, textAlign: 'center', top: 668, fontSize: 72}}>{up(t, sum + 0.4, 1.0) < 1 ? `${Math.round(lerp(1, 36, up(t, sum + 0.4, 1.0)))} years` : 'about 36 years'}</Pop>
          {t >= third ? <div style={{position: 'absolute', left: X0, top: 610, width: ((M[0] / TOTAL) * WD - 5) * up(t, third, 0.4), height: 18, borderLeft: `6px solid ${INK}`, borderRight: `6px solid ${INK}`, borderBottom: `6px solid ${INK}`, borderRadius: '0 0 8px 8px', boxSizing: 'border-box'}} /> : null}
          <Pop t={t} at={third} style={{left: X0, top: 764, fontSize: 80}}>nearly a third of the time</Pop>
          <Pop t={t} at={at('first tenth of the money') - 0.2} style={{left: X0, top: 856, fontSize: 80, color: DIM}}>for the first tenth of the money</Pop>
        </>
      ) : null}
      {t >= pot ? (
        <>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${X0}px ${POT_Y}px`, transform: `scale(${zs})`}}>
            <div style={{position: 'absolute', left: X0, top: POT_Y, width: WD, height: 4 / zs, background: '#c9cdd6', opacity: mv}} />
            {t >= at('and then in the last') ? <Curve from={360} upTo={drawn} c={GRN} fill="#1f9d5522" w={8 / zs} /> : null}
            <Curve upTo={Math.min(drawn, 360)} w={8 / zs} />
            {t >= at('and then in the last') ? <Curve from={360} upTo={drawn} c={GRN} w={8 / zs} /> : null}
            {t >= at('nearly as much') ? <div style={{opacity: up(t, at('nearly as much'), 0.4)}}><Curve upTo={300} c="transparent" w={0} fill="#0f172a16" /></div> : null}
            {t >= couple ? <div style={{position: 'absolute', left: potX(0), top: POT_Y - 80, width: potX(36) - potX(0), height: 80, border: `${6 / zs}px solid ${INK}`, borderRadius: 12 / zs, boxSizing: 'border-box', opacity: up(t, couple, 0.2)}} /> : null}
          </div>
          <div style={{opacity: 1 - up(t, look - 0.25, 0.2) * (1 - up(t, wend + 0.75, 0.3))}}>
            {marks.map(([a, n, v, yr]) => (
              <React.Fragment key={n}>
                {t >= a + 1.2 ? <div style={{position: 'absolute', left: potX(n) - 9, top: potY(bal(500, 0.07, n)) - 9, width: 18, height: 18, borderRadius: 9, background: INK}} /> : null}
                <Pop t={t} at={a + 1.2} style={{left: potX(n) - 330, width: 310, textAlign: 'right', top: potY(bal(500, 0.07, n)) - 64, fontSize: 50}}>{v}</Pop>
                <Pop t={t} at={a} style={{left: potX(n) - 100, width: 200, textAlign: 'center', top: POT_Y + 12, fontSize: 28, color: DIM, fontWeight: 600}}>{yr}</Pop>
              </React.Fragment>
            ))}
            <Pop t={t} at={at('nearly four hundred thousand')} style={{left: potX(360) - 760, width: 720, textAlign: 'right', top: 300, fontSize: 76, color: GRN}}>nearly +£400,000</Pop>
            <Pop t={t} at={at('nearly four hundred thousand') + 0.5} style={{left: potX(360) - 560, width: 520, textAlign: 'right', top: 384, fontSize: 36, color: GRN}}>in the last 6½ years</Pop>
            <Pop t={t} at={at('nearly as much')} style={{left: X0, top: 236, fontSize: 40, color: DIM}}>nearly as much as the first 25 years put together</Pop>
          </div>
          <Pop t={t} at={wrong} style={{left: X0, top: 452, fontSize: 64, color: '#5d6470'}}>"this isn't working"</Pop>
          <Pop t={t} at={wend} style={{left: X0, top: 536, fontSize: 44}}>right numbers, wrong end of the line</Pop>
          {t >= wend + 0.4 ? [0, 0.6].map((d) => {
            const q = (t - wend - 0.4 - d) / 0.8;
            return q <= 0 || q >= 1 ? null : <div key={d} style={{position: 'absolute', left: potX(TOTAL) - 44, top: potY(bal(500, 0.07, TOTAL)) - 44, width: 88, height: 88, borderRadius: 44, border: `8px solid ${GRN}`, boxSizing: 'border-box', opacity: 1 - q, transform: `scale(${0.3 + q})`}} />;
          }) : null}
        </>
      ) : null}
    </>
  );
};

// ------------------------------------------------------------------------------------------------- 3. why it is slow
const Slow: React.FC<{t: number}> = ({t}) => {
  const flip = at('exact point where it flips') - 0.3, B = 830, Hc = 500;
  const col = (x: number, title: string, you: number, a1: number, a2: number, lab1: string, lab2: string, pa: number) => {
    const early = at('nearly all you'), py = Hc * you * (you > 0.5 ? 0.8 * cl((t - early) / (a1 - early)) + 0.2 * up(t, a1, 0.6) : up(t, a1, 0.6)), pg = Hc * (1 - you) * up(t, a2, 0.6);
    return (
      <>
        <div style={{...T, left: x - 60, width: 420, textAlign: 'center', top: B + 18, fontSize: 40}}>{title}</div>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${x + 150}px ${B}px`, transform: `scale(${1 + 0.02 * Math.sin(Math.PI * cl((t - pa) / 0.5))})`}}>
          <Jar id={`jar${x}`} x={x} y={B - Hc} w={300} h={Hc} t={t} layers={[{f: py / Hc, c: INK}, {f: pg / Hc, c: GRN}]} />
        </div>
        <Pop t={t} at={a1} style={{left: x + 324, top: B - Math.max(120, (Hc * you) / 2 + 40), fontSize: 56}}>{lab1}</Pop>
        <Pop t={t} at={a1 + 0.3} style={{left: x + 324, top: B - Math.max(120, (Hc * you) / 2 + 40) + 62, fontSize: 30, color: DIM, fontWeight: 600}}>you paid in</Pop>
        <Pop t={t} at={a2} style={{left: x + 324, top: B - Hc * you - (Hc * (1 - you)) / 2 - 40, fontSize: 56, color: GRN}}>{lab2}</Pop>
        <Pop t={t} at={a2 + 0.3} style={{left: x + 324, top: B - Hc * you - (Hc * (1 - you)) / 2 + 22, fontSize: 30, color: GRN, fontWeight: 600}}>growth</Pop>
      </>
    );
  };
  // the crossover chart: what you pay in a month against what the pot earns in a month
  const CX = X0 + 60, CW = 1500, CB = 800, CH = 440, yrs = 15, vx = (n: number) => CX + (n / (yrs * 12)) * CW, vy = (v: number) => CB - (v / 1300) * CH;
  const drawn = lerp(0, yrs * 12, up(t, flip + 0.4, 3.0));
  const pts: string[] = [];
  for (let n = 0; n <= drawn; n += 2) pts.push(`${vx(n)},${vy((bal(500, 0.07, n) * 0.07) / 12)}`);
  const ring = at('the pot earns five hundred') - 0.2, big = at('biggest contributor') - 0.4, there = at('from there on'), point = at("it's the point");
  return (
    <>
      <Head t={t} at={C3} kicker="Why the first one is so slow" big={t < flip ? "In the first one, it's nearly all you" : 'The point where it flips'} />
      {t < flip ? (
        <>
          {col(X0 + 60, 'The first £100,000', 0.665, at('about sixty-six grand') - 0.2, at('only a third'), '£66,500', '£33,500', at('at the start') - 0.1)}
          {t >= at('now look at the last') ? col(X0 + 900, 'The last £100,000', 0.085, at('eight and a half grand') - 0.3, at('the other ninety-one') - 0.1, '£8,500', '£91,500', at('the money is') - 0.1) : null}
          <Pop t={t} at={at('at the start') - 0.1} style={{left: X0 + 60, top: 222, fontSize: 60}}>you do the work</Pop>
          <Pop t={t} at={at('the money is') - 0.1} style={{left: X0 + 900, top: 222, fontSize: 60, color: GRN}}>the money does</Pop>
        </>
      ) : (
        <>
          <div style={{position: 'absolute', left: CX, top: CB, width: CW, height: 4, background: '#c9cdd6'}} />
          {t >= there ? <Rect x={vx(120)} y={CB - CH} w={(vx(180) - vx(120)) * up(t, there, 1.2)} h={CH} c="#1f9d5518" r={0} /> : null}
          <div style={{position: 'absolute', left: CX, top: vy(500) - 3, width: CW * up(t, flip, 0.5), height: 6, background: INK}} />
          <div style={{...T, left: CX, top: vy(500) - 50, fontSize: 34, opacity: up(t, flip + 0.2)}}>you pay in £500 a month</div>
          <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>{pts.length > 1 ? <polyline points={pts.join(' ')} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}</svg>
          <Pop t={t} at={flip + 2.0} style={{left: vx(176) - 480, width: 470, textAlign: 'right', top: vy(1260), fontSize: 34, color: GRN}}>what the pot earns a month</Pop>
          {t >= ring ? <div style={{position: 'absolute', left: vx(120) - 26, top: vy(500) - 26, width: 52, height: 52, borderRadius: 26, border: `7px solid ${GRN}`, background: '#fff', boxSizing: 'border-box', transform: `scale(${1 + 0.5 * (1 - up(t, ring, 0.3))})`}} /> : null}
          <Pop t={t} at={at('with about eighty-six thousand') + 0.2} style={{left: X0 + 60, top: 250, fontSize: 52}}>£86,000 in the pot</Pop>
          <Pop t={t} at={ring} style={{left: X0 + 60, top: 312, fontSize: 52, color: GRN}}>earns £500 a month</Pop>
          <Pop t={t} at={at('happens in year ten') - 0.1} style={{left: vx(120) - 150, width: 300, textAlign: 'center', top: CB + 14, fontSize: 60}}>Year 10</Pop>
          <Pop t={t} at={at('putting in more than you')} style={{left: vx(120) - 36, top: CB - 70, fontSize: 36, color: GRN}}>your money puts in more than you do</Pop>
          <Pop t={t} at={at('a savings target') - 0.1} style={{left: X0 + 660, top: 250, fontSize: 40, color: DIM, textDecoration: t >= point ? 'line-through' : 'none'}}>a savings target</Pop>
          <Pop t={t} at={point} style={{left: X0 + 660, top: 300, fontSize: 38}}>the point you stop being <span style={{opacity: up(t, big, 0.2)}}>the biggest contributor</span></Pop>
        </>
      )}
    </>
  );
};

// -------------------------------------------------------------------------------------- the 133 months of block one
const TC = 19, TS = 50, TG = 8;
const Tiles: React.FC<{x: number; y: number; filled: number; c?: string; mark?: number; markO?: number; wave?: number}> = ({x, y, filled, c = INK, mark, markO = 1, wave = -1}) => (
  <>
    {Array.from({length: M[0]}, (_, i) => {
      const cx = x + (i % TC) * (TS + TG), cy = y + Math.floor(i / TC) * (TS + TG), p = cl(filled - i);
      return (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: cx, top: cy, width: TS, height: TS, borderRadius: 8, background: PALE}} />
          {p > 0 ? <div style={{position: 'absolute', left: cx, top: cy, width: TS, height: TS, borderRadius: 8, background: c, opacity: p, transform: `scale(${1 + 0.45 * (1 - ease(p)) + 0.28 * Math.sin(Math.PI * cl((wave - i * 0.05) / 0.3))})`}} /> : null}
          {mark === i ? <div style={{position: 'absolute', left: cx - 6, top: cy - 6, width: TS + 12, height: TS + 12, borderRadius: 12, border: `6px solid ${GRN}`, boxSizing: 'border-box', opacity: markO}} /> : null}
        </React.Fragment>
      );
    })}
  </>
);

// --------------------------------------------------------------------------------------------- 4. where people quit
// the top of the rollercoaster's rail in the drawing, as a fraction of its height, every 2.5% of its width from 2.5%
const TRK = [0.814, 0.811, 0.806, 0.795, 0.781, 0.759, 0.73, 0.69, 0.635, 0.565, 0.483, 0.394, 0.314, 0.256, 0.211, 0.179, 0.157, 0.143, 0.137, 0.138, 0.147, 0.166, 0.198, 0.248, 0.305, 0.362, 0.434, 0.506, 0.569, 0.623, 0.668, 0.704, 0.732, 0.757, 0.775, 0.792, 0.804, 0.814, 0.821];
const Quit: React.FC<{t: number}> = ({t}) => {
  const y1 = at('after one year'), y3 = at('after three years'), drop = at('the market will drop'), me = at("that's where i quit"), nobody = at('nobody quits');
  const filled = t < y1 ? 0 : t < y3 ? lerp(0, 12, up(t, y1, 1.0)) : lerp(12, 36, up(t, y3, 1.2));
  const RX = 1260, g1 = at('is about two hundred') - 0.1, g3 = at('about two thousand') - 0.1, minus = at('minus two thousand') - 0.1;
  const sold = at('sold at four and a half') - 0.1;
  const IX = X0, IY = 290, IW = 1100, IH = (IW * 9) / 16, climb = at('three grand into eleven'), fall = at('watched it fall');
  const rev = t < climb ? 0 : t < fall ? lerp(0.03, 0.5, up(t, climb, 0.9)) : lerp(0.5, 1, up(t, fall, 1.2));
  const bag = at('what you get back') + 0.3;
  // the cart rides the track: up to the top on "three grand into eleven", down the red side on "watched it fall", and stops where he sold
  const cu = t < fall ? lerp(0.03, 0.47, up(t, climb, 0.9)) : lerp(0.47, 0.725, Math.pow(cl((t - fall) / (sold - fall)), 1.5));
  const ty = (u: number) => {
    const k = Math.max(0, Math.min(TRK.length - 2, (u - 0.025) / 0.025)), i = Math.floor(k);
    return lerp(TRK[i], TRK[i + 1], k - i);
  };
  const cang = (Math.atan2((ty(cu + 0.01) - ty(cu - 0.01)) * IH, 0.02 * IW) * 180) / Math.PI, land = up(t, sold, 0.3);
  return (
    <>
      {t < nobody ? <Head t={t} at={C4} kicker="The first £100,000 is 133 monthly payments" big={t < me ? 'What the first few years feel like' : "That's where I quit"} /> : null}
      {t < me ? (
        <>
          <Tiles x={X0} y={270} filled={filled} wave={t - at('giving up five hundred')} />
          <div style={{...S, left: X0, top: 270 + 7 * (TS + TG) + 8, fontSize: 28, opacity: up(t, C4 + 1.4, 0.3)}}>one square = one month of paying in £500</div>
          {t >= bag ? <Img src={staticFile('first100k/bag.png')} style={{position: 'absolute', left: 1270, top: 548, width: 440, height: 316, opacity: 1 - up(t, drop - 0.2, 0.3), transformOrigin: 'center bottom', transform: `scale(${1 + 0.18 * (1 - up(t, bag, 0.22))}) rotate(${-4 * (1 - up(t, bag, 0.4))}deg)`}} /> : null}
          <Pop t={t} at={bag + 0.5} until={drop} style={{left: 1190, width: 600, textAlign: 'center', top: 872, fontSize: 38, color: DIM}}>wouldn't cover a weekend away</Pop>
        </>
      ) : null}
      {t < me ? (
        <>
          <Pop t={t} at={y1} until={y3} style={{left: RX, top: 270, fontSize: 44, color: DIM}}>After 1 year</Pop>
          <Pop t={t} at={at('six thousand pounds') - 0.2} until={y3} style={{left: RX, top: 326, fontSize: 84}}>£6,000 in</Pop>
          <Pop t={t} at={g1} until={y3} style={{left: RX, top: 430, fontSize: 84, color: GRN}}>about +£200</Pop>
          <Pop t={t} at={g1 + 0.3} until={y3} style={{left: RX, top: 524, fontSize: 32, color: GRN, fontWeight: 600}}>growth, for a whole year</Pop>
          <Pop t={t} at={y3} style={{left: RX, top: 270, fontSize: 44, color: DIM}}>After 3 years</Pop>
          <Pop t={t} at={at('eighteen grand') - 0.2} style={{left: RX, top: 326, fontSize: 84}}>£18,000 in</Pop>
          <Pop t={t} at={g3} until={minus} style={{left: RX, top: 430, fontSize: 84, color: GRN}}>+£2,000</Pop>
          <Pop t={t} at={minus} style={{left: RX, top: 430, fontSize: 84, color: RED}}>−£2,000</Pop>
          <Pop t={t} at={drop} until={minus} style={{left: RX, top: 524, fontSize: 32, color: DIM, fontWeight: 600}}>and then the market drops</Pop>
          <Pop t={t} at={minus + 0.3} style={{left: RX, top: 524, fontSize: 32, color: RED, fontWeight: 600}}>in a bad year</Pop>
          <Pop t={t} at={at('feels pointless') - 0.3} until={drop} style={{left: X0, top: 770, fontSize: 52}}>This is where it feels pointless.</Pop>
          <Pop t={t} at={at('better off spending it') - 0.4} style={{left: X0, top: 770, fontSize: 52}}>"I'd have been better off spending it"</Pop>
        </>
      ) : t < nobody ? (
        <>
          {/* the whole ride is there in grey the moment he says he quit; the colour follows the cart */}
          <div style={{position: 'absolute', left: IX, top: IY, width: IW, height: IH, opacity: 0.22, clipPath: `inset(0 ${(1 - up(t, me, 1.0)) * 100}% 0 0)`}}>
            <Img src={staticFile('first100k/coaster-a.png')} style={{width: IW, height: IH}} />
          </div>
          <div style={{position: 'absolute', left: IX, top: IY, width: IW, height: IH, clipPath: `inset(0 ${(1 - rev) * 100}% 0 0)`}}>
            <Img src={staticFile('first100k/coaster-a.png')} style={{width: IW, height: IH}} />
          </div>
          {t >= me + 0.3 ? (
            <div style={{position: 'absolute', left: IX + cu * IW - 30, top: IY + ty(cu) * IH - 34, width: 60, height: 30, opacity: up(t, me + 0.3, 0.25), transformOrigin: '30px 34px', transform: `rotate(${cang}deg) scale(${1 + 0.16 * Math.sin(Math.PI * land)}, ${1 - 0.2 * Math.sin(Math.PI * land)})`}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 60, height: 22, borderRadius: '10px 10px 4px 4px', background: INK}} />
              <div style={{position: 'absolute', left: 8, top: -8, width: 12, height: 12, borderRadius: 3, background: INK}} />
              <div style={{position: 'absolute', left: 38, top: -8, width: 12, height: 12, borderRadius: 3, background: INK}} />
              <div style={{position: 'absolute', left: 6, top: 16, width: 14, height: 14, borderRadius: 7, background: '#fff', border: `4px solid ${INK}`, boxSizing: 'border-box'}} />
              <div style={{position: 'absolute', left: 40, top: 16, width: 14, height: 14, borderRadius: 7, background: '#fff', border: `4px solid ${INK}`, boxSizing: 'border-box'}} />
            </div>
          ) : null}
          <div style={{...S, left: RX, top: 270, fontSize: 40}}>Me, in crypto</div>
          <Pop t={t} at={climb} style={{left: IX + 0.02 * IW, top: IY + 0.52 * IH, fontSize: 64}}>£3k</Pop>
          <Pop t={t} at={climb + 0.9} style={{left: IX + 0.48 * IW - 150, width: 300, textAlign: 'center', top: IY - 55, fontSize: 84, color: GRN}}>£11k</Pop>
          {t >= sold ? <div style={{position: 'absolute', left: IX + 0.725 * IW - 18, top: IY + 0.6 * IH - 18, width: 36, height: 36, borderRadius: 18, background: RED, border: '6px solid #fff', boxSizing: 'border-box'}} /> : null}
          <Pop t={t} at={sold} style={{left: IX + 0.79 * IW, top: IY + 0.52 * IH, fontSize: 64, color: RED}}>sold at £4.5k</Pop>
          <Pop t={t} at={at('out of pure emotion') - 0.1} style={{left: RX, top: 700, fontSize: 48, color: DIM}}>out of pure emotion</Pop>
          <Pop t={t} at={at('i lost it because') - 0.1} style={{left: RX, top: 770, fontSize: 48}}>I was in the slow part.</Pop>
          <Pop t={t} at={at("i couldn't stand it") - 0.1} style={{left: RX, top: 828, fontSize: 48}}>I couldn't stand it.</Pop>
        </>
      ) : (
        <>
          <div style={{...T, left: 0, width: 1920, textAlign: 'center', top: 130, fontSize: 124, transform: `scale(${1 + 0.1 * (1 - up(t, nobody, 0.2))})`}}>Nobody quits in the tenth.</div>
          <Road y={430} h={170} labels={false} quit={up(t, at('everybody who quits'))} />
          <Pop t={t} at={at('everybody who quits')} style={{left: 0, width: 1920, textAlign: 'center', top: 760, fontSize: 92, color: RED}}>Everybody who quits, quits in the first.</Pop>
        </>
      )}
    </>
  );
};

// ------------------------------------------------------------------------------------- 5. a crash early is the cheap one
// a market line for the right half of the page: it climbs, falls by a fifth, and carries on
const MK: [number, number][] = Array.from({length: 60}, (_, i) => {
  const wob = 5 * Math.sin(i * 1.3) + 4 * Math.sin(i * 0.47 + 1), peak = 100 + 36 * 0.9;
  const v = i <= 36 ? 100 + i * 0.9 + wob : i <= 42 ? lerp(peak + 5 * Math.sin(36 * 1.3) + 4 * Math.sin(36 * 0.47 + 1), peak * 0.8, (i - 36) / 6) : peak * 0.8 + (i - 42) * 0.7 + 0.6 * wob;
  return [920 + (i / 59) * 880, 760 - (v - 90) * 9];
});
const Crash: React.FC<{t: number}> = ({t}) => {
  const a = at('say the market falls'), four = at('four thousand pounds gone') - 0.1, eight = at('eight months of paying'), seven = at('about seven months') - 0.3;
  const b = at('now put the same fall'), big = at('a hundred and eighty grand') - 0.2, thirty = at("that's thirty years") + 0.2;
  const fifth = at('falls by a fifth'), ran = at('but i ran it'), fin = at('so the falls that feel'), k = up(t, fin, 0.6);
  // "I ran it": the pot with no crash and the pot with a crash in year three, both to £100,000
  const QX = (n: number) => 920 + (n / 150) * 880, QY = (v: number) => 800 - (v / 110000) * 440, b36 = bal(500, 0.07, 36) * 0.8;
  const crashed = (n: number) => (n <= 36 ? bal(500, 0.07, n) : bal(500, 0.07, n - 36, b36)), qn = lerp(0, 150, cl((t - ran - 0.2) / 3.8));
  const qpts = (f: (n: number) => number, to: number) => {
    const o: string[] = [];
    for (let n = 0; n <= Math.min(to, qn); n += 1) {
      o.push(`${QX(n)},${QY(f(n))}`);
      if (n === 36 && f === crashed && qn > 36) o.push(`${QX(36)},${QY(b36)}`);
    }
    return o.join(' ');
  };
  const p4 = up(t, at('are small') - 0.2, 0.5), p180 = up(t, at('the ones that are actually big') - 0.2, 0.5), x10 = X0 + (CUM[9] / TOTAL) * WD, meAt = at("i'll come back to my own") - 0.05;
  const sq = 22, gp = 5, grid = (x: number, y: number, n: number, cols: number, shown: number) =>
    Array.from({length: n}, (_, i) => (i < shown ? <div key={i} style={{position: 'absolute', left: x + (i % cols) * (sq + gp), top: y + Math.floor(i / cols) * (sq + gp), width: sq, height: sq, borderRadius: 4, background: RED}} /> : null));
  const LX = X0, RX = 900;
  return (
    <>
      {t < b ? (
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - up(t, ran, 0.4)}}>
          <polyline points={MK.slice(0, Math.max(2, Math.round(lerp(2, 37, cl((t - C5 - 0.2) / (fifth - C5 - 0.2)))))).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#9aa1ad" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          {t >= fifth ? <polyline points={MK.slice(36, Math.round(lerp(38, 43, up(t, fifth, 0.7)))).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /> : null}
          {t >= fifth + 0.7 ? <polyline points={MK.slice(42, Math.round(lerp(44, MK.length, up(t, fifth + 0.7, 3.0)))).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#9aa1ad" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
        </svg>
      ) : null}
      <Pop t={t} at={fifth + 0.3} until={ran} style={{left: 1450, top: 300, fontSize: 110, color: RED}}>−20%</Pop>
      {t >= ran && t < b ? (
        <div style={{opacity: up(t, ran, 0.3) * (1 - up(t, b - 0.4, 0.4))}}>
          <div style={{position: 'absolute', left: QX(0), top: QY(100000), width: 880, height: 0, borderTop: `4px dashed ${GREY}`}} />
          <div style={{...S, left: QX(0), top: QY(100000) - 44, fontSize: 30}}>£100,000</div>
          <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
            <polyline points={qpts((n) => bal(500, 0.07, n), 133)} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
            <polyline points={qpts(crashed, 140)} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            {[40, 45, 50, 55, 60, 65].map((n, j) => (t >= at('buying at a discount') - 0.5 + j * 0.1 ? <circle key={n} cx={QX(n)} cy={QY(crashed(n))} r={11 + 6 * (1 - up(t, at('buying at a discount') - 0.5 + j * 0.1, 0.2))} fill={GRN} stroke="#fff" strokeWidth={3} /> : null))}
          </svg>
          <Pop t={t} at={ran + 1.2} style={{left: QX(36) + 16, top: QY(b36) + 2, fontSize: 32, color: INK}}>crash in year 3</Pop>
          <Pop t={t} at={ran + 3.4} style={{left: QX(88) - 320, width: 300, textAlign: 'right', top: QY(bal(500, 0.07, 88)) - 44, fontSize: 34, color: '#5d6470'}}>no crash</Pop>
          {t >= ran + 4.0 ? <div style={{position: 'absolute', left: QX(133), top: QY(100000) - 22, width: (QX(140) - QX(133)) * up(t, ran + 4.0, 0.3), height: 14, borderRadius: 7, background: INK}} /> : null}
          <Pop t={t} at={at('about seven months') + 0.3} style={{left: QX(140) - 400, width: 400, textAlign: 'right', top: QY(100000) - 84, fontSize: 48}}>7 months</Pop>
        </div>
      ) : null}
      <Head t={t} at={C5} mid kicker="The market falls by a fifth" big={t < at('the panic is at') ? 'A crash early is the cheap one' : 'The panic is at the wrong end'} />
      <Pop t={t} at={four} style={{left: LX, top: lerp(316, 424, p4), fontSize: lerp(96, 76, p4), color: RED}}>−£4,000</Pop>
      {t >= b ? <Pop t={t} at={big} style={{left: lerp(RX, 1370, p180), top: lerp(316, 424, p180), fontSize: lerp(96, 76, p180), color: RED}}>−£180,000</Pop> : null}
      {t >= fin ? (
        <>
          <Road y={lerp(RY, 560, k)} h={lerp(RH, 150, k)} me={up(t, meAt, 0.25)} labels={k < 0.4} />
          {p4 > 0.9 ? <div style={{position: 'absolute', left: X0 + (36 / TOTAL) * WD - 4, top: 516, width: 8, height: 44, borderRadius: 4, background: RED}} /> : null}
          {t >= at("you've got decades") ? <div style={{position: 'absolute', left: X0 + (36 / TOTAL) * WD + 10, top: 530, width: (x10 - 20 - X0 - (36 / TOTAL) * WD) * up(t, at("you've got decades"), 1.2), height: 6, borderRadius: 3, background: GREY}} /> : null}
          <Pop t={t} at={at("you've got decades") + 0.4} style={{left: 560, width: 800, textAlign: 'center', top: 462, fontSize: 44, color: DIM}}>decades to get over it</Pop>
          {p180 > 0.9 ? <div style={{position: 'absolute', left: x10 - 4, top: 516, width: 8, height: 44, borderRadius: 4, background: RED}} /> : null}
          <Pop t={t} at={at('people have stopped looking') - 0.3} style={{left: X0 + WD - 700, width: 700, textAlign: 'right', top: 770, fontSize: 48, color: DIM}}>nobody is looking</Pop>
          {t >= at('the panic is at') ? <div style={{...T, left: 360, top: 752, width: 270, height: 78, borderRadius: 39, background: RED, color: '#fff', fontSize: 44, textAlign: 'center', lineHeight: '78px', transformOrigin: 'left center', transform: `scale(${1 + 0.2 * (1 - up(t, at('the panic is at'), 0.2))})`}}>the panic</div> : null}
          {[0, 0.5].map((d) => {
            const q = (t - at('sat right in') - d) / 0.8;
            return q <= 0 || q >= 1 ? null : <div key={d} style={{position: 'absolute', left: X0 + (M[0] / TOTAL) * WD * 0.22 - 70, top: 565, width: 140, height: 140, borderRadius: 70, border: `8px solid ${GRN}`, boxSizing: 'border-box', opacity: 1 - q, transform: `scale(${0.4 + 1.2 * q})`}} />;
          })}
        </>
      ) : null}
      <div style={{opacity: 1 - k}}>
      <Pop t={t} at={a} style={{left: LX, top: 262, fontSize: 40, color: DIM}}>with £20,000 in (year 3)</Pop>
      {grid(LX, 440, 8, 8, lerp(0, 8, up(t, eight, 0.5)))}
      <Pop t={t} at={eight} style={{left: LX, top: 480, fontSize: 40}}>= 8 months of paying in</Pop>
      <Pop t={t} at={seven} style={{left: LX, top: 570, fontSize: 40, color: DIM}}>your first £100,000 arrives</Pop>
      <Pop t={t} at={seven + 0.3} style={{left: LX, top: 620, fontSize: 72}}>7 months later</Pop>
      <Pop t={t} at={at('not years')} style={{left: LX, top: 706, fontSize: 40, color: DIM}}>Not years. Months.</Pop>
      <Pop t={t} at={at('buying at a discount') - 0.3} style={{left: LX, top: 772, fontSize: 36, color: GRN}}>and every payment buys at a discount</Pop>
      {t >= b ? (
        <>
          <div style={{position: 'absolute', left: RX - 50, top: 262, width: 4, height: 600, background: PALE}} />
          <Pop t={t} at={b} style={{left: RX, top: 262, fontSize: 40, color: DIM}}>the same fall, with £900,000 in</Pop>
          {grid(RX, 440, 360, 30, lerp(0, 360, up(t, thirty, 1.6)))}
          <Pop t={t} at={thirty} style={{left: RX, top: 440 + 12 * (sq + gp) + 14, fontSize: 40}}>= 30 years of paying in</Pop>
        </>
      ) : null}
      </div>
    </>
  );
};

// ------------------------------------------------------------------------------------- 6. what makes the first one shorter
// a jagged yearly line around a straight 7%: it climbs, has one horrible year, and carries on
const JAG: [number, number][] = Array.from({length: 81}, (_, i) => {
  const wob = 30 * Math.sin(i * 1.1) + 20 * Math.sin(i * 0.37 + 1), dip = i < 45 ? 0 : i <= 51 ? ((i - 45) / 6) * 150 : 150 * Math.max(0, 1 - (i - 51) / 26);
  return [170 + (i / 80) * 1580, 780 - (i / 80) * 380 + wob + dip];
});
const Shorter: React.FC<{t: number}> = ({t}) => {
  const one = at('one how much goes in'), two = at('two where it sits'), three = at('three the fee'), four = at('four a head start'), fast = at('and if you want it faster'), disc = at('seven percent is a long-run');
  const PXY = 1040 / 240; // px per month: 20 years = 1280
  const BX = X0 + 380, row = (y: number, label: string, months: number, a: number, c: string, o = 1, base?: number, note?: string, noteC?: string, noteAt?: number, grow?: number) => {
    // the bar reaches its length, and the note lands, as he says each one
    const g1 = up(t, a, 0.7), g2 = up(t, grow ?? a, 0.7), mN = base ? Math.min(months, base) * g1 + Math.max(0, months - base) * g2 : months * g2, w = mN * PXY;
    return t < a ? null : (
      <div style={{opacity: o}}>
        <div style={{...T, left: X0, width: 350, textAlign: 'right', top: y + 16, fontSize: 38}}>{label}</div>
        {base ? (
          <>
            <Rect x={BX} y={y} w={Math.min(w, base * PXY)} h={72} c={INK} r={10} />
            {months > base ? <Rect x={BX + base * PXY} y={y} w={Math.max(0, w - base * PXY)} h={72} c={RED} bg={hatch(RED)} r={6} /> : null}
          </>
        ) : (
          <Rect x={BX} y={y} w={w} h={72} c={c} r={10} />
        )}
        <div style={{...T, left: BX + w + 20, top: y + 10, fontSize: 52, color: c === GRN ? GRN : INK, opacity: g2 > 0.995 ? 1 : 0}}>{ym(months)}</div>
        {note ? <Pop t={t} at={noteAt ?? a + 0.9} style={{left: BX + w + 20 + 300, top: y + 12, fontSize: 46, color: noteC ?? RED}}>{note}</Pop> : null}
      </div>
    );
  };
  const chair = at('the comfortable option') - 0.5, so = at('so the shortcuts exist');
  const jag = at('for a global tracker') - 0.3, hor = at('some years are horrible');
  const feeA = at('same one percent every year') - 0.4, feeB = at('by the end it has cost') - 0.1;
  const m200 = monthsTo(200, 0.07, 100000), m300 = monthsTo(300, 0.07, 100000), m1000 = monthsTo(1000, 0.07, 100000), cash = monthsTo(500, 0.03, 100000), fee = monthsTo(500, 0.06, 100000), head = monthsTo(500, 0.07, 100000, 10000);
  const stops: [number, number, number][] = [[at('at two hundred a month'), 200, m200], [at('at three hundred fifteen'), 300, m300], [at('at five hundred eleven'), 500, M[0]], [at('at a thousand under seven'), 1000, m1000]];
  const amt = stops.reduce((v, [a, x], i) => (i > 0 && t >= a ? lerp(stops[i - 1][1], x, up(t, a, 0.8)) : v), 200), mo = monthsTo(Math.round(amt), 0.07, 100000);
  const SX = X0, SW = 1500, SPX = 1150 / 240;
  return (
    <>
      {t < one ? (
        <>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '70% 52%', transform: `scale(${1 + 0.09 * cl((t - C6) / (one - C6))})`}}>
            <Img src={staticFile('first100k/road-s.png')} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}} />
            <Pop t={t} at={at('if the first one is') + 0.3} style={{left: 150, top: 590, fontSize: 52}}>£100k</Pop>
            {t >= at('how do you make it shorter') ? (
              <>
                <div style={{position: 'absolute', left: 1374, top: 470, width: 6, height: 100, background: INK, transformOrigin: 'center bottom', transform: `scaleY(${up(t, at('how do you make it shorter'), 0.25)})`}} />
                <div style={{position: 'absolute', left: 1380, top: 470, width: 84 * up(t, at('how do you make it shorter') + 0.15, 0.25), height: 50, background: GRN, borderRadius: '0 8px 8px 0'}} />
              </>
            ) : null}
            <Pop t={t} at={at('how do you make it shorter') + 0.3} style={{left: 1480, top: 468, fontSize: 52, color: GRN}}>£1m</Pop>
          </div>
          <div style={{...T, left: 0, width: 1920, textAlign: 'center', top: 76, fontSize: 88}}>How do you make the first one shorter?</div>
          {['How much goes in', 'Where it sits', 'The fee', 'A head start'].map((n, i) => {
            const a = at('four things') + i * 0.14, ne = up(t, at('not equal'), 0.3), big = i === 0 ? ne : 0;
            return t < a ? null : (
              <div key={n} style={{position: 'absolute', left: X0 + i * 430 + (i > 0 ? 80 * ne : 0), top: 250, width: 400, height: 150, borderRadius: 20, background: big > 0.5 ? INK : '#fff', boxShadow: '0 12px 34px #0f172a2e', transformOrigin: 'left top', transform: `scale(${(1 + 0.12 * (1 - up(t, a, 0.18))) * (1 + 0.18 * big)})`, zIndex: i === 0 ? 2 : 1}}>
                <div style={{...T, left: 26, top: 20, fontSize: 56, color: big > 0.5 ? '#fff' : GREY}}>{i + 1}</div>
                <div style={{...T, left: 26, top: 86, fontSize: 40, color: big > 0.5 ? '#fff' : INK}}>{n}</div>
              </div>
            );
          })}
        </>
      ) : null}
      {t < one ? null : <Head t={t} at={one} kicker="Time to the first £100,000" big={t < two ? '1. How much goes in' : t < three ? '2. Where it sits' : t < four ? '3. The fee' : t < fast ? '4. A head start' : t < disc ? 'Faster costs more' : '7% is an average, not a promise'} />}
      {t < two ? (
        <div style={{opacity: up(t, one + 0.3, 0.3)}}>
          <div style={{opacity: up(t, stops[0][0], 0.3)}}>
          <div style={{...T, left: SX, top: 248, fontSize: 84, color: amt >= 999 ? GRN : INK}}>{`£${(Math.round(amt / 10) * 10).toLocaleString('en-GB')} a month`}</div>
          <Rect x={SX} y={400} w={mo * SPX} h={150} c={amt >= 999 ? GRN : INK} r={18} />
          <div style={{...T, left: SX + 800, top: 248, fontSize: 84, color: amt >= 999 ? GRN : INK}}>{ym(mo)}</div>
          {stops.map(([a, v, n]) => (t >= a + 0.8 && Math.abs(amt - v) > 5 ? (
            <React.Fragment key={v}>
              <div style={{position: 'absolute', left: SX, top: 400, width: n * SPX, height: 150, borderRadius: 18, border: `4px dashed ${GREY}`, boxSizing: 'border-box'}} />
              <div style={{...S, left: SX + n * SPX - 300, width: 296, textAlign: 'right', top: 560, fontSize: 28}}>{ym(n)}</div>
            </React.Fragment>
          ) : null))}
          </div>
          <div style={{position: 'absolute', left: SX, top: 706, width: SW, height: 14, borderRadius: 7, background: PALE}} />
          <div style={{position: 'absolute', left: SX, top: 706, width: ((amt - 200) / 800) * SW, height: 14, borderRadius: 7, background: amt >= 999 ? GRN : INK}} />
          {stops.map(([, v]) => <div key={v} style={{...S, left: SX + ((v - 200) / 800) * SW - 100, width: 200, textAlign: 'center', top: 744, fontSize: 30}}>{`£${v.toLocaleString('en-GB')}`}</div>)}
          <div style={{position: 'absolute', left: SX + ((amt - 200) / 800) * SW - 32, top: 681, width: 64, height: 64, borderRadius: 32, background: '#fff', border: `8px solid ${amt >= 999 ? GRN : INK}`, boxSizing: 'border-box', boxShadow: '0 6px 18px #0f172a33'}} />
          <Pop t={t} at={at("that's the big one")} style={{left: SX + 1260, top: 264, fontSize: 56, color: GRN}}>the big one</Pop>
        </div>
      ) : null}
      <div style={{opacity: 1 - up(t, disc - 0.3, 0.3)}}>
      <div style={{opacity: lerp(1, 0.25, up(t, fast, 0.4)) * (1 - up(t, so, 0.3))}}>
      {t >= two ? row(280, '£500 a month', M[0], two - 0.7, INK) : null}
      {row(390, 'in cash at 3%', cash, at('in cash at three percent') - 0.2, INK, 1, M[0], '+2½ years', undefined, at('two and a half years added') - 0.1, at('takes thirteen and a half') - 0.4)}
      {t >= chair && t < three ? <Img src={staticFile('first100k/chair.png')} style={{position: 'absolute', left: 1330, top: 560, width: 360, height: 331, opacity: 1 - up(t, three - 0.3, 0.3), transformOrigin: 'center bottom', transform: `scale(${1 + 0.16 * (1 - up(t, chair, 0.22))})`}} /> : null}
      <Pop t={t} at={chair + 0.3} until={three - 0.2} style={{left: 760, width: 540, textAlign: 'right', top: 760, fontSize: 48}}>the comfortable option</Pop>
      {row(500, '1% more in fees', fee, at('take one percent a year'), INK, 1, M[0], undefined, undefined, undefined, at('arrives about six months') - 0.7)}
      {t >= at('same one percent every year') && t < four ? M.map((m, i) => {
        const x = X0 + (CUM[i] / TOTAL) * WD, w = (m / TOTAL) * WD - 5, sw = Math.max(9, w * 0.16);
        return <div key={i} style={{position: 'absolute', left: x + w - sw, top: RY, width: sw * up(t, at('same one percent every year') + i * 0.28, 0.25), height: RH, background: hatch(RED), borderRadius: 6}} />;
      }) : null}
      <Pop t={t} at={at('six months later') - 0.1} until={four - 0.3} style={{left: BX + fee * PXY + 320, top: 512, fontSize: 46, color: RED}}>+6 months</Pop>
      <Pop t={t} at={four - 0.3} style={{left: BX + fee * PXY + 306, top: 500, fontSize: 54, color: RED}}>over £200,000</Pop>
      <Pop t={t} at={four - 0.1} style={{left: BX + fee * PXY + 306, top: 562, fontSize: 28, color: RED}}>gone by the end</Pop>
      {/* the fee, at the end of the road: the same pot with and without it, and the gap */}
      {t >= feeA && t < four ? (
        <div style={{opacity: 1 - up(t, four - 0.35, 0.3)}}>
          <Rect x={X0} y={650} w={1500 * up(t, feeA, 2.2)} h={64} c={INK} r={12} />
          <Rect x={X0} y={730} w={1500 * 0.78 * up(t, feeA + 0.2, 2.2)} h={64} c={INK} r={12} />
          <div style={{...T, left: X0 + 22, top: 666, fontSize: 32, color: '#fff', opacity: up(t, feeA + 0.6)}}>the pot at the end, at 7% a year</div>
          <div style={{...T, left: X0 + 22, top: 746, fontSize: 32, color: '#fff', opacity: up(t, feeA + 0.8)}}>the same pot, after 1% a year in fees</div>
          {t >= feeB ? <Rect x={X0 + 1500 * 0.78 + 4} y={730} w={(1500 * 0.22 - 4) * up(t, feeB, 0.5)} h={64} c={RED} bg={hatch(RED)} r={12} /> : null}
          <Pop t={t} at={at('over two hundred grand') - 0.2} style={{left: X0 + 1500 - 1000, width: 1000, textAlign: 'right', top: 806, fontSize: 110, color: RED}}>over £200,000</Pop>
        </div>
      ) : null}
      {(() => {
        const a = at('if you begin with ten thousand'), g = up(t, at('nine and a half years') - 0.4, 0.7), ne = at('not eleven'), end = BX + M[0] * PXY;
        return t < a ? null : (
          <>
            <div style={{...T, left: X0, width: 350, textAlign: 'right', top: 626, fontSize: 38}}>£10,000 to start</div>
            <Rect x={BX} y={610} w={Math.max(44 * up(t, a, 0.3), head * PXY * g)} h={72} c={GRN} r={10} />
            {t >= ne ? <div style={{position: 'absolute', left: BX + head * PXY + 4, top: 610, width: (M[0] - head) * PXY - 4, height: 72, borderRadius: 10, border: `4px dashed ${GREY}`, boxSizing: 'border-box', opacity: up(t, ne, 0.25)}} /> : null}
            {g > 0.995 ? <div style={{...T, left: end + 20, top: 620, fontSize: 52, color: GRN}}>{ym(head)}</div> : null}
            <Pop t={t} at={at('worth about a year') + 0.2} style={{left: end + 320, top: 622, fontSize: 46, color: GRN}}>1½ years sooner</Pop>
          </>
        );
      })()}
      </div>
      {t >= fast ? (
        <>
          <div style={{...S, left: X0, top: 706, fontSize: 34}}>To get there in</div>
          <Pop t={t} at={so + 0.15} style={{left: X0, top: 400, fontSize: 52, color: DIM}}>The shortcuts exist.</Pop>
          <Pop t={t} at={at("they're just expensive")} style={{left: X0, top: 474, fontSize: 96}}>They're just expensive.</Pop>
          {([[at('in ten years you need'), '10 years', '£580 a month'], [at('in seven years about'), '7 years', '£930 a month'], [at('in five years about'), '5 years', '£1,400 a month']] as [number, string, string][]).map(([a, y, v], i) => (
            <React.Fragment key={y}>
              <Pop t={t} at={a} style={{left: X0 + i * 560, top: 750, fontSize: 44, color: DIM}}>{y}</Pop>
              <Pop t={t} at={a + 0.9} style={{left: X0 + i * 560, top: 802, fontSize: 76}}>{v}</Pop>
            </React.Fragment>
          ))}
        </>
      ) : null}
      </div>
      {/* the one caveat he speaks gets the page: a straight 7% and the jagged line that really happens */}
      {t >= disc - 0.2 ? (
        <>
          <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
            <line x1={170} y1={780} x2={170 + 1580 * up(t, disc, 1.2)} y2={780 - 380 * up(t, disc, 1.2)} stroke={INK} strokeWidth={6} strokeDasharray="18 14" />
            {t >= jag ? <polyline points={JAG.slice(0, Math.max(2, Math.round(lerp(2, 45, cl((t - jag) / (hor - jag)))))).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={GREY} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
            {t >= hor ? <polyline points={JAG.slice(44, Math.round(lerp(46, 52, up(t, hor, 0.6)))).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /> : null}
            {t >= hor + 0.6 ? <polyline points={JAG.slice(51, Math.round(lerp(53, JAG.length, cl((t - hor - 0.6) / 3.2)))).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={GREY} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
          </svg>
          <Pop t={t} at={disc + 0.6} style={{left: 1180, top: 370, fontSize: 44}}>7% a year, on average</Pop>
          <Pop t={t} at={hor} style={{left: 1010, top: 740, fontSize: 44, color: RED}}>some years are horrible</Pop>
          <Pop t={t} at={at("this isn't advice")} style={{left: X0, top: 290, fontSize: 84}}>The maths, not advice.</Pop>
          <Pop t={t} at={at('you need to do your own') - 0.2} style={{left: X0, top: 392, fontSize: 48, color: DIM}}>Do your own.</Pop>
        </>
      ) : null}
    </>
  );
};

// ------------------------------------------------------------------------------------------ 7. if you stop at £100,000
const Stop: React.FC<{t: number}> = ({t}) => {
  const go = at('twenty-five years later'), thirty = at('thirty years later'), CX = X0 + 60, CW = 1400, CB = 840, CH = 480;
  const vx = (y: number) => CX + (y / 30) * CW, vy = (v: number) => CB - (v / 1000000) * CH, grow = (y: number) => 100000 * Math.pow(1 + 0.07 / 12, y * 12);
  const buy = at("you're not saving a hundred"), rest = at('that makes the rest') - 0.2, halt = at('and then you stop') + 0.4;
  const seen = t < halt ? lerp(0.22, 0.47, cl((t - C7 - 0.5) / 1.8)) : lerp(0.47, 1, up(t, halt, 0.5));
  const yr = t < go ? 0 : t < thirty ? lerp(0, 25, up(t, go, 2.6)) : lerp(25, 30, up(t, thirty, 1.2));
  const pts: string[] = [];
  for (let y = 0; y <= yr + 0.001; y += 0.25) pts.push(`${vx(y)},${vy(grow(y))}`);
  return (
    <>
      <Head t={t} at={C7} kicker="You reach £100,000, and then you stop" big={t < at("isn't a tenth of a million") ? 'What the first one is worth' : "It isn't a tenth of a million"} />
      <div style={{position: 'absolute', left: CX, top: CB, width: lerp(560, CW, up(t, go - 0.3, 0.5)), height: 4, background: '#c9cdd6'}} />
      {t < go ? <Img src={staticFile('first100k/tree-a.png')} style={{position: 'absolute', left: 840, top: 262, width: 1000, height: 562.5, opacity: 1 - up(t, go - 0.4, 0.4), clipPath: `inset(0 ${(1 - seen) * 100}% 0 0)`, transformOrigin: '70% 60%', transform: `scale(${1 + 0.05 * cl((t - C7) / (go - C7))})`}} /> : null}
      <div style={{position: 'absolute', left: CX, top: vy(1000000), width: CW, height: 0, borderTop: `4px dashed ${GREY}`, opacity: up(t, go - 0.3, 0.3)}} />
      <div style={{...S, left: CX + CW + 16, top: vy(1000000) - 18, fontSize: 32, opacity: up(t, go - 0.3, 0.3)}}>£1,000,000</div>
      <div style={{position: 'absolute', left: vx(0) - 12, top: vy(100000) - 12, width: 24, height: 24, borderRadius: 12, background: INK}} />
      <div style={{...T, left: CX + 30, top: vy(100000) - 78, fontSize: 52}}>£100,000</div>
      <Pop t={t} at={at('you never pay in') - 0.1} style={{left: CX + 30, top: vy(100000) - 150, fontSize: 52, color: '#5d6470'}}>£0 a month from here</Pop>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        {pts.length > 1 ? <polygon points={`${vx(0)},${CB} ${pts.join(' ')} ${vx(yr)},${CB}`} fill="#1f9d5520" /> : null}
        {pts.length > 1 ? <polyline points={pts.join(' ')} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <Pop t={t} at={at('about five hundred and seventy') + 0.2} style={{left: vx(25) - 400, width: 380, textAlign: 'right', top: vy(572000) - 70, fontSize: 68, color: GRN}}>£570,000</Pop>
      <Pop t={t} at={go + 2.4} style={{left: vx(25) - 100, width: 200, textAlign: 'center', top: CB + 14, fontSize: 30, color: DIM, fontWeight: 600}}>25 years later</Pop>
      <Pop t={t} at={at('over eight hundred') + 0.2} style={{left: vx(30) - 620, width: 600, textAlign: 'right', top: vy(811000) - 84, fontSize: 84, color: GRN}}>over £800,000</Pop>
      <Pop t={t} at={thirty + 1.0} style={{left: vx(30) - 100, width: 200, textAlign: 'center', top: CB + 14, fontSize: 30, color: DIM, fontWeight: 600}}>30 years later</Pop>
      <Pop t={t} at={at('left alone for long enough') + 0.3} style={{left: CX + 30, top: 250, fontSize: 72}}>Left alone, it's most of a million.</Pop>
      <Pop t={t} at={at('is a top-up') - 0.5} until={at("that's why it's worth")} style={{left: CX + 30, top: 472, fontSize: 36, color: DIM}}>Everything you pay in after it is a top-up.</Pop>
      {/* the thesis, drawn: the first £100,000 is the band at the foot, and the green above it is what it makes */}
      {t >= at("that's why it's worth") ? (
        <>
          <div style={{position: 'absolute', left: X0 - 8, top: RY - 8, width: (M[0] / TOTAL) * WD + 11, height: RH + 16, borderRadius: 14, border: `6px solid ${INK}`, boxSizing: 'border-box', transform: `scale(${1 + 0.12 * (1 - up(t, at("that's why it's worth"), 0.25))})`}} />
          <Pop t={t} at={at("that's why it's worth") + 0.6} style={{left: X0 + (M[0] / TOTAL) * WD + 24, top: RY - 70, fontSize: 52}}>worth 11 years</Pop>
        </>
      ) : null}
      {t >= buy ? (
        <>
          <div style={{position: 'absolute', left: vx(0), top: vy(100000), width: (vx(30) - vx(0)) * up(t, buy, 0.7), height: CB - vy(100000), background: INK, borderRadius: 6}} />
          <div style={{...T, left: vx(0) + 20, top: vy(100000) + 6, fontSize: 34, color: '#fff', opacity: up(t, buy + 0.5)}}>£100,000: the thing you bought</div>
          {t >= rest ? <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}><polygon points={`${vx(0)},${vy(100000)} ${pts.join(' ')} ${vx(yr)},${vy(100000)}`} fill={GRN} opacity={0.22 * Math.sin(Math.PI * cl((t - rest) / 0.8))} /></svg> : null}
          <Pop t={t} at={rest + 0.2} style={{left: vx(21), top: vy(330000), fontSize: 64, color: GRN}}>the rest</Pop>
        </>
      ) : null}
    </>
  );
};

// ------------------------------------------------------------------------------------------------- 8. ten years late
const Late: React.FC<{t: number}> = ({t}) => {
  const a = at('start at twenty-five'), b = at('start at thirty-five'), AX = X0 + 60, AW = 1560, ax = (age: number) => AX + ((age - 25) / 36.5) * AW;
  const turns = at('a hundred grand turns up'), notThese = at('off the start') - 0.9;
  const says = at("they'll start properly") - 0.1, off = at('ten years off the end') - 0.4, track = (y: number, startAge: number, upto: number, p: number, lost: boolean) =>
    M.map((m, i) => {
      const s = CUM[i], e = Math.min(CUM[i] + m, upto);
      if (e <= s) return null;
      const x = ax(startAge + s / 12), w = ((e - s) / 12 / 36.5) * AW - 4, vis = cl((p * upto - s) / (e - s));
      // the ten years lost start at month 312, part-way through the fifth block
      const cut = lost ? cl((312 - s) / (e - s)) : 1, a2 = turns + (i - 5) * 0.3, pulse = lost && i >= 5 ? Math.sin(Math.PI * cl((t - a2) / 0.3)) : 0;
      return (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: x, top: y, width: w * vis, height: 110, borderRadius: 10, background: i === 0 ? INK : i === 9 ? GRN : '#c9cdd6'}} />
          {cut < 1 ? <div style={{position: 'absolute', left: x + w * cut, top: y, width: w * (1 - cut), height: 110, borderRadius: 10, background: hatch(RED), transform: `scaleY(${1 + 0.2 * pulse})`}} /> : null}
        </React.Fragment>
      );
    });
  return (
    <>
      <Head t={t} at={C8} mid kicker="The same sum, backwards" big={t < at("it's the last ten") ? 'What ten years late costs' : "It's the last ten you give up"} />
      {[25, 35, 45, 55, 61].map((g) => (
        <React.Fragment key={g}>
          <div style={{position: 'absolute', left: ax(g), top: 268, width: 2, height: 560, background: PALE}} />
          <div style={{...S, left: ax(g) - 60, width: 120, textAlign: 'center', top: 836, fontSize: 30}}>age {g}</div>
        </React.Fragment>
      ))}
      <Pop t={t} at={a} style={{left: AX, top: 286, fontSize: 40}}>Start at 25</Pop>
      {t < a + 0.3 ? <div style={{opacity: 0.2 * up(t, C8 + 0.3, 0.5)}}>{track(344, 25, TOTAL, 1, false)}</div> : null}
      {track(344, 25, TOTAL, up(t, a + 0.3, 3.0), t >= off)}
      {/* the ten years between the two starts: nothing is paid in here on the second line */}
      <div style={{position: 'absolute', left: ax(25), top: 602, width: (ax(35) - ax(25) - 6) * up(t, C8 + 0.9, 0.7), height: 110, borderRadius: 10, border: `4px dashed ${GREY}`, boxSizing: 'border-box'}} />
      <Pop t={t} at={C8 + 1.5} until={says} style={{left: ax(25), width: ax(35) - ax(25) - 6, textAlign: 'center', top: 634, fontSize: 40, color: '#5d6470'}}>ten years late</Pop>
      <Pop t={t} at={says} style={{left: ax(25), width: ax(35) - ax(25) - 6, textAlign: 'center', top: 620, fontSize: 34, color: '#5d6470'}}>"I'll start when</Pop>
      <Pop t={t} at={says} style={{left: ax(25), width: ax(35) - ax(25) - 6, textAlign: 'center', top: 660, fontSize: 34, color: '#5d6470'}}>I'm earning more"</Pop>
      {t >= notThese && t < at("that's the price") ? (
        <div style={{opacity: up(t, notThese, 0.2)}}>
          <div style={{position: 'absolute', left: ax(25), top: 464, width: ax(35) - ax(25) - 6, height: 6, borderRadius: 3, background: GREY}} />
          <div style={{...S, left: ax(25), top: 478, fontSize: 38, textDecoration: t >= notThese + 0.9 ? 'line-through' : 'none'}}>these ten years?</div>
        </div>
      ) : null}
      <Pop t={t} at={at('at thirty-six') - 0.1} style={{left: ax(36.1) + 10, top: 286, fontSize: 36, color: DIM}}>£100k at 36</Pop>
      <Pop t={t} at={at('a million at sixty-one') - 0.1} style={{left: ax(61.4) - 400, width: 400, textAlign: 'right', top: 286, fontSize: 44, color: GRN}}>£1,000,000 at 61</Pop>
      {t >= b ? (
        <>
          <Pop t={t} at={b} style={{left: ax(35), top: 546, fontSize: 40}}>Start at 35, same money</Pop>
          {track(602, 35, 312, up(t, b + 0.3, 2.2), false)}
          <Pop t={t} at={at('about four hundred and forty') - 0.1} style={{left: ax(61.4) - 400, width: 400, textAlign: 'right', top: 546, fontSize: 44, color: RED}}>£440,000 at 61</Pop>
          <Pop t={t} at={at('less than half')} style={{left: ax(35), top: lerp(722, 734, up(t, at('about sixty-two thousand') - 0.4, 0.3)), fontSize: lerp(96, 52, up(t, at('about sixty-two thousand') - 0.4, 0.3)), color: RED}}>Less than half.</Pop>
          <Pop t={t} at={at('about sixty-two thousand') - 0.1} style={{left: ax(35) + 440, top: 740, fontSize: 40, color: DIM}}>But only £62,000 less paid in.</Pop>
        </>
      ) : null}
      <Pop t={t} at={off} until={turns} style={{left: ax(61.4) - 800, width: 800, textAlign: 'right', top: 464, fontSize: 40, color: RED}}>these are the ten years you lose</Pop>
      <Pop t={t} at={turns} until={at("that's the price")} style={{left: ax(61.4) - 800, width: 800, textAlign: 'right', top: 460, fontSize: 44, color: RED}}>£100k every 18 months</Pop>
      <Pop t={t} at={at("that's the price")} style={{left: ax(61.4) - 800, width: 800, textAlign: 'right', top: 460, fontSize: 50, color: RED}}>that's the price</Pop>
    </>
  );
};

// --------------------------------------------------------------------------------------- 9. getting through the first one
const Through: React.FC<{t: number}> = ({t}) => {
  const s1 = at('first take the decision'), s2 = at('second make it boring'), s3 = at('third stop measuring'), raise = at('and when a raise comes');
  const pd = at('the day you get paid'), pk = Math.floor((t - pd) / 0.95), ph = t - pd - pk * 0.95, tink = at('nothing to tinker with');
  // the counter lands on twelve, twenty-four and thirty-six as he says each one
  const m12 = at('twelve twenty-four'), m24 = m12 + 0.8, m36 = m12 + 1.4, three = at('three things'), meas = at('measure it in months'), isa = at('stocks and shares'), tax = at("isn't taxed") - 0.2, e1 = s2 + 1.6, e2 = isa + 0.9, ma = at('on the monthly amount') + 0.3, lever = at("that's the lever") + 0.4;
  const filled = t < pd ? 0 : t < s2 ? Math.min(9, pk + (ph >= 0.45 ? 1 : 0)) : t < m12 ? 9 + (t >= e1 + 0.45 ? 1 : 0) + (t >= e2 + 0.45 ? 1 : 0) : t < m24 ? lerp(11, 12, up(t, m12, 0.2)) : t < m36 ? lerp(12, 24, up(t, m24, 0.22)) : t < ma ? lerp(24, 36, up(t, m36, 0.22)) : lerp(36, 60, cl((t - ma) / 1.2));
  const snap = Math.max(...[m12, m24, m36].map((x) => (t >= x ? 1 - cl((t - x) / 0.25) : 0)));
  const RX = 1260, line = (y: number, a: number, n: string, big: string, small: string, smallAt = a + 1.2) => (
    <>
      {t >= three + Number(n) * 0.15 && t < a ? (
        <>
          <div style={{position: 'absolute', left: RX - 28, top: y - 22, width: 620, height: 138, borderRadius: 18, border: `4px dashed #c9cdd6`, boxSizing: 'border-box', opacity: up(t, three + Number(n) * 0.15, 0.2)}} />
          <Pop t={t} at={three + Number(n) * 0.15} style={{left: RX, top: y + 8, fontSize: 64, color: '#c9cdd6'}}>{n}</Pop>
        </>
      ) : null}
      {t >= a ? <div style={{position: 'absolute', left: RX - 28, top: y - 22, width: 620, height: 138, borderRadius: 18, background: '#fff', borderLeft: `10px solid ${INK}`, boxShadow: '0 10px 30px #0f172a22', opacity: up(t, a, 0.2), transform: `translateX(${40 * (1 - up(t, a, 0.3))}px)`}} /> : null}
      <Pop t={t} at={a} style={{left: RX, top: y, fontSize: 40}}>{`${n}. ${big}`}</Pop>
      <Pop t={t} at={smallAt} style={{left: RX, top: y + 54, fontSize: 28, color: DIM, fontWeight: 600}}>{small}</Pop>
    </>
  );
  return (
    <>
      <Head t={t} at={C9} kicker="None of it is clever" big="Getting through the first one" />
      <Tiles x={X0} y={270} filled={Math.round(filled)} mark={t < lever ? 119 : 116} markO={up(t, at('the pot out-earns you') - 0.6)} />
      <Pop t={t} at={at('the pot out-earns you') - 0.6} style={{left: X0, top: 270 + 7 * (TS + TG) + 10, fontSize: 32, color: GRN}}>year 10: the pot out-earns you</Pop>
      {t >= meas && t < raise ? <div style={{...T, left: X0 + 640, top: 270 + 7 * (TS + TG) + 2, fontSize: 52, transformOrigin: 'left center', transform: `scale(${1 + 0.18 * Math.max(snap, 1 - cl((t - meas) / 0.2))})`}}>{t < m12 ? 'months paid' : `${Math.round(filled)} payments in`}</div> : null}
      {line(270, s1, '1', 'Pay in on payday', 'automatic, gone before you see it')}
      {line(430, s2, '2', 'Make it boring', t < isa ? 'low-cost tracker' : 'low-cost tracker, stocks and shares ISA', at('a low-cost tracker'))}
      {[e1, e2].map((e, j) => {
        const k = 9 + j, q = (t - e) / 0.45;
        return q < 0 || q >= 1 ? null : <div key={j} style={{...T, left: lerp(1130, X0 + (k % TC) * (TS + TG) - 30, ease(q)), top: lerp(440, 270 + Math.floor(k / TC) * (TS + TG) - 6, ease(q)), opacity: cl(q * 5), width: 120, height: 60, borderRadius: 30, background: GRN, color: '#fff', fontSize: 34, textAlign: 'center', lineHeight: '60px'}}>£500</div>;
      })}
      {t >= tax && t < at('i lost six and a half grand') + 0.2 ? <div style={{...T, left: X0, top: 270 + 7 * (TS + TG) + 6, width: 400, height: 58, borderRadius: 29, background: GRN, color: '#fff', fontSize: 32, textAlign: 'center', lineHeight: '58px', transformOrigin: 'left center', transform: `scale(${1 + 0.15 * (1 - up(t, tax, 0.2))})`}}>growth isn't taxed</div> : null}
      {t >= pd - 0.4 && t < s2 ? (
        <>
          <div style={{position: 'absolute', left: X0, top: 730, width: 300, height: 88, borderRadius: 44, background: INK, opacity: up(t, pd - 0.4, 0.2)}} />
          <div style={{...T, left: X0, width: 300, textAlign: 'center', top: 750, fontSize: 46, color: '#fff', opacity: up(t, pd - 0.4, 0.2)}}>payday</div>
          <Pop t={t} at={pd + 0.3} style={{left: X0 + 330, top: 752, fontSize: 44, color: DIM}}>£500 leaves the same day</Pop>
          {t >= pd && pk < 9 && ph < 0.45 ? (
            <div style={{...T, left: lerp(X0 + 90, X0 + (pk % TC) * (TS + TG) - 30, ease(ph / 0.45)), top: lerp(740, 270 + Math.floor(pk / TC) * (TS + TG) - 6, ease(ph / 0.45)), width: 120, height: 60, borderRadius: 30, background: GRN, color: '#fff', fontSize: 34, textAlign: 'center', lineHeight: '60px'}}>£500</div>
          ) : null}
        </>
      ) : null}
      <Pop t={t} at={at('the version of you')} until={s2} style={{left: X0, top: 838, fontSize: 52}}>Decide once. Not every month.</Pop>
      {t >= tink - 0.6 && t < at('i lost six and a half grand') + 0.2 ? ['Buy', 'Sell', 'Switch'].map((n, k) => {
        const off2 = up(t, tink + 0.4 + k * 0.2, 0.25);
        return <div key={n} style={{...T, left: X0 + k * 250, top: 760, width: 220, height: 92, borderRadius: 18, border: `6px solid ${INK}`, boxSizing: 'border-box', textAlign: 'center', lineHeight: '80px', fontSize: 44, opacity: up(t, tink - 0.6 + k * 0.3, 0.15) * lerp(1, 0.25, off2), textDecoration: off2 > 0.5 ? 'line-through' : 'none'}}>{n}</div>;
      }) : null}
      <Pop t={t} at={tink + 1.0} until={at('i lost six and a half grand') + 0.2} style={{left: X0 + 780, top: 782, fontSize: 44, color: DIM}}>nothing to tinker with</Pop>
      <Pop t={t} at={at('i lost six and a half grand') + 0.2} until={s3} style={{left: X0, top: 760, fontSize: 96, color: RED}}>−£6,500</Pop>
      <Pop t={t} at={at('trying to be interesting') - 0.1} until={s3} style={{left: X0 + 460, top: 796, fontSize: 44, color: DIM}}>me, trying to be interesting</Pop>
      <Pop t={t} at={at('the pounds will tell you')} until={raise} style={{left: X0, top: 780, fontSize: 48, color: DIM}}>the pounds say: "it's not working"</Pop>
      <Pop t={t} at={at('the months will tell you')} until={raise} style={{left: X0 + 860, top: 780, fontSize: 48}}>the months tell the truth</Pop>
      {line(590, s3, '3', 'Count months, not pounds', 'the pounds lie for the first few years')}
      {t >= raise ? (
        <>
          <Pop t={t} at={raise} style={{left: X0, top: 770, fontSize: 52, color: GRN}}>A raise? Raise the payment.</Pop>
          <Pop t={t} at={at("that's the lever") - 0.2} style={{left: X0, top: 838, fontSize: 36, color: DIM, fontWeight: 600}}>the lever that moves the first £100,000 most</Pop>
        </>
      ) : null}
    </>
  );
};

// ----------------------------------------------------------------------------------------------------- 10. where I am
const Me: React.FC<{t: number}> = ({t}) => {
  const got = at('about twenty-two thousand') - 0.1, split = at('eighteen thousand of it'), four = at('only four is invested'), bars = at("i'm putting away between");
  const JX = X0 + 40, JY = 300, JW = 340, JH = 500, RX = X0 + 600;
  const fill = up(t, got, 0.9), sp = t >= split, onl = at('on that line', 2), slow = at("i'm in the slow part") - 0.1;
  const b1 = at('if it all stays in cash') - 0.4, b2 = at('invested at seven percent'), b3 = at('at fifteen hundred a month');
  const m1 = monthsTo(1000, 0.03, 100000, 22000), m2 = monthsTo(1000, 0.07, 100000, 22000), m3 = monthsTo(1500, 0.07, 100000, 22000), PXM = 820 / 72;
  const bar = (y: number, a: number, label: string, months: number, c: string, text: string) =>
    t < a ? null : (
      <>
        <div style={{...S, left: RX, top: y, fontSize: 34}}>{label}</div>
        <Rect x={RX} y={y + 46} w={months * PXM * up(t, a, 0.7)} h={64} c={c} r={12} />
        <div style={{...T, left: RX + months * PXM * up(t, a, 0.7) + 18, top: y + 54, fontSize: 48, color: c === GRN ? GRN : INK}}>{text}</div>
      </>
    );
  const danger = at('and i already know'), soldT = at('sold in it once') - 0.3, plan = at('so this time the only plan'), CXX = 1390, CYY = 668, CWW = 460, CHH = 259;
  const closing = (() => {
    if (t < plan - 0.05) return null;
    // the last line gets the page: the first £100,000, where he is on it, and the years left to sit through
    const w22 = WD * 0.22, be = at('still be here for') - 0.15, bo = at('for the boring years') + 0.1;
    return (
      <div style={{opacity: up(t, plan - 0.05, 0.35)}}>
        <Rect x={X0} y={550} w={w22 - 6} h={130} c={INK} r={16} />
        <div style={{position: 'absolute', left: X0 + w22, top: 550, width: (WD - w22) * up(t, plan + 0.3, 0.9), height: 130, borderRadius: 16, background: PALE, border: `4px dashed ${GREY}`, boxSizing: 'border-box'}} />
        <div style={{...S, left: X0, top: 496, fontSize: 34}}>the first £100,000</div>
        <div style={{position: 'absolute', left: X0 + w22 - 9, top: 526, width: 14, height: 178, borderRadius: 7, background: GRN}} />
        <div style={{...T, left: X0 + w22 - 100, width: 200, textAlign: 'center', top: 714, fontSize: 72, color: GRN}}>me</div>
        <Pop t={t} at={bo} style={{left: X0 + w22, width: WD - w22, textAlign: 'center', top: 584, fontSize: 60, color: '#5d6470'}}>the boring years</Pop>
        <Pop t={t} at={be} style={{left: 0, width: 1920, textAlign: 'center', top: 290, fontSize: 110}}>The plan: still be here.</Pop>
      </div>
    );
  })();
  return (
    <>
    {t < plan + 0.4 ? (
    <div style={{opacity: 1 - up(t, plan - 0.05, 0.45)}}>
      {t >= danger ? (
        <>
          <Img src={staticFile('first100k/coaster-a.png')} style={{position: 'absolute', left: CXX, top: CYY, width: CWW, height: CHH, opacity: up(t, danger, 0.3)}} />
          <div style={{position: 'absolute', left: CXX + 0.725 * CWW - 13, top: CYY + 0.569 * CHH - 20, width: 26, height: 26, borderRadius: 13, background: RED, border: '4px solid #fff', boxSizing: 'border-box', opacity: up(t, danger + 0.3, 0.2), transform: `scale(${1 + 0.35 * Math.abs(Math.sin((t - danger) * 3.2))})`}} />
          <Pop t={t} at={soldT} style={{left: CXX - 520, width: 500, textAlign: 'right', top: 806, fontSize: 56, color: RED}}>sold here once</Pop>
        </>
      ) : null}
      <div style={{opacity: lerp(1, 0.3, up(t, danger, 0.4))}}>
      <Head t={t} at={C10} kicker="Where I am" big={t < bars ? 'My first £100,000' : 'How long I have left'} />
      <Jar id="myjar" x={JX} y={JY} w={JW} h={JH} t={t} layers={sp ? [{f: 0.18, c: GREY}, {f: 0.03 * up(t, four, 0.4), c: GRN}, {f: 0.01 * up(t, at('and one in crypto'), 0.4), c: '#7fd0a3'}] : [{f: 0.22 * fill, c: INK}]} />
      <div style={{...S, left: JX + JW + 16, top: JY - 8, fontSize: 28}}>£100,000</div>
      <div style={{position: 'absolute', left: JX + JW + 6, top: JY + JH * 0.78 - 2, width: 30, height: 4, background: INK, opacity: fill}} />
      {t < bars ? (
        <>
          <Pop t={t} at={got} style={{left: RX, top: 290, fontSize: 120}}>{gbp(22000 * fill)}</Pop>
          <Pop t={t} at={at('just over a fifth') - 0.1} until={split} style={{left: RX, top: 440, fontSize: 48, color: DIM}}>just over a fifth of the way</Pop>
          <Pop t={t} at={at("i'm in the slow part") - 0.1} until={split} style={{left: RX, top: 504, fontSize: 48}}>the slow part</Pop>
          {t >= onl && t < split ? (
            <>
              <Rect x={RX} y={640} w={1100 * up(t, onl, 0.5)} h={84} c={INK} r={14} />
              <div style={{...S, left: RX, width: 1100, textAlign: 'right', top: 598, fontSize: 30, opacity: up(t, onl + 0.4)}}>the first £100,000</div>
              <div style={{position: 'absolute', left: RX + 1100 * 0.22 - 7, top: 622, width: 14, height: 120, borderRadius: 7, background: GRN, opacity: up(t, onl + 0.5, 0.2)}} />
              <div style={{...T, left: RX + 1100 * 0.22 - 60, width: 120, textAlign: 'center', top: 744, fontSize: 52, color: GRN, opacity: up(t, onl + 0.5, 0.2)}}>me</div>
              {t >= slow ? <div style={{position: 'absolute', left: RX + 1100 * 0.42 - 4, top: 626, width: 8, height: 112, borderRadius: 4, background: RED}} /> : null}
              <Pop t={t} at={slow} style={{left: RX + 1100 * 0.42 + 20, top: 744, fontSize: 36, color: RED}}>most people quit here</Pop>
            </>
          ) : null}
          <Pop t={t} at={split} style={{left: RX, top: 440, fontSize: 52, color: '#5d6470'}}>£18,000 in savings</Pop>
          <Pop t={t} at={at('three in my investing')} style={{left: RX, top: 578, fontSize: 34, color: DIM, fontWeight: 600}}>£3,000 in an investing account, £1,000 in crypto</Pop>
          <Pop t={t} at={four} style={{left: RX, top: 508, fontSize: 52, color: GRN}}>£4,000 invested</Pop>
          <Pop t={t} at={at('the comfortable option', 2) - 0.3} style={{left: RX, top: 650, fontSize: 44}}>Most of it is in the comfortable option.</Pop>
          {t >= at('the comfortable option', 2) - 0.1 ? <Img src={staticFile('first100k/chair.png')} style={{position: 'absolute', left: 1650, top: 598, width: 170, height: 156, transformOrigin: 'center bottom', transform: `scale(${1 + 0.16 * (1 - up(t, at('the comfortable option', 2) - 0.1, 0.22))})`}} /> : null}
          <Pop t={t} at={at('adds years') - 0.4} style={{left: RX, top: 710, fontSize: 44, color: RED}}>the one that adds years</Pop>
          <Pop t={t} at={at('from the finish line') - 0.8} style={{left: RX, top: 780, fontSize: 40, color: DIM}}>I'm not saying any of this from the finish line.</Pop>
        </>
      ) : (
        <>
          <div style={{...T, left: RX, top: 262, fontSize: 40}}>From £22,000 to the first £100,000</div>
          {t < b1 ? (
            <div style={{opacity: 1 - up(t, b1 - 0.25, 0.2)}}>
              <Pop t={t} at={at('between a thousand and fifteen') + 0.3} style={{left: RX, top: 356, fontSize: 84}}>£1,000 <span style={{opacity: t >= at('and fifteen hundred a month') + 0.15 ? 1 : 0}}>to £1,500 a month</span></Pop>
              {t >= at('the big lever') ? <div style={{...T, left: RX, top: 474, width: 300, height: 62, borderRadius: 31, background: GRN, color: '#fff', fontSize: 34, textAlign: 'center', lineHeight: '62px', transformOrigin: 'left center', transform: `scale(${1 + 0.15 * (1 - up(t, at('the big lever'), 0.2))})`}}>the big lever</div> : null}
            </div>
          ) : null}
          {bar(330, b1, '£1,000 a month, all in cash', m1, GREY, 'about 6 years')}
          {bar(470, b2, '£1,000 a month, invested', m2, INK, 'about 5')}
          {bar(610, b3, '£1,500 a month, invested', m3, GRN, 'under 4')}
        </>
      )}
      </div>
    </div>
    ) : null}
    {closing}
    </>
  );
};

// ------------------------------------------------------------------------------------------------- the last frame
const Card: React.FC<{t: number}> = ({t}) => {
  const w1 = (M[0] / TOTAL) * WD, st = at('still in the first hundred thousand') - 0.1, pa = at('or past it') - 0.1;
  return (
    <>
      <div style={{...T, left: 0, width: 1920, textAlign: 'center', top: 120, fontSize: 104}}>Which one are you on?</div>
      <Rect x={X0} y={420} w={w1 - 8} h={200} c={INK} r={18} />
      {t >= st && t < pa ? <div style={{position: 'absolute', left: X0 - 14, top: 406, width: w1 + 20, height: 228, borderRadius: 28, border: `8px solid ${INK}`, boxSizing: 'border-box', transform: `scale(${1 + 0.08 * (1 - up(t, st, 0.3))})`}} /> : null}
      {t >= pa ? <div style={{position: 'absolute', left: X0 + w1 - 10, top: 406, width: WD - w1 + 20, height: 228, borderRadius: 28, border: `8px solid ${GREY}`, boxSizing: 'border-box', transform: `scale(${1 + 0.04 * (1 - up(t, pa, 0.3))})`}} /> : null}
      {M.slice(1).map((m, i) => <Rect key={i} x={X0 + (CUM[i + 1] / TOTAL) * WD} y={420} w={((m / TOTAL) * WD - 6) * up(t, CARD + 0.3 + i * 0.05, 0.3)} h={200} c={i === 8 ? GRN : '#c9cdd6'} r={14} />)}
      <Pop t={t} at={at('still in the first hundred thousand') - 0.1} style={{left: X0, top: 650, fontSize: 48}}>Still in the first</Pop>
      <Pop t={t} at={at('still in the first hundred thousand') - 0.1} style={{left: X0, top: 704, fontSize: 48}}>£100,000</Pop>
      <Pop t={t} at={at('or past it') - 0.1} style={{left: X0 + w1 + 20, top: 650, fontSize: 60, color: '#5d6470'}}>or past it?</Pop>
      <Pop t={t} at={at("and if you're past it") + 0.2} style={{left: X0 + w1 + 20, top: 730, fontSize: 44, color: DIM}}>How long did the first one take you?</Pop>
      <div style={{...S, left: 0, width: 1920, textAlign: 'center', top: 900, fontSize: 44, opacity: up(t, CARD + 0.6)}}>Tell me in the comments</div>
    </>
  );
};

const CHAPTERS: [number, React.FC<{t: number}>][] = [[C1, Opening], [C2, Ten], [C3, Slow], [C4, Quit], [C5, Crash], [C6, Shorter], [C7, Stop], [C8, Late], [C9, Through], [C10, Me], [CARD, Card]];

export const First100k: React.FC = () => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  let i = 0;
  while (i + 1 < CHAPTERS.length && t >= CHAPTERS[i + 1][0]) i++;
  const [start, Ch] = CHAPTERS[i], Prev = i >= 2 ? CHAPTERS[i - 1][1] : null, zoomed = (i === 3 && t < C4 + 1.2) || (i === 9 && t < C10 + 1.2);
  // the road rests along the bottom of every chapter after the second one builds it; the opening and "the ten" draw their own
  const rest = i >= 2 && i <= 9 && !(i === 3 && t >= at('nobody quits')) && !(i === 4 && t >= at('so the falls that feel')) && !(i === 5 && t < at('one how much goes in')) && !(i === 9 && t >= at('so this time the only plan') - 0.1);
  const quit = i === 3 ? up(t, at('nobody quits')) : 0, me = i === 9 ? 1 : 0;
  NOW = t;
  // the camera: out of block one into its 133 months, in on the point where the pot out-earns you, out to the whole road
  const ring = at('the pot earns five hundred') - 0.2, bigT = at('biggest contributor') - 0.4;
  const cam =
    i === 3 && t < C4 + 1.4 ? {s: lerp(2.8, 1, up(t, C4 + 0.2, 1.0)), x: X0 + 250, y: 961}
    : i === 2 && t >= ring - 0.1 ? {s: 1 + 0.05 * (t < bigT ? up(t, ring, 0.8) : 1 - up(t, bigT, 0.7)), x: 960, y: 420}
    : i === 7 && t < C8 + 1.5 ? {s: lerp(1.2, 1, up(t, C8, 1.2)), x: 960, y: 961}
    : i === 9 && t < C10 + 1.4 ? {s: lerp(1.7, 1, up(t, C10 + 0.1, 1.0)), x: X0 + 110, y: 961}
    : {s: 1, x: 960, y: 540};
  return (
    <AbsoluteFill style={{background: ['#fff', '#fff', '#f5f8fc', '#fff', '#fdf5f4', '#fff', '#f3faf6', '#fff', '#f6f6fb', '#fff', '#fff'][i]}}>
      {/* the page before dissolves under the new one, so no frame between chapters is empty */}
      {Prev && t < start + 0.2 ? <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - up(t, start, 0.2)}}><Prev t={start - 1 / 30} /></div> : null}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${cam.x}px ${cam.y}px`, transform: `scale(${cam.s})`}}>
        {rest ? <Road y={RY} h={RH} quit={quit} me={me} labels={!zoomed} redFrom={i === 7 && t >= at('ten years off the end') - 0.4 ? 312 : undefined} /> : null}
        <div style={{opacity: i <= 1 ? 1 : up(t, start, 0.2)}}>
          <Ch t={t} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
