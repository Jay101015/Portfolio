# cashvs: the kit for "£100,000 in Cash vs £100,000 Invested: 10 Years Later"

Cut paper: layered shapes, no outlines, short soft shadows, a faint grain, the brand palette only. One table, two
towers of bundles (cash = blue, invested = green), a year counter, a stamp card and a disc. 1920x1080, 30 fps,
15,864 frames.

Compositions: `CashVs` (the video, `Main.tsx`) and `CashVsKit` (a 32 s tour of every part, `KitDemo.tsx`: read it,
it is the worked example for everything below). **Read "Traps" before you start.** The director's plan has a block
headed KIT AMENDMENTS: it lists, by section and time, every place where the plan's tables and this kit differ and
which one to build to.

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
(heights are honest: one bundle = £10,000, a part bundle is a thinner sliver), the stamp card, the disc. Scenes 1-3
show the end result first; at scene 4 the world cuts back and REWINDS (it opens on 2026 and the final towers, the
counter flaps back and the bundles lift off, and "2017" lands on "seventeen"); at scene 44 it is the opening frame
again: two ten-bundle towers, four blank flaps, the disc turning from "vs" to "or". **The table belongs to the
kit: sections do not edit it** (see Traps 2). To show the world differently for a moment, pass your own `state`.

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

- `worldAt(f)` gives `{year, cash, invested, card: {at, off, stamps, down}, disc, counter, shake, since}`
  (`year` 0 = `BLANK`: four blank flaps). A tower has
  `height` (what stands on this frame), `top` (rides smoothly over every landing and loss: hang labels from it),
  `placed`, `flying`, `changes`, and `pounds` / `poundsFrom` / `progress` (Traps 6).
