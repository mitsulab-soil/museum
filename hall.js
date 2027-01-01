// 広間と部屋の道具立て（写実）：画架・額・絵の灯り・台・札・扉・窓の外・床への映り込み。建物は building.js。
// 絵（展示の図版）は、色も形も変えずにそのまま描く（kaiga）。まわりの物だけが、計算した光を受ける。
import * as T from 'three';
import { building, KYOTU, UTURI, KIN, KES, HIRO, HEYA, R, HALF, BAY, FOY } from './building.js?v=20270101j';
const V3 = (x, y, z) => new T.Vector3(x, y, z), { PI, cos, sin, abs, sign, max, min, hypot, atan2 } = Math;
let SEED = 7; const ran = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647;
// 材の番号：0 くるみ 1 金箔 2 真鍮 3 青銅 4 黒い石 5 白い石 6 紙・漆喰 7 灯り 8 ラシャ 9 七宝 10 石灰岩
export const FUDA_H = .19;   // 絵の下の札の高さ（m）
export const Z = { ki: 0, haku: 1, sin: 2, dou: 3, kuro: 4, siro: 5, kami: 6, hi: 7, rasha: 8, shippo: 9, isi: 10 };

// ---- 形をためる
function nameraka(P, sm = 42) {   // 断面の点の並び → 角で分けた向きつきの点（a, b, na, nb, 長さ）
  const S = [], O = []; for (let i = 0; i < P.length - 1; i++) { const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = hypot(dx, dy) || 1e-9; S.push([dy / l, -dx / l, l]); }
  let L = 0; for (let i = 0; i < P.length; i++) { const a = S[i - 1], b = S[i]; if (a) L += a[2]; if (a && b && a[0] * b[0] + a[1] * b[1] > cos(sm * PI / 180)) { const x = a[0] + b[0], y = a[1] + b[1], l = hypot(x, y); O.push([...P[i], x / l, y / l, L]); } else { if (a) O.push([...P[i], a[0], a[1], L]); if (b) O.push([...P[i], b[0], b[1], L, 1]); } }
  return O; }   // 6 つ目＝1 なら、前の点とはつながない
export class Kata {
  constructor() { this.p = []; this.n = []; this.u = []; this.m = []; this.c = []; this.i = []; this.M = new T.Matrix4(); this.k = 0; this.r = 0; this.ao = 1; this.iro = [1, 1, 1]; }
  zai(k, r = ran(), iro = [1, 1, 1], ao = 1) { this.k = k; this.r = r; this.iro = iro; this.ao = ao; return this; }
  oku(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { this.M.makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z); return this; }
  ten(p, n, u, v, ao = 1) { const q = V3(...p).applyMatrix4(this.M), w = V3(...n).transformDirection(this.M); this.p.push(q.x, q.y, q.z); this.n.push(w.x, w.y, w.z); this.u.push(u, v); this.m.push(this.k, this.r, this.ao * ao); this.c.push(...this.iro); return this.p.length / 3 - 1; }
  tri(a, b, c) { const P = i => V3(this.p[i * 3], this.p[i * 3 + 1], this.p[i * 3 + 2]), N = i => V3(this.n[i * 3], this.n[i * 3 + 1], this.n[i * 3 + 2]), A = P(a), g = P(b).sub(A).cross(P(c).sub(A)); if (g.lengthSq() < 1e-14) return; g.dot(N(a).add(N(b)).add(N(c))) < 0 ? this.i.push(a, c, b) : this.i.push(a, b, c); }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  // 角を落とした箱（向きを角でなめらかにつなぐ）。木目は長いほうへ
  hako(w, h, d, b = .004, ao = 1) { const H = [w / 2, h / 2, d / 2], g = w >= h && w >= d ? 0 : h >= d ? 1 : 2, I = {}, K = (a, s) => a + '|' + s.join();
    for (let a = 0; a < 3; a++) for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const s = [x, y, z], c = s.map((q, i) => q * (i === a ? H[i] : H[i] - b)), n = [0, 0, 0]; n[a] = s[a]; const f = g === a ? (a + 1) % 3 : g, o = 3 - a - f; I[K(a, s)] = this.ten(c, n, c[f], c[o] + a * .37, ao); }
    for (let a = 0; a < 3; a++) { const e = (a + 1) % 3, f = (a + 2) % 3; for (const s of [-1, 1]) { const q = (i, j) => { const v = [0, 0, 0]; v[a] = s; v[e] = i; v[f] = j; return I[K(a, v)]; }; this.quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1));
      for (const t of [-1, 1]) { const c = z => { const v = [0, 0, 0]; v[a] = s; v[e] = t; v[f] = z; return v; }; this.quad(I[K(a, c(-1))], I[K(a, c(1))], I[K(e, c(1))], I[K(e, c(-1))]); } } }
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) this.tri(I[K(0, [x, y, z])], I[K(1, [x, y, z])], I[K(2, [x, y, z])]); return this; }
  // 二点のあいだの角材（はじめと終わりの太さ）
  sao(a, b, w0, d0, w1 = w0, d1 = d0, bv = .004) { const A = V3(...a), B = V3(...b), y = B.clone().sub(A), L = y.length(); y.normalize(); const z = V3(0, 0, 1).addScaledVector(y, -y.z).normalize(), x = y.clone().cross(z), M = this.M.clone(), k0 = this.p.length / 3; this.M = M.clone().multiply(new T.Matrix4().makeBasis(x, y, z).setPosition(A.clone().add(B).multiplyScalar(.5)));
    if (w0 === w1 && d0 === d1) this.hako(w0, L, d0, bv); else { const q = new Kata(); q.zai(this.k, this.r, this.iro, this.ao).hako(1, L, 1, 0); for (let i = 0; i < q.p.length / 3; i++) { const t = q.p[i * 3 + 1] / L + .5, w = w0 + (w1 - w0) * t, d = d0 + (d1 - d0) * t; this.ten([q.p[i * 3] * w, q.p[i * 3 + 1], q.p[i * 3 + 2] * d], [q.n[i * 3], q.n[i * 3 + 1], q.n[i * 3 + 2]], q.u[i * 2] , q.u[i * 2 + 1] * .06); } for (let i = 0; i < q.i.length; i += 3) this.tri(k0 + q.i[i], k0 + q.i[i + 1], k0 + q.i[i + 2]); } this.M = M; return this; }
  // 額：断面 P（a＝絵の縁から外へ、b＝奥から手前へ）を四方に回し、角を留めでつなぐ
  waku(w, h, P, sm = 42, aoF = null) { const Q = nameraka(P, sm); for (let e = 0; e < 4; e++) { const t = [[1, 0], [0, 1], [-1, 0], [0, -1]][e], o = [t[1], -t[0]], ha = e % 2 ? h / 2 : w / 2, hb = e % 2 ? w / 2 : h / 2; let pr = null; const r0 = this.r; this.r = (r0 + e * .29) % 1;
      for (const [a, b, na, nb, L, cut] of Q) { const c = s => [o[0] * (hb + a) + t[0] * s * (ha + a), o[1] * (hb + a) + t[1] * s * (ha + a), b], n = [o[0] * na, o[1] * na, nb], q = aoF ? aoF(a, b) : 1, i = this.ten(c(-1), n, -ha - a, L, q), j = this.ten(c(1), n, ha + a, L, q); if (pr && !cut) this.quad(pr[0], pr[1], j, i); pr = [i, j]; } this.r = r0; } return this; }
  // ろくろ（r, y）
  rokuro(P, seg = 32, sm = 42, a0 = -PI, a1 = PI) { const Q = nameraka(P, sm); let pr = null; const C = max(1, Math.round(max(...Q.map(q => q[0])) * (a1 - a0) * .62)) / .62 / (a1 - a0);   // 模様：立った面はぐるりと巻き（一周でつながる長さに）、平らな面は上から見たまま
    const retu = ([r, y, nr, ny, L], taira) => { const row = []; for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * i / seg, x = r * sin(a), z = r * cos(a); row.push(taira ? this.ten([x, y, z], [nr * sin(a) + 1e-9, ny, nr * cos(a)], x, z) : this.ten([x, y, z], [nr * sin(a) + 1e-9, ny, nr * cos(a)], a * C, L)); } return row; };
    for (const q of Q) { if (pr && !q[5]) { const t = abs(pr[3] + q[3]) > 1.4, p = retu(pr, t), o = retu(q, t); for (let i = 0; i < seg; i++) this.quad(p[i], p[i + 1], o[i + 1], o[i]); } pr = q; } return this; }
  // 丸い棒
  kuda(pts, r, seg = 8) { const P = pts.map(p => V3(...p)); let pr = null, L = 0; P.forEach((p, i) => { const t = (P[i + 1] || p).clone().sub(P[i - 1] || p).normalize(), x = (abs(t.y) > .9 ? V3(1, 0, 0) : V3(0, 1, 0)).cross(t).normalize(), y = t.clone().cross(x), row = [], rr = Array.isArray(r) ? r[i] : r; if (i) L += p.distanceTo(P[i - 1]); for (let k = 0; k <= seg; k++) { const a = k / seg * 2 * PI, n = x.clone().multiplyScalar(cos(a)).addScaledVector(y, sin(a)); row.push(this.ten(p.clone().addScaledVector(n, rr).toArray(), n.toArray(), L, a * rr)); } if (pr) for (let k = 0; k < seg; k++) this.quad(pr[k], pr[k + 1], row[k + 1], row[k]); pr = row; }); return this; }
  men(w, h, nx = 1, ny = 1) { const id = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) id.push(this.ten([(i / nx - .5) * w, (j / ny - .5) * h, 0], [0, 0, 1], (i / nx - .5) * w, (j / ny - .5) * h)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; this.quad(id[a], id[a + 1], id[a + nx + 2], id[a + nx + 1]); } return this; }
  geo() { const g = new T.BufferGeometry(), n = this.p.length / 3; g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(this.n.map(x => Math.round(x * 127))), 3, true)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('mz', new T.Float32BufferAttribute(this.m, 3)); g.setAttribute('iro', new T.BufferAttribute(new Uint8Array(this.c.map(x => max(0, min(255, Math.round(x * 255))))), 3, true)); g.setIndex(n > 65535 ? new T.Uint32BufferAttribute(this.i, 1) : new T.Uint16BufferAttribute(this.i, 1)); return g; }
}

