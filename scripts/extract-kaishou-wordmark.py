"""Turn the Kaishou "7th Heaven" wordmark into SVG outlines plus brush centerlines.

Output: wordmark.json  (viewBox, per-glyph SVG path, per-glyph ordered strokes)
        preview.png    (debug picture: outlines in gray, strokes numbered in color)
"""
import json
import sys
from collections import deque

import numpy as np
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from skimage.morphology import skeletonize

FONT = sys.argv[1]
OUT = sys.argv[2]
TEXT = "7th Heaven"
EM_PX = 400.0
MIN_STROKE = 70  # px; shorter skeleton branches are spurs
STEP = 5  # px between exported points

font = TTFont(FONT)
upm = font["head"].unitsPerEm
S = EM_PX / upm
asc, desc = font["hhea"].ascent, font["hhea"].descent
cmap = font.getBestCmap()
gs = font.getGlyphSet()
hmtx = font["hmtx"]
pil_font = ImageFont.truetype(FONT, int(EM_PX))

NB = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def bfs_far(start, pix):
    """Farthest pixel from start inside pix (set), with parent map."""
    par = {start: None}
    q = deque([start])
    last = start
    while q:
        cur = q.popleft()
        last = cur
        for dy, dx in NB:
            n = (cur[0] + dy, cur[1] + dx)
            if n in pix and n not in par:
                par[n] = cur
                q.append(n)
    return last, par


def components(pix):
    pix = set(pix)
    while pix:
        s = next(iter(pix))
        comp = {s}
        q = deque([s])
        while q:
            cur = q.popleft()
            for dy, dx in NB:
                n = (cur[0] + dy, cur[1] + dx)
                if n in pix and n not in comp:
                    comp.add(n)
                    q.append(n)
        pix -= comp
        yield comp


def longest_paths(pix):
    """Peel the skeleton into strokes: longest path first, then what is left."""
    out = []
    todo = [set(pix)]
    while todo:
        comp = todo.pop()
        if len(comp) < MIN_STROKE:
            continue
        a, _ = bfs_far(next(iter(comp)), comp)
        b, par = bfs_far(a, comp)
        path = []
        cur = b
        while cur is not None:
            path.append(cur)
            cur = par[cur]
        if len(path) < MIN_STROKE:
            continue
        out.append(path)
        # remove the path and a 1px halo so leftovers split cleanly
        gone = set(path)
        for y, x in path:
            for dy, dx in NB:
                gone.add((y + dy, x + dx))
        rest = comp - gone
        todo.extend(components(rest))
    return out


def orient(path):
    """Start a stroke at its upper end; for flat strokes, at its left end."""
    (y0, x0), (y1, x1) = path[0], path[-1]
    ys = [p[0] for p in path]
    flat = abs(y1 - y0) < 0.25 * max(1, max(ys) - min(ys)) or abs(y1 - y0) < 12
    if flat:
        return path if x0 <= x1 else path[::-1]
    return path if y0 <= y1 else path[::-1]


pen_x = 0.0
glyphs = []
width_px = 0.0
for ch in TEXT:
    name = cmap[ord(ch)]
    adv = hmtx[name][0]
    if ch != " ":
        ox, oy = pen_x * S, asc * S
        svg = SVGPathPen(gs, ntos=lambda v: str(int(round(v))))
        gs[name].draw(TransformPen(svg, (S, 0, 0, -S, ox, oy)))
        d = svg.getCommands()

        H = int((asc - desc) * S) + 4
        W = int((pen_x + adv) * S + EM_PX)
        im = Image.new("L", (W, H), 0)
        ImageDraw.Draw(im).text((ox, oy), ch, fill=255, font=pil_font, anchor="ls")
        mask = np.array(im) > 127
        dt = ndi.distance_transform_edt(mask)
        smooth = ndi.gaussian_filter(mask.astype(float), 5) > 0.5
        sk = skeletonize(smooth)
        pix = set(map(tuple, np.argwhere(sk)))
        strokes = []
        for path in longest_paths(pix)[:5]:
            path = orient(path)
            pts = path[::STEP]
            if pts[-1] != path[-1]:
                pts.append(path[-1])
            rad = np.array([dt[y, x] for y, x in pts])
            k = np.ones(3) / 3
            rad = np.convolve(np.pad(rad, 1, mode="edge"), k, mode="valid")
            strokes.append([[int(x), int(y), round(float(r), 1)] for (y, x), r in zip(pts, rad)])
        ys, xs = np.where(mask)
        glyphs.append(
            {
                "char": ch,
                "d": d,
                "box": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())],
                "strokes": strokes,
            }
        )
        width_px = max(width_px, float(xs.max()))
    pen_x += adv

# tight viewBox around the ink
x0 = min(g["box"][0] for g in glyphs) - 20
y0 = min(g["box"][1] for g in glyphs) - 20
x1 = max(g["box"][2] for g in glyphs) + 20
y1 = max(g["box"][3] for g in glyphs) + 20
data = {"viewBox": [x0, y0, x1 - x0, y1 - y0], "glyphs": glyphs}
json.dump(data, open(OUT + "/wordmark.json", "w"), separators=(",", ":"))

# debug preview
prev = Image.new("RGB", (x1 - x0, y1 - y0), "white")
dr = ImageDraw.Draw(prev)
pen_x = 0.0
for ch in TEXT:
    name = cmap[ord(ch)]
    if ch != " ":
        dr.text((pen_x * S - x0, asc * S - y0), ch, fill=(200, 200, 200), font=pil_font, anchor="ls")
    pen_x += hmtx[name][0]
cols = [(230, 30, 30), (30, 90, 230), (20, 160, 60), (230, 140, 0), (160, 30, 200), (0, 170, 170)]
for g in glyphs:
    for i, st in enumerate(g["strokes"]):
        c = cols[i % len(cols)]
        dr.line([(p[0] - x0, p[1] - y0) for p in st], fill=c, width=4)
        sx, sy = st[0][0] - x0, st[0][1] - y0
        dr.ellipse((sx - 9, sy - 9, sx + 9, sy + 9), fill=c)
        dr.text((sx + 12, sy - 8), str(i + 1), fill=(0, 0, 0))
prev.save(OUT + "/preview.png")
print("viewBox", data["viewBox"], "glyphs", [(g["char"], len(g["strokes"]), sum(len(s) for s in g["strokes"])) for g in glyphs])
