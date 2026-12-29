"""Palette variants of the same original landscape, embedded for offline play."""
from pathlib import Path
from urllib.parse import quote

def design_css(src):
    src = Path(src)
    art = (src / 'ridgeline.svg').read_text(encoding='utf-8')
    colors = ('dfbc8b','fff3d4','c3462c','a59a80','645f53','262b2c')
    variants = {
        'scroll': (colors, ''),
        'fate': (('0b0917','957254','ffdf92','534457','262139','100f18'),
                 '<g stroke="#ffdf92" fill="none"><circle cx="526" cy="89" r="59"/>'
                 '<path d="M0 203Q216 240 505 50T770 57M0 207Q216 221 515 49T770 48M0 199Q200 260 500 33T770 66" opacity=".6"/></g>'),
        'manga': (('ffffff','ffffff','cc1522','c8c8c8','777777','101011'),
                  '<rect width="760" height="220" fill="url(#screen)" opacity=".42"/>')
    }
    out = []
    for theme, (palette, detail) in variants.items():
        scene = art
        for base, color in zip(colors, palette):
            scene = scene.replace('#'+base, '#'+color)
        scene = scene.replace('<g id="detail"/>', detail)
        url = quote(' '.join(scene.split()), safe=' /,:;().-')
        out.append(f':root{{--view-{theme}:url("data:image/svg+xml,{url}")}}')
    return '\n'.join(out) + (src / 'designs.css').read_text(encoding='utf-8')
