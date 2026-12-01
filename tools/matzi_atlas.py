"""מצא את מצי: pack the cut pieces (tools/matzi_cut.py -> shalishoot-art/cut/) into matzi-atlas.webp + matzi-data.js,
and the 6 ground squares of sheet 4 into matzi-ground.webp.   (Pillow; run with the scratch pwenv)

Tags below = what each piece is (looked at by eye in the previews). People: theme. Props: their height in "person
heights" (1 = a standing adult) and the places they belong to. Matzi = s1-01..08 (s1-06 peeks: hide its bottom).
"""
import json
from pathlib import Path
from statistics import median
from PIL import Image

ART = Path(r"D:/Tom'sStuff/OrGames/shalishoot-art"); CUT = ART / 'cut'; SITE = Path(r"D:/Tom'sStuff/OrGames/shalishoot")
MATZI = [f's1-{k:02d}' for k in range(1, 9)]
PEOPLE = {   # theme: pieces (s5/s6 = sheets 5 and 6, 1 Dec)
    'soldier': ['s1-10', 's1-11', 's1-13', 's1-14', 's1-15', 's1-16'] + [f's5-{k:02d}' for k in range(1, 13)],
    'city': ['s1-09', 's1-12', 's1-17', 's1-18', 's1-19', 's1-20', 's2-11', 's2-12', 's2-29', 's2-30', 's2-16',
             's5-13', 's5-14', 's5-15', 's5-16', 's5-17', 's5-18', 's5-20', 's5-21', 's5-22', 's5-23', 's5-25', 's5-27', 's5-28', 's5-29', 's5-30'],
    'beach': ['s2-01', 's2-02', 's2-03', 's2-04', 's2-05', 's2-06'] + [f's6-{k:02d}' for k in range(1, 9)],
    'kids': ['s2-07', 's2-08', 's2-09', 's2-10', 's5-19'] + [f's6-{k:02d}' for k in range(9, 17)],
    'party': ['s2-13', 's2-14', 's2-15', 's2-17', 's2-18', 's2-19', 's5-24', 's5-26'] + [f's6-{k:02d}' for k in range(17, 24)],
    'purim': ['s2-20', 's2-21', 's2-22', 's2-23', 's2-24', 's2-25', 's2-26', 's2-27', 's2-28'] + [f's6-{k:02d}' for k in range(24, 31)],
}
PROPS = {   # name: (piece, height in person heights)
    'tree': ('s3-01', 2.4), 'palm': ('s3-02', 2.8), 'bush': ('s3-03', 0.9), 'umbrella': ('s3-04', 1.5), 'bench': ('s3-05', 0.75),
    'stall': ('s3-06', 1.5), 'kiosk': ('s3-07', 1.7), 'lamp': ('s3-08', 2.0), 'bus': ('s3-09', 1.7), 'tent': ('s3-10', 1.0),
    'jeep': ('s3-11', 1.1), 'bike': ('s3-12', 0.7), 'trash': ('s3-13', 0.7), 'crates': ('s3-14', 0.85), 'cart': ('s3-15', 1.35),
    'car': ('s3-16', 0.85), 'picnic': ('s3-17', 0.55), 'tower': ('s3-18', 2.3), 'pot': ('s3-19', 0.6), 'fountain': ('s3-20', 0.9),
    'dog': ('s3-21', 0.5), 'puppy': ('s3-22', 0.38), 'cat': ('s3-23', 0.33), 'pigeons': ('s3-24', 0.28), 'ducks': ('s3-25', 0.32),
    'balloons': ('s3-26', 1.0), 'ball': ('s3-27', 0.3), 'suitcase': ('s3-28', 0.4), 'bags': ('s3-29', 0.5), 'cone': ('s3-30', 0.4),
}

names = MATZI + [p for L in PEOPLE.values() for p in L] + [v[0] for v in PROPS.values()]
ims = {n: Image.open(CUT / f'{n}.png').convert('RGBA') for n in dict.fromkeys(names)}
# shelf packing, tallest first
W, PAD = 1600, 3
order = sorted(ims, key=lambda n: -ims[n].height)
pos, x, y, shelf = {}, 0, 0, 0
for n in order:
    w, h = ims[n].size
    if x + w > W:
        x, y, shelf = 0, y + shelf + PAD, 0
    pos[n] = (x, y, w, h); x += w + PAD; shelf = max(shelf, h)
H = y + shelf
atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
for n, (x, y, w, h) in pos.items():
    atlas.paste(ims[n], (x, y))
atlas.save(SITE / 'matzi-atlas.webp', 'WEBP', quality=88, method=6)
# a person's height: compared with the usual standing height on its own sheet (a lying soldier is lower)
std = {s: median(ims[n].height for n in ims if n.startswith(s) and n not in ('s1-06', 's1-14')) for s in ('s1', 's2', 's5', 's6')}
rel = lambda n: round(ims[n].height / std[n[:2]], 3)
data = {
    'w': W, 'h': H,
    'r': {n: list(pos[n]) for n in pos},
    'matzi': MATZI, 'peek': 's1-06',
    'hrel': {n: rel(n) for n in MATZI + [p for L in PEOPLE.values() for p in L]},
    'people': PEOPLE,
    'props': {k: [v[0], v[1]] for k, v in PROPS.items()},
}
(SITE / 'matzi-data.js').write_text('// מצא את מצי: where each piece sits in matzi-atlas.webp - made by tools/matzi_atlas.py (do not edit by hand)\nwindow.MZPD = ' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='utf-8')
# ground: 6 squares of sheet 4 (3 x 2, magenta lines between them), cut a little inside, 384 px each
g = Image.open(ART / 'sheet4.jpg').convert('RGB')
gw, gh = g.size
T, IN = 384, 12
ground = Image.new('RGB', (T * 3, T * 2))
for k in range(6):
    r, c = divmod(k, 3)
    box = (int(c * gw / 3) + IN, int(r * gh / 2) + IN, int((c + 1) * gw / 3) - IN, int((r + 1) * gh / 2) - IN)
    ground.paste(g.crop(box).resize((T, T), Image.LANCZOS), (c * T, r * T))
ground.save(SITE / 'matzi-ground.webp', 'WEBP', quality=85, method=6)
for f in ('matzi-atlas.webp', 'matzi-ground.webp', 'matzi-data.js'):
    print(f, (SITE / f).stat().st_size // 1024, 'KB')
print('atlas', W, 'x', H, '| standing heights', std)
