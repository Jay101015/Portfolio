import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';

// Sample 4 of episode 2's opening: his real app recording is the picture. The camera sits inside the recording,
// and the only things added are marker strokes and a few handwritten words, as if he drew on the screen.

const out = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - p, 3));
const io = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const VW = 1206, VH = 2622;
const HAND = 'Caveat Brush';
const RED = '#ff5a52', YEL = '#ffd84d', GRN = '#5fe0a0', INK = '#f4f1e8';

// a stroke that draws itself on
const Stroke: React.FC<{d: string; t: number; at: number; dur?: number; color: string; w?: number; len?: number}> = ({d, t, at, dur = 0.45, color, w = 9, len = 2000}) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - out((t - at) / dur))} opacity={t < at ? 0 : 0.95} filter="url(#rough)" />
);
const Hand: React.FC<{t: number; at: number; x: number; y: number; size: number; color?: string; rot?: number; children: React.ReactNode}> = ({t, at, x, y, size, color = INK, rot = -2, children}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: HAND, fontSize: size, lineHeight: 1, color, whiteSpace: 'nowrap', transform: `rotate(${rot}deg)`, clipPath: `inset(-20% ${100 - 100 * out((t - at) / 0.5)}% -20% 0)`, textShadow: '0 4px 24px rgba(0,0,0,0.85)'}}>{children}</div>
);

export const RoadReal: React.FC = () => {
  const f = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const t = f / fps;
  // camera inside the recording: close on the balance and chart, then back to the whole phone on the left
  const p = io((t - 6.0) / 0.9);
  const A = {k: 1.592, x: 0, y: -760 * 1.592};
  const B = {k: 1000 / VH, x: 150, y: 40};
  const k = Math.exp(Math.log(A.k) + (Math.log(B.k) - Math.log(A.k)) * p);
  const x = A.x + (B.x - A.x) * p;
  const y = A.y + (B.y - A.y) * p;
  const drift = 1 + 0.03 * Math.min(1, t / 6) * (1 - p);
  const close = 1 - p;
  const RX = 760;
  return (
    <AbsoluteFill style={{background: '#0a0f1c', overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="rough" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="5" />
        </filter>
      </svg>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${drift})`, transformOrigin: '30% 40%'}}>
        <div style={{position: 'absolute', left: x, top: y, width: VW * k, height: VH * k, borderRadius: 60 * p, overflow: 'hidden', boxShadow: p > 0.5 ? '0 30px 90px rgba(0,0,0,0.6)' : 'none', border: p > 0.5 ? '6px solid #2a3550' : 'none'}}>
          <OffthreadVideo src={staticFile('road/crypto.mp4')} muted playbackRate={0.8} style={{width: '100%', height: '100%'}} />
        </div>
        {/* marker on the real numbers, while the camera is close */}
        {close > 0.5 ? (
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: (close - 0.5) * 2}}>
            <Stroke t={t} at={0.9} color={RED} d="M70,236 C200,228 420,244 640,232" w={11} />
            <Stroke t={t} at={2.5} dur={0.6} color={YEL} d="M880,485 C860,420 1010,395 1130,410 C1250,425 1260,520 1140,545 C1010,570 870,550 885,470" />
            <Stroke t={t} at={3.0} dur={0.5} color={YEL} d="M1265,470 C1420,430 1560,560 1790,700" w={8} />
            <Stroke t={t} at={3.4} dur={0.2} color={YEL} d="M1730,640 L1795,702 L1705,715" w={8} />
          </svg>
        ) : null}
        {close > 0.5 ? (
          <div style={{opacity: (close - 0.5) * 2}}>
            <Hand t={t} at={1.1} x={880} y={70} size={215} color={RED} rot={-4}>
              down 35%
            </Hand>
            <Hand t={t} at={4.2} x={120} y={800} size={210} rot={-2}>
              and I did <span style={{color: YEL}}>nothing.</span>
            </Hand>
          </div>
        ) : null}
      </div>
      {/* beside the phone: only handwriting */}
      {t > 6.5 && t < 9.6 ? (
        <>
          <Hand t={t} at={6.7} x={RX} y={250} size={330} color={GRN} rot={-2}>
            £19,600
          </Hand>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <Stroke t={t} at={8.0} dur={0.8} color="#56617c" d={`M${RX},660 C${RX + 300},648 ${RX + 700},672 ${RX + 1060},658`} w={10} />
            <Stroke t={t} at={8.3} dur={0.4} color={GRN} d={`M${RX},660 C${RX + 70},655 ${RX + 140},663 ${RX + 208},657`} w={26} />
          </svg>
          <Hand t={t} at={8.5} x={RX + 760} y={700} size={110} rot={-1}>
            £100,000
          </Hand>
          <Hand t={t} at={7.0} x={RX} y={700} size={84} color="#9aa6c0" rot={-1}>
            so far
          </Hand>
        </>
      ) : null}
      {t >= 9.6 ? (
        <>
          <Hand t={t} at={9.9} x={RX} y={170} size={100} color="#9aa6c0" rot={-1}>
            everything I’m down
          </Hand>
          <Hand t={t} at={10.4} x={RX + 520} y={290} size={190} color={RED} rot={-2}>
            −£545
          </Hand>
          <Hand t={t} at={11.8} x={RX} y={560} size={100} color="#9aa6c0" rot={-1}>
            one thing I did on payday
          </Hand>
          <Hand t={t} at={15.5} x={RX + 920} y={660} size={230} color={GRN} rot={3}>
            ?
          </Hand>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <Stroke t={t} at={10.2} dur={0.6} color={RED} d={`M${RX + 8},390 C${RX + 150},380 ${RX + 330},402 ${RX + 470},388`} w={70} />
            <Stroke t={t} at={12.2} dur={1.0} color={GRN} d={`M${RX + 8},780 C${RX + 260},766 ${RX + 600},796 ${RX + 860},778`} w={70} />
          </svg>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
