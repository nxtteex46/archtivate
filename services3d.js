/* What we do บนหน้าแรก: อาคารหลังเดียวเล่า 4 บริการ
   0 ผิวหน้าอาคารเลื่อนออก  1 ผ่าตึกให้เห็นข้างใน  2 แยกเป็นกล่องน็อกดาวน์  3 ประกอบเป็นหลังพร้อมต้นไม้
   แต่ละท่าปรับที่ POSE  เลื่อนหน้าเลือกท่า แล้วโมเดลขยับไปเอง */
(() => {
const sec = document.querySelector('.do'); if (!sec) return;
const pane = sec.querySelector('.pane'), cv = sec.querySelector('canvas'), rows = [...sec.querySelectorAll('.row')], lead = sec.querySelector('.leader polyline'), dot = sec.querySelector('.leader rect'), root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
let now = -1;
const open = i => { if (i === now) return; now = i; rows.forEach((r, k) => { r.classList.toggle('open', k === i); r.querySelector('button').setAttribute('aria-expanded', k === i); }); };
if (!gl) { sec.classList.add('flat'); rows.forEach((r, i) => r.querySelector('button').onclick = () => open(i)); open(0); return; }
if (!still) sec.classList.add('on');

/* ---------- โมเดล: หน่วยเมตร x ขวา y ขึ้น z เข้าหาคนดู ---------- */
/* กลุ่ม 0 พื้น 1 กล่องซ้าย 2 กล่องขวา 3 กล่องบน 4 หน้าร้าน 5 ครีบหน้าอาคาร 6 7 8 ของข้างใน 9 ต้นไม้  วัสดุ 0 ผนัง 1 พื้น 2 โลหะเข้ม 3 เฟอร์นิเจอร์ 4 โคมไฟ 5 ไม้ 6 พื้นดิน 7 กระจก */
const V = [], G = [], E = [];
let zb = 0; /* z ในสุดของชิ้นที่กำลังสร้าง ระนาบผ่าใช้ตัดสินว่าชิ้นไหนหายทั้งชิ้น */
const tri = (out, g, m, n, ...p) => p.forEach(q => out.push(...q, ...n, g, m, zb));
const box = (g, m, x0, x1, y0, y1, z0, z1, e = 0) => { zb = z0; const o = m === 7 ? G : V, f = (n, a, b, c, d) => tri(o, g, m, n, a, b, c, a, c, d);
  const p = (x, y, z) => [x ? x1 : x0, y ? y1 : y0, z ? z1 : z0];
  f([0, 0, 1], p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)); f([0, 0, -1], p(1, 0, 0), p(0, 0, 0), p(0, 1, 0), p(1, 1, 0)); f([-1, 0, 0], p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)); f([1, 0, 0], p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1)); f([0, 1, 0], p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0)); f([0, -1, 0], p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1));
  if (e) for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) [i, i | b].forEach(k => E.push(...p(k & 1, k & 2, k & 4), 0, 0, 0, g, 8, z0)); };
