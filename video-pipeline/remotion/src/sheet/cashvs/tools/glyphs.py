# Glyph outlines and advance widths for the three faces the kit draws, straight from the font files that ship in
# node_modules/@fontsource (no font library needed). Writes ../glyphs.ts. Type drawn from outlines sits exactly
# where it is put, to a fraction of a pixel, and its width is known exactly (browser text is snapped to whole pixels
# and kerned, so neither is true of it).
#   python3 -I tools/glyphs.py
import struct, json, sys, os, zlib, math

def woff_to_ttf(d):
    sig, flavor, length, numTables, _r, totalSfntSize = struct.unpack('>4sIIHHI', d[:20])
    assert sig == b'wOFF'
    tables = []
    off = 44
    for i in range(numTables):
        tag, o, cl, ol, cs = struct.unpack('>4sIIII', d[off:off + 20]); off += 20
        raw = d[o:o + cl]
        if cl != ol: raw = zlib.decompress(raw)
        tables.append((tag, raw, cs))
    es = int(math.log2(numTables)); sr = (2 ** es) * 16
    out = struct.pack('>IHHHH', flavor, numTables, sr, es, numTables * 16 - sr)
    pos = 12 + 16 * numTables
    body = b''
    for tag, raw, cs in tables:
        out += struct.pack('>4sIII', tag, cs, pos, len(raw))
        pad = (4 - len(raw) % 4) % 4
        body += raw + b'\0' * pad
        pos += len(raw) + pad
    return out + body

