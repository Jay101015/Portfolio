import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';

// Three ways to show the first 17 seconds of Road to £100K episode 2, for Jeffrey to pick from by eye.
// 'cuts': dark, one big idea per screen, hard cuts. 'cards': bright, app-style cards. 'phone': his real app, large, with the numbers beside it.

type Look = 'cuts' | 'cards' | 'phone';
const out = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - p, 3));
const back = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2));
const money = (n: number) => '£' + Math.round(n).toLocaleString('en-GB');

const SKIN = {
  cuts: {bg: '#070a11', ink: '#f2f5fb', dim: '#7f8dab', red: '#ff4d5e', green: '#3ddc97', card: 'transparent', line: '#1a2233', glow: 1},
  phone: {bg: '#070a11', ink: '#f2f5fb', dim: '#7f8dab', red: '#ff4d5e', green: '#3ddc97', card: 'transparent', line: '#1a2233', glow: 1},
  cards: {bg: '#eef1f7', ink: '#10162a', dim: '#69748f', red: '#e5263c', green: '#0aa568', card: '#ffffff', line: '#dfe4ee', glow: 0},
};

// an illustrative fall from the high to today (not the real daily prices)
const FALL = [1031, 1018, 1026, 990, 1002, 951, 968, 905, 921, 866, 842, 858, 790, 803, 741, 756, 706, 719, 681, 665];

