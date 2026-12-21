import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
import {clock} from './isaShorts';
import {DIM, GRN, INK, RED} from './phoneKit';

// The six 8-second Shorts, upright (1080 x 1920): one chart that fills the page and moves from the first third of a
// second, a headline above it and the payoff under it. Kept clear of what YouTube draws over a Short: its header
// (above y 230), the title strip (below y 1500) and the buttons down the right of the lower half (x over 900).
const GREY = '#9aa1ad', PALE = '#eceef2';
const cl = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p);
const ease = (p: number) => 1 - Math.pow(1 - cl(p), 3);
const gbp = (v: number, to = 1000) => `£${(Math.round(v / to) * to).toLocaleString('en-GB')}`;
const fv = (m: number, r: number, years: number) => (m * (Math.pow(1 + r / 12, years * 12) - 1)) / (r / 12);
const T: React.CSSProperties = {position: 'absolute', fontFamily: 'Inter', fontWeight: 800, color: INK, letterSpacing: '-0.02em', whiteSpace: 'nowrap', lineHeight: 1};

// type that lands on its word: there at once, a size up for a sixth of a second
const Pop: React.FC<{t: number; at: number; style: React.CSSProperties; children: React.ReactNode}> = ({t, at, style, children}) =>
  t < at ? null : <div style={{...T, ...style, transform: `${style.transform ?? ''} scale(${1 + 0.22 * (1 - ease((t - at) / 0.18))})`}}>{children}</div>;
const Head: React.FC<{big: string; sub: string; size?: number}> = ({big, sub, size = 118}) => (
  <>
    <div style={{...T, left: 0, width: 1080, top: 250, textAlign: 'center', fontSize: size}}>{big}</div>
    <div style={{...T, left: 0, width: 1080, top: 250 + size + 26, textAlign: 'center', fontSize: 48, fontWeight: 600, color: DIM, letterSpacing: 0}}>{sub}</div>
  </>
);
const hatch = (c: string) => `repeating-linear-gradient(135deg, ${c} 0 16px, ${c}cc 16px 32px)`;

const Race: React.FC<{t: number}> = ({t}) => {
  const c = clock('race');
  const end = c('for thirty years') + 0.85, apart = c('a hundred and ninety') - 0.05;
  const y = 30 * cl((t - 0.3) / (end - 0.3));
  const cash = fv(300, 0.03, y), inv = fv(300, 0.07, y);
  const B = 1190, H = 610, px = (v: number) => Math.max(8, (v / 366000) * H);
  return (
    <>
      <Head big="£300 a month" sub="Two people. 30 years. How far apart?" />
      <div style={{...T, left: 130, top: 500, fontSize: 52, color: DIM, fontWeight: 700}}>Year {Math.max(1, Math.ceil(y))}</div>
      {([['Cash ISA', 'about 3% a year', cash, GREY, 130], ['Invested', 'about 7% a year', inv, GRN, 500]] as [string, string, number, string, number][]).map(([a, b, v, col, x]) => (
        <React.Fragment key={a}>
          <div style={{position: 'absolute', left: x, top: B - px(v), width: 300, height: px(v), background: col, borderRadius: '14px 14px 0 0'}} />
          <div style={{...T, left: x - 40, width: 380, textAlign: 'center', top: B - px(v) - 84, fontSize: 68, color: col === GRN ? GRN : '#5d6470'}}>{gbp(v)}</div>
          <div style={{...T, left: x - 40, width: 380, textAlign: 'center', top: B + 16, fontSize: 44}}>{a}</div>
          <div style={{...T, left: x - 40, width: 380, textAlign: 'center', top: B + 68, fontSize: 34, fontWeight: 600, color: DIM, letterSpacing: 0}}>{b}</div>
        </React.Fragment>
      ))}
      <div style={{position: 'absolute', left: 60, top: B, width: 820, height: 5, background: INK}} />
      {t >= apart ? (
        <>
          <div style={{position: 'absolute', left: 430, top: B - px(175000) - 3, width: 380 * ease((t - apart) / 0.3), height: 0, borderTop: '6px dashed #fff'}} />
          <div style={{position: 'absolute', left: 500, top: B - H, width: 300, height: H - px(175000), background: hatch('#178a49'), borderRadius: '14px 14px 0 0', opacity: ease((t - apart) / 0.3)}} />
        </>
      ) : null}
      <Pop t={t} at={apart} style={{left: 0, width: 1080, textAlign: 'center', top: 1318, fontSize: 112, color: GRN}}>£190,000 apart</Pop>
      <Pop t={t} at={apart + 0.9} style={{left: 0, width: 1080, textAlign: 'center', top: 1444, fontSize: 36, fontWeight: 600, color: DIM, letterSpacing: 0}}>7% is a long-run average, not a promise</Pop>
    </>
  );
};

