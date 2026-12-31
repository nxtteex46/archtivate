const still = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = (q, e = document) => [...e.querySelectorAll(q)];
if (still) document.documentElement.classList.add('still');
const S = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

/* ฉาก 3D ยาวหลายจอ ถ้าต้องหดเหลือรูปเดียวระหว่างที่คนดูอยู่ ให้หน้าค้างที่เดิม ไม่กระโดด */
const keepAt = (box, fn) => { const e = document.documentElement, a = box.getBoundingClientRect(); e.style.overflowAnchor = 'none'; fn(); const b = box.getBoundingClientRect(), d = a.bottom <= innerHeight * .4 ? b.bottom - a.bottom : a.top < 0 ? b.top : 0; if (Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); setTimeout(() => e.style.overflowAnchor = '', 300); };
/* วัดจอใหม่ทุกครั้งที่ฉากเปลี่ยนขนาด  แถบเบราว์เซอร์มือถือยืดหดเล็กน้อย รอให้นิ่งก่อน */
const onSize = (box, now, fn) => { let t = 0; new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight, [W, H] = now(); if (!w || !h || (w === W && h === H)) return; clearTimeout(t); if (w !== W || w > 800 || Math.abs(h - H) > 120) fn(); else t = setTimeout(fn, 160); }).observe(box); };

/* แตกไฟล์โมเดลและรูปแสงนอกเธรดหลัก แล้วส่งเข้าการ์ดจอทีละขั้น หน้าไม่สะดุดถ้ากำลังเลื่อนอยู่ */
const beat = () => new Promise(r => { const t = setTimeout(r, 120); requestAnimationFrame(() => { clearTimeout(t); setTimeout(r); }); });
const blob64 = async (s, type) => { try { return await (await fetch(`data:${type};base64,${s}`)).blob(); } catch { return new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))], { type }); } };
const bytes64 = async s => new Uint8Array(await (await blob64(s, 'application/octet-stream')).arrayBuffer());
const light = async (s, cap = 1e5) => { const o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; try { const b = await blob64(s, 'image/webp'), m = await createImageBitmap(b, o); if (m.width <= cap) return m; m.close(); /* ย่อจากไฟล์ ไม่ย่อจากรูปที่แตกแล้ว อย่างหลังทำบนเธรดหลัก */ const n = await createImageBitmap(b, { ...o, resizeWidth: cap, resizeHeight: cap, resizeQuality: 'medium' }); if (n.width === cap) return n; } catch {}
  const im = new Image; im.src = 'data:image/webp;base64,' + s; await im.decode(); if (im.width <= cap) return im; const c = document.createElement('canvas'); c.width = c.height = cap; c.getContext('2d').drawImage(im, 0, 0, cap, cap); return c; };

/* ทุกอย่างที่ขยับตามการเลื่อนหน้า */
const top_ = document.querySelector('.top'), hero = document.querySelector('.hero:not(.plan)'), snd = document.querySelector('.sv'), scenes = $('[data-scene]'), wipes = $('.wipe');
let last = scrollY, tick = false;
const run = () => { tick = false; const H = innerHeight, y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - H)); /* iPhone เด้งเกินขอบหน้าได้ ไม่นับ */
  if (Math.abs(y - last) > 6) { top_.classList.toggle('up', y > last && y > 90); last = y; }
  const over3d = !!snd && y >= snd.offsetTop - H - 2 && y < snd.offsetTop + snd.offsetHeight - H; top_.classList.toggle('veil3', over3d); /* บนฉาก Soundvision แถบบนโปร่ง ไม่บังหลังคาที่ลอยขึ้น */
  top_.classList.toggle('solid', y > (top_.classList.contains('solid') ? 90 : 110) && !over3d && !(hero && y < hero.offsetHeight - H));
  scenes.forEach(s => { const r = s.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) s.style.setProperty('--p', still ? '50%' : (100 - S(.12, .82, -r.top / Math.max(1, r.height - H)) * 100).toFixed(2) + '%'); });
  wipes.forEach(w => { const r = w.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) w.style.setProperty('--p', still ? '50%' : (100 - S(.42, .95, (H - r.top) / (H * .55 + r.height)) * 100).toFixed(2) + '%'); }); };
