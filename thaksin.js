/* Hero: โลโก้ ARCHTIVATE เป็นเส้นบางวางราบ มองจากบน เส้นเลื่อนไปเป็นเส้นผังแผนกศัลยกรรม โรงพยาบาลทักษิณ แล้วผนังยกขึ้น
   แล้วเส้นสีน้ำเงินบนพื้นพากล้องเดินเข้าไป หยุด 3 มุม ตรงตำแหน่งเดียวกับรูปที่ถ่ายจริง
   ผังถอดจากแบบ แล้วปรับตามรูปถ่าย (1 หน่วย = ความสูงผนัง) มุมกล้องคำนวณจากรูปถ่าย */
(() => {
const box = document.querySelector('.hero.th'); if (!box) return;
const cv = box.querySelector('canvas'), stage = box.querySelector('.stage'), angs = [...box.querySelectorAll('.ang')], picks = [...box.querySelectorAll('.angles button')], root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }), hdr = gl && gl.getExtension('EXT_color_buffer_float');
/* เครื่องที่เปิด 3D ไม่ได้: โชว์รูปจริง กดเลือกมุมได้เหมือนกัน */
const flat = () => { root.classList.remove('open'); root.classList.add('nogl'); const show = n => { angs.forEach((e, i) => { e.removeAttribute('style'); e.classList.toggle('pick', i === n); }); picks.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); }; picks.forEach((b, i) => b.onclick = () => show(i)); show(2); };
if (!gl || !hdr) { flat(); return; }
const PLAN = box.dataset.mode === 'plan';
const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); }), here = document.currentScript.src.replace(/[^/]*$/, '');

/* ---------- เส้นโลโก้ ย่อให้กว้างเท่าตัวอาคาร ---------- */
const LOGO = [[0,[[-593.8,-47.5],[-546.8,47.5],[-499.8,-47.5]]],[0,[[-546.8,-16],[-546.8,-16.1]]],[0,[[-464.8,47.5],[-400.8,47.5],[-395.2,47.0],[-389.9,45.6],[-384.9,43.3],[-380.4,40.1],[-376.5,36.2],[-373.3,31.7],[-371.0,26.6],[-369.5,21.3],[-369.1,15.8],[-369.5,10.3],[-371.0,5.0],[-373.3,-0.1],[-376.5,-4.6],[-380.4,-8.5],[-384.9,-11.7],[-389.9,-14.0],[-395.2,-15.4],[-400.8,-15.9],[-464.8,-16],[-464.8,-47]]],[0,[[-390.2,-27],[-368.8,-48]]],[0,[[-246.0,17.5],[-249.1,23.9],[-253.2,29.7],[-258.2,34.9],[-263.9,39.2],[-270.2,42.6],[-276.9,45.0],[-283.9,46.4],[-291.1,46.7],[-298.2,45.8],[-305.1,43.9],[-311.6,41.0],[-317.6,37.1],[-322.9,32.4],[-327.5,26.9],[-331.1,20.7],[-333.8,14.1],[-335.4,7.1],[-335.9,0.0],[-335.4,-7.1],[-333.8,-14.1],[-331.1,-20.7],[-327.5,-26.9],[-322.9,-32.4],[-317.6,-37.1],[-311.6,-41.0],[-305.1,-43.9],[-298.2,-45.8],[-291.1,-46.7],[-283.9,-46.4],[-276.9,-45.0],[-270.2,-42.6],[-263.9,-39.2],[-258.2,-34.9],[-253.2,-29.7],[-249.1,-23.9],[-246.0,-17.5]]],[0,[[-206.8,47.5],[-206.8,-47.5]]],[0,[[-112.5,47.5],[-112.5,-47.5]]],[0,[[-159.8,0],[-159.8,-0.1]]],[1,[[-78.2,47.5],[-45.8,47.5]]],[1,[[-30.8,-47.5],[-30.8,47.5],[16.8,47.5]]],[1,[[65.8,47.5],[65.8,-47.5]]],[1,[[114.2,47.5],[161.2,-47.5],[208.2,47.5]]],[1,[[242.2,-47.5],[289.2,47.5],[336.2,-47.5]]],[1,[[289.2,-16],[289.2,-16.1]]],[1,[[370.2,47.5],[402.2,47.5]]],[1,[[417.2,-47.5],[417.2,47.5],[464.8,47.5]]],[1,[[499.2,47.5],[593.8,47.5]]],[1,[[499.2,0],[546.2,0]]],[1,[[499.2,-47],[593.8,-47]]]];
const M = 36, SC = .00693, MID = [4.17, 2.1];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/* ตัดเส้นโลโก้เป็นท่อนให้ครบจำนวนผนัง ตัดที่มุมก่อน แล้วแบ่งท่อนยาวให้สั้นลง ต่อกันสนิทจนเห็นเป็นเส้นเดียว */
const pieces = want => { const P = []; LOGO.forEach(([g, p], s) => { const q = p.map(([x, y]) => [MID[0] + x * SC, 0, MID[1] - y * SC]); let run = [q[0]]; for (let i = 1; i < q.length; i++) { run.push(q[i]); const a = q[i - 1], b = q[i], c = q[i + 1]; if (c && ((b[0] - a[0]) * (c[0] - b[0]) + (b[2] - a[2]) * (c[2] - b[2])) / dist(a, b) / dist(b, c) < .85) { P.push({ g, s, p: run, n: 1 }); run = [q[i]]; } } P.push({ g, s, p: run, n: 1 }); });
  for (let k = P.length; k < want; k++) P.reduce((m, x) => len(x.p) / x.n > len(m.p) / m.n ? x : m).n++;
  return P.flatMap(({ g, s, p, n }) => { const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + dist(p[i - 1], p[i])); const L = l[l.length - 1], at = d => { let i = 1; while (i < l.length - 1 && l[i] < d) i++; return mix(p[i - 1], p[i], (d - l[i - 1]) / (l[i] - l[i - 1])); };
    return Array.from({ length: n }, (_, k) => { const a = L * k / n, b = L * (k + 1) / n; return { g, s, pts: [at(a), ...p.filter((_, i) => l[i] > a + 1e-6 && l[i] < b - 1e-6), at(b)] }; }); }); };
const even = p => { p = p.slice(); while (p.length < M) { let k = 0, m = -1; for (let i = 0; i < p.length - 1; i++) { const d = dist(p[i], p[i + 1]); if (d > m) { m = d; k = i; } } p.splice(k + 1, 0, mix(p[k], p[k + 1], .5)); }
  while (p.length > M) { let k = 1, m = 1e9; for (let i = 1; i < p.length - 1; i++) { const d = dist(p[i - 1], p[i + 1]); if (d < m) { m = d; k = i; } } p.splice(k, 1); } return p; };
const len = p => p.reduce((s, q, i) => i ? s + dist(p[i - 1], q) : 0, 0);

