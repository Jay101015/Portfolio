import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';

// The "phone on white" kit (look B, picked by Jeffrey from three stills). His whole phone screen, at its real
// proportions and never blown up, sits on one side of a white frame; the other side is clean bold type that lands on
// the spoken word. Lines are stacked by the kit, so nothing is placed by hand except highlights on the phone.

export const RED = '#e03131', GRN = '#1f9d55', INK = '#111827', DIM = '#6b7280', BLU = '#1c64f2', AMB = '#f59f00';
type Box = [number, number, number, number]; // x, y, w, h in the screenshot's pixels (1206 x 2622)
export type Hl = {at: number; box: Box; c?: string; strike?: boolean};
export type Screen =
  | {src: string; play?: number; rate?: number; dur?: number; then?: string; covers?: [number, number, number, number, string][]; hl?: Hl[]}
  | {photo: string; pos?: string; zoom?: number; push?: boolean};
export type Line =
  | {k: 'label' | 'big' | 'mid' | 'small'; at: number; text: string; c?: string; strike?: number; pop?: number}
  | {k: 'steps'; parts: [number, string, string?][]; cap?: number}
  | {k: 'bar'; at: number; frac: number; c?: string};
// phones: further screens inside the beat, each from its own time, so the phone can step with the words
// bare: no phone in this beat (a Short's type-only moment)
export type Beat = {bare?: boolean; t: number; side?: 'L' | 'R'; phone?: Screen; phones?: [number, Screen][]; lines: Line[]; end?: boolean};

const out = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - p, 3));
const PH = 1000, PW = Math.round((PH * 1206) / 2622), K = PW / 1206;
const COLW = 1010;

const sizeOf = (l: Line) => {
  if (l.k === 'label' || l.k === 'small') return Math.min(54, COLW / (0.5 * l.text.length));
  if (l.k === 'mid') return Math.min(92, COLW / (0.56 * l.text.length));
  if (l.k === 'steps') return Math.min(l.cap ?? 92, COLW / (0.56 * l.parts.map((p) => p[1]).join('  ').length));
  if (l.k === 'big') return Math.min(250, COLW / (0.6 * l.text.length));
  return 0;
};
const heightOf = (l: Line) => (l.k === 'bar' ? 86 : sizeOf(l) * (l.k === 'big' ? 1.1 : 1.36));

const LineEl: React.FC<{l: Line; t: number; center?: boolean}> = ({l, t, center}) => {
  if (l.k === 'bar') {
    const p = out((t - l.at) / 0.6);
    return (
      <div style={{height: 86, display: 'flex', alignItems: 'center', justifyContent: center ? 'center' : 'flex-start', opacity: t >= l.at - 0.3 ? 1 : 0}}>
        <div style={{width: 900, height: 46, borderRadius: 10, background: '#eceef2', overflow: 'hidden'}}>
          <div style={{width: 900 * l.frac * p, height: 46, borderRadius: 10, background: l.c ?? INK}} />
        </div>
      </div>
    );
  }
  const size = sizeOf(l);
  const base: React.CSSProperties = {fontFamily: 'Inter', fontSize: size, lineHeight: `${heightOf(l)}px`, height: heightOf(l), whiteSpace: 'nowrap', letterSpacing: l.k === 'big' ? '-0.035em' : '-0.015em'};
  if (l.k === 'steps') {
    return (
      <div style={{...base, fontWeight: 800}}>
        {l.parts.map(([at, text, c], i) => {
          const p = out((t - at) / 0.2);
          return (
            <span key={i} style={{color: c ?? INK, opacity: p, marginRight: center ? size * 0.14 : size * 0.28, marginLeft: center ? size * 0.14 : 0, display: 'inline-block', transform: `translateY(${(1 - p) * 14}px)`}}>
              {text}
            </span>
          );
        })}
      </div>
    );
  }
  const p = out((t - l.at) / 0.22);
  const weight = l.k === 'big' || l.k === 'mid' ? 800 : 600;
  const color = l.c ?? (l.k === 'label' || l.k === 'small' ? DIM : INK);
  const sp = l.strike !== undefined ? out((t - l.strike) / 0.25) : 0;
  return (
    <div style={{...base, fontWeight: weight, color, opacity: p, transform: `translateY(${(1 - p) * 18}px) scale(${1 + (l.pop !== undefined ? 0.14 * Math.max(0, 1 - Math.abs(t - l.pop) / 0.22) : 0)})`}}>
      <span style={{position: 'relative', display: 'inline-block'}}>
        {l.text}
        {sp > 0 ? <span style={{position: 'absolute', left: '-2%', top: '52%', width: `${104 * sp}%`, height: Math.max(6, size * 0.07), background: INK, borderRadius: 4}} /> : null}
      </span>
    </div>
  );
};

