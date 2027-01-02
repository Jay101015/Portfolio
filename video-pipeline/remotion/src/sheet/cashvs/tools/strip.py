import argparse, fcntl, json, os, subprocess, sys, tempfile, time
from PIL import Image, ImageDraw, ImageFont

# A contact sheet of any composition, straight from a bundle (no video needed): each picked frame is rendered as a
# still at half size, two at a time in one browser, with its frame number printed on it. Run with: python3 -I tools/strip.py ...
# Like a render it first takes one of the machine's two slots (see tools/render.sh) and waits if both are taken.
# BUNDLE is a folder printed by tools/render.sh ("tools/render.sh bundle" makes one without rendering).
#   strip.py BUNDLE CashVsKit out.jpg --every 10                  every 10th frame of the whole composition
#   strip.py BUNDLE CashVs out.jpg --every 15 --first 2291 --last 3413    every 15th frame of one section
#   strip.py BUNDLE CashVs out.jpg --frames 2740 2741 2742 2743   consecutive frames round a landing
#   strip.py BUNDLE CashVs out.jpg --scenes 1 2 4 7 --world       the first frame of those scenes, labelled with the
#                                                                 year and the pounds in each tower (CashVs only)
ap = argparse.ArgumentParser()
ap.add_argument('bundle'); ap.add_argument('comp'); ap.add_argument('out')
ap.add_argument('--every', type=int); ap.add_argument('--first', type=int, default=0); ap.add_argument('--last', type=int)
ap.add_argument('--frames', type=int, nargs='*'); ap.add_argument('--scenes', type=int, nargs='*')
ap.add_argument('--world', action='store_true', help='label each tile with the world state on that frame')
ap.add_argument('--cols', type=int, default=6); ap.add_argument('--tile', type=int, default=480, help='tile width in the sheet')
ap.add_argument('--scale', type=float, default=0.5); ap.add_argument('--jobs', type=int, default=2)
ap.add_argument('--crop', type=int, nargs=4, metavar=('X', 'Y', 'W', 'H'), help='show only this part of each frame (in full-size pixels): for a close look at a roll or a landing')
a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__))
remotion = os.path.abspath(os.path.join(here, '..', '..', '..', '..'))
rem = os.path.join(remotion, 'node_modules', '.bin', 'remotion')

def state(args):
    r = subprocess.run([os.path.join(here, 'state.sh')] + [str(x) for x in args], capture_output=True, text=True, check=True)
    return r.stdout

notes = {}
if a.scenes:
    rows = json.loads(state(['--scenes']))['scenes']
    frames = [rows[n - 1]['frame'] for n in a.scenes]
    for n in a.scenes: notes[rows[n - 1]['frame']] = f'scene {n}  '
elif a.frames:
    frames = a.frames
else:
    last = a.last
    if last is None:
        comps = subprocess.run([rem, 'compositions', a.bundle], capture_output=True, text=True, cwd=remotion).stdout
        import re
        m = re.search(r'(?m)^\s*' + re.escape(a.comp) + r'\s+\S+\s+\S+\s+(\d+)', comps)
        if not m: sys.exit('could not read the length of ' + a.comp + '; pass --last')
        last = int(m.group(1)) - 1
    frames = list(range(a.first, last + 1, a.every or 10))
if a.world:
    for line in state(frames).strip().splitlines():
        s = json.loads(line)
        notes[s['frame']] = notes.get(s['frame'], '') + f"{s['year']}  cash {s['cash']:,}  invested {s['invested']:,}  stamps {s['stamps']}"

# one of the two machine-wide slots, and a shared lock on the bundle so that "render.sh clean" leaves it alone
build = os.environ.get('CASHVS_BUILD') or (open(os.path.join(here, '.build-dir')).readline().strip() if os.path.exists(os.path.join(here, '.build-dir')) else os.path.join(tempfile.gettempdir(), 'cashvs-build'))
os.makedirs(os.path.join(build, 'slots'), exist_ok=True)
slot = None; told = False
while slot is None:
    for n in (1, 2):
        fh = open(os.path.join(build, 'slots', f'slot{n}'), 'w')
        try:
            fcntl.flock(fh, fcntl.LOCK_EX | fcntl.LOCK_NB); slot = fh; break
        except OSError:
            fh.close()
    if slot is None:
        if not told: print('waiting for a render slot (two jobs are running) ...', file=sys.stderr); told = True
        time.sleep(3)
if os.path.isdir(a.bundle):
    held = open(a.bundle.rstrip('/') + '.lock', 'w'); fcntl.flock(held, fcntl.LOCK_SH)

tmp = tempfile.mkdtemp(dir=os.path.dirname(os.path.abspath(a.out)) or '.')
# one browser for the whole sheet (tools/stills.mjs), a.jobs stills at a time
r = subprocess.run(['node', os.path.join(here, 'stills.mjs'), a.bundle, a.comp, tmp, str(a.scale), str(a.jobs)] + [str(f) for f in frames], capture_output=True, text=True, cwd=remotion)
files = [os.path.join(tmp, f'f{f:06d}.png') for f in frames]
missing = [f for f, p in zip(frames, files) if not os.path.exists(p)]
if missing: sys.exit(f'frames {missing[:8]} did not render:\n{r.stdout[-3000:]}\n{r.stderr[-3000:]}')

tw = a.tile; th = tw * 9 // 16
if a.crop: th = tw * a.crop[3] // a.crop[2]
font = ImageFont.load_default(size=max(14, tw // 30))
band = font.size + 12 if notes else 0   # long labels get a band of their own above the picture
cols = min(a.cols, len(frames)); rows_n = (len(frames) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows_n * (th + band)), (255, 255, 255))
dr = ImageDraw.Draw(sheet)
for n, (f, p) in enumerate(zip(frames, files)):
    im = Image.open(p).convert('RGB')
    if a.crop:
        k = im.width / 1920
        im = im.crop((int(a.crop[0] * k), int(a.crop[1] * k), int((a.crop[0] + a.crop[2]) * k), int((a.crop[1] + a.crop[3]) * k)))
    im = im.resize((tw, th), Image.LANCZOS)
    x0, y0 = (n % cols) * tw, (n // cols) * (th + band)
    sheet.paste(im, (x0, y0 + band))
    label = f'f{f}' + ('  ' + notes[f] if f in notes else '')
    if band:
        dr.rectangle([x0, y0, x0 + tw - 2, y0 + band - 1], fill=(4, 27, 60))
        dr.text((x0 + 8, y0 + 5), label, font=font, fill=(248, 249, 248))
    else:
        w = dr.textlength(label, font=font)
        dr.rectangle([x0 + 5, y0 + 5, x0 + 5 + w + 12, y0 + 5 + font.size + 10], fill=(4, 27, 60))
        dr.text((x0 + 11, y0 + 8), label, font=font, fill=(248, 249, 248))
    os.remove(p)
os.rmdir(tmp)
sheet.save(a.out, quality=90)
print(a.out, len(frames), 'tiles')
