# ไอคอนแท็บและไอคอนหน้าจอมือถือ: ตัว A ของโลโก้ เส้นหนากว่าโลโก้เพื่อให้อ่านออกที่ 16 พิกเซล
# ใช้: python3 tools/icon.py   ได้ icon.svg favicon.ico apple-touch-icon.png
import os
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TAB = dict(w=3.7, r=2.1, apex=5.8, foot=26.2, half=10.4, dot=20)       # บนช่อง 32
HOME = dict(w=2.9, r=1.65, apex=8.4, foot=23.6, half=7.9, dot=18.9)    # เว้นขอบมากขึ้นและเส้นบางลง สำหรับไอคอนใหญ่

def png(n, w, r, apex, foot, half, dot):
    s = n * 16; u = s / 32; im = Image.new('RGB', (s, s), (0, 0, 0)); d = ImageDraw.Draw(im); p = [(16 - half, foot), (16, apex), (16 + half, foot)]
    d.line([(x * u, y * u) for x, y in p], fill='#fff', width=round(w * u))
    for x, y, q in [(*v, w / 2) for v in p] + [(16, dot, r)]: d.ellipse([(x - q) * u, (y - q) * u, (x + q) * u, (y + q) * u], fill='#fff')
    return im.resize((n, n), Image.BOX)

t = TAB
open(os.path.join(ROOT, 'icon.svg'), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#000" d="M0 0h32v32H0z"/><path fill="none" stroke="#fff" stroke-width="{t["w"]}" stroke-linecap="round" stroke-linejoin="round" d="M{16 - t["half"]:g} {t["foot"]}L16 {t["apex"]}L{16 + t["half"]:g} {t["foot"]}"/><circle cx="16" cy="{t["dot"]}" r="{t["r"]}" fill="#fff"/></svg>\n')
png(48, **TAB).save(os.path.join(ROOT, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)], append_images=[png(16, **TAB), png(32, **TAB)])
png(180, **HOME).save(os.path.join(ROOT, 'apple-touch-icon.png'), optimize=True)
