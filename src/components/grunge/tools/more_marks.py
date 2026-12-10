import sys, numpy as np, os
sys.path.insert(0, __import__('os').path.dirname(__file__))
from lib import fbm, smoothstep
from scipy import ndimage
from PIL import Image

M='../textures/marks'; F='../textures/frame'
G='../textures/grit'; T='../textures/tape'
P='../textures/paper'
n=0
def svg(name, w, h, body, stroke=None, sw=7):
    global n
    at = 'fill="currentColor"' if stroke is None else f'fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"'
    open(f'{M}/{name}','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" {at} aria-hidden="true">{body}</svg>'); n+=1

def jit(pts, amp, seed, sm=1.0):
    r=np.random.default_rng(seed); p=np.array(pts,float)
    p[:,0]+=ndimage.gaussian_filter1d(r.normal(0,amp,len(p)),sm)
    p[:,1]+=ndimage.gaussian_filter1d(r.normal(0,amp,len(p)),sm)
    return p
def d_(p, close=False): return 'M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in p)+(' Z' if close else '')

# --- geometric / punctuation marks ---
svg('tick.svg',140,120, f'<path d="{d_(jit([(14,64),(52,100),(126,18)],2.0,1))}"/>', stroke=1, sw=14)
svg('plus.svg',120,120, f'<path d="{d_(jit([(60,12),(60,108)],1.5,2))}"/><path d="{d_(jit([(12,60),(108,60)],1.5,3))}"/>', stroke=1, sw=12)
svg('asterisk.svg',140,140, ''.join(f'<path d="{d_(jit([(70-np.cos(a)*56,70-np.sin(a)*56),(70+np.cos(a)*56,70+np.sin(a)*56)],1.6,10+i))}"/>' for i,a in enumerate(np.linspace(0,np.pi,4,endpoint=False))), stroke=1, sw=10)
svg('star-5.svg',200,190, '<path d="M100,6 L124,70 L193,72 L138,113 L158,180 L100,140 L42,180 L62,113 L7,72 L76,70 Z"/>')
svg('heart.svg',200,180, '<path d="M100,170 C30,120 8,84 8,56 C8,28 30,8 56,8 C76,8 92,20 100,36 C108,20 124,8 144,8 C170,8 192,28 192,56 C192,84 170,120 100,170 Z"/>')
svg('triangle.svg',180,160, f'<path d="{d_(jit([(90,8),(172,152),(8,152)],2.5,21), True)}"/>')
svg('diamond.svg',160,180, f'<path d="{d_(jit([(80,6),(154,90),(80,174),(6,90)],2.5,22), True)}"/>')
svg('exclaim.svg',60,180, f'<path d="{d_(jit([(30,10),(26,118)],1.6,23))}"/><circle cx="26" cy="158" r="12"/>', stroke=None)
svg('question.svg',120,180,'<path fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round" d="M26,52 C26,20 94,18 94,54 C94,84 60,86 60,118"/><circle cx="60" cy="158" r="11"/>')
svg('hash.svg',140,140, ''.join(f'<path d="{d_(jit(p,1.4,30+i))}"/>' for i,p in enumerate([[(44,10),(32,130)],[(96,10),(84,130)],[(12,48),(132,48)],[(8,96),(128,96)]])), stroke=1, sw=11)
svg('chevron.svg',110,150, f'<path d="{d_(jit([(22,14),(90,75),(22,136)],1.8,33))}"/>', stroke=1, sw=13)
svg('brackets.svg',200,140, f'<path d="{d_(jit([(56,10),(14,70),(56,130)],1.6,41))}"/><path d="{d_(jit([(144,10),(186,70),(144,130)],1.6,42))}"/>', stroke=1, sw=11)
svg('quotes.svg',200,120, '<path d="M14,16 L62,16 L40,104 L8,104 Z"/><path d="M110,16 L158,16 L136,104 L104,104 Z"/>')
svg('double-underline.svg',420,60, f'<path d="{d_(jit(np.c_[np.linspace(10,410,80), np.full(80,18.0)],2.4,51,1.6))}"/><path d="{d_(jit(np.c_[np.linspace(16,404,80), np.full(80,42.0)],2.8,52,1.6))}"/>', stroke=1, sw=7)
svg('dashes.svg',400,40, ''.join(f'<rect x="{x}" y="12" width="26" height="12"/>' for x in range(8, 390, 44)))
svg('dot-row.svg',400,40, ''.join(f'<circle cx="{x}" cy="20" r="8"/>' for x in range(16, 392, 46)))
# circle outline, hand drawn
t=np.linspace(0,2*np.pi*1.05,200); svg('circle-outline.svg',200,200, f'<path d="{d_(jit(np.c_[100+np.cos(t)*86, 100+np.sin(t)*86],3.0,61,2.0))}"/>', stroke=1, sw=8)
# spiral
t=np.linspace(0,5.2*np.pi,320); r=6+t*5.4
svg('spiral.svg',220,220, f'<path d="{d_(jit(np.c_[110+np.cos(t)*r, 110+np.sin(t)*r],1.6,62,1.4))}"/>', stroke=1, sw=7)
# sun rays
svg('sun-rays.svg',220,220, ''.join(f'<path d="M{110+np.cos(a)*46:.0f},{110+np.sin(a)*46:.0f} L{110+np.cos(a)*100:.0f},{110+np.sin(a)*100:.0f}"/>' for a in np.linspace(0,2*np.pi,12,endpoint=False)), stroke=1, sw=9)
# music note, waveform, play, vinyl, pick, ticket
svg('music-note.svg',140,190,'<path d="M58,150 a26,20 0 1,0 26,20 V54 l44,-14 v88 a26,20 0 1,0 26,20 V12 L58,34 Z"/>')
svg('waveform.svg',420,120, ''.join(f'<rect x="{x}" y="{60-h_//2}" width="12" height="{h_}" rx="0"/>' for x,h_ in zip(range(10,408,22), (np.abs(np.sin(np.arange(19)*1.3))*86+14).astype(int))))
svg('play.svg',160,170,'<path d="M20,10 L150,85 L20,160 Z"/>')
svg('vinyl.svg',200,200,'<circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" stroke-width="7"/><circle cx="100" cy="100" r="62" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="100" cy="100" r="38" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="100" cy="100" r="12"/>')
svg('guitar-pick.svg',160,180,'<path d="M80,6 C124,6 154,34 154,70 C154,112 110,160 80,174 C50,160 6,112 6,70 C6,34 36,6 80,6 Z"/>')
svg('ticket-stub.svg',280,130,'<path d="M8,8 H272 V48 a18,18 0 0,0 0,36 V122 H8 V84 a18,18 0 0,0 0,-36 Z"/>')
svg('arrow-loop.svg',260,200, (lambda t: f'<path fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" d="{d_(jit(np.c_[40+t*170+np.sin(t*6.2)*22, 150-np.sin(t*np.pi)*110],2.0,71,1.8))}"/><path fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" d="{d_(jit([(188,44),(216,58),(202,86)],1.6,72))}"/>')(np.linspace(0,1,70)))
print('marks added:', n)

