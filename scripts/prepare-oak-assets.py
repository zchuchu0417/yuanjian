"""Bake leaf alpha and a brighter bark tile. Runtime must not read pixels."""
import math
from collections import deque
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
LEAVES = ROOT / 'art' / 'oak-leaf-clusters'
OUT = ROOT / 'art' / 'oak-leaf-clusters-alpha'
BARK = ROOT / 'art' / 'oak-bark.jpg'
BARK_OUT = ROOT / 'art' / 'oak-bark-lit.jpg'


def is_sky(r, g, b, a):
    if a < 16:
        return True
    if b > g + 10 and b > 36 and r < 110:
        return True
    if r + g + b < 26:
        return True
    return False


def process_leaf(im):
    im = im.convert('RGBA')
    w, h = im.size
    pix = im.load()
    sky = bytearray(w * h)
    q = deque()

    def push(x, y):
        p = y * w + x
        if sky[p] or not is_sky(*pix[x, y]):
            return
        sky[p] = 1
        q.append((x, y))

    for y in range(h):
        push(0, y)
        push(w - 1, y)
    for x in range(w):
        push(x, 0)
        push(x, h - 1)
    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                push(nx, ny)

    inf = 9999
    dist = [0 if sky[i] else inf for i in range(w * h)]
    for y in range(h):
        for x in range(w):
            p = y * w + x
            v = dist[p]
            if x:
                v = min(v, dist[p - 1] + 3)
            if y:
                v = min(v, dist[p - w] + 3)
            dist[p] = v
    for y in range(h - 1, -1, -1):
        for x in range(w - 1, -1, -1):
            p = y * w + x
            v = dist[p]
            if x + 1 < w:
                v = min(v, dist[p + 1] + 3)
            if y + 1 < h:
                v = min(v, dist[p + w] + 3)
            dist[p] = v

    out = Image.new('RGBA', (w, h))
    op = out.load()
    for y in range(h):
        for x in range(w):
            p = y * w + x
            r, g, b, a = pix[x, y]
            if sky[p]:
                op[x, y] = (0, 0, 0, 0)
                continue
            px = dist[p] / 3.0
            alpha = 255 if px >= 7 else int(255 * px / 7)
            nx = (x + 0.5) / w - 0.5
            ny = (y + 0.5) / h - 0.5
            wob = 0.04 * math.sin(nx * 13 + ny * 4) + 0.03 * math.cos(ny * 10 - nx * 2)
            edge = math.hypot(nx * 1.08, ny) + wob
            if edge > 0.56:
                alpha = 0
            elif edge > 0.48:
                alpha = min(alpha, int(255 * (0.56 - edge) / 0.08))
            op[x, y] = (r, g, b, max(0, min(255, alpha)))
    return out


def lift_bark(im):
    im = im.convert('RGB')
    w, h = im.size
    pix = im.load()
    out = Image.new('RGB', (w, h))
    op = out.load()
    warm = (1.12, 0.78, 0.55)
    for y in range(h):
        for x in range(w):
            src = pix[x, y]
            lifted = []
            for k in range(3):
                n = (src[k] / 255.0) ** 0.5
                c = min(1.0, max(0.0, (n - 0.42) * 1.85 + 0.5))
                lifted.append(min(255, int(round(c * 255 * warm[k]))))
            op[x, y] = tuple(lifted)
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for src in sorted(LEAVES.glob('*.png')):
        process_leaf(Image.open(src)).save(OUT / src.name)
        print(src.name)
    lift_bark(Image.open(BARK)).save(BARK_OUT, quality=92)
    print(BARK_OUT.name)


if __name__ == '__main__':
    main()
