"""Tom's new Gemini icon (1 Dec 2026) -> the site's icons. Gemini drew rounded corners with white outside them;
phones round icons themselves, so the corners are filled with the dark background to make a full square."""
from pathlib import Path
from PIL import Image

SRC = Path(r"C:/Users/tomvi/.claude/uploads/94cb93fc-9f0c-4835-baa5-baf51e917cf0/bb686086-image.jpg")
OUT = Path(r"D:/Tom'sStuff/OrGames/shalishoot")
im = Image.open(SRC).convert('RGB'); W, H = im.size; px = im.load()
bg = (25, 31, 21); fixed = 0
for (cx, cy) in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)]:
    for dx in range(72):
        for dy in range(72):
            x = cx + dx if cx == 0 else cx - dx
            y = cy + dy if cy == 0 else cy - dy
            r, g, b = px[x, y]
            if (r + g + b) / 3 > 42:
                px[x, y] = bg; fixed += 1
print('corner pixels filled:', fixed)
im.save(OUT / 'tools' / 'icon-1024.png')
for s in (512, 192):
    im.resize((s, s), Image.LANCZOS).save(OUT / f'icon-{s}.png', optimize=True)
im.resize((180, 180), Image.LANCZOS).save(OUT / 'apple-touch-icon.png', optimize=True)
small = im.resize((96, 96), Image.LANCZOS)
print('corners now:', [small.getpixel(p) for p in [(0, 0), (95, 0), (0, 95), (95, 95)]])
