import words from '../../../projects/isa-millionaires/words.json';
import {finder} from './kitDark';
import {AMB, Beat, GRN, Hl, Line, RED, Screen, Strip} from './phoneKit';
import {bar, big, lab, mid, sm} from './roadBeats';

// "7,730 People in the UK Did This. Why Haven't You?" in the phone-on-white look. Type and charts carry the body;
// his own ISA is on the phone in the hook and in "Mine". Times are the voice's own word times.
export const at = finder(words as {w: string; s: number; e: number}[]);
export const ISA_END = 485;

const INVESTED: [number, number, number, number] = [30, 712, 680, 104];
const VALUE: [number, number, number, number] = [26, 410, 660, 150];
const RESULT: [number, number, number, number] = [26, 618, 480, 86];
// the broker's banner and the AI row are not in the script: covered
const mine = (hl: Hl[] = []): Screen => ({src: 'i-main.png', covers: [[0, 1920, 1206, 455, '#03070a']], hl});
const funds = (hl: Hl[] = []): Screen => ({src: 'i-list.png', covers: [[0, 200, 1206, 530, '#050c0e'], [50, 750, 1100, 390, '#171b20'], [228, 1250, 362, 48, '#1a1e21'], [0, 1560, 1206, 815, '#06090c']], hl});
const strip = (s: Strip['s'], to?: Strip['s'], when?: number[], tag?: Strip['tag']): Strip => ({s, to, at: when, tag});
const Q: Strip['s'] = ['?', '?', '?'];

