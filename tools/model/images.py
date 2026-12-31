"""เตรียมรูปงานโรงพยาบาลทักษิณ: ลบข้อมูลติดรูป ย่อ และบันทึกขนาดลง tools/images.json
รัน: python3 -I tools/model/images.py "<โฟลเดอร์รูปถ่าย>" "<โฟลเดอร์ภาพออกแบบ rNN.png>" """
import sys, os, json
sys.path.append(os.path.expanduser('~/Library/Python/3.9/lib/python/site-packages'))
from PIL import Image, ImageEnhance
P, R = sys.argv[1], sys.argv[2]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
lift = lambda im, g: im.point([round(255 * (i / 255) ** g) for i in range(256)] * 3)  # รูปมือถือมืด ยกความสว่างนิดเดียว
photo = lambda k: Image.open(os.path.join(P, f'S__1154170{k:02d}_0.jpg' if k < 100 else f'S__1154171{k-100:02d}_0.jpg')).convert('RGB')
draw = lambda k: Image.open(os.path.join(R, f'r{k:02d}.png')).convert('RGB')
def crop(im, r, fx=.5, fy=.5):
    w, h = im.size; nw, nh = (w, round(w / r)) if w / h < r else (round(h * r), h); x, y = round((w - nw) * fx), round((h - nh) * fy); return im.crop((x, y, x + nw, y + nh))
JOBS = {
 'th-way': lift(photo(92), .78), 'th-desk': lift(photo(96), .78), 'th-wait': lift(photo(115), .78), 'th-wait-t': lift(photo(114), .78), 'th-lobby1': photo(92), 'th-lobby2': photo(93), 'th-lobby3': photo(96),
 'th-hall': crop(photo(100), .75, fy=.46), 'th-counter': crop(photo(112), .75, fy=.62), 'th-treat': crop(photo(97), .75, fy=.3), 'th-staff': crop(photo(109), .75, fy=.5),
 'th-hall-3d': crop(draw(6), 1.12, fx=.43), 'th-counter-3d': crop(draw(5), 1.12, fx=.42), 'th-treat-3d': crop(draw(9), 1.12, fx=.45), 'th-staff-3d': crop(draw(16), 1.12, fx=.62),
 'th-over': draw(4), 'th-prep-3d': crop(draw(17), 1.5), 'th-exam-3d': crop(draw(15), 1.5), 'th-store-3d': crop(draw(11), 1.5), 'th-plan': draw(2) }
J = os.path.join(ROOT, 'tools/images.json'); S = json.load(open(J)); kb = 0
for n, im in JOBS.items():
    if im.width > 2000: im = im.resize((2000, round(im.height * 2000 / im.width)), Image.LANCZOS)
    S[n] = list(im.size); f = os.path.join(ROOT, 'img', n + '.webp'); im.save(f, 'WEBP', quality=84, method=6); kb += os.path.getsize(f) / 1024
    if im.width > 900: g = f.replace('.webp', '-s.webp'); im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS).save(g, 'WEBP', quality=82, method=6)
json.dump(S, open(J, 'w'), separators=(',', ':')); print(len(JOBS), 'รูป', round(kb), 'KB')
