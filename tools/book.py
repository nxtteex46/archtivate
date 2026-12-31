# -*- coding: utf-8 -*-
"""เตรียมรูปหน้ารายละเอียดของงานในเล่มพอร์ต (หน้า 68-129) ไม่เอาหัวแบบและส่วนที่มีชื่อเจ้าของหรือที่อยู่
รัน: python3 -I tools/book.py "<Portfolio.pdf>" [ชื่อรูปที่จะทำใหม่ ...]   ตัวเลขคือเลขรูปใน PDF (xref)"""
import sys, os, json
sys.path.append(os.path.expanduser('~/Library/Python/3.9/lib/python/site-packages'))
import fitz
from PIL import Image, ImageDraw
from concurrent.futures import ThreadPoolExecutor
D = fitz.open(sys.argv[1]); ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def rgba(x):
    p = fitz.Pixmap(D, x); p = fitz.Pixmap(fitz.csRGB, p) if p.colorspace.n != 3 else p; im = Image.frombytes('RGBA' if p.alpha else 'RGB', (p.width, p.height), p.samples).convert('RGBA'); s = D.extract_image(x).get('smask', 0)
    if s: m = fitz.Pixmap(D, s); im.putalpha(Image.frombytes('L', (m.width, m.height), m.samples).resize(im.size))
    return im
def ref(x, box=None, bg='white'): im = rgba(x); w = Image.new('RGBA', im.size, bg); w.alpha_composite(im); im = w.convert('RGB'); return im.crop(box) if box else im
def page(n, r, w, hide=()):
    z = w / (r[2] - r[0]); m = D[n - 1].get_pixmap(matrix=fitz.Matrix(z, z), clip=fitz.Rect(*r)); im = Image.frombytes('RGB', (m.width, m.height), m.samples); d = ImageDraw.Draw(im)
    for h in hide: d.rectangle([(h[0] - r[0]) * z, (h[1] - r[1]) * z, (h[2] - r[0]) * z, (h[3] - r[1]) * z], fill='white')
    return im
def tower(size=(1600, 900), put=((1574, 330, 640), (1565, 610, 760), (1559, 930, 760), (1553, 1235, 760)), base=830):  # ป้าย May Market: โครงเหล็กถึงป้ายเสร็จ เรียงบนพื้นดำของเว็บ
    g = Image.new('RGBA', size, (8, 9, 10, 255))
    for x, cx, h in put:
        im = rgba(x); im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS); g.alpha_composite(im, (cx - im.width // 2, base - h))
    return g.convert('RGB')
JOBS = {
 'on-hall': lambda: ref(1301), 'on-beds': lambda: ref(1303), 'on-recep': lambda: ref(1305),
 'on-plan1': lambda: page(70, (50, 110, 565, 445), 1500), 'on-plan2': lambda: page(70, (582, 140, 1090, 440), 1500), 'on-section': lambda: page(70, (594, 505, 1070, 765), 1500, [(1030, 754, 1090, 775)]), 'on-frame': lambda: page(70, (60, 484, 570, 765), 1500, [(50, 484, 175, 520)]),
 'in-front': lambda: ref(1382), 'in-left': lambda: ref(1384), 'in-corner': lambda: ref(1386), 'in-old': lambda: page(73, (112, 434, 330, 541), 800), 'in-lift': lambda: page(73, (109, 257, 327, 364), 800), 'in-box': lambda: page(73, (109, 605, 327, 712), 800),
 'mm-cover': tower, 'mm-cover-t': lambda: tower((900, 1400), ((1565, 250, 780), (1559, 620, 780)), 1000), 'mm-sign': lambda: page(88, (84, 240, 540, 520), 1500, [(330, 512, 460, 525)]), 'mm-frame': lambda: page(88, (58, 526, 565, 784), 1500), 'mm-ele': lambda: page(88, (646, 228, 983, 476), 1400), 'mm-steel': lambda: page(88, (680, 526, 960, 760), 1300),
 'monstera': lambda: ref(1593, (224, 40, 988, 640)), 'mo-door': lambda: ref(1599), 'mo-door2': lambda: ref(1597, (56, 0, 553, 738)), 'mo-screen': lambda: ref(1595), 'mo-corner': lambda: ref(1601), 'mo-panel': lambda: ref(1605, (0, 0, 553, 350)),
 'r9-side': lambda: ref(1862), 'r9-room': lambda: ref(1858, (0, 0, 562, 455)), 'r9-window': lambda: ref(1858, (578, 0, 1049, 264)),
 'ho-in': lambda: ref(1867), 'ho-in-real': lambda: ref(1869), 'ho-out-real': lambda: ref(1871),
 'np-night': lambda: ref(1880), 'np-room': lambda: ref(1882), 'np-bath': lambda: ref(1884),
 'lansaka': lambda: ref(1891, (0, 0, 695, 520)), 'la-front': lambda: ref(1889, (0, 0, 645, 534)), 'la-glass': lambda: ref(1891, (698, 0, 1049, 520)),
 'pr-front': lambda: ref(1896), 'pr-road': lambda: ref(1898), 'gc-booth': lambda: ref(1905), 'gc-bar': lambda: ref(1907), 'gc-window': lambda: ref(1909),
 'udom-d': lambda: ref(1399, (700, 130, 1860, 900)),
 'sun-a': lambda: ref(1415), 'sun-b': lambda: ref(1417), 'sun-c': lambda: ref(1419), 'moon-a': lambda: ref(1439), 'moon-b': lambda: ref(1441), 'moon-c': lambda: ref(1443), 'snow-a': lambda: ref(1458), 'snow-b': lambda: ref(1460), 'snow-c': lambda: ref(1462), 'mac-plan': lambda: ref(1492), 'bak-plan': lambda: ref(1523), 'bak-ex': lambda: ref(1532)}
def save(n, im):
    f = os.path.join(ROOT, 'img', n + '.webp'); im.save(f, 'WEBP', quality=84, method=5)
    if im.width > 900: im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS).save(f.replace('.webp', '-s.webp'), 'WEBP', quality=80, method=5)
    elif os.path.exists(f.replace('.webp', '-s.webp')): os.remove(f.replace('.webp', '-s.webp'))
    return n, list(im.size)
if __name__ == '__main__':
    J = os.path.join(ROOT, 'tools/images.json'); S = json.load(open(J)); R = {n: j() for n, j in JOBS.items() if not sys.argv[2:] or n in sys.argv[2:]}
    with ThreadPoolExecutor(4) as ex: S.update(ex.map(lambda k: save(*k), R.items()))
    json.dump(S, open(J, 'w'), separators=(',', ':')); print(len(R), 'รูป')