export const ISA_BEATS: Beat[] = [
  // ---- the sum that does not add up ----
  {t: 0, bare: true, lines: [lab(-1, 'The most anyone could ever have paid into an ISA'), big(-1, '£306,000'), sm(2.0, '7,730 people have more than £1m in one')]},
  {t: at('and seven thousand seven hundred'), bare: true, lines: [big(0, '7,730 people'), mid(at('have got more than') - 0.1, 'have more than £1,000,000 in one', GRN)]},
  {
    t: at('so where did'),
    bare: true,
    lines: [
      {
        k: 'rows',
        rows: [
          {at: at('so where did'), label: 'Paid in, at the very most', value: 306000, frac: 0.306, fmt: 'k', grow: 0.4},
          {at: at('so where did') + 0.25, label: 'What 7,730 people have', value: 1000000, frac: 0.306, fmt: 'm', plus: true, grow: 0.4, gap: {frac: 0.694, at: at('the other seven hundred'), text: '£700k ?'}},
        ],
      },
      mid(at('the other seven hundred') - 0.1, 'Where did the other £700k come from?'),
      sm(at('because nobody earned'), 'Nobody earned it.'),
    ],
  },
  {t: at("and it's not in mine"), bare: true, lines: [lab(0, 'That missing £700,000'), mid(at("it's not in mine"), 'It’s not in mine.'), mid(at('probably not in yours') - 0.1, 'And probably not in yours.')]},
  {
    t: at('so i went and worked'),
    bare: true,
    strip: strip(Q, Q, [0, 0, 0], {i: 2, text: '−£6,500', at: at('cost me') - 0.1}),
    lines: [lab(0, 'What those 7,730 people actually did'), big(at("it's three things"), '3 things'), mid(at('two of them') - 0.1, '2 you can do on a normal wage', GRN), mid(at('and the third one') - 0.1, '1 is the thing I got wrong')],
  },
  {
    t: at('and at the end'),
    side: 'R',
    phone: mine([{at: at('losing money') - 0.1, box: RESULT, c: RED}]),
    lines: [lab(0, 'At the end'), mid(at('my own eye-sah') - 0.1, 'My own ISA'), mid(at('losing money') - 0.1, 'Losing money right now', RED)],
  },
  // ---- what a million pays ----
  {t: at('so first why'), bare: true, lines: [lab(0, 'Why would you even care?'), big(0, '£1,000,000'), sm(at('just a number') - 0.1, 'is just a number')]},
  {
    t: at('the rule of thumb'),
    bare: true,
    lines: [
      lab(0, 'The rule of thumb'),
      {k: 'steps', cap: 150, parts: [[at('the rule of thumb') + 0.2, '£1m'], [at('four percent') - 0.1, '× 4%'], [at('forty grand') - 0.1, '= £40k a year', GRN]]},
      mid(at('no tax on it') - 0.2, 'No tax on it.'),
      mid(at('none'), 'None.'),
    ],
  },
  {
    t: at('to take home'),
    bare: true,
    lines: [
      lab(0, 'To take home £40,000 a year'),
      {
        k: 'rows',
        rows: [
          {at: at('to take home') + 0.2, label: 'From an ISA', value: 40000, frac: 0.784, c: GRN, note: 'no tax'},
          {at: at('a salary of') - 0.1, label: 'From a job, you need a salary of about', value: 51000, frac: 1},
        ],
      },
    ],
  },
  {
    t: at("so that's what these"),
    bare: true,
    lines: [lab(0, 'What these people have got'), big(at('grand salary') - 0.6, 'A £51k salary'), mid(at('for doing nothing'), 'for doing nothing'), mid(at('that the taxman') - 0.1, 'that the taxman can’t touch')],
  },
  {
    t: at("and the number's real"),
    bare: true,
    lines: [
      lab(0, 'The number is real'),
      big(0.2, '7,730'),
      sm(63.5, 'HMRC’s own count, April 2024'),
      sm(at('the money app') + 0.2, 'from a freedom of information request by Plum'),
      mid(at('the year before') - 0.1, 'The year before: 5,070'),
      mid(at('so it went up') - 0.1, 'Up by half in one year', GRN),
    ],
  },
  {t: at('right the three things'), bare: true, strip: strip(Q), lines: [big(at('the three things'), 'The three things')]},
  // ---- 1. two people, same money ----
  {
    t: at('for the first one'),
    bare: true,
    strip: strip(Q),
    lines: [lab(0, 'The first one'), big(at('picture two people') - 0.1, 'Two people'), {k: 'steps', parts: [[at('same age'), 'Same age'], [at('same job'), '· same job'], [at('same wage'), '· same wage']]}],
  },
  {
    t: at('and they both put'),
    bare: true,
    strip: strip(Q),
    lines: [lab(0, 'They both pay in'), big(at('three hundred pounds') - 0.1, '£300 a month'), mid(at('for thirty years') - 0.1, 'for 30 years'), mid(at('a hundred and eight grand') - 0.2, '= £108,000 each, of their own money')],
  },
  {
    t: at('the only difference'),
    bare: true,
    strip: strip(Q),
    lines: [
      lab(0, 'The only difference'),
      mid(at('one of them picked') + 0.2, 'A:  a cash ISA'),
      sm(at('basically a savings') - 0.1, 'basically a savings account'),
      mid(at('the other one picked') + 0.2, 'B:  a stocks and shares ISA'),
      sm(at('a boring tracker') - 0.1, 'in a boring tracker fund'),
    ],
  },
  {
    t: at('now have a guess'),
    bare: true,
    strip: strip(Q),
    lines: [
      lab(0, 'Have a guess'),
      big(at('how far apart'), 'How far apart?'),
      {
        k: 'rows',
        rows: [
          {at: at('now have a guess') + 0.2, label: 'A: cash', value: 108000, frac: 0.295, c: '#9aa1ad', note: '→ ?', grow: 0.5},
          {at: at('now have a guess') + 0.4, label: 'B: invested', value: 108000, frac: 0.295, c: '#9aa1ad', note: '→ ?', grow: 0.5},
        ],
      },
      sm(at('get a number') - 0.1, 'Get a number in your head'),
    ],
  },
  {
    t: at('the one in cash'),
    bare: true,
    strip: strip(Q),
    lines: [
      lab(0, '£300 a month for 30 years'),
      {
        k: 'rows',
        rows: [
          {at: at('the one in cash') + 0.2, label: 'A: cash, at about 3% a year', value: 175000, frac: 0.478, grow: 4.2},
          {at: at('the one who invested') + 0.2, label: 'B: invested, at about 7% a year', value: 366000, frac: 1, c: GRN, grow: 7.4},
        ],
      },
      mid(at("that's a hundred and ninety") - 0.1, '£190,000 apart', GRN),
      sm(at('same wage', 2), 'Same wage. Same £300. Same 30 years.'),
      mid(at('one of them just') - 0.1, 'One ticked a different box.'),
    ],
  },
  {
    t: at("and here's the bit"),
    bare: true,
    strip: strip(Q),
    lines: [lab(0, 'The bit that got me'), mid(at('most people are'), 'Most people are person A'), bar(at('nearly two thirds') - 0.1, 0.64), sm(at('nearly two thirds') + 0.2, 'Nearly 2 in 3 ISAs paid into were cash (latest figures)')],
  },
  {
    t: at('and i get it'),
    bare: true,
    strip: strip(Q),
    lines: [lab(0, 'And I get it'), mid(at('cash feels safe'), 'Cash feels safe'), sm(at("and seven percent isn't") , '7% is not a promise. Some years are horrible.'), sm(at("i'm not a financial"), 'Not advice. You can get back less than you put in.')],
  },
  {
    t: at('but not one of those'),
    bare: true,
    strip: strip(Q, ['tick', '?', '?'], [at('every single one'), 0, 0]),
    lines: [lab(0, 'Of those 7,730 people'), big(at('got there in cash') - 0.4, '0 in cash'), mid(at('every single one'), 'Every one is an investor', GRN)],
  },
  {
    t: at('tell me in the comments'),
    bare: true,
    strip: strip(['tick', '?', '?']),
    lines: [lab(0, 'Tell me in the comments'), big(at('cash or stocks') - 0.1, 'A or B?'), sm(at('cash or stocks') + 0.3, 'cash, or stocks and shares')],
  },
  // ---- 2. the one you can't copy ----
  {
    t: at('second thing'),
    bare: true,
    strip: strip(['tick', '?', '?'], ['tick', 'name', '?'], [0, at('they filled it'), 0]),
    lines: [lab(0, 'The second thing'), sm(at('and this is where') + 0.3, 'where you’ll want to turn this off'), big(at('they filled it'), 'They filled it')],
  },
  {
    t: at('you can put twenty'),
    bare: true,
    strip: strip(['tick', 'name', '?']),
    lines: [
      lab(0, 'The ISA limit'),
      big(at('twenty grand a year') - 0.1, '£20,000 a year'),
      mid(at("that's one thousand") + 0.3, '= £1,666 a month', undefined, at('and neither can i')),
      sm(at("and you're thinking"), '“That’s the catch. They’re rich.”'),
      mid(at('and neither can i'), 'Neither can I.'),
    ],
  },
  {
    t: at('but i worked out'),
    bare: true,
    strip: strip(['tick', 'name', '?']),
    lines: [
      lab(0, 'On a normal amount'),
      {
        k: 'rows',
        rows: [
          {at: at('five hundred pounds a month') + 0.1, label: '£500 a month, for 30 years', value: 610000, frac: 0.61, c: GRN, grow: 3.6},
          {at: at('and if you keep it going') + 0.1, label: 'Keep going, a bit over 36 years', value: 1000000, frac: 1, c: GRN, fmt: 'm', grow: 3.2},
        ],
      },
      mid(at('start at twenty-five') , 'Start at 25 → there at 61'),
    ],
  },
  {
    t: at("and if five hundred's"),
    bare: true,
    strip: strip(['tick', 'name', '?']),
    lines: [
      lab(0, 'The one I actually like'),
      {k: 'steps', parts: [[at('start on three hundred'), '£300 a month'], [at('five percent a year') - 0.1, '+5% a year']]},
      sm(at('every time you get') - 0.1, 'every time you get a pay rise'),
      {k: 'rows', rows: [{at: at('after thirty-six years'), label: 'After 36 years', value: 1100000, frac: 1, c: GRN, fmt: 'm', grow: 2.6}]},
      sm(at('you never see'), 'You never see it, so you never miss it'),
    ],
  },
  {
    t: at("and if you're not twenty-five"),
    bare: true,
    strip: strip(['tick', 'name', '?']),
    lines: [
      lab(0, 'Not 25?  £500 a month, to age 65'),
      {
        k: 'rows',
        rows: [
          {at: at('five hundred a month from') + 0.1, label: 'Start at 35', value: 610000, frac: 0.61, c: GRN, grow: 3},
          {at: at('from forty-five'), label: 'Start at 45', value: 260000, frac: 0.26, c: GRN, grow: 2},
        ],
      },
      mid(at("it's still a quarter"), 'Still £260,000 you wouldn’t have had'),
    ],
  },
  {
    t: at("so you don't need to be rich"),
    bare: true,
    strip: strip(['tick', 'name', '?'], ['tick', 'tick', '?'], [0, at('you need a normal'), 0]),
    lines: [lab(0, 'You don’t need to be rich'), mid(at('you need a normal'), 'A normal amount'), mid(at('a really long time') - 0.2, 'and a really long time'), mid(at('because the long time'), 'That’s where I messed up')],
  },
  // ---- 3. the one I got wrong ----
  {
    t: at('third thing'),
    bare: true,
    strip: strip(['tick', 'tick', '?'], ['tick', 'tick', 'name'], [0, 0, at('they left it alone')]),
    lines: [lab(0, 'The third thing'), big(at('they left it alone'), 'They left it alone'), sm(at('do nothing'), 'Do nothing. Sounds easy.')],
  },
  {
    t: at("say you're twenty years"),
    bare: true,
    strip: strip(['tick', 'tick', 'name']),
    lines: [
      lab(0, 'Twenty years in'),
      {k: 'count', at: at("you've got four hundred") + 0.1, from: 400000, to: 280000, run: at('and the market drops') + 0.3, dur: 5.2, c2: RED},
      mid(at('and the market drops') + 0.2, 'The market drops 30%', RED),
      mid(at('a hundred and twenty grand') - 0.1, '−£120,000', RED),
    ],
  },
  {
    t: at('on five hundred a month'),
    bare: true,
    strip: strip(['tick', 'tick', 'name']),
    lines: [
      lab(0, 'At £500 a month, that is'),
      {k: 'tiles', at: at('on five hundred a month') + 0.2, n: 240, cols: 24, wipe: at('every payment you ever'), dur: 3.4},
      mid(at('twenty years of paying') - 0.1, '20 years of paying in'),
      sm(at('and every headline'), 'and every headline says it gets worse'),
    ],
  },
  {t: at('would you leave it'), bare: true, lines: [big(0, 'Would you leave it?'), mid(at("because i didn't"), 'I didn’t.', RED)]},
  {
    t: at('just after covid'),
    bare: true,
    lines: [lab(0, 'Me, just after Covid, in crypto'), {
        k: 'path',
        max: 11000,
        pts: [
          {at: at('about three grand') - 0.1, x: 0.05, v: 3000, label: '£3k'},
          {at: at('eleven grand') - 0.1, x: 0.3, v: 11000, label: '£11k', c: GRN},
          {at: at('ten', 3), x: 0.45, v: 10000, label: '10', c: RED},
          {at: at('eight', 2), x: 0.58, v: 8000, label: '8', c: RED},
          {at: at('six', 6), x: 0.71, v: 6000, label: '6', c: RED},
          {at: at('at four and a half'), x: 0.9, v: 4500, label: '£4.5k', c: RED, tag: 'SOLD'},
        ],
      }, mid(at('and i felt like'), 'I felt like a genius.'), sm(at('i was planning'), 'planning what I’d do with it')],
  },
  {
    t: at('and then it started falling'),
    bare: true,
    lines: [lab(0, 'Me, just after Covid, in crypto'), {
        k: 'path',
        max: 11000,
        pts: [
          {at: at('about three grand') - 0.1, x: 0.05, v: 3000, label: '£3k'},
          {at: at('eleven grand') - 0.1, x: 0.3, v: 11000, label: '£11k', c: GRN},
          {at: at('ten', 3), x: 0.45, v: 10000, label: '10', c: RED},
          {at: at('eight', 2), x: 0.58, v: 8000, label: '8', c: RED},
          {at: at('six', 6), x: 0.71, v: 6000, label: '6', c: RED},
          {at: at('at four and a half'), x: 0.9, v: 4500, label: '£4.5k', c: RED, tag: 'SOLD'},
        ],
      }, mid(0, 'Then it started falling', RED), sm(at('out of pure emotion'), 'and I sold, out of pure emotion')],
  },
  {t: at('i watched six and a half'), bare: true, strip: strip(['tick', 'tick', 'name']), lines: [lab(0, 'What it cost me'), big(at('six and a half grand', 2) - 0.1, '−£6,500', RED), sm(at('made it permanent') - 0.3, 'and then I made it permanent')]},
  {
    t: at('and the people in that'),
    bare: true,
    strip: strip(['tick', 'tick', 'name'], ['tick', 'tick', 'tick'], [0, 0, at("and they didn't touch")]),
    lines: [
      lab(0, 'What the 7,730 sat through'),
      {
        k: 'line',
        at: at('and the people in that') + 0.2,
        marks: [
          {at: 303.2, x: 0.15, top: '2000', bottom: 'dot-com crash', c: RED},
          {at: at('two thousand and eight'), x: 0.55, top: '2008', bottom: 'financial crisis', c: RED},
          {at: at('and covid') + 0.2, x: 0.9, top: '2020', bottom: 'Covid', c: RED},
        ],
      },
      sm(at('they watched way bigger'), 'Bigger numbers than mine, more than once'),
      mid(at("and they didn't touch"), 'They didn’t touch it.', GRN),
    ],
  },
  {
    t: at("that's the actual secret"),
    bare: true,
    strip: strip(['tick', 'tick', 'tick']),
    lines: [
      lab(0, 'The actual secret is boring'),
      {
        k: 'line',
        at: at('a lot of them started') - 0.2,
        marks: [
          {at: at('back in the eighties') - 0.1, x: 0.1, top: '1980s', bottom: 'older accounts'},
          {at: at('rolled into') - 0.1, x: 0.4, top: '1999', bottom: 'ISAs begin'},
          {at: at("they've been doing nothing"), x: 0.92, top: '2024', bottom: '£1m+', c: GRN},
        ],
        fill: {at: at('back in the eighties'), dur: 5},
      },
      mid(at("they've been doing nothing"), '30-odd years of doing nothing'),
    ],
  },
  {
    t: at("and there's a reason"),
    bare: true,
    strip: strip(['tick', 'tick', 'tick']),
    lines: [
      lab(0, 'Why it’s so hard at the start  (£500 a month)'),
      mid(at('the first hundred grand') - 0.1, 'First £100k: about 11 years'),
      bar(at('about eleven years') - 0.1, 1),
      sm(at('eleven years and it feels'), 'and it feels like nothing’s happening'),
      mid(at('the last hundred grand') - 0.1, 'Last £100k: about 17 months', GRN),
      bar(at('seventeen months') - 0.1, 0.13, GRN),
    ],
  },
  {t: at('so most of the money'), bare: true, strip: strip(['tick', 'tick', 'tick']), lines: [mid(at('so most of the money'), 'Most of the money turns up at the end'), mid(at('and most people sell'), 'Most people sell before then', RED)]},
  // ---- the thing nobody checks ----
  {t: at("now there's one more way"), bare: true, lines: [mid(0.1, 'One more way to lose £200,000'), sm(at("and you wouldn't even") , 'and you wouldn’t even feel it'), big(at("it's fees"), 'Fees')]},
  {
    t: at('same five hundred a month'),
    bare: true,
    lines: [
      lab(0, '£500 a month for 36 years'),
      {
        k: 'rows',
        rows: [
          {at: at('same five hundred a month') + 0.2, label: 'In a cheap fund', value: 1000000, frac: 1, c: GRN, fmt: 'm', grow: 2.4},
          {at: at('one percent a year more') - 0.2, label: 'Paying 1% a year more in fees', value: 784000, frac: 0.784, grow: 4.6},
        ],
      },
      mid(at("that's over two hundred") , 'Over £200,000, gone', RED),
      sm(at('for a number most') , 'for a number most people have never looked at'),
    ],
  },
  {
    t: at('so log in and find'),
    bare: true,
    lines: [lab(0, 'Log in and find two numbers'), mid(at('what the platform') - 0.1, '1.  What the platform charges'), mid(at('what the fund') - 0.1, '2.  What the fund charges'), sm(at('a cheap tracker should'), 'A cheap tracker: a small fraction of 1%')],
  },
  {
    t: at("and while you're in there"),
    bare: true,
    lines: [lab(0, 'And check one other thing'), mid(at('some people open') + 0.3, '✓  Open a stocks and shares ISA'), mid(at('pay the money in') - 0.1, '✓  Pay the money in'), mid(at('never actually pick') - 0.1, '—  Never pick a fund'), sm(at('so it just sits'), 'So it just sits there as cash'), mid(at("they think they're"), 'They think they’re B. They’re A.')],
  },
  // ---- mine ----
  {t: at('right mine'), side: 'L', phone: mine(), lines: [big(0, 'Mine'), sm(at("it's a bit embarrassing"), 'a bit embarrassing, after all that')]},
  {
    t: at("i've put about three grand"),
    side: 'L',
    phone: mine([{at: at("i've put about three grand") + 0.3, box: INVESTED}, {at: at("it's worth less") , box: VALUE}, {at: at('a hundred and eighty pounds down') - 0.1, box: RESULT, c: RED}]),
    lines: [lab(0, 'My stocks and shares ISA'), mid(at("i've put about three grand") + 0.3, 'About £3,000 paid in'), mid(at("it's worth less"), 'Worth less than that today'), mid(at('a hundred and eighty pounds down') - 0.1, 'About £180 down', RED)],
  },
  {t: at("it's an s and p"), side: 'L', phone: mine([{at: at("it's an s and p") + 0.2, box: VALUE}]), lines: [lab(0, 'What’s in it'), mid(at("it's an s and p") + 0.2, 'An S&P 500 fund'), mid(at('a basket of ai') - 0.1, 'A basket of AI stocks')]},
  {
    t: at("so i'm doing a video"),
    side: 'L',
    phone: mine([{at: at('gone backwards') - 0.3, box: RESULT, c: RED}]),
    lines: [mid(0.2, 'A video about ISA millionaires'), mid(at('gone backwards') - 0.4, 'and mine’s gone backwards', RED)],
  },
  {
    t: at("i'm twenty-seven"),
    side: 'L',
    phone: mine([{at: at("when i'm paying in") , box: INVESTED}]),
    lines: [lab(0, 'I’m 27'), mid(at("when i'm paying in") + 0.2, '£500 a month, when I pay in'), mid(at('a grand a month') - 0.1, '£1,000 a month → the house first'), sm(at("that money's in cash"), 'in cash, on purpose'), sm(at('i need it in the next'), 'I need it in the next few years'), sm(at('anywhere near') - 0.2, 'nowhere near the market')],
  },
  {
    t: at('but i ran my own'),
    bare: true,
    lines: [
      lab(0, 'My own numbers'),
      {k: 'count', at: 0.2, from: 2930, to: 1000000, run: at('if i keep the five'), dur: at('cross a million') + 0.4 - at('if i keep the five'), c2: GRN},
      mid(at('at about sixty-three'), 'at about 63', GRN),
      {k: 'line', at: at('but i ran my own') + 0.2, marks: [{at: at('but i ran my own') + 0.3, x: 0.03, top: '27', bottom: 'now'}, {at: at('cross a million') - 0.1, x: 0.95, top: '63', bottom: '£1m', c: GRN}], fill: {at: at('if i keep the five'), dur: 4.6}},
      sm(at('if i keep the five'), 'if I keep the £500 going, and the market does what it has before'),
    ],
  },
  {
    t: at("and i've got to be honest"),
    bare: true,
    lines: [lab(0, 'To be honest about that'), mid(at('with prices going up') + 0.2, 'Prices up about 2% a year'), mid(at('half a million') - 0.3, '£1m then  ≈  £500k today'), sm(at("it's just not a yacht"), 'Still a lot. Just not a yacht.')],
  },
  {
    t: at('and the hundred and eighty'),
    side: 'L',
    phone: mine([{at: at('and the hundred and eighty') + 0.2, box: RESULT, c: RED}]),
    lines: [lab(0, 'The £180 down'), big(at("i haven't touched"), 'Untouched', GRN), sm(at("that's the only one"), 'the only one of the three I’m getting right')],
  },
  // ---- why haven't you ----
  {
    t: at("so why haven't you"),
    bare: true,
    lines: [big(0, 'So why haven’t you?'), sm(at('honestly', 2) , 'Probably the same as me'), mid(at('you started late'), 'Started late'), mid(at('sat in cash') - 0.2, 'Sat in cash'), mid(at('fill it') - 0.4, 'Can’t fill it'), sm(at("i can't fill mine"), 'I can’t fill mine either')],
  },
  {
    t: at('but the cash one'),
    bare: true,
    lines: [big(0.1, 'Tonight'), mid(at('open your banking app'), 'Open your banking app'), mid(at('which kind of eye-sah', 2) - 0.1, 'Check which ISA you’ve got', GRN), sm(at("if it's cash"), 'Cash, and you won’t need it for 5+ years?'), sm(at('have a look at') , 'Have a look at a stocks and shares one.')],
  },
  {t: at('and if you want the cheapest'), end: true, lines: [], outro: {title: 'The cheapest way to a million', sub: 'I did that one already', tiles: ['', 'Watch next'], inside: ['Subscribe', 'The Cheapest Way to Retire a Millionaire in the UK']}},
];
void AMB;