const cyl = (g, m, x, z, y0, y1, r0, r1 = r0, n = 20) => { zb = z - Math.max(r0, r1); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = (t, r, y) => [x + r * Math.cos(t), y, z + r * Math.sin(t)], c = (a + b) / 2, N = [Math.cos(c), 0, Math.sin(c)]; tri(V, g, m, N, P(b, r0, y0), P(a, r0, y0), P(a, r1, y1), P(b, r0, y0), P(a, r1, y1), P(b, r1, y1)); tri(V, g, m, [0, 1, 0], P(b, r1, y1), P(a, r1, y1), [x, y1, z]); tri(V, g, m, [0, -1, 0], P(a, r0, y0), P(b, r0, y0), [x, y0, z]); } };
/* ผนังที่มีช่องเปิด: ax แกนที่ผนังวิ่งไป  h ช่อง [เริ่ม จบ ล่าง บน] */
const wall = (g, ax, a0, a1, y0, y1, c0, c1, h = []) => { const b = (u0, u1, v0, v1) => u1 - u0 > .001 && v1 - v0 > .001 && (ax === 'x' ? box(g, 0, u0, u1, v0, v1, c0, c1) : box(g, 0, c0, c1, v0, v1, u0, u1)); let u = a0; h.forEach(([p, q, r, s]) => { b(u, p, y0, y1); b(p, q, y0, y0 + r); b(p, q, y0 + s, y1); u = q; }); b(u, a1, y0, y1); };
const frame = (g, x0, x1, y0, y1, z0, z1) => { for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) [i, i | b].forEach(k => E.push(k & 1 ? x1 : x0, k & 2 ? y1 : y0, k & 4 ? z1 : z0, 0, 0, 0, g, 8, z0)); };
const slab = (g, m, x0, x1, y0, y1, z0, z1, h) => { if (!h) return box(g, m, x0, x1, y0, y1, z0, z1); const [a, b, c, d] = h; box(g, m, x0, a, y0, y1, z0, z1); box(g, m, b, x1, y0, y1, z0, z1); box(g, m, a, b, y0, y1, z0, c); box(g, m, a, b, y0, y1, d, z1); };
const T = .16, F = .18, STAIR = [.7, 2.75, -2.75, -1.75];
const room = (g, x0, x1, y0, y1, z0, z1, w, up, dn) => { slab(g, 1, x0, x1, y0, y0 + F, z0, z1, dn); slab(g, 0, x0, x1, y1 - F, y1, z0, z1, up); const a = y0 + F, b = y1 - F; wall(g, 'x', x0, x1, a, b, z0, z0 + T, w.n); wall(g, 'x', x0, x1, a, b, z1 - T, z1, w.s); wall(g, 'z', z0 + T, z1 - T, a, b, x0, x0 + T, w.w); wall(g, 'z', z0 + T, z1 - T, a, b, x1 - T, x1, w.e); frame(g, x0, x1, y0, y1, z0, z1); };
box(0, 1, -6, 7, -.16, 0, -4, 5.4, 1); tri(V, 0, 6, [0, 1, 0], [-60, -.17, 60], [60, -.17, 60], [60, -.17, -60], [-60, -.17, 60], [60, -.17, -60], [-60, -.17, -60]);
room(1, -4.4, -.01, 0, 3, -3, 3, { s: [[-4.15, -.25, 0, 2.45]], w: [[-1.6, -.9, .3, 2.2], [.2, .9, .3, 2.2]] });
room(2, .01, 4.4, 0, 3, -3, 3, { s: [[.7, 3.7, 0, 2.35]], e: [[-.6, 1.7, .7, 2.2]] }, STAIR);
room(3, -2.2, 5.4, 3, 5.9, -3, 3.5, { s: [[-1.8, 5, .1, 2.35]], w: [[-.4, 1.6, .5, 2.1]], e: [[-1.4, 1.2, .5, 2.1]], n: [[3.2, 4.6, .8, 2]] }, null, STAIR);
/* หน้าร้าน: กรอบ ประตู กันสาด */
for (const x of [-4.15, -3.2, -2.25, -1.3, -.31]) box(4, 2, x, x + .06, .18, 2.63, 3.02, 3.1); box(4, 2, -4.15, -.25, .18, .25, 3.02, 3.1); box(4, 2, -4.15, -.25, 2.56, 2.63, 3.02, 3.1); box(4, 2, -4.15, -.25, 2.08, 2.12, 3.02, 3.1); box(4, 0, -4.4, -.1, 2.66, 2.96, 3.02, 3.2, 1); box(4, 0, -4.4, -.1, 2.62, 2.66, 3.02, 4.15, 1); box(4, 7, -4.12, -.28, .22, 2.6, 3.05, 3.07); box(4, 5, -1.95, -1.9, 1, 1.5, 3.1, 3.15);
box(2, 2, .7, 3.7, 2.47, 2.53, 2.86, 2.95); for (const x of [.7, 2.17, 3.64]) box(2, 2, x, x + .06, .18, 2.5, 2.86, 2.95); box(2, 7, .74, 3.66, .2, 2.48, 2.9, 2.92); box(3, 7, -1.8, 5, 3.3, 5.5, 3.36, 3.38); for (let i = 0; i < 5; i++) box(3, 2, -1.8 + i * 1.685, -1.74 + i * 1.685, 3.28, 5.53, 3.34, 3.42);
/* ครีบหน้าอาคาร ความลึกเป็นคลื่น */
box(5, 0, -2.2, 5.4, 3, 3.07, 3.56, 4.3, 1); box(5, 0, -2.2, 5.4, 5.83, 5.9, 3.56, 4.3, 1); for (let i = 0; i < 43; i++) { const x = -2.17 + i * .18; box(5, 0, x, x + .045, 3.07, 5.83, 3.6, 3.78 + .46 * (.5 + .5 * Math.sin(i * .29 - .8))); }
/* ของข้างใน: ร้าน ห้องนั่งเล่นกับบันได ห้องนอนกับโต๊ะทำงาน */
box(6, 5, -4.2, -.6, 2.05, 2.1, -2.84, -2.5); box(6, 5, -4.2, -.6, 1.55, 1.6, -2.84, -2.5); box(6, 3, -4.2, -.6, .18, 1.08, -2.84, -2.3); for (let i = 0; i < 9; i++) { box(6, i % 3 ? 3 : 2, -4 + i * .37, -3.84 + i * .37, 1.6, 1.78 + (i * 7 % 4) * .05, -2.75, -2.6); if (i % 4 !== 2) box(6, 3, -3.95 + i * .37, -3.8 + i * .37, 2.1, 2.3 + (i * 5 % 3) * .05, -2.75, -2.6); }
box(6, 5, -3.7, -1.3, .18, 1.14, -1.35, -.75); box(6, 3, -3.76, -1.24, 1.14, 1.2, -1.42, -.62); for (const x of [-3.3, -2.5, -1.7]) { cyl(6, 2, x, -.28, .18, .82, .03); cyl(6, 3, x, -.28, .82, .88, .19); cyl(6, 2, x, -.95, 1.98, 2.82, .01, .01, 6); cyl(6, 4, x, -.95, 1.8, 1.98, .15, .06); }
for (let i = 0; i < 15; i++) box(7, 5, 3.9 - i * .25, 4.2 - i * .25, .18 + i * .2, .24 + i * .2, -2.75, -1.8); box(7, 3, .9, 3, .18, .5, -.95, -.15); box(7, 3, .9, 3, .5, .92, -1.1, -.9); box(7, 3, .72, .92, .18, .72, -1.1, -.15); box(7, 3, 2.98, 3.18, .18, .72, -1.1, -.15); box(7, 2, .5, 3.6, .185, .2, -1.4, .3); cyl(7, 5, 1.95, .12, .4, .45, .34); cyl(7, 2, 1.95, .12, .2, .4, .04); cyl(7, 2, 3.75, -.8, .18, 1.6, .02); cyl(7, 4, 3.75, -.8, 1.6, 1.9, .2, .13);
box(8, 0, 1.55, 1.65, 3.18, 5.72, -2.84, -.6); box(8, 5, 2.5, 4.4, 3.18, 3.42, -2.7, -.6); box(8, 3, 2.55, 4.35, 3.42, 3.64, -2.65, -.62); box(8, 5, 2.3, 4.6, 3.18, 4.2, -2.84, -2.74); for (const x of [2.75, 3.6]) box(8, 3, x, x + .6, 3.64, 3.78, -2.6, -2.2); for (const x of [2.18, 4.72]) { cyl(8, 2, x, -2.4, 4.5, 5.72, .01, .01, 6); cyl(8, 4, x, -2.4, 4.32, 4.5, .12, .05); } box(8, 5, -1.8, .1, 3.9, 3.95, -1.5, -.75); for (const x of [-1.76, .02]) box(8, 2, x, x + .04, 3.18, 3.9, -1.45, -.8); box(8, 2, -1.2, -.4, 4.1, 4.55, -1.42, -1.39); box(8, 2, -.83, -.77, 3.95, 4.1, -1.42, -1.38); cyl(8, 3, -.8, -.4, 3.62, 3.68, .22); cyl(8, 2, -.8, -.4, 3.18, 3.62, .03); box(8, 3, -1.02, -.58, 3.7, 4.12, -.24, -.2); box(8, 5, -1.9, .5, 4.9, 4.95, -2.84, -2.6); for (let i = 0; i < 11; i++) box(8, i % 4 ? 3 : 2, -1.8 + i * .17, -1.7 + i * .17, 4.95, 5.15 + (i * 3 % 4) * .04, -2.8, -2.64); cyl(8, 2, -.8, -1.1, 5.2, 5.72, .01, .01, 6); cyl(8, 4, -.8, -1.1, 5.06, 5.2, .16, .06);
/* ต้นไม้แบบโมเดลสถาปนิก: แผ่นกลมซ้อนกัน */
for (const [x, z, s] of [[-7.6, 1.2, 1], [-10.4, -4.6, 1.2], [4.6, -7, 1.35]]) { cyl(9, 2, x, z, -.16, 5 * s, .045, .02, 8); for (let i = 0; i < 17; i++) { const t = i / 16, q = Math.sin(i * 12.9 + x * 7) * .5; cyl(9, 0, x + .12 * Math.sin(i * 2.4), z + .12 * Math.cos(i * 2.4), (1.45 + i * .205) * s, (1.45 + i * .205) * s + .035, s * (1.12 + q * .3) * Math.sin(Math.PI * (t * .8 + .17)) ** .75, undefined, 24); } }