// ---- 置きものの材（一つの計算で、木・金箔・真鍮・青銅・石・紙を描く）
const VSM = `
attribute vec3 mz, iro; uniform vec3 uShm[9]; uniform vec2 uMu;
varying vec3 vW, vN, vS, vC; varying vec2 vU; varying float vAo; flat varying vec2 vM;
vec3 naka(vec3 d) { return vec3(d.x * uMu.x + d.z * uMu.y, d.y, -d.x * uMu.y + d.z * uMu.x); }
void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vU = uv; vM = mz.xy; vAo = mz.z; vC = iro; vec3 n = naka(vN);
  vS = max(uShm[0] + uShm[1] * n.y + uShm[2] * n.z + uShm[3] * n.x + uShm[4] * n.x * n.y + uShm[5] * n.y * n.z + uShm[6] * (3. * n.z * n.z - 1.) + uShm[7] * n.x * n.z + uShm[8] * (n.x * n.x - n.y * n.y), 0.);
  gl_Position = projectionMatrix * viewMatrix * w; }`;
const FSM = `
uniform sampler2D tKi, tDai; uniform vec2 uMu; uniform vec3 uGm[4], uKm;
varying vec3 vW, vN, vS, vC; varying vec2 vU; varying float vAo; flat varying vec2 vM;
${KYOTU}${UTURI}${KIN}
vec3 naka(vec3 d) { return vec3(d.x * uMu.x + d.z * uMu.y, d.y, -d.x * uMu.y + d.z * uMu.x); }
vec3 utu(vec3 n, vec3 v, float ro) { vec3 r = reflect(-v, n), c, tn = vec3(1.); if (uHiro > .5) c = kabeE(vW, r); else if (uHiro < -.5) { vec3 p = naka(vW); p.z += ${R.toFixed(1)}; r = naka(r); vec3 k = vec3(r.x > 0. ? 3.76 : -3.76, r.y > 0. ? 6.1 : 0., r.z > 0. ? .1 : -14.4), t3 = (k - p) / (abs(r) + 1e-4) * sign(r); c = normalize(p + r * max(min(t3.x, min(t3.y, t3.z)), 0.) - vec3(.9, 1.6, -6.6)); } else { vec3 p = naka(vW); p.z += ${R.toFixed(1)}; r = naka(r); vec2 k = vec2(r.x > 0. ? ${HALF.toFixed(1)} : -${HALF.toFixed(1)}, r.y > 0. ? 6.1 : 0.), t2 = (k - p.xy) / (abs(r.xy) + 1e-4) * sign(r.xy); vec3 h = p + r * min(max(min(t2.x, t2.y), 0.), 24.); float z = -h.z - ${FOY.toFixed(1)}; z = (fract(z / ${BAY.toFixed(1)}) - .5) * ${BAY.toFixed(1)}; c = normalize(vec3(h.x, h.y - 1.6, -z)); tn = mix(vec3(1.), uKm / .32, smoothstep(1., 1.2, h.y) * smoothstep(6.1, 5.9, h.y) * step(t2.x, t2.y)); }
  return miru(c, dan(ro), uGm[0], uGm[1], uGm[2], uGm[3]) * tn; }
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), c, E = vS; float k = vM.x, r = vM.y, ro = .4, f0 = .045, me = 0., mu = mura(vU * 3.1 + r * 17.); if (dot(n, v) < 0.) n = -n;
  if (uHiro > .5) E += (teri(vW, n) + uSc * hizasi(vW) * max(dot(n, uSd), 0.));
  if (k < .5) { float g = texture2D(tKi, vU * vec2(.625, .9615) + vec2(r * 13.7, r * 5.1)).r, f = smoothstep(.02, .98, g); c = mix(vec3(.092, .048, .026), vec3(.212, .120, .066), f) * mix(.84, 1.12, mu); ro = mix(.26, .42, mu); }
  else if (k < 1.5) { float w = mura(vU * vec2(9., 34.) + r * 9.), q = smoothstep(.56, .86, w); c = mix(vec3(.93, .66, .29), vec3(.50, .24, .10), q * .55) * mix(.90, 1.05, mu); ro = mix(.24, .46, w); me = 1. - .35 * q; }
  else if (k < 2.5) { c = kinIro(8., mu); ro = mix(.17, .38, mu); me = 1.; }
  else if (k < 3.5) { float q = smoothstep(.30, .85, mura(vU * 9. + r * 5.)), w = vn(vU * 210.); c = mix(vec3(.47, .285, .145), vec3(.34, .215, .115), q) * (.94 + .1 * w); ro = mix(.27, .40, q) + .05 * w; me = .95; }
  else if (k < 5.5) { vec3 q = texture2D(tDai, vU * .62 + vec2(r * 7.3, r * 3.1)).rgb; bool b = k < 4.5; c = mix(b ? vec3(.012, .013, .014) : vec3(.52, .45, .35), b ? vec3(.034, .035, .035) : vec3(.70, .64, .53), smoothstep(.2, .8, q.r)); c = mix(c, b ? vec3(.40, .34, .24) : vec3(.27, .21, .14), q.g * .7) * (.92 + .16 * q.b); ro = b ? .13 : .26; }
  else if (k < 6.5) { c = vec3(.74, .68, .56) * (.95 + .08 * mu); ro = .8; }
  else if (k < 7.5) { dasu(vec3(1., .80, .54) * 7. * vC, 1.); return; }
  else if (k < 8.5) { c = vec3(.10, .035, .022) * (.8 + .5 * vn(vU * 90.)); ro = .95; }
  else if (k < 9.5) { c = vec3(.86); ro = .16; f0 = .05; }
  else { vec3 q = texture2D(tDai, vU * .9 + r).rgb; c = vec3(.50, .42, .31) * (.84 + .3 * q.r) * mix(.9, 1.06, mu); ro = .7; }
  c *= vC; E *= vAo; float a = pow(1. - clamp(dot(v, n), 0., 1.), 5.); vec3 q = utu(n, v, kasu(n, ro)) * mix(1., vAo, .7), d = c * E;
  vec3 o = mix(d + q * mix(f0, 1., a * (1. - ro * .7)) * smoothstep(0., .3, dot(E, vec3(.7))), mix(c, vec3(1.), a * .8) * (q + E * .30), me); dasu(o, 1.); }`;
