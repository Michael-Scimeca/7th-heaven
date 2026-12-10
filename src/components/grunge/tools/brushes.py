import sys, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from lib import fbm, smoothstep, save_mask
from scipy import ndimage

OUT = '../textures/brush'

def streaks(h, w, stretch=55, sigma_y=0.8, seed=0):
    """Long horizontal bristle streaks: fast variation across y, slow along x."""
    r = np.random.default_rng(seed)
    n = r.random((h, max(4, w // stretch)))
    n = ndimage.zoom(n, (1, w / n.shape[1]), order=3)[:h, :w]
    if n.shape[1] < w:
        n = np.pad(n, ((0, 0), (0, w - n.shape[1])), mode='edge')
    n = ndimage.gaussian_filter(n, sigma=(sigma_y, 2))
    return (n - n.min()) / (np.ptp(n) + 1e-9)

def stroke(w, h, profile, seed=0, wave_amp=0.04, wave_freq=1.3,
           edge_noise=0.30, edge_freq=70, dry=0.42, dry_bias=0.55,
           end_chop=0.10, speck=True):
    r = np.random.default_rng(seed)
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float64)
    t = xs / (w - 1)
    ph = r.uniform(0, 6.28)
    cy = h / 2 + (np.sin(t * wave_freq * 6.28 + ph) * 0.6
                  + np.sin(t * wave_freq * 2.9 * 6.28 + ph * 1.7) * 0.4) * wave_amp * h
    hw = np.maximum(profile(t) * (h / 2), 1e-6)
    d = np.abs(ys - cy) / hw

    # ragged boundary: push the edge in/out with high-frequency noise
    en = fbm((h, w), octaves=4, base=edge_freq, persistence=0.62, seed=seed + 101)
    en2 = fbm((h, w), octaves=3, base=edge_freq * 3, persistence=0.5, seed=seed + 202)
    d = d + (en - 0.5) * edge_noise + (en2 - 0.5) * edge_noise * 0.5

    a = 1.0 - smoothstep(0.97, 1.02, d)

    # dry-brush: bristle gaps, stronger toward the edges of the stroke
    st = streaks(h, w, stretch=48, seed=seed + 303)
    st2 = streaks(h, w, stretch=150, sigma_y=2.2, seed=seed + 404)
    bristle = 0.62 * st + 0.38 * st2
    edgeward = np.clip(np.abs(ys - cy) / hw, 0, 1) ** 1.4
    cut = dry * (dry_bias + (1 - dry_bias) * edgeward)
    a *= smoothstep(cut, cut + 0.16, bristle)

    # chopped, dry ends rather than clean tapers
    ends = smoothstep(0, end_chop, t) * smoothstep(0, end_chop, 1 - t)
    end_n = fbm((h, w), octaves=3, base=24, seed=seed + 505)
    a *= smoothstep(0.18, 0.75, ends * 0.72 + end_n * 0.42)

    # tonal variation so it doesn't look flat
    a *= 0.72 + 0.34 * fbm((h, w), octaves=4, base=18, seed=seed + 606)
    a = np.clip(a, 0, 1)

    if speck:
        sp = fbm((h, w), octaves=2, base=160, seed=seed + 707)
        near = smoothstep(1.55, 0.98, d)
        a = np.maximum(a, (sp > 0.80) * near * r.uniform(0.45, 0.8))
    return np.clip(a, 0, 1), cy, hw

def add_drips(a, cy, hw, w, h, n=6, seed=0):
    r = np.random.default_rng(seed)
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float64)
    for _ in range(n):
        px = int(r.integers(int(w * 0.08), int(w * 0.92)))
        top = cy[0, px] + hw[0, px] * 0.80
        length = r.uniform(0.12, 0.40) * h
        wid = r.uniform(0.008, 0.022) * h
        ty = (ys - top) / length
        taper = np.clip(1 - ty, 0, 1) ** 0.75
        bulb = np.exp(-((ty - 0.90) ** 2) / 0.010) * 1.0
        rad = np.maximum(wid * (taper + bulb), 1e-6)
        drip = np.exp(-((xs - px) ** 2) / (2 * rad ** 2))
        drip[(ty < 0) | (ty > 1.04)] = 0
        a = np.maximum(a, drip * 0.95)
    return np.clip(a, 0, 1)

jobs = []
for i, (seed, p) in enumerate([(3, 2.4), (17, 1.5), (41, 3.4)], start=1):
    jobs.append((f'brush-swipe-0{i}.png', 2600, 440,
                 lambda t, p=p: (np.sin(np.clip(t, 0, 1) * np.pi) ** (1 / p)) * 0.94,
                 dict(seed=seed, wave_amp=0.06, edge_noise=0.34, dry=0.46, end_chop=0.14), None))
for i, seed in enumerate([5, 29, 53], start=1):
    jobs.append((f'brush-block-0{i}.png', 2000, 540,
                 lambda t: 0.84 + 0.10 * np.sin(t * 8.3) + 0.05 * np.sin(t * 3.1 + 1.0),
                 dict(seed=seed, wave_amp=0.026, wave_freq=1.0, edge_noise=0.26,
                      dry=0.34, dry_bias=0.7, end_chop=0.045), None))
jobs.append(('brush-drip-01.png', 2000, 760,
             lambda t: 0.56 + 0.07 * np.sin(t * 6.1),
             dict(seed=71, wave_amp=0.022, edge_noise=0.24, dry=0.32, dry_bias=0.72, end_chop=0.05), 'drip'))
for i, seed in enumerate([83, 97], start=1):
    jobs.append((f'brush-slash-0{i}.png', 1500, 520,
                 lambda t: (np.sin(np.clip(t, 0, 1) * np.pi) ** 0.5) * 0.78,
                 dict(seed=seed, wave_amp=0.10, wave_freq=0.7, edge_noise=0.40,
                      dry=0.56, dry_bias=0.40, end_chop=0.20), None))

for name, w, h, prof, kw, special in jobs:
    a, cy, hw = stroke(w, h, prof, **kw)
    if special == 'drip':
        a = add_drips(a, cy, hw, w, h, seed=kw['seed'])
    save_mask(a, f'{OUT}/{name}')
    print('wrote', name, f'{w}x{h}')
