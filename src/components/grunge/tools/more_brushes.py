import sys, numpy as np, os
sys.path.insert(0, __import__('os').path.dirname(__file__))
from lib import fbm, smoothstep
from scipy import ndimage
from PIL import Image

B = '../textures/brush'
S = '../textures/splatter'

def save(m, path, levels=40):
    m = np.clip(m,0,1)
    ys,xs = np.where(m>0.02)
    if len(ys): m = m[ys.min():ys.max()+1, xs.min():xs.max()+1]
    a = (np.round(m*(levels-1))/(levels-1)*255).astype('uint8')
    Image.merge('LA',[Image.new('L',(a.shape[1],a.shape[0]),255), Image.fromarray(a,'L')]).save(
        path, optimize=True, compress_level=9)

def stamp_path(h, w, pts, widths):
    """Rasterise a polyline with a varying half-width."""
    a = np.zeros((h, w))
    for (x, y), r in zip(pts, widths):
        r = max(r, 0.7)
        x0, x1 = max(0,int(x-r-1)), min(w,int(x+r+2))
        y0, y1 = max(0,int(y-r-1)), min(h,int(y+r+2))
        if x1<=x0 or y1<=y0: continue
        yy, xx = np.ogrid[y0:y1, x0:x1]
        d = np.sqrt((xx-x)**2 + (yy-y)**2)
        np.maximum(a[y0:y1, x0:x1], np.clip(1.4 - d/r*1.4, 0, 1), out=a[y0:y1, x0:x1])
    return np.clip(a, 0, 1)