- `<World frame camera? cuts? state? show? far? behind? world? front? screen? top? labels? />`. Layers, back to
  front: wall, `behind` (world units), counter and card, **bundles a tower has lost** (they leave off the back of
  the tower and drop behind the table's far edge), table, towers, tent cards and the disc, `world` (world units),
  `front` (world units, but NOT pushed back by `far`: the sharp foreground of a TABLE shot), `screen` (screen
  pixels: figures and labels), bundles still falling in (they pass in front of your labels), `top`.
- `show={{cash, invested, tents, counter, card, disc, sheds, table, wall, shake}}`: everything is on unless its
  flag is false. `sheds: false` hides only the loose bundles of a loss, for a fall you draw yourself (sheets, an
  avalanche, a slice into an envelope); the tower still comes down on the kit's cue. The named shots set the rest.
- Override the state by passing your own: `state={{...w, year: 2017}}`, or freeze a tower with
  `state={{...worldAt(f), cash: worldAt(g).cash}}`. For a world of your own (a "what if" table), build one with
  `makeTimeline(cues)` and pass `tl.at(f, skyOf(cam))`; KitDemo does exactly this.
- `far={0.34}` pushes the world back (paler, a touch soft) when a prop stands in front of it.
- **The signs keep their size on the screen** while the camera pulls back; only the towers and the table shrink.
  **The counter** hangs on the wall between the towers: its plate is 352 x 142 px and its digits 81 px at every
  pair size (a sign never gets bigger during a pull back, which would read as a push-in). At PAIR-A it hangs down
  from above the frame (plate top at y 32); by WIDE it has come down between the towers (y 357 to 500). The tent
  cards' letters are 57 px at PAIR-A and 46 px at WIDE; the disc is 128 px across at every size.
  **The stamp card** is on the wall too but pinned to the SCREEN: corner at (48, 36), its strings running off the
  top of the frame, 550 x 269 px in every pair shot (`CARD_PLACE`; `cardPoint(ux, uy)` is a point on it, for a swipe under its
  heading). Its window is the kit's: it drops in on two strings and is pinned at 0:25.2, the cut at 0:33.3 clears
  it, it drops in again at 1:17.7, and at 3:45.8 it is unpinned, swings down on one string and falls behind the
  table. **The disc** stands between the tent cards (`discAt(s)`): "vs" from frame 0 to 0:05.0, when it slides
  forward off the front edge of the table, and again in scene 44. World throws if the counter or the card comes
  within 48 screen px of a tower you show, or of each other. Where things are at a scale: `nailAt(s)`,
  `counterK(s)`, `tentK(s)`, `tentY(s)`, `discAt(s)` (`kit.ts`).
- `counterRun(w, f, at, years)`: a run of the counter that is your own ("same ten years"), spread over the state
  you pass: `state={{...w, ...counterRun(w, f, B.same, [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026])}}`.

## Camera (`kit.ts`)

A camera is `{x, y, s}`: the world point in the middle of the frame, and a scale. **It may hold, drift or pull back.
It never pushes in: a closer look is a cut.**

- **Pass the camera to World as a function of the frame**, `camera={(g) => camDrift(twoShot(g), g)}`, and list the
  frames you cut on in `cuts={[...]}`. World then works the camera out for this frame and the one before and
  **throws if the scale rises on a frame that is not a cut** (your cuts, a section start, a world reset). A plain
  `Cam` value still draws but nothing checks it as you work; `tools/check.sh frames S3` lists its rises.
- **Use the named shots** (next section) rather than framing by hand.
- `twoShot(f)`: both towers, 1.85 in 2017 down to 1.0 at the end; from 1.36 outward the pair slides left, so that
  at 1.2 and wider the invested tower's right edge is at x 1208 and the right of the frame is free.
  `solo('cash' | 'invested', f, {since: CUT})`: a close shot of one tower. Cut to it and pass the frame of the cut
  as `since` (Traps 3).
- `camFix(s, wx, wy, sx, sy)` (put a world point at a screen point), `camMove(a, b, p)` (a pull-back; throws if b
  is closer than a), `camDrift(cam, f)` (so a hold is never frozen), `P(wx, wy, cam)`, `keepX/keepY`.
- World passes every camera through the edge guard, so the frame never leaves the painted world.
- World constants: `CASHX` 500, `INVX` 1210, `MIDX`, `BASE` (the towers' feet), `TABLE_TOP`, `BW`, `BH`, `BD`,
  `CLOSE` 1.85, `WIDE` 1.

## Named shots (`shots.ts`)

The plan calls every shot by a name. `shot(name, opts)` gives `{cam, show, far}` for it, so eight sections frame
"SINGLE-CASH" identically:

```tsx
const CUT = B.glass, PULL = B.wide;
const SEQ = sequence([
  [SECTIONS[2].from, shot('PAIR')],                                            // the live two-shot, with its pull backs
  [CUT, shot('TOP-CASH', {since: CUT})],                                        // a cut
  [PULL, pull(shot('TOP-CASH', {since: CUT}), shot('SINGLE-CASH'), PULL, 24)],  // a pull back, 4.0 to 2.0: not a cut
]);
return <World frame={f} {...SEQ.at(f)} screen={...} />;   // camera, cuts, show and far, all from the list
```

One shot on its own: `const S = shot('PHONE-INV', {since: CUT}); <World frame={f} camera={S.cam} show={S.show} far={S.far(f)} cuts={[CUT]} />`.
`pull()` throws if it is asked to go closer. World still throws on any rise in scale that is not a cut.

| Name | Scale | On screen | Notes |
|---|---|---|---|
| `PAIR` | live | whatever the two-shot is at | **for any pair shot that runs over a landing**: the kit's own pull backs |
| `PAIR-A` | 1.85 | bundle 370 x 44 px, counter digits 81 px | 2017, 2018, the rewind, the ending (the live shot is at 1.79 from 2019 to the end-of-2020 rain) |
| `PAIR-B` | 1.66 | bundle 332 x 40 | end of 2020 |
| `PAIR-C` | 1.44 | bundle 288 x 35 | 2021, 2022 (2023 rests at 1.37) |
| `PAIR-D` | 1.19 | bundle 238 x 29 | 2024; the pair sits left, right-hand column free (2025 rests at 1.09) |
| `WIDE` | 1.0 | bundle 200 x 24 | the cold open's result, November 2026 and after |
| `SINGLE-CASH` | 2.0 | bundle 400 x 48; tower foot at (640, 900) | the glass shot: `SINGLE` says where the figure, tag, stand card, level strip and glass go |
| `SINGLE-SHARP` | 2.0 | the same frame, no kit tower | stand your own tower on (CASHX, BASE) |
| `SINGLE-INV` | to fit, 2.0 at most | tower foot at (1280, 900), left side free | `{since}` |
| `TOP-CASH`, `TOP-INV`, `TOP-SHARP` | 4.0 | bundle 800 x 96; the tower's top edge at (960, 640) | `{since}`; `TOP-SHARP` takes `{height}` in world px |
| `TABLE` | 2.6 | bundle 520 x 62; table's far edge at y 354, tower feet at y 484 | world pushed back (far 0.3); your objects go in `front`; `{x}` = the world x in the middle |
| `TABLE-CLEAR` | 2.6 | the same table, no tower in frame | |
| `PHONE-INV`, `PHONE-CASH` | 1.266 easing to 1.25 | tower foot at (250, 800), far 0.34; the phone is 400 x 800 px at `PHONE` | the slow pull back is built in; `{since}` |
| `COUNTER` | 4.0 | the counter alone, 760 x 308 px, digits 176 px | |
| `CARD`, `DIAL`, `CAVEAT`, `COUNT`, `DISCS`, `TAG` | 2.0 | bare wall, nothing of the world | your one object, large, in `screen`: the card at `k={2.6}` (894 x 437 px), the dial at `r={350}` |
| `TAPE` | 1.0 | the WIDE pair pushed back (far 0.34) | |

**Where figures go in a pair shot: `pairZones(s)`.** Every pair size leaves one zone of 600 x 200 px or more for
the invested figure, 48 px (`SAFE`) clear of the frame edge, both towers, the counter and the stamp card
(`tools/check.sh kit` proves it). A zone is the box the whole figure must rest inside, with its tab, swipe and
ring: nothing you place may come nearer than 48 px to the frame edge or to another object at rest.

| Size | The invested figure's zone | px | The cash figure's zone, card down |
|---|---|---|---|
| PAIR-A | the gap between the towers, below the counter and the card: x 537 to 1384, y 353 to 760 | 848 x 407 | x 48 to 737, y 48 to 295 |
| PAIR-B | the gap: x 561 to 1313, y 353 to 769 | 751 x 416 | x 48 to 713, y 48 to 352 |
| PAIR-C | the gap: x 590 to 1230, y 357 to 780 | 640 x 422 | x 48 to 686, y 48 to 418 |
| 2023 (1.37) | the gap: x 600 to 1202, y 386 to 784 | 602 x 397 | x 48 to 677, y 48 to 440 |
| PAIR-D | the right-hand column: x 1256 to 1872, y 48 to 793 | 616 x 745 | x 48 to 443, y 48 to 494 |
| WIDE | the right-hand column: x 1256 to 1872, y 48 to 802 | 616 x 754 | x 48 to 529, y 48 to 551 |

What fits: at 110 px "£300,000" is 548 px wide and its ring (`rx = width / 2 + 30`) 608 px, so it fits the 616 px
column and nothing larger does: a figure of seven characters cannot be set above 110 px at PAIR-D or WIDE (for
"£180,000" at 165 px cut to a closer shot or an insert). "£111,000" at 110 px is 469 px and fits the cash zone
at WIDE (481 px) but not at PAIR-D (395 px): there it goes in the right-hand column or waits for the wide.
`figWidth(text, size)` tells you before you render.

The cash figure goes above the cash tower, left of the counter (`pairZones(s).cash`). While the stamp card is up
that space is the card's: at PAIR-A to 2023's size the cash figure then takes the top half of the gap and an
invested figure on screen with it the bottom half (`pairZones(s, {card: true})`, each about 200 px tall: one line
of 110 px and its tab, no more); at WIDE (the teaser, 0:25.2 to 0:33.3) the cash zone is what is left under the
card, x 48 to 529, y 353 to 551.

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
  "down", "falls nearly"). `tools/said.py` fails a printed minus, unless the voice itself says "minus" there and
  the line ends `// said: minus three grand` (scene 10 only).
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
- `TentCard`, `StandCard` (a big card standing on the table; `up` stands it up), `PriceTag` (on a string, a
  damped pendulum; `out` draws it back up on its string and off the top), `Glass` (its move is the kit's:
  `glassAt(f, at, out)` in `shots.ts` gives x, y and handle for the entrance along its own handle, the hover and
  the exit, the same in all four glass shots; it takes a tower and its real value and punches the top out bundle
  by bundle; the lens
  shows the wall, table and tower beneath it, enlarged, under a light blue tint; `GlassRim` alone; `through()`
  maps a point through the lens; `drainFrames()`), `Phone` (children are the screen, in `phoneScreen()` units;
  the screen is light; put `PhoneRows` on it), `Stamp` (arrives on an arc with a gathering shadow), `StampCard`
  (drops in on two strings and is pinned; `off` takes it down; a year is printed by the hit), `Arrow`, `Rule`,
  `Bracket`, `Ring` (all drawn on with `p`), `CardRow` (cards flip down one by one).
- `FlapCounter` (`Flap.tsx`; `all` turns every flap, a year of 0 is blank), `Bundle`, `Tower`, `Hollow`, `Loose`
  (`Bundle.tsx`; `tissue` draws the pale what-if stock). Colours, tints, `lift()` shadows, `cut()` hand-cut edges,
  easings and the seeded `rnd()` are in `kit.ts`; figures from the research are typed constants in `data.ts`.

## Shared objects (`Objects.tsx`)

Anything more than one section shows is here, so it is the same object each time. **The convention:** every one
takes `f`, the frame it arrives `at` and (optionally) the frame it starts to leave `out`; it brings its own
entrance, idle life and exit, draws nothing before `at` or once it has left, and can simply stay mounted. Sizes
are in the units of the layer you put it in: in `screen` they are pixels; in `world` multiply by the camera's
scale (nothing with words under 44 px). The tour (`KitDemo.tsx`, frames 636 to 955) shows each one.

| Object | What it does | A worked line |
|---|---|---|
| `AccountCard` | the stand card "instant access / savings account", blue stripe, with the rate dial on it when `needles` are given. Flips up, rocks, flips down | `<AccountCard {...SINGLE.card} f={f} at={B.card} needles={[{to: 0.15, at: B.rate, drop: true}]} />` |
| `RateDial` | a half disc, eleven tick tabs, NO numbers; weighted needles on a blue pin (overshoot, two rings, a quiver at rest). Honest to a 0 to 6% sweep: `to` is the rate in percent. `slow` = labours up and sags back; `drop` = a second needle dropped in; `fan` = the wedge between two rates | `<RateDial x={960} y={700} r={350} f={f} at={CUT} needles={[{to: 5.25, at: B.rates}, {to: 2.8, at: B.avg, color: BLUE, slow: true}]} fan={{from: 2.8, to: 5.25, p: seg(f, B.peak, B.peak + 10)}} />` |
| `CommentSlip` | a cream strip with one rounded end, a slate dot and words (Inter 700) or two slate bars; pops up from its lower edge, folds down. `caret` flips a paper caret. Never a bubble with a tail | `<CommentSlip x={960} y={300} text="why bother investing?" f={f} at={B.why} out={CUT} />` |
| `MonthPips` | a taped strip of n punched squares that fill with navy one at a time; `ring` slides a yellow ring round one | `<MonthPips x={960} y={560} f={f} at={t} fillAt={t + 8} upto={11} ring={11} ringAt={B.short} />` |
| `YearSlip` | a till-receipt slip, blue or green edge, a handwritten year; slides out from a point and back | `<YearSlip x={700} y={990} year="2019" from={{x: 500, y: 960}} rot={-8} f={f} at={t} />` |
| `StringTag` | a luggage tag on a string, sized to its words (Caveat Brush 48 px or more); swings as a damped pendulum; `blank` or `print={frame}` for the same tag before its words; `turn`; leaves lifted out or (`drop`) lets go. The big tag is this, bigger | `<StringTag x={520} y={-40} len={240} size={150} lines={['When?']} f={f} at={t} print={B.when} />` |
| `Envelope` | cream, flap on the long edge, a printed word, sized to it; `open` 1 to 0 folds the flap shut (you animate it); `by="tape"` on the wall or `by="slide"` on the table | `<Envelope x={1500} y={380} word="fund charge" open={1 - eo(seg(f, B.shut, B.shut + 8))} f={f} at={t} />` |
| `LevelStrip` | the navy "where it started" strip, unrolled from x0 to x1, with handwritten words on its end; `pulse`; wiped back at `out` | `<LevelStrip x0={SINGLE.strip.x0} x1={SINGLE.strip.x1} y={SINGLE.y(10)} lines={['where it', 'started']} f={f} at={t} pulse={B.back} />` |
| `StandSign` | the stand card sized to one or two words, navy on cream, navy stripe (never red): "HANDS OFF", "SELL", "HOLD", "Subscribe". Flips up, rocks; `tip` tips it over backwards | `<StandSign x={960} y={1000} text="SELL" f={f} at={B.sell} />` |
| `Disc` | the two-faced disc: `p` turns it over from `from` to `face` edge-on (never both words); stands up from flat; leaves off the front edge (`exit="front"`) or rolls away (`exit="roll"`) | `<Disc {...discAt(cam.s)} face="=" f={f} at={B.each} out={CUT} />` (in `world`) |
| `Rosette` | pleated rings, two ribbon tails that swing after it; pinned on from the upper right, drops off | `<Rosette x={1180} y={300} f={f} at={t} />` |
| `PaperHouse` | a folded card house (front and side wall, roof, door, a window cut through); stands up from flat | `<PaperHouse x={700} y={1000} w={240} f={f} at={t} />` |
| `PaperUmbrella` | a four-panel canopy on a shaft with a hooked handle; stands up furled, then opens with an overshoot | `<PaperUmbrella x={1200} y={1000} r={150} f={f} at={t} />` |
| `TissueStack` | a what-if stack in pale tissue stock, honest heights; set down with weight, or `light` (floats down, no squash) | `<TissueStack x={700} band={GREEN} pounds={41124} f={f} at={t} />` (in `world` or `front`) |
| `PhoneRows` | what the phone shows: a heading on two lines, a panel, rows "Today", "This month", "This year" (all 44 px or more). `tone="loss"`: a red paper down-arrow drops into the panel and the rows turn red one by one. No chart, no figure, no buzz | `<Phone {...PHONE} rot={-3 + phoneKnock(f, B.rows)} f={f}><PhoneRows f={f} heading={['Your', 'investments']} tone="loss" arrowAt={CUT + 8} flipAt={B.rows} /></Phone>` |

Sizing helpers: `slipW(text)`, `pipsW(n)`, `tagSize(lines, size)`, `envelopeSize(word)`, `signSize(text)`,
`dialAngle(rate)`. Objects only one section shows (the paper globe, the noughts, the tape) stay with that section.

## Traps

1. **The counter and the towers.** The counter flaps when the voice names a year; each tower takes that year's
   closing figure when the voice gives it, so between the two a tower is one year-end behind the counter (cash is
   for most of 2020). Where the voice gives no figure (invested in 2023 and 2024, cash in 2025) the tower
   takes it with the flap; cash's last slab lands with the invested pot's last rain (4:38). Scenes 23-24 therefore show 2023 over £197,806 and 2024 over £238,930, never over the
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
7. **Where figures go.** In the close pair sizes (down to 1.37) the invested figure goes in the gap between the
   towers; from PAIR-D outward the pair sits left and figures go in the right-hand column, never between the
   towers ("Named shots" has the numbers; the picture below is WIDE). Figures are 110 px or more; nothing else is
   smaller than 44 px (handwriting 48 px). Bundles rain
   down the lane above a tower while it grows and pass in front of type there.
8. **The stamp card and the disc are the kit's.** Do not draw your own in a pair shot, and do not hide them there.
   The disc stands in front of the towers: it cannot drop behind the table.
9. **The rewind is the kit's too.** Section 2 opens on 2026 and the final towers at the close pair size, and the
   world runs itself back to 2017: do not pass a state of your own over it.

![the wide shot: where figures go](wide-shot.jpg)

## Tools (`tools/`; Python runs as `python3 -I`)

```sh
tools/check.sh handin S3                              # THE ONE COMMAND BEFORE YOU HAND IN (under 30 s): every frame of the
                                                      # section drawn without a browser (none throws), no rise in camera scale
                                                      # outside a cut, no frozen stretch, the said-figures list (said.py), the
                                                      # hand-off (your first and last frame draw the kit's world; no boundary
                                                      # has moved from tools/handoff.json), and the types. Prints PASS or FAIL
tools/check.sh handin S3 out.mp4                      # the same, then the pixels of a render for frozen stretches (still.py)
tools/check.sh frames S3                              # while you work (seconds): the frames, the scale and the frozen stretches
tools/check.sh kit                                    # the kit's own tests (5 s): no camera or named shot pushes in, no jolt in a
                                                      # top ride, no crisp wrong digit, the counter and towers honest, the card's
                                                      # windows, the rewind and the ending, a 600 x 200 zone at every pair size
tools/state.sh --check                                # the world at every section boundary against tools/handoff.json
python3 -I tools/said.py sections/S3.tsx              # THE GATE for rule 1: fails on a figure the voice does not say in
                                                      # your scenes, and on a printed minus sign
export CASHVS_WHO=S3                                  # whose bundles and videos these are (once per shell)
tools/render.sh CashVs 2291 3413                      # bundle to a new numbered folder, render that range (muted, crf 18)
BUNDLE=<that folder> tools/render.sh CashVs 2291 2400 # the same bundle again, another range
tools/render.sh bundle                                # only bundle (4 s): prints the folder, for strip.py
tools/render.sh clean                                 # delete your old bundles (all but your newest); --all for every one
python3 -I tools/strip.py <bundle> CashVs strip.jpg --every 15 --first 2291 --last 3413   # contact sheet of your section
python3 -I tools/strip.py <bundle> CashVs land.jpg --frames 2740 2741 2742 2743            # consecutive frames
python3 -I tools/strip.py <bundle> CashVs roll.jpg --frames 2740 2741 --scale 1 --crop 1280 150 640 280   # a close look
python3 -I tools/strip.py <bundle> CashVs world.jpg --scenes 9 10 11 --world               # scene starts + world state
python3 -I tools/still.py out.mp4                     # frozen stretches (there should be none)
python3 -I tools/cent.py out.mp4 x0 y0 x1 y1 f0 f1    # sub-pixel path of something dark: spots 1 px steps
tools/state.sh 2291 3035                              # the world on those frames, no render
```

**What a PASS does not prove** (tested by breaking a section on purpose: a 2% creep in, a held frame, an unsaid
figure, a minus sign and a figure said only in another section all FAIL as they should):

- *Frozen stretches.* The check without a render compares what is drawn, and the kit's own idles (the tent cards'
  half-degree sway, the counter on its strings) always change a little. So a pair shot with nothing of yours moving
  still passes. It only catches a picture that is truly held. Give every hold `camDrift()` and something of your
  own that is alive, and look at the render: `tools/check.sh handin S3 out.mp4` reads the pixels.
