"""เตรียมรูปงาน Soundvision: ตัดส่วนที่ใช้ ลบข้อมูลติดรูป ย่อ และบันทึกขนาดลง tools/images.json
รัน: python3 -I tools/model-soundvision/images.py "<ไฟล์นำเสนอ .pdf>" "<โฟลเดอร์รูปถ่าย ph1.jpg ph6.jpg ph7.jpg>"
ภาพออกแบบมาจากไฟล์นำเสนอ (เลขคือหน้าในไฟล์) รูปถ่ายที่มีลายน้ำของคนอื่นไม่ได้ใช้"""
import sys, os, json
sys.path.append(os.path.expanduser('~/Library/Python/3.9/lib/python/site-packages'))
from PIL import Image
import fitz
D = fitz.open(sys.argv[1]); P = sys.argv[2]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def draw(page):  # รูปใหญ่สุดของหน้านั้น ไม่มีหัวกระดาษทับ
    x = max(D[page - 1].get_images(full=True), key=lambda a: a[2] * a[3])[0]; p = fitz.Pixmap(D, x)
    if p.colorspace.n != 3: p = fitz.Pixmap(fitz.csRGB, p)
    if p.alpha: p = fitz.Pixmap(p, 0)
    return Image.frombytes('RGB', (p.width, p.height), p.samples)
photo = lambda k: Image.open(os.path.join(P, f'ph{k}.jpg')).convert('RGB')
JOBS = {
 'sv-photo': photo(6), 'sv-photo-t': photo(6).crop((106, 0, 806, 700)), 'sv-recep': photo(1), 'sv-conf': photo(7),
 'sv-recep-3d': draw(17).crop((1530, 215, 2440, 693)), 'sv-conf-3d': draw(21).crop((1560, 100, 2140, 890)),
 'sv-show': draw(16), 'sv-stage': draw(14), 'sv-wall': draw(20).crop((180, 40, 2080, 996)), 'sv-plan1': draw(6), 'sv-plan2': draw(29),
 'sv-meet': draw(22), 'sv-ktv': draw(23), 'sv-exec': draw(31), 'sv-work': draw(33), 'sv-studio': draw(34), 'sv-pantry': draw(35) }
J = os.path.join(ROOT, 'tools/images.json'); S = json.load(open(J)); kb = 0
for n, im in JOBS.items():
    m = 2000 if n == 'sv-show' else 1600
    if im.width > m: im = im.resize((m, round(im.height * m / im.width)), Image.LANCZOS)
    S[n] = list(im.size); f = os.path.join(ROOT, 'img', n + '.webp'); im.save(f, 'WEBP', quality=84, method=6); kb += os.path.getsize(f) / 1024
    if im.width > 900: im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS).save(f.replace('.webp', '-s.webp'), 'WEBP', quality=82, method=6)
json.dump(S, open(J, 'w'), separators=(',', ':')); print(len(JOBS), 'รูป', round(kb), 'KB')
