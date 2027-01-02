# cashvs: the kit for "£100,000 in Cash vs £100,000 Invested: 10 Years Later"

Cut paper: layered shapes, no outlines, short soft shadows, a faint grain, the brand palette only. One table, two
towers of bundles (cash = blue, invested = green), a year counter and a stamp card. 1920x1080, 30 fps, 15,864 frames.

Compositions: `CashVs` (the video, `Main.tsx`) and `CashVsKit` (a 20 s tour of every part, `KitDemo.tsx`: read it,
it is the worked example for everything below). **Read "Traps" before you start.**

## Your section

`sections/S1.tsx` to `S8.tsx`. Replace your file and nothing else. It exports a component with no props;
**`useCurrentFrame()` inside it is the absolute frame of the whole video** (Main uses no `<Sequence>`), so cue with
`F('phrase')` and never subtract your start. Your frames are `SECTIONS[n - 1].from` up to `.to`.

| S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 |
|---|---|---|---|---|---|---|---|
| scenes 1-3 | 4-8 | 9-11 | 12-16 | 17-22 | 23-28 | 29-35 | 36-44 |

## Time (`time.ts`)

- `F(phrase, nth = 1, atEnd = false)`: the frame the nth saying of a phrase starts (or ends). Case and punctuation
  are ignored; write numbers as words ("a hundred and eleven thousand"), "S and P", "F C A". It throws, naming the
  phrase, if the voice never says it. `T()` is the same in seconds; `said(phrase)` counts the sayings.
- `beats(n, {name: 'phrase' | frame | ['phrase', nth, atEnd, ofs]})`: **your section's own cue list.** Put one at
  the top of your file (`const B = beats(3, {fall: 'down three percent', gone: ['pounds gone', 1, true]})`) and
  use `B.fall`, `B.gone`. It throws, naming the beat, if a phrase is not said inside section n.
- `SCENE[n]`: first frame of scene n (1 to 44; `SCENE[45]` = `END`). `SECTIONS`, `sectionAt(f)`, `sceneAt(f)`, `END`.
- From a shell: `tools/state.sh --f "cash looks smart" 2`, `tools/state.sh --scenes`, `tools/state.sh --cues`.

## The world (`Timeline.ts`, `World.tsx`)

The cue table at the top of `Timeline.ts` says what the world is on every frame: the year, each tower's pounds
(heights are honest: one bundle = £10,000, a part bundle is a thinner sliver), the stamp card. Scenes 1-3 show the
end result first; at scene 4 the world cuts back to 1 January 2017. **The table belongs to the kit: sections do not
edit it** (see Traps 2). To show the world differently for a moment, pass your own `state`.

```tsx
const B = beats(2, {locks: ['eight hundred', 1, true]});
export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const camOf = (g: number) => camDrift(twoShot(g), g);   // the camera as a FUNCTION of the frame
  const cam = camOf(f);
  const w = worldAt(f, skyOf(cam));                       // year, cash, invested, card, counter, shake
  const top = P(w.invested.top.x, w.invested.top.y - BD, cam);   // a world point, in screen pixels
  return <World frame={f} camera={camOf} state={w} screen={<Figure x={top.x} y={top.y - 50} size={110} to="£111,800" f={f} lock={B.locks} tone="gain" />} />;
};
```

- `worldAt(f)` gives `{year, cash, invested, card: {at, stamps, down}, counter, shake, since}`. A tower has
  `height` (what stands on this frame), `top` (rides smoothly over every landing and loss: hang labels from it),
  `placed`, `flying`, `changes`, and `pounds` / `poundsFrom` / `progress` (Traps 6).
