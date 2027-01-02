import glob, json, os, re, sys

# THE GATE for the first rule: no figure on screen that the voice does not say, printed the way it is said.
# It finds every piece of text that carries a figure (a digit, a pound sign or a per cent sign) in the TSX sources
# and checks each figure against the words the voice says IN THAT SECTION'S OWN SCENES. It exits non-zero if a
# figure is not said there, or is printed with a minus sign (a loss is red and carries the voice's own word:
# "gone", "down", "falls"; it never carries a minus sign, unless the voice itself says "minus" there and the line
# ends with a comment quoting it:   // said: minus three grand).
#   python3 -I tools/said.py                    every section file (sections/S1.tsx to S8.tsx)
#   python3 -I tools/said.py sections/S3.tsx    one file (a file that is not a section is checked against the
#                                               whole script)
# When the voice says a figure in a way this tool cannot work out (£300,000 said as "three hundred" IS understood;
# something like "a third of a million" is not), end the line with a comment naming the words that say it:
#       <Figure to="£333,000" ... />   // said: a third of a million
# and the tool checks that those words are spoken in the section instead. A string built at run time (`${...}`)
# cannot be checked: it is listed, and it is yours to check by eye.
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.abspath(os.path.join(here, '..'))
files = [os.path.abspath(f) for f in sys.argv[1:]] or sorted(glob.glob(os.path.join(root, 'sections', '*.tsx')))

src = open(os.path.join(root, 'script.ts'), encoding='utf-8').read()
SCRIPT = json.loads(src[src.index('= [') + 2:src.rindex(']') + 1])
tsrc = open(os.path.join(root, 'time.ts'), encoding='utf-8').read()
SECTION_SCENES = json.loads(re.search(r'SECTION_SCENES[^=]*=\s*(\[\[.*?\]\]);', tsrc).group(1))