const ask = () => { if (!tick) { tick = true; requestAnimationFrame(run); } };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', run); run();

/* เมนูกับค้นหา: แผ่นเต็มจอที่กวาดเปิดและกวาดปิด  held = หยุดวาดฉาก 3D ข้างหลังไว้ก่อน */
const root = document.documentElement, UP = root.dataset.up, AS = root.dataset.as, TH = root.lang === 'th', wide = () => innerWidth >= 900;
const menu = document.querySelector('.sheetmenu.main'), find = document.querySelector('.sheetmenu.find');
const done = m => { clearTimeout(m.t); m.classList.remove('out'); m.close(); }, shut = m => { if (!m.open || m.classList.contains('out')) return; if (still) return done(m); m.classList.add('out'); m.t = setTimeout(done, 520, m); };
/* แตะเปิดแผ่น: iPhone จะวาดกรอบโฟกัสหนาที่ปุ่มปิด ย้ายโฟกัสไปที่ตัวแผ่นแทน  เปิดด้วยคีย์บอร์ดยังเห็นกรอบเหมือนเดิม */
let keys = false; addEventListener('keydown', () => keys = true, true); addEventListener('pointerdown', () => keys = false, true);
const open_ = m => { [menu, find].forEach(x => x.open && done(x)); root.classList.add('held'); m.showModal(); if (!keys) { m.tabIndex = -1; m.focus({ preventScroll: true }); } };
[menu, find].forEach(m => { m.querySelector('.close').onclick = () => shut(m); m.addEventListener('cancel', e => { e.preventDefault(); shut(m); }); m.addEventListener('close', () => root.classList.toggle('held', menu.open || find.open)); });
/* รูปในแผ่น: รูปใหม่กวาดทับรูปเดิม */
const over = (box, im, ease = !still) => { if (box.lastElementChild === im) return; box.append(im); if (ease) im.animate({ clipPath: ['inset(0 100% 0 0)', 'inset(0)'], scale: [1.08, 1] }, { duration: 750, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
const menuB = document.querySelector('.menu'), items = $('nav a', menu), box = menu.querySelector('.shots'), pics = $('img', box), here_ = Math.max(0, items.findIndex(a => a.hasAttribute('aria-current')));
const load = () => { if (wide()) pics.forEach(i => i.loading = 'eager'); };
['pointerenter', 'focus'].forEach(n => menuB.addEventListener(n, load)); menuB.onclick = () => { load(); over(box, pics[here_], false); open_(menu); };
items.forEach((a, i) => { a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') over(box, pics[i]); }); a.addEventListener('focus', () => over(box, pics[i])); if (a.getAttribute('href')[0] === '#') a.addEventListener('click', () => shut(menu)); });
/* ไปหน้าอื่นให้แผ่นค้างไว้จนหน้าใหม่ตัดเข้ามา กดย้อนกลับแล้วต้องปิด */
addEventListener('pageshow', e => { if (e.persisted) [menu, find].forEach(m => m.open && done(m)); });

/* ค้นหา: พิมพ์ไทยหรืออังกฤษก็ได้ ไม่สนวรรณยุกต์ และยอมให้พิมพ์ผิดเล็กน้อย */
const plain = s => s.toLowerCase().normalize('NFC').replace(/[\u0E48-\u0E4C]/g, '').replace(/[^a-z0-9.\u0E00-\u0E7F]+/g, ' ').trim(), lg = TH ? 1 : 0;
const DATA = (window.FIND || []).map((f, i) => ({ ...f, i_: i, name: f.t.map(plain), all: plain([...f.t, ...f.d, f.x].join(' ')) }));
/* จำนวนตัวอักษรที่ต้องแก้ เพื่อให้คำที่พิมพ์ไปเจอในข้อความ */
const off = (q, s) => { let p = Array(s.length + 1).fill(0); for (let i = 1; i <= q.length; i++) { const c = [i]; for (let j = 1; j <= s.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (q[i - 1] === s[j - 1] ? 0 : 1)); p = c; } return Math.min(...p); };
const seek = q => { const T = plain(q).split(' ').filter(Boolean); if (!T.length) return { list: DATA.filter(f => f.k === 'work'), near: false };
  const rank = f => T.reduce((n, t) => n + (f.name.some(x => x.startsWith(t)) ? 0 : f.name.some(x => x.includes(' ' + t)) ? 1 : f.name.some(x => x.includes(t)) ? 2 : 5), f.k === 'work' ? 0 : f.k === 'room' ? 1 : .5), by = l => l.sort((a, b) => a.r - b.r || a.i_ - b.i_);
  const list = by(DATA.filter(f => T.every(t => f.all.includes(t))).map(f => ({ ...f, r: rank(f) }))); if (list.length) return { list, near: false };
  return { list: by(DATA.map(f => ({ ...f, r: T.reduce((n, t) => { const e = t.length < 4 ? (f.all.includes(t) ? 0 : 99) : Math.min(off(t, f.name.join(' ')), off(t, f.all) + .5); return n + (e > (t.length < 8 ? 1.5 : 2.5) ? 99 : e); }, 0) })).filter(f => f.r < 50)), near: true }; };
const input = find.querySelector('input'), hits = find.querySelector('.hits'), count = find.querySelector('.count'), info = find.querySelector('.info'), mir = find.querySelector('.mir'), quick = $('.quick button', find);
const link = f => f.u[0] === '#' ? f.u : UP + f.u;
/* ขีดใต้คำที่ค้น  คำว่าโรงพยาบาลห้ามตัดกลางคำ (iPhone ตัดเป็น โรง กับ พยาบาล) */
const mark = (el, s, q) => { el.replaceChildren(); const t = q.trim(), a = t ? s.toLowerCase().indexOf(t.toLowerCase()) : -1, z = a < 0 ? -1 : a + t.length; let n = 0;
  for (const w of s.split(/(โรงพยาบาล)/)) { if (!w) continue; const box = w === 'โรงพยาบาล' ? el.appendChild(document.createElement('bdi')) : el, x = Math.max(0, Math.min(w.length, a - n)), y = Math.max(0, Math.min(w.length, z - n)); if (box !== el) box.className = 'nw';
    if (y > x) { const m = document.createElement('mark'); m.textContent = w.slice(x, y); box.append(w.slice(0, x), m, w.slice(y)); } else box.append(w); n += w.length; } };
/* แผ่นรูปหนึ่งใบต่อหนึ่งรายการ สร้างครั้งเดียวตอนเปิดครั้งแรก แล้วย้ายที่ไปมา */
const tile = f => { if (f.li) return f; const li = f.li = document.createElement('li'), a = f.a = document.createElement('a'), im = f.im = new Image(), tx = document.createElement('div'); f.b = document.createElement('b'); f.s_ = document.createElement('span'); tx.className = 'nm'; a.href = link(f); im.alt = ''; im.decoding = 'async'; im.sizes = '180px'; im.srcset = `${AS}img/thumb/${f.i}.webp 420w, ${AS}img/${f.i}${f.s ? '-s' : ''}.webp 900w`; tx.append(f.b, f.s_); a.append(im, tx); li.append(a);
  a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') choose(rowsF.indexOf(f)); }); a.addEventListener('focus', () => choose(rowsF.indexOf(f))); a.addEventListener('click', () => { if (a.pathname === location.pathname) shut(find); }); return f; };
let rowsF = [], at_ = -1, cols = 2, none_ = false;
const choose = i => { at_ = i; rowsF.forEach((f, j) => f.a.classList.toggle('on', j === i)); const f = rowsF[i]; if (f) { info.firstElementChild.textContent = f.t[lg]; info.lastElementChild.textContent = f.d[lg]; } };
/* หาขนาดรูปใหญ่ที่สุดที่วางครบทุกใบโดยไม่ต้องเลื่อน  รูปเล็กกว่า 230px ไม่มีที่ใส่ชื่อ ชื่อของใบที่เลือกจะไปอยู่แถวล่าง */
const fit = n => { hits.classList.remove('tiny', 'one', 'mid', 'more'); if (!wide()) { cols = n < 3 ? 1 : 2; hits.style.setProperty('--c', cols); hits.style.setProperty('--tw', 'minmax(0,1fr)'); return hits.clientWidth / cols; }
  const st = getComputedStyle(hits), g = 8, W = hits.clientWidth - parseFloat(st.paddingLeft) * 2, best = H => { let w = 0, c = 1; for (let k = 1; k <= Math.min(n, 14); k++) { const r = Math.ceil(n / k), x = Math.min((W - g * (k - 1)) / k, 1.5 * (H - g * (r - 1)) / r); if (x > w) { w = x; c = k; } } return [w, c]; }, room = () => hits.clientHeight - 28;
  let [w, c] = best(room()); if (w < 230) { hits.classList.add('tiny'); [w, c] = best(room()); if (w < 116) { c = Math.floor((W + g) / 140); w = (W - g * (c - 1)) / c; } } if (n === 1) { hits.classList.add('one'); w = Math.min(w, W * .62); }
  cols = c; w = Math.floor(w); hits.classList.toggle('mid', w >= 230 && w < 330); hits.style.setProperty('--c', c); hits.style.setProperty('--tw', w + 'px'); hits.classList.toggle('more', hits.scrollHeight > hits.clientHeight + 4); return w; };
const rule_ = () => { mir.textContent = input.value || input.placeholder; find.style.setProperty('--w', Math.min(mir.offsetWidth, input.clientWidth) + 'px'); };
const list = first => { const q = input.value, { list: L, near } = seek(q), d = find.dataset; none_ = !L.length; const show = (none_ ? DATA.filter(f => f.k === 'work') : L).map(f => tile(DATA[f.i_])), old = new Map(rowsF.map(f => [f, f.li.getBoundingClientRect()])), move = !still && !first && find.open;
  DATA.forEach(f => f.an?.cancel()); hits.scrollTop = 0; rowsF.forEach(f => show.includes(f) || f.li.remove()); rowsF = show; hits.append(...show.map(f => f.li)); show.forEach(f => { mark(f.b, f.t[lg], none_ ? '' : q); mark(f.s_, f.d[lg], none_ ? '' : q); });
  find.classList.toggle('off', none_); const w = fit(show.length); show.forEach(f => f.im.sizes = Math.ceil(w) + 'px');
  if (move) show.forEach(f => { const a = old.get(f), b = f.li.getBoundingClientRect(); if (a && b.top < innerHeight + 200) { if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) + Math.abs(a.width - b.width) > 1) f.an = f.li.animate({ transformOrigin: ['0 0', '0 0'], transform: [`translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`, 'none'] }, { duration: 560, easing: 'cubic-bezier(.3,0,.1,1)' }); } else if (!a) f.an = f.li.animate({ opacity: [0, 1] }, { duration: 420, delay: 120, fill: 'backwards' }); });
  else if (first && !still) show.forEach((f, i) => f.an = f.li.animate({ opacity: [0, 1] }, { duration: 420, delay: 260 + (i % cols) * 45 + Math.floor(i / cols) * 30, fill: 'backwards' }));
  count.classList.toggle('none', none_); count.textContent = !plain(q) ? `${d.all} ${show.length}` : none_ ? d.none.replace('%', () => q.trim()) : near ? d.near.replace('%', () => q.trim()) : L.length === 1 ? d.one : d.n.replace('%', L.length);
  quick.forEach(b => b.setAttribute('aria-pressed', b.textContent === q.trim())); rule_(); choose(none_ ? -1 : 0); };
const ask_ = () => { if (find.open) return; input.value = ''; open_(find); list(true); input.focus(); };
document.querySelector('.seek').onclick = ask_; input.addEventListener('input', () => list()); addEventListener('resize', () => { if (find.open) { fit(rowsF.length); rule_(); } }); document.fonts.ready.then(() => find.open && rule_()); quick.forEach(b => b.onclick = () => { input.value = b.textContent === input.value.trim() ? '' : b.textContent; list(); if (wide()) input.focus(); });
/* เลื่อนดูรูปแล้วเก็บแป้นพิมพ์ จะได้เห็นผลเต็มจอ */ hits.addEventListener('touchmove', () => { if (document.activeElement === input) input.blur(); }, { passive: true });
find.querySelector('form').onsubmit = e => { e.preventDefault(); if (!none_) rowsF[Math.max(0, at_)]?.a.click(); };
/* ลูกศรขึ้นลงเดินตามแถวรูป  ซ้ายขวาใช้ได้เมื่อช่องพิมพ์ว่าง หรือเมื่ออยู่ที่รูปแล้ว */
find.addEventListener('keydown', e => { const side = e.target !== input || !input.value, d = { ArrowDown: cols, ArrowUp: -cols, ArrowRight: side && 1, ArrowLeft: side && -1 }[e.key]; if (!d || none_ || !rowsF.length || quick.includes(e.target)) return; e.preventDefault(); const i = at_ + d; if (i < 0 || (i >= rowsF.length && Math.floor(at_ / cols) === Math.floor((rowsF.length - 1) / cols))) return; const k = Math.min(i, rowsF.length - 1); choose(k); if (e.target !== input) rowsF[k].a.focus(); rowsF[k].a.scrollIntoView({ block: 'nearest' }); });
addEventListener('keydown', e => { if (e.isComposing || /^(input|textarea|select)$/i.test(e.target.tagName)) return; if ((e.key === '/' && !e.ctrlKey && !e.metaKey) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); ask_(); } });

/* สลับภาษา: ไปหน้าเดียวกันของอีกภาษา ที่ตำแหน่งเดิม */
$('.langs a').forEach(a => a.addEventListener('click', e => { if (a.hasAttribute('aria-current')) { e.preventDefault(); return; } a.hash = location.hash; try { sessionStorage.setItem('at', scrollY / root.scrollHeight); } catch {} }));
try { const y = sessionStorage.getItem('at'); if (y !== null) { sessionStorage.removeItem('at'); const go = () => scrollTo({ top: y * root.scrollHeight, behavior: 'instant' }); go(); addEventListener('load', go, { once: true }); } } catch {}

/* ตัวทาบ: ลากเส้น กดปุ่ม หรือใช้ปุ่มลูกศร */
$('.cmp').forEach(c => {
  const grip = c.querySelector('.grip'), btns = $(`.sw[data-for="${c.id}"] button`); let v = 100, raf = 0, touched = false, drag = false, wait = null, off = 0;
  const set = n => { v = Math.max(0, Math.min(100, n)); c.style.setProperty('--p', v + '%'); grip.setAttribute('aria-valuenow', Math.round(v)); btns.forEach(b => b.setAttribute('aria-pressed', +b.dataset.to === Math.round(v))); };
  const glide = (to, ms) => { cancelAnimationFrame(raf); if (still) return set(to); const a = v, t0 = performance.now(); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)); set(a + (to - a) * (1 - Math.pow(1 - k, 4))); if (k < 1 && !drag) raf = requestAnimationFrame(f); })(t0); };
  const at = e => { const r = c.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
  c.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) return; if (e.pointerType === 'mouse') { c.setPointerCapture(e.pointerId); touched = drag = true; off = 0; set(at(e)); } else wait = { x: e.clientX, y: e.clientY }; });
  c.addEventListener('pointermove', e => { if (wait) { const dx = Math.abs(e.clientX - wait.x), dy = Math.abs(e.clientY - wait.y); if (dy > 8 && dy >= dx) wait = null; else if (dx > 8 && dx > dy) { wait = null; touched = drag = true; off = v - at(e); } } if (drag) set(at(e) + off); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => c.addEventListener(n, () => { drag = false; wait = null; }));
  grip.addEventListener('keydown', e => { const d = { ArrowLeft: -4, ArrowRight: 4, Home: -100, End: 100 }[e.key]; if (d) { touched = true; e.preventDefault(); set(v + d); } });
  btns.forEach(b => b.onclick = () => { touched = true; glide(+b.dataset.to, 900); });
  const to = +c.dataset.to; set(still ? to : 100); if (!still) setTimeout(() => touched || glide(to, 2000), 700);
});

