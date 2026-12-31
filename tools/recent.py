"""เตรียมรูปงานชุดใหม่ 10 งาน: ดึงรูปจากไฟล์นำเสนอโดยไม่เอากรอบหน้า (กรอบมีชื่อและเบอร์ลูกค้า) ย่อ และบันทึกขนาดลง tools/images.json
รัน: python3 -I tools/recent.py "<โฟลเดอร์ไฟล์นำเสนอ>" "<โฟลเดอร์รูปถ่ายทางเชื่อม 3.webp 4.webp>"
ตัวเลขท้ายชื่อไฟล์คือเลขรูปใน PDF (xref)"""
import sys, os, json
sys.path.append(os.path.expanduser('~/Library/Python/3.9/lib/python/site-packages'))
import fitz, numpy as np
from PIL import Image, ImageChops
from concurrent.futures import ThreadPoolExecutor
SRC, PH = sys.argv[1:3]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FILES = dict(family='241001_', golf='240108_', space='230906_', walk='251120_', pool='pool villar', sand='SANDHAVEN', cat='Catalog', twin='241213_', yok='250902_', marble='INTERIOR_')
DOC = {k: fitz.open(os.path.join(SRC, next(f for f in os.listdir(SRC) if s in f and f.lower().endswith('.pdf')))) for k, s in FILES.items()}
GREY = (222, 225, 227)
def pic(k, x, bg=(255, 255, 255)):
    d = DOC[k]; p = fitz.Pixmap(d, x)
    if p.colorspace.n > 3: p = fitz.Pixmap(fitz.csRGB, p)
    im = Image.frombytes('RGBA' if p.alpha else 'RGB' if p.n == 3 else 'L', (p.width, p.height), p.samples).convert('RGB'); s = d.extract_image(x).get('smask', 0)
    if s: m = fitz.Pixmap(d, s); im.putalpha(Image.frombytes('L', (m.width, m.height), m.samples).resize(im.size)); w = Image.new('RGBA', im.size, bg + (255,)); w.alpha_composite(im); im = w.convert('RGB')
    return im
def trim(im, pad=30, bg=(255, 255, 255)):
    b = ImageChops.difference(im, Image.new('RGB', im.size, bg)).convert('L').point(lambda v: 255 * (v > 14)).getbbox(); return im.crop((max(0, b[0] - pad), max(0, b[1] - pad), min(im.width, b[2] + pad), min(im.height, b[3] + pad)))
def page(k, n, box, w=2200):
    p = DOC[k][n - 1]; r = p.rect; q = fitz.Rect(r.width * box[0], r.height * box[1], r.width * box[2], r.height * box[3]); z = w / q.width; m = p.get_pixmap(matrix=fitz.Matrix(z, z), clip=q); return Image.frombytes('RGB', (m.width, m.height), m.samples)
photo = lambda n: Image.open(os.path.join(PH, n + '.webp')).convert('RGB')
def lay(box, W=1600):  # ทาบภาพออกแบบทางเชื่อมให้แนวหลังคาตรงกับรูปถ่าย
    x0, y0, x1, y1 = box; s = W / (x1 - x0); pts = [((45, 752), (905, 660)), ((483, 663), (1735, 380)), ((688, 872), (3080, 1000)), ((178, 1238), (1262, 1752))]; A = []; b = []
    for (a, c), (u, v) in pts: x, y = (a - x0) * s, (c - y0) * s; A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
    return pic('walk', 90, GREY).transform((W, round((y1 - y0) * s)), Image.PERSPECTIVE, np.linalg.solve(np.array(A, float), np.array(b, float)), Image.BICUBIC, fillcolor=GREY)
