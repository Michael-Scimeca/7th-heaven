"""Cut many usable pieces out of the four real paint scans."""
import sys, numpy as np, os
sys.path.insert(0, __import__('os').path.dirname(__file__))
from PIL import Image

OUT = '../textures/paint'
SRC = [
    ('a', '/mnt/user-data/uploads/31c4d0e7-image.png'),
    ('b', '/mnt/user-data/uploads/2e8dded2-image.png'),
    ('c', '/home/claude/psd_in/composite.png'),
    ('d', '/mnt/user-data/uploads/7thHeaven/_to_delete/stylepeek/peek3.png'),
]

def mask_from(path, textured=True):
    arr = np.array(Image.open(path).convert('RGBA')).astype(np.float32)
    rgb, al = arr[..., :3], arr[..., 3] / 255.0
    if not textured:
        return np.clip(al, 0, 1)
    gb = (rgb[..., 1] + rgb[..., 2]) / 2 / 255.0
    d = np.clip(1.0 - gb * 1.15, 0, 1)
    ref = d[al > 0.5]
    d = d / (np.percentile(ref, 92) + 1e-6) if ref.size else d
    return np.clip(al * np.clip(d, 0, 1), 0, 1)

def trim(m, t=0.02):
    ys, xs = np.where(m > t)
    if not len(ys): return m
    return m[ys.min():ys.max()+1, xs.min():xs.max()+1]

def save(m, name, levels=48):
    m = trim(np.clip(m, 0, 1))
    if m.shape[0] < 8 or m.shape[1] < 8: return 0
    a = (np.round(m * (levels - 1)) / (levels - 1) * 255).astype('uint8')
    Image.merge('LA', [Image.new('L', (a.shape[1], a.shape[0]), 255),
                       Image.fromarray(a, 'L')]).save(f'{OUT}/{name}.png', optimize=True, compress_level=9)
    return os.path.getsize(f'{OUT}/{name}.png')

n = 0
for key, path in SRC:
    tex = trim(mask_from(path, True))
    sol = trim(mask_from(path, False))
    h, w = tex.shape

    save(tex, f'paint-{key}'); n += 1
    save(sol, f'paint-{key}-solid'); n += 1
    save(tex[:, ::-1], f'paint-{key}-flip'); n += 1
    save(np.rot90(tex), f'paint-{key}-vertical'); n += 1          # vertical stroke / divider
    save(np.rot90(sol), f'paint-{key}-vertical-solid'); n += 1

    # thirds: short daubs and stroke ends
    third = w // 3
    save(tex[:, :third], f'paint-{key}-start'); n += 1            # the loaded end
    save(tex[:, third:2*third], f'paint-{key}-mid'); n += 1       # even body, tiles well
    save(tex[:, 2*third:], f'paint-{key}-end'); n += 1            # the dry, ragged end

    # a squat chunk for small highlights behind one word
    save(tex[:, int(w*0.28):int(w*0.62)], f'paint-{key}-chunk'); n += 1

print('derived', n, 'paint pieces')
print('total size %.0f KB' % (sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))/1024))