/* ---------- เชดเดอร์ ---------- */
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; uniform mat3 uR; uniform vec3 uPos; uniform vec2 uF, uO, uRes;
`, CLIP = `vec4 clip(vec3 w) { vec3 c = uR * (w - uPos); /* กล้องอยู่สูงกว่าตึก ขยับระยะตัดใกล้ออกไป ความลึกละเอียดขึ้น ผิวที่ชิดกันไม่กะพริบ */ float n = max(.018, (uPos.y - 1.5) * .4); return vec4(c.x * uF.x - uO.x * c.z, c.y * uF.y - uO.y * c.z, -((45. + n) * c.z + 90. * n) / (45. - n), -c.z); }
`;
/* ท่อ: หน้าตัดเปลี่ยนจากวงกลม (โลโก้) เป็นแผ่นผนัง */
const TV = HEAD + CLIP + `
layout(location=0) in vec4 aI; layout(location=1) in vec4 aC; layout(location=2) in vec2 aN;
layout(location=3) in vec4 i0; layout(location=4) in vec4 i1;
uniform sampler2D uA, uB; uniform float uMorph, uRise; uniform vec4 uG; uniform vec3 uGd; uniform vec2 uPull; out vec3 vP, vN; out float vS;
/* จุดบนเส้นโลโก้ รวมส่วนที่ถูกดึง: ปลายที่จับเลื่อนเต็ม ปลายอีกข้างอยู่กับที่ */
vec3 lg(int k, int id) { vec3 a = texelFetch(uA, ivec2(k, id), 0).xyz; vec2 e = a.xz - uG.xy; if (abs(i1.x - uG.z) < .5 && abs(e.x * uGd.y - e.y * uGd.x) < uGd.z) a.xz += uPull * clamp(1. - length(e) / uG.w, 0., 1.); return a; }
void main() {
  int id = gl_InstanceID, m = ${M - 1}; float t = clamp(uMorph * 1.6 - i0.y * .6, 0., 1.); t = t * t * t * (t * (t * 6. - 15.) + 10.);
  float up = clamp(uRise * 1.5 - i0.y * .5, 0., 1.); up = up * up * (3. - 2. * up);
  int i = int(aI.x), p = max(i - 1, 0), n = min(i + 1, m); vec3 q[3]; int k[3] = int[3](p, i, n);
  for (int j = 0; j < 3; j++) q[j] = mix(lg(k[j], id), texelFetch(uB, ivec2(k[j], id), 0).xyz * vec3(1, up, 1), t);
  vec3 T = normalize(q[2] - q[0] + vec3(1e-6, 0, 0)), Bn = normalize(vec3(0, 1, 0) - T * T.y), Nn = cross(Bn, T);
  float r0 = ${(5.8 * SC).toFixed(5)}; vec2 sec = mix(vec2(r0), vec2(i0.z, max(i0.w * up, .004)), t), ring = mix(aC.xy, aC.zw, t), rn = normalize(mix(aC.xy, aN, t));
  float cs = mix(aI.z, aI.w, t), al = aI.y * mix(r0, 0., t);
  vec3 w = q[1] + (Nn * ring.x * sec.x + Bn * ring.y * sec.y) * cs + T * al;
  vN = normalize((Nn * rn.x + Bn * rn.y) * max(aI.z, .001) + T * aI.y); vS = mix(i1.w, .92, t); vP = w; gl_Position = clip(w); }`;
const BACK = `
uniform float uLvl, uPool; uniform vec2 uC;
vec3 back(vec2 fc) { vec2 n = fc / uRes * 2. - 1.; vec3 d = normalize(transpose(uR) * vec3((n - uO) / uF, -1.)); float g = 0.;
  if (d.y < 0.) { float t = (uPos.y + .075) / -d.y; vec2 p = uPos.xz + d.xz * t - uC; float r = dot(p, p) / (uPool * uPool); g = .055 * exp(-r) + .010 * exp(-r * .16); g *= exp(-t * .10); }
  return g * uLvl * vec3(.93, .97, 1.); }`;
const TF = HEAD + BACK + `
in vec3 vP, vN; in float vS; uniform float uRise, uDraw; out vec4 o;
float env(vec3 d) { return .05 + .14 * smoothstep(-.3, 1., d.y) + 1.7 * smoothstep(.45, .75, d.y) * smoothstep(1., .3, abs(d.x)) + 1.5 * smoothstep(.2, .05, abs(d.x + .72)) * smoothstep(-.3, .2, d.y) + .7 * smoothstep(.16, .04, abs(d.x - .8)) * smoothstep(-.2, .3, d.y); }
void main() { if (vP.x > uDraw - .4) discard; vec3 N = normalize(vN), V = normalize(uPos - vP); if (dot(N, V) < 0.) N = -N; vec3 R = reflect(-V, N); float nv = max(dot(N, V), 0.);
  float d = .05 + .62 * max(dot(N, normalize(vec3(-.45, .75, .55))), 0.) + .14 * max(dot(N, normalize(vec3(.9, .2, .5))), 0.) + .1 * max(N.y, 0.), s = env(R) * (.26 + .74 * pow(1. - nv, 4.));
  vec3 c = .92 * (d + s * .2) * vec3(.95, .98, 1.); c *= c * .7 + .55;
  o = vec4(mix(vec3(vS), c, smoothstep(.1, .8, uRise)), 1.); }`;
/* โมเดล: แสงอบสองชุด กลางวัน / เปิดไฟ  วัสดุค่อยๆ เปลี่ยนจากโมเดลขาวเป็นของจริง */
const MV = HEAD + CLIP + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aT; layout(location=3) in uint aM; uniform vec4 uQ; uniform float uMir, uGrow, uCtr;
out vec3 vP, vN; centroid out vec2 vT; flat out int vM;
void main() { vec3 w = aP * uQ.w + uQ.xyz; vM = int(aM); /* ฐานใต้พื้นชิดพื้นห้องเกินไป แย่งกันโชว์ */ if (vM == 13) w.y = min(w.y, -.02); if (vM == 4 || vM == 8 || vM == 17) { float g = clamp(uGrow * 2. - (w.x / 8.4), 0., 1.); w.y = g < .03 ? -.3 : w.y * (1. - pow(1. - g, 3.)); }
  /* เคาน์เตอร์ในรูปโถงอยู่ลึกกว่าในรูปเคาน์เตอร์เล็กน้อย เลื่อนตามรูปที่กำลังดู */ if (w.y < .23 && w.x > 3.3 && w.x < 4.2 && w.z > 2.7 && w.z < 3.3) w.z += uCtr;
  vP = w; vN = aN; vT = aT; if (uMir > .5) { w.y = -w.y; } gl_Position = clip(w); if (uMir > .5) gl_Position.x *= 1.; }`;
