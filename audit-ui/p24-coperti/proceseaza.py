# P24 — procesare: fundal lavanda → transparent (flood fill din margini), decupaj, încadrare
# în zona sigură (lățime ≤ 80%, înălțime ≤ 44% din cadru), centrare, 512×512 RGBA WEBP.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

SRC = 'audit-ui/p24-coperti'
OUT = 'public/courses/p24'
CANVAS = 512
BOX_W, BOX_H = 0.80, 0.44
TOL = 42  # distanța de culoare față de fundalul margine

def process(name: str) -> dict:
    im = Image.open(f'{SRC}/brut-{name}.png').convert('RGB')
    a = np.asarray(im).astype(int)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(edge, axis=0)
    close = np.abs(a - bg).sum(axis=2) <= TOL
    # regiunea de fundal = componentele "apropiate de fundal" care ating marginea
    lab, _ = ndimage.label(close)
    border_labels = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgmask = np.isin(lab, list(border_labels))
    fg = ~bgmask
    # curățare: păstrează componentele mari, umple golurile mici din obiect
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
    scale = min(CANVAS * BOX_W / bw, CANVAS * BOX_H / bh)
    nw, nh = max(1, round(bw * scale)), max(1, round(bh * scale))
    obj = obj.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
    canvas.alpha_composite(obj, ((CANVAS - nw) // 2, (CANVAS - nh) // 2))
    canvas.save(f'{OUT}/{name}.webp', 'WEBP', quality=92, method=6)
    return {'name': name, 'bg': bg.astype(int).tolist(), 'bbox_src': [int(x0), int(y0), int(x1), int(y1)], 'placed': [nw, nh], 'scale': round(scale, 3)}

if __name__ == '__main__':
    for n in sys.argv[1:]:
        print(process(n))