/* ---------- ท่า: o ระยะเลื่อนของแต่ละกลุ่ม  h ความเด่น  c กล้อง [หมุน ก้ม กลาง xyz กว้าง สูง]  cut ระนาบผ่า  a จุดชี้เส้นนำ [กลุ่ม x y z] ---------- */
/* มุมหมุนไล่ทางเดียว -.66 ถึง .5 ห้ามเหวี่ยงกลับ ครีบ 43 ซี่จะกวาดเร็วจนเห็นเป็นกะพริบ */
const POSE = [
  { o: { 4: [0, 0, 1.7], 5: [0, 0, 2.6] }, h: [.12, .05, .05, .05, 1, 1, .02, .02, .02, 0], c: [-.66, .19, 1.3, 2.7, 1.4, 15.4, 9.4], cut: 9, sun: 1, lamp: .1, t: 0, a: [5, -2.2, 4.5, 4] },
  { o: {}, h: [.10, .26, .26, .26, .2, .2, 1, 1, 1, 0], c: [-.15, .11, .5, 2.7, 0, 11.6, 7.4], cut: .5, sun: .35, lamp: 1, t: 0, a: [6, -3.3, 1.9, -.95] },
  { o: { 1: [-1.7, 0, 0], 4: [-1.7, 0, 0], 6: [-1.7, 0, 0], 2: [1.5, 0, 0], 7: [1.5, 0, 0], 3: [.2, 2.3, 0], 5: [.2, 2.3, 0], 8: [.2, 2.3, 0] }, h: [.16, 1, 1, 1, 1, 1, .8, .8, .8, 0], c: [.2, .30, .8, 3.3, 0, 16.6, 12.4], cut: 9, sun: 1, lamp: .7, t: 0, a: [1, -4.4, 1.6, 3] },
  { o: {}, h: [.6, 1, 1, 1, 1, 1, 1, 1, 1, .8], c: [.5, .15, .6, 2.9, 0, 18.6, 9.6], cut: 9, sun: .86, lamp: 1.3, t: 1, a: [1, -4.4, 1.7, 3] }];

