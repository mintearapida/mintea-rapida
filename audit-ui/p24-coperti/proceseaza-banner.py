# P24 v2 — copertă la formatul cardului (1080×432): fundal lavanda → transparent,
# decupaj, încadrare în zona vizibilă (lățime ≤ 66%, înălțime ≤ 80%), centrare.
# object-cover păstrează înălțimea completă și taie doar lateral (≈16–56 px pe fiecare parte).
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

SRC = 'audit-ui/p24-coperti'
OUT = 'public/courses/p24'
W, H = 1080, 432
BOX_W, BOX_H = 0.66, 0.80
TOL = 42
SOURCES = {'cover': 'cover', 'ch1': 'ch1-v2', 'ch2': 'ch2-v2', 'ch3': 'ch3', 'ch4': 'ch4-v2'}

def process(out_name: str) -> dict:
    src = SOURCES[out_name]
    im = Image.open(f'{SRC}/brut-{src}.png').convert('RGB')
    a = np.asarray(im).astype(int)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(edge, axis=0)
    close = np.abs(a - bg).sum(axis=2) <= TOL
    lab, _ = ndimage.label(close)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(border))
    fg = ndimage.binary_opening(fg, iterations=2)
    lab2, n = ndimage.label(fg)
    sizes = ndimage.sum(fg, lab2, range(1, n + 1))
    keep = np.isin(lab2, [i + 1 for i, s in enumerate(sizes) if s > fg.size * 0.002])
    keep = ndimage.binary_fill_holes(keep)
    ys, xs = np.where(keep)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([a, keep.astype(np.uint8) * 255]).astype(np.uint8)
    obj = Image.fromarray(rgba, 'RGBA').crop((x0, y0, x1, y1))
    bw, bh = obj.size
    scale = min(W * BOX_W / bw, H * BOX_H / bh)
    nw, nh = max(1, round(bw * scale)), max(1, round(bh * scale))
    obj = obj.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    canvas.alpha_composite(obj, ((W - nw) // 2, (H - nh) // 2))
    canvas.save(f'{OUT}/{out_name}.webp', 'WEBP', quality=90, method=6)
    return {'name': out_name, 'placed': [nw, nh], 'height_pct': round(nh / H * 100, 1), 'width_pct': round(nw / W * 100, 1)}

if __name__ == '__main__':
    for n in sys.argv[1:]:
        print(process(n))
