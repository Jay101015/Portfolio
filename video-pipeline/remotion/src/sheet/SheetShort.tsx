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
export type ShortProps = {from: number; to: number; title: string[]; green?: string; words: Word[]};

export const SheetShort: React.FC<ShortProps> = ({from, title, green, words}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = from + frame / fps;
  const k = 1080 / 1920;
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
  const cur = groups.find((gr, i) => t >= gr[0].s - 0.08 && t < (groups[i + 1]?.[0].s ?? gr[gr.length - 1].e + 0.6) - 0.08);
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <div style={{position: 'absolute', left: 60, right: 60, top: 250, fontFamily: 'Fraunces', fontWeight: 900, fontSize: 104, lineHeight: 1.02, letterSpacing: -3, color: INK}}>
        {title.map((line, i) => (
          <div key={i} style={{color: green && line.includes(green) ? GREEN : INK}}>{line}</div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, top: 640, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0', overflow: 'hidden'}}>
        <Sequence from={-Math.round(from * fps)} layout="none">
          <Sheet W={1920} H={1080} />
        </Sequence>
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 1300, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 76, lineHeight: 1.18, color: INK}}>
        {cur?.map((wd, i) => (
          <span key={i} style={{background: t >= wd.s - 0.04 && t < wd.e + 0.06 ? MARK : 'transparent', padding: '0 8px', borderRadius: 8, display: 'inline-block', margin: '0 2px'}}>{wd.w}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