const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
const prog = (v, f, u) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return { p, ...Object.fromEntries(u.map(k => [k, gl.getUniformLocation(p, k)])) }; };
const HEAD = `#version 300 es
precision highp float; precision highp int; `, MOVE = `layout(location=0) in vec3 a; layout(location=1) in vec3 n; layout(location=2) in vec3 k; uniform mat4 VP; uniform vec3 O[10]; uniform float uT; vec3 at(){ vec3 p = a; if (k.x > 8.5) p.y = (p.y+.16)*uT-.16; return p + O[int(k.x)]; } `;
const main = prog(HEAD + MOVE + `uniform float uCut; out vec3 L, W, N; flat out ivec2 K; flat out float C; void main(){ L = a; W = at(); N = n; K = ivec2(k.xy); C = 0.; bool cut = k.x > .5 && k.x < 8.5; if (cut && a.z > uCut) { W.z += uCut-a.z; L.z = uCut; if (n.z > .5) C = 1.; } gl_Position = cut && k.z >= uCut ? vec4(2.,2.,2.,1.) : VP*vec4(W,1.); }`, HEAD + `in vec3 L, W, N; flat in ivec2 K; flat in float C; uniform float H[10]; uniform float uCut, uSun, uLamp, uT, uMv; uniform mat4 S; uniform vec3 D; uniform vec2 uE; uniform highp sampler2DShadow M; out vec4 c;
const vec3 A0[3] = vec3[3](vec3(-4.24,.18,-2.84), vec3(.17,.18,-2.84), vec3(-2.04,3.18,-2.84)); const vec3 A1[3] = vec3[3](vec3(-.17,2.82,2.84), vec3(4.24,2.82,2.84), vec3(5.24,5.72,3.34));
float shade(vec3 p, vec3 n){ vec4 q = S*vec4(p + n*.05, 1.); vec3 u = q.xyz*.5+.5; if (u.x<0.||u.x>1.||u.y<0.||u.y>1.) return 1.; float s = 0.; for (int i=0;i<9;i++) s += texture(M, vec3(u.xy + (vec2(i%3,i/3)-1.)*1.1/2048., u.z-.0012)); return s/9.; }
void main(){ if (K.x == 9 && uT < .02) discard; float h = H[K.x]; vec3 n = normalize(N);
  if (K.y == 8) { c = vec4(vec3(1.)*(.10+.42*h)*uE.x, 1.); return; }
  if (C > .5 && K.y != 7) { c = vec4(vec3(.96)*uE.x, 1.); return; }
  float s = shade(W, n), l = max(dot(n, D), 0.);
  if (K.y == 6) { float r = length(W.xz-vec2(.5,0.)), f = exp(-r*r/150.); vec2 g = abs(fract(W.xz-.5)-.5)/fwidth(W.xz), g5 = abs(fract(W.xz/5.-.5)-.5)/fwidth(W.xz/5.); float e = (1.-min(min(g.x,g.y),1.))*.055 + (1.-min(min(g5.x,g5.y),1.))*.11; float v = (.006 + .085*s*uSun*h)*f + e*f*(.5+.5*s); c = vec4(vec3(pow(v*uE.x, 1./1.5)), 1.); return; }
  float al = K.y == 0 ? .80 : K.y == 1 ? .46 : K.y == 2 ? .09 : K.y == 3 ? .66 : K.y == 5 ? .34 : .7;
  vec3 li = vec3(1.,.985,.96)*l*s*1.55*uSun + vec3(.92,.96,1.)*(.20+.13*n.y+.05*n.z)*(.35+.65*uSun);
  for (int i=0;i<3;i++) { vec3 a = L-A0[i], b = A1[i]-L; if (min(min(a.x,min(a.y,a.z)),min(b.x,min(b.y,b.z))) > -.02) { vec3 m = min(a,b); float o = 1.; for (int j=0;j<3;j++) if (abs(n[j]) < .5) o *= .5+.5*smoothstep(0.,.75,m[j]); vec3 q = vec3((A0[i].x+A1[i].x)*.5 + (i==2 ? clamp((L.x-1.6)*2.,-1.9,1.9) : 0.), A1[i].y-.75, -.9), t = q-L; float d2 = dot(t,t); li = li*.35*o + vec3(1.,.80,.56)*uLamp*o*(.34 + 1.5*max(dot(n,t/sqrt(d2)),0.)/(1.+.30*d2)); } }
  if (K.x == 5 && L.y > 3.08 && L.y < 5.82) li = mix(li, vec3(dot(vec3(1.),li)*.12+.42), uMv); /* ครีบตอนตึกหมุน: ลดความต่างของด้านสว่างกับด้านมืด เหมือนภาพเบลอตามการเคลื่อนที่ */ vec3 v = al*li; if (K.y == 4) v = vec3(1.,.88,.68)*(.25+2.2*uLamp); v *= mix(.055, 1., h); c = vec4(pow(1.-exp(-v*1.75*uE.x), vec3(1./2.2)), 1.); if (K.y == 7) c = vec4(vec3(.05,.055,.06)*h*uE.x, .32); }`, ['VP', 'O', 'uT', 'H', 'uCut', 'uSun', 'uLamp', 'S', 'D', 'uE', 'M', 'uMv']);
