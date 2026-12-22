import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
import words from '../../../projects/first-100k/words.json';
import {finder} from './kitDark';
import {DIM, GRN, INK, RED} from './phoneKit';

// "Your First £100,000 Takes 11 Years. The Last Takes 17 Months": the white page and type of the phone look, with no
// phone. One chart per chapter that stays and builds, and "the road" along the bottom of every frame: ten blocks, one
// per £100,000, as wide as the time each took. Times are the voice's own word times.
const at = finder(words as {w: string; s: number; e: number}[]);
export const FIRST_END = 502;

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
type RoadP = {y: number; h: number; shown?: number; ink?: number[]; red?: number[]; labels?: boolean; times?: number; o?: number; quit?: number; me?: number; meText?: string; lit?: number; timeIdx?: number[]};
const Road: React.FC<RoadP> = ({y, h, shown = 10, ink = [0], red = [], labels = true, times = 0, o = 1, quit = 0, me = 0, meText = 'me', lit = 10, timeIdx}) => (
  <div style={{opacity: o}}>
    {M.map((m, i) => {
      const p = cl(shown - i);
      if (p <= 0) return null;
      const x = X0 + (CUM[i] / TOTAL) * WD, w = (m / TOTAL) * WD - 5;
      const col = red.includes(i) ? hatch(RED) : ink.includes(i) ? INK : i === 9 ? GRN : '#c9cdd6';
      return (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: x, top: y, width: w * ease(p), height: h, background: col, borderRadius: Math.min(10, h / 4), opacity: lerp(0.28, 1, cl(lit - i))}} />
          {times > 0 && p >= 1 && i < lit && (!timeIdx || timeIdx.includes(i)) ? <div style={{...T, left: x - 20, width: w + 40, top: y - 0.5 * h - 6, textAlign: 'center', fontSize: Math.min(44, w * 0.17 + 14), color: i === 0 ? INK : i === 9 ? GRN : '#5d6470', opacity: times, transformOrigin: 'center bottom', transform: `scale(${1 + 0.25 * (1 - cl((lit - i - 1) / 1))})`}}>{i === 0 ? '11 yrs' : i < 5 ? `${Math.floor(m / 12)}y ${m % 12}m` : `${m} m`}</div> : null}
          {labels && p >= 1 && (i === 0 || i === 4 || i === 9) ? <div style={{...S, left: x, width: w, top: y + h + 10, textAlign: i === 9 ? 'right' : i === 0 ? 'left' : 'center', fontSize: 26}}>{i === 0 ? 'the first £100,000' : i === 4 ? '£500k' : '£1m'}</div> : null}
        </React.Fragment>
      );
    })}
    {quit > 0 ? (
      <>
        <div style={{position: 'absolute', left: X0 + (M[0] / TOTAL) * WD * 0.42, top: y - 16, width: 8, height: h + (h > 100 ? 32 : 16), background: RED, borderRadius: 4, opacity: quit}} />
        <div style={{...T, left: X0 + (M[0] / TOTAL) * WD * 0.42 - 300, width: 608, textAlign: 'center', top: h > 100 ? y + h + 60 : y - 62, fontSize: h > 100 ? 40 : 32, color: RED, opacity: quit}}>most people quit here</div>
      </>
    ) : null}
    {me > 0 ? (
      <>
        <div style={{position: 'absolute', left: X0 + (M[0] / TOTAL) * WD * 0.22 - (h > 100 ? 7 : 4), top: y - 14, width: h > 100 ? 14 : 8, height: h + 14 + (h > 100 ? 14 : 0), background: GRN, borderRadius: 4, opacity: me}} />
        <div style={{...T, left: X0 + (M[0] / TOTAL) * WD * 0.22 - 100, width: 200, textAlign: 'center', top: h > 100 ? y + h + 104 : y - 54, fontSize: h > 100 ? 72 : 32, color: GRN, opacity: me}}>{meText}</div>
      </>
    ) : null}
  </div>
);
const RY = 938, RH = 46; // where the road rests

// --------------------------------------------------------------------------------------------------- 1. the answer
const C1 = 0, C2 = 24.4, C3 = 86.6, C4 = 133.5, C5 = 184.4, C6 = 234.3, C7 = 316.4, C8 = 347.8, C9 = 386.8, C10 = 441.1, CARD = 493.0;

