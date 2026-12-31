/* Hero: โลโก้ ARCHTIVATE เป็นท่อ 3D แล้วทุกเส้นบินไปประกอบเป็นโครงเหล็กของอาคาร Eclipse
   ขนาดโครงมาจากแบบจริง: กว้าง 4.00 และ 5.20 ยาว 8.00 เสาตรง 1.76 ช่วงโค้ง 0.52 จันทัน 2.40 เมตร แยกเป็น 10 ชุด */
(() => {
const box = document.querySelector('.hero'); if (!box) return;
const cv = box.querySelector('canvas'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
if (!gl) { document.documentElement.classList.add('nogl'); return; }

/* ---------- เส้นโลโก้ (พิกัดจากไฟล์โลโก้) ---------- */
const LOGO = [[0,[[-593.8,-47.5],[-546.8,47.5],[-499.8,-47.5]]],[0,[[-546.8,-16],[-546.8,-16.1]]],[0,[[-464.8,47.5],[-400.8,47.5],[-395.2,47.0],[-389.9,45.6],[-384.9,43.3],[-380.4,40.1],[-376.5,36.2],[-373.3,31.7],[-371.0,26.6],[-369.5,21.3],[-369.1,15.8],[-369.5,10.3],[-371.0,5.0],[-373.3,-0.1],[-376.5,-4.6],[-380.4,-8.5],[-384.9,-11.7],[-389.9,-14.0],[-395.2,-15.4],[-400.8,-15.9],[-464.8,-16],[-464.8,-47]]],[0,[[-390.2,-27],[-368.8,-48]]],[0,[[-246.0,17.5],[-249.1,23.9],[-253.2,29.7],[-258.2,34.9],[-263.9,39.2],[-270.2,42.6],[-276.9,45.0],[-283.9,46.4],[-291.1,46.7],[-298.2,45.8],[-305.1,43.9],[-311.6,41.0],[-317.6,37.1],[-322.9,32.4],[-327.5,26.9],[-331.1,20.7],[-333.8,14.1],[-335.4,7.1],[-335.9,0.0],[-335.4,-7.1],[-333.8,-14.1],[-331.1,-20.7],[-327.5,-26.9],[-322.9,-32.4],[-317.6,-37.1],[-311.6,-41.0],[-305.1,-43.9],[-298.2,-45.8],[-291.1,-46.7],[-283.9,-46.4],[-276.9,-45.0],[-270.2,-42.6],[-263.9,-39.2],[-258.2,-34.9],[-253.2,-29.7],[-249.1,-23.9],[-246.0,-17.5]]],[0,[[-206.8,47.5],[-206.8,-47.5]]],[0,[[-112.5,47.5],[-112.5,-47.5]]],[0,[[-159.8,0],[-159.8,-0.1]]],[1,[[-78.2,47.5],[-45.8,47.5]]],[1,[[-30.8,-47.5],[-30.8,47.5],[16.8,47.5]]],[1,[[65.8,47.5],[65.8,-47.5]]],[1,[[114.2,47.5],[161.2,-47.5],[208.2,47.5]]],[1,[[242.2,-47.5],[289.2,47.5],[336.2,-47.5]]],[1,[[289.2,-16],[289.2,-16.1]]],[1,[[370.2,47.5],[402.2,47.5]]],[1,[[417.2,-47.5],[417.2,47.5],[464.8,47.5]]],[1,[[499.2,47.5],[593.8,47.5]]],[1,[[499.2,0],[546.2,0]]],[1,[[499.2,-47],[593.8,-47]]]];
const U = .03, M = 36, LAYERS = 5, GAP = 1.05;

/* ---------- โครงอาคาร ---------- */
const TH = 40.6 * Math.PI / 180, PH = Math.PI / 2 - TH, RAD = .52 / PH, B = [];
const add = (set, order, pts, sec, ref, shade) => B.push({ set, order, pts, sec, ref, shade });
const half = (w, s, z) => { const p = [[w, 0], [w, 1.76]]; for (let i = 1; i <= 8; i++) { const a = PH * i / 8; p.push([w - RAD * (1 - Math.cos(a)), 1.76 + RAD * Math.sin(a)]); }
  const e = p[p.length - 1]; p.push([0, e[1] + e[0] * Math.tan(TH)]); return p.map(([x, y]) => [x * s, y, z]); };
const at = (w, k) => { const e = [w - RAD * (1 - Math.cos(PH)), 1.76 + RAD * Math.sin(PH)]; return [e[0] * (1 - k), e[1] + e[0] * k * Math.tan(TH)]; };
const BAY = [ { w: 2, z0: 4, z1: 2.04, sets: [0, 1, 2], y: [0, .5, 1] }, { w: 2.6, z0: 1.96, z1: -1.96, sets: [3, 4, 5, 6], y: [0, .25, .5, .75, 1] }, { w: 2, z0: -2.04, z1: -4, sets: [9, 8, 7], y: [0, .5, 1] } ];
BAY.forEach((b, n) => { const z = k => b.z0 + (b.z1 - b.z0) * k, L = n === 1 ? 3 : n === 0 ? 0 : 8, R = n === 1 ? 4 : n === 0 ? 1 : 9;
  b.y.forEach((k, i) => [-1, 1].forEach(s => { const main = i === 0 || i === b.y.length - 1; add(s < 0 ? L : R, .28 + n * .12 + k * .1, half(b.w, s, z(k)), main ? [.075, .026] : [.05, .026], [0, 0, 1], main ? .95 : .78); }));
  [-1, 1].forEach(s => { [[b.w, .06], [b.w, 1.76], at(b.w, 0), at(b.w, .5), at(b.w, .985)].forEach(([x, y], i) => add(s < 0 ? L : R, .72 + n * .05 + i * .03, [[x * s, y, b.z0], [x * s, y, b.z1]], [.02, .02], [1, 0, 0], .6)); });
  const nx = n === 1 ? 6 : 4, nz = n === 1 ? 4 : 2;
  for (let i = 0; i <= nx; i++) { const x = -b.w + 2 * b.w * i / nx + (n === 1 && i * 2 === nx ? -.03 : 0); add(n === 1 ? (x < 0 ? 5 : 6) : n === 0 ? 2 : 7, .02 + n * .07 + i * .01, [[x, -.05, b.z0], [x, -.05, b.z1]], [.026, .05], [0, 1, 0], .5); }
  for (let i = 0; i <= nz; i++) { const q = z(i / nz); (n === 1 ? [[5, -b.w, 0], [6, 0, b.w]] : [[n === 0 ? 2 : 7, -b.w, b.w]]).forEach(([g, x0, x1]) => add(g, .05 + n * .07 + i * .01, [[x0, -.05, q], [x1, -.05, q]], [.026, .05], [0, 1, 0], .5)); } });
[-1, 1].forEach(s => { [[.06, 3.63], [.93, 2.84], [1.78, 2.05]].forEach(([x, h]) => add(s < 0 ? 8 : 9, .66, [[x * s, 0, -4], [x * s, h, -4]], [.026, .05], [0, 0, 1], .7)); add(s < 0 ? 8 : 9, .7, [[0, 2, -4], [1.95 * s, 2, -4]], [.02, .02], [0, 0, 1], .6); });
const SETS = ['BW-A1', 'BW-A2', 'BW-A3', 'BW-B1', 'BW-B2', 'BW-B3', 'BW-B4', 'BW-C1', 'BW-C2', 'BW-C3'];
const OFF = [[-1.7, .5, 2.5], [1.7, .5, 2.5], [0, -1.5, 3], [-2.1, 1.3, 0], [2.1, 1.3, 0], [-1, -2, 0], [1, -2, 0], [0, -1.5, -3], [-1.7, .9, -2.7], [1.7, .9, -2.7]];

/* ---------- แปลงเส้นให้มีจำนวนจุดเท่ากัน ---------- */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const fillet = (p, r) => { const o = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], la = dist(a, b), lc = dist(b, c), cos = (b[0] - a[0]) * (c[0] - b[0]) / la / lc + (b[1] - a[1]) * (c[1] - b[1]) / la / lc;
    if (cos > .92) { o.push(b); continue; } const s = mix(b, a, Math.min(.4, r / la)), e = mix(b, c, Math.min(.4, r / lc)); for (let k = 0; k <= 5; k++) { const t = k / 5; o.push(mix(mix(s, b, t), mix(b, e, t), t)); } } o.push(p[p.length - 1]); return o; };
const even = p => { p = p.slice(); while (p.length < M) { let k = 0, m = -1; for (let i = 0; i < p.length - 1; i++) { const d = dist(p[i], p[i + 1]); if (d > m) { m = d; k = i; } }
    /* แบ่งช่วงยาวสุดเป็นส่วนเท่าๆ กัน */ p.splice(k + 1, 0, mix(p[k], p[k + 1], .5)); }
  while (p.length > M) { let k = 1, m = 1e9; for (let i = 1; i < p.length - 1; i++) { const d = dist(p[i - 1], p[i + 1]); if (d < m) { m = d; k = i; } } p.splice(k, 1); } return p; };
const len = p => p.reduce((s, q, i) => i ? s + dist(p[i - 1], q) : 0, 0);
const A = []; for (let l = 0; l < LAYERS; l++) LOGO.forEach(([g, p]) => { let q = p.map(([x, y]) => [x * U, (y + 47.5) * U + .18, -l * GAP]); if (len(q) < .1) q[1] = [q[0][0] + .02, q[0][1], q[0][2]];
  A.push({ pts: fillet(q, 5 * U), shade: (g ? .42 : 1) * [1, .34, .2, .12, .07][l], l }); });
let extra = 0; while (B.length < A.length) B.push({ ...B.filter(b => b.shade === .6)[extra++], order: .9 });
A.sort((a, b) => len(b.pts) - len(a.pts)); B.sort((a, b) => len(b.pts) - len(a.pts)); while (B.length > A.length) A.push({ ...A[A.length - 1] });
const N = A.length;

/* ---------- WebGL ---------- */
const VS = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec4 aI; layout(location=1) in vec4 aC; layout(location=2) in vec2 aN;
layout(location=3) in vec4 i0; layout(location=4) in vec4 i1; layout(location=5) in vec4 i2; layout(location=6) in vec4 i3;
uniform sampler2D uA, uB; uniform float uMorph, uEx, uWarp, uMir; uniform mat3 uR; uniform vec3 uPos; uniform vec2 uF, uO;
out vec3 vP, vN; out float vS;
vec3 rot(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1. - cos(a)); }
void main() {
  int id = gl_InstanceID, m = ${M - 1}; float t = clamp((uMorph * 1.75 - i0.y * .75), 0., 1.); t = t * t * t * (t * (t * 6. - 15.) + 10.);
  float b = sin(3.14159 * t), an = b * i2.w; vec3 ax = normalize(i2.xyz);
  vec3 ca = texelFetch(uA, ivec2(${M}, id), 0).xyz, cb = texelFetch(uB, ivec2(${M}, id), 0).xyz;
  int i = int(aI.x), p = max(i - 1, 0), n = min(i + 1, m); vec3 q[3]; int k[3] = int[3](p, i, n);
  for (int j = 0; j < 3; j++) { vec3 e = texelFetch(uB, ivec2(k[j], id), 0).xyz - cb; q[j] = rot(mix(texelFetch(uA, ivec2(k[j], id), 0).xyz - ca, e, t), ax, an); }
  vec3 T = normalize(q[2] - q[0]), ref = rot(mix(vec3(0, 0, 1), i1.xyz, t), ax, an), Bn = normalize(ref - T * dot(ref, T)), Nn = cross(Bn, T);
  vec2 sec = mix(vec2(${(5.8 * U).toFixed(4)}), i0.zw, t), ring = mix(aC.xy, aC.zw, t), rn = normalize(mix(aC.xy, aN, t));
  float cs = mix(aI.z, aI.w, t), al = aI.y * mix(${(5.8 * U).toFixed(4)}, 0., t);
  vec3 w = mix(ca, cb + i3.xyz * uEx, t) + i2.xyz * b * vec3(3.2, 1.6, 4.) + vec3(0, 1.6 * b, 0) + q[1];
  w += (Nn * ring.x * sec.x + Bn * ring.y * sec.y) * cs + T * al;
  w.y *= mix(1., 1.1125, uWarp); w.z = mix(w.z, 4. - (4. - w.z) * 1.1663, uWarp);
  vN = normalize((Nn * rn.x + Bn * rn.y) * max(aI.z, .001) + T * aI.y); vP = w; vS = mix(i1.w, i3.w, t);
  if (uMir > .5) { w.y = -w.y - .2; vN.y = -vN.y; vP = w; }
  vec3 c = uR * (w - uPos); gl_Position = vec4(c.x * uF.x - uO.x * c.z, c.y * uF.y - uO.y * c.z, -c.z * 1.0 - .4, -c.z);
}`;
const COMMON = `#version 300 es
precision highp float; uniform mat3 uR; uniform vec3 uPos; uniform vec2 uF, uO, uRes; uniform float uFlat, uLvl, uPool; uniform vec2 uC;
const vec3 FLAT = vec3(0.);
vec3 back(vec2 fc) { vec2 n = fc / uRes * 2. - 1.; vec3 d = normalize(transpose(uR) * vec3((n - uO) / uF, -1.)); vec3 tint = vec3(.90, .96, 1.); float g;
  float hor = .012 * uLvl; if (d.y < 0.) { float t = (uPos.y + .1) / -d.y; vec2 p = uPos.xz + d.xz * t - uC; float r = dot(p, p) / (uPool * uPool); g = .001 + .026 * uLvl * exp(-r) + .005 * uLvl * exp(-r * .2); g = mix(hor, g, exp(-t * .03)); }
  else g = hor * exp(-d.y * 8.); return mix(g * tint, FLAT * FLAT, uFlat); }
