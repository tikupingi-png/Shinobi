"""The merged patterns of the Eternal Mangekyō: your own pattern and the pattern of the eyes you were given.
python3 tools/eternal-eyes.py [all]   writes mangekyo/eternal/<a>-<b>.webp for every missing pair, or for all (names in alphabetical order)
The darker pattern lies below, the other one turns until the two show each other best. Same frame as the other eye pictures (512, radius 230)."""
import os, sys
from concurrent.futures import ProcessPoolExecutor
from itertools import combinations
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'mangekyo')
SETS = 'ancestors floating fugaku hollow itachi izuna kagami lastlove madara naka naori obito sasuke shisui tajima'.split()
N, IN = 1024, 207
yy, xx = np.mgrid[:N, :N]
R = np.hypot(xx - 511.5, yy - 511.5) / N * 512

def img(m): return Image.fromarray((np.clip(m, 0, 1) * 255).astype('uint8'))
def arr(i): return np.asarray(i).astype(float) / 255
def rot(m, g): return arr(img(m).rotate(g, Image.BICUBIC))
def mask(n):
    a = np.asarray(Image.open(f'{HERE}/{n}.png').convert('RGBA').resize((N, N), Image.LANCZOS)).astype(float)
    m = np.clip((78 - a[..., 0] * a[..., 3] / 255) / 30, 0, 1)  # a dark glow in the middle is no shape
    m[R > IN] = 0
    return m

def eye(A, B):
    a, b = mask(A), mask(B)
    base, top = (b, a) if b.mean() > a.mean() else (a, b)
    turn = min(range(0, 120, 10), key=lambda g: (abs(((rot(top, g) > .5) & (base > .5)).sum() / (top > .5).sum() - .45), g))
    top = rot(top, turn)
    seam = np.clip(arr(img(top).filter(ImageFilter.MaxFilter(19))) - top, 0, 1)  # a thin red line round the upper shape
    k = np.maximum(base * (1 - seam), top)
    k = np.clip((arr(img(k).filter(ImageFilter.GaussianBlur(1.6))) - .5) * 3 + .5, 0, 1)
    k = np.maximum(np.where(R < 34, 0, k), np.clip(17.5 - R, 0, 1))  # the pupil
    k = np.maximum(k, np.clip((R - IN) * 1.5, 0, 1))[..., None]
    t = np.clip(R / 210, 0, 1)[..., None]
    c0, c1, c2 = (np.array(c, float) for c in ((230, 20, 28), (196, 4, 10), (120, 0, 8)))
    red = np.where(t < .6, c0 + (c1 - c0) * t / .6, c1 + (c2 - c1) * (t - .6) / .4)
    rgb = red * (1 - k) + np.array((6, 3, 9.)) * k
    return Image.fromarray(np.dstack([rgb, np.clip(230 - R, 0, 1) * 255]).astype('uint8'), 'RGBA').resize((512, 512), Image.LANCZOS)

def write(p):
    f = f'{HERE}/eternal/{p[0]}-{p[1]}.webp'
    if not os.path.exists(f) or 'all' in sys.argv: eye(*p).save(f, quality=86, method=6)

if __name__ == '__main__':
    os.makedirs(f'{HERE}/eternal', exist_ok=True)
    with ProcessPoolExecutor(3) as x: list(x.map(write, combinations(SETS, 2)))
    print(len(os.listdir(f'{HERE}/eternal')), 'patterns')
