import numpy as np
from PIL import Image
from scipy import ndimage

rng = np.random.default_rng(7)

def fbm(shape, octaves=5, base=4, persistence=0.55, seed=None):
    """Fractal noise in 0..1."""
    r = np.random.default_rng(seed) if seed is not None else rng
    h, w = shape
    total = np.zeros(shape, dtype=np.float64)
    amp, norm = 1.0, 0.0
    freq = base
    for _ in range(octaves):
        gh, gw = max(2, int(freq)), max(2, int(freq * w / h))
        g = r.random((gh, gw))
        layer = ndimage.zoom(g, (h / gh, w / gw), order=3)
        layer = layer[:h, :w]
        if layer.shape != shape:
            layer = np.pad(layer, ((0, h - layer.shape[0]), (0, w - layer.shape[1])), mode='edge')
        total += layer * amp
        norm += amp
        amp *= persistence
        freq *= 2
    out = total / norm
    return (out - out.min()) / (np.ptp(out) + 1e-9)

def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0 + 1e-9), 0, 1)
    return t * t * (3 - 2 * t)

def save_mask(alpha, path, color=(255, 255, 255)):
    """Save a float 0..1 alpha array as an RGBA PNG mask (white + alpha)."""
    a = np.clip(alpha, 0, 1)
    h, w = a.shape
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = color
    rgba[..., 3] = (a * 255).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(path, optimize=True)
    return path

def bristles(shape, density=90, seed=None):
    """Horizontal streak texture emulating bristle marks."""
    r = np.random.default_rng(seed) if seed is not None else rng
    h, w = shape
    n = r.random((h, max(8, w // 60)))
    n = ndimage.zoom(n, (1, w / n.shape[1]), order=3)[:h, :w]
    n = ndimage.gaussian_filter(n, sigma=(0.6, 14))
    fine = r.random((h, 1)).repeat(w, axis=1)
    fine = ndimage.gaussian_filter(fine, sigma=(0.8, 0))
    out = 0.6 * n + 0.4 * fine
    return (out - out.min()) / (np.ptp(out) + 1e-9)

def ragged(alpha, grit, amount=0.42, softness=0.10):
    """Eat irregular bites out of the edges using noise."""
    thr = amount * grit
    return smoothstep(thr, thr + softness, alpha)

def speckle(shape, count, rmin=1, rmax=5, seed=None):
    r = np.random.default_rng(seed) if seed is not None else rng
    h, w = shape
    out = np.zeros(shape)
    ys, xs = np.mgrid[0:h, 0:w]
    for _ in range(count):
        cy, cx = r.integers(0, h), r.integers(0, w)
        rad = r.uniform(rmin, rmax)
        sq = (ys - cy) ** 2 + (xs - cx) ** 2
        out = np.maximum(out, np.exp(-sq / (2 * rad ** 2)))
    return out