vec3 done(vec3 c, vec2 fc) { c = sqrt(max(c, 0.)); return c + (fract(sin(dot(fc, vec2(12.9898, 78.233))) * 43758.5) - .5) / 200.; }`;
const FS = COMMON + `
in vec3 vP, vN; in float vS; uniform float uMir, uSweep, uSweepI; out vec4 o;
float env(vec3 d) { return .05 + .14 * smoothstep(-.3, 1., d.y) + 1.7 * smoothstep(.45, .75, d.y) * smoothstep(1., .3, abs(d.x)) + 1.5 * smoothstep(.2, .05, abs(d.x + .72)) * smoothstep(-.3, .2, d.y) + .7 * smoothstep(.16, .04, abs(d.x - .8)) * smoothstep(-.2, .3, d.y); }
void main() { vec3 N = normalize(vN), V = normalize(uPos - vP); if (dot(N, V) < 0.) N = -N; vec3 R = reflect(-V, N); float nv = max(dot(N, V), 0.);
  float d = .05 + .62 * max(dot(N, normalize(vec3(-.45, .75, .55))), 0.) + .14 * max(dot(N, normalize(vec3(.9, .2, .5))), 0.) + .1 * max(N.y, 0.);
  float s = env(R) * (.26 + .74 * pow(1. - nv, 4.)); float sw = exp(-pow((vP.x - uSweep) / 1.5, 2.)) * uSweepI;
  vec3 c = vS * (d + s * .75 + sw * (.35 + .8 * d)) * vec3(.94, .975, 1.); float z = length(uPos - vP); c *= mix(1., exp(-z * .012), 1.);
  vec3 bg = back(gl_FragCoord.xy); if (uMir > .5) c = bg + c * .42 * exp(vP.y * .55) * uLvl; else c = mix(bg, c, exp(-max(z - 30., 0.) * .03));
  o = vec4(done(c, gl_FragCoord.xy), 1.); }`;
const BV = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., .9999, 1.); }`, BF = COMMON + `out vec4 o; void main() { o = vec4(done(back(gl_FragCoord.xy), gl_FragCoord.xy), 1.); }`;
const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
const PM = prog(VS, FS), PB = prog(BV, BF);

