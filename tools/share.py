# -*- coding: utf-8 -*-
# ภาพปกตอนส่งลิงก์ 1200x630 JPG: python3 -I tools/share.py  (รันหลัง node tools/build.mjs เมื่อมีงานใหม่)
# แอปแชทบางตัวตัดเหลือสี่เหลี่ยมจัตุรัสตรงกลาง โลโก้และตัวตึกจึงอยู่ในช่วงกลาง 630 พิกเซลทุกใบ
# home, services: ตึก 3D ของเว็บเอง เก็บไว้ใน tools/cover/   works: รูปงาน 3 งาน   ที่เหลือ: รูปหลักของงานนั้น
import sys, os, json; sys.path.append(os.path.expanduser('~/Library/Python/3.9/lib/python/site-packages'))
from PIL import Image, ImageOps, ImageDraw
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(R, 'img/share'); os.makedirs(D, exist_ok=True); W, H = 1200, 630; kb = 0
N = json.load(open(os.path.join(R, 'tools/share.json'))); LOGO = json.load(open(os.path.join(R, 'tools/logo.json')))
TRIO = [('th-wait', (.5, .5)), ('sv-photo', (.42, .5)), ('wc-photo', (.5, .5))]
pic = lambda n: Image.open(os.path.join(R, 'img', n + '.webp')).convert('RGB')
def draw(im, f):  # วาดเส้นละเอียด 3 เท่าแล้วย่อ
    k = 3; o = Image.new('RGBA', (W * k, H * k)); f(ImageDraw.Draw(o), k); o = o.resize((W, H), Image.LANCZOS); im.paste(o, (0, 0), o)
def logo(im, width, y, bold=1.):  # โลโก้เส้นขาว ครึ่งหลังเทา เหมือนในเว็บ
    def f(d, k):
        s = width * k / 1212; r = 5.8 * s * bold
        for g, p in LOGO:
            q = [(W * k / 2 + x * s, y * k - v * s) for x, v in p]; c = (255, 255, 255, 255) if g == 0 else (190, 190, 190, 255)
            d.line(q, fill=c, width=round(2 * r), joint='curve'); [d.ellipse((a - r, b - r, a + r, b + r), fill=c) for a, b in q]
    draw(im, f)
def cross(im, width, y):  # กากบาทเขียนแบบที่ปลายโลโก้ เหมือนหน้าเปิดเว็บ
    s = width / 1212; x0 = W / 2 + max(a for _, p in LOGO for a, _ in p) * s; y0 = y - max(b for _, p in LOGO for _, b in p) * s
    def f(d, k):
        b = 8; X, Y = x0 * k, y0 * k; d.line((X, 0, X, Y - b * k), fill=(110, 110, 110, 255), width=k)
        for x in range(W * k):  # เส้นนอนสว่างใกล้กรอบ จางออกสองข้าง  เส้นตั้งไม่ลากลงไปทับตึก
            if abs(x - X) > b * k: d.point([(x, Y + n) for n in range(k)], fill=(150, 150, 150, round(255 * max(0, 1 - abs(x - X) / (720 * k)))))
        d.rectangle((X - b * k, Y - b * k, X + b * k, Y + b * k), outline=(230, 230, 230, 255), width=round(1.4 * k))
    draw(im, f)
def shade(im, a, b, top):  # ไล่มืดด้านล่างให้โลโก้อ่านออก
    m = Image.new('L', (1, H)); [m.putpixel((0, y), round(top * max(0, min(1, (y - a) / (b - a))) ** 1.3)) for y in range(H)]; im.paste((0, 0, 0), (0, 0), m.resize((W, H)))
for n in N:
    o = os.path.join(D, n + '.jpg'); own = os.path.join(R, 'tools/cover', n + '.webp')
    if os.path.exists(own): im = Image.open(own).convert('RGB'); cross(im, 560, 92) if n == 'home' else None; logo(im, 560, 92)
    elif n == 'works':
        im = Image.new('RGB', (W, H)); g = 6; w = (W - 2 * g) // 3; h = 474
        for i, (p, c) in enumerate(TRIO): im.paste(ImageOps.fit(pic(p), (w, h), Image.LANCZOS, centering=c), (i * (w + g), 0))
        logo(im, 560, 552)
    else:  # รูปตั้งหรือจัตุรัส: ตัดกลางค่อนบน
        im = pic(n); im = ImageOps.fit(im, (W, H), Image.LANCZOS, centering=(.5, .42 if im.width / im.height < 1.2 else .5)); shade(im, 380, 600, 205); logo(im, 330, 570, 1.12)
    im.save(o, quality=84, optimize=True, progressive=True); kb += os.path.getsize(o) / 1024
print('ภาพปกตอนส่งลิงก์', len(N), 'รูป', round(kb), 'KB')