const SV = MV.replace('uniform vec4 uQ;', 'uniform vec4 uQ; uniform mat4 uLM;').replace('gl_Position = clip(w);', 'gl_Position = uLM * vec4(w, 1.);');
const SF = HEAD + `in vec3 vP; flat in int vM; void main() { if (vP.y > .84 && (vM == 3 || vM == 5 || vM == 6 || vM == 7 || vM == 10 || vM == 18)) discard; }`;
const MF = HEAD + `precision highp sampler2DShadow; uniform sampler2DShadow uSh; uniform mat4 uSM; uniform vec3 uSun, uSc; uniform float uSk, uRun, uFr, uDusk;
in vec3 vP, vN; centroid in vec2 vT; flat in int vM; uniform sampler2D uDay, uNight, uRefl; uniform float uMir, uN, uReal, uLine, uGlow, uFade, uGloss, uExp, uMint, uGrow, uTone; uniform vec4 uOv[3], uMain, uThin; uniform vec3 uOt; out vec4 o;
float h1(float n) { return fract(sin(n * 91.345) * 47453.5); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
/* เส้นนำทาง: ตรง โค้ง ตรง  คืนค่า (ระยะห่าง, ระยะตามเส้น) */
vec2 ln(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; float l = length(d), h = clamp(dot(p - a, d) / (l * l), 0., 1.); return vec2(length(p - a - d * h), h * l); }
vec2 way(vec2 p, vec2 a, vec2 b, vec2 c, float r, float m, float s, vec2 d, vec2 e) { vec2 u = ln(p, a, b), v = ln(p, d, e); float L = length(b - a), A = r * 1.5708, k = clamp((mod(atan(p.y - c.y, p.x - c.x) - m + 3.14159, 6.28318) - 3.14159) / .7854, -1., 1.);
  vec2 q = c + r * vec2(cos(m + k * .7854), sin(m + k * .7854)), w = vec2(length(p - q), L + (k * s * .5 + .5) * A); v.y += L + A; return u.x < w.x ? (u.x < v.x ? u : v) : (w.x < v.x ? w : v); }
float cov(float d, float w, float px) { return 1. - smoothstep(-px, px, d - w); }
float lines(vec2 p, float px) { float a = 0.; vec2 q;
  q = way(p, vec2(7.06, uMain.x), uMain.zy, uMain.zy + vec2(0, uMain.w), uMain.w, -2.3562, -1., uMain.zy + vec2(-uMain.w, uMain.w), vec2(uMain.z - uMain.w, 4.13)); a = max(a, cov(q.x, .073, px) * step(q.y, uLine * 5.6));
  q = way(p, vec2(7.06, uThin.x), uThin.zy, uThin.zy - vec2(0, uThin.w), uThin.w, 2.3562, 1., uThin.zy - uThin.w, vec2(uThin.z - uThin.w, .1)); a = max(a, cov(q.x, .037, px) * step(q.y, uLine * 4.4));
  q = way(p, vec2(2.79, .1), vec2(2.79, 1.903), vec2(2.04, 1.903), .75, .7854, 1., vec2(2.04, 2.653), vec2(1.27, 2.653)); a = max(a, cov(q.x, .073, px) * step(q.y, uLine * 3.8));
  q = way(p, vec2(6.44, 3.04), vec2(5.29, 3.04), vec2(5.29, 2.89), .15, 2.3562, 1., vec2(5.14, 2.89), vec2(5.14, 2.79)); a = max(a, cov(q.x, .034, px) * step(q.y, uLine * 1.5));
  q = way(p, vec2(6.3, 3.32), vec2(5.07, 3.32), vec2(5.07, 3.57), .25, -2.3562, -1., vec2(4.82, 3.57), vec2(4.82, 4.09)); a = max(a, cov(q.x, .05, px) * step(q.y, uLine * 2.3)); return a; }
float oval(vec2 p, vec4 e, float t, float px) { vec2 r = e.zw, d = p - e.xy, q = vec2(d.x * cos(t) + d.y * sin(t), d.y * cos(t) - d.x * sin(t)) / r; return 1. - smoothstep(1. - px / r.x, 1. + px / r.x, length(q)); }
vec3 wood(vec3 p, vec3 n) { float u = abs(n.x) > .7 ? p.z : p.x; float pl = floor(u / .088), v = h1(pl + 3.), g = ns(vec2(u * 95., p.y * 2.2 + v * 9.)) * .6 + ns(vec2(u * 260., p.y * 5.)) * .4; return mix(vec3(.40, .255, .15), vec3(.60, .42, .265), g * .75 + v * .25); }
void main() {
  float nL = mix(uN, smoothstep(0., 1., (vP.x - uFr) / (vM == 6 || vM == 5 ? .35 : 1.1)), uRun);
  if (uMir > .5 && (vP.y < .002 || vM == 1 || vM == 13)) discard;
  /* ขอบฝ้าและป้ายจะลอยอยู่เหนือผังตอนยังไม่เปิดไฟ ซ่อนไว้ก่อน */ if (nL < .02 && vP.y > .84 && (vM == 3 || vM == 10 || vM == 18)) discard;
  vec3 N = normalize(vN), V = normalize(uPos - vP); vec3 a = vec3(.80), e = vec3(0), real = vec3(.70, .70, .69), dn = texture(uDay, vT).rgb, nn = texture(uNight, vT).rgb;
  vec3 day = vM == 3 ? vec3(.6) : dn * dn * dn * 1.2, nig = nn * nn * nn * 6.; /* พื้นใต้ตู้มืดสนิทในแสงอบ ยกสว่างไว้จนกว่าตู้จะขึ้นเต็ม */ day = mix(max(day, vec3(.40)), day, smoothstep(.55, .95, uGrow)); float lum = dot(nig, vec3(.3, .55, .15)); nig = mix(vec3(lum) * vec3(1.02, 1., .97), nig, .42 + .40 * uReal );
  float px = max(length(fwidth(vP.xz)) * .6, 1e-4), gloss = 0.; bool un = false;
  if (vM == 1) { real = vec3(.50, .50, .515) * (.96 + .08 * h2(floor(vP.xz * 220.))); a = vec3(.80); gloss = 1.;
    vec2 tc = uThin.zy - vec2(0, uThin.w), td = vP.xz - tc; float side = (td.y < 0. ? vP.x > tc.x - uThin.w : td.x > 0. ? vP.z < uThin.y : length(td) < uThin.w) ? 0. : 1.;
    float g = max(oval(vP.xz, uOv[0], uOt.x, px) * side, max(oval(vP.xz, uOv[1], uOt.y, px), oval(vP.xz, uOv[2], uOt.z, px))); real = mix(real, vec3(.165, .36, .28), g); a = mix(a, vec3(.62, .70, .67), g * uMint);
    float L = lines(vP.xz, px); real = mix(real, vec3(.022, .04, .20), L); a = mix(a, vec3(.012, .045, .34), L); e = vec3(.05, .20, 1.) * L * mix(uGlow, .55 * uDusk * (1. - nL) + uGlow * nL, uRun); }
  else if (vM == 2) real = wood(vP, N);
  else if (vM == 3) real = vec3(.74);
  else if (vM == 4) { real = vec3(.27, .175, .10); a = vec3(.72); }
  else if (vM == 5) { if (vP.y > .875 && nL < .02) discard; un = true; e = mix(mix(vec3(1., .86, .72), vec3(1., .60, .30), uReal), vec3(1., .50, .22), uTone) * mix(5.5, 3.2, uTone) * nL; }
  else if (vM == 6) { un = true; e = vec3(.92, .97, 1.) * mix(4., 2.6, uTone) * nL; }
  else if (vM == 18) { un = true; real = a = vec3(.02, .2, .1); vec2 s = vec2(vP.z - 2.127, vP.y - .877); float w = max(step(abs(s.x - .012), .012) * step(abs(s.y), .006), step(abs(s.y), .017 - (s.x - .024) * .85) * step(.024, s.x) * step(s.x, .044)); w = max(w, step(abs(s.x + .032), .012) * step(abs(s.y), .02)); e = mix(vec3(.004, .20, .05), vec3(.7, .8, .74), w) * nL; }
  else if (vM == 7) { real = vec3(.006); a = vec3(.09); if (vP.y > .9) { un = true; real = vec3(.05) + .12 * step(.45, fract(vP.z * 90.)); } }
  else if (vM == 8) { real = vec3(.78, .79, .78); gloss = .25; }
  else if (vM == 10) { un = true; real = vec3(.03); a = vec3(.10); }
  else if (vM == 11) { real = vec3(.42, .40, .385); a = vec3(.76); }
  else if (vM == 13) a = vec3(.5);
  else if (vM == 15) { a = vec3(.92); real = mix(a, vec3(.40, .42, .43), uTone); }
  else if (vM == 16 || vM == 0) { float u = abs(N.x) > .7 ? vP.z : vP.x, j = smoothstep(.004, .0015, abs(fract(u / .44) - .5) * .44); real = mix(vec3(.72, .73, .735), vec3(.35), j * .7); if (vM == 16 && vP.y < .29) real = wood(vP, N); if (vP.y < .035) real = vec3(.30); gloss = vM == 16 ? .12 : .0; }
  if (uSk > 0. && !un) { float nl = max(dot(N, uSun), 0.), sh = 0.; vec4 t = uSM * vec4(vP + N * .016, 1.); vec3 u = t.xyz * .5 + .5; float an = h2(gl_FragCoord.xy) * 6.283; for (int i = 0; i < 12; i++) { float ra = sqrt((float(i) + .5) / 12.) * .0022, th = float(i) * 2.39996 + an; sh += texture(uSh, vec3(u.xy + ra * vec2(cos(th), sin(th)), u.z - .0012)); }
    day = mix(day, day * vec3(.30, .325, .375) + uSc * nl * (sh / 12.), uSk); }
  day *= mix(1., .05, uDusk);
  real *= mix(1., .82, uTone); a = mix(a, real, uReal); vec3 li = mix(day, nig * uExp, nL); if (un) li = vec3(mix(.75 * mix(1., .05, uDusk), .5 * uExp, nL));
  vec3 c = a * li; { float l = dot(c, vec3(.3, .55, .15)); c = mix(c, mix(vec3(l), c, .62) * vec3(.46, .485, .52), uTone); } c += e;
  if (vM == 15) c += .035 * nL * vec3(.7, .85, 1.);
  if (uMir < .5 && uGloss > 0. && gloss > 0. && vM == 1) { vec2 s = gl_FragCoord.xy / uRes; float nv = max(dot(N, V), 0.), fr = .035 + .55 * pow(1. - nv, 4.); float z = length(uPos - vP), ld = 1.2 + 1.6 * smoothstep(.3, 3., z) * 0. ; vec2 j = (vec2(h2(gl_FragCoord.xy), h2(gl_FragCoord.yx + 7.)) - .5) * .006;
    vec3 r = textureLod(uRefl, s + j * vec2(.6, 1.6), 2.2).rgb * .6 + textureLod(uRefl, s + j, 3.8).rgb * .4; c = c * (1. - fr * .6 * uGloss) + r * fr * uGloss * 1.15; }
  o = vec4(c, uFade); }`;
const GF = HEAD + `in vec3 vP, vN; centroid in vec2 vT; flat in int vM; uniform float uFade, uN; out vec4 o; void main() { float nv = abs(dot(normalize(vN), normalize(uPos - vP))), near = smoothstep(.35, 1.1, length(uPos - vP)); o = vec4(vec3(.75, .88, 1.) * mix(.55, .25, uN), (.10 + .4 * pow(1. - nv, 3.)) * uFade * near); }`;
const QV = `#version 300 es
out vec2 v; void main() { v = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.); gl_Position = vec4(v * 2. - 1., .9999, 1.); }`;
const BF = HEAD + BACK + `out vec4 o; void main() { o = vec4(back(gl_FragCoord.xy), 1.); }`;
const LF = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uT; uniform vec2 uPx; out vec4 o; void main() { vec3 c = vec3(0); for (int i = 0; i < 4; i++) { vec3 s = min(texture(uT, v + uPx * (vec2(i & 1, i >> 1) * 2. - 1.)).rgb, 12.); float l = max(s.r, max(s.g, s.b)); c += s * smoothstep(.9, 1.7, l) / (1. + l * .12); } o = vec4(c * .25, 1.); }`;
const CF = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uT, uB; uniform float uBloom, uDark; out vec4 o;
vec3 cub(vec2 u, float l) { vec2 s = vec2(textureSize(uB, int(l))), p = u * s - .5, f = fract(p), i = floor(p); vec2 w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = (4. - 6. * f * f + 3. * f * f * f) / 6., w3 = f * f * f / 6., w2 = 1. - w0 - w1 - w3, a = w0 + w1, b = w2 + w3, x = (i - .5 + w1 / a) / s, y = (i + 1.5 + w3 / b) / s;
  return (textureLod(uB, x, l).rgb * a.x + textureLod(uB, vec2(y.x, x.y), l).rgb * b.x) * a.y + (textureLod(uB, vec2(x.x, y.y), l).rgb * a.x + textureLod(uB, y, l).rgb * b.x) * b.y; }
void main() { vec3 c = texture(uT, v).rgb; c += (cub(v, 1.) * .30 + cub(v, 2.) * .28 + cub(v, 3.) * .24 + cub(v, 4.) * .20) * uBloom;
  c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); c = mix(c, vec3(0), uDark); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); o = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) - .5) / 200., 1.); }`;