# --- grunge border frames (opaque border, clear middle) ---
def frame_mask(w,h,seed,thick=0.055):
    r=np.random.default_rng(seed)
    ys,xs=np.mgrid[0:h,0:w].astype(float)
    tw=w*thick; th=h*thick
    def prof(num,seed2,scale):
        rr=np.random.default_rng(seed2)
        e=(0.55*ndimage.gaussian_filter(rr.random(num),13)+0.3*ndimage.gaussian_filter(rr.random(num),4)+0.15*ndimage.gaussian_filter(rr.random(num),1))
        e=(e-e.min())/(np.ptp(e)+1e-9)
        return e*scale
    top=th*(1.1+prof(w,seed+1,1.5)); bot=th*(1.1+prof(w,seed+2,1.5))
    lef=tw*(1.1+prof(h,seed+3,1.5)); rig=tw*(1.1+prof(h,seed+4,1.5))
    a=np.zeros((h,w))
    a[ys<top[None,:]]=1; a[ys>(h-1-bot[None,:])]=1
    a[xs<lef[:,None]]=1; a[xs>(w-1-rig[:,None])]=1
    g=fbm((h,w),octaves=3,base=90,seed=seed+9)
    band=ndimage.gaussian_filter(a,2.5); rim=(band>0.03)&(band<0.98)
    a[rim]=np.clip(a[rim]+(g[rim]-0.5)*1.5,0,1)
    return np.clip(a,0,1)

def save_mask(m,path,levels=32):
    a=(np.round(np.clip(m,0,1)*(levels-1))/(levels-1)*255).astype('uint8')
    Image.merge('LA',[Image.new('L',(a.shape[1],a.shape[0]),255), Image.fromarray(a,'L')]).save(path,optimize=True,compress_level=9)

