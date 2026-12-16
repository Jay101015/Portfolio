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
  | {k: 'bar'; at: number; frac: number; c?: string}
  // rows: a small bar chart, one labelled bar per row, each growing from its own time with its figure counting up
  | {k: 'rows'; rows: {at: number; label: string; value: number; frac: number; c?: string; fmt?: 'k' | 'gbp' | 'm'; note?: string; grow?: number; plus?: boolean; gap?: {frac: number; at: number; text: string}}[]}
  // path: a price line drawn point by point, each point landing on its word (v is the value, x is 0 to 1 across)
  | {k: 'path'; max: number; pts: {at: number; x: number; v: number; label: string; c?: string; tag?: string}[]}
  // tiles: a grid of small squares (one per monthly payment) that empties from a given time
  | {k: 'tiles'; at: number; n: number; cols: number; wipe: number; dur: number}
  // count: one big figure that runs from one value to another (a pot growing, or falling)
  | {k: 'count'; at: number; from: number; to: number; run: number; dur: number; c?: string; c2?: string; fmt?: 'k' | 'gbp' | 'm'}
  // line: a time line with marks that land on their words
  | {k: 'line'; at: number; marks: {at: number; x: number; top: string; bottom?: string; c?: string}[]; fill?: {at: number; dur: number; c?: string}};
// phones: further screens inside the beat, each from its own time, so the phone can step with the words
// bare: no phone in this beat (a Short's type-only moment)
export const money = (v: number, fmt: 'k' | 'gbp' | 'm' = 'gbp') =>
  fmt === 'm' ? `£${(v / 1e6).toFixed(v >= 1e6 ? 2 : 2).replace(/\.?0+$/, '')}m` : fmt === 'k' ? `£${Math.round(v / 1000)}k` : `£${Math.round(v).toLocaleString('en-GB')}`;
export type Slot = '?' | 'name' | 'tick';
// strip: the three things across the top of the frame; to/at change a slot inside the beat
export type Strip = {s: Slot[]; to?: Slot[]; at?: number[]; tag?: {i: number; text: string; at: number}};
export type Outro = {title: string; sub: string; tiles: [string, string]; inside?: [string, string]};
export type Beat = {strip?: Strip; outro?: Outro; bare?: boolean; t: number; side?: 'L' | 'R'; phone?: Screen; phones?: [number, Screen][]; lines: Line[]; end?: boolean};

const out = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - p, 3));
const PH = 1000, PW = Math.round((PH * 1206) / 2622), K = PW / 1206;
const COLW = 1010;