const Phone: React.FC<{s: Screen; t: number; bt: number; x: number}> = ({s, t, bt, x}) => {
  if ('photo' in s) {
    const w = 620, h = 880;
    return (
      <div style={{position: 'absolute', left: x + PW / 2 - w / 2, top: 100, width: w, height: h, borderRadius: 28, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,.22)'}}>
        <Img src={staticFile(`road/${s.photo}`)} style={{width: w, height: h, objectFit: 'cover', objectPosition: s.pos ?? '50% 50%', transform: `scale(${(s.zoom ?? 1) * (1 + (s.push ? 0.012 * Math.max(0, t - bt) : 0))})`, transformOrigin: s.pos ?? '50% 50%'}} />
      </div>
    );
  }
  const isVid = s.src.endsWith('.mp4') && !(s.dur !== undefined && s.then && t - bt >= s.dur);
  const still = s.src.endsWith('.mp4') ? s.then ?? s.src : s.src;
  return (
    <div style={{position: 'absolute', left: x - 12, top: 28, width: PW, height: PH, boxSizing: 'content-box', borderRadius: 56, border: '12px solid #15171c', overflow: 'hidden', background: '#000', boxShadow: '0 30px 70px rgba(0,0,0,.26)'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1206, height: 2622, transform: `scale(${K})`, transformOrigin: '0 0'}}>
        {isVid ? (
          <Sequence from={Math.round(bt * 30)} layout="none">
            <OffthreadVideo src={staticFile(`road/${s.src}`)} muted startFrom={Math.round((s.play ?? 0) * 30)} playbackRate={s.rate ?? 1} style={{display: 'block', width: 1206, height: 2622}} />
          </Sequence>
        ) : (
          <Img src={staticFile(`road/${still}`)} style={{display: 'block', width: 1206, height: 2622}} />
        )}
        {(s.covers ?? []).map(([cx, cy, cw, ch, c], i) => (
          <div key={i} style={{position: 'absolute', left: cx, top: cy, width: cw, height: ch, background: c}} />
        ))}
        {(s.hl ?? []).map((h, i) => {
          if (t < h.at) return null;
          const p = out((t - h.at) / 0.25);
          const [bx, by, bw, bh] = h.box;
          const c = h.c ?? AMB;
          return h.strike ? (
            <div key={i} style={{position: 'absolute', left: bx, top: by + bh / 2 - 8, width: bw * p, height: 16, background: '#fff', borderRadius: 8}} />
          ) : (
            <div key={i} style={{position: 'absolute', left: bx, top: by, width: bw, height: bh, border: `${14}px solid ${c}`, borderRadius: 30, boxSizing: 'border-box', opacity: p, transform: `scale(${1.25 - 0.25 * p})`}} />
          );
        })}
      </div>
    </div>
  );
};

export const BeatView: React.FC<{beat: Beat; screen?: Screen; screenT: number; t: number; prevSide?: 'L' | 'R'}> = ({beat, screen, screenT, t, prevSide}) => {
  if (beat.end) {
    const e = t - beat.t;
    const p1 = out((e - 0.5) / 0.4), p2 = out((e - 0.9) / 0.4), pr = out((e - 0.2) / 1.6);
    const tile = (p: number, label: string, pulse: number): React.ReactNode => (
      <div style={{width: 700, opacity: p, transform: `translateY(${(1 - p) * 18}px)`}}>
        <div style={{width: 700, height: 394, borderRadius: 24, border: `8px solid ${pulse > 0 ? INK : '#aab1bd'}`, boxSizing: 'border-box', background: '#eef0f4', transform: `scale(${1 + 0.03 * pulse})`}} />
        <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 44, color: INK, marginTop: 18, textAlign: 'center'}}>{label}</div>
      </div>
    );
    const pulse = Math.max(0, 1 - Math.abs(e - 6.2) / 0.5);
    return (
      <AbsoluteFill style={{background: '#fff', alignItems: 'center'}}>
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 84, color: INK, marginTop: 50, letterSpacing: '-0.02em'}}>See you in the next one</div>
        <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 46, color: DIM, marginTop: 6, opacity: out((e - 1.2) / 0.4)}}>Episode 3: getting the investing going again</div>
        <div style={{display: 'flex', gap: 100, marginTop: 36}}>
          {tile(p1, 'Start with episode 1', 0)}
          {tile(p2, 'Watch next', pulse)}
        </div>
        <div style={{position: 'absolute', left: 260, top: 900, width: 1400}}>
          <div style={{width: 1400, height: 30, borderRadius: 8, background: '#eceef2'}}>
            <div style={{width: 1400 * 0.196 * pr, height: 30, borderRadius: 8, background: GRN}} />
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: 'Inter', fontWeight: 800, fontSize: 48, marginTop: 14}}>
            <span style={{color: GRN, opacity: out((e - 1.6) / 0.3)}}>
              about £19.5k <span style={{opacity: out((e - 2.6) / 0.3), fontWeight: 600, fontSize: 40}}>(+£1,000 this month)</span>
            </span>
            <span style={{color: INK}}>£100k</span>
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  const side = beat.side ?? 'R';
  const xOf = (sd: 'L' | 'R') => (sd === 'R' ? 1330 : 150);
  const phoneX = xOf(prevSide ?? side) + (xOf(side) - xOf(prevSide ?? side)) * out((t - beat.t) / 0.4);
  const colX = side === 'R' ? 200 : 770;
  const total = beat.lines.reduce((a, l) => a + heightOf(l), 0);
  const k = Math.min(1, 940 / total);
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      {screen ? <Phone s={screen} t={t} bt={screenT} x={phoneX} /> : null}
      <div style={{position: 'absolute', left: colX, top: 540 - (total * k) / 2, width: COLW, transform: `scale(${k})`, transformOrigin: '0 0', opacity: prevSide && prevSide !== side ? out((t - beat.t - 0.3) / 0.15) : 1}}>
        {beat.lines.map((l, i) => (
          <LineEl key={i} l={l} t={t} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// The same beat for a Short (1080 x 1920): the type on top, the whole phone under it, both centred. Kept clear of
// what YouTube draws over a Short: its header, the buttons down the right of the lower half, the title strip (a
// photo ends above it; the phone's own bottom rows may sit under it). With no phone the type takes the frame.
export const BeatViewTall: React.FC<{beat: Beat; screen?: Screen; screenT: number; t: number}> = ({beat, screen, screenT, t}) => {
  const total = beat.lines.reduce((a, l) => a + heightOf(l), 0);
  const k = Math.min(940 / COLW, (screen ? 395 : 1000) / total);
  const S = 0.95; // the phone ends at 84% of the frame, above the title strip
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <div style={{position: 'absolute', left: 540 - (COLW * k) / 2, top: (screen ? 385 : 800) - (total * k) / 2, width: COLW, textAlign: 'center', transform: `scale(${k})`, transformOrigin: '0 0'}}>
        {beat.lines.map((l, i) => (
          <LineEl key={i} l={l} t={t} center />
        ))}
      </div>
      {screen && 'photo' in screen ? (
        <div style={{position: 'absolute', left: 90, top: 650, width: 900, height: 900, borderRadius: 32, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,.22)'}}>
          <Img src={staticFile(`road/${screen.photo}`)} style={{width: 900, height: 900, objectFit: 'cover', objectPosition: screen.pos ?? '50% 50%', transform: `scale(${(screen.zoom ?? 1) * (1 + (screen.push ? 0.012 * Math.max(0, t - screenT) : 0))})`, transformOrigin: screen.pos ?? '50% 50%'}} />
        </div>
      ) : screen ? (
        <div style={{position: 'absolute', left: 540 - (PW * S) / 2, top: 615, width: PW, height: PH, transform: `scale(${S})`, transformOrigin: '0 0'}}>
          <Phone s={screen} t={t} bt={screenT} x={0} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
