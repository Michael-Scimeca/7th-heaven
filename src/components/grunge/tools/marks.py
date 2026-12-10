import numpy as np
from scipy import ndimage

M = '../textures/marks'

def svg(name, w, h, body, stroke=True, sw=7):
    attrs = ('fill="none" stroke="currentColor" stroke-width="%s" '
             'stroke-linecap="round" stroke-linejoin="round"' % sw) if stroke else 'fill="currentColor"'
    out = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
           f'{attrs} aria-hidden="true">{body}</svg>')
    open(f'{M}/{name}', 'w').write(out)
    print('wrote', name)

def jitter(pts, amp=2.2, seed=0, smooth=1.0):
    r = np.random.default_rng(seed)
    p = np.array(pts, dtype=float)
    n = len(p)
    jx = ndimage.gaussian_filter1d(r.normal(0, amp, n), smooth)
    jy = ndimage.gaussian_filter1d(r.normal(0, amp, n), smooth)
    p[:, 0] += jx; p[:, 1] += jy
    return p

def path(p, close=False):
    d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in p)
    return d + (' Z' if close else '')

# 1. scribble underline — three passes back and forth
segs = []
for k, seed in enumerate([1, 2, 3]):
    t = np.linspace(0, 1, 90)
    x = t * 580 + 10
    y = 40 + np.sin(t * 6.2 + k) * 7 + k * 5
    segs.append(f'<path d="{path(jitter(np.c_[x, y], 2.6, seed, 1.4))}"/>')
svg('scribble-underline.svg', 600, 90, ''.join(segs), sw=6)

# 2. circle scribble
segs = []
for k, seed in enumerate([11, 12]):
    t = np.linspace(0, 2.25 * np.pi, 160)
    x = 300 + np.cos(t) * (250 - k * 6)
    y = 150 + np.sin(t) * (118 - k * 5)
    segs.append(f'<path d="{path(jitter(np.c_[x, y], 3.4, seed, 2.0))}"/>')
svg('circle-scribble.svg', 600, 300, ''.join(segs), sw=6)

# 3. curved arrow
t = np.linspace(0, 1, 70)
x = 20 + t * 300
y = 180 - np.sin(t * np.pi * 0.85) * 130
body = f'<path d="{path(jitter(np.c_[x, y], 2.0, 21, 2.0))}"/>'
head = jitter([(300, 55), (322, 62), (316, 95)], 1.6, 22)
body += f'<path d="{path(head)}"/>'
svg('arrow-curve.svg', 360, 200, body, sw=7)

# 4. straight tapered arrow
body = (f'<path d="{path(jitter([(10, 100), (250, 100)], 1.4, 31))}"/>'
        f'<path d="{path(jitter([(195, 62), (252, 100), (195, 138)], 1.8, 32))}"/>')
svg('arrow-straight.svg', 270, 200, body, sw=7)

# 5. four-point sparkle
d = ('M100,8 C112,70 130,88 192,100 C130,112 112,130 100,192 '
     'C88,130 70,112 8,100 C70,88 88,70 100,8 Z')
svg('star-4.svg', 200, 200, f'<path d="{d}"/>', stroke=False)

# 6. radiating burst
segs = []
rr = np.random.default_rng(7)
for i in range(14):
    ang = i / 14 * 2 * np.pi + rr.uniform(-.06, .06)
    r0, r1 = 26, rr.uniform(62, 104)
    segs.append(f'<path d="M{100+np.cos(ang)*r0:.1f},{100+np.sin(ang)*r0:.1f} '
                f'L{100+np.cos(ang)*r1:.1f},{100+np.sin(ang)*r1:.1f}"/>')
svg('burst.svg', 200, 200, ''.join(segs), sw=6)

# 7. lightning zigzag
pts = [(20, 20), (70, 70), (40, 86), (96, 150), (62, 108), (100, 92), (56, 40)]
svg('zigzag.svg', 130, 170, f'<path d="{path(jitter(pts, 1.6, 41), close=True)}"/>', stroke=False)

# 8. squiggle
t = np.linspace(0, 1, 120)
x = t * 280 + 10
y = 40 + np.sin(t * 5 * np.pi) * 24
svg('squiggle.svg', 300, 80, f'<path d="{path(jitter(np.c_[x, y], 1.6, 51, 1.5))}"/>', sw=7)

# 9. barcode
rr = np.random.default_rng(13)
bars, x = [], 6
while x < 414:
    w = float(rr.choice([3, 3, 5, 8, 12]))
    if rr.random() > 0.3:
        bars.append(f'<rect x="{x:.0f}" y="0" width="{w:.0f}" height="120"/>')
    x += w + rr.choice([3, 4, 6])
svg('barcode.svg', 420, 120, ''.join(bars), stroke=False)

# 10. X / cross mark
body = (f'<path d="{path(jitter([(14, 14), (126, 126)], 2.2, 61))}"/>'
        f'<path d="{path(jitter([(126, 14), (14, 126)], 2.2, 62))}"/>')
svg('cross.svg', 140, 140, body, sw=9)

# 11. corner bracket
svg('corner-bracket.svg', 120, 120, f'<path d="{path(jitter([(10, 10), (10, 110), (110, 110)], 1.2, 71))}"/>', sw=8)

# 12. badge ring — circle path for <textPath>
ring = ('<defs><path id="badgeRing" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" /></defs>'
        '<circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" stroke-width="3"/>'
        '<circle cx="100" cy="100" r="52" fill="none" stroke="currentColor" stroke-width="3"/>')
open(f'{M}/badge-ring.svg', 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" aria-hidden="true">{ring}</svg>')
print('wrote badge-ring.svg')