// 絵：図版の色をそのまま出す（光の計算も、写真の調子づけも通さない）。床に映るときだけ、明るさに直す
const FSK = `uniform sampler2D map; uniform float uTM; varying vec2 vUv; void main() { vec3 c = texture2D(map, vUv).rgb; gl_FragColor = vec4(uTM > .5 ? c : pow(c, vec3(2.2)) * 1.5, 1.); }`;
const VSK = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
// 窓の外：ガラスごしの、ピントの外れた景色（空は写真のように少し白く飛ぶ）
// 窓の月：見かけの半径 0.26 度（実寸）。uTu＝月の向きと、太陽からの離れ（＋＝満ちてゆく、−＝欠けてゆく、0＝出さない、6 より大＝月食）。月の海は、月面の経緯度の位置に
const TUKI = `uniform vec4 uTu;
float umi(vec2 q, float x, float y, float r) { return smoothstep(r * 1.3, r * .5, length(q - vec2(x, y)) + (vn(q * 9. + 3.) - .5) * .10); }
vec3 tuki(vec3 d, float ks, vec3 c) { vec3 M = uTu.xyz, r = normalize(cross(M, vec3(0., 1., 0.))), w = cross(r, M); float mae = step(.9, dot(d, M)); vec2 q = vec2(dot(d, r), dot(d, w)) / .00454; float l = length(q), aa = max(fwidth(l), .03) * .8 + ks * .45, ep = uTu.w, ge = step(6., ep), f = .5 - .5 * cos(ep);
  vec3 n = vec3(q, sqrt(max(0., 1. - l * l))), L = vec3(sin(ep) * .82, abs(sin(ep)) * (ep > -2.6 && ep < -1.2 ? .42 : -.57), -cos(ep)); float m = mae * (1. - smoothstep(1. - aa, 1. + aa, l)), li = smoothstep(-.01, .22, dot(n, L)),
    u = max(max(max(umi(q, -.23, .52, .29), umi(q, .27, .46, .19)), max(umi(q, .50, .14, .23), umi(q, .80, .28, .10))), max(max(umi(q, .75, -.13, .15), umi(q, -.70, .20, .30)), max(max(umi(q, -.27, -.36, .18), umi(q, -.57, -.41, .10)), max(umi(q, .55, -.26, .09), umi(q, -.40, -.12, .13)))));
  vec3 k = mix(vec3(1.6, 1.53, 1.36), vec3(.62, .21, .09) * (1. + .5 * q.y), ge); c = mix(c, c + k * (1. - .42 * u * (1. - ks)), m * li) + k * .012 * m * (1. - f) * (1. - f); return c + mae * mix(vec3(.60, .57, .50), vec3(.16, .06, .03), ge) * f * (exp(-l * .42) * .30 + ks * exp(-l * .11) * .55); }`;