const Fees: React.FC<{t: number}> = ({t}) => {
  const c = clock('fees');
  const full = c('a million') + 0.35, bite = c('you end up') - 0.05, low = c('seven hundred and eighty-four') + 0.75;
  const B = 1180, H = 620, X = 250, Wd = 440, chunk = H * 0.216;
  const grow = cl((t - 0.3) / (full - 0.3));
  const b = ease((t - bite) / 0.45);
  const v = t < bite ? 1e6 * grow : 1e6 - 216000 * cl((t - bite) / Math.max(0.3, low - bite));
  const h = H * grow;
  return (
    <>
      <Head big="1% more in fees" sub="£500 a month, a bit over 36 years" />
      <div style={{...T, left: X - 150, width: Wd + 300, textAlign: 'center', top: t >= bite ? B - H + chunk + 34 : B - h - 96, fontSize: 80, color: t >= bite ? '#fff' : GRN, zIndex: 2}}>{gbp(v)}</div>
      <div style={{position: 'absolute', left: X, top: B - h + (t >= bite ? chunk : 0), width: Wd, height: h - (t >= bite ? chunk : 0), background: GRN, borderRadius: t >= bite ? 0 : '14px 14px 0 0'}} />
      {t >= bite ? (
        <div style={{position: 'absolute', left: X + 70 * b, top: B - H - 34 * b, width: Wd, height: chunk, background: hatch(RED), borderRadius: 14, transform: `rotate(${5 * b}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 44, whiteSpace: 'nowrap', color: '#fff', letterSpacing: '-0.02em'}}>over £200,000 gone</div>
      ) : null}
      <div style={{position: 'absolute', left: 110, top: B, width: 720, height: 5, background: INK}} />
      <Pop t={t} at={c('you end up') + 0.3} style={{left: 0, width: 1080, textAlign: 'center', top: 1250, fontSize: 60}}>You end up with £784,000</Pop>
      <Pop t={t} at={low} style={{left: 0, width: 1080, textAlign: 'center', top: 1340, fontSize: 96, color: RED}}>not £1,000,000</Pop>
      <Pop t={t} at={low + 0.5} style={{left: 0, width: 1080, textAlign: 'center', top: 1452, fontSize: 36, fontWeight: 600, color: DIM, letterSpacing: 0}}>for a number most people never check</Pop>
    </>
  );
};

const First: React.FC<{t: number}> = ({t}) => {
  const c = clock('first100k');
  const eleven = c('about eleven years') + 0.75, last = c('so most of the money') - 0.15, endAt = c('turns up at') - 0.05;
  const p = cl((t - 0.3) / (eleven - 0.3));
  const X = 70, Wd = 940, Y = 800, Ht = 130, a = 11 / 36.4;
  const rest = cl((t - last) / 0.9);
  return (
    <>
      <Head big="Your first £100k" sub="on £500 a month, at about 7% a year" />
      <div style={{...T, left: X, top: 520, fontSize: 170}}>{Math.round(11 * p)} {Math.round(11 * p) === 1 ? 'year' : 'years'}</div>
      <div style={{...T, left: X, top: 706, fontSize: 44, color: DIM, fontWeight: 700}}>to the first £100,000</div>
      <div style={{position: 'absolute', left: X, top: Y, width: Wd, height: Ht, borderRadius: 18, background: PALE, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: Wd * a * p, height: Ht, background: INK}} />
        {t >= last ? <div style={{position: 'absolute', left: Wd * a, top: 0, width: Wd * (1 - a - 0.04) * rest, height: Ht, background: '#c9ccd4'}} /> : null}
        {t >= last + 0.8 ? <div style={{position: 'absolute', right: 0, top: 0, width: Wd * 0.04, height: Ht, background: GRN}} /> : null}
      </div>
      <div style={{...T, left: X, top: Y + Ht + 14, fontSize: 34, fontWeight: 600, color: DIM, letterSpacing: 0}}>Start</div>
      <div style={{...T, left: X + Wd - 620, width: 500, textAlign: 'right', top: Y + Ht + 14, fontSize: 34, fontWeight: 600, color: DIM, letterSpacing: 0, opacity: t >= last ? 1 : 0}}>£1m, about 36 years</div>
      {t >= last + 0.8 ? <div style={{position: 'absolute', left: X + Wd - 96, top: Y - 34, width: 130, height: Ht + 68, borderRadius: 60, border: `8px solid ${GRN}`, boxSizing: 'border-box', transform: `scale(${1 + 0.3 * (1 - ease((t - last - 0.8) / 0.25))})`}} /> : null}
      <Pop t={t} at={last + 0.8} style={{left: X, top: 1030, fontSize: 52, color: DIM, fontWeight: 700}}>The last £100,000</Pop>
      <Pop t={t} at={last + 0.8} style={{left: X, top: 1096, fontSize: 170, color: GRN}}>17 months</Pop>
      <Pop t={t} at={endAt} style={{left: X, top: 1330, fontSize: 50}}>Most of the money turns up</Pop>
      <Pop t={t} at={endAt + 0.25} style={{left: X, top: 1392, fontSize: 50}}>at the end.</Pop>
    </>
  );
};

const Salary: React.FC<{t: number}> = ({t}) => {
  const c = clock('salary');
  const forty = c('forty grand') - 0.05, bars = c('a fifty-one grand') - 0.15, tax = c('that the taxman') - 0.05, nothing = c('for doing nothing') - 0.05;
  const B = 1240, H = 470, g = ease((t - bars) / 0.6), px = (v: number) => (v / 51000) * H * g;
  return (
    <>
      <Head big="£1m in an ISA" sub="take out about 4% a year" />
      <Pop t={t} at={forty} style={{left: 0, width: 1080, textAlign: 'center', top: 470, fontSize: 124, color: GRN}}>£40,000 a year</Pop>
      <Pop t={t} at={forty + 0.35} style={{left: 0, width: 1080, textAlign: 'center', top: 606, fontSize: 48, color: GRN}}>and no tax on it</Pop>
      {t >= bars ? (
        <>
          <div style={{position: 'absolute', left: 130, top: B - px(40000), width: 300, height: px(40000), background: GRN, borderRadius: '14px 14px 0 0'}} />
          <div style={{position: 'absolute', left: 500, top: B - px(51000), width: 300, height: px(51000), background: INK, borderRadius: '14px 14px 0 0'}} />
          {t >= tax ? <div style={{position: 'absolute', left: 500, top: B - px(51000), width: 300, height: px(11000), background: hatch(RED), borderRadius: '14px 14px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 46, color: '#fff'}}>tax</div> : null}
          <div style={{...T, left: 90, width: 380, textAlign: 'center', top: B - px(40000) - 78, fontSize: 64, color: GRN}}>£40,000</div>
          <div style={{...T, left: 460, width: 380, textAlign: 'center', top: B - px(51000) - 78, fontSize: 64}}>£51,000</div>
          <div style={{...T, left: 90, width: 380, textAlign: 'center', top: B + 16, fontSize: 40}}>From the ISA</div>
          <div style={{...T, left: 460, width: 380, textAlign: 'center', top: B + 16, fontSize: 40}}>The salary you’d need</div>
          <div style={{position: 'absolute', left: 60, top: B, width: 820, height: 5, background: INK}} />
        </>
      ) : null}
      <Pop t={t} at={nothing} style={{left: 0, width: 1080, textAlign: 'center', top: 1340, fontSize: 84}}>for doing nothing</Pop>
      <Pop t={t} at={tax} style={{left: 0, width: 1080, textAlign: 'center', top: 1440, fontSize: 46, color: RED}}>that the taxman can’t touch</Pop>
    </>
  );
};

const Crypto: React.FC<{t: number}> = ({t}) => {
  const c = clock('crypto');
  const sold = c('i sold') + 0.3, emo = c('out of pure emotion') - 0.05, six = c('six and a half grand') - 0.05, perm = c('made it permanent') - 0.05;
  const X = 110, Wd = 800, Y = 560, Ht = 470;
  const P: [number, number][] = [[0.04, 3000], [0.4, 11000], [0.54, 10000], [0.68, 8000], [0.82, 6000], [0.96, 4500]];
  const xy = ([x, v]: [number, number]) => [X + x * Wd, Y + Ht - (v / 12000) * Ht];
  const q = cl(t / Math.max(0.2, sold)); // the fall: at 6 on frame 0, at 4.5 on "I sold"
  const tip = [P[4][0] + (P[5][0] - P[4][0]) * q, P[4][1] + (P[5][1] - P[4][1]) * q] as [number, number];
  const d = (pts: [number, number][]) => pts.map(xy).map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${b}`).join(' ');
  const [px, py] = xy(P[1]), [sx, sy] = xy(tip);
  const br = ease((t - six) / 0.35);
  return (
    <>
      <Head big="£3k → £11k" sub="Me, in crypto, just after Covid" />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={X} y1={Y + Ht} x2={X + Wd} y2={Y + Ht} stroke="#e3e6ec" strokeWidth={5} />
        <path d={d([P[0], P[1]])} fill="none" stroke={GRN} strokeWidth={18} strokeLinecap="round" />
        <path d={d([P[1], P[2], P[3], P[4], tip])} fill="none" stroke={RED} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={px} cy={py} r={17} fill={GRN} stroke="#fff" strokeWidth={6} />
        <circle cx={sx} cy={sy} r={17} fill={RED} stroke="#fff" strokeWidth={6} />
        {t >= six ? (
          <>
            <line x1={px} y1={py} x2={px + (X + Wd + 30 - px) * br} y2={py} stroke={RED} strokeWidth={5} strokeDasharray="14 12" />
            <line x1={X + Wd + 30} y1={py} x2={X + Wd + 30} y2={py + (sy - py) * br} stroke={RED} strokeWidth={10} strokeLinecap="round" />
          </>
        ) : null}
      </svg>
      <div style={{...T, left: xy(P[0])[0] - 20, top: xy(P[0])[1] + 26, fontSize: 60}}>£3k</div>
      <div style={{...T, left: px - 150, width: 300, textAlign: 'center', top: py - 96, fontSize: 72, color: GRN}}>£11k</div>
      <div style={{...T, left: sx - 300, width: 280, textAlign: 'right', top: sy + 34, fontSize: 72, color: RED}}>{`£${(tip[1] / 1000).toFixed(1)}k`}</div>
      <Pop t={t} at={sold} style={{left: sx - 190, top: sy + 120, fontSize: 50, color: '#fff', background: RED, padding: '10px 22px', borderRadius: 12, letterSpacing: '0.04em'}}>SOLD</Pop>
      <Pop t={t} at={emo} style={{left: 0, width: 1080, textAlign: 'center', top: 1120, fontSize: 60}}>Out of pure emotion.</Pop>
      <Pop t={t} at={six} style={{left: 0, width: 1080, textAlign: 'center', top: 1208, fontSize: 170, color: RED}}>−£6,500</Pop>
            <Pop t={t} at={perm} style={{left: 0, width: 1080, textAlign: 'center', top: 1400, fontSize: 56}}>Then I made it permanent.</Pop>
    </>
  );
};

const Five: React.FC<{t: number}> = ({t}) => {
  const c = clock('fivehundred');
  const t30 = c('six hundred and ten') + 0.35, go = c('and if you keep'), t36 = c('thirty-six years') + 0.5, mil = Math.min(t36, c("that's the million"));
  const END = 36.4;
  const y = t <= t30 ? 30 * cl((t - 0.2) / (t30 - 0.2)) : 30 + (END - 30) * cl((t - go) / (t36 - go));
  const X = 100, Wd = 800, Y = 640, Ht = 540;
  const pt = (yr: number) => [X + (yr / END) * Wd, Y + Ht - (fv(500, 0.07, yr) / 1.02e6) * Ht];
  const n = Math.max(2, Math.ceil(y * 2));
  const line = Array.from({length: n + 1}, (_, i) => pt((y * i) / n)).map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join(' ');
  const [tx, ty] = pt(y), [fx, fy] = pt(30);
  return (
    <>
      <Head big="£500 a month" sub="invested at about 7% a year. Not a promise." />
      <div style={{...T, left: X, top: 480, fontSize: 52, color: DIM, fontWeight: 700}}>Year {Math.max(1, Math.floor(y))}</div>
      <div style={{...T, left: X, top: 544, fontSize: 104, color: GRN}}>{gbp(fv(500, 0.07, y), y >= END ? 100000 : 1000)}</div>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={X} y1={Y + Ht} x2={X + Wd} y2={Y + Ht} stroke={INK} strokeWidth={5} />
        <path d={`${line} L${tx} ${Y + Ht} L${X} ${Y + Ht} Z`} fill="#1f9d5522" />
        <path d={line} fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        {t >= t30 ? <line x1={fx} y1={fy} x2={fx} y2={Y + Ht} stroke={INK} strokeWidth={4} strokeDasharray="10 10" /> : null}
        {t >= t30 ? <circle cx={fx} cy={fy} r={15} fill={INK} stroke="#fff" strokeWidth={6} /> : null}
        <circle cx={tx} cy={ty} r={18} fill={GRN} stroke="#fff" strokeWidth={6} />
      </svg>
      <Pop t={t} at={t30} style={{left: fx - 420, width: 400, textAlign: 'right', top: fy - 40, fontSize: 56}}>£610,000</Pop>
      <Pop t={t} at={t30} style={{left: fx - 250, width: 240, textAlign: 'right', top: Y + Ht + 16, fontSize: 40}}>30 years</Pop>
      <Pop t={t} at={mil} style={{left: 0, width: 1080, textAlign: 'center', top: 1290, fontSize: 168, color: GRN}}>£1,000,000</Pop>
    </>
  );
};

const VIEWS: Record<string, React.FC<{t: number}>> = {race: Race, fees: Fees, first100k: First, salary: Salary, crypto: Crypto, fivehundred: Five};
export const IsaShort: React.FC<{short: string}> = ({short}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const V = VIEWS[short];
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <V t={t} />
    </AbsoluteFill>
  );
};