for i,(seed,th) in enumerate([(7,0.045),(23,0.07),(51,0.03),(77,0.095)], start=1):
    save_mask(frame_mask(1200,750,seed,th), f'{F}/frame-0{i}.png')
print('frames: 4')

# --- extra grit ---
nn=900
scan=np.zeros((nn,nn)); scan[::4,:]=1; scan=ndimage.gaussian_filter(scan,(0.8,0),mode='wrap')
save_mask(scan*0.35, f'{G}/scanlines.png')
r=np.random.default_rng(9)
crum=fbm((700,700),octaves=6,base=5,seed=77)
crum=np.abs(ndimage.sobel(crum,0))+np.abs(ndimage.sobel(crum,1))
crum=(crum-crum.min())/(np.ptp(crum)+1e-9)
save_mask(smoothstep(0.12,0.5,crum)*0.5, f'{G}/crumple.png')
ink=fbm((700,700),octaves=5,base=14,seed=88); save_mask(smoothstep(0.48,0.74,ink)*0.6, f'{G}/ink-bleed.png')
stain=np.zeros((600,600)); yy,xx=np.mgrid[0:600,0:600]
for k in range(3):
    cx,cy,rad=r.uniform(150,450),r.uniform(150,450),r.uniform(90,190)
    d=np.sqrt((xx-cx)**2+(yy-cy)**2)
    stain=np.maximum(stain, smoothstep(rad,rad*0.86,d)*0.5 + np.exp(-((d-rad)**2)/120)*0.8)
stain*= (0.6+0.6*fbm((600,600),octaves=4,base=9,seed=5))
save_mask(np.clip(stain,0,1)*0.55, f'{G}/stain.png')
print('grit: 4 more')

# --- more tape & paper ---
def tape(w,h,seed):
    r=np.random.default_rng(seed); a=np.ones((h,w)); ys,xs=np.mgrid[0:h,0:w].astype(float)
    def ep(num,s):
        rr=np.random.default_rng(s); e=0.6*ndimage.gaussian_filter(rr.random(num),5)+0.4*ndimage.gaussian_filter(rr.random(num),1.2)
        return (e-e.min())/(np.ptp(e)+1e-9)
    a[xs<(ep(h,seed+1)*w*0.07)[:,None]]=0; a[xs>(w-1-(ep(h,seed+2)*w*0.07)[:,None])]=0
    a[ys<(ep(w,seed+3)*h*0.06)[None,:]]=0; a[ys>(h-1-(ep(w,seed+4)*h*0.06)[None,:])]=0
    body=0.52+0.22*fbm((h,w),octaves=3,base=6,seed=seed+5)+0.10*fbm((h,w),octaves=2,base=90,seed=seed+6)
    body+=0.18*smoothstep(0.55,1.0,np.abs(ys-h/2)/(h/2))
    return np.clip(a*np.clip(body,0,1),0,1)
for i,(seed,w,h) in enumerate([(91,520,150),(97,1300,120),(103,340,250)], start=4):
    save_mask(tape(w,h,seed), f'{T}/tape-0{i}.png')
print('tape: 3 more')

for i,seed in enumerate([201,211,223], start=1):
    r=np.random.default_rng(seed); h,w=260,1400
    a=np.ones((h,w)); ys,xs=np.mgrid[0:h,0:w].astype(float)
    def ep(num,s,sc):
        rr=np.random.default_rng(s); e=0.55*ndimage.gaussian_filter(rr.random(num),11)+0.3*ndimage.gaussian_filter(rr.random(num),3.5)+0.15*ndimage.gaussian_filter(rr.random(num),0.8)
        return (e-e.min())/(np.ptp(e)+1e-9)*sc
    a[ys<ep(w,seed+1,h*0.22)[None,:]]=0; a[ys>(h-1-ep(w,seed+2,h*0.22)[None,:])]=0
    g=fbm((h,w),octaves=3,base=120,seed=seed+9); band=ndimage.gaussian_filter(a,3); rim=(band>0.05)&(band<0.97)
    a[rim]=np.clip(a[rim]+(g[rim]-0.45)*1.6,0,1)
    save_mask(np.clip(a,0,1), f'{P}/torn-strip-0{i}.png')
print('paper: 3 strips')