- *Said figures.* `said.py` reads the strings in your `sections/Sn.tsx`. It cannot read a figure built at run time
  (`` `${n}%` ``, a number formatted from `worldAt(f).cash.pounds`) or one that sits in a file of your own beside
  the section. Write every figure as a plain string in the section file. It does not check the way a figure is
  printed against the way it is said beyond the number ("£111,000" for "a hundred and eleven thousand" passes;
  so would "£111k"): print pounds with the pound sign and commas, per cent with "%".
- *Honesty of the towers.* The kit's check covers 0:35 to 8:43. The cold open is the exception and it is on
  purpose (result first): the counter flaps to 2026 by 0:04.2 while the invested tower stays at £100,000 until
  the rain at 0:06.7, and the cash tower is at its 2026 height from 0:03.4. Do not "fix" it.
- *Type sizes, margins and overlaps of your own things.* Nothing measures them. `figWidth()` and `tw()` give
  widths before you render; the 48 px rule is yours to keep, with a close look (`strip.py --scale 1 --crop`).
- *A push-in you hide from it.* World compares the scale frame to frame only when the camera is passed as a
  function (`camera={(g) => ...}`), and the frames check compares the cameras it sees. A prop of your own that
  grows (a `scale()` that rises on a card, a tower drawn bigger) is a push-in nobody checks.

