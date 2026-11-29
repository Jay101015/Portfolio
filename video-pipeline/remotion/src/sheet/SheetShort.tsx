import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sheet} from './Sheet';
import '../fonts';

// A Short cut from a one-sheet video: the same moving chart, whole, in the middle of an upright frame; the Short's
// headline above it and the words he is saying below, a few at a time, the current one marked.
const INK = '#14213d';
const GREEN = '#1a8f55';
const PAPER = '#f7f4ea';
const MARK = '#ffd84d';

type Word = {w: string; s: number; e: number};
export type ShortProps = {from: number; to: number; title: string[]; green?: string; red?: string; words: Word[]; k?: number; ls?: number};

export const SheetShort: React.FC<ShortProps> = ({from, title, green, red, words, k: k0, ls}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = from + frame / fps;
  const k = k0 ?? 1080 / 1920; // how close the square chart box looks: 0.5625 shows the whole width, more crops the sides
  const side = 1080 / k;
  // captions: groups of up to four words, broken at a sentence end
  const groups: Word[][] = [];
  let g: Word[] = [];
  for (const wd of words) {
    g.push(wd);
    if (g.length >= 4 || /[.?!:]$/.test(wd.w) || (g.length >= 3 && /,$/.test(wd.w))) {
      groups.push(g);
      g = [];
    }
  }
  if (g.length) groups.push(g);
  const curI = groups.findIndex((gr, i) => (i === 0 || t >= gr[0].s - 0.08) && t < (groups[i + 1]?.[0].s ?? gr[gr.length - 1].e + 0.6) - 0.08);
  const cur = curI >= 0 ? groups[curI] : undefined;
  const popK = cur ? 0.93 + 0.07 * Math.min(1, Math.max(0, (t - (curI === 0 ? from : cur[0].s - 0.08)) / 0.1)) : 1;
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <div style={{position: 'absolute', left: 60, right: 180, top: 130, fontFamily: 'Fraunces', fontWeight: 900, fontSize: 84, lineHeight: 1.02, letterSpacing: -3, color: INK}}>
        {title.map((line, i) => (
          <div key={i} style={{color: red && line.includes(red) ? '#c8372d' : green && line.includes(green) ? GREEN : INK}}>{line}</div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, top: 400, width: 1080, height: 1080, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: side, height: side, transform: `scale(${k})`, transformOrigin: '0 0'}}>
          <Sequence from={-Math.round(from * fps)} layout="none">
            <Sheet W={side} H={side} ls={ls} />
          </Sequence>
        </div>
      </div>
      <div style={{position: 'absolute', left: 50, right: 170, top: 1350, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 72, lineHeight: 1.18, color: INK}}>
        <span style={{background: 'rgba(247,244,234,0.92)', padding: '10px 14px', borderRadius: 16, display: 'inline-block', transform: `scale(${popK})`}}>
        {cur?.map((wd, i) => (
          <span key={i} style={{background: t >= wd.s - 0.04 && t < wd.e + 0.06 ? MARK : 'transparent', padding: '0 8px', borderRadius: 8, display: 'inline-block', margin: '0 2px'}}>{wd.w}</span>
        ))}
        </span>
      </div>
    </AbsoluteFill>
  );
};