/* ตาข่ายของท่อหนึ่งเส้น: หน้าตัดเปลี่ยนจากวงกลม (โลโก้) เป็นสี่เหลี่ยม (เหล็ก) */
const CAP = 6, SEG = 7, RING = 4 * SEG, rows = []; for (let k = 0; k <= CAP; k++) { const a = Math.PI / 2 * (1 - k / CAP); rows.push([0, -Math.sin(a), Math.cos(a), k ? 1 : 0]); } for (let i = 1; i < M - 1; i++) rows.push([i, 0, 1, 1]); for (let k = 0; k <= CAP; k++) { const a = Math.PI / 2 * k / CAP; rows.push([M - 1, Math.sin(a), Math.cos(a), k < CAP ? 1 : 0]); }
const ring = []; for (let f = 0; f < 4; f++) for (let j = 0; j < SEG; j++) { const a = Math.PI / 2 * (f + j / (SEG - 1)) - Math.PI / 4, n = [Math.round(Math.cos(Math.PI / 2 * f)), Math.round(Math.sin(Math.PI / 2 * f))], t = j / (SEG - 1) * 2 - 1; ring.push([Math.cos(a), Math.sin(a), n[0] - n[1] * t, n[1] + n[0] * t, n[0], n[1]]); }
const v0 = [], v1 = [], v2 = [], ix = []; rows.forEach((r, i) => ring.forEach((c, j) => { v0.push(...r); v1.push(...c.slice(0, 4)); v2.push(c[4], c[5]); if (i < rows.length - 1 && j % SEG < SEG - 1) { const a = i * RING + j, b = a + RING; ix.push(a, b, a + 1, a + 1, b, b + 1); } }));
const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
const buf = (loc, n, d, div) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); if (div) gl.vertexAttribDivisor(loc, 1); };
buf(0, 4, v0); buf(1, 4, v1); buf(2, 2, v2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, I = [[], [], [], []], TA = new Float32Array((M + 1) * N * 4), TB = TA.slice();
for (let i = 0; i < N; i++) { const a = A[i], b = B[i]; let pa = even(a.pts), pb = even(b.pts); if ((pa[M - 1][0] - pa[0][0]) * (pb[M - 1][0] - pb[0][0]) + (pa[M - 1][1] - pa[0][1]) * (pb[M - 1][1] - pb[0][1]) < 0) pb.reverse();
  [[TA, pa], [TB, pb]].forEach(([T, p]) => { const c = [0, 0, 0]; p.forEach((q, j) => { T.set(q, (i * (M + 1) + j) * 4); q.forEach((v, k) => c[k] += v / M); }); T.set(c, (i * (M + 1) + M) * 4); });
  I[0].push(a.l, Math.min(1, b.order + rnd() * .06), b.sec[0], b.sec[1]); I[1].push(...b.ref, a.shade); I[2].push(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, 1.2 + rnd() * 2.6); I[3].push(...OFF[b.set], b.shade); }
I.forEach((d, i) => buf(3 + i, 4, d, 1));
[TA, TB].forEach((d, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, M + 1, N, 0, gl.RGBA, gl.FLOAT, d); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); });
gl.useProgram(PM.p); gl.uniform1i(PM.u.uA, 0); gl.uniform1i(PM.u.uB, 1); gl.enable(gl.DEPTH_TEST);