const dep = prog(HEAD + MOVE + `void main(){ gl_Position = VP*vec4(at(),1.); }`, HEAD + `void main(){}`, ['VP', 'O', 'uT']);
const mesh = d => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 3, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o); }); return { v, n: d.length / 9 }; };
const solid = mesh(V), glass = mesh(G), edge = mesh(E);
const SM = 2048, tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.drawBuffers([gl.NONE]);
gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);

const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[i * 4 + j] += b[i * 4 + k] * a[k * 4 + j]; return o; };
const look = (e, f) => { const r = norm(cross(f, [0, 1, 0])), u = cross(r, f); return [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot3(r, e), -dot3(u, e), dot3(f, e), 1]; };

/* ---------- สถานะ: น้ำหนักของแต่ละท่า ขยับแบบสปริงไม่เด้ง ---------- */
const w = POSE.map((_, i) => +!i), vel = POSE.map(() => 0); let intro = 0, W = 0, H = 0, dpr = 1, box_ = [0, 0, 1, 1], aim = null, last = 0, raf = 0, seen = false, rowY = null;
const size = glide => { W = pane.clientWidth; H = pane.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (W * H))); const a = Math.round(W * dpr), b = Math.round(H * dpr); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; }
  const s = sec.querySelector('.serv').getBoundingClientRect(), p = pane.getBoundingClientRect(), t = sec.querySelector('h2').getBoundingClientRect(); aim = W / H < 1.05 ? [W * .06, t.bottom - p.top + 4, W * .94, s.top - p.top - 8] : [s.right - p.left - W * .03, t.bottom - p.top - H * .02, W * .985, H * .95]; if (!glide || still) box_ = aim.slice(); };
