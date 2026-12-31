# -*- coding: utf-8 -*-
"""เตรียมรูปงานห้องไวน์ จากแบบก่อสร้างกับรูปถ่าย 7 รูป
รัน: python3 -I tools/wine.py "<ไฟล์แบบ WINE CELLAR.pdf>" "<โฟลเดอร์รูปถ่าย 5.jpg ถึง 11.webp>"
ตัดเฉพาะเนื้อแบบ ไม่เอากรอบชื่อด้านล่าง เพราะมีชื่อคน ที่อยู่ และชื่อเจ้าของโครงการ
รูป 7.jpg ตัดป้ายห้องด้านซ้ายกับคนที่นั่งอยู่ด้านหลังออก"""
import sys, os, json
sys.path.append(os.path.expanduser('~/Library/Python/3.9/lib/python/site-packages'))
import fitz, numpy as np
from PIL import Image
PDF, PH = sys.argv[1:3]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = fitz.open(PDF)
def ren(n):  # ภาพ 3D เต็มหน้า ในไฟล์ถูกหมุนไว้ 90 องศา
    p = fitz.Pixmap(D, D[n - 1].get_images()[0][0]); p = fitz.Pixmap(fitz.csRGB, p) if p.colorspace.n > 3 else p
    return Image.frombytes('RGBA' if p.alpha else 'RGB', (p.width, p.height), p.samples).convert('RGB').rotate(90, expand=True)
def sheet(n, box, w=2000):
    p = D[n - 1]; r = p.rect; q = fitz.Rect(r.width * box[0], r.height * box[1], r.width * box[2], r.height * box[3]); z = w / q.width; m = p.get_pixmap(matrix=fitz.Matrix(z, z), clip=q); return Image.frombytes('RGB', (m.width, m.height), m.samples)
photo = lambda n, box=None: (lambda im: im.crop(box) if box else im)(Image.open(os.path.join(PH, n)).convert('RGB'))
# พิกัดรูปถ่าย 10.jpg ไปภาพ 3D หน้า 34: แก้เลนส์โค้ง 2 ค่าท้าย แล้วปรับมุมมอง (หาจากขอบประตูตู้ 42 จุด)
V = np.array(json.loads('''[1.419215, -0.184155, 1.938473, -0.033318, 1.30776, 1.547237, -0.021362, -0.098569, 0.083239, -0.058537]'''))
def lay(H=846, W=1477, k=1.5):
    R = np.asarray(ren(34)).astype(np.float32); y, x = np.mgrid[0:round(H * k), 0:round(W * k)] / k; x = (x - 738.5) / 738.5; y = (y - 554) / 738.5; r = x * x + y * y; s = 1 + V[8] * r + V[9] * r * r; x = x * s; y = y * s; w = V[6] * x + V[7] * y + 1
    a = np.clip((V[0] * x + V[1] * y + V[2]) / w * 1000, 0, R.shape[1] - 1.01); b = np.clip((V[3] * x + V[4] * y + V[5]) / w * 1000, 0, R.shape[0] - 1.01); i = a.astype(int); j = b.astype(int); p = (a - i)[..., None]; q = (b - j)[..., None]
    return Image.fromarray(((R[j, i] * (1 - p) + R[j, i + 1] * p) * (1 - q) + (R[j + 1, i] * (1 - p) + R[j + 1, i + 1] * p) * q).clip(0, 255).astype(np.uint8))
JOBS = {'wc-photo': lambda: photo('10.jpg', (0, 0, 1477, 846)), 'wc-design': lay, 'wc-room': lambda: photo('6.jpg'), 'wc-france': lambda: photo('5.jpg'), 'wc-italy': lambda: photo('11.webp'), 'wc-italy2': lambda: photo('8.jpg'),
 'wc-doors': lambda: photo('9.jpg'), 'wc-out': lambda: photo('7.jpg', (152, 40, 1184, 1100)), 'wc-d36': lambda: ren(36), 'wc-d38': lambda: ren(38),
 'wc-section': lambda: sheet(20, (.055, .215, .872, .815)), 'wc-doors-ele': lambda: sheet(19, (.205, .185, .735, .715), 1600), 'wc-plan': lambda: sheet(5, (.045, .03, .915, .795))}
J = os.path.join(ROOT, 'tools/images.json'); S = json.load(open(J)); t = 0
for n, j in JOBS.items():
    im = j(); m = 1920 if n == 'wc-design' else 1500
    if im.width > m: im = im.resize((m, round(im.height * m / im.width)), Image.LANCZOS)
    f = os.path.join(ROOT, 'img', n + '.webp'); im.save(f, 'WEBP', quality=84, method=5); S[n] = list(im.size); t += os.path.getsize(f)
    if im.width > 900: im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS).save(f.replace('.webp', '-s.webp'), 'WEBP', quality=80, method=5)
json.dump(S, open(J, 'w'), separators=(',', ':')); print(len(JOBS), 'รูป', t // 1024, 'KB')
