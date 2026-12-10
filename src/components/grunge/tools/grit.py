import sys, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from lib import fbm, smoothstep, save_mask
from scipy import ndimage
from PIL import Image

G = '../textures/grit'
r = np.random.default_rng(99)

def wrap_noise(n, sigma):
    x = np.random.default_rng(int(sigma * 100) + n).random((n, n))
    return ndimage.gaussian_filter(x, sigma, mode='wrap')

# --- film grain (tileable) ---
n = 1024
g = np.random.default_rng(1).normal(0.5, 0.18, (n, n))
g = ndimage.gaussian_filter(g, 0.6, mode='wrap')
g = (g - g.min()) / np.ptp(g)
save_mask((np.abs(g - 0.5) * 2) ** 1.7 * 0.55, f'{G}/grain.png')
print('grain.png 1024 tileable')

# --- halftone dots (tileable) ---
n, step = 600, 20
ys, xs = np.mgrid[0:n, 0:n].astype(np.float64)
fx = (xs % step) - step / 2
fy = (ys % step) - step / 2
d = np.sqrt(fx ** 2 + fy ** 2)
save_mask(smoothstep(step * 0.26, step * 0.16, d) * 0.85, f'{G}/halftone.png')
print('halftone.png 600 tileable')

# --- canvas weave (tileable) ---
n, p = 512, 8
ys, xs = np.mgrid[0:n, 0:n].astype(np.float64)
weave = (np.sin(xs / p * np.pi) ** 2) * 0.5 + (np.sin(ys / p * np.pi) ** 2) * 0.5
weave = weave * 0.6 + wrap_noise(n, 1.2) * 0.4
weave = (weave - weave.min()) / np.ptp(weave)
save_mask(weave * 0.30, f'{G}/canvas-weave.png')
print('canvas-weave.png 512 tileable')

# --- dust, specks and hair scratches (overlay, not tiled) ---
H = W = 1600
a = np.zeros((H, W))
ys, xs = np.mgrid[0:H, 0:W].astype(np.float64)
rr = np.random.default_rng(4)
for _ in range(420):                      # specks
    cy, cx = rr.integers(0, H), rr.integers(0, W)
    rad = rr.uniform(0.6, 3.2)
    a = np.maximum(a, np.exp(-((ys - cy) ** 2 + (xs - cx) ** 2) / (2 * rad ** 2)) * rr.uniform(0.35, 1.0))
for _ in range(26):                       # hair-like scratches
    steps = rr.integers(60, 240)
    cy, cx = rr.uniform(0, H), rr.uniform(0, W)
    ang = rr.uniform(0, 6.28)
    pts = []
    for _ in range(steps):
        ang += rr.normal(0, 0.14)
        cy += np.sin(ang) * 2.2
        cx += np.cos(ang) * 2.2
        if 0 <= cy < H and 0 <= cx < W:
            pts.append((int(cy), int(cx)))
    for (py, px) in pts:
        a[py, px] = max(a[py, px], rr.uniform(0.5, 0.95))
a = ndimage.gaussian_filter(a, 0.7)
a = np.clip(a / (a.max() + 1e-9), 0, 1)
save_mask(a * 0.9, f'{G}/dust-scratches.png')
print('dust-scratches.png 1600')

# --- photocopy / xerox noise (tileable) ---
n = 800
x = fbm((n, n), octaves=5, base=10, seed=12)
x = smoothstep(0.42, 0.62, x)
x = ndimage.gaussian_filter(x, 0.5, mode='wrap')
save_mask(x * 0.42, f'{G}/photocopy.png')
print('photocopy.png 800')