/* ---------- กล้อง ---------- */
const PHOTO = { yaw: .03752, pitch: -.2245, roll: .0133, pos: [.28896, 1.03235, 9.70921], f: 717.95 / 1200 };
const rotM = (y, p, r) => { const [cy, sy, cp, sp, cr, sr] = [Math.cos(y), Math.sin(y), Math.cos(p), Math.sin(p), Math.cos(r), Math.sin(r)]; const a = [cy, 0, -sy], b = [-sp * sy, cp, -sp * cy], c = [cp * sy, sp, cp * cy]; return [a.map((v, i) => cr * v - sr * b[i]), b.map((v, i) => sr * a[i] + cr * v), c]; };
/* มุมกล้อง: t = จุดที่มอง, d = ระยะ, f = ความยาวเลนส์เทียบความสูงจอ, o = เลื่อนภาพบนจอ */
const POSE = {
  wide: { intro: { yaw: .0, pitch: -.02, roll: 0, t: [-16.35, 1.35, -2], d: 5.2, f: .62, o: [0, 0] }, logo: { yaw: -.62, pitch: -.02, roll: 0, y: 1.2, f: .7, o: [0, .1] },
    gather: { yaw: .62, pitch: .26, roll: 0, t: [0, 1.3, 0], d: 18, f: 1.3, o: [.31, .04] }, house: { yaw: .5, pitch: .13, roll: 0, t: [0, 1.7, 0], d: 14, f: 1.45, o: [.25, .04] } },
  tall: { intro: { yaw: 0, pitch: -.02, roll: 0, t: [-16.35, 1.35, -2], d: 5.4, f: .5, o: [0, .1] }, logo: { yaw: -1.14, pitch: -.02, roll: 0, y: 1.2, f: .62, o: [0, .12] },
    gather: { yaw: .5, pitch: .36, roll: 0, t: [.1, .9, 0], d: 26, f: .74, o: [.07, .2] }, house: { yaw: .52, pitch: .16, roll: 0, t: [0, 1.7, 0], d: 19, f: .92, o: [0, .16] } } };