/* หน้าผลงาน: กรอง และสลับรูปกับรายชื่อ */
const wall = document.querySelector('.wall');
if (wall) {
  const one = q => document.querySelector(q), bar = one('.bar'), f = one('.filter'), only = one('.only'), vw = one('.view'), now = one('.now'), rule = one('.rule'), head = one('.head');
  const move = fn => { if (!document.startViewTransition || still) return fn(); const t = document.startViewTransition(fn); [t.ready, t.finished].forEach(p => p.catch(() => {})); }, press = (g, b) => $('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)), tab = k => f.querySelector(`[data-k="${CSS.escape(k)}"]`);
  let kind = 'all', real = false;
  /* เส้นบอกระยะ: จอกว้างอยู่ขอบล่างของแถบ จอแคบอยู่ใต้คำ */
  const line = () => { const b = tab(kind).getBoundingClientRect(), B = bar.getBoundingClientRect(), y = getComputedStyle(bar).position === 'sticky' ? B.height - 1 : b.bottom - B.top - 3; rule.style.cssText = `--x:${b.left - B.left}px;--y:${y}px;--w:${b.width}px`; };
  const paint = () => { const b = tab(kind); press(f, b); only.setAttribute('aria-pressed', real); $('button', f).forEach(x => x.querySelector('small').textContent = real ? x.dataset.r : x.dataset.n);
    $('.card').forEach(c => { const t = c.dataset.k.split(' '); c.hidden = (kind !== 'all' && !t.includes(kind)) || (real && !t.includes('real')); }); now.querySelector('span').textContent = b.querySelector('span').textContent; now.querySelector('small').textContent = b.querySelector('small').textContent; line(); };
  const top0 = () => head.offsetTop + head.offsetHeight + parseFloat(getComputedStyle(bar).marginTop) - top_.offsetHeight /* แถบกรองอยู่ใต้แถบเมนูพอดี ไม่บังแถวแรก */, home = () => { if (scrollY > top0()) scrollTo({ top: top0(), behavior: 'instant' }); };
  const choose = (k, r) => { kind = k; real = r; move(() => { paint(); home(); }); const h = [k !== 'all' && k, r && 'real'].filter(Boolean).join('-'); history.replaceState(history.state, '', location.pathname + (h && '#' + h)); };
  f.onclick = e => { const b = e.target.closest('button'); if (b) choose(b.dataset.k, real); }; only.onclick = () => choose(kind, !real);
  now.onclick = () => { scrollTo({ top: Math.max(0, top0() - 14), behavior: still ? 'instant' : 'smooth' }); tab(kind).focus({ preventScroll: true }); };
  let past = false, inWall = true; const show = () => now.classList.toggle('on', past && inWall);
  new IntersectionObserver(([e]) => { past = !e.isIntersecting && e.boundingClientRect.bottom <= 0; show(); }).observe(bar); new IntersectionObserver(([e]) => { inWall = e.isIntersecting; show(); }, { rootMargin: '0px 0px -40% 0px' }).observe(wall);
  /* โหลดรูปแถวแรกของทุกหมวดไว้ก่อน กดกรองแล้วรูปขึ้นเลย ไม่ดับดำ */
  const warm = () => { if (navigator.connection?.saveData) return; const n = innerWidth < 761 ? 2 : 4, C = $('.card'), pick = k => C.filter(c => c.dataset.k.split(' ').includes(k)).slice(0, n); new Set([...$('button', f).map(b => b.dataset.k), 'real'].flatMap(pick)).forEach(c => { const i = c.querySelector('img'); i.loading = 'eager'; i.decode?.().catch(() => {}); }); };
  document.readyState === 'complete' ? setTimeout(warm, 500) : addEventListener('load', () => setTimeout(warm, 500), { once: true });
  line(); new ResizeObserver(line).observe(f); document.fonts.ready.then(() => { line(); requestAnimationFrame(() => rule.classList.add('on')); });
  vw.onclick = e => { const b = e.target.closest('button'); if (b) move(() => { press(vw, b); wall.classList.toggle('list', b.dataset.v === 'list'); home(); }); };
  /* ลิงก์มาที่หมวด หรือมาที่งานเดียว (จากการค้นหา) */
  const come = () => { const h = decodeURIComponent(location.hash.slice(1)); if (!h) return; const p = h.split('-'); if (p.every(x => x === 'real' || tab(x))) { kind = p.find(x => x !== 'real') || 'all'; real = p.includes('real'); paint(); return scrollTo({ top: 0, behavior: 'instant' }); } const c = document.getElementById(h); if (!c || !c.matches('.card')) return; if (c.hidden) { kind = 'all'; real = false; paint(); } c.scrollIntoView({ block: 'center', behavior: 'instant' }); c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); };
  come(); addEventListener('hashchange', come);
  wall.addEventListener('pointermove', e => { if (!wall.classList.contains('list')) return; const c = e.target.closest('.card'); if (!c) return; const p = c.querySelector('.pic'); p.style.setProperty('--mx', Math.min(e.clientX + 28, innerWidth - p.offsetWidth - 20) + 'px'); p.style.setProperty('--my', Math.max(10, Math.min(e.clientY - p.offsetHeight / 2, innerHeight - p.offsetHeight - 10)) + 'px'); });
}
/* เบราว์เซอร์ในแอปบางตัวไม่ให้ใช้คลิปบอร์ดแบบใหม่ ใช้แบบเก่าแทน */
const copy = async s => { try { await navigator.clipboard.writeText(s); return true; } catch { const i = document.createElement('textarea'); i.value = s; i.readOnly = true; i.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; document.body.append(i); i.select(); i.setSelectionRange(0, s.length); let ok = false; try { ok = document.execCommand('copy'); } catch {} i.remove(); return ok; } };
$('[data-copy]').forEach(b => { const t = b.textContent; let w = 0; b.onclick = async () => { b.textContent = await copy(b.dataset.copy) ? b.dataset.done : b.dataset.copy; clearTimeout(w); w = setTimeout(() => b.textContent = t, 1800); }; });
/* Android ในแอป Facebook, Instagram, LINE เปิดลิงก์อีเมลอาจเจอหน้าผิดพลาด ให้คัดลอกอีเมลแทน */
if (/Android/i.test(navigator.userAgent) && /FBA[NV]|Instagram|\bLine\/|; wv\)/i.test(navigator.userAgent)) $('a[href^="mailto:"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); document.querySelector('[data-copy]').click(); }));
/* ชี้การ์ดผลงาน: ใส่กรอบเขียนแบบ และเปลี่ยนเมาส์เป็นเส้นกากบาท  ขอบกรอบลงเส้นตาราง 22px พอดีเสมอ */
{ const G = 22; let cur = null, mx = 0, my = 0;
  const off = () => { cur?.classList.remove('on', 'mouse', 'down'); cur = null; };
  const at = () => { const r = cur.getBoundingClientRect(), x = mx - r.left, y = my - r.top; if (x < 0 || y < 0 || x >= r.width || y >= r.height) return off(); const t = cur.tip, s = (k, v) => cur.style.setProperty(k, v + 'px'); s('--x', Math.round(x)); s('--y', Math.round(y)); s('--tx', Math.round(x + 18 + t.offsetWidth > r.width - 6 ? x - 18 - t.offsetWidth : x + 18)); s('--ty', Math.round(y + 18 + t.offsetHeight > r.height - 6 ? y - 18 - t.offsetHeight : y + 18)); };
  const open = (c, mouse) => { if (cur !== c) off(); if (c.parentNode.classList.contains('list')) return; cur = c;
    if (!c.tip) { c.firstElementChild.insertAdjacentHTML('beforeend', `<span class="cad" aria-hidden="true"><i class="h"></i><i class="v"></i><b></b></span><span class="tip" aria-hidden="true">${TH ? 'ดูงาน' : 'View'}</span>`); c.tip = c.querySelector('.tip'); c.classList.add('cadd'); void c.offsetWidth; }
    const M = c.clientWidth < 480 ? 33 : 44, fit = (n, a, b) => { const s = (n - M * 2) % G, p = M + Math.floor(s / 2); c.style.setProperty(a, p + 'px'); c.style.setProperty(b, M + s - Math.floor(s / 2) + 'px'); }; fit(c.clientWidth, '--l', '--r'); fit(c.clientHeight, '--t', '--b');
    c.classList.add('on'); c.classList.toggle('mouse', mouse); };
  $('.cell').forEach(c => { const a = c.querySelector('a'), go = e => { if (e.pointerType === 'touch') return; mx = e.clientX; my = e.clientY; if (cur !== c || !c.classList.contains('mouse')) open(c, true); if (cur) at(); };
    c.addEventListener('pointerenter', go); c.addEventListener('pointermove', go); c.addEventListener('pointerleave', () => cur === c && off()); c.addEventListener('pointerdown', e => e.pointerType !== 'touch' && c.classList.add('down')); c.addEventListener('pointerup', () => c.classList.remove('down'));
    a?.addEventListener('focus', () => a.matches(':focus-visible') && open(c, false)); a?.addEventListener('blur', () => cur === c && !c.classList.contains('mouse') && off()); });
  addEventListener('scroll', () => cur?.classList.contains('mouse') && at(), { passive: true }); addEventListener('pagehide', off); }
/* รูปที่ยังโหลดไม่เสร็จ ให้ค่อยๆ ขึ้นตอนพร้อม */
if (!still) $('main img[loading=lazy]').forEach(i => { if (i.complete) return; const o = { once: true }; i.classList.add('in0'); i.addEventListener('load', () => { i.classList.replace('in0', 'in1'); setTimeout(() => i.classList.remove('in1'), 600); }, o); i.addEventListener('error', () => i.classList.remove('in0'), o); });
/* เปลี่ยนหน้าใช้เส้นตัด  ย้อนกลับหรือปัดกลับ เปลี่ยนทันที ไม่ให้ชนกับท่าของเบราว์เซอร์ */
const back = a => a?.navigationType === 'traverse';
addEventListener('pageswap', e => { const v = e.viewTransition; if (v) { [v.ready, v.finished].forEach(p => p.catch(() => {})); if (back(e.activation)) v.skipTransition(); } root.classList.add('cross'); });
addEventListener('pagereveal', e => { const v = e.viewTransition; if (!v) return; if (back(window.navigation?.activation)) v.skipTransition(); [v.ready, v.finished].forEach(p => p.catch(() => {})); root.classList.add('cross'); v.finished.finally(() => root.classList.remove('cross')).catch(() => {}); });
addEventListener('pageshow', e => e.persisted && root.classList.remove('cross'));
