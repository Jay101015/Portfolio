// The voice clock. Every beat in this video is cued on a word of the real voice, never on a guessed second.
// Word times: projects/cash-vs-invested/words.json ({w, s, e} in seconds; the voice is final and 528.8 s long).
import words from '../../../../projects/cash-vs-invested/words.json';
import {SCRIPT} from './script';

export const FPS = 30;
type Word = {w: string; s: number; e: number};

/** One spoken token: lower case, no punctuation. Hyphenated words are split ("forty-two" is two tokens), so a
 *  phrase can be written either way. The script's "S&P" is said "S and P" and "FCA" is said "F C A". */
const tokens = (s: string): string[] =>
  s
    .replace(/S&P/g, 'S and P')
    .replace(/FCA/g, 'F C A')
    .replace(/’/g, "'")
    .toLowerCase()
    .split(/[\s\-–—]+/)
    .map((t) => t.replace(/[^a-z0-9']/g, ''))
    .filter(Boolean);

// the voice as a flat list of tokens; the parts of a hyphenated word share its time in proportion to their length
const VOICE: {t: string; s: number; e: number}[] = [];
for (const w of words as Word[]) {
  const ts = tokens(w.w);
  const total = ts.reduce((n, t) => n + t.length, 0) || 1;
  let a = w.s;
  for (const t of ts) {
    const b = a + ((w.e - w.s) * t.length) / total;
    VOICE.push({t, s: a, e: b});
    a = b;
  }
}

const find = (phrase: string, nth: number, from = 0): number => {
  const q = tokens(phrase);
  if (!q.length) throw new Error(`time.ts: empty phrase "${phrase}"`);
  if (q.some((t) => /^[0-9]+$/.test(t))) throw new Error(`time.ts: "${phrase}" has digits in it. Write the phrase the way it is spoken ("forty two", not "42").`);
  let seen = 0;
  for (let i = from; i + q.length <= VOICE.length; i++) {
    if (q.every((t, j) => VOICE[i + j].t === t)) {
      seen += 1;
      if (seen === nth) return i;
    }
  }
  throw new Error(seen ? `time.ts: the voice says "${phrase}" only ${seen} time${seen === 1 ? '' : 's'}, not ${nth}` : `time.ts: the voice never says "${phrase}". Check the spelling against script.md (numbers are spoken words; "S&P" is "S and P").`);
};

/** Seconds at which the nth time the voice says `phrase` starts (or ends, with atEnd). */
export const T = (phrase: string, nth = 1, atEnd = false): number => {
  const i = find(phrase, nth);
  return atEnd ? VOICE[i + tokens(phrase).length - 1].e : VOICE[i].s;
};
/** The FRAME (30 fps, absolute video frame) at which the nth time the voice says `phrase` starts (or, with atEnd,
 *  the frame its last word ends). Case and punctuation are ignored. It throws, naming the phrase, if the voice does
 *  not say it that many times: a typo can never silently land on frame 0.
 *    F('a hundred and eleven grand')        first time it is said
 *    F('cash looks smart', 2)               second time
 *    F('three hundred', 1, true)            the frame the phrase ENDS (for a figure that settles on the word) */
export const F = (phrase: string, nth = 1, atEnd = false): number => Math.round(T(phrase, nth, atEnd) * FPS);
/** how many times the voice says a phrase (to pick the right nth) */
export const said = (phrase: string): number => {
  const q = tokens(phrase);
  let n = 0;
  for (let i = 0; i + q.length <= VOICE.length; i++) if (q.every((t, j) => VOICE[i + j].t === t)) n += 1;
  return n;
};

/** the last frame of the video + 1: the composition's length */
export const END = Math.ceil((words as Word[])[(words as Word[]).length - 1].e * FPS);

/** SCENE[n] = the frame scene n of the script starts (n = 1..44), found by matching each scene's opening words
 *  against the voice, in order. SCENE[45] = END, so scene n always runs SCENE[n] to SCENE[n + 1]. */
export const SCENE: number[] = (() => {
  const out: number[] = [0];
  let from = 0;
  SCRIPT.forEach((sc, n) => {
    const q = tokens(sc.text).slice(0, 6).join(' ');
    let i: number;
    try {
      i = find(q, 1, from);
    } catch {
      throw new Error(`time.ts: scene ${n + 1} ("${q} ...") was not found in the voice after scene ${n}`);
    }
    out.push(Math.round(VOICE[i].s * FPS));
    from = i + 1;
  });
  out.push(END);
  return out;
})();
export const SCENES = SCRIPT.length;
/** which scene (1..44) a frame is in */
export const sceneAt = (f: number): number => {
  let n = 1;
  while (n < SCENES && f >= SCENE[n + 1]) n += 1;
  return n;
};

/** The eight sections the build is split into: [first scene, last scene], and their frame ranges [from, to). */
export const SECTION_SCENES: [number, number][] = [[1, 3], [4, 8], [9, 11], [12, 16], [17, 22], [23, 28], [29, 35], [36, 44]];
export const SECTIONS: {id: string; scenes: [number, number]; from: number; to: number}[] = SECTION_SCENES.map(([a, b], i) => ({id: `S${i + 1}`, scenes: [a, b], from: SCENE[a], to: SCENE[b + 1]}));
/** which section (0..7) a frame is in */
export const sectionAt = (f: number): number => {
  let i = 0;
  while (i < SECTIONS.length - 1 && f >= SECTIONS[i].to) i += 1;
  return i;
};
/** m:ss.s of a frame, for labels and logs */
export const clock = (f: number) => `${Math.floor(f / FPS / 60)}:${((f / FPS) % 60).toFixed(1).padStart(4, '0')}`;

/** One beat of a section's own cue list: 'phrase', or ['phrase', nth, atEnd, ofs] (nth saying, the END of the
 *  phrase, frames added), or a plain absolute frame. */
export type Beat = string | number | [string, number?, boolean?, number?];
/** A SECTION'S OWN CUE LIST. The world's cue table (Timeline.ts) belongs to the kit; a section's figures, labels
 *  and cuts are cued here, in the section's own file, so eight sections never edit one table:
 *    const C = beats(3, {fall: 'down three percent', gone: ['pounds gone', 1, true], safe: ['at least yours is safe', 1, false, -4]});
 *    ... lock={C.gone}
 *  Each beat becomes an absolute frame. It throws, naming the beat, if the phrase is not said (that many times) or
 *  the frame lands outside section `n` (1 to 8), so a typo or the wrong nth is caught in your section and nowhere else. */
export const beats = <K extends string>(n: number, list: Record<K, Beat>): Record<K, number> => {
  const sec = SECTIONS[n - 1];
  if (!sec) throw new Error(`time.ts: beats(${n}, ...): sections are numbered 1 to ${SECTIONS.length}`);
  const out = {} as Record<K, number>;
  for (const k of Object.keys(list) as K[]) {
    const b = list[k];
    let f: number;
    try {
      f = typeof b === 'number' ? b : typeof b === 'string' ? F(b) : F(b[0], b[1] ?? 1, b[2] ?? false) + (b[3] ?? 0);
    } catch (e) {
      throw new Error(`S${n} beat "${k}": ${(e as Error).message}`);
    }
    if (f < sec.from || f >= sec.to) throw new Error(`time.ts: S${n} beat "${k}" lands on frame ${f}, outside S${n} (${sec.from} to ${sec.to - 1}). Check the phrase and its nth.`);
    out[k] = f;
  }
  return out;
};