- `<World frame camera? cuts? state? show? far? behind? world? screen? top? labels? />`. Layers, back to front:
  wall, `behind` (world units), counter and card, **bundles a tower has lost** (they leave off the back of the
  tower and drop behind the table's far edge), table, towers and tent cards, `world` (world units), `screen`
  (screen pixels: figures and labels), bundles still falling in (they pass in front of your labels), `top`.
- `show={{cash, invested, tents, counter, card, table, wall, shake}}`: everything is on unless its flag is false.
- Override the state by passing your own: `state={{...w, year: 2017}}`, or freeze a tower with
  `state={{...worldAt(f), cash: worldAt(g).cash}}`. For a world of your own (a "what if" table), build one with
  `makeTimeline(cues)` and pass `tl.at(f, skyOf(cam))`; KitDemo does exactly this.
- `far={0.34}` pushes the world back (paler, a touch soft) when a prop stands in front of it.
- The counter and the card sit on the wall between the towers and grow as the camera pulls back (their smallest
  type is 42 px on screen in the wide shot). World throws if either comes within 48 screen px of a tower you show.
  Where they are at a scale: `nailAt(s)`, `counterK(s)`, `cardAt(s)`, `cardK(s)`, `tentK(s)`, `tentY(s)` (`kit.ts`).

## Camera (`kit.ts`)

A camera is `{x, y, s}`: the world point in the middle of the frame, and a scale. **It may hold, drift or pull back.
It never pushes in: a closer look is a cut.**

- **Pass the camera to World as a function of the frame**, `camera={(g) => camDrift(twoShot(g), g)}`, and list the
  frames you cut on in `cuts={[...]}`. World then works the camera out for this frame and the one before and
  **throws if the scale rises on a frame that is not a cut** (your cuts, a section start, a world reset). A plain
  `Cam` value still draws but nothing checks it as you work; `tools/check.sh frames S3` lists its rises.
- `twoShot(f)`: both towers, 1.85 in 2017 down to 1.0 at the end. `solo('cash' | 'invested', f, {since: CUT})`: a
  close shot of one tower. Cut to it and pass the frame of the cut as `since` (Traps 3).
- `camFix(s, wx, wy, sx, sy)` (put a world point at a screen point), `camMove(a, b, p)` (a pull-back; throws if b
  is closer than a), `camDrift(cam, f)` (so a hold is never frozen), `P(wx, wy, cam)`, `keepX/keepY`.
- World passes every camera through the edge guard, so the frame never leaves the painted world.
- World constants: `CASHX` 500, `INVX` 1210, `MIDX`, `BASE` (the towers' feet), `TABLE_TOP`, `BW`, `BH`, `BD`,
  `CLOSE` 1.85, `WIDE` 1.

## Figures and type

- `<Figure x y size to from? f lock? at? out? tone? prefix? swipe? anchor? spinFrom? />` (`Wheels.tsx`): odometer
  columns. `to` is the figure exactly as the voice says it; `lock` is the frame the last column locks (cue it on
  the END of the spoken figure). **It brings its own entrance and exit:** from frame `at` (default: just before
  the roll) the prefix tab flips down and the highlighter is drawn, then the characters rise into their windows
  already rolling; with `from`, the old figure rises first, stands, then rolls. From frame `out` they sink away.
  With neither `lock` nor `at` it has always been there: only for a figure on screen from the first frame of a
  shot you cut to. `tone` is `neutral` (navy), `gain` (green ink) or `loss` (red: a loss or a fee, nothing else).
  `prefix` is the handwritten word on a tab ("about", "just under", "nearly"). `figWidth(s, size)` is exact.
- **A loss carries no minus sign.** It is red and carries the voice's own word on a `prefix` or a `Tab` ("gone",
  "down", "falls nearly"). `tools/said.py` fails a printed minus.
- `<Txt x y size face? fill? anchor?>`: all type is drawn from outlines. Faces: `i8` (heavy), `i7` (bold), `cb`
  (handwriting). `tw(face, s, size)` measures it. `<Tab>` is a word on a taped slip (`up` flips it down from its
  tape); `<Swipe>` a highlighter stroke.

## Props (`Props.tsx`; each has a one-line example above it)

- **`Hold`**: something that arrives on `from`, holds, and leaves on `to` by a paper verb, `by` (and `exit`, if it
  leaves another way): `slide` (in from off the frame, back the way it came), `string` (drops in on a string,
  swings once, is lifted out), `flip` (stands up from flat, about its foot), `draw` (written on left to right
  inside `box`, wiped off right to left), `own` (the children bring their own: `<Figure at out>`). 7 frames each
  way; nothing scales up from a point and nothing fades. **With `by="own"` Hold throws if a child has no `at`,
  `lock` or `p` prop**: that is how a pop-in is caught.
- `TentCard`, `VsDisc`, `StandCard` (a big card standing on the table; `up` stands it up), `PriceTag` (on a
  string, a damped pendulum), `Glass` (takes a tower and its real value and punches the top out bundle by bundle;
  the lens shows the wall, table and tower beneath it, enlarged, under a light blue tint; `GlassRim` alone;
  `through()` maps a point through the lens; `drainFrames()`), `Phone` (children are the screen, in
  `phoneScreen()` units; the screen is light), `Stamp` (arrives on an arc with a gathering shadow), `StampCard`
  (flips down from its tape; a year is printed by the hit), `Arrow`, `Rule`, `Bracket`, `Ring` (all drawn on with
  `p`), `CardRow` (cards flip down one by one).
- `FlapCounter` (`Flap.tsx`), `Bundle`, `Tower`, `Hollow`, `Loose` (`Bundle.tsx`). Colours, tints, `lift()`
  shadows, `cut()` hand-cut edges, easings and the seeded `rnd()` are in `kit.ts`; figures from the research are
  typed constants in `data.ts`.

## Traps

1. **The counter and the towers.** The counter flaps when the voice names a year; each tower takes that year's
   closing figure when the voice gives it, so between the two a tower is one year-end behind the counter (cash is
   for most of 2020). Where the voice gives no figure (invested in 2023 and 2024, cash in 2025 and 2026) the tower
   takes it with the flap. Scenes 23-24 therefore show 2023 over £197,806 and 2024 over £238,930, never over the
   end-2022 tower. Check what you are standing on before you print anything: `tools/state.sh <frame>`.
2. **The cue table is the kit's.** The towers are continuous, so moving one row changes the world the next section
   opens on, and a misspelt phrase stops the whole video rendering. Your beats go in your own `beats()` list. If a
   world beat is wrong for you, ask the kit's owner; `tools/state.sh --check` fails if any section's opening or
   closing world has moved from `tools/handoff.json`.
3. **`solo()` is a shot you cut to.** Pass the frame of the cut: `solo('invested', g, {since: CUT})` with
   `cuts={[CUT]}`. It is fitted to the tallest the tower has stood since then, so when the tower sheds (2018, the
   2020 crash, 2022, the fee) the camera holds instead of creeping in. Never ease from the two-shot into it.
4. **Nothing pops in.** A `Figure` needs `lock` or `at`; anything else goes in a `Hold` with a verb. Do not scale
   things up from a point and do not fade them.
5. **A rolling figure needs its band clear.** While it rolls, glyphs fill from 0.8 x size above the baseline to
   0.08 below (0.26 for commas), plus a smear of up to 0.3 x size. Keep other type one glyph height away from a
   figure that rolls; put a `prefix` tab above it, not beside it.
6. **`pounds` is not for printing.** It is the figure the tower is at or on its way to: the old value until the
   cue, the new one from the cue's frame (`poundsFrom` is the other one, `progress` runs 0 to 1 between them). It
   is never an in-between number, and it is not a figure the voice has necessarily said. `counter.p` stays 0 to 1.
   Print only what the voice says, as a string, through `Figure`.
7. **Where figures go in the wide shot.** From 2024 on the two-shot is wide (scale about 1) and the middle of the
   frame is full. Figures go in the zones below, never between the towers, and nothing is smaller than 42 px.
   Bundles rain down the lane above a tower while it grows and pass in front of type there.

![the wide shot: where figures go](wide-shot.jpg)

## Tools (`tools/`; Python runs as `python3 -I`)

```sh
tools/check.sh kit                                    # the kit's own tests (4 s): no camera pushes in, no jolt in a top ride,
                                                      # no crisp wrong digit in a roll, pounds and counter.p honest
tools/check.sh frames S3                              # draws every frame of your section without a browser (seconds): lists
                                                      # every frame that throws and every rise in camera scale that is not a cut
tools/state.sh --check                                # the world at every section boundary against tools/handoff.json
python3 -I tools/said.py sections/S3.tsx              # THE GATE for rule 1: fails on a figure the voice does not say in
                                                      # your scenes, and on a printed minus sign
tools/render.sh CashVs 2291 3413                      # bundle to a new numbered folder, render that range (muted, crf 18)
BUNDLE=<that folder> tools/render.sh CashVs 2291 2400 # the same bundle again, another range
python3 -I tools/strip.py <bundle> CashVs strip.jpg --every 15 --first 2291 --last 3413   # contact sheet of your section
python3 -I tools/strip.py <bundle> CashVs land.jpg --frames 2740 2741 2742 2743            # consecutive frames
python3 -I tools/strip.py <bundle> CashVs roll.jpg --frames 2740 2741 --scale 1 --crop 1280 150 640 280   # a close look
python3 -I tools/strip.py <bundle> CashVs world.jpg --scenes 9 10 11 --world               # scene starts + world state
python3 -I tools/still.py out.mp4                     # frozen stretches (there should be none)
python3 -I tools/cent.py out.mp4 x0 y0 x1 y1 f0 f1    # sub-pixel path of something dark: spots 1 px steps
tools/state.sh 2291 3035                              # the world on those frames, no render
```

Run `check.sh frames`, `said.py` and `state.sh --check` before you hand a section in: all three exit non-zero on a
failure. `strip.py` renders a whole sheet in one browser. `render.sh` prints the bundle folder, the mp4 and the
speed. Bundles and videos go to the folder in the environment variable `CASHVS_BUILD`
(`export CASHVS_BUILD=/path/to/a/scratch/folder`); without it, to the folder named on the first line of
`tools/.build-dir` (a local file, ignored by git), else to `cashvs-build` in the system's temporary folder.
`tools/glyphs.py` and `tools/scenes.py` regenerate `glyphs.ts` and `script.ts`; `check.sh handoff --update`
rewrites `tools/handoff.json` (the kit's owner only).

Measured speed: full size, `--concurrency=4`, 90 frames, start-up included: 7.2 frames a second on the close
two-shot, 7.1 on the wide shot with a loss in the air, 7.2 with bundles raining; the 600-frame tour runs at 6.8.
`npx tsc --noEmit -p .` is clean for this folder.

## The rules

1. No figure on screen that the voice does not say, printed the way it is said ("about £111,000", "just under
   £300,000", "nearly 42%"). `tools/said.py` is the gate.
2. Red only for a loss or a fee, and no minus signs. Palette only: navy `#041B3C`, board `#F8F9F8`, arrow green
   `#01C77B`, green ink `#0B8F58` (gains written as figures), loss red `#D7263D`, highlighter `#FFE86B`, slate
   `#6B7A99`, chart blue `#2E6FE8`, and tints of these. Cash is blue, invested is green.
3. The camera never pushes in or zooms in. Hold, drift, pull back, or cut.
4. No people, faces or drawn characters. No real bank, fund or brand names or logos; no real banknote design. No
   photos or stock footage. Nothing dark, nothing "blown up". No decade line chart.
5. No captions of the spoken sentence. No sound effects, and nothing that implies a sound beyond the 2-frame shake
   (5 px, inside the 6 px allowed) that the world already gives an impact.
6. No intro of a name or channel, no logo sting, no "watch next", no end screen, no "thanks for watching".
7. Nothing about the presenter's own pension, partner, balances or holdings.
8. Text never touches or crosses the frame edge (keep `SAFE` = 48 px) and never overlaps other text or an object at
   rest. Nothing smaller than 42 px. Bundles in the air may pass in front of a label: time your labels round the
   world's beats (`tools/state.sh --cues`).
9. Every frame has something alive (`drift()`, `camDrift()`, the pendulum's idle swing), but motion must mean
   something. Nothing pops in, fades or scales up from a point. No `Math.random()`, no dates: use `rnd(seed, i)`.
10. This folder is public: no secrets, no personal data.