const S = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, L = (a, b, t) => a + (b - a) * t;
const blend = (a, b, t) => ({ yaw: L(a.yaw, b.yaw, t), pitch: L(a.pitch, b.pitch, t), roll: L(a.roll, b.roll, t), t: a.t.map((v, i) => L(v, b.t[i], t)), d: Math.exp(L(Math.log(a.d), Math.log(b.d), t)), f: Math.exp(L(Math.log(a.f), Math.log(b.f), t)), o: a.o.map((v, i) => L(v, b.o[i], t)) });
/* จัดกล้องให้โลโก้ทั้งคำพอดีความกว้างจอทุกขนาด */
const fitLogo = (o, edge) => { const f = 2 * o.f * H / W, R = rotM(o.yaw, 0, 0), ray = n => [R[0][0] * n / f - R[2][0], R[0][2] * n / f - R[2][2]], a = ray(-edge), b = ray(edge), dx = -36.4, det = -a[0] * b[1] + a[1] * b[0], k = -dx * b[1] / det, x = -18.2 - k * a[0], z = .2 - k * a[1];
  return { ...o, t: [x - R[2][0] * 10, o.y, z - R[2][2] * 10], d: 10 }; };
let W = 0, H = 0, photoPose, pose; const shot = box.querySelector('.shot'), stage = box.querySelector('.stage');
const size = () => { W = stage.clientWidth; H = stage.clientHeight; const k = Math.min(devicePixelRatio || 1, W < 800 ? 1.75 : 2); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
  const sr = shot.getBoundingClientRect(), st = stage.getBoundingClientRect(), w = shot.offsetWidth, h = shot.offsetHeight, s = Math.max(w / 554, h / 404) * 554, R = rotM(PHOTO.yaw, PHOTO.pitch, PHOTO.roll), d = 9.7;
  pose = { ...POSE[W / H < .85 ? 'tall' : 'wide'] }; pose.logo = fitLogo({ ...pose.logo, yaw: Math.atan(W / (2 * pose.logo.f * H)) - 1.49 }, .93);
  /* จอที่ไม่กว้างมาก ย่อโครงลงให้ไม่ชนขอบ */ if (W / H >= .85) ['gather', 'house'].forEach(k => pose[k] = { ...pose[k], f: pose[k].f * Math.min(1, W / H / 1.55) });
  if (!w) { photoPose = pose.house; return; }
  photoPose = { yaw: PHOTO.yaw, pitch: PHOTO.pitch, roll: PHOTO.roll, t: PHOTO.pos.map((v, i) => v - R[2][i] * d), d, f: PHOTO.f * s / H, o: [(sr.left - st.left + w / 2) / W * 2 - 1, 1 - (sr.top - st.top + h / 2) / H * 2] }; };