const Opening: React.FC<{t: number}> = ({t}) => {
  const a = cl((t - 0.05) / 3.9), last = at('your last one'), sev = at('seventeen months') - 0.1, b = up(t, sev, 0.8), same = at('same five hundred pounds'), game = 14.7;
  const L = 1560, out = 1 - up(t, game - 0.2, 0.2), gw = (L * 17) / 133;
  return (
    <>
      <div style={{opacity: out}}>
        <div style={{...T, left: X0, top: 64, fontSize: 112}}>Your first £100,000: 11 years</div>
        <Rect x={X0} y={204} w={Math.max(14, L * ease(a))} h={150} c={INK} r={18} />
        <div style={{...S, left: X0 + Math.max(14, L * ease(a)) + 20, top: 256, fontSize: 44}}>{a < 1 ? `year ${Math.max(1, Math.round(11 * ease(a)))}` : ''}</div>
        {t >= last ? (
          <div style={{...T, left: X0, top: 410, fontSize: 112, opacity: up(t, last, 0.2)}}>Your last £100,000: <span style={{color: GRN, opacity: t >= sev ? 1 : 0}}>17 months</span></div>
        ) : null}
        {t >= sev ? <Rect x={X0} y={550} w={Math.max(14, gw * b)} h={150} c={GRN} r={18} /> : null}
        <Pop t={t} at={at('the one that gets you')} style={{left: X0 + gw + 30, top: 566, fontSize: 40, color: DIM, fontWeight: 600}}>the one that gets you to £1,000,000</Pop>
        <Pop t={t} at={same} style={{left: X0, top: 770, fontSize: 72}}>Same £500 a month.</Pop>
        <Pop t={t} at={at('same account')} style={{left: X0 + 790, top: 770, fontSize: 72}}>Same account.</Pop>
        <div style={{...S, left: X0, top: 890, fontSize: 30, opacity: up(t, 1.0)}}>invested at about 7% a year, a long-run average and not a promise</div>
      </div>
      {t >= game ? (
        <>
          <Head t={t} at={game} kicker="The whole game" big="is the first one" />
          <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${X0}px 515px`, transform: `perspective(1500px) rotateY(${62 * (1 - up(t, game + 1.1, 0.9))}deg)`}}>
            <Road y={430} h={170} labels={false} shown={(t - game) / 0.09} times={up(t, game + 2.0)} timeIdx={[0, 9]} />
          </div>
          <Road y={430} h={170} labels={false} shown={0} quit={up(t, at('quit in the middle'))} me={up(t, at('where i am'))} meText="me?" />
          <Pop t={t} at={at("it's not pretty") - 0.1} style={{left: X0 + 420, top: 720, fontSize: 44, color: DIM}}>where I am on this line: at the end</Pop>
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
  const pot = at('as a pot'), mv = up(t, pot, 0.6), sum = at('add it all up'), third = at('nearly a third');
  const marks: [number, number, string, string][] = [[at('ten years in'), 120, '£86,000', '10 years'], [at('twenty years in'), 240, '£260,000', '20 years'], [at('thirty years in'), 360, '£610,000', '30 years']];
  const drawn = t < marks[0][0] ? 0 : t < marks[1][0] ? lerp(0, 120, up(t, marks[0][0], 1.6)) : t < marks[2][0] ? lerp(120, 240, up(t, marks[1][0], 1.6)) : t < at('and then in the last') ? lerp(240, 360, up(t, marks[2][0], 1.6)) : lerp(360, TOTAL, up(t, at('and then in the last'), 2.2));
  const wrong = at("this isn't working");
  return (
    <>
      <Head t={t} at={C2} kicker="£500 a month, one hundred thousand at a time" big={t < pot ? 'The road to £1,000,000' : 'The same road, as a pot'} />
      <Road y={lerp(430, RY, mv)} h={lerp(170, RH, mv)} lit={t >= pot ? 10 : shown} times={1 - mv} labels={mv > 0.9} />
      {t >= sum && t < pot ? (
        <>
          <div style={{position: 'absolute', left: X0, top: 640, width: WD * up(t, sum, 0.5), height: 6, background: INK}} />
          <Pop t={t} at={sum + 0.4} style={{left: X0, width: WD, textAlign: 'center', top: 668, fontSize: 72}}>{`about ${Math.round(lerp(1, 36, up(t, sum + 0.4, 1.0)))} years`}</Pop>
          <Pop t={t} at={third} style={{left: X0, top: 780, fontSize: 50}}>nearly a third of the time</Pop>
          <Pop t={t} at={at('first tenth of the money') - 0.2} style={{left: X0 + 700, top: 780, fontSize: 50, color: DIM}}>for the first tenth of the money</Pop>
        </>
      ) : null}
      {t >= pot ? (
        <>
          <div style={{position: 'absolute', left: X0, top: POT_Y, width: WD, height: 4, background: '#c9cdd6', opacity: mv}} />
          {t >= at('and then in the last') ? <Curve from={360} upTo={drawn} c={GRN} fill="#1f9d5522" /> : null}
          <Curve upTo={Math.min(drawn, 360)} />
          {t >= at('and then in the last') ? <Curve from={360} upTo={drawn} c={GRN} /> : null}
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
          {t >= wrong ? (
            <>
              <div style={{position: 'absolute', left: potX(0), top: POT_Y - 80, width: potX(36) - potX(0), height: 80, border: `6px solid ${RED}`, borderRadius: 12, opacity: up(t, wrong)}} />
              <Pop t={t} at={wrong} style={{left: X0, top: 470, fontSize: 44, color: RED}}>"this isn't working"</Pop>
              <Pop t={t} at={at('wrong end of the line') - 0.3} style={{left: X0, top: 524, fontSize: 44}}>right numbers, wrong end of the line</Pop>
            </>
          ) : null}
        </>
      ) : null}
    </>
  );
};

// ------------------------------------------------------------------------------------------------- 3. why it is slow
const Slow: React.FC<{t: number}> = ({t}) => {
  const flip = at('exact point where it flips') - 0.3, B = 830, Hc = 500;
  const col = (x: number, title: string, you: number, a1: number, a2: number, lab1: string, lab2: string) => {
    const early = at('nearly all you'), py = Hc * you * (you > 0.5 ? 0.8 * cl((t - early) / (a1 - early)) + 0.2 * up(t, a1, 0.6) : up(t, a1, 0.6)), pg = Hc * (1 - you) * up(t, a2, 0.6);
    return (
      <>
        <div style={{...T, left: x - 60, width: 420, textAlign: 'center', top: B + 18, fontSize: 40}}>{title}</div>
        <Jar id={`jar${x}`} x={x} y={B - Hc} w={300} h={Hc} t={t} layers={[{f: py / Hc, c: INK}, {f: pg / Hc, c: GRN}]} />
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
  const ring = at('the pot earns five hundred') - 0.2, big = at('biggest contributor') - 0.4;
  return (
    <>
      <Head t={t} at={C3} kicker="Why the first one is so slow" big={t < flip ? "In the first one, it's nearly all you" : 'The point where it flips'} />
      {t < flip ? (
        <>
          {col(X0 + 60, 'The first £100,000', 0.665, at('about sixty-six grand') - 0.2, at('only a third'), '£66,500', '£33,500')}
          {t >= at('now look at the last') ? col(X0 + 900, 'The last £100,000', 0.085, at('eight and a half grand') - 0.3, at('the other ninety-one') - 0.1, '£8,500', '£91,500') : null}
          <Pop t={t} at={at('at the start') - 0.1} style={{left: X0 + 60, top: 250, fontSize: 40, color: DIM}}>you do the work</Pop>
          <Pop t={t} at={at('at the end the money')} style={{left: X0 + 900, top: 250, fontSize: 40, color: GRN}}>the money does</Pop>
        </>
      ) : (
        <>
          <div style={{position: 'absolute', left: CX, top: CB, width: CW, height: 4, background: '#c9cdd6'}} />
          {t >= big ? <Rect x={vx(120)} y={CB - CH} w={(vx(180) - vx(120)) * up(t, big, 0.6)} h={CH} c="#1f9d5518" r={0} /> : null}
          <div style={{position: 'absolute', left: CX, top: vy(500) - 3, width: CW * up(t, flip, 0.5), height: 6, background: INK}} />
          <div style={{...T, left: CX, top: vy(500) - 50, fontSize: 34, opacity: up(t, flip + 0.2)}}>you pay in £500 a month</div>
          <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>{pts.length > 1 ? <polyline points={pts.join(' ')} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}</svg>
          <Pop t={t} at={flip + 2.0} style={{left: vx(176) - 480, width: 470, textAlign: 'right', top: vy(1260), fontSize: 34, color: GRN}}>what the pot earns a month</Pop>
          {t >= ring ? <div style={{position: 'absolute', left: vx(120) - 26, top: vy(500) - 26, width: 52, height: 52, borderRadius: 26, border: `7px solid ${GRN}`, background: '#fff', boxSizing: 'border-box', transform: `scale(${1 + 0.5 * (1 - up(t, ring, 0.3))})`}} /> : null}
          <Pop t={t} at={at('with about eighty-six thousand') + 0.2} style={{left: X0 + 60, top: 250, fontSize: 52}}>£86,000 in the pot</Pop>
          <Pop t={t} at={ring} style={{left: X0 + 60, top: 312, fontSize: 52, color: GRN}}>earns £500 a month</Pop>
          <Pop t={t} at={at('happens in year ten') - 0.1} style={{left: vx(120) - 100, width: 200, textAlign: 'center', top: CB + 14, fontSize: 36}}>Year 10</Pop>
          <Pop t={t} at={at('putting in more than you')} style={{left: vx(120) + 24, top: CB - 70, fontSize: 36, color: GRN}}>your money puts in more than you do</Pop>
          <Pop t={t} at={big} style={{left: X0 + 760, top: 250, fontSize: 40, color: DIM}}>not a savings target:</Pop>
          <Pop t={t} at={big + 0.4} style={{left: X0 + 760, top: 300, fontSize: 40}}>the point you stop being the biggest payer in</Pop>
        </>
      )}
    </>
  );
};

// -------------------------------------------------------------------------------------- the 133 months of block one
const TC = 19, TS = 50, TG = 8;
const Tiles: React.FC<{x: number; y: number; filled: number; c?: string; mark?: number; markO?: number}> = ({x, y, filled, c = INK, mark, markO = 1}) => (
  <>
    {Array.from({length: M[0]}, (_, i) => {
      const cx = x + (i % TC) * (TS + TG), cy = y + Math.floor(i / TC) * (TS + TG), p = cl(filled - i);
      return (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: cx, top: cy, width: TS, height: TS, borderRadius: 8, background: PALE}} />
          {p > 0 ? <div style={{position: 'absolute', left: cx, top: cy, width: TS, height: TS, borderRadius: 8, background: c, opacity: p, transform: `scale(${1 + 0.45 * (1 - ease(p))})`}} /> : null}
          {mark === i ? <div style={{position: 'absolute', left: cx - 6, top: cy - 6, width: TS + 12, height: TS + 12, borderRadius: 12, border: `6px solid ${GRN}`, boxSizing: 'border-box', opacity: markO}} /> : null}
        </React.Fragment>
      );
    })}
  </>
);

// --------------------------------------------------------------------------------------------- 4. where people quit
const Quit: React.FC<{t: number}> = ({t}) => {
  const y1 = at('after one year'), y3 = at('after three years'), drop = at('the market will drop'), me = at("that's where i quit"), nobody = at('nobody quits');
  const filled = t < y1 ? 0 : t < y3 ? lerp(0, 12, up(t, y1, 1.0)) : lerp(12, 36, up(t, y3, 1.2));
  const RX = 1260, g1 = at('is about two hundred') - 0.1, g3 = at('about two thousand') - 0.1, minus = at('minus two thousand') - 0.1;
  const sold = at('sold at four and a half') - 0.1;
  const IX = X0, IY = 250, IW = 1100, IH = (IW * 9) / 16, climb = at('three grand into eleven'), fall = at('watched it fall');
  const rev = t < fall ? lerp(0.03, 0.5, up(t, climb, 0.9)) : lerp(0.5, 1, up(t, fall, 1.2));
  return (
    <>
      {t < nobody ? <Head t={t} at={C4} kicker="The first £100,000 is 133 monthly payments" big={t < me ? 'What the first few years feel like' : "That's where I quit"} /> : null}
      {t < me ? (
        <>
          <Tiles x={X0} y={270} filled={filled} />
          <div style={{...S, left: X0, top: 270 + 7 * (TS + TG) + 8, fontSize: 28}}>one square = one month of paying in £500</div>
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
          <div style={{position: 'absolute', left: IX, top: IY, width: IW, height: IH, clipPath: `inset(0 ${(1 - rev) * 100}% 0 0)`}}>
            <Img src={staticFile('first100k/coaster.png')} style={{width: IW, height: IH, mixBlendMode: 'multiply'}} />
          </div>
          <div style={{...S, left: RX, top: 270, fontSize: 40}}>Me, in crypto</div>
          <Pop t={t} at={climb} style={{left: IX + 0.02 * IW, top: IY + 0.66 * IH, fontSize: 64}}>£3k</Pop>
          <Pop t={t} at={climb + 0.9} style={{left: IX + 0.48 * IW - 150, width: 300, textAlign: 'center', top: IY - 6, fontSize: 84, color: GRN}}>£11k</Pop>
          {t >= sold ? <div style={{position: 'absolute', left: IX + 0.725 * IW - 18, top: IY + 0.6 * IH - 18, width: 36, height: 36, borderRadius: 18, background: RED, border: '6px solid #fff', boxSizing: 'border-box'}} /> : null}
          <Pop t={t} at={sold} style={{left: IX + 0.76 * IW, top: IY + 0.52 * IH, fontSize: 64, color: RED}}>sold at £4.5k</Pop>
          <Pop t={t} at={at('out of pure emotion') - 0.1} style={{left: RX, top: 640, fontSize: 48, color: DIM}}>out of pure emotion</Pop>
          <Pop t={t} at={at('i lost it because') - 0.1} style={{left: RX, top: 716, fontSize: 48}}>I was in the slow part.</Pop>
          <Pop t={t} at={at("i couldn't stand it") - 0.1} style={{left: RX, top: 774, fontSize: 48}}>I couldn't stand it.</Pop>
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
  const fifth = at('falls by a fifth');
  const sq = 22, gp = 5, grid = (x: number, y: number, n: number, cols: number, shown: number) =>
    Array.from({length: n}, (_, i) => (i < shown ? <div key={i} style={{position: 'absolute', left: x + (i % cols) * (sq + gp), top: y + Math.floor(i / cols) * (sq + gp), width: sq, height: sq, borderRadius: 4, background: RED}} /> : null));
  const LX = X0, RX = 900;
  return (
    <>
      {t < b ? (
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - up(t, b - 0.4, 0.4)}}>
          <polyline points={MK.slice(0, Math.max(2, Math.round(lerp(2, 37, cl((t - C5 - 0.2) / (fifth - C5 - 0.2)))))).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#9aa1ad" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          {t >= fifth ? <polyline points={MK.slice(36, Math.round(lerp(38, 43, up(t, fifth, 0.7)))).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /> : null}
          {t >= fifth + 0.7 ? <polyline points={MK.slice(42, Math.round(lerp(44, MK.length, up(t, fifth + 0.7, 3.0)))).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#9aa1ad" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
        </svg>
      ) : null}
      <Pop t={t} at={fifth + 0.3} until={b} style={{left: 1450, top: 300, fontSize: 110, color: RED}}>−20%</Pop>
      <Head t={t} at={C5} mid kicker="The market falls by a fifth" big={t < at('the panic is at') ? 'A crash early is the cheap one' : 'The panic is at the wrong end'} />
      <Pop t={t} at={a} style={{left: LX, top: 262, fontSize: 40, color: DIM}}>with £20,000 in (year 3)</Pop>
      <Pop t={t} at={four} style={{left: LX, top: 316, fontSize: 96, color: RED}}>−£4,000</Pop>
      {grid(LX, 440, 8, 8, lerp(0, 8, up(t, eight, 0.5)))}
      <Pop t={t} at={eight} style={{left: LX, top: 480, fontSize: 40}}>= 8 months of paying in</Pop>
      <Pop t={t} at={seven} style={{left: LX, top: 570, fontSize: 40, color: DIM}}>your first £100,000 arrives</Pop>
      <Pop t={t} at={seven + 0.3} style={{left: LX, top: 620, fontSize: 72}}>7 months later</Pop>
      <Pop t={t} at={at('not years')} style={{left: LX, top: 706, fontSize: 40, color: DIM}}>Not years. Months.</Pop>
      <Pop t={t} at={at('buying at a discount') - 0.3} style={{left: LX, top: 770, fontSize: 40, color: GRN}}>and every payment buys at a discount</Pop>
      {t >= b ? (
        <>
          <div style={{position: 'absolute', left: RX - 50, top: 262, width: 4, height: 600, background: PALE}} />
          <Pop t={t} at={b} style={{left: RX, top: 262, fontSize: 40, color: DIM}}>the same fall, with £900,000 in</Pop>
          <Pop t={t} at={big} style={{left: RX, top: 316, fontSize: 96, color: RED}}>−£180,000</Pop>
          {grid(RX, 440, 360, 30, lerp(0, 360, up(t, thirty, 1.6)))}
          <Pop t={t} at={thirty} style={{left: RX, top: 440 + 12 * (sq + gp) + 14, fontSize: 40}}>= 30 years of paying in</Pop>
          <Pop t={t} at={at('the ones that are actually big') + 0.2} style={{left: RX, top: 440 + 12 * (sq + gp) + 70, fontSize: 36, color: DIM}}>the big falls come late, when nobody is looking</Pop>
        </>
      ) : null}
    </>
  );
};

// ------------------------------------------------------------------------------------- 6. what makes the first one shorter
const Shorter: React.FC<{t: number}> = ({t}) => {
  const one = at('one how much goes in'), two = at('two where it sits'), three = at('three the fee'), four = at('four a head start'), fast = at('and if you want it faster'), disc = at('seven percent is a long-run');
  const PXY = 1040 / 240; // px per month: 20 years = 1280
  const BX = X0 + 380, row = (y: number, label: string, months: number, a: number, c: string, o = 1, base?: number, note?: string, noteC?: string) => {
    const w = months * PXY * up(t, a, 0.7);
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
        <div style={{...T, left: BX + w + 20, top: y + 10, fontSize: 52, color: c === GRN ? GRN : INK}}>{ym(Math.round(months * up(t, a, 0.7)))}</div>
        {note ? <Pop t={t} at={a + 0.9} style={{left: BX + w + 20 + 300, top: y + 18, fontSize: 36, color: noteC ?? RED}}>{note}</Pop> : null}
      </div>
    );
  };
  const m200 = monthsTo(200, 0.07, 100000), m300 = monthsTo(300, 0.07, 100000), m1000 = monthsTo(1000, 0.07, 100000), cash = monthsTo(500, 0.03, 100000), fee = monthsTo(500, 0.06, 100000), head = monthsTo(500, 0.07, 100000, 10000);
  const stops: [number, number, number][] = [[at('at two hundred a month'), 200, m200], [at('at three hundred fifteen'), 300, m300], [at('at five hundred eleven'), 500, M[0]], [at('at a thousand under seven'), 1000, m1000]];
  const amt = stops.reduce((v, [a, x], i) => (i > 0 && t >= a ? lerp(stops[i - 1][1], x, up(t, a, 0.8)) : v), 200), mo = monthsTo(Math.round(amt), 0.07, 100000);
  const SX = X0, SW = 1500, SPX = 1150 / 240;
  return (
    <>
      {t < one ? (
        <>
          <Img src={staticFile('first100k/road.png')} style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '70% 28%', transform: `scale(${1 + 0.07 * cl((t - C6) / (one - C6))})`}} />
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
      {t < one ? null : <Head t={t} at={one} kicker="Time to the first £100,000" big={t < two ? '1. How much goes in' : t < three ? '2. Where it sits' : t < four ? '3. The fee' : t < fast ? '4. A head start' : t < disc ? 'Faster costs more' : 'Four things move it'} />}
      {t < two ? (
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
          <div style={{position: 'absolute', left: SX, top: 706, width: SW, height: 14, borderRadius: 7, background: PALE}} />
          <div style={{position: 'absolute', left: SX, top: 706, width: ((amt - 200) / 800) * SW, height: 14, borderRadius: 7, background: amt >= 999 ? GRN : INK}} />
          {stops.map(([, v]) => <div key={v} style={{...S, left: SX + ((v - 200) / 800) * SW - 100, width: 200, textAlign: 'center', top: 744, fontSize: 30}}>{`£${v.toLocaleString('en-GB')}`}</div>)}
          <div style={{position: 'absolute', left: SX + ((amt - 200) / 800) * SW - 32, top: 681, width: 64, height: 64, borderRadius: 32, background: '#fff', border: `8px solid ${amt >= 999 ? GRN : INK}`, boxSizing: 'border-box', boxShadow: '0 6px 18px #0f172a33'}} />
          <Pop t={t} at={at("that's the big one")} style={{left: SX + 1260, top: 264, fontSize: 56, color: GRN}}>the big one</Pop>
        </div>
      ) : null}
      {t >= two ? row(280, '£500 a month', M[0], two - 0.7, INK) : null}
      {row(390, 'in cash at 3%', cash, at('in cash at three percent') - 0.2, INK, 1, M[0], '+2½ years')}
      {row(500, '1% more in fees', fee, at('take one percent a year') , INK, 1, M[0])}
      {t >= at('same one percent every year') && t < four ? M.map((m, i) => {
        const x = X0 + (CUM[i] / TOTAL) * WD, w = (m / TOTAL) * WD - 5, sw = Math.max(9, w * 0.16);
        return <div key={i} style={{position: 'absolute', left: x + w - sw, top: RY, width: sw * up(t, at('same one percent every year') + i * 0.28, 0.25), height: RH, background: hatch(RED), borderRadius: 6}} />;
      }) : null}
      <Pop t={t} at={at('take one percent a year') + 0.9} until={at('over two hundred grand') - 0.3} style={{left: BX + fee * PXY + 320, top: 518, fontSize: 36, color: RED}}>+6 months</Pop>
      <Pop t={t} at={at('over two hundred grand') - 0.3} style={{left: BX + fee * PXY + 320, top: 494, fontSize: 64, color: RED}}>over £200,000</Pop>
      <Pop t={t} at={at('over two hundred grand') + 0.3} style={{left: BX + fee * PXY + 320, top: 566, fontSize: 30, color: RED}}>gone by the end</Pop>
      {row(610, '£10,000 to start', head, at('if you begin with ten thousand'), GRN, 1, undefined, '1½ years sooner', GRN)}
      {t >= fast ? (
        <>
          <div style={{...S, left: X0, top: 706, fontSize: 34}}>To get there in</div>
          {([[at('in ten years you need'), '10 years', '£580 a month'], [at('in seven years about'), '7 years', '£930 a month'], [at('in five years about'), '5 years', '£1,400 a month']] as [number, string, string][]).map(([a, y, v], i) => (
            <React.Fragment key={y}>
              <Pop t={t} at={a} style={{left: X0 + i * 560, top: 750, fontSize: 40, color: DIM}}>{y}</Pop>
              <Pop t={t} at={a + 0.7} style={{left: X0 + i * 560, top: 796, fontSize: 64}}>{v}</Pop>
            </React.Fragment>
          ))}
        </>
      ) : null}
      <Pop t={t} at={disc} style={{left: X0, top: 878, fontSize: 28, color: DIM, fontWeight: 600}}>7% a year is a long-run average for a global tracker, not a promise. This is the maths, not advice.</Pop>
    </>
  );
};

// ------------------------------------------------------------------------------------------ 7. if you stop at £100,000
const Stop: React.FC<{t: number}> = ({t}) => {
  const go = at('twenty-five years later'), thirty = at('thirty years later'), CX = X0 + 60, CW = 1400, CB = 840, CH = 480;
  const vx = (y: number) => CX + (y / 30) * CW, vy = (v: number) => CB - (v / 1000000) * CH, grow = (y: number) => 100000 * Math.pow(1 + 0.07 / 12, y * 12);
  const yr = t < go ? 0 : t < thirty ? lerp(0, 25, up(t, go, 2.6)) : lerp(25, 30, up(t, thirty, 1.2));
  const pts: string[] = [];
  for (let y = 0; y <= yr + 0.001; y += 0.25) pts.push(`${vx(y)},${vy(grow(y))}`);
  return (
    <>
      <Head t={t} at={C7} kicker="You reach £100,000, and then you stop" big={t < at("isn't a tenth of a million") ? 'What the first one is worth' : "It isn't a tenth of a million"} />
      <div style={{position: 'absolute', left: CX, top: CB, width: CW, height: 4, background: '#c9cdd6'}} />
      {t < go ? <Img src={staticFile('first100k/tree.png')} style={{position: 'absolute', left: 760, top: 250, width: 1080, height: 607.5, mixBlendMode: 'multiply', opacity: up(t, C7 + 0.2, 0.4) * (1 - up(t, go - 0.4, 0.4)), transformOrigin: '70% 60%', transform: `scale(${1 + 0.05 * cl((t - C7) / (go - C7))})`}} /> : null}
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
      <Pop t={t} at={at('is a top-up') - 0.5} style={{left: CX + 30, top: 384, fontSize: 36, color: DIM}}>Everything you pay in after it is a top-up.</Pop>
      <Pop t={t} at={at("you're buying the thing")} style={{left: CX + 30, top: 434, fontSize: 36}}>You're buying the thing that makes the rest.</Pop>
    </>
  );
};

// ------------------------------------------------------------------------------------------------- 8. ten years late
const Late: React.FC<{t: number}> = ({t}) => {
  const a = at('start at twenty-five'), b = at('start at thirty-five'), AX = X0 + 60, AW = 1560, ax = (age: number) => AX + ((age - 25) / 36.5) * AW;
  const turns = at('a hundred grand turns up'), notThese = at('off the start') - 0.9;
  const off = at('ten years off the end') - 0.4, track = (y: number, startAge: number, upto: number, p: number, lost: boolean) =>
    M.map((m, i) => {
      const s = CUM[i], e = Math.min(CUM[i] + m, upto);
      if (e <= s) return null;
      const x = ax(startAge + s / 12), w = ((e - s) / 12 / 36.5) * AW - 4, vis = cl((p * upto - s) / (e - s));
      const isLost = lost && s >= 312 - 0.5;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: w * vis, height: 110, borderRadius: 10, background: isLost ? hatch(RED) : i === 0 ? INK : i === 9 ? GRN : '#c9cdd6'}} />;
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
      {track(344, 25, TOTAL, up(t, a + 0.3, 3.0), t >= off)}
      {t >= turns ? [5, 6, 7, 8, 9].map((i, k) => {
        const a2 = turns + k * 0.3, x = ax(25 + CUM[i] / 12), w = (M[i] / 12 / 36.5) * AW - 4;
        return t < a2 ? null : <div key={i} style={{...T, left: x - 10, width: w + 20, top: 384, textAlign: 'center', fontSize: Math.min(28, w * 0.3), color: '#fff', transform: `scale(${1 + 0.6 * (1 - up(t, a2, 0.22))})`}}>£100k</div>;
      }) : null}
      {t >= notThese && t < at("that's the price") ? (
        <div style={{opacity: up(t, notThese, 0.2)}}>
          <div style={{position: 'absolute', left: ax(25), top: 464, width: ax(35) - ax(25) - 6, height: 6, borderRadius: 3, background: GREY}} />
          <div style={{...S, left: ax(25), top: 478, fontSize: 34, textDecoration: t >= off ? 'line-through' : 'none'}}>not these ten</div>
        </div>
      ) : null}
      <Pop t={t} at={at('at thirty-six') - 0.1} style={{left: ax(36.1) + 10, top: 286, fontSize: 36, color: DIM}}>£100k at 36</Pop>
      <Pop t={t} at={at('a million at sixty-one') - 0.1} style={{left: ax(61.4) - 400, width: 400, textAlign: 'right', top: 286, fontSize: 44, color: GRN}}>£1,000,000 at 61</Pop>
      {t >= b ? (
        <>
          <Pop t={t} at={b} style={{left: ax(35), top: 530, fontSize: 40}}>Start at 35, same money</Pop>
          {track(588, 35, 312, up(t, b + 0.3, 2.2), false)}
          <Pop t={t} at={at('about four hundred and forty') - 0.1} style={{left: ax(61.4) - 400, width: 400, textAlign: 'right', top: 530, fontSize: 44, color: RED}}>£440,000 at 61</Pop>
          <Pop t={t} at={at('less than half')} style={{left: ax(35), top: 716, fontSize: 40, color: RED}}>Less than half.</Pop>
          <Pop t={t} at={at('about sixty-two thousand') - 0.1} style={{left: ax(35) + 330, top: 716, fontSize: 40, color: DIM}}>But only £62,000 less paid in.</Pop>
        </>
      ) : null}
      <Pop t={t} at={off} until={at("that's the price")} style={{left: ax(51.3), top: 462, fontSize: 34, color: RED}}>these are the ten years you lose</Pop>
      <Pop t={t} at={at("that's the price")} style={{left: ax(61.4) - 800, width: 800, textAlign: 'right', top: 460, fontSize: 50, color: RED}}>that's the price</Pop>
    </>
  );
};

// --------------------------------------------------------------------------------------- 9. getting through the first one
const Through: React.FC<{t: number}> = ({t}) => {
  const s1 = at('first take the decision'), s2 = at('second make it boring'), s3 = at('third stop measuring'), raise = at('and when a raise comes');
  const pd = at('the day you get paid'), pk = Math.floor((t - pd) / 0.95), ph = t - pd - pk * 0.95, tink = at('nothing to tinker with');
  const m12 = at('twelve twenty-four'), filled = t < pd ? 0 : t < s2 ? Math.min(9, pk + (ph >= 0.45 ? 1 : 0)) : t < m12 ? 9 : t < m12 + 0.7 ? lerp(9, 12, up(t, m12, 0.4)) : t < m12 + 1.6 ? lerp(12, 24, up(t, m12 + 0.7, 0.5)) : lerp(24, 36, up(t, m12 + 1.6, 0.5));
  const RX = 1260, line = (y: number, a: number, n: string, big: string, small: string) => (
    <>
      {t >= a ? <div style={{position: 'absolute', left: RX - 28, top: y - 22, width: 620, height: 138, borderRadius: 18, background: '#fff', borderLeft: `10px solid ${INK}`, boxShadow: '0 10px 30px #0f172a22', opacity: up(t, a, 0.2), transform: `translateX(${40 * (1 - up(t, a, 0.3))}px)`}} /> : null}
      <Pop t={t} at={a} style={{left: RX, top: y, fontSize: 42}}>{`${n}. ${big}`}</Pop>
      <Pop t={t} at={a + 1.2} style={{left: RX, top: y + 54, fontSize: 28, color: DIM, fontWeight: 600}}>{small}</Pop>
    </>
  );
  return (
    <>
      <Head t={t} at={C9} kicker="None of it is clever" big="Getting through the first one" />
      <Tiles x={X0} y={270} filled={Math.floor(filled)} mark={119} markO={up(t, at('the pot out-earns you') - 0.6)} />
      <Pop t={t} at={at('the pot out-earns you') - 0.6} style={{left: X0, top: 270 + 7 * (TS + TG) + 10, fontSize: 32, color: GRN}}>year 10: the pot out-earns you</Pop>
      {t >= m12 ? <div style={{...T, left: X0 + 640, top: 270 + 7 * (TS + TG) + 4, fontSize: 44}}>{Math.floor(filled)} payments in</div> : null}
      {line(270, s1, '1', 'Pay in on payday', 'automatic, gone before you see it')}
      {line(430, s2, '2', 'Make it boring', 'low-cost tracker, stocks and shares ISA')}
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
      {t >= s2 + 1.2 && t < at('i lost six and a half grand') + 0.2 ? ['Buy', 'Sell', 'Switch'].map((n, k) => {
        const off2 = up(t, tink + k * 0.3, 0.25);
        return <div key={n} style={{...T, left: X0 + k * 250, top: 760, width: 220, height: 92, borderRadius: 18, border: `6px solid ${INK}`, boxSizing: 'border-box', textAlign: 'center', lineHeight: '80px', fontSize: 44, opacity: up(t, s2 + 1.2 + k * 0.12, 0.2) * lerp(1, 0.25, off2), textDecoration: off2 > 0.5 ? 'line-through' : 'none'}}>{n}</div>;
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
  return (
    <>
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
          <Pop t={t} at={at('adds years') - 0.4} style={{left: RX, top: 710, fontSize: 44, color: RED}}>cash at 3%: +2½ years</Pop>
          <Pop t={t} at={at('from the finish line') - 0.8} style={{left: RX, top: 780, fontSize: 40, color: DIM}}>I'm not saying any of this from the finish line.</Pop>
        </>
      ) : (
        <>
          <div style={{...T, left: RX, top: 262, fontSize: 40}}>From £22,000 to the first £100,000</div>
          {bar(330, b1, '£1,000 a month, all in cash', m1, GREY, 'about 6 years')}
          {bar(470, b2, '£1,000 a month, invested', m2, INK, 'about 5')}
          {bar(610, b3, '£1,500 a month, invested', m3, GRN, 'under 4')}
          <Pop t={t} at={at('still be here for') - 0.6} style={{left: RX, top: 770, fontSize: 44}}>The plan: still be here for the boring years.</Pop>
        </>
      )}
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
  const [start, Ch] = CHAPTERS[i];
  // the road rests along the bottom of every chapter after the second one builds it; the opening and "the ten" draw their own
  const rest = i >= 2 && i <= 9 && !(i === 3 && t >= at('nobody quits')) && !(i === 5 && t < at('one how much goes in'));
  const quit = i === 3 ? up(t, at('nobody quits')) : 0, me = i === 4 ? up(t, at("i'll come back to my own")) : i === 9 ? 1 : 0;
  NOW = t;
  // the camera: out of block one into its 133 months, in on the point where the pot out-earns you, out to the whole road
  const ring = at('the pot earns five hundred') - 0.2, bigT = at('biggest contributor') - 0.4;
  const cam =
    i === 3 && t < C4 + 1.4 ? {s: lerp(2.8, 1, up(t, C4 + 0.2, 1.0)), x: X0 + 250, y: 961}
    : i === 2 && t >= ring - 0.1 ? {s: 1 + 0.08 * (t < bigT ? up(t, ring, 0.8) : 1 - up(t, bigT, 0.7)), x: 1000, y: 420}
    : i === 7 && t < C8 + 1.5 ? {s: lerp(1.2, 1, up(t, C8, 1.2)), x: 960, y: 961}
    : i === 9 && t < C10 + 1.4 ? {s: lerp(1.7, 1, up(t, C10 + 0.1, 1.0)), x: X0 + 110, y: 961}
    : {s: 1, x: 960, y: 540};
  return (
    <AbsoluteFill style={{background: ['#fff', '#fff', '#f5f8fc', '#fff', '#fdf5f4', '#fff', '#f3faf6', '#fff', '#f6f6fb', '#fff', '#fff'][i]}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${cam.x}px ${cam.y}px`, transform: `scale(${cam.s})`}}>
        {rest ? <Road y={RY} h={RH} quit={quit} me={me} red={i === 7 && t >= at('ten years off the end') - 0.4 ? [5, 6, 7, 8, 9] : []} /> : null}
        <div style={{opacity: i <= 1 ? 1 : up(t, start, 0.2)}}>
          <Ch t={t} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
