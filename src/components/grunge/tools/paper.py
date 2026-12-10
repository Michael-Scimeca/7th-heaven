import sys, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from lib import fbm, smoothstep, save_mask
from scipy import ndimage

PAPER = '../textures/paper'
TAPE  = '../textures/tape'

# ---------- torn edge SVG ----------
def torn_points(width, amp, seed, n=260, flip=False):
    r = np.random.default_rng(seed)
    xs = np.linspace(0, width, n)
    coarse = ndimage.gaussian_filter(r.random(n), 9)
    mid    = ndimage.gaussian_filter(r.random(n), 3)
    fine   = ndimage.gaussian_filter(r.random(n), 0.7)
    y = 0.55 * coarse + 0.30 * mid + 0.15 * fine
    y = (y - y.min()) / (np.ptp(y) + 1e-9)
    # occasional deeper bites, like a real rip
    for _ in range(r.integers(3, 6)):
        i = r.integers(10, n - 10)
        w = r.integers(3, 9)
        y[max(0, i - w):i + w] += r.uniform(0.25, 0.5)
    y = np.clip(y, 0, 1.4) * amp
    if flip:
        y = amp * 1.4 - y
    return xs, y

def write_torn_svg(path, width=1200, height=60, amp=42, seed=1, side='top'):
    xs, ys = torn_points(width, amp, seed)
    if side == 'top':
        pts = ' '.join(f'{x:.1f},{y:.1f}' for x, y in zip(xs, ys))
        d = f'M0,{height} L0,{ys[0]:.1f} L{pts} L{width},{height} Z'
    else:
        pts = ' '.join(f'{x:.1f},{height - y:.1f}' for x, y in zip(xs, ys))
        d = f'M0,0 L0,{height - ys[0]:.1f} L{pts} L{width},0 Z'
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
           f'preserveAspectRatio="none" fill="currentColor" aria-hidden="true">'
           f'<path d="{d}"/></svg>')
    open(path, 'w').write(svg)
    print('wrote', path.split('/')[-1])

for i, seed in enumerate([11, 23, 37], start=1):
    write_torn_svg(f'{PAPER}/torn-edge-top-0{i}.svg', seed=seed, side='top')
for i, seed in enumerate([41, 59], start=1):
    write_torn_svg(f'{PAPER}/torn-edge-bottom-0{i}.svg', seed=seed, side='bottom')

# ---------- torn paper card mask (all four sides ripped) ----------
def torn_card(w, h, amp=28, seed=5):
    r = np.random.default_rng(seed)
    a = np.ones((h, w))
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float64)
    def edge_profile(n, seed):
        rr = np.random.default_rng(seed)
        e = (0.55 * ndimage.gaussian_filter(rr.random(n), 11)
             + 0.30 * ndimage.gaussian_filter(rr.random(n), 3.5)
             + 0.15 * ndimage.gaussian_filter(rr.random(n), 0.8))
        e = (e - e.min()) / (np.ptp(e) + 1e-9)
        return e
    top    = edge_profile(w, seed + 1) * amp
    bottom = edge_profile(w, seed + 2) * amp
    left   = edge_profile(h, seed + 3) * amp
    right  = edge_profile(h, seed + 4) * amp
    a[ys < top[None, :]] = 0
    a[ys > (h - 1 - bottom[None, :])] = 0
    a[xs < left[:, None]] = 0
    a[xs > (w - 1 - right[:, None])] = 0
    # fibrous fringe along the rip
    fringe = fbm((h, w), octaves=3, base=120, seed=seed + 9)
    band = ndimage.gaussian_filter(a, 3)
    rim = (band > 0.05) & (band < 0.97)
    a[rim] = np.clip(a[rim] + (fringe[rim] - 0.45) * 1.6, 0, 1)
    return np.clip(a, 0, 1)

for i, seed in enumerate([5, 19], start=1):
    save_mask(torn_card(1400, 1000, seed=seed), f'{PAPER}/torn-card-mask-0{i}.png')
    print('wrote', f'torn-card-mask-0{i}.png')

# ---------- tape strips ----------
def tape(w, h, seed=0, angle_jitter=True):
    r = np.random.default_rng(seed)
    a = np.ones((h, w))
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float64)
    # torn ends
    def end_profile(n, seed):
        rr = np.random.default_rng(seed)
        e = (0.6 * ndimage.gaussian_filter(rr.random(n), 5)
             + 0.4 * ndimage.gaussian_filter(rr.random(n), 1.2))
        return (e - e.min()) / (np.ptp(e) + 1e-9)
    le = end_profile(h, seed + 1) * w * 0.07
    re = end_profile(h, seed + 2) * w * 0.07
    a[xs < le[:, None]] = 0
    a[xs > (w - 1 - re[:, None])] = 0
    # slightly uneven long edges
    te = end_profile(w, seed + 3) * h * 0.06
    be = end_profile(w, seed + 4) * h * 0.06
    a[ys < te[None, :]] = 0
    a[ys > (h - 1 - be[None, :])] = 0
    # translucency: creases and grain
    creases = fbm((h, w), octaves=3, base=6, seed=seed + 5)
    grain = fbm((h, w), octaves=2, base=90, seed=seed + 6)
    body = 0.52 + 0.22 * creases + 0.10 * grain
    # brighter rails along the long edges, like light catching the tape
    dist = np.abs(ys - h / 2) / (h / 2)
    body += 0.18 * smoothstep(0.55, 1.0, dist)
    return np.clip(a * np.clip(body, 0, 1), 0, 1)

for i, (seed, w, h) in enumerate([(7, 900, 190), (21, 1100, 160), (33, 700, 210)], start=1):
    save_mask(tape(w, h, seed=seed), f'{TAPE}/tape-0{i}.png')
    print('wrote', f'tape-0{i}.png', f'{w}x{h}')