def norm(s):
    s = s.lower().replace('-', ' ').replace('per cent', 'percent').replace('%', ' percent')
    s = re.sub(r"[^a-z0-9£ ]+", ' ', s)
    s = re.sub(r'\ba (hundred|thousand|million)\b', r'one \1', s)
    return ' ' + ' '.join(s.split()) + ' '

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def words(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + (' ' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' and ' + words(n % 100) if n % 100 else '')
    if n < 1000000: return words(n // 1000) + ' thousand' + ((' and ' if n % 1000 < 100 else ' ') + words(n % 1000) if n % 1000 else '')
    return words(n // 1000000) + ' million' + ((' and ' if n % 1000000 < 100 else ' ') + words(n % 1000000) if n % 1000000 else '')

def ways(tok):
    """The ways the voice may say a printed figure."""
    pound = tok.startswith('£'); pct = tok.endswith('%'); pence = tok.endswith('p')
    body = tok.strip('£%p')
    whole, _, dec = body.replace(',', '').partition('.')
    n = int(whole); out = set()
    out.add(words(n))
    if 1000 <= n < 10000 and ',' not in body and not pound and not pct and not dec:      # a year
        out.add(words(n // 100) + ' ' + (words(n % 100) if n % 100 >= 10 else ('hundred' if n % 100 == 0 else 'oh ' + words(n % 100))))
    if 1000 <= n < 10000: out.add(words(n // 100) + ' hundred' + (' and ' + words(n % 100) if n % 100 else ''))
    if n >= 1000 and n % 1000 == 0:
        out.add(words(n // 1000) + ' grand')
        out.add(words(n // 1000) + ' k')
        if n >= 100000: out.add(words(n // 1000))      # "just under three hundred"
    if n >= 1000000 and n % 100000 == 0: out.add(words(n // 1000000) + (' point ' + ONES[(n % 1000000) // 100000] if n % 1000000 else '') + ' million')
    if dec: out = {w + ' point ' + ' '.join(ONES[int(d)] for d in dec) for w in out}
    out |= {w.replace(' and ', ' ') for w in out}
    if pct: out = {w + ' percent' for w in out}
    if pence: out = {w + ' pence' for w in out} | {w + ' p' for w in out}
    return {norm(w) for w in out}

STR = re.compile(r"([\w-]+=)?(?:'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`)")
JSX = re.compile(r'>\s*([^<>{}=;()\[\]&|\n]*[0-9£%][^<>{}=;()&|\n]*?)\s*<')
TEXT_ATTR = {'to=', 'from=', 'text=', 'label=', 'prefix=', 'title=', 'cash=', 'invested='}
MACHINE = re.compile(r'^(#[0-9a-fA-F]{3,8}|url\(.*|[\w$./{}-]*|[-\d.,\s]*|[MLHVCSQAZmlhvcsqaz][-\d.,\s\w]*|-?\d+(\.\d+)?(px|%|em|deg)|none|[a-z-]+\([^)]*\).*)$')
FIGURE = re.compile(r'^[-−+]?£?\d{1,3}(,\d{3})+(\.\d+)?%?$|^[-−+]?£\d+|^[-−+]?\d+(\.\d+)?%$|^(19|20)\d\d$')
TOKEN = re.compile(r'£?\d[\d,]*(?:\.\d+)?(?:%|p\b)?')
MINUS = re.compile(r'[-−–]\s*£?\d')

def keep(s, attr):
    if not re.search(r'[0-9£%]', s): return False
    if attr and attr not in TEXT_ATTR: return False
    if '£' in s or attr in TEXT_ATTR: return True
    if FIGURE.match(s.strip()): return True
    if '${' in s and not re.search(r'[£%]', re.sub(r'\$\{[^}]*\}', '', s)): return False
    if MACHINE.match(s.strip()): return False
    return bool(re.search(r'[A-Za-z£%]', s))

n = bad = loose = 0
for path in files:
    rel = os.path.relpath(path, root)
    m = re.search(r'S([1-8])\.tsx$', path)
    scenes = range(SECTION_SCENES[int(m.group(1)) - 1][0], SECTION_SCENES[int(m.group(1)) - 1][1] + 1) if m else range(1, len(SCRIPT) + 1)
    where = f'scenes {scenes[0]}-{scenes[-1]}' if m else 'the script'
    spoken = {k: norm(SCRIPT[k - 1]['text']) for k in scenes}
    for i, line in enumerate(open(path, encoding='utf-8'), 1):
        t = line.strip()
        if t.startswith('//') or t.startswith('*') or t.startswith('/*') or t.startswith('import '): continue
        allow = re.search(r'//\s*said:\s*(.+?)\s*(\*/\})?$', line)
        line = re.sub(r'\s//\s.*$', '', line)
        found = [(next(g for g in mm.groups()[1:] if g is not None), mm.group(1)) for mm in STR.finditer(line)] + [(mm.group(1), None) for mm in JSX.finditer(line)]
        for s, attr in found:
            if not keep(s, attr): continue
            n += 1
            if MINUS.search(s) and not (allow and 'minus' in norm(allow.group(1)).split()):
                bad += 1; print(f'FAIL  {rel}:{i}: "{s}" is printed with a minus sign: print it red with the word the voice uses instead'); continue
            if '${' in s:
                loose += 1; print(f'look  {rel}:{i}: "{s}" is built at run time: check it against the script by eye'); continue
            if allow:
                hit = [k for k in scenes if norm(allow.group(1)) in spoken[k]]
                if hit: print(f'ok    {rel}:{i}: "{s}" said as "{allow.group(1)}" in scene {hit[0]}')
                else: bad += 1; print(f'FAIL  {rel}:{i}: "{s}": the words "{allow.group(1)}" are not spoken in {where}')
                continue
            for tok in TOKEN.findall(s):
                if not re.search(r'\d', tok): continue
                hit = [k for k in scenes if any(w in spoken[k] for w in ways(tok))]
                if hit: print(f'ok    {rel}:{i}: "{tok}" is said in scene {hit[0]}' + (f' (and {len(hit) - 1} more)' if len(hit) > 1 else ''))
                else: bad += 1; print(f'FAIL  {rel}:{i}: "{tok}" (in "{s}") is not said in {where}')
print(f'{n} strings with a figure in {len(files)} files: {bad} not said, {loose} to check by eye')
sys.exit(1 if bad else 0)