export const FSW = `uniform int uM; uniform vec2 uMu; uniform sampler2D tSo, tKo; uniform float uSo, uRo, uSk; uniform vec4 uMd; uniform vec3 uMc; ${KES} varying vec3 vW; varying vec2 vUv; ${KYOTU}
${TUKI}
// 日の部屋：写真の空のどこを見るか（横・縦のずらし、段＝1 上／−1 下／2 森の写真／3 オーロラ、w＝裏返し）。日の出・夕日・白夜などで、窓に来る空を選ぶ
vec4 md = vec4(0.);
// 窓の向こうの景色（CC0 の全天の写真）を、目から窓ごしに見た向きで引く。上の段＝右の窓、下の段＝左の窓。古いガラスのわずかなゆがみ・雨だれ・風のゆれを、向きのずれで足す
vec3 soto(vec3 d, vec2 z, float ko) { d = normalize(vec3(d.x * uMu.x + d.z * uMu.y, d.y, -d.x * uMu.y + d.z * uMu.x)); float s = d.x < 0. ? -1. : 1.; vec2 q = vec2(.5 + atan(d.z * s, abs(d.x)) * .31831, clamp((asin(clamp(d.y, -1., 1.)) - .03) * .8426, .004, .994));
  if (abs(md.z) > .5) { q = vec2(.5 + (q.x - .5) * (1. - 2. * md.w) + md.x, q.y + md.y); if (md.z < 1.5) s = md.z; } vec2 q0 = q * vec2(1., .5), gx = dFdx(q0) * ko, gy = dFdy(q0) * ko; q += z; q.y = clamp(q.y, .004, .994); q = vec2(clamp(q.x, .002, .998), (s > 0. ? .5 : 0.) + q.y * .5);
  vec3 c = md.z > 1.5 ? textureGrad(tKo, q, gx, gy).rgb : textureGrad(tSo, q, gx, gy).rgb; c = pow(c, vec3(2.2)); float l = dot(c, vec3(.2126, .7152, .0722)); return c * (1. + 1.6 * l * l); }
// 落ちる雨粒の筋：目には短い縦の筋に見える（秒速 6 m ほど）。遠い層ほど細かく多い。p＝（方位, 高さ）
float ame(vec2 p, vec4 A, float T) { float s = 0., o = min(.10 + .27 * A.x, .70) * smoothstep(.10, .40, A.x);
  for (int n = 0; n < 3; n++) { float N = float(n), gx = 135. - 38. * N, gy = 10. - 2.4 * N; vec2 a = vec2((p.x + p.y * .03 * A.x) * gx, p.y * gy); float c = floor(a.x), r = h1(c + N * 57.); a.y += r * 13. + T * gy * (.75 + .4 * N) * (.85 + .3 * r); vec2 e = vec2(c, floor(a.y)); float y = fract(a.y), w0 = (.0009 + .0005 * N) * (.6 + .5 * A.y) * gx, w = max(w0, fwidth(a.x) * .8);
    s += step(1. - o, h2(e + N * 31.)) * smoothstep(w, w * .15, abs(fract(a.x) - .5 - (h2(e + 5.) - .5) * .5)) * min(w0 / w * 1.5, 1.) * smoothstep(0., .3, y) * smoothstep(1., .5, y) * (.45 + .55 * h2(e + 9.)) * (.6 + .25 * N); } return min(s, 1.); }
// オーロラ：下の縁が明るい、緑のうすい幕（酸素の緑 557.7 nm。高い所は赤むらさき）。幕の筋は磁力線にそって立つ
vec3 kyokko(float az, float el, float T) { vec3 c = vec3(.012, .020, .042) + vec3(.02, .03, .05) * exp(-el * 3.); float st = h2(floor(vec2(az, el) * 240.)); vec2 sf = fract(vec2(az, el) * 240.) - .5; c += vec3(.8, .85, 1.) * step(.992, st) * smoothstep(.35, .05, length(sf)) * (.3 + .7 * h1(st * 91.));
  for (int n = 0; n < 2; n++) { float N = float(n), e0 = .36 + .13 * N + .055 * sin(az * (5. + 2. * N) + T * .07 + N * 2.) + .05 * vn(vec2(az * 9. + N * 7., T * .09)), t = (el - e0) / (.16 + .10 * vn(vec2(az * 6., T * .11 + N * 5.))); float r = vn(vec2(az * 85. + sin(T * .13 + N) * 3., T * .32 + N * 9.)) * .6 + vn(vec2(az * 23., T * .2 + N * 3.)) * .7, k = smoothstep(-.10, .06, t) * exp(-max(t, 0.) * 2.7) * (.10 + .75 * r * r * r); c += mix(vec3(.16, .95, .40), vec3(.55, .18, .50), smoothstep(.45, 1.5, t)) * k * (.85 - .35 * N); } return c; }
void main() { bool ke = abs(uRo - uKr.x) < .5; vec4 A = ke ? uKa : vec4(1., 1., 0., 0.); vec3 C = ke ? uKb : vec3(1.); float T = ke ? uKr.y : uT, X = ke ? uKr.z : 0.; if (ke && uM == 7) md = uMd;   // 景の空
  vec3 d = normalize(vW - cameraPosition), c; float y = vUv.y, az = atan(d.z, d.x); vec2 u = vec2(dot(vW.xz, vec2(-uMu.y, uMu.x)) + (dot(vW.xz, uMu) > 0. ? 41. : 0.), y * 1.66), z = (vec2(vn(u * vec2(3.1, 1.7)), vn(u * vec2(2.3, 2.9) + 7.)) - .5) * .006;
  vec3 k0 = uM == 1 ? vec3(.55, .60, .64) : uM == 3 ? vec3(.62, .74, .92) : uM == 6 ? vec3(.035, .05, .11) : uM == 7 ? vec3(.95, .74, .60) : uM == 8 ? vec3(.62, .52, .30) : vec3(.55, .66, .42); float t = 0.;
  if (uM == 1) {   // 雨：ガラスを伝うしずく。しずくの中は、景色がさかさに縮んで映る
    for (int n = 0; n < 2; n++) { float g = n == 0 ? 9. : 17.; vec2 k = u * vec2(g, g * .42); float cl = floor(k.x), r = h2(vec2(cl, 3. + float(n))); k.y += T * (.05 + .22 * r * r) + r * 9.; vec2 e = floor(k), f = fract(k) - .5; float a = h2(e + 11.), b = step(1. - .48 * A.x, a) * min((.10 + .16 * h2(e + 5.)) * mix(.55, 1., min(A.y, 1.4)), .25); f.x += (h2(e) - .5) * .5; f.y = f.y * 2.38 * .42 * 2.4 + (a - .5) * .5; float m = length(f); if (m < b) { z += -f * .55; t = max(t, smoothstep(b, b * .5, m)); } }
    z.x += (vn(vec2(u.x * 21., u.y * 1.3 + T * .25)) - .5) * .0045 * min(A.x, 2.); }
  if (uM == 2 || uM == 5) z += (vec2(vn(vec2(az * 1.4, d.y) * 9. + T * .23), vn(vec2(az * 1.4, d.y) * 11. - T * .19)) - .5) * vec2(.010, .004) * (uM == 2 ? A.x : .4);
  c = mix(k0, soto(d, z, 1. + 26. * step(.001, t)), uSo * (ke ? uSk : 1.)) * (uM == 6 ? .55 : uM == 1 ? 1.05 : 1.7) * (1. + .25 * t);
  if (md.z > 2.5) c = mix(k0 * .1, kyokko(az, asin(d.y), T), uSk);
  if (uM == 1) { float l = dot(c, vec3(.30, .59, .11)); c = mix(c, mix(vec3(.98, 1.02, 1.06), vec3(.50, .54, .58), smoothstep(.55, .85, l)), (.42 + .16 * min(A.x, 2.)) * ame(vec2(az, asin(d.y)), A, T) * (1. - .7 * t));   // 雨粒は空を映すので、木の前では明るく、空の前では暗く見える
     c += vec3(.75, .60, .38) * A.w * (.30 + 1.3 * t); }
  if (uM == 2 && ke && uKr.w > 0.) { float l = dot(c, vec3(.30, .59, .11)), g = clamp((c.g - max(c.r, c.b) * .80) / (c.g + .02) * 4., 0., 1.); c = mix(c, l * mix(vec3(1.42, .90, .46), vec3(1.12, .98, .82), vn(d.xy * 7. + d.z * 5.)), uKr.w * g); }   // 晩秋から早春の風：緑の葉を枯れ色に
  if (uM == 2 && A.x > 1.02) for (int n = 0; n < 2; n++) {   // 強い風：飛んでいく木の葉（長さ 8 cm ほど）
    float N = float(n), g = 21. + 13. * N; vec2 a = vec2(az, d.y) * g; a.x += X * (6.5 + 1.5 * N); a.y += sin(X * .8 + N * 2.) * .5 + X * .7; vec2 e = floor(a), f = fract(a) - .5; float r = h2(e + N * 17.); f += (vec2(h2(e + 3.), h2(e + 8.)) - .5) * .6; float q = r * 40. + X * (2. + 3. * r); f = vec2(f.x * cos(q) + f.y * sin(q), f.y * cos(q) - f.x * sin(q)); c = mix(c, mix(vec3(.26, .15, .05), vec3(.20, .22, .07), h2(e + 6.) * (1. - uKr.w)), .88 * step(1. - .20 * (A.x - .85), r) * smoothstep(.15, .10, length(f * vec2(1., 1.7 + 1.6 * h2(e + 12.))))); }
  if (uM == 3) { vec2 p = vec2(az, asin(d.y)); for (int n = 0; n < 4; n++) {   // 雪：窓のすぐ外から奥まで。大きさも速さ（秒速 1 m ほど）も、遠いほど小さく見える
    float N = float(n), k = 1. / (1. + .55 * N), g = 40. / k; vec2 a = p * g; a.y += T * .135 * k * g; a.x += X * .10 * k * g + sin(T * (.5 + .1 * N) + a.y * .35 + N * 2.) * .5; vec2 e = floor(a), f = fract(a) - .5; float r = h2(e + N * 17.), b = .0017 * A.y * k * g * (.65 + .75 * h2(e + 21.)), w = max(b, fwidth(p.y) * g * .8); f += (vec2(h2(e + 3.), h2(e + 8.)) - .5) * (1. - 2. * min(w, .3)); f *= vec2(1., .86) + (vec2(h2(e + 13.), h2(e + 18.)) - .5) * .4;
    c = mix(c, vec3(1.5, 1.56, 1.65), min(b * b / (w * w) * 1.4, 1.) * (.92 - .12 * N) * step(1. - .42 * A.x, r) * smoothstep(w, w * .35, length(f))); } }
  if (ke) { float jk = uM == 7 && md.z > 2.5 ? uSk : 0.; c = mix(c, vec3(.92, .95, .98) * (uM == 6 ? .16 : 1.), A.z * .8 * (1. - jk)); if (uM == 3) c += vec3(.55, .46, .32) * A.w; c *= abs(md.z) > .5 ? mix(C, uMc, uSk) : uM == 6 ? uMc : C; if (uM == 6 && uTu.w != 0.) c = tuki(d, A.z, c);
    if (uM == 7 && uTu.w != 0.) { float l = acos(min(dot(d, uTu.xyz), 1.)) / .00465, aa = max(fwidth(l), .06); c += uSk * (vec3(1.9, 1.75, 1.45) * (1. - smoothstep(1. - aa, 1. + aa, l)) + vec3(.62, .54, .40) * (exp(-l * .22) + .55 * exp(-l * .055))); } }   // うす雲ごしの日（白い円に見える。見かけの半径 0.27 度）
  dasu(c * 1.25, 1.); }`;
