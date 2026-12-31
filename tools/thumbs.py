# -*- coding: utf-8 -*-
# รูปย่อ 420x280 สำหรับหน้าค้นหา: python3 -I tools/thumbs.py  (รันหลัง node tools/build.mjs เมื่อมีงานใหม่)
import sys, os, re; sys.path.append(os.path.expanduser('~/Library/Python/3.9/lib/python/site-packages'))
from PIL import Image, ImageOps
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(R, 'img/thumb'); os.makedirs(D, exist_ok=True)
N = sorted(set(re.findall(r'"i":"([^"]+)"', open(os.path.join(R, 'search-data.js'), encoding='utf-8').read()))); kb = 0
for n in N:
    o = os.path.join(D, n + '.webp'); s = os.path.join(R, 'img', n + '.webp')
    if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(s): ImageOps.fit(Image.open(s).convert('RGB'), (420, 280), Image.LANCZOS).save(o, quality=74, method=6)
    kb += os.path.getsize(o) / 1024
print('รูปย่อ', len(N), 'รูป', round(kb), 'KB')
