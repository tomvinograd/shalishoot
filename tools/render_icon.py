"""Renders tools/icon.svg to icon-192.png and icon-512.png (needs Playwright: python -m pip install playwright, playwright install webkit).

    python tools/render_icon.py            # writes the two icons next to index.html
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
svg = (Path(__file__).parent / 'icon.svg').read_text(encoding='utf-8')
with sync_playwright() as p:
    b = p.webkit.launch()
    for size in (512, 192):
        pg = b.new_page(viewport={'width': size, 'height': size})
        pg.set_content(f'<html><body style="margin:0;background:#11160a"><div style="width:{size}px;height:{size}px">'
                       + svg.replace('width="512" height="512"', f'width="{size}" height="{size}"') + '</div></body></html>')
        pg.wait_for_timeout(300)
        pg.screenshot(path=str(ROOT / f'icon-{size}.png'), clip={'x': 0, 'y': 0, 'width': size, 'height': size})
        print('icon', size)
    b.close()