// 壁に掛けた額の影：上の灯りから、下へ長く、下ほどやわらかい四角の影
const FSB = `varying vec2 vUv; uniform vec4 uB; void main() { vec2 p = (vUv - .5) * uB.xy + vec2(0., .035), h = uB.zw * .5; float k = clamp(.5 - p.y / (h.y * 2.), 0., 1.), b = mix(.035, .11, k); vec2 d = abs(p) - h, q = 1. - smoothstep(vec2(-b), vec2(b), d); gl_FragColor = vec4(.035, .022, .012, .62 * q.x * q.y); }`;
export const VSW = `varying vec3 vW; varying vec2 vUv; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

export function createHall({ renderer, scene, camera, rooms, sp, v = '', acc = [], syo = null }) {
  const B = building({ renderer, sp, rooms, v, syo }), root = new T.Group(); root.name = '写実の館'; root.add(B.group); scene.add(root);
  const px = (r, g, b) => { const t = new T.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; }, hai = px(110, 110, 110);
  const SH0 = [.62, .16, .05, 0, 0, 0, 0, 0, 0], mats = new Map(), tKi = { value: hai }, tDai = { value: hai }, tH = { value: hai }, tR = { value: hai }, tS = { value: hai };
  // 置く所ごとの材（−2＝書架の間、−1＝広間、0〜7＝部屋）
  function mono(i = -1) { if (mats.has(i)) return mats.get(i); const S = i === -2, th = S ? syo : i < 0 ? 0 : rooms[i].th, h = S ? B.NS : i < 0 ? rooms.length : i, G = B.uG.slice(h * 4, h * 4 + 4);
    const m = new T.ShaderMaterial({ name: '置きもの' + i, vertexShader: VSM, fragmentShader: FSM, toneMapped: false, uniforms: { ...B.com, tE: S ? tS : i < 0 ? tH : tR, uNe: S ? B.Ne.syoka : i < 0 ? B.Ne.hiro : B.Ne.heya, tKi, tDai, uHiro: { value: S ? -1 : i < 0 ? 1 : 0 }, uMu: { value: new T.Vector2(cos(th), sin(th)) }, uGm: { value: G }, uKm: { value: B.uK[h * 4] }, uShm: { value: Array.from({ length: 9 }, (_, k) => V3(SH0[k], SH0[k], SH0[k] * .92)) } } }); mats.set(i, m); terasi(i, m); return m; }
  function terasi(i, m) { const S = B.st.sh?.[i === -2 ? 'syoka' : i < 0 ? 'hiro' : 'heya']; if (!S) return; const G = m.uniforms.uGm.value; for (let k = 0; k < 9; k++) { const o = m.uniforms.uShm.value[k].set(0, 0, 0); for (let g = 0; g < 4; g++) o.add(V3(...S[g][k]).multiply(G[g])); } }
  // その向きの面が受ける光（碧の明るさに使う）。i＝部屋の番号（−1＝広間）、n＝館の座標での向き、露出まで掛けた値
  function akari(i, n) { const u = mono(i).uniforms, a = u.uMu.value, x = n.x * a.x + n.z * a.y, y = n.y, z = -n.x * a.y + n.z * a.x, w = [1, y, z, x, x * y, y * z, 3 * z * z - 1, x * z, x * x - y * y], o = [0, 0, 0]; u.uShm.value.forEach((c, k) => { o[0] += c.x * w[k]; o[1] += c.y * w[k]; o[2] += c.z * w[k]; }); return o.map(v => max(v, 0) * B.com.uAka.value); }
  const kaiga = map => new T.ShaderMaterial({ vertexShader: VSK, fragmentShader: FSK, toneMapped: false, uniforms: { map: { value: map }, uTM: B.com.uTM } });
  const UTSU = 1;   // 床に映る物の層
  const eba = o => { o.traverse(x => { if (x.isMesh || x.isLight) x.layers.enable(UTSU); }); return o; };
  const mesh = (K, i = -1) => { const m = new T.Mesh(K.geo(), mono(i)); m.raycast = () => {}; return m; };
  const TL = new T.TextureLoader();
  // 図版（色の変換を通さず、もとの値のまま）
  const zuhan = (u, on) => { const t = TL.load(u, on); t.colorSpace = T.NoColorSpace; t.anisotropy = min(8, renderer.capabilities.getMaxAnisotropy()); return t; };

  // ---- 額：外から、くぼみ・玉縁・内の細い金
  const WAKU = [[.094, 0], [.094, .026], [.090, .034], [.083, .036], [.076, .031], [.066, .030], [.055, .037], [.044, .050], [.036, .056], [.028, .056], [.021, .050], [.017, .040], [.013, .036], [.006, .034], [.001, .028], [.001, .010]];
  const HOSO = [[.034, 0], [.034, .024], [.031, .029], [.012, .030], [.004, .027], [.001, .021], [.001, .008]];
  function gaku(K, w, h, art = true) { K.zai(art ? Z.haku : Z.ki).waku(w, h, art ? WAKU : HOSO); return K; }
  // ---- 絵の上の灯り：真鍮の腕と筒、下向きの細い光
  function tomosi(K, w, y, M0) { const L = min(.78, max(.34, w * .46)); K.zai(Z.sin); for (const s of w > 1.1 ? [-1, 1] : [0]) K.kuda([[s * L * .32, y - .02, .012], [s * L * .32, y + .05, .03], [s * L * .32, y + .105, .085], [s * L * .32, y + .118, .15], [s * L * .32, y + .108, .19]], .0065, 7); const M = K.M.clone(); K.M = M.clone().multiply(new T.Matrix4().makeRotationZ(PI / 2).setPosition(0, y + .095, .20)); K.rokuro([[0, -L / 2 - .006], [.019, -L / 2 - .006], [.023, -L / 2], [.023, L / 2], [.019, L / 2 + .006], [0, L / 2 + .006]], 14); K.M = M; K.zai(Z.hi); const N = K.M.clone(); K.M = N.clone().multiply(new T.Matrix4().makeRotationX(PI / 2 + .25).setPosition(0, y + .0725, .196)); K.men(L * .94, .018); K.M = N; return K; }
  // ---- 画架：くるみの脚 2 本と後ろの支え、まん中の柱、受け皿、真鍮の金具
  function gaka(K, w, h) { const f = -2.02, yb = -h / 2 - .094, yt = h / 2 + .094, top = min(yt + .34, 1.62), bx = w * .34 + .22, tx = .17, zf = .06, zt = -.27, X = y => bx + (tx - bx) * (y - f) / (top - f), Zy = y => zf + (zt - zf) * (y - f) / (top - f); K.zai(Z.ki);
    for (const s of [-1, 1]) { K.r = ran(); K.sao([s * bx, f + .012, zf], [s * tx, top, zt], .062, .044, .046, .034); K.zai(Z.sin); K.sao([s * bx, f, zf], [s * (bx - .0045), f + .05, zf - .004], .068, .050); K.zai(Z.ki); }
    K.r = ran(); K.sao([0, f + .42, Zy(f + .42) - .012], [0, top + .06, zt - .012], .058, .030); K.r = ran(); K.sao([0, top - .12, zt - .05], [0, f + .012, -1.02], .050, .036); K.zai(Z.sin).sao([0, f, -1.024], [0, f + .05, -1.008], .056, .042); K.kuda([[0, f + .62, Zy(f + .62) - .03], [0, f + .60, -.44], [0, f + .62, -.80]], .0045, 6);
    for (const [y, t] of [[f + .44, .062], [top - .07, .05]]) { K.zai(Z.ki); K.sao([-X(y) - .012, y, Zy(y) - .004], [X(y) + .012, y, Zy(y) - .004], t, .024); for (const s of [-1, 1]) { K.zai(Z.sin); const M = K.M.clone(); K.M = M.clone().multiply(new T.Matrix4().makeRotationX(PI / 2).setPosition(s * X(y), y, Zy(y) + .026)); K.rokuro([[0, .012], [.012, .010], [.017, .004], [.018, 0]], 12); K.M = M; } }
    const zb = Zy(yb - .02); K.zai(Z.ki); K.oku2(0, yb - .026, .024).hako(w * .92 + .16, .044, .15, .008); K.modoru(); K.r = ran(); K.oku2(0, yb + .004, .094).hako(w * .92 + .16, .040, .014, .005); K.modoru(); K.zai(Z.sin); for (const s of [-1, 1]) { K.oku2(s * X(yb), yb - .05, zb + .034).hako(.034, .10, .016, .004); K.modoru(); }
    K.zai(Z.sin); K.oku2(0, yt + .035, -.03).hako(.066, .10, .026, .006); K.modoru(); K.oku2(0, yt + .010, .022).hako(.066, .020, .085, .005); K.modoru(); return K; }
  Kata.prototype.oku2 = function (x, y, z, ry = 0, rx = 0) { this._M = this.M.clone(); this.M = this._M.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z)); return this; }; Kata.prototype.modoru = function () { this.M = this._M; return this; };

  function kagebox(w, h) { const W = w + .5, H = h + .5, m = new T.Mesh(new T.PlaneGeometry(W, H), new T.ShaderMaterial({ vertexShader: VSK, fragmentShader: FSB, transparent: true, depthWrite: false, toneMapped: false, uniforms: { uB: { value: new T.Vector4(W, H, w, h) } } })); m.raycast = () => {}; m.renderOrder = 1; return m; }
  // 展示の一点（g＝絵のまん中の組。絵の面は z＝.014）
  function tenji(g, w, h, map, { easel = false, i = -1, art = true, akari = true, fuda = 0 } = {}) { const K = new Kata(), at = V3(0, -h / 2 - (art ? .094 : .034) - (easel ? .172 : .150), easel ? .084 : .010); gaku(K, w, h, art); if (akari) tomosi(K, w, h / 2 + (art ? .094 : .034)); if (easel) { gaka(K, w, h); K.zai(Z.kami, .5, [.62, .50, .36]); K.oku2(0, 0, .003).hako(w + .13, h + .13, .012, .003); K.modoru(); K.zai(Z.ki); for (const y of [-.28, .28]) { K.oku2(0, y * h, -.010).hako(w + .13, .052, .016, .003); K.modoru(); } } else { const k = art ? .188 : .068, o = kagebox(w + k, h + k); o.position.z = .003; g.add(o); }
    if (fuda) { K.zai(Z.sin); K.oku2(0, at.y, at.z - .0055).hako(fuda + .016, FUDA_H + .016, .009, .003); K.modoru(); if (easel) for (const q of [-1, 1]) K.kuda([[q * fuda * .36, at.y + .09, at.z - .010], [q * fuda * .36, at.y + .128, at.z - .010]], .005, 6); } const m = mesh(K, i); g.add(m); const e = new T.Mesh(new T.PlaneGeometry(w, h), kaiga(map)); e.position.z = .014; e.userData.fuda = at; g.add(e); eba(g); return { waku: m, e, fuda: at }; }

  // ---- まん中の台：石の脚、黒い石の天板、青銅の館の模型。名は、その部屋のある向きに刻む
  function dai({ names, faceTh, NF, LIB_FACE_K = 1 }) { const g = new T.Group(), K = new Kata(), s = 1 / 50;
    K.zai(Z.kuro).rokuro([[0, 0], [.52, 0], [.52, .055], [.508, .068], [.47, .070]], 48); K.zai(Z.siro).rokuro([[.47, .068], [.466, .10], [.452, .118], [.424, .128], [.400, .150], [.388, .19], [.380, .34], [.378, .52], [.386, .66], [.404, .73], [.440, .775], [.50, .800], [.58, .812], [.66, .818]], 64);
    K.zai(Z.sin).rokuro([[.60, .816], [.792, .816], [.802, .822], [.806, .832], [.806, .862], [.802, .872], [.792, .878], [.776, .880]], 72); K.zai(Z.kuro).rokuro([[.778, .8795], [.70, .8805], [0, .8805]], 72);
    const y0 = .8805, P = (th, r) => [sin(th) * r, -cos(th) * r];
    K.zai(Z.dou, .3); { const r0 = R / cos(PI / NF) * s, H = 8.6 * s, V = Array.from({ length: NF }, (_, k) => P(faceTh(k) + PI / NF, r0)); for (let k = 0; k < NF; k++) { const a = V[(k + NF - 1) % NF], b = V[k], n = P(faceTh(k), 1), L = hypot(b[0] - a[0], b[1] - a[1]), q = [[a, 0], [b, 0], [b, H], [a, H]].map(([p, y], j) => K.ten([p[0], y0 + y, p[1]], [n[0], 0, n[1]], j === 1 || j === 2 ? L : 0, y, y ? 1 : .5)); K.quad(...q); }
      K.oku2(0, y0 + H, 0).rokuro([[r0 * 1.035, -.012], [r0 * 1.035, 0], [r0 * 1.0, .006], ...Array.from({ length: 9 }, (_, j) => { const p = j / 8 * 1.38; return [r0 * .985 * cos(p), .006 + r0 * .50 * sin(p)]; })], 44, 60); K.modoru(); for (let k = 0; k < NF; k++) { const a = faceTh(k) + PI / NF, pts = []; for (let j = 0; j <= 8; j++) { const p = j / 8 * 1.36, q = P(a, r0 * .985 * cos(p)); pts.push([q[0], y0 + H + .006 + r0 * .50 * sin(p), q[1]]); } K.kuda(pts, .0035, 5); }
      K.zai(Z.sin); K.oku2(0, y0 + H + .006 + r0 * .5 * sin(1.36), 0).rokuro([[.064, -.004], [.064, .010], [.058, .014], [.054, .010]], 28); K.modoru(); K.zai(Z.shippo, .2, [.92, .90, .80]); K.oku2(0, y0 + H + r0 * .5, 0).rokuro([[.055, .002], [.03, .008], [0, .010]], 24, 60); K.modoru(); }
    const tsubasa = (th, W, H, L, col, yane = true) => { const c = P(th, R * s + L / 2 - .004), M = K.M.clone(); K.M = M.clone().multiply(new T.Matrix4().makeRotationY(-th).setPosition(c[0], y0, c[1])); K.zai(Z.dou, .3 + ran() * .2); const N = K.M.clone(); K.oku2(0, H / 2, 0).hako(W, H, L, .0025); K.modoru(); K.oku2(0, H + .002, 0).hako(W * 1.06, .006, L + .006, .0015); K.modoru();
      if (yane) { const h = .022, a = W * .30; for (const e of [-1, 1]) { const n = V3(e * h, a, 0).normalize().toArray(), i = [[e * a, H + .005, -L * .46], [e * a, H + .005, L * .46], [0, H + .005 + h, L * .46], [0, H + .005 + h, -L * .46]].map((p, j) => K.ten(p, n, p[2], j > 1 ? .04 : 0)); K.quad(...i); const o = [[-a, H + .005, e * L * .46], [a, H + .005, e * L * .46], [0, H + .005 + h, e * L * .46]].map(p => K.ten(p, [0, 0, e], p[0], p[1])); K.tri(...o); } for (let z = -L * .40; z < L * .42; z += .024) for (const e of [-1, 1]) K.kuda([[e * a, H + .0065, z], [0, H + .0065 + h, z]], .0012, 4); }
      for (let z = -L * .36; z < L * .40; z += .046) for (const e of [-1, 1]) { K.oku2(e * W / 2, H * .62, z).hako(.004, H * .34, .020, .001, .55); K.modoru(); }
      if (col) { K.zai(Z.shippo, .4, col); K.oku2(0, H * .5, -L / 2 - .001).hako(W * .62, H * .36, .004, .001); K.modoru(); } K.M = M; };
    const LMAX = max(...rooms.map(r => r.L)); for (const r of rooms) { const c = new T.Color(acc[r.i] || r.acc || '#888'); tsubasa(r.th, HALF * 2 * s, 6.2 * s, .085 + .175 * Math.sqrt(r.L / LMAX), [c.r, c.g, c.b]); }
    tsubasa(faceTh(0), .112, .118, .115, null, false); tsubasa(faceTh(LIB_FACE_K), .20, .122, .17, [.30, .13, .06], true);
    const m = mesh(K); g.add(m); eba(g);
    // 天板に刻んだ名（外から読める向き）。真ん中の図ではなく、部屋のある向きに一つずつ
    const cv = document.createElement('canvas'); cv.width = cv.height = 2048; const q = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.anisotropy = 8; tx.colorSpace = T.SRGBColorSpace; const kaku = () => { q.clearRect(0, 0, 2048, 2048); q.textAlign = 'center'; q.textBaseline = 'middle'; for (const [th, s_] of names) { q.save(); q.translate(1024, 1024); q.rotate(th); q.translate(0, -1024 * .735 / .776); q.rotate(PI); q.font = '600 66px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'; q.fillStyle = 'rgba(0,0,0,.55)'; q.fillText(s_, 2, 3); q.fillStyle = '#d9b877'; q.fillText(s_, 0, 0); q.restore(); } tx.needsUpdate = true; }; kaku();
    const nm = new T.Mesh(new T.CircleGeometry(.776, 64), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); nm.rotation.x = -PI / 2; nm.position.y = .8815; nm.raycast = () => {}; g.add(nm); return g; }

  // ---- 玄関の扉（二枚。上は半円）
  // 玄関の扉：くぼみと、弓形の奥まった所を暗く
  function tobira(w = 2.2, sp_ = 3.6) { const K = new Kata(), sm = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, top = x => sp_ + Math.sqrt(max(0, w * w - x * x)), ao = (x, y) => (.50 + .50 * sm(0, .8, w - x)) * (.62 + .38 * sm(0, .5, y)) * (.42 + .58 * sm(0, 1.3, top(x) - y)), kubomi = (a, b) => b < .014 ? .34 : b < .024 ? .72 : 1;
    for (const s of [-1, 1]) { K.zai(Z.ki); const f = (x, y) => K.ten([s * x, y, 0], [0, 0, 1], y, x, ao(x, y)), NX = 14, NY = 12; let pr = null; for (let i = 0; i <= NX; i++) { const x = i / NX * w, row = []; for (let j = 0; j <= NY; j++) row.push(f(x, top(x) * j / NY)); if (pr) for (let j = 0; j < NY; j++) K.quad(pr[j], row[j], row[j + 1], pr[j + 1]); pr = row; }
      for (const [x0, x1, y0, y1] of [[.14, 1.02, .28, 1.28], [1.16, 2.04, .28, 1.28], [.14, 1.02, 1.50, 3.30], [1.16, 2.04, 1.50, 3.30], [.14, 1.02, 3.50, 5.10], [1.16, 1.78, 3.50, 4.30]]) { const cx = s * (x0 + x1) / 2, cy = (y0 + y1) / 2, q = ao((x0 + x1) / 2, cy); K.zai(Z.ki, ran(), [1, 1, 1], q); K.oku2(cx, cy, 0).waku(x1 - x0 - .12, y1 - y0 - .12, [[.072, 0], [.070, .014], [.060, .024], [.052, .024], [.046, .034], [.030, .036], [.020, .028], [.012, .010], [0, .002]], 42, kubomi); K.modoru(); K.zai(Z.ki, ran(), [1, 1, 1], q); K.oku2(cx, cy, .006).hako(x1 - x0 - .20, y1 - y0 - .20, .044, .034); K.modoru(); }
      K.zai(Z.sin); K.oku2(s * .075, 1.35, .012).hako(.075, .52, .012, .006); K.modoru(); K.kuda([[s * .075, 1.18, .02], [s * .075, 1.18, .075], [s * .075, 1.22, .09], [s * .075, 1.50, .09], [s * .075, 1.54, .075], [s * .075, 1.54, .02]], .013, 10); K.oku2(s * 1.1, .13, .006).hako(2.0, .19, .008, .003); K.modoru(); }
    K.zai(Z.ki, ran(), [1, 1, 1], .8); K.oku2(0, (sp_ + w) / 2, .014).hako(.06, sp_ + w, .03, .008); K.modoru(); return mesh(K); }

  // ---- 部屋の区画のしるし：床に埋めた細い七宝の帯（真鍮の縁）、吊り札の枠
  // 区画の色の帯：床にはめた七宝と、細い真鍮のふち。面は平らに（ふちの丸みは遠くで光の点になる）
  function obi(i, L, col) { const c = new T.Color(col), K = new Kata(), men = (a, b) => K.quad(...[[a, -L / 2], [b, -L / 2], [b, L / 2], [a, L / 2]].map(([x, z]) => K.ten([x, .0035, z], [0, 1, 0], x, z))); K.zai(Z.sin, .5); men(-.024, -.019); men(.019, .024); K.zai(Z.shippo, .3, [c.r, c.g, c.b]); men(-.019, .019); return mesh(K, i); }
  function turi(i, w, h, up) { const K = new Kata(); K.zai(Z.kami, .55, [.92, .86, .72], .85); K.oku2(0, 0, 0).hako(w - .016, h - .016, .013, .002); K.modoru(); K.zai(Z.sin).waku(w, h, [[.022, -.016], [.022, .016], [.016, .021], [.004, .021], [0, .016], [0, -.016], [.004, -.021], [.016, -.021], [.022, -.016]]); for (const s of [-1, 1]) { K.kuda([[s * w * .42, h / 2 + .02, 0], [s * w * .42, h / 2 + up, 0]], .0055, 6); K.oku2(s * w * .42, h / 2 + .03, 0).hako(.03, .03, .03, .006); K.modoru(); } return mesh(K, i); }
  const mado = i => { const m = new T.ShaderMaterial({ name: '窓の外' + i, vertexShader: VSW, fragmentShader: FSW, toneMapped: false, uniforms: { ...B.com, uM: { value: ({ ame: 1, kaze: 2, yuki: 3, hyakkei: 4, yasai: 5, tsuki: 6, taiyo: 7, tsuchi: 8 })[rooms[i].slug] || 0 }, uMu: { value: new T.Vector2(Math.cos(rooms[i].th), Math.sin(rooms[i].th)) }, tSo: { value: hai }, uSo: { value: 0 }, uRo: { value: i } } }); MADO.set(i, m); return m; };
  // 窓の外の写真は、その部屋が見えはじめてから読む（はじめの一枚をおくらせない）。来るまでは、同じ色あいのやわらかな明るさ
  const sotoMori = () => { if (sotoMori.y) return; sotoMori.y = 1; TL.load(`bld/soto_hyakkei${sp ? '_s' : ''}.webp?v=20261225a`, t => { t.colorSpace = T.NoColorSpace; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; renderer.initTexture?.(t); B.com.tKo.value = t; }); };   // 木漏れ日の窓に使う、森の写真
  const sotoYomu = (m, i) => { if (m.userData.yobi) return; m.userData.yobi = 1; TL.load(`bld/soto_${rooms[i].slug}${sp ? '_s' : ''}.webp?v=20261225a`, t => { t.colorSpace = T.NoColorSpace; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; renderer.initTexture?.(t); m.uniforms.tSo.value = t; m.userData.kita = 1; }, undefined, () => {}); };

  // ---- 床に映る置きものと碧（PC だけ。映り込みの建物は、見回しの画から引く）
  let rt = null; const mc = new T.PerspectiveCamera(), kara = new T.Color(0, 0, 0), cl = new T.Color(), plane = new T.Plane(), q4 = new T.Vector4(), nr = V3(0, 1, 0), vv = new T.Vector3(), rm = new T.Matrix4(), tg = new T.Vector3(), lookAt = new T.Vector3();
  const tukuruRt = (w, h) => { rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, samples: 4 }); B.com.tM.value = rt.texture; };
  // 床に映すほうの材も、先に並行で組んでおく（歩いている最中に止まらない）
  async function kumu(o) { if (sp) return; if (!rt) tukuruRt(Math.round(renderer.domElement.width / 2), Math.round(renderer.domElement.height / 2)); eba(o); mc.layers.set(UTSU); const p = renderer.getRenderTarget(); let q; renderer.setRenderTarget(rt); try { q = renderer.compileAsync(o, mc, scene); } catch (e) {} renderer.setRenderTarget(p); try { await q; } catch (e) {} }
  function utsusi(cam) { if (sp || !st.utsusi) { B.com.uMr.value.z = 0; return; } const w = Math.round(renderer.domElement.width / 2), h = Math.round(renderer.domElement.height / 2);
    if (!rt) tukuruRt(w, h); else if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    if (cam.position.y < .05) return; mc.copy(cam, false); mc.projectionMatrix.copy(cam.projectionMatrix); mc.matrixAutoUpdate = false;
    // 床（y＝0）で鏡に映した目
    rm.set(1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); mc.matrixWorld.multiplyMatrices(rm, cam.matrixWorld).multiply(rm2); mc.matrixWorldInverse.copy(mc.matrixWorld).invert(); mc.matrix.copy(mc.matrixWorld); mc.position.setFromMatrixPosition(mc.matrixWorld);
    plane.setFromNormalAndCoplanarPoint(nr, vv.set(0, .002, 0)).applyMatrix4(mc.matrixWorldInverse); q4.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const pmx = mc.projectionMatrix, e = pmx.elements; const qx = (sign(q4.x) + e[8]) / e[0], qy = (sign(q4.y) + e[9]) / e[5], qw = (1 + e[10]) / e[14]; q4.multiplyScalar(2 / (q4.x * qx + q4.y * qy + q4.z * -1 + q4.w * qw)); e[2] = q4.x; e[6] = q4.y; e[10] = q4.z + 1 - .003; e[14] = q4.w; mc.projectionMatrixInverse.copy(pmx).invert();
    mc.layers.set(UTSU); const bg = scene.background, fg = scene.fog, ca = renderer.getClearAlpha(), pr = renderer.getRenderTarget(), su = renderer.shadowMap.autoUpdate; renderer.getClearColor(cl); scene.background = null; scene.fog = null; const ak = B.com.uAka.value; B.com.uAka.value = 1; B.com.uTM.value = 0; B.com.uMr.value.z = 0; const mu = scene.matrixWorldAutoUpdate; scene.matrixWorldAutoUpdate = false;
    renderer.setRenderTarget(rt); renderer.setClearColor(kara, 0); renderer.clear(); renderer.render(scene, mc); renderer.setRenderTarget(pr); renderer.setClearColor(cl, ca); scene.background = bg; scene.fog = fg; scene.matrixWorldAutoUpdate = mu; B.com.uAka.value = ak; B.com.uTM.value = 1; B.com.uMr.value.set(1 / renderer.domElement.width, 1 / renderer.domElement.height, 1); }
  const rm2 = new T.Matrix4().makeScale(1, -1, 1);

  const st = { utsusi: false, B, ready: false };
  // ---- 碧や生きものの材に使う、まわりの明るさ（見回しの画から）
  async function env(pm, i = -1) { const W = 512, H = 256, r = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, minFilter: T.LinearFilter }), h = i < 0 ? rooms.length : i, m = new T.ShaderMaterial({ vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`, fragmentShader: `varying vec2 vUv; uniform vec3 g[4]; ${UTURI} void main() { float a = (vUv.x - .5) * 6.2831853, b = (vUv.y - .5) * 3.14159265; gl_FragColor = vec4(miru(vec3(sin(a) * cos(b), sin(b), -cos(a) * cos(b)), 1., g[0], g[1], g[2], g[3]), 1.); }`, depthTest: false, uniforms: { tE: { value: i < 0 ? tH.value : tR.value }, uHiro: { value: 0 }, uEw: B.com.uEw, uNe: i < 0 ? B.Ne.hiro : B.Ne.heya, g: { value: B.uG.slice(h * 4, h * 4 + 4) } } });
    const s = new T.Scene(), c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), o = new T.Mesh(new T.PlaneGeometry(2, 2), m); o.frustumCulled = false; s.add(o); try { await renderer.compileAsync(s, c); } catch (e) {} const p = renderer.getRenderTarget(); renderer.setRenderTarget(r); renderer.render(s, c); renderer.setRenderTarget(p); r.texture.mapping = T.EquirectangularReflectionMapping; const t = pm.fromEquirectangular(r.texture).texture; r.dispose(); m.dispose(); o.geometry.dispose(); return t; }
  async function yomu() { await B.yomu(); tKi.value = B.st.tex.w; tDai.value = B.st.tex.d; tH.value = B.st.tex.eh; tR.value = B.st.tex.er; for (const [i, m] of mats) terasi(i, m); st.ready = true; }
  const yomuSyo = async () => { await B.yomuSyo(o => renderer.compileAsync(o, mc, scene).catch(() => {})); tS.value = B.st.tex.es; };
  // 見えている部屋の窓の外を読み、来たらやわらかく映す
  const MADO = new Map(); let hi = 0; function soto(dt) { hi += dt; if (hi < 1.2) return; for (const [i, m] of MADO) { if (B.st.heya[i]) sotoYomu(m, i); if (m.userData.kita && m.uniforms.uSo.value < 1) m.uniforms.uSo.value = min(1, m.uniforms.uSo.value + dt * 1.6); } }
  function tick(dt, t, cam) { B.com.uT.value = t % 1000; if (!st.ready) return; cam.updateMatrixWorld(); B.narabe(cam); soto(dt); utsusi(cam); }
  return { root, B, st, sotoMori, terasu: i => { const m = mats.get(i); if (m) terasi(i, m); }, yomuSyo, mono, akari, kaiga, zuhan, mesh, eba, tenji, gaku, tomosi, dai, tobira, obi, turi, mado, env, yomu, tick, kumu, Kata, Z, UTSU };
}