/* หน้าเปิดแบบโปรแกรมเขียนแบบ: ตารางย่อย เส้นหลักทุก 5 ช่อง กากบาทเต็มจอ และกรอบสี่เหลี่ยมที่ดูดเข้าปลายเส้น */
const AF = HEAD + `uniform vec2 uM, uO0, uLen; uniform float uGrid, uCross, uSnap, uDpr, uCell; out vec4 o;
float cv(float d) { return clamp(.5 * uDpr + .5 - d, 0., 1.); }
float grid(vec2 p, vec2 w, float c) { vec2 q = abs(fract(p / c - .5) - .5) * c / w, f = smoothstep(vec2(3.), vec2(9.), c / w); return max(cv(q.x) * f.x, cv(q.y) * f.y); }
void main() { vec2 n = gl_FragCoord.xy / uRes * 2. - 1.; vec3 d = transpose(uR) * vec3((n - uO) / uF, -1.); if (d.y > -.02) { o = vec4(0); return; } vec2 p = uPos.xz - d.xz * (uPos.y / d.y), w = max(fwidth(p), 1e-5);
  float g = max(grid(p - uO0, w, uCell) * .017, grid(p - uO0, w, uCell * 5.) * .046) * (1. - .55 * smoothstep(.5, 1.5, length(n))) * uGrid;
  vec2 a = abs(p - uM), e = a / w; float b = 6. * uDpr, m = max(e.x, e.y), k = max(cv(e.x) * step(b, e.y) * exp(-pow(a.y / uLen.y, 2.)), cv(e.y) * step(b, e.x) * exp(-pow(a.x / uLen.x, 2.))) * .22;
  k = max(k, cv(abs(m - b)) * mix(.3, 1.2, uSnap)); k = max(k, cv(abs(m - b - 1.5 * uDpr)) * 1.2 * uSnap); o = vec4(vec3(max(g, k * uCross)), 1.); }`;
const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };

/* ---------- กล้อง ---------- */
const S = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, L = (a, b, t) => a + (b - a) * t;
const rotM = (y, p, r) => { const [cy, sy, cp, sp, cr, sr] = [Math.cos(y), Math.sin(y), Math.cos(p), Math.sin(p), Math.cos(r), Math.sin(r)], f = [sy * cp, sp, -cy * cp], a = [cy, 0, sy], b = [-sy * sp, cp, cy * sp]; return [a.map((v, i) => cr * v + sr * b[i]), b.map((v, i) => cr * v - sr * a[i]), f.map(v => -v)]; };
const orbit = (yaw, pitch, d, f, t = [4.15, .2, 2.1], o = [0, 0]) => { const R = rotM(yaw, pitch, 0); return [...t.map((v, i) => v + R[2][i] * d), yaw, pitch, 0, Math.log(f), ...o]; }, at = (x, y, z, yaw, pitch, f, o = [0, 0]) => [x, y, z, yaw, pitch, 0, Math.log(f), ...o];
/* มุมของรูปถ่ายจริง คำนวณจากจุดในรูปเทียบกับผัง [x y z yaw pitch roll f/กว้าง] */
const Q = Math.PI / 2, END = 1.58;
const SHOTS = [ { w: 960, h: 1706, at: [4.4286, .4906, 1.4029, 3.6496 - 4 * Q, -.0972, .0036], f: 743.31, fy: 850 }, { w: 960, h: 1706, at: [2.7774, .46, 2.0326, 1.674 - 4 * Q, -.1966, .0053], f: 742.48, fy: 740 }, { w: 960, h: 1706, at: [3.4617, .4967, 3.2409, .0449 - 4 * Q, -.0185, -.0021], f: 743.59, fy: 860 } ];
/* ช่วงเวลาของแต่ละมุม: กล้องถึง, รูปเปิดเต็ม, รูปเริ่มจาง, กล้องออก */
const TIME = [[.81, .885, .95, .98], [1.12, 1.195, 1.26, 1.29], [1.42, 1.50, 9, 9]];
/* แนวเส้นและวงบนพื้น: ตามผัง, ตามรูปมุม 1, 2 และ 3 (วง 3 วง x z กว้าง ลึก, เอียง 3 ค่า, เส้นหลัก, เส้นบาง) */
const FLOOR = [[4.17, 1, .575, .70, 4.14, 2.29, .5, .45, 2.56, 2.45, .55, .63, -.28, -.1, 0, 2.385, 2.385, 4, .9, 1.86, 1.88, 5.17, .89],
  [4.17, 1, .575, .70, 4.172, 2.257, .438, .49, 2.602, 2.406, .585, .597, -.28, .412, -.059, 2.13, 2.363, 4.047, .917, 1.86, 1.86, 5.133, .86],
  [4.15, 1.02, .575, .70, 4.127, 2.28, .498, .449, 2.523, 2.405, .532, .629, -.28, -.19, .014, 2.255, 2.37, 3.959, 1.192, 1.795, 1.89, 5.2, .92],
  [4.17, 1, .575, .70, 4.251, 2.424, .517, .61, 2.51, 2.544, .645, .738, -.28, -.273, .5, 2.385, 2.423, 4.046, .835, 1.86, 1.86, 5.133, .86]];
/* เข้าอาคารทางช่องหน้าต่างด้านหน้า แล้วผ่านกลางบานประตู  ห้ามให้เส้นทางตัดผนัง จอจะมืดวาบหนึ่งเฟรม */
const KEYS = {
  wide: () => [[.225, orbit(.42, -.72, 9.8, 1.18, [4.15, .1, 2.1], [-.12, .16])], [.30, orbit(.10, -1.14, 9.6, 1.18, [4.15, 0, 2.1], [-.14, .16])], [.42, orbit(-.46, -.72, 8.8, 1.22, [4.3, .1, 2.1], [-.12, .16])], [.50, at(9.3, .98, 2.05, -Q + .04, -.24, .84)], [.545, at(8.38, .54, 2.06, -Q, -.06, .76)], [.58, at(7.75, .50, 2.055, -Q, -.04, .72)], [.61, at(7.1, .49, 2.056, -Q, -.01, .71)], [.65, at(6.2, .48, 2.18, -Q, 0, .70)], [.72, at(4.9, .46, 2.2, -Q - .10, 0, .70)]],
  tall: () => [[.15, orbit(-.34, -1.44, 14, .66, [4.17, 0, 2.1], [0, .1])], [.19, orbit(-.86, -1.12, 14, .64, [4.15, 0, 2.15], [-.03, .18])], [.23, orbit(-1.22, -.84, 14, .70, [4.1, .1, 2.2], [-.04, .24])], [.30, orbit(-Q, -1.12, 14, .92, [4.1, 0, 2.1], [0, .27])], [.42, orbit(-1.84, -.76, 13, .92, [4.3, .1, 2.1], [0, .27])], [.50, at(9.5, 1.02, 2.05, -Q + .02, -.26, .62)], [.545, at(8.38, .54, 2.06, -Q, -.08, .53)], [.58, at(7.75, .50, 2.055, -Q, -.05, .5)], [.61, at(7.1, .49, 2.056, -Q, -.02, .49)], [.65, at(6.2, .48, 2.18, -Q, 0, .48)], [.72, at(4.9, .46, 2.2, -Q - .10, 0, .47)]] };