def load(f):
    n = struct.unpack('>H', f[4:6])[0]
    T = {}
    for i in range(n):
        tag, _, off, ln = struct.unpack('>4sIII', f[12 + 16 * i:28 + 16 * i])
        T[tag.decode()] = f[off:off + ln]
    upm = struct.unpack('>H', T['head'][18:20])[0]
    locfmt = struct.unpack('>h', T['head'][50:52])[0]
    ng = struct.unpack('>H', T['maxp'][4:6])[0]
    loca = T['loca']
    offs = [struct.unpack('>H', loca[2 * i:2 * i + 2])[0] * 2 for i in range(ng + 1)] if locfmt == 0 else [struct.unpack('>I', loca[4 * i:4 * i + 4])[0] for i in range(ng + 1)]
    # cmap: take a format 4 or 12 subtable
    cm = T['cmap']; nt = struct.unpack('>H', cm[2:4])[0]; cmap = {}
    for i in range(nt):
        pid, eid, off = struct.unpack('>HHI', cm[4 + 8 * i:12 + 8 * i])
        fmt = struct.unpack('>H', cm[off:off + 2])[0]
        if fmt == 4:
            segc = struct.unpack('>H', cm[off + 6:off + 8])[0] // 2
            ends = struct.unpack(f'>{segc}H', cm[off + 14:off + 14 + 2 * segc])
            starts = struct.unpack(f'>{segc}H', cm[off + 16 + 2 * segc:off + 16 + 4 * segc])
            deltas = struct.unpack(f'>{segc}h', cm[off + 16 + 4 * segc:off + 16 + 6 * segc])
            ro = off + 16 + 6 * segc
            ranges = struct.unpack(f'>{segc}H', cm[ro:ro + 2 * segc])
            for s in range(segc):
                for c in range(starts[s], ends[s] + 1):
                    if c == 0xFFFF: continue
                    if ranges[s] == 0: g = (c + deltas[s]) & 0xFFFF
                    else:
                        p = ro + 2 * s + ranges[s] + 2 * (c - starts[s])
                        g = struct.unpack('>H', cm[p:p + 2])[0]
                        if g: g = (g + deltas[s]) & 0xFFFF
                    cmap.setdefault(c, g)
        elif fmt == 12:
            ngr = struct.unpack('>I', cm[off + 12:off + 16])[0]
            for k in range(ngr):
                a, b, g0 = struct.unpack('>III', cm[off + 16 + 12 * k:off + 28 + 12 * k])
                for c in range(a, b + 1): cmap.setdefault(c, g0 + c - a)
    glyf = T['glyf']
    nh = struct.unpack('>H', T['hhea'][34:36])[0]
    hm = T['hmtx']
    def advance(ch):
        gid = cmap.get(ord(ch))
        if gid is None: return None
        return struct.unpack('>H', hm[4 * min(gid, nh - 1):4 * min(gid, nh - 1) + 2])[0]
    def contours(gid, depth=0):
        d = glyf[offs[gid]:offs[gid + 1]]
        if not d: return []
        nc = struct.unpack('>h', d[0:2])[0]
        if nc >= 0:
            ends = struct.unpack(f'>{nc}H', d[10:10 + 2 * nc]) if nc else ()
            npt = (ends[-1] + 1) if nc else 0
            il = struct.unpack('>H', d[10 + 2 * nc:12 + 2 * nc])[0]
            p = 12 + 2 * nc + il
            flags = []
            while len(flags) < npt:
                fl = d[p]; p += 1; flags.append(fl)
                if fl & 8:
                    r = d[p]; p += 1; flags.extend([fl] * r)
            xs = []; x = 0
            for fl in flags:
                if fl & 2:
                    dx = d[p]; p += 1; x += dx if fl & 16 else -dx
                elif not fl & 16:
                    x += struct.unpack('>h', d[p:p + 2])[0]; p += 2
                xs.append(x)
            ys = []; y = 0
            for fl in flags:
                if fl & 4:
                    dy = d[p]; p += 1; y += dy if fl & 32 else -dy
                elif not fl & 32:
                    y += struct.unpack('>h', d[p:p + 2])[0]; p += 2
                ys.append(y)
            out = []; s = 0
            for e in ends:
                out.append([(xs[i], ys[i], flags[i] & 1) for i in range(s, e + 1)]); s = e + 1
            return out
        out = []; p = 10
        while True:
            fl, g2 = struct.unpack('>HH', d[p:p + 4]); p += 4
            if fl & 1: a1, a2 = struct.unpack('>hh', d[p:p + 4]); p += 4
            else: a1, a2 = struct.unpack('>bb', d[p:p + 2]); p += 2
            m = [1, 0, 0, 1]
            if fl & 8: m[0] = m[3] = struct.unpack('>h', d[p:p + 2])[0] / 16384; p += 2
            elif fl & 0x40: m[0], m[3] = [v / 16384 for v in struct.unpack('>hh', d[p:p + 4])]; p += 4
            elif fl & 0x80: m = [v / 16384 for v in struct.unpack('>hhhh', d[p:p + 8])]; p += 8
            assert fl & 2, 'point-matched composite not supported'
            for c in contours(g2, depth + 1):
                out.append([(m[0] * x + m[2] * y + a1, m[1] * x + m[3] * y + a2, on) for x, y, on in c])
            if not fl & 0x20: break
        return out
    def path(ch):
        gid = cmap.get(ord(ch))
        if gid is None: return None
        segs = []
        for c in contours(gid):
            n = len(c)
            if n == 0: continue
            # start on an on-curve point (or the midpoint of two off-curve ones)
            st = next((i for i in range(n) if c[i][2]), None)
            if st is None:
                sx, sy = (c[0][0] + c[-1][0]) / 2, (c[0][1] + c[-1][1]) / 2; pts = c
            else:
                sx, sy = c[st][0], c[st][1]; pts = c[st + 1:] + c[:st + 1]
            fm = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')
            s = f'M{fm(sx)} {fm(-sy)}'
            i = 0
            while i < len(pts):
                x, y, on = pts[i]
                if on: s += f'L{fm(x)} {fm(-y)}'; i += 1
                else:
                    nx, ny, non = pts[(i + 1) % len(pts)] if i + 1 < len(pts) else (sx, sy, 1)
                    if non: s += f'Q{fm(x)} {fm(-y)} {fm(nx)} {fm(-ny)}'; i += 2
                    else: s += f'Q{fm(x)} {fm(-y)} {fm((x + nx) / 2)} {fm(-(y + ny) / 2)}'; i += 1
            segs.append(s + 'Z')
        return ''.join(segs)
    return upm, path, advance

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = os.path.normpath(os.path.join(HERE, '..', '..', '..', '..', 'node_modules', '@fontsource'))
FACES = [
    ('i8', 'inter/files/inter-latin-800-normal.woff'),
    ('i7', 'inter/files/inter-latin-700-normal.woff'),
    ('cb', 'caveat-brush/files/caveat-brush-latin-400-normal.woff'),
]
CHARS = [chr(c) for c in range(33, 127)] + ['£', '−', '–', '’', '‘', '·', '×', '½', '¼', '¾', '…']
glyph, adv, upms = {}, {}, {}
for face, rel in FACES:
    upm, path, advance = load(woff_to_ttf(open(os.path.join(FILES, rel), 'rb').read()))
    upms[face] = upm
    glyph[face] = {c: path(c) for c in CHARS if path(c)}
    adv[face] = {c: round(advance(c) * 1000 / upm) for c in [' '] + CHARS if advance(c) is not None}
    print(face, 'upm', upm, 'glyphs', len(glyph[face]), 'missing', ''.join(c for c in CHARS if c not in glyph[face]), 'bytes', sum(len(v) for v in glyph[face].values()))
ts = '// Generated by tools/glyphs.py from the font files in node_modules/@fontsource. Do not edit by hand.\n'
ts += '// GLYPH: outlines as SVG path data, y down, in font units (UPM per face). ADV: advance widths per 1000 units.\n'
ts += 'export const UPM: Record<string, number> = ' + json.dumps(upms) + ';\n'
ts += 'export const ADV: Record<string, Record<string, number>> = ' + json.dumps(adv, ensure_ascii=False) + ';\n'
ts += 'export const GLYPH: Record<string, Record<string, string>> = ' + json.dumps(glyph, ensure_ascii=False) + ';\n'
open(os.path.join(HERE, '..', 'glyphs.ts'), 'w').write(ts)
