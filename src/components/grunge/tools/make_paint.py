import sys, numpy as np, os
from PIL import Image

OUT = '../textures/brush'

def load(path):
    arr = np.array(Image.open(path).convert('RGBA')).astype(np.float32)
    return arr[..., :3], arr[..., 3] / 255.0

def textured(rgb, al):
    gb = (rgb[..., 1] + rgb[..., 2]) / 2 / 255.0
    d = np.clip(1.0 - gb * 1.15, 0, 1)
    d = d / (np.percentile(d[al > 0.5], 92) + 1e-6)
    return np.clip(al * np.clip(d, 0, 1), 0, 1)

def solid(al):
    return np.clip(al, 0, 1)

def trim(m, ref, t=0.02):
    ys, xs = np.where(ref > t)
    return m[ys.min():ys.max()+1, xs.min():xs.max()+1]

def save(m, path, levels=48):
    a = np.round(np.clip(m, 0, 1) * (levels - 1)) / (levels - 1) * 255
    a = a.astype('uint8')
    Image.merge('LA', [Image.new('L', (a.shape[1], a.shape[0]), 255),
                       Image.fromarray(a, 'L')]).save(path, optimize=True, compress_level=9)
    return os.path.getsize(path)

for i, src in enumerate(sys.argv[1:], start=1):
    rgb, al = load(src)
    tex, sol = textured(rgb, al), solid(al)
    tex, sol = trim(tex, sol), trim(sol, sol)
    b1 = save(tex, f'{OUT}/brush-paint-0{i}.png')
    b2 = save(sol, f'{OUT}/brush-paint-0{i}-solid.png')
    print(f'brush-paint-0{i}      {tex.shape[1]}x{tex.shape[0]}  {b1/1024:5.0f} KB')
    print(f'brush-paint-0{i}-solid {sol.shape[1]}x{sol.shape[0]}  {b2/1024:5.0f} KB')