/* เส้นทางเรียบ ไม่เลยจุดหมาย */
const pchip = K => { const n = K.length, D = K[0][1].length, m = K.map(() => Array(D).fill(0)); for (let d = 0; d < D; d++) { const h = [], s = []; for (let i = 0; i < n - 1; i++) { h[i] = K[i + 1][0] - K[i][0]; s[i] = (K[i + 1][1][d] - K[i][1][d]) / h[i]; }
    for (let i = 1; i < n - 1; i++) m[i][d] = s[i - 1] * s[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / s[i - 1] + (h[i] + 2 * h[i - 1]) / s[i]); }
  return p => { if (p <= K[0][0]) return K[0][1].slice(); if (p >= K[n - 1][0]) return K[n - 1][1].slice(); let i = 0; while (p > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], t = (p - K[i][0]) / h, a = K[i][1], b = K[i + 1][1], t2 = t * t, t3 = t2 * t; return a.map((v, d) => (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * h * m[i][d] + (3 * t2 - 2 * t3) * b[d] + (t3 - t2) * h * m[i + 1][d]); }; };
let W = 0, H = 0, path, ready = false, T = null, scale = 1; const tex = {}, fb = {};
const target = (n, w, h, lin, mip) => { const o = fb[n] = fb[n] || { t: gl.createTexture(), f: gl.createFramebuffer() }; o.w = w; o.h = h; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R11F_G11F_B10F, w, h, 0, gl.RGB, gl.HALF_FLOAT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0); return o; };
const rb = (o, k, fmt, at, n) => { o[k] = o[k] || gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, o[k]); n ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, fmt, o.w, o.h) : gl.renderbufferStorage(gl.RENDERBUFFER, fmt, o.w, o.h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, o[k]); };
/* วางรูปจริงบนจอ แล้วคำนวณกล้องให้ภาพ 3D ต่อออกจากขอบรูปพอดี  จอแนวนอน: รูปเป็นช่องกลางฉาก  จอแนวตั้ง: รูปเต็มจอ */
const clampTo = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v));
const place = (o, i) => { const tall = innerWidth / innerHeight <= 1, s = Math.max((tall ? 1 : .5) * W / o.w, H / o.h), cx = (tall ? .5 : .43) * W, cy = H / 2;
  let fx = o.w / 2, fy = o.fy; if (s * o.w >= W) fx = clampTo(fx, cx / s, o.w - (W - cx) / s); if (s * o.h >= H) fy = clampTo(fy, cy / s, o.h - (H - cy) / s);
  const l = cx - fx * s, t = cy - fy * s, e = angs[i]; if (e) { Object.assign(e.style, { left: l + 'px', top: t + 'px', width: o.w * s + 'px', height: o.h * s + 'px' }); e.classList.toggle('full', tall); }
  return [...o.at, Math.log(o.f * s / H), 2 * (l + o.w * s / 2) / W - 1, 1 - 2 * (t + o.h * s / 2) / H]; };
const size = () => { W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return; const k = Math.min(devicePixelRatio || 1, W < 800 ? 2 : 1.75, Math.sqrt(3.4e6 / (W * H))) * scale, w = cv.width = Math.round(W * k), h = cv.height = Math.round(H * k);
  target('one', w, h); const m = fb.ms = fb.ms || { f: gl.createFramebuffer() }; m.w = w; m.h = h; gl.bindFramebuffer(gl.FRAMEBUFFER, m.f); const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); rb(m, 'c', gl.R11F_G11F_B10F, gl.COLOR_ATTACHMENT0, n); rb(m, 'd', gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT, n);
  const r = target('refl', w >> 1, h >> 1, 1, 1); rb(r, 'd', gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT, 0); target('glow', w >> 2, h >> 2, 1, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const tall = W / H < .85, far = tall ? 14 : 9.8, logo = orbit(0, -Q, far, (tall ? .84 : .60) * W / H / 8.4 * far, [MID[0], 0, MID[1]], [0, tall ? .06 : .02]), ends = SHOTS.map(place);
  const ks = KEYS[tall ? 'tall' : 'wide'](); if (!tall) { const q = Math.log(Math.min(1, W / H / 1.5)); ks.forEach((x, i) => { if (i < 3) x[1][6] += q; }); } path = pchip([[0, logo], [.115, logo], ...ks, [TIME[0][0], ends[0]], [TIME[0][3] - .01, ends[0]], [TIME[1][0], ends[1]], [TIME[1][3] - .01, ends[1]], [1.35, [3.06, .475, 2.62, -5.30, -.10, 0, (ends[1][6] + ends[2][6]) / 2, (ends[1][7] + ends[2][7]) / 2, (ends[1][8] + ends[2][8]) / 2]], [TIME[2][0], ends[2]], [END, ends[2]]]); };

/* ---------- เตรียมข้อมูล ---------- */
const u8 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), pic = s => light(s);
let PS, shad, PA, PT, PM, PG, PB, PL, PC, tubes, model, N = 0, room;
const CAP = 6, SEG = 7, RING = 4 * SEG, ix = [];
const prep = async () => { await load(here + 'thaksin-data.js'); const D = window.THAKSIN, [day, night] = await Promise.all([pic(D.day), pic(D.night)]);
  PA = prog(QV, AF); PS = prog(SV, SF); PT = prog(TV, TF); PM = prog(MV, MF); PG = prog(MV, GF); PB = prog(QV, BF); PL = prog(QV, LF); PC = prog(QV, CF);
  /* ท่อโลโก้ */
  const B = D.m.map(([pts, a, b]) => ({ pts, sec: [a, b], c: pts.reduce((s, p) => s.map((v, i) => v + p[i] / pts.length), [0, 0, 0]) }));
  const A = pieces(B.length).map(x => ({ ...x, c: mix(x.pts[0], x.pts[x.pts.length - 1], .5) })); while (B.length < A.length) B.push(B[B.length % 7]); N = A.length;
  /* จับคู่ท่อนโลโก้กับผนังที่อยู่ใกล้กันและยาวใกล้กัน เส้นจะได้ไม่วิ่งตัดกันมั่ว */
  A.sort((a, b) => a.c[0] - b.c[0]); B.sort((a, b) => a.c[0] - b.c[0]); const cost = (a, b) => Math.hypot(a.c[0] - b.c[0], (a.c[2] - b.c[2]) * .5) ** 2 + .5 * Math.abs(len(a.pts) - len(b.pts));
  for (let z = 0, go = 1; go && z < 12; z++) { go = 0; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (cost(A[i], B[j]) + cost(A[j], B[i]) < cost(A[i], B[i]) + cost(A[j], B[j]) - 1e-6) { [B[i], B[j]] = [B[j], B[i]]; go = 1; } }
  const rows = [], ring = [], v0 = [], v1 = [], v2 = []; for (let k = 0; k <= CAP; k++) { const a = Q * (1 - k / CAP); rows.push([0, -Math.sin(a), Math.cos(a), k ? 1 : 0]); } for (let i = 1; i < M - 1; i++) rows.push([i, 0, 1, 1]); for (let k = 0; k <= CAP; k++) { const a = Q * k / CAP; rows.push([M - 1, Math.sin(a), Math.cos(a), k < CAP ? 1 : 0]); }
  for (let f = 0; f < 4; f++) for (let j = 0; j < SEG; j++) { const a = Q * (f + j / (SEG - 1)) - Q / 2, n = [Math.round(Math.cos(Q * f)), Math.round(Math.sin(Q * f))], t = j / (SEG - 1) * 2 - 1; ring.push([Math.cos(a), Math.sin(a), n[0] - n[1] * t, n[1] + n[0] * t, n[0], n[1]]); }
  rows.forEach((r, i) => ring.forEach((c, j) => { v0.push(...r); v1.push(...c.slice(0, 4)); v2.push(c[4], c[5]); if (i < rows.length - 1 && j % SEG < SEG - 1) { const a = i * RING + j, b = a + RING; ix.push(a, b, a + 1, a + 1, b, b + 1); } }));
  tubes = gl.createVertexArray(); gl.bindVertexArray(tubes); const buf = (loc, n, d, div) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); if (div) gl.vertexAttribDivisor(loc, 1); };
  buf(0, 4, v0); buf(1, 4, v1); buf(2, 2, v2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  const I = [[], []], TA = new Float32Array((M + 1) * N * 4), TB = TA.slice();
  for (let i = 0; i < N; i++) { const a = A[i], b = B[i]; let pa = even(a.pts), pb = even(b.pts); if ((pa[M - 1][0] - pa[0][0]) * (pb[M - 1][0] - pb[0][0]) + (pa[M - 1][2] - pa[0][2]) * (pb[M - 1][2] - pb[0][2]) < 0) pb.reverse();
    [[TA, pa], [TB, pb]].forEach(([X, p]) => { const c = [0, 0, 0]; p.forEach((q, j) => { X.set(q, (i * (M + 1) + j) * 4); q.forEach((v, k) => c[k] += v / M); }); X.set(c, (i * (M + 1) + M) * 4); });
    I[0].push(0, Math.max(0, Math.min(1, b.c[0] / 8.4)), b.sec[0], b.sec[1]); I[1].push(a.s, 1, 0, a.g ? .30 : 2.2); }
  I.forEach((d, i) => buf(3 + i, 4, d, 1));
  [TA, TB].forEach((d, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, M + 1, N, 0, gl.RGBA, gl.FLOAT, d); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); });
  /* แผนที่เงาแดด */
  shad = { f: gl.createFramebuffer(), t: gl.createTexture(), n: PLAN ? 1 : 2048 }; gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, shad.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, shad.n, shad.n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
  gl.bindFramebuffer(gl.FRAMEBUFFER, shad.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shad.t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  /* โมเดลอาคาร */
  model = gl.createVertexArray(); gl.bindVertexArray(model); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, u8(D.v), gl.STATIC_DRAW); [0, 1, 2, 3].forEach(i => gl.enableVertexAttribArray(i)); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 16, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 16, 8); gl.vertexAttribPointer(2, 2, gl.UNSIGNED_SHORT, true, 16, 12); gl.vertexAttribIPointer(3, 1, gl.UNSIGNED_BYTE, 16, 11);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, u8(D.i), gl.STATIC_DRAW); T = D.o; room = [...D.p, D.k]; const an = gl.getExtension('EXT_texture_filter_anisotropic');
  [day, night].forEach((im, i) => { gl.activeTexture(gl.TEXTURE2 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 2); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); });
  delete window.THAKSIN; ready = true; };