const sizeOf = (l: Line) => {
  if (l.k === 'label' || l.k === 'small') return Math.min(54, COLW / (0.5 * l.text.length));
  if (l.k === 'mid') return Math.min(92, COLW / (0.56 * l.text.length));
  if (l.k === 'steps') return Math.min(l.cap ?? 92, COLW / (0.56 * l.parts.map((p) => p[1]).join('  ').length));
  if (l.k === 'big') return Math.min(250, COLW / (0.6 * l.text.length));
  if (l.k === 'count') return Math.min(250, COLW / (0.6 * money(Math.max(l.from, l.to), l.fmt).length));
  return 0;
};
const ROWH = 132;
const heightOf = (l: Line) =>
  l.k === 'bar' ? 86 : l.k === 'rows' ? ROWH * l.rows.length + 10 : l.k === 'line' ? 250 : l.k === 'path' ? 460 : l.k === 'tiles' ? Math.ceil(l.n / l.cols) * 40 + 20 : sizeOf(l) * (l.k === 'big' || l.k === 'count' ? 1.1 : 1.36);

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
  if (l.k === 'rows') {
    return (
      <div style={{height: heightOf(l), paddingTop: 6, width: center ? 1000 : undefined, margin: center ? '0 auto' : undefined, textAlign: 'left', boxSizing: 'border-box'}}>
        {l.rows.map((r, i) => {
          const p = out((t - r.at) / (r.grow ?? 0.9));
          const on = t >= r.at - 0.05;
          return (
            <div key={i} style={{height: ROWH, opacity: on ? 1 : 0}}>
              <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 40, lineHeight: '50px', color: DIM, whiteSpace: 'nowrap'}}>
                {r.label}
                {r.note ? <span style={{color: r.c ?? INK, fontWeight: 700, marginLeft: 18, opacity: out((t - r.at - (r.grow ?? 0.9)) / 0.3)}}>{r.note}</span> : null}
              </div>
              <div style={{display: 'flex', alignItems: 'center', height: 66}}>
                <div style={{width: Math.max(6, 700 * r.frac * p), height: 54, borderRadius: 10, background: r.c ?? INK}} />
                {r.gap ? (
                  <div style={{width: 700 * r.gap.frac, height: 54, marginLeft: 6, borderRadius: 10, boxSizing: 'border-box', border: `5px dashed ${AMB}`, background: `repeating-linear-gradient(135deg, #fff3d6 0 14px, #ffe2a3 14px 28px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 40, color: '#8a5a00', transform: `scale(${1 + 0.06 * Math.max(0, 1 - Math.abs(t - r.gap.at - 0.3) / 0.45)})`}}>
                    {r.gap.text}
                  </div>
                ) : null}
                <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 62, color: r.c ?? INK, marginLeft: 20, letterSpacing: '-0.02em', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{money(r.value * p, r.fmt)}{r.plus ? '+' : ''}</div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  if (l.k === 'path') {
    const W = 980, H = 330, y = (v: number) => 100 + H - (v / l.max) * H;
    return (
      <div style={{height: 460, width: W, margin: center ? '0 auto' : undefined, position: 'relative'}}>
        <div style={{position: 'absolute', left: 0, top: 100 + H, width: W, height: 4, background: '#e3e6ec'}} />
        <svg width={W} height={460} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {l.pts.slice(1).map((b, i) => {
            const a = l.pts[i];
            const from = Math.max(a.at, b.at - 1.2);
            const q = out((t - from) / Math.max(0.2, b.at - from));
            if (t < from) return null;
            const x1 = a.x * W, y1 = y(a.v), x2 = x1 + (b.x * W - x1) * q, y2 = y1 + (y(b.v) - y1) * q;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={b.v < a.v ? RED : GRN} strokeWidth={15} strokeLinecap="round" />;
          })}
        </svg>
        {l.pts.map((pt, i) => {
          const p = out((t - pt.at) / 0.2);
          const c = pt.c ?? INK;
          return (
            <div key={i} style={{position: 'absolute', left: pt.x * W - 150, top: y(pt.v) - 86, width: 300, textAlign: 'center', opacity: p}}>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 62, lineHeight: '62px', color: c, whiteSpace: 'nowrap', position: 'relative', left: i === 0 ? -120 : 0, top: i === 0 ? 68 : 0, transform: `scale(${1.3 - 0.3 * p})`}}>{pt.label}</div>
              <div style={{width: 28, height: 28, borderRadius: 14, background: c, margin: '10px auto 0', border: '5px solid #fff', boxSizing: 'border-box'}} />
              {pt.tag ? <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 40, color: '#fff', background: c, borderRadius: 10, padding: '0 16px', display: 'inline-block', marginTop: 8}}>{pt.tag}</div> : null}
            </div>
          );
        })}
      </div>
    );
  }
  if (l.k === 'tiles') {
    const rows = Math.ceil(l.n / l.cols);
    return (
      <div style={{height: rows * 40 + 20, width: l.cols * 40, margin: center ? '0 auto' : undefined, display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', opacity: out((t - l.at) / 0.3)}}>
        {Array.from({length: l.n}).map((_, i) => {
          const gone = t >= l.wipe + ((l.n - 1 - i) / l.n) * l.dur;
          return <div key={i} style={{width: 32, height: 32, margin: 4, borderRadius: 6, background: gone ? '#fbe3e3' : GRN, border: gone ? `2px solid ${RED}` : 'none', boxSizing: 'border-box'}} />;
        })}
      </div>
    );
  }
  if (l.k === 'line') {
    const W = 980;
    const f = l.fill ? out((t - l.fill.at) / l.fill.dur) : 0;
    return (
      <div style={{height: 250, width: W, margin: center ? '0 auto' : undefined, position: 'relative', opacity: out((t - l.at) / 0.3)}}>
        <div style={{position: 'absolute', left: 0, top: 120, width: W, height: 10, borderRadius: 5, background: '#e3e6ec'}} />
        {l.fill ? <div style={{position: 'absolute', left: 0, top: 120, width: W * f, height: 10, borderRadius: 5, background: l.fill.c ?? GRN}} /> : null}
        {l.marks.map((m, i) => {
          const p = out((t - m.at) / 0.25);
          return (
            <div key={i} style={{position: 'absolute', left: W * m.x - 150, top: 0, width: 300, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 12}px)`}}>
              <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 50, lineHeight: '100px', color: m.c ?? INK, whiteSpace: 'nowrap'}}>{m.top}</div>
              <div style={{width: 30, height: 30, borderRadius: 15, background: m.c ?? INK, margin: '10px auto 0', border: '5px solid #fff', boxSizing: 'border-box'}} />
              <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 36, lineHeight: '70px', color: DIM, whiteSpace: 'nowrap'}}>{m.bottom ?? ''}</div>
            </div>
          );
        })}
      </div>
    );
  }
  if (l.k === 'count') {
    const size = sizeOf(l);
    const q = out((t - l.run) / l.dur);
    const v = l.from + (l.to - l.from) * q;
    const p = out((t - l.at) / 0.22);
    return (
      <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: size, lineHeight: `${size * 1.1}px`, height: size * 1.1, whiteSpace: 'nowrap', letterSpacing: '-0.035em', color: q > 0.02 ? l.c2 ?? l.c ?? INK : l.c ?? INK, opacity: p, fontVariantNumeric: 'tabular-nums'}}>{money(v, l.fmt)}</div>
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
    const tile = (p: number, label: string, pulse: number, inside?: string): React.ReactNode => (
      <div style={{width: 700, opacity: p, transform: `translateY(${(1 - p) * 18}px)`}}>
        <div style={{width: 700, height: 394, borderRadius: 24, border: `8px solid ${pulse > 0 ? INK : '#aab1bd'}`, boxSizing: 'border-box', background: '#eef0f4', transform: `scale(${1 + 0.03 * pulse})`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 40, fontFamily: 'Inter', fontWeight: 800, fontSize: 56, lineHeight: 1.15, color: INK, letterSpacing: '-0.02em'}}>{inside ?? ''}</div>
        <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 44, color: INK, marginTop: 18, textAlign: 'center'}}>{label}</div>
      </div>
    );
    const pulse = Math.max(0, 1 - Math.abs(e - (beat.outro ? 4.2 : 6.2)) / 0.5);
    return (
      <AbsoluteFill style={{background: '#fff', alignItems: 'center'}}>
        <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 84, color: INK, marginTop: beat.outro ? 110 : 50, letterSpacing: '-0.02em'}}>{beat.outro?.title ?? 'See you in the next one'}</div>
        <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 46, color: DIM, marginTop: 6, opacity: out((e - 1.2) / 0.4)}}>{beat.outro?.sub ?? 'Episode 3: getting the investing going again'}</div>
        <div style={{display: 'flex', gap: 100, marginTop: beat.outro ? 60 : 36}}>
          {tile(p1, beat.outro?.tiles[0] ?? 'Start with episode 1', 0, beat.outro?.inside?.[0])}
          {tile(p2, beat.outro?.tiles[1] ?? 'Watch next', pulse, beat.outro?.inside?.[1])}
        </div>
        <div style={{position: 'absolute', left: 260, top: 900, width: 1400, display: beat.outro ? 'none' : 'block'}}>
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
  const st = beat.strip && !screen ? beat.strip : undefined;
  const k = Math.min(screen ? 1 : 1.5, (screen ? 940 : st ? 740 : 900) / total);
  const NAMES = ['They invested it', 'They filled it', 'They left it alone'];
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      {screen ? <Phone s={screen} t={t} bt={screenT} x={phoneX} /> : null}
      {st ? (
        <div style={{position: 'absolute', left: 160, top: 40, width: 1600, display: 'flex', gap: 30}}>
          {st.s.map((s0, i) => {
            const sw = st.to && st.at && t >= st.at[i] ? out((t - st.at[i]) / 0.25) : 0;
            const sl = sw > 0 ? st.to![i] : s0;
            const tick = sl === 'tick';
            const live = sl === '?' && st.s.concat(st.to && st.at ? st.to.filter((_, n) => t >= st.at![n] && false) : []).indexOf('?') === i;
            return (
              <div key={i} style={{flex: 1, height: 112, borderRadius: 20, boxSizing: 'border-box', border: `${live ? 6 : 4}px solid ${tick ? GRN : sl === 'name' || live ? INK : '#c9ced8'}`, background: tick ? '#e8f6ee' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 52, color: tick ? GRN : sl === 'name' || live ? INK : '#9aa1ad', transform: `scale(${1 + 0.08 * Math.max(0, 1 - Math.abs(sw - 0.5) * 2) * (sw > 0 && sw < 1 ? 1 : 0)})`, position: 'relative'}}>
                {sl === '?' ? `${i + 1}.  ?` : `${tick ? '✓ ' : `${i + 1}. `}${NAMES[i]}`}
                {st.tag && st.tag.i === i && t >= st.tag.at ? <div style={{position: 'absolute', right: -10, top: -22, padding: '2px 16px', borderRadius: 12, background: RED, color: '#fff', fontSize: 32, fontWeight: 800, opacity: out((t - st.tag.at) / 0.2)}}>{st.tag.text}</div> : null}
              </div>
            );
          })}
        </div>
      ) : null}
      <div style={{position: 'absolute', left: screen ? colX : 960 - (COLW * k) / 2, top: (st ? 610 : 540) - (total * k) / 2, width: COLW, textAlign: screen ? 'left' : 'center', transform: `scale(${k})`, transformOrigin: '0 0', opacity: screen && prevSide && prevSide !== side ? out((t - beat.t - 0.3) / 0.15) : 1}}>
        {beat.lines.map((l, i) => (
          <LineEl key={i} l={l} t={t} center={!screen} />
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
