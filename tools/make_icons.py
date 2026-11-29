"""Draws the app icon: three sergeant chevrons on an olive patch (no image libraries needed)."""
import struct, sys, zlib
from pathlib import Path

OLIVE, RIM, KHAKI, SHADOW = (58, 68, 37), (107, 122, 69), (239, 226, 176), (30, 36, 18)

def pixel(x, y):  # x, y in 0..1
    if not (0.06 < x < 0.94 and 0.06 < y < 0.94):
        return (27, 32, 16)
    if not (0.1 < x < 0.9 and 0.1 < y < 0.9):
        return RIM
    for k in range(3):  # chevron k: a V whose tip is at (0.5, top + 0.2)
        top = 0.24 + k * 0.17
        for dy, color in ((0.025, SHADOW), (0, KHAKI)):
            v = top + dy + 0.4 * abs(x - 0.5)
            if 0.2 < x < 0.8 and v <= y <= v + 0.08:
                return color
    return OLIVE

def chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

out = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
for size in (192, 512):
    raw = b"".join(b"\0" + bytes(v for x in range(size) for v in pixel((x + .5) / size, (y + .5) / size)) for y in range(size))
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")
    (out / f"icon-{size}.png").write_bytes(png)