def texturise(a, seed, angle=0.0, dry=0.42, edge=0.30, grit=46):
    rng = np.random.default_rng(seed)
    h, w = a.shape
    en = fbm((h,w), octaves=4, base=grit, persistence=0.6, seed=seed+1)
    blur = ndimage.gaussian_filter(a, 2.2)
    rim = (blur>0.02)&(blur<0.99)
    a = a.copy()
    a[rim] = np.clip(a[rim] + (en[rim]-0.46)*1.8, 0, 1)
    big = int(np.hypot(h,w))+8
    n = rng.random((max(4,big//30), big))
    n = ndimage.zoom(n, (big/n.shape[0], 1), order=3)[:big,:big]
    n = ndimage.gaussian_filter(n, (2.2,0.7))
    if angle: n = ndimage.rotate(n, angle, reshape=False, order=1, mode='reflect')
    oy, ox = (big-h)//2, (big-w)//2
    st = n[oy:oy+h, ox:ox+w]
    st = (st-st.min())/(np.ptp(st)+1e-9)
    a *= smoothstep(dry*0.72, dry*0.72+0.2, st)
    a *= 0.74 + 0.32*fbm((h,w), octaves=4, base=16, seed=seed+3)
    return np.clip(a,0,1)

made = 0
def emit(name, folder, a, seed, angle=0, dry=0.42, edge=0.3):
    global made
    save(texturise(a, seed, angle, dry, edge), f'{folder}/{name}.png'); made += 1

# ---- thin liner strokes ----
for i,(seed,amp) in enumerate([(11,26),(27,46),(43,14)], start=1):
    h,w = 220, 1700
    t = np.linspace(0,1,900); x = 30+t*(w-60)
    y = h/2 + np.sin(t*np.pi*(1.4+i*0.5))*amp + np.sin(t*np.pi*5)*5
    widths = 7 + 4*np.sin(t*np.pi*2+i)
    emit(f'liner-0{i}','brush'.join([B.rsplit('/',1)[0]+'/brush','']).rstrip('/') if False else B,
         stamp_path(h,w,np.c_[x,y],widths), seed, 0, 0.38)

# ---- fat impasto slabs ----
for i,seed in enumerate([5,61,83], start=1):
    h,w = 560, 1800
    t = np.linspace(0,1,700); x = 40+t*(w-80)
    y = h/2 + np.sin(t*np.pi*1.1+seed)*18
    widths = (h*0.40) * (0.86 + 0.12*np.sin(t*7.3+seed))
    emit(f'impasto-0{i}', B, stamp_path(h,w,np.c_[x,y],widths), seed, 0, 0.30)

# ---- comma / daub strokes ----
for i,seed in enumerate([7,19,37,53], start=1):
    h,w = 520, 620
    t = np.linspace(0,1,420)
    ang = np.pi*(0.25+0.5*t) + seed
    x = 310 + np.cos(ang)*(210*(1-t*0.55))
    y = 250 + np.sin(ang)*(170*(1-t*0.5)) + t*110
    widths = 54*(1-t)**0.75 + 5
    emit(f'daub-0{i}', B, stamp_path(h,w,np.c_[x,y],widths), seed, -30, 0.44)

# ---- X / cross strokes ----
for i,seed in enumerate([23,71], start=1):
    h,w = 640, 640
    a = np.zeros((h,w))
    for k,(p0,p1) in enumerate([((70,70),(570,570)),((570,80),(80,560))]):
        t = np.linspace(0,1,320)
        x = p0[0]+(p1[0]-p0[0])*t + np.sin(t*np.pi*2+k)*9
        y = p0[1]+(p1[1]-p0[1])*t + np.cos(t*np.pi*2+k)*9
        widths = 34*np.sin(np.clip(t,0,1)*np.pi)**0.4 + 6
        a = np.maximum(a, stamp_path(h,w,np.c_[x,y],widths))
    emit(f'cross-stroke-0{i}', B, a, seed, -45, 0.48)

# ---- painted rings ----
for i,(seed,sweep) in enumerate([(13,1.85),(29,2.3),(59,1.2)], start=1):
    h,w = 620, 820
    t = np.linspace(0,sweep*np.pi,520)
    x = 410 + np.cos(t)*330
    y = 310 + np.sin(t)*230
    widths = 26*(0.5+0.6*np.sin(t*0.9+seed)) + 10
    emit(f'ring-0{i}', B, stamp_path(h,w,np.c_[x,y],widths), seed, 0, 0.46)

# ---- scrub / zigzag ----
for i,seed in enumerate([31,67], start=1):
    h,w = 460, 1500
    t = np.linspace(0,1,900)
    x = 40+t*(w-80)
    y = h/2 + np.sin(t*np.pi*(7+i*3))*(h*0.30)
    widths = 30 + 10*np.sin(t*11)
    emit(f'scrub-0{i}', B, stamp_path(h,w,np.c_[x,y],widths), seed, 0, 0.5)

# ---- chisel / roller ----
for i,(seed,hh) in enumerate([(41,300),(79,220)], start=1):
    h,w = hh, 1600
    t = np.linspace(0,1,520); x = 30+t*(w-60); y = np.full_like(t, h/2)
    widths = np.full_like(t, h*0.40) * (0.92+0.08*np.sin(t*18))
    emit(f'roller-0{i}', B, stamp_path(h,w,np.c_[x,y],widths), seed, 0, 0.26)

# ---- splatter / drips / blobs ----
rng = np.random.default_rng(3)
for i in range(1,5):
    h,w = 700, 900
    a = np.zeros((h,w))
    r2 = np.random.default_rng(100+i)
    cx, cy = w*0.45, h*0.5
    for _ in range(r2.integers(26, 60)):
        ang = r2.uniform(0, 6.28); dist = abs(r2.normal(0, 190))
        x, y = cx+np.cos(ang)*dist, cy+np.sin(ang)*dist
        rad = max(2.0, r2.normal(16, 11) * (1 - dist/640))
        if not (0<x<w and 0<y<h): continue
        yy, xx = np.ogrid[0:h,0:w]
        a = np.maximum(a, np.exp(-(((xx-x)**2+(yy-y)**2)/(2*rad**2))))
        if r2.random() > 0.72:   # a tail on some droplets
            tl = r2.uniform(20, 90)
            tt = np.linspace(0,1,40)
            px = x+np.cos(ang)*tl*tt; py = y+np.sin(ang)*tl*tt
            a = np.maximum(a, stamp_path(h,w,np.c_[px,py], rad*0.5*(1-tt)+1))
    a = smoothstep(0.26, 0.5, a)
    save(texturise(a, 200+i, 0, 0.22, 0.26), f'{S}/splatter-0{i}.png'); made += 1

for i in range(1,4):
    h,w = 760, 420
    a = np.zeros((h,w))
    r2 = np.random.default_rng(300+i)
    for k in range(r2.integers(3,6)):
        x0 = r2.uniform(60, w-60); L = r2.uniform(260, 680)
        tt = np.linspace(0,1,260)
        px = x0 + np.sin(tt*3+k)*5
        py = 30 + tt*L
        rad = r2.uniform(9,19)*(1-tt*0.75) + 3 + np.exp(-((tt-0.97)**2)/0.0012)*9
        a = np.maximum(a, stamp_path(h,w,np.c_[px,py], rad))
    save(texturise(a, 400+i, 90, 0.2, 0.22), f'{S}/drip-0{i}.png'); made += 1

for i in range(1,4):
    h,w = 620, 760
    r2 = np.random.default_rng(500+i)
    t = np.linspace(0, 2*np.pi, 300)
    rr = 210 + 70*np.sin(t*2.3+i) + 45*np.sin(t*3.7+i*2)
    x = w/2 + np.cos(t)*rr*1.05
    y = h/2 + np.sin(t)*rr*0.78
    a = stamp_path(h,w,np.c_[x,y], np.full_like(t, 60.0))
    a = ndimage.binary_fill_holes(a > 0.3).astype(float)
    a = ndimage.gaussian_filter(a, 2)
    save(texturise(a, 600+i, -20, 0.3, 0.3), f'{S}/blob-0{i}.png'); made += 1

print('new brush/splatter assets:', made)