/* ---------- โหมดผัง: ลากหมุน กดชื่อห้องแล้วกล้องไปหา ---------- */
const v = { x: 4.15, z: 2.1, d: 0, yaw: .14, pitch: -.95, n: 0 }, g = { ...v }; let tallP = false, room0 = null;
const aim = b => { room0 = b; tallP = W / H < .85; const at = b && b.dataset.at.split(' ').map(Number); g.x = at ? at[0] : 4.15; g.z = at ? at[2] : 2.1; g.d = at ? (tallP ? 7.4 : 5.4) : tallP ? 14 : 9.8 * Math.max(1, 1.5 / (W / H)); if (!v.d) { v.d = g.d * 1.35; g.yaw = tallP ? -Q + .12 : .14; v.yaw = g.yaw - .5; } };
if (PLAN) { const btn = [...box.querySelectorAll('.rooms button')], pics = [...box.querySelectorAll('.peek figure')], lamp = box.querySelector('.lamp');
  const pick = b => { const on = b && b !== room0; btn.forEach(x => x.setAttribute('aria-pressed', on && x === b)); pics.forEach(f => f.hidden = !(on && f.dataset.k === b.dataset.k)); aim(on ? b : null); wake(); };
  btn.forEach(b => b.onclick = () => pick(b));
  /* มาจากการค้นหาชื่อห้อง: เลื่อนมาที่ผังแล้วเข้าไปที่ห้องนั้น */ const come = () => { const b = btn.find(b => '#room-' + b.dataset.k === location.hash); if (!b) return; box.scrollIntoView({ behavior: 'instant' }); if (b !== room0) pick(b); }; addEventListener('hashchange', come); addEventListener('load', come);
  lamp.onclick = () => { const on = lamp.getAttribute('aria-pressed') !== 'true'; lamp.setAttribute('aria-pressed', on); g.n = on ? 1 : 0; wake(); };
  let d = null; cv.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) return; d = [e.clientX, e.clientY]; if (e.pointerType === 'mouse') cv.setPointerCapture(e.pointerId); box.classList.add('drag'); });
  cv.addEventListener('pointermove', e => { if (!d) return; g.yaw += (e.clientX - d[0]) * .006; if (e.pointerType === 'mouse') g.pitch = Math.max(-1.45, Math.min(-.42, g.pitch - (e.clientY - d[1]) * .004)); d = [e.clientX, e.clientY]; wake(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => cv.addEventListener(n, () => { d = null; box.classList.remove('drag'); })); }

/* ---------- วาด ---------- */
const labs = [...box.querySelectorAll('.marks [data-at]')].map(e => [e, e.dataset.at.split(' ').map(Number)]), says = [...box.querySelectorAll('[data-in]')].map(n => [n, n.dataset.in.split(' ').map(Number)]);
/* ปลายเส้นโลโก้ที่จับยืดได้: จุดปลาย เลขเส้น ระยะถึงมุมถัดไป ความกว้างที่ยอมให้ขยับ ทิศออกจากเส้น */
const grips = LOGO.flatMap(([, p], s) => { const w = ([x, y]) => [MID[0] + x * SC, MID[1] - y * SC], one = (a, b) => { a = w(a); b = w(b); const d = [a[0] - b[0], a[1] - b[1]], l = Math.hypot(...d), dot = l < .05; return { at: a, s, r: dot ? 9 : Math.max(l, .42), w: l > .12 ? .03 : 9, out: dot ? [.5, -.8] : d.map(v => v / l) }; }; return [one(p[0], p[1]), one(p[p.length - 1], p[p.length - 2])]; }), tips = grips.map(e => e.at);
let grip = null, held = false, pull = [0, 0], vel = [0, 0], tick = 0;
let pen = [0, 2.43], snapped = 0, busy = 0, over = false, mouse = false, mx = 0, my = 0, px = 0, py = 0, cur = -1, t0 = 0, seen = !PLAN; const intro = still ? 0 : 1900;
const progress = () => { if (box.dataset.p) return +box.dataset.p; const r = box.getBoundingClientRect(), m = r.height - H; return m > 4 ? Math.max(0, Math.min(1, -r.top / m)) * END : still ? .42 : 0; };
/* ไฟติดถึงตำแหน่ง x ไหนแล้ว ประตูอยู่ x 8.4 */
const lampAt = pchip([[.435, [8.8]], [.475, [5.7]], [.52, [4.5]], [.57, [3.3]], [.645, [-1.4]]]);
/* รูปจริง ปุ่มมุม และข้อความตามการเลื่อน ไม่ต้องใช้ 3D จึงเดินได้ตั้งแต่ 3D ยังโหลดไม่เสร็จ */
const page = p => {
  let show = 0; angs.forEach((e, i) => { const [a, b, g, h] = TIME[i], c = S(a + .005, b, p), o = g > 8 ? 1 : 1 - S(g, h, p); show = Math.max(show, c * o); e.style.setProperty('--c', (c * 100).toFixed(2) + '%'); e.style.opacity = o; e.style.visibility = c * o > .002 ? 'visible' : 'hidden'; });
  if (picks.length) { const on = p < .77 ? -1 : p < 1.05 ? 0 : p < 1.355 ? 1 : 2; picks.forEach((b, i) => b.setAttribute('aria-pressed', i === on)); box.style.setProperty('--ang', still ? 1 : S(.77, .83, p)); }
  if (!PLAN) root.classList.toggle('open', p < .05 && !still); box.style.setProperty('--dim', S(.53, .60, p).toFixed(3));
  says.forEach(([n, [a, b, g, h]]) => { const v = (a < 0 ? 1 : S(a, b, p)) * (h > 8 || (still && a < 0 && p < .5) ? 1 : 1 - S(g, h, p)); n.style.opacity = v; n.style.visibility = v < .01 ? 'hidden' : 'visible'; const far = n.classList.contains('sh') ? 10 : 40; n.style.transform = `translateY(${((1 - (a < 0 ? 1 : S(a, b, p))) * far - (h > 8 || still ? 0 : S(g, h, p)) * far).toFixed(1)}px)`; });
  return show; };
const draw = now => {
  const k = box.dataset.p ? 1 : intro ? Math.min(1, (now - t0) / intro) : 1, p = PLAN ? .39 : cur, q = now / 1000;
  let c = PLAN ? orbit(v.yaw, v.pitch, v.d, tallP ? .92 : 1.18, [v.x, .1, v.z], tallP ? [0, .08] : [-.26, .02]) : path(p);
  const idle = still || PLAN ? 0 : S(.12, .24, p) * (1 - S(.74, .84, p)), out = 1 - S(.46, .56, p); c[3] += (Math.sin(q * .23) * .018 * out + px * .05) * idle; c[4] += (Math.sin(q * .31) * .005 * out - py * .02) * idle;
  const R = rotM(c[3], c[4], c[5]), pos = c.slice(0, 3), f = Math.exp(c[6]) * H, F = [2 * f / W, 2 * f / H], O = [c[7], c[8]], RR = new Float32Array([R[0][0], R[1][0], R[2][0], R[0][1], R[1][1], R[2][1], R[0][2], R[1][2], R[2][2]]);
  if (p < .4) pos[1] = Math.max(pos[1], .05);
  const morph = Math.max(0, Math.min(1, (p - .02) / .12)), rise = Math.max(0, Math.min(1, (p - .135) / .09)), fade = S(.225, .262, p), grow = PLAN ? S(0, .55, k) : S(.24, .32, p), line = PLAN ? S(.25, 1, k) : S(.265, .40, p), n = PLAN ? v.n : S(.405, .47, p), real = PLAN ? v.n : S(.60, .76, p), pool = S(.11, .22, p), on = pool, exp = PLAN ? 1.15 : L(1.0, 1.4, S(.48, .6, p)) * L(1, 1.4, S(.68, .81, p) * (1 - S(.98, 1.11, p))), tone = PLAN ? 0 : S(.62, .80, p), fa = PLAN ? 0 : S(.66, .80, p), fb2 = PLAN ? 0 : S(.98, 1.11, p), fc = PLAN ? 0 : S(1.30, 1.41, p), fl = FLOOR[0].map((v, i) => L(L(L(v, FLOOR[1][i], fa), FLOOR[2][i], fb2), FLOOR[3][i], fc));
  const cam = u => { gl.uniformMatrix3fv(u.uR, false, RR); gl.uniform3fv(u.uPos, pos); gl.uniform2fv(u.uF, F); gl.uniform2fv(u.uO, O); }, res = (u, o) => gl.uniform2f(u.uRes, o.w, o.h);
  /* แดด: ขึ้นทางขวา อ้อมหลังอาคาร ตกทางซ้าย ตามการเลื่อน (แดดจำลอง ไม่ใช่ทิศจริง) แล้วไฟไล่เปิดจากประตูเข้าไปถึงโถง */
  const lp = still && p < .5 ? .36 : p, live = PLAN ? 0 : 1;
  const st = Math.max(0, Math.min(1, (lp - .225) / .195)), az = L(.42, 2.74, st), al = .40 + .36 * Math.sin(Math.PI * st), sun = [Math.cos(az) * Math.cos(al), Math.sin(al), -Math.sin(az) * Math.cos(al)], sk = live * S(.225, .262, lp) * (1 - S(.425, .455, lp)), lo = 1 - S(.40, .66, al), sc = [1.22, L(1.14, .98, lo), L(1.04, .72, lo)].map(v => v * (1 - S(.405, .435, lp)));
  const zx = Math.hypot(sun[0], sun[2]), sx = [sun[2] / zx, 0, -sun[0] / zx], sy = [sun[1] * sx[2], sun[2] * sx[0] - sun[0] * sx[2], -sun[1] * sx[0]], dt3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], ce = [4.2, .4, 2.1], ax = [sx.map(v => v / 5.2), sy.map(v => v / 5.2), sun.map(v => -v / 7)], LM = new Float32Array([0, 1, 2].flatMap(c => [ax[0][c], ax[1][c], ax[2][c], 0]).concat(ax.map(a => -dt3(a, ce)), 1));
  const dusk = live * S(.40, .44, lp), fr = lampAt(lp)[0];
  if (sk > .002) { gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, shad.f); gl.viewport(0, 0, shad.n, shad.n); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(PS.p); gl.uniformMatrix4fv(PS.u.uLM, false, LM); gl.uniform4fv(PS.u.uQ, room); gl.uniform1f(PS.u.uGrow, grow); gl.uniform1f(PS.u.uCtr, 0); gl.uniform1f(PS.u.uMir, 0); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.bindVertexArray(model); gl.drawElements(gl.TRIANGLES, T[2], gl.UNSIGNED_SHORT, 0); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindTexture(gl.TEXTURE_2D, shad.t); }
  const solid = (mir, o) => { const u = PM.u; gl.useProgram(PM.p); cam(u); res(u, o); gl.uniform4fv(u.uQ, room); gl.uniform1i(u.uDay, 2); gl.uniform1i(u.uNight, 3); gl.uniform1i(u.uRefl, 4); gl.uniform1i(u.uSh, 9); gl.uniformMatrix4fv(u.uSM, false, LM); gl.uniform3fv(u.uSun, sun); gl.uniform3fv(u.uSc, sc); [['uMir', mir], ['uN', n], ['uReal', real], ['uLine', line], ['uGlow', .16 * n * (1 - S(.62, .74, p))], ['uFade', fade], ['uGloss', mir ? 0 : PLAN ? n : S(.40, .5, p)], ['uExp', exp], ['uMint', S(.3, .4, p)], ['uGrow', grow], ['uCtr', .073 * fc], ['uTone', tone], ['uSk', sk], ['uRun', live], ['uFr', fr], ['uDusk', dusk]].forEach(([a, b]) => u[a] && gl.uniform1f(u[a], b)); gl.uniform4fv(u['uOv[0]'], fl.slice(0, 12)); gl.uniform3fv(u.uOt, fl.slice(12, 15)); gl.uniform4fv(u.uMain, fl.slice(15, 19)); gl.uniform4fv(u.uThin, fl.slice(19, 23)); gl.bindVertexArray(model); };
  const show = page(p);
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.depthMask(true);
  const M0 = fb.ms, refl = n > .01;
  if (refl) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.refl.f); gl.viewport(0, 0, fb.refl.w, fb.refl.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.frontFace(gl.CW); solid(1, fb.refl); gl.drawElements(gl.TRIANGLES, T[2], gl.UNSIGNED_SHORT, 0); gl.frontFace(gl.CCW); gl.bindTexture(gl.TEXTURE_2D, fb.refl.t); gl.generateMipmap(gl.TEXTURE_2D); }
  else { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, fb.refl.t); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, M0.f); gl.viewport(0, 0, M0.w, M0.h); gl.clear(gl.DEPTH_BUFFER_BIT);
  const bg = u => { gl.uniform1f(u.uLvl, on); gl.uniform1f(u.uPool, L(3, 5.2, pool)); gl.uniform2f(u.uC, L(2.3, 4.1, pool), L(2.4, 2, pool)); };
  gl.useProgram(PB.p); cam(PB.u); res(PB.u, M0); bg(PB.u); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
  /* ตารางค้างอยู่จนผนังยกขึ้น กากบาทหายไปก่อนเส้นเริ่มเลื่อน  ตอนเปิดกากบาทลากโลโก้ออกมา จากนั้นตามเมาส์ บนมือถือเดินไปตามปลายเส้นเอง */
  const sheet = PLAN || still ? 0 : (box.dataset.p ? 1 : S(0, .35, k)) * (1 - S(.15, .25, p)), cross = sheet * (1 - S(.012, .045, p));
  if (sheet > 0) { const front = L(-.2, 10, S(0, 1, k)) - .4; let to, on = 0, sp = 1;
    if (k < 1) to = [Math.max(0, Math.min(8.36, front)), 2.43];
    else if (mouse) { const d = [(mx - O[0]) / F[0], (-my - O[1]) / F[1], -1], w = [0, 1, 2].map(i => R[0][i] * d[0] + R[1][i] * d[1] + R[2][i] * d[2]), h = pos[1] / -w[1]; to = [pos[0] + w[0] * h, pos[2] + w[2] * h]; const near = tips.reduce((m, e) => { const l = Math.hypot(e[0] - to[0], e[1] - to[1]); return l < m[0] ? [l, e] : m; }, [.24, null])[1]; if (near) { to = near; on = 1; } sp = .5;
      /* ชี้โดนปลายเส้นแล้วลากออก เส้นยืดตาม เกินระยะแล้วปล่อยให้เด้งกลับ */
      const raw = [pos[0] + w[0] * h, pos[2] + w[2] * h]; if (near && !held && Math.hypot(...pull) < .03) { grip = grips.find(e => e.at === near); held = true; }
      if (held) { const v = [raw[0] - grip.at[0], raw[1] - grip.at[1]], l = Math.hypot(...v); if (l > .95 || p > .012) held = false; else { const g = l < .20 ? 0 : (l - .20) / l; pull = v.map((x, i) => pull[i] + (x * g - pull[i]) * .5); vel = [0, 0]; to = grip.at.map((v, i) => v + pull[i]); on = 1; } } }
    else { /* ไม่มีเมาส์: เดินไปทีละปลาย ดึงออกเบาๆ แล้วปล่อย */ const T = 2.8, G = grips[(Math.floor(q / T) * 7 + 3) % grips.length], u = q / T % 1; to = G.at; sp = .10; held = false;
      if (u < .38) { if (Math.hypot(...pull) < .02) { grip = G; pull = [0, 0]; vel = [0, 0]; } } else if (u < .66 && grip === G && p < .012) { held = true; const a = S(.38, .62, u) * (W / H < .85 ? .66 : .46); pull = G.out.map(v => v * a); to = G.at.map((v, i) => v + pull[i]); sp = .5; }
      on = Math.hypot(pen[0] - to[0], pen[1] - to[1]) < .04 ? 1 : 0; }
    busy += ((over ? 1 : 0) - busy) * .2; const dt = Math.min(.033, Math.max(0, q - tick)); tick = q; if (!held) for (let z = 0; z < 2; z++) { vel = vel.map((v, i) => v + (-260 * pull[i] - 9 * v) * dt / 2); pull = pull.map((v, i) => v + vel[i] * dt / 2); }
    pen = pen.map((v, i) => v + (to[i] - v) * sp); snapped += (on - snapped) * .3;
    const u = PA.u, unit = .738, cell = unit * f / (W / H < .85 ? 14 : 9.8) / 5 >= 10 ? unit / 5 : unit; gl.useProgram(PA.p); cam(u); res(u, M0); gl.uniform2fv(u.uM, pen); gl.uniform2f(u.uO0, .015, MID[1] + unit / 2); gl.uniform2fv(u.uLen, W / H < .85 ? [9, 3.4] : [60, 60]); [['uGrid', sheet], ['uCross', cross * (1 - busy)], ['uSnap', snapped], ['uDpr', cv.width / W], ['uCell', cell]].forEach(([a, b]) => gl.uniform1f(u[a], b)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); gl.disable(gl.BLEND); }
  if (fade < 1) { const u = PT.u; gl.disable(gl.CULL_FACE); gl.useProgram(PT.p); cam(u); res(u, M0); bg(u); gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1); gl.uniform4fv(u.uG, grip ? [...grip.at, grip.s, grip.r] : [0, 0, -9, 1]); gl.uniform3fv(u.uGd, grip ? [...grip.out, grip.w] : [1, 0, 9]); gl.uniform2fv(u.uPull, pull); gl.uniform1f(u.uMorph, morph); gl.uniform1f(u.uRise, rise); gl.uniform1f(u.uDraw, L(-.2, 10, S(0, 1, k))); gl.bindVertexArray(tubes);
    gl.drawElementsInstanced(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0, N); gl.enable(gl.CULL_FACE); }
  if (fade > 0) { solid(0, M0); if (fade < 1) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -8); gl.colorMask(false, false, false, false); gl.drawElements(gl.TRIANGLES, T[2], gl.UNSIGNED_SHORT, 0); gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); }
    gl.drawElements(gl.TRIANGLES, T[2], gl.UNSIGNED_SHORT, 0); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthFunc(gl.LESS);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.useProgram(PG.p); cam(PG.u); gl.uniform4fv(PG.u.uQ, room); gl.uniform1f(PG.u.uMir, 0); gl.uniform1f(PG.u.uGrow, 1); gl.uniform1f(PG.u.uFade, fade); gl.uniform1f(PG.u.uN, n); gl.drawElements(gl.TRIANGLES, T[3] - T[2], gl.UNSIGNED_SHORT, T[2] * 2); gl.disable(gl.BLEND); gl.depthMask(true); }
  gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, M0.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb.one.f); gl.blitFramebuffer(0, 0, M0.w, M0.h, 0, 0, M0.w, M0.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, fb.one.t); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb.glow.f); gl.viewport(0, 0, fb.glow.w, fb.glow.h); gl.useProgram(PL.p); gl.uniform1i(PL.u.uT, 5); gl.uniform2f(PL.u.uPx, 1 / M0.w, 1 / M0.h); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, fb.glow.t); gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(PC.p); gl.uniform1i(PC.u.uT, 5); gl.uniform1i(PC.u.uB, 6); gl.uniform1f(PC.u.uBloom, L(.35 * rise, .8, n)); gl.uniform1f(PC.u.uDark, .42 * show); gl.drawArrays(gl.TRIANGLES, 0, 3);
  /* ชื่อห้อง ข้อความ และรูปจริง */
  if (PLAN && room0 !== undefined) labs.forEach(([m]) => m.classList.toggle('on', !!room0 && m.dataset.k === room0.dataset.k));
  labs.forEach(([m, w], i) => { const v0 = PLAN ? S(.5 + i * .04, .64 + i * .04, k) : S(.335 + i * .004, .355 + i * .004, p) * (1 - S(.445, .465, p)); m.style.opacity = v0; if (!v0) return; const d = w.map((a, j) => a - pos[j]), v = R.map(r => r[0] * d[0] + r[1] * d[1] + r[2] * d[2]); m.style.transform = `translate(${(((v[0] * F[0] / -v[2] + O[0]) * .5 + .5) * W).toFixed(1)}px,${((.5 - (v[1] * F[1] / -v[2] + O[1]) * .5) * H).toFixed(1)}px) translate(-50%,-50%)`; });
};
/* กดเลือกมุม */
picks.forEach((b, i) => b.onclick = () => { const t = [.917, 1.227, 1.55][i]; if (still) { box.dataset.p = t; wake(); return; } scrollTo({ top: box.getBoundingClientRect().top + scrollY + t / END * (box.offsetHeight - H), behavior: 'smooth' }); });
let raf = 0, last = 0, slow = 0, cnt = 0, before = 0, fixed = false;
const loop = now => { raf = 0; if (!seen || !ready) return; /* เมนูหรือค้นหาบังอยู่ ไม่ต้องวาด */ if (root.classList.contains('held')) { last = now; raf = requestAnimationFrame(loop); return; } const t = progress(), dt = now - last; cur = cur < 0 || still || box.dataset.p ? t : cur + (t - cur) * (1 - Math.exp(-Math.min(.1, dt / 1000) * 9)); last = now; if (Math.abs(t - cur) < .0002) cur = t; px += (mx - px) * .05; py += (my - py) * .05;
  /* เครื่องช้า ลดความละเอียดเอง */ if (dt < 200 && !fixed) { slow += dt; if (++cnt === 45) { const ms = slow / 45; slow = cnt = 0; if (before && ms > before * .85) { scale /= .75; fixed = true; size(); } else if (ms > 24 && scale > .5) { before = ms; scale *= .75; size(); } else { fixed = scale <= .5; before = 0; } } }
  if (PLAN) { const a = still ? 1 : 1 - Math.exp(-Math.min(.1, dt / 1000) * 4); for (const i in v) v[i] += (g[i] - v[i]) * a; if (!still && !box.classList.contains('drag') && !room0) g.yaw += .00035; }
  draw(now); if (!still) raf = requestAnimationFrame(loop); };
