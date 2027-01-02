import sys, subprocess, numpy as np
# usage: still.py video.mp4 [thresh]
# Per-frame change: decodes at full size (gray), counts pixels whose value moved by more than `thresh` levels from the
# frame before. Reports runs of "static" frames (fewer than 40 changed pixels) longer than 6, and one-frame spikes.
src = sys.argv[1]; th = int(sys.argv[2]) if len(sys.argv) > 2 else 6
W, H = 1920, 1080
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
prev = None; counts = []
while True:
    buf = p.stdout.read(W * H)
    if len(buf) < W * H: break
    a = np.frombuffer(buf, np.uint8).astype(np.int16)
    if prev is not None: counts.append(int((np.abs(a - prev) > th).sum()))
    prev = a
counts = np.array(counts)
print('frames', len(counts) + 1, 'min changed', counts.min(), 'median', int(np.median(counts)))
run = 0; runs = []
for i, c in enumerate(counts):
    if c < 40: run += 1
    else:
        if run > 0: runs.append((i - run + 1, i, run))
        run = 0
if run > 0: runs.append((len(counts) - run + 1, len(counts), run))
print('static runs (first frame, last frame, length):', [r for r in runs if r[2] > 3] or 'none over 3')
print('longest static run:', max([r[2] for r in runs], default=0))
low = [(i + 1, int(c)) for i, c in enumerate(counts) if c < 400]
print('frames with under 400 changed px:', low[:60])