Run `tools/check.sh handin Sn` before you hand a section in: it exits non-zero on any failure. `strip.py` renders
a whole sheet in one browser. `render.sh` prints the bundle folder, the mp4 and the speed.

**The machine is shared (4 cores).** Every render and every contact sheet first takes one of TWO slots (lock files
in `<build>/slots`) and waits if both are taken, so no more than two such jobs run at once, whoever starts them.
A render opens 3 browser tabs if it has the machine to itself when it starts and 2 if another job is running
(`CASHVS_TABS` overrides); a contact sheet draws 2 stills at a time. Do not start more than one yourself.

**Bundles are small.** They are built with a public folder that holds only the fonts (`<build>/public`), so a
bundle is 11 MB, not the 430 MB of the whole public folder, and takes 4 s. They are kept per person in
`<build>/bundles/<CASHVS_WHO>/bN`; `tools/render.sh clean` deletes yours and nobody else's, and never one a
running job is reading.

Bundles and videos go to the folder in the environment variable `CASHVS_BUILD`
(`export CASHVS_BUILD=/path/to/a/scratch/folder`); without it, to the folder named on the first line of
`tools/.build-dir` (a local file, ignored by git), else to `cashvs-build` in the system's temporary folder.
`tools/glyphs.py` and `tools/scenes.py` regenerate `glyphs.ts` and `script.ts`; `check.sh handoff --update`
rewrites `tools/handoff.json` (the kit's owner only).

Measured speed: full size, start-up and the 4 s bundle included, the 956-frame tour renders at 7 to 8 frames a second
with 3 tabs (45 frames take about 14 s when two jobs share the machine). `npx tsc --noEmit -p .` is clean for this folder.

## The rules

1. No figure on screen that the voice does not say, printed the way it is said ("about £111,000", "just under
   £300,000", "nearly 42%"). `tools/said.py` is the gate.
2. Red only for a loss or a fee, and no minus signs (one exception: scene 10's spoken "minus three grand"). Palette only: navy `#041B3C`, board `#F8F9F8`, arrow green
   `#01C77B`, green ink `#0B8F58` (gains written as figures), loss red `#D7263D`, highlighter `#FFE86B`, slate
   `#6B7A99`, chart blue `#2E6FE8`, and tints of these. Cash is blue, invested is green.
3. The camera never pushes in or zooms in. Hold, drift, pull back, or cut.
4. No people, faces or drawn characters. No real bank, fund or brand names or logos; no real banknote design.
   Three plain printed names are allowed, as type only, where the plan has them: "S&P 500", "FCA survey",
   "Bank of England figures". No
   photos or stock footage. Nothing dark, nothing "blown up". No decade line chart.
5. No captions of the spoken sentence: a word tab that only repeats two to four spoken words as they are said is
   a caption. Keep a tab only where it names something in the picture that would otherwise be unclear (a
   qualifier taped to a figure, "about", "just under", is part of the figure and stays). No sound effects, and
   nothing that implies a sound: no bell, no ringing or buzzing phone, no vibration or impact lines, no speech
   bubble. The only impact is the 2-frame shake (5 px, inside the 6 px allowed) and the kit gives it, on seven
   frames only: the last bundle of the four big rains (0:08.1, 2:29.4, 4:28.5, 4:39.3) and the three stamps
   (1:38.3, 2:06.7, 3:19.6). Do not add a shake of your own.
6. No intro of a name or channel, no logo sting, no "watch next", no end screen, no "thanks for watching".
7. Nothing about the presenter's own pension, partner, balances or holdings.
8. Text never touches or crosses the frame edge (keep `SAFE` = 48 px) and never overlaps other text or an object at
   rest. Nothing smaller than 44 px (handwriting 48 px). Bundles in the air may pass in front of a label: time your labels round the
   world's beats (`tools/state.sh --cues`).
9. Every frame has something alive (`drift()`, `camDrift()`, the pendulum's idle swing), but motion must mean
   something. Nothing pops in, fades or scales up from a point. No `Math.random()`, no dates: use `rnd(seed, i)`.
10. This folder is public: no secrets, no personal data.
