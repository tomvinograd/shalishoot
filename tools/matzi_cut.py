"""Cut a Gemini sprite sheet on a magenta background into single pieces with transparency (מצא את מצי picture mode).

    python tools/matzi_cut.py <sheet.jpg> <cols> <rows> <name>      (needs Pillow, numpy, scipy)

Writes D:/Tom'sStuff/OrGames/shalishoot-art/cut/<name>-NN.png (reading order, right-to-left rows are NOT used: left to
right, top to bottom) and <name>-preview.png (every piece on grass and on sand, with its number).
The background = magenta pixels connected to the picture's border (flood fill), so a pink shirt inside an outline stays.
Small loose bits (juggling balls, a dropped ice cream) join the piece of the grid cell they sit in.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

src, cols, rows, name = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
OUT = Path(r"D:/Tom'sStuff/OrGames/shalishoot-art/cut"); OUT.mkdir(parents=True, exist_ok=True)
im = np.asarray(Image.open(src).convert('RGB')).astype(np.int32)
H, W, _ = im.shape
R, G, B = im[..., 0], im[..., 1], im[..., 2]
# how magenta a pixel is: red and blue high, green low
mag = (np.minimum(R, B) - G)
near = (mag > 95) & (R > 150) & (B > 150)
# background = near-magenta regions touching the border
lab, n = ndimage.label(near)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))
# holes inside a figure (between an arm and the body, inside a stroller): pure magenta only - a pink shirt is
# (250, 88, 150), the background (249, 8, 241)
bg |= (R > 200) & (B > 200) & (G < 70)
bg |= (mag > 110) & (G < 90) & (R > 140) & (B > 140)   # magenta seen through thin parts (a window, a roof rack), darker after JPEG
bg = ndimage.binary_closing(bg, iterations=1) | bg
fg = ~bg
fg = ndimage.binary_opening(fg, iterations=1)
# soft edge: alpha from magenta-ness on the pixels next to the background
ring = fg & ndimage.binary_dilation(bg, iterations=2)
alpha = np.where(fg, 255, 0).astype(np.float64)
spill = np.clip((mag - 30) / 90.0, 0, 1)
alpha[ring] = 255 * (1 - spill[ring] * 0.85)
rgb = im.astype(np.float64)
m = np.clip(np.minimum(R, B) - G, 0, None).astype(np.float64)
for c in (0, 2):   # remove the magenta tint on the edge pixels
    rgb[..., c] = np.where(ring, rgb[..., c] - m * 0.8, rgb[..., c])
rgb = np.clip(rgb, 0, 255)
# pieces: connected parts, joined per grid cell
plab, pn = ndimage.label(fg)
cw, ch = W / cols, H / rows
cells = {}
for i, sl in enumerate(ndimage.find_objects(plab), 1):
    if sl is None:
        continue
    msk = plab[sl] == i
    size = int(msk.sum())
    if size < 40:
        continue
    ys, xs = np.nonzero(msk)
    cy, cx = sl[0].start + ys.mean(), sl[1].start + xs.mean()
    k = (min(rows - 1, int(cy // ch)), min(cols - 1, int(cx // cw)))
    cells.setdefault(k, []).append(i)
pieces = []
for (r, c) in sorted(cells):
    ids = cells[(r, c)]
    msk = np.isin(plab, ids)
    ys, xs = np.nonzero(msk)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    a = np.where(msk[y0:y1, x0:x1], alpha[y0:y1, x0:x1], 0)
    out = np.dstack([rgb[y0:y1, x0:x1], a]).astype(np.uint8)
    p = OUT / f'{name}-{len(pieces) + 1:02d}.png'
    Image.fromarray(out, 'RGBA').save(p)
    pieces.append((p, x1 - x0, y1 - y0))
print(f'{len(pieces)} pieces (grid {cols}x{rows} = {cols * rows})')
for p, w, h in pieces:
    print(f'  {p.name}: {w}x{h}')
# preview: each piece on grass and sand, numbered
cell = 190
pv = Image.new('RGB', (cols * cell * 2, rows * cell), (40, 40, 40))
d = ImageDraw.Draw(pv)
for k, (p, w, h) in enumerate(pieces):
    r, c = divmod(k, cols)
    sp = Image.open(p)
    s = min((cell - 20) / w, (cell - 30) / h, 1)
    sp = sp.resize((max(1, int(w * s)), max(1, int(h * s))), Image.LANCZOS)
    for half, col in ((0, (96, 160, 70)), (1, (232, 206, 150))):
        x = (half * cols + c) * cell
        d.rectangle([x + 2, r * cell + 2, x + cell - 2, r * cell + cell - 2], fill=col)
        pv.paste(sp, (x + (cell - sp.width) // 2, r * cell + cell - 8 - sp.height), sp)
        d.text((x + 6, r * cell + 4), str(k + 1), fill=(0, 0, 0))
pv.save(OUT / f'{name}-preview.png')
print('preview:', OUT / f'{name}-preview.png')