const marks = SETS.map(n => { const e = document.createElement('span'); e.textContent = n; box.querySelector('.marks').append(e); return e; });
const mid = SETS.map((_, s) => { const m = B.map((b, i) => [b, i]).filter(([b]) => b.set === s), c = [0, 0, 0]; m.forEach(([, i]) => c.forEach((_, k) => c[k] += TB[(i * (M + 1) + M) * 4 + k] / m.length)); return c; });

/* ---------- วาด ---------- */
let mx = 0, my = 0, px = 0, py = 0, cur = -1, t0 = 0, seen = true; const intro = still ? 0 : 3600;
const FROM = +(box.dataset.from || 0), progress = () => { if (box.dataset.p) return +box.dataset.p; const r = box.getBoundingClientRect(), m = r.height - H; return FROM + (1 - FROM) * (m > 4 ? Math.max(0, Math.min(1, -r.top / m)) : 0); };
const draw = now => {
  const P = pose, k = box.dataset.p ? 1 : intro ? Math.min(1, (now - t0) / intro) : 1, e = 1 - Math.pow(1 - k, 4), p = cur, q = now / 1000;
  let c = blend(P.intro, P.logo, intro ? e : 1);
  c = blend(c, P.gather, S(.03, .42, p)); c = blend(c, P.house, S(.5, .68, p)); c = blend(c, photoPose, S(.7, .86, p));
  const free = 1 - S(.7, .82, p), idle = still ? 0 : free; c.yaw += (Math.sin(q * .23) * .022 + px * .07) * idle; c.pitch += (Math.sin(q * .31) * .006 + py * .025) * idle; if (p > .3 && p < .7) c.yaw += (p - .5) * -.5 * S(.3, .4, p) * (1 - S(.6, .7, p));
  const morph = S(.05, .46, p) * .999 + (p > .46 ? .001 : 0), ex = 1 - S(.56, .7, p), warp = S(.7, .86, p), flat = S(.72, .86, p), R = rotM(c.yaw, c.pitch, c.roll), pos = c.t.map((v, i) => v + R[2][i] * c.d);
  if (pos[1] < .25 && p < .7) pos[1] = .25;
  const f = c.f * H, F = [2 * f / W, 2 * f / H], RR = new Float32Array([R[0][0], R[1][0], R[2][0], R[0][1], R[1][1], R[2][1], R[0][2], R[1][2], R[2][2]]);
  gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.DEPTH_BUFFER_BIT); const pool = S(.05, .4, p), on = intro ? S(0, .5, k) : 1;
  const set = u => { gl.uniformMatrix3fv(u.uR, false, RR); gl.uniform3fv(u.uPos, pos); gl.uniform2fv(u.uF, F); gl.uniform2fv(u.uO, c.o); gl.uniform2f(u.uRes, cv.width, cv.height); gl.uniform1f(u.uFlat, flat); gl.uniform1f(u.uLvl, on); gl.uniform1f(u.uPool, L(13, 6.5, pool)); gl.uniform2f(u.uC, L(-8, 0, pool), L(1, 0, pool)); };
  gl.useProgram(PB.p); set(PB.u); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
  gl.useProgram(PM.p); set(PM.u); gl.uniform1f(PM.u.uMorph, morph); gl.uniform1f(PM.u.uEx, ex); gl.uniform1f(PM.u.uWarp, warp); gl.uniform1f(PM.u.uSweep, k < 1 ? L(-22, 26, S(.1, 1, k)) : -20 + ((q * 3.4) % 60)); gl.uniform1f(PM.u.uSweepI, k < 1 ? 1.3 : still ? 0 : .8 * (1 - S(.05, .3, p)));
  if (flat < 1 && ex < .02 || p < .3) { gl.uniform1f(PM.u.uMir, 1); gl.drawElementsInstanced(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0, N); gl.clear(gl.DEPTH_BUFFER_BIT); }
  gl.uniform1f(PM.u.uMir, 0); gl.drawElementsInstanced(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0, N);
  /* ข้อความและป้ายชุดเหล็ก */
  const lab = S(.42, .47, p) * (1 - S(.56, .6, p)); marks.forEach((m, i) => { m.style.opacity = lab; if (!lab) return; const w = mid[i].map((v, j) => v + OFF[i][j] * ex - pos[j]), v = R.map(r => r[0] * w[0] + r[1] * w[1] + r[2] * w[2]); m.style.transform = `translate(${((v[0] * F[0] / -v[2] + c.o[0]) * .5 + .5) * W}px,${(.5 - (v[1] * F[1] / -v[2] + c.o[1]) * .5) * H}px) translate(-50%,-50%)`; });
  box.style.setProperty('--cut', (S(.87, .97, p) * 100).toFixed(2) + '%');
  box.querySelectorAll('[data-in]').forEach(n => { const [a, b, g, h] = n.dataset.in.split(' ').map(Number), v = (a < 0 ? 1 : S(a, b, p)) * (h > 1 ? 1 : 1 - S(g, h, p)); n.style.opacity = v; n.style.visibility = v < .01 ? 'hidden' : 'visible'; n.style.transform = `translateY(${((1 - (a < 0 ? 1 : S(a, b, p))) * 40 - (h > 1 ? 0 : S(g, h, p)) * 40).toFixed(1)}px)`; });
};
let raf = 0, last = 0; const loop = now => { raf = 0; if (!seen) return; if (document.documentElement.classList.contains('held')) { last = now; raf = requestAnimationFrame(loop); return; } const t = progress(); cur = cur < 0 || still ? t : cur + (t - cur) * (1 - Math.exp(-Math.min(.1, (now - last) / 1000) * 9)); last = now; if (Math.abs(t - cur) < .0004) cur = t; px += (mx - px) * .05; py += (my - py) * .05; draw(now); raf = requestAnimationFrame(loop); };
onSize(stage, () => [W, H], size); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
size(); (shot.complete ? Promise.resolve() : new Promise(r => { shot.onload = shot.onerror = r; })).then(size);
if (progress() > FROM + .02) t0 = -1e5; else t0 = performance.now() + 120;
new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen && !raf) raf = requestAnimationFrame(loop); }).observe(box);
document.documentElement.classList.add('gl');
cv.addEventListener('webglcontextlost', () => { seen = false; cancelAnimationFrame(raf); raf = 1; keepAt(box, () => { box.querySelectorAll('[data-in]').forEach(n => n.removeAttribute('style')); marks.forEach(m => m.style.opacity = 0); document.documentElement.classList.add('nogl'); }); });
})();
