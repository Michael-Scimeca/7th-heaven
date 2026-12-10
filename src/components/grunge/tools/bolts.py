import sys, numpy as np, os
sys.path.insert(0, __import__('os').path.dirname(__file__))
from lib import fbm, smoothstep, save_mask
from scipy import ndimage
from PIL import Image, ImageDraw

M = '../textures/marks'
B = '../textures/brush'

# classic bolt outline, drawn big then scaled by the viewBox
BOLT = [(66, 4), (14, 92), (48, 92), (34, 172), (92, 72), (58, 72)]

def subdivide(pts, per_edge=9):
    """Add points along each edge so the outline can be roughened."""
    out = []
    n = len(pts)
    for i in range(n):
        x0, y0 = pts[i]
        x1, y1 = pts[(i + 1) % n]
        for k in range(per_edge):
            t = k / per_edge
            out.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t))
    return np.array(out)

def rough(pts, amp, seed, smooth=1.1):
    r = np.random.default_rng(seed)
    p = np.array(pts, float)
    n = len(p)
    p[:, 0] += ndimage.gaussian_filter1d(r.normal(0, amp, n), smooth, mode='wrap')
    p[:, 1] += ndimage.gaussian_filter1d(r.normal(0, amp, n), smooth, mode='wrap')
    return p

def d_of(p):
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in p) + ' Z'

def write(name, w, h, body, stroke=None):
    attrs = 'fill="currentColor"' if stroke is None else (
        f'fill="none" stroke="currentColor" stroke-width="{stroke}" '
        'stroke-linecap="round" stroke-linejoin="round"')
    open(f'{M}/{name}', 'w').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" {attrs} '
        f'aria-hidden="true">{body}</svg>')
    print('wrote', name)

# 1. sharp bolt — clean edges, just a touch of hand-cut wobble
write('bolt-01.svg', 106, 180, f'<path d="{d_of(rough(subdivide(BOLT, 5), 0.7, 1))}"/>')

# 2. hand-cut bolt — torn, like it was ripped out of paper
write('bolt-02.svg', 106, 180, f'<path d="{d_of(rough(subdivide(BOLT, 14), 2.6, 7, 0.8))}"/>')

# 3. outlined bolt
write('bolt-outline.svg', 106, 180, f'<path d="{d_of(rough(subdivide(BOLT, 7), 1.4, 13))}"/>', stroke=7)

# 4. double bolt — the ⚡⚡ pair
left = rough(subdivide(BOLT, 7), 1.6, 21) * 0.86
right = rough(subdivide(BOLT, 7), 1.6, 29) * 0.86
right[:, 0] += 96
body = f'<path d="{d_of(left)}"/><path d="{d_of(right)}"/>'
write('bolt-double.svg', 196, 160, body)

# 5. strike — a bolt with branching forks
segs = [f'<path d="{d_of(rough(subdivide(BOLT, 7), 1.5, 33))}"/>']
r = np.random.default_rng(44)
forks = [[(50, 70), (22, 44), (30, 30)], [(44, 112), (78, 128), (70, 146)], [(60, 36), (88, 22)]]
for i, f in enumerate(forks):
    p = rough(np.array(f, float), 1.8, 50 + i)
    segs.append('<path fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" '
                f'stroke-linejoin="round" d="M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in p) + '"/>')
write('bolt-strike.svg', 110, 180, ''.join(segs))

# 6. small spark bolt — accent size, chunkier so it holds up tiny
SMALL = [(40, 2), (8, 52), (28, 52), (18, 96), (54, 40), (34, 40)]
write('bolt-spark.svg', 62, 100, f'<path d="{d_of(rough(subdivide(SMALL, 6), 1.0, 61))}"/>')

# ---- painted bolt: same silhouette, run through the brush treatment ----
def painted_bolt(w, h, seed):
    sc = w / 106
    img = Image.new('L', (w, h), 0)
    pts = rough(subdivide(BOLT, 12), 2.2, seed, 0.9) * sc
    ImageDraw.Draw(img).polygon([tuple(p) for p in pts], fill=255)
    a = np.array(img).astype(np.float64) / 255.0

    # ragged, bitten edges
    en = fbm((h, w), octaves=4, base=50, persistence=0.6, seed=seed + 1)
    blur = ndimage.gaussian_filter(a, 2.5)
    rim = (blur > 0.02) & (blur < 0.98)
    a[rim] = np.clip(a[rim] + (en[rim] - 0.46) * 1.9, 0, 1)

    # bristle gaps running down the stroke
    rr = np.random.default_rng(seed + 2)
    st = rr.random((max(4, h // 40), w))
    st = ndimage.zoom(st, (h / st.shape[0], 1), order=3)[:h, :w]
    st = ndimage.gaussian_filter(st, (3, 0.8))
    st = (st - st.min()) / (np.ptp(st) + 1e-9)
    a *= smoothstep(0.30, 0.52, st)
    a *= 0.74 + 0.32 * fbm((h, w), octaves=4, base=16, seed=seed + 3)
    return np.clip(a, 0, 1)

for i, seed in enumerate([5, 77], start=1):
    save_mask(painted_bolt(530, 900, seed), f'{B}/brush-bolt-0{i}.png')
    print(f'wrote brush-bolt-0{i}.png')