const wake = () => { if (seen && ready && !raf) raf = requestAnimationFrame(loop); };
onSize(stage, () => [W, H], () => { size(); if (PLAN && ready) aim(room0); wake(); });
/* เน็ตช้า: ระหว่างรอ 3D โชว์โลโก้เส้นตรงตำแหน่งเดียวกับโลโก้ 3D เลื่อนแล้วเป็นภาพผังนิ่ง รูปจริงกับข้อความเดินตามปกติ จอจะได้ไม่ดำ */
let hold = null; const wait = () => { if (ready || hold || PLAN || root.classList.contains('nogl')) return; const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); hold = document.createElement('div'); hold.className = 'hold'; hold.setAttribute('aria-hidden', 'true'); svg.setAttribute('viewBox', '-600 -60 1200 120');
  LOGO.forEach(([g, p]) => { const l = document.createElementNS(NS, 'polyline'); l.setAttribute('points', p.map(([x, y]) => x + ',' + -y).join(' ')); if (g) l.setAttribute('class', 'g'); svg.append(l); }); hold.append(svg, document.createElement('i')); cv.after(hold);
  let c = -1; const go = () => { if (ready || root.classList.contains('nogl')) return; if (seen) { const t = progress(); if (Math.abs(t - c) > .0002) { c = c < 0 || still ? t : c + (t - c) * .15; page(c); hold.style.setProperty('--w', S(.03, .16, c)); } } requestAnimationFrame(go); }; go(); };