const Word: React.FC<{t: number; at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({t, at, children, style}) => (
  <span style={{display: 'inline-block', opacity: out((t - at) / 0.18), transform: `translateY(${(1 - back((t - at) / 0.32)) * 46}px)`, marginRight: '0.28em', ...style}}>{children}</span>
);

export const RoadSample: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const t = f / fps;
  const k = SKIN[look];
  const glow = (c: string, n = 40) => (k.glow ? `0 0 ${n}px ${c}88` : 'none');
  const F = 'Space Grotesk';
  // on the phone look the scenes sit in the right-hand part of the frame
  const X0 = look === 'phone' ? 760 : 0;
  const SW = W - X0;
  const sc = look === 'phone' ? 0.64 : 1;
  const card = (extra: React.CSSProperties = {}): React.CSSProperties => (look === 'cards' ? {background: k.card, borderRadius: 44, boxShadow: '0 30px 80px rgba(20,30,60,0.14)', ...extra} : extra);
  const scene = (a: number, b: number) => t >= a && t < b;
  // a small push-in inside each scene so a held frame is never still
  const push = (a: number) => 1 + 0.035 * Math.min(1, (t - a) / 4);

  // ---- scene 1 (0 to 4.1): the drop ----
  const s1 = () => {
    const p = out((t - 0.75) / 1.6);
    const cw = SW - 240 * sc, ch = 410 * sc;
    const n = Math.max(2, Math.round(p * FALL.length));
    const pts = FALL.slice(0, n).map((v, i) => [(i / (FALL.length - 1)) * cw, ((1031 - v) / 366) * ch * 0.86 + ch * 0.06]);
    const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
    const last = pts[pts.length - 1];
    const pct = Math.round(35 * out((t - 1.0) / 0.9));
    return (
      <div style={{position: 'absolute', left: X0, top: 0, width: SW, height: H, transform: `scale(${push(0)})`}}>
        <div style={{position: 'absolute', left: 120 * sc, top: 90 * sc, right: 120 * sc, bottom: 90 * sc, ...card()}}>
          <svg width={cw} height={ch} style={{position: 'absolute', left: 0, top: 480 * sc, overflow: 'visible', opacity: look === 'cards' ? 1 : 0.9}}>
            <defs>
              <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={k.red} stopOpacity={0.34} />
                <stop offset="1" stopColor={k.red} stopOpacity={0} />
              </linearGradient>
            </defs>
            <path d={`${d} L${last[0]},${ch} L0,${ch} Z`} fill="url(#fall)" />
            <path d={d} fill="none" stroke={k.red} strokeWidth={9 * sc} strokeLinejoin="round" strokeLinecap="round" style={{filter: k.glow ? `drop-shadow(0 0 14px ${k.red})` : undefined}} />
            <circle cx={last[0]} cy={last[1]} r={16 * sc} fill={k.red} />
          </svg>
          <div style={{position: 'absolute', left: 70 * sc, top: 40 * sc, fontFamily: F, fontWeight: 700, fontSize: 64 * sc, letterSpacing: 6 * sc, color: k.dim}}>
            <Word t={t} at={0.0}>MY</Word>
            <Word t={t} at={0.3}>CRYPTO</Word>
          </div>
          <div style={{position: 'absolute', left: 60 * sc, top: 120 * sc, fontFamily: F, fontWeight: 700, fontSize: 340 * sc, lineHeight: 1, color: k.red, textShadow: glow(k.red, 70), opacity: out((t - 0.8) / 0.2), transform: `scale(${0.8 + 0.2 * back((t - 0.8) / 0.4)})`, transformOrigin: 'left center'}}>
            −{pct}%
          </div>
          <div style={{position: 'absolute', right: 70 * sc, top: 60 * sc, textAlign: 'right', fontFamily: F, fontWeight: 500, fontSize: 54 * sc, color: k.dim, opacity: out((t - 2.4) / 0.3)}}>
            <div>
              a few weeks ago <span style={{color: k.ink, fontWeight: 700}}>£1,031</span>
            </div>
            <div style={{marginTop: 14 * sc}}>
              today <span style={{color: k.red, fontWeight: 700}}>£665</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ---- scene 2 (4.1 to 6): I did nothing ----
  const s2 = () => {
    const chip = (label: string, at: number, x: number) => {
      const st = out((t - at - 0.25) / 0.25);
      return (
        <div style={{position: 'absolute', left: x, top: 600 * sc, width: 380 * sc, height: 150 * sc, borderRadius: 30 * sc, border: `5px solid ${k.dim}`, color: k.dim, fontFamily: F, fontWeight: 700, fontSize: 84 * sc, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: out((t - at) / 0.2), background: look === 'cards' ? '#fff' : 'transparent'}}>
          {label}
          <div style={{position: 'absolute', left: '8%', top: '50%', height: 9 * sc, width: `${84 * st}%`, background: k.ink, transform: 'rotate(-7deg)'}} />
        </div>
      );
    };
    const mid = SW / 2;
    return (
      <div style={{position: 'absolute', left: X0, top: 0, width: SW, height: H, transform: `scale(${push(4.1)})`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 290 * sc + (look === 'phone' ? 120 : 0), textAlign: 'center', whiteSpace: 'nowrap', fontFamily: F, fontWeight: 700, fontSize: 176 * sc, color: k.ink}}>
          <Word t={t} at={4.1}>and</Word>
          <Word t={t} at={4.2}>I</Word>
          <Word t={t} at={4.4}>did</Word>
          <Word t={t} at={4.6} style={{color: look === 'cards' ? '#c58a00' : '#ffd84d', marginRight: 0}}>
            nothing.
          </Word>
        </div>
        <div style={{position: 'absolute', left: 0, top: look === 'phone' ? 120 : 0}}>
          {chip('SELL', 4.75, mid - 420 * sc)}
          {chip('BUY', 5.0, mid + 40 * sc)}
        </div>
      </div>
    );
  };

  // ---- scene 3 (6 to 9.6): where he is on the road ----
  const s3 = () => {
    const bw = SW - 280 * sc;
    const p = out((t - 6.3) / 1.4);
    const fill = 0.196 * p;
    return (
      <div style={{position: 'absolute', left: X0, top: 0, width: SW, height: H, transform: `scale(${push(6)})`}}>
        <div style={{position: 'absolute', left: 90 * sc, right: 90 * sc, top: 200 * sc + (look === 'phone' ? 150 : 0), height: 640 * sc, ...card()}}>
          <div style={{position: 'absolute', left: 50 * sc, top: 30 * sc, fontFamily: F, fontWeight: 700, fontSize: 56 * sc, letterSpacing: 6 * sc, color: k.dim}}>ROAD TO £100K</div>
          <div style={{position: 'absolute', left: 50 * sc, top: 110 * sc, fontFamily: F, fontWeight: 700, fontSize: 250 * sc, color: k.green, textShadow: glow(k.green, 50)}}>{money(19600 * p)}</div>
          <div style={{position: 'absolute', left: 50 * sc, top: 440 * sc, width: bw, height: 86 * sc, borderRadius: 43 * sc, background: k.line, overflow: 'hidden'}}>
            <div style={{width: `${fill * 100}%`, height: '100%', background: k.green, borderRadius: 43 * sc, boxShadow: glow(k.green, 30)}} />
          </div>
          <div style={{position: 'absolute', left: 50 * sc, top: 545 * sc, width: bw, display: 'flex', justifyContent: 'space-between', fontFamily: F, fontWeight: 500, fontSize: 46 * sc, color: k.dim}}>
            <span>£0</span>
            <span style={{opacity: out((t - 8.2) / 0.3), color: k.ink, fontWeight: 700}}>£100,000</span>
          </div>
        </div>
      </div>
    );
  };

  // ---- scene 4 (9.6 to 17): the loss against the one thing he did on payday ----
  const s4 = () => {
    const full = SW - 300 * sc;
    const a = out((t - 10.1) / 0.8);
    const b = out((t - 12.1) / 1.1);
    const row = (y: number, label: string, value: string, w: number, c: string, at: number) => (
      <div style={{position: 'absolute', left: 150 * sc, top: y, opacity: out((t - at) / 0.25)}}>
        <div style={{fontFamily: F, fontWeight: 700, fontSize: 58 * sc, letterSpacing: 4 * sc, color: k.dim}}>{label}</div>
        <div style={{display: 'flex', alignItems: 'center', marginTop: 18 * sc}}>
          <div style={{width: Math.max(8, w), height: 150 * sc, borderRadius: 26 * sc, background: c, boxShadow: glow(c, 36)}} />
          <div style={{marginLeft: 34 * sc, fontFamily: F, fontWeight: 700, fontSize: 130 * sc, color: c, textShadow: glow(c, 40), whiteSpace: 'nowrap'}}>{value}</div>
        </div>
      </div>
    );
    const y0 = look === 'phone' ? 290 : 170;
    return (
      <div style={{position: 'absolute', left: X0, top: 0, width: SW, height: H, transform: `scale(${push(9.6)})`}}>
        <div style={{position: 'absolute', left: 90 * sc, right: 90 * sc, top: y0 - 60 * sc, height: 760 * sc, ...card()}} />
        {row(y0, 'EVERYTHING I’M DOWN', `−${money(545 * a)}`, full * 0.545 * 0.62 * a, k.red, 9.9)}
        {row(y0 + 330 * sc, 'ONE THING I DID ON PAYDAY', t > 15.4 ? '?' : '', full * 0.62 * b, k.green, 11.8)}
        <div style={{position: 'absolute', left: 150 * sc + full * 0.545 * 0.62, top: y0 + 330 * sc + 60 * sc, width: 5, height: 190 * sc, background: k.ink, opacity: 0.55 * out((t - 13.2) / 0.3)}} />
        <div style={{position: 'absolute', left: 150 * sc + full * 0.545 * 0.62 + 24 * sc, top: y0 + 330 * sc + 262 * sc, fontFamily: F, fontWeight: 500, fontSize: 48 * sc, color: k.ink, opacity: out((t - 14.1) / 0.3)}}>← room to spare</div>
      </div>
    );
  };

  const cut = [0, 4.1, 6, 9.6].reduce((m, c) => (t >= c ? c : m), 0);
  const flash = look === 'cards' ? 0 : 0.22 * (1 - out((t - cut) / 0.18)) * (cut > 0 ? 1 : 0);

  return (
    <AbsoluteFill style={{background: k.bg, overflow: 'hidden'}}>
      {look !== 'cards' ? <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #131c30 0%, ${k.bg} 70%)`}} /> : null}
      {look === 'phone' ? (
        <div style={{position: 'absolute', left: 70, top: 150, width: 664, height: 780, borderRadius: 40, overflow: 'hidden', border: '8px solid #34425e', boxShadow: '0 0 90px rgba(90,130,255,0.35)', background: '#000', transform: `rotate(-1.5deg) scale(${1 + 0.02 * Math.sin(t / 2.4)})`}}>
          <OffthreadVideo src={staticFile('road/crypto-a.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      ) : null}
      {scene(0, 4.1) ? s1() : null}
      {scene(4.1, 6) ? s2() : null}
      {scene(6, 9.6) ? s3() : null}
      {scene(9.6, 99) ? s4() : null}
      <AbsoluteFill style={{background: '#fff', opacity: flash, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