BOX = (0, 622, 960, 1262)
JOBS = {
 'wk-photo': lambda: photo('3').crop(BOX), 'wk-design': lambda: lay(BOX), 'wk-tall': lambda: photo('3').crop((0, 330, 960, 1530)), 'wk-street': lambda: photo('4').crop((0, 560, 812, 1330)),
 'wk-r1': lambda: pic('walk', 86, GREY).crop((180, 160, 3300, 2160)), 'wk-r2': lambda: pic('walk', 88, GREY).crop((560, 0, 3240, 2160)), 'wk-r4': lambda: pic('walk', 90, GREY).crop((460, 180, 3400, 2140)),
 **{n: (lambda k=k, x=x: pic(k, x)) for n, k, x in [
  ('sp-lobby', 'space', 27), ('sp-wait', 'space', 39), ('sp-mail', 'space', 54), ('sp-cowork', 'space', 82), ('sp-meet', 'space', 100), ('sp-gym', 'space', 109), ('sp-lift', 'space', 51), ('sp-sale', 'space', 134), ('sp-sale2', 'space', 137),
  ('gf-living', 'golf', 70), ('gf-round', 'golf', 98), ('gf-sofa', 'golf', 132), ('gf-dining', 'golf', 150), ('gf-master', 'golf', 228), ('gf-bed3', 'golf', 359), ('gf-twin', 'golf', 459), ('gf-garage', 'golf', 560),
  ('fh-ext', 'family', 148), ('fh-ext2', 'family', 166), ('fh-living', 'family', 358), ('fh-living2', 'family', 342), ('fh-kitchen', 'family', 263), ('fh-garage', 'family', 210), ('fh-master', 'family', 397), ('fh-bed3', 'family', 547),
  ('pv-living', 'pool', 1338), ('pv-living2', 'pool', 1362), ('pv-dining', 'pool', 1374), ('pv-play', 'pool', 1398), ('pv-bed', 'pool', 1711), ('pv-bunk', 'pool', 1717), ('pv-bath', 'pool', 1568), ('pv-tub', 'pool', 1638), ('pv-bar', 'pool', 1762), ('pv-pool', 'pool', 1776),
  ('sh-front', 'sand', 271), ('sh-front2', 'sand', 265), ('sh-recep', 'sand', 290), ('sh-hall', 'sand', 306), ('sh-work', 'sand', 323), ('sh-work2', 'sand', 333), ('sh-bunk', 'sand', 349), ('sh-family', 'sand', 365),
  ('hc-nord', 'cat', 521), ('hc-terra', 'cat', 455), ('hc-elegant', 'cat', 391),
  ('yk-wait', 'yok', 327), ('yk-recep', 'yok', 47), ('yk-counter', 'yok', 63), ('yk-up', 'yok', 87), ('yk-coffee', 'yok', 98), ('yk-treat', 'yok', 123), ('yk-staff', 'yok', 112)]},
 **{n: (lambda x=x: pic('marble', x)) for n, x in [('mh-hall', 863), ('mh-entry', 870), ('mh-stair', 898), ('mh-dining', 884), ('mh-kitchen', 962), ('mh-master', 1181), ('mh-master2', 1188), ('mh-twin', 1118), ('mh-bed3', 1231), ('mh-tub', 1146), ('mh-laundry', 990)]},
 'mh-tv': lambda: pic('marble', 926).crop((0, 54, 1450, 984)), 'mh-sofa': lambda: pic('marble', 933).crop((0, 90, 1448, 1019)), 'mh-plan1': lambda: trim(pic('marble', 1159)), 'mh-plan2': lambda: trim(pic('marble', 1174)),
 'pv-model': lambda: pic('pool', 1268), 'pv-plan1': lambda: trim(pic('pool', 1275)), 'pv-plan2': lambda: trim(pic('pool', 1300)),
 'sp-plan': lambda: pic('space', 21), 'yk-plan1': lambda: trim(pic('yok', 309)), 'yk-plan2': lambda: trim(pic('yok', 370)),
 'hc-nord-plan': lambda: trim(pic('cat', 606)), 'hc-terra-plan': lambda: trim(pic('cat', 516)), 'hc-elegant-plan': lambda: trim(pic('cat', 450)),
 'tw-deck': lambda: pic('twin', 584, GREY), 'tw-front': lambda: pic('twin', 578, GREY), 'tw-side': lambda: pic('twin', 524, GREY), 'tw-site': lambda: trim(pic('twin', 424)), 'tw-planA': lambda: trim(pic('twin', 457)), 'tw-planB': lambda: trim(pic('twin', 501)),
 **{f'fh-plan{i}': (lambda n=n: trim(page('family', n, (.12, .14, .9, .9)))) for i, n in ((1, 3), (2, 4), (3, 5), (4, 6))} }
def save(n, im):
    m = 1920 if n in ('sp-lobby', 'gf-living', 'gf-dining', 'fh-living', 'tw-deck', 'wk-r4') else 1500
    if im.width > m: im = im.resize((m, round(im.height * m / im.width)), Image.LANCZOS)
    f = os.path.join(ROOT, 'img', n + '.webp'); im.save(f, 'WEBP', quality=82, method=5)
    if im.width > 900: im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS).save(f.replace('.webp', '-s.webp'), 'WEBP', quality=80, method=5)
    return n, list(im.size), os.path.getsize(f) / 1024
if __name__ == '__main__':
    J = os.path.join(ROOT, 'tools/images.json'); S = json.load(open(J))
    only = sys.argv[3:]
    with ThreadPoolExecutor(4) as ex: R = [f.result() for f in [ex.submit(save, n, j()) for n, j in JOBS.items() if not only or n in only]]
    for n, s, _ in R: S[n] = s
    json.dump(S, open(J, 'w'), separators=(',', ':')); print(len(R), 'รูป', round(sum(r[2] for r in R)), 'KB')