setTimeout(wait, 900); addEventListener('scroll', wait, { passive: true, once: true });
/* ชี้ปุ่ม ลิงก์ หรือเมนูอยู่ กากบาทจางไป ไม่พาดทับตัวหนังสือ */
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { over = !!e.target.closest?.('a,button,dialog'); if (over) return; mouse = true; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
root.classList.add('gl'); size();
/* 3D หลุดกลางทาง (เครื่องความจำน้อย หรือสลับแอป): กลับไปใช้รูปจริง */
const gone = () => { if (root.classList.contains('nogl')) return; seen = ready = false; hold?.remove(); keepAt(box, () => { says.forEach(([n]) => n.removeAttribute('style')); labs.forEach(([m]) => m.style.opacity = 0); flat(); }); };
prep().then(() => { aim(null); /* วาดทิ้งทุกช่วงของฉากก่อนโชว์ การ์ดจอเตรียมตัวเสร็จตั้งแต่ตอนนี้ ไม่สะดุดกลางการเลื่อน */ if (!PLAN && !still) { const c = progress(); for (const w of [.2, .3, .44, .6, 1, c]) { cur = w; draw(performance.now()); } cur = -1; $('.ang img', box).forEach(i => i.decode?.().catch(() => {})); } t0 = !PLAN && (hold || progress() > .02) ? -1e5 : performance.now() + 60; box.classList.add('ready'); wake(); if (hold) setTimeout(() => hold.remove(), 900); }).catch(e => { console.error(e); gone(); });
new IntersectionObserver(e => { const was = seen; seen = e[e.length - 1].isIntersecting; if (!seen) root.classList.remove('open'); if (PLAN && seen && !box.dataset.in) { box.dataset.in = 1; t0 = performance.now() + 200; } wake(); }, { threshold: PLAN ? .25 : 0 }).observe(box);
cv.addEventListener('webglcontextlost', gone);
window.__th = { draw, get cur() { return cur; }, get scale() { return scale; } };
})();