const mix = f => POSE.reduce((s, q, i) => s + w[i] * f(q), 0);
const draw = () => {
  const O = new Float32Array(30), Hh = new Float32Array(10); for (let g = 0; g < 10; g++) { Hh[g] = mix(q => q.h[g]); for (let j = 0; j < 3; j++) O[g * 3 + j] = mix(q => (q.o[g] || [0, 0, 0])[j]); }
  const t = Math.max(0, (mix(q => q.t) - .62) / .38), /* ต้นไม้ขึ้นตอนกล้องเกือบหยุด จะได้ไม่กวาดผ่านข้อความ */ cut = mix(q => Math.min(q.cut, 5.2)), sun = mix(q => q.sun), lamp = mix(q => q.lamp), sw = mix(q => q.c[0]);
  const D = norm([-.62 + sw * .5, .86, .62]), se = D.map((d, i) => d * 30 + [.5, 2, .5][i]), SV = look(se, D.map(v => -v)), R = 12.5, SP = [1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / 25, 0, 0, 0, -30 / 25, 1], S = mul(SP, SV);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(dep.p); gl.uniformMatrix4fv(dep.VP, false, S); gl.uniform3fv(dep.O, O); gl.uniform1f(dep.uT, t); gl.bindVertexArray(solid.v); gl.drawArrays(gl.TRIANGLES, 0, solid.n);
  const [ya, pi, tx, ty, tz, ww, wh] = [0, 1, 2, 3, 4, 5, 6].map(i => mix(q => q.c[i])), dist = 34, f = [-Math.sin(ya) * Math.cos(pi), -Math.sin(pi), -Math.cos(ya) * Math.cos(pi)], e = [tx, ty, tz].map((v, i) => v - f[i] * dist), VM = look(e, f);
  const [x0, y0, x1, y1] = box_, fo = Math.min((x1 - x0) / ww, (y1 - y0) / wh) * dist * (.94 + .06 * intro), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, n = 8, z = 110, P = [2 * fo / W, 0, 0, 0, 0, 2 * fo / H, 0, 0, 1 - 2 * cx / W, 2 * cy / H - 1, -(z + n) / (z - n), -1, 0, 0, -2 * z * n / (z - n), 0], VP = mul(P, VM);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(main.p); gl.uniformMatrix4fv(main.VP, false, VP); gl.uniformMatrix4fv(main.S, false, S); gl.uniform3fv(main.O, O); gl.uniform1fv(main.H, Hh); gl.uniform1f(main.uT, t); gl.uniform1f(main.uCut, cut); gl.uniform1f(main.uSun, sun); gl.uniform1f(main.uMv, Math.min(.85, Math.abs(vel.reduce((s, v, i) => s + v * POSE[i].c[0], 0)) * 1.1 + Math.abs(vel.reduce((s, v, i) => s + v * (POSE[i].o[5] || [0, 0, 0])[2], 0)) * .25)); gl.uniform1f(main.uLamp, lamp); gl.uniform3fv(main.D, D); gl.uniform2f(main.uE, intro, 0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(main.M, 0);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 2); gl.bindVertexArray(solid.v); gl.drawArrays(gl.TRIANGLES, 0, solid.n); gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindVertexArray(edge.v); gl.drawArrays(gl.LINES, 0, edge.n);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.CULL_FACE); gl.bindVertexArray(glass.v); gl.drawArrays(gl.TRIANGLES, 0, glass.n); gl.disable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND);
  /* เส้นนำจากชื่อบริการไปหาชิ้นส่วน แบบเส้นชี้ในแบบก่อสร้าง */
  if (lead && W / H >= 1.05) { const i = now, g = POSE[i].a, q = [1, 2, 3].map(j => g[j] + O[g[0] * 3 + j - 1]), k = [0, 1, 3].map(r => VP[r] * q[0] + VP[4 + r] * q[1] + VP[8 + r] * q[2] + VP[12 + r]), X = (k[0] / k[2] * .5 + .5) * W, Y = (.5 - k[1] / k[2] * .5) * H, b = rows[i].querySelector('button span').getBoundingClientRect(), p = pane.getBoundingClientRect(), bx = b.right - p.left + 18, by = b.top - p.top + b.height / 2, a = Math.max(0, w[i] * 1.6 - .6) * intro, mx = Math.max(bx + 14, sec.querySelector('.serv').getBoundingClientRect().right - p.left + 8, X - Math.abs(Y - by)); lead.setAttribute('points', `${bx},${by} ${Math.min(mx, X)},${by} ${X},${Y}`); lead.parentNode.style.opacity = a; lead.style.strokeDashoffset = 1 - a; dot.setAttribute('x', X - 4); dot.setAttribute('y', Y - 4); }
};
const step = t => { raf = 0; const dt = Math.min(.034, (t - last) / 1000 || .016); last = t; let go = false; const K = 3; /* ช้าพอให้ครีบหน้าตึกขยับไม่ถึงครึ่งช่องต่อเฟรม เร็วกว่านี้จะเห็นเป็นกะพริบ */ for (let s = 0; s < 2; s++) POSE.forEach((_, i) => { const d = +(i === now) - w[i]; vel[i] += (K * K * d - 2 * K * vel[i]) * dt / 2; w[i] += vel[i] * dt / 2; }); if (POSE.some((_, i) => Math.abs(+(i === now) - w[i]) > .0006 || Math.abs(vel[i]) > .002)) go = true; else POSE.forEach((_, i) => { w[i] = +(i === now); vel[i] = 0; }); if (intro < 1) { intro = Math.min(1, intro + dt / .9); go = true; } if (still) { intro = 1; POSE.forEach((_, i) => { w[i] = +(i === now); vel[i] = 0; }); go = false; } box_ = box_.map((v, i) => { const d = aim[i] - v; if (Math.abs(d) < .4) return aim[i]; go = true; return v + d * Math.min(1, dt * 7); }); draw(); if ((go || settle > t) && seen && !root.classList.contains('held')) kick(); };
let settle = 0, dead = false; const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(step); };
const pick = i => { if (i !== now) { open(i); settle = performance.now() + 900; last = performance.now(); if (seen) kick(); } };
const tick = () => { if (still || dead) return; const r = sec.getBoundingClientRect(), p = -r.top / Math.max(1, r.height - H || innerHeight); pick(Math.max(0, Math.min(3, Math.floor(p * 4)))); };
rows.forEach((r, i) => r.querySelector('button').onclick = () => { if (still || dead) return pick(i); const b = sec.getBoundingClientRect(); scrollTo({ top: scrollY + b.top + (i + .5) / 4 * (b.height - pane.clientHeight), behavior: 'smooth' }); });
open(0); size();
cv.addEventListener('webglcontextlost', () => { if (dead) return; dead = true; cancelAnimationFrame(raf); keepAt(sec, () => { sec.classList.remove('on'); sec.classList.add('flat'); }); });
new ResizeObserver(() => { size(); if (seen) kick(); }).observe(pane);
/* รายการกำลังยืดหดตอนวัด ตึกจะเล็กเกิน: วัดใหม่เมื่อรายการนิ่ง แล้วค่อยๆ ขยาย */ let calm = 0; new ResizeObserver(() => { clearTimeout(calm); calm = setTimeout(() => { size(true); if (seen) { last = performance.now(); kick(); } }, 120); }).observe(sec.querySelector('.serv'));
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { size(); last = performance.now(); kick(); } }, { rootMargin: '0px' }).observe(pane);
addEventListener('scroll', tick, { passive: true }); document.fonts?.ready.then(() => { size(); if (seen) kick(); }); new MutationObserver(() => { if (seen && !root.classList.contains('held')) kick(); }).observe(root, { attributes: true, attributeFilter: ['class'] }); tick();
})();
