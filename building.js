// 館の建物（写実）。形＝bld/kata.bin（円堂の面・玄関・部屋のはじめと景の間と奥）、光＝あらかじめ計算した画（灯りの組ごと）、
// 模様＝ここで計算（切石・大理石・漆喰・板・絨毯・真鍮）。質感の元は Poly Haven の CC0 と、計算で作った模様。
// 組（hiru＝天窓や窓の日・tomo＝灯・mado＝窓や部屋からもれる光・lay＝光る天井）の強さと色は、部屋ごとにここで決める。
import * as T from 'three';
export const R = 15, HALF = 4.2, BAY = 5.6, FOY = 3, NF = 11, HA = Math.PI / NF, YO = 15.17;   // YO：天窓のガラスの高さ
const C = (h, k = 1) => { const c = new T.Color(h); return new T.Vector3(c.r * k, c.g * k, c.b * k); }, L = (r, g, b, k = 1) => new T.Vector3(r * k, g * k, b * k);
// 部屋ごとの色と光：壁・天井・絨毯の二色・光る天井・窓・日ざし・展示の灯
export const HEYA = {
  tsuchi:  { kabe: 0x7a4a30, tenj: 0x3a2516, jut: [0x5e2a1c, 0xc9a45c], lay: C(0xffe2b8, 1.9), mado: L(1, .72, .46, 1.3), hi: L(1, .62, .34, 1.5), tomo: 1.7 },
  ame:     { kabe: 0x46545f, tenj: 0x1d242c, jut: [0x2a333d, 0x8ea6bd], lay: C(0xb9c8d6, 1.15), mado: L(.72, .82, .94, .9), hi: L(0, 0, 0), tomo: 1.6, nure: 1 },
  kaze:    { kabe: 0x5c7265, tenj: 0x26322b, jut: [0x2f4436, 0xc8d8b0], lay: C(0xf0f8f3, 1.6), mado: L(.84, .94, .98, 1.5), hi: L(0, 0, 0), tomo: 1.5 },
  yuki:    { kabe: 0x97a3b0, tenj: 0x4c5560, jut: [0x4b5866, 0xe8eef6], lay: C(0xf6f9ff, 1.7), mado: L(.88, .94, 1, 1.6), hi: L(0, 0, 0), tomo: 1.15 },
  hyakkei: { kabe: 0x3d5f49, tenj: 0x18261c, jut: [0x4a2a1a, 0xd0a468], lay: C(0xf0f8e2, 1.7), mado: L(.70, .90, .55, 1.2), hi: L(1, .95, .72, 1.3), tomo: 1.75 },
  yasai:   { kabe: 0x9a7842, tenj: 0x45351c, jut: [0x4f5a24, 0xe3cf8a], lay: C(0xfff6e0, 1.8), mado: L(.92, .95, 1, 1.5), hi: L(1, .90, .70, 1.7), tomo: 1.3 },
  tsuki:   { kabe: 0x2e3658, tenj: 0x12162a, jut: [0x1b2140, 0xc9c3a0], lay: C(0x8492cc, .75), mado: L(.30, .40, .72, .7), hi: L(.42, .55, 1, .3), tomo: 1.55 },
  taiyo:   { kabe: 0x8f482c, tenj: 0x3e1d10, jut: [0x5a1e14, 0xe8b060], lay: C(0xffdcb0, 1.75), mado: L(1, .72, .48, 1.3), hi: L(1, .62, .34, 1.7), tomo: 1.5 },
};
const TOMO = [1, .80, .58];
export const HIRO = { kabe: 0xcdbd9f, tenj: 0x3a2516, jut: [0x4a2a1a, 0xd0a468], hi: L(1.30, 1.27, 1.20), tomoC: L(.95, .72, .47), mado: L(1.2, 1.08, .91), lay: L(0, 0, 0), tomo: 1 };
export const SYO = { kabe: 0x5d5a44, tenj: 0x3a2c1d, jut: [0x4a1c14, 0xc6a062], hi: L(0, 0, 0), tomoC: L(1.75, 1.28, .82), mado: L(1.2, 1.08, .91), lay: L(1.30, 1.19, 1.02), tomo: 1 };   // 書架の間
// 天窓からの日ざし：床の上の落ちる所（画架にも台にも当たらない所）と、明るさ
export const HI = { to: [-2.0, -5.2], c: L(1, .87, .68, 5.2) };   // 色と強さは、Blender の試しの描き出しで決めた釣り合い

const VS = `
attribute vec4 position4; attribute vec4 muki; attribute vec2 moyo, hika; attribute vec2 heya;   // heya：部屋の番号・奥行きの始まり（m）
uniform vec3 uG[40], uK[40];
varying vec3 vW, vP, vN, vE; varying vec2 vU, vL; flat varying vec3 vG0, vG1, vG2, vG3, vK, vT, vJ0, vJ1; flat varying vec3 vI;   // vI：材・乱れ・部屋
flat varying vec2 vY;
void main() {
  vec3 p = position4.xyz * 16., n = normalize(muki.xyz); mat3 m = mat3(instanceMatrix); vec4 w = instanceMatrix * vec4(p, 1.); w = modelMatrix * w;
  vW = w.xyz; vP = p + vec3(0., 0., -heya.y); vN = n; vE = (cameraPosition - w.xyz) * m; vU = moyo * 54.; vL = hika; vI = vec3(floor(position4.w * 32767. + .5), muki.w, heya.x); vY = vec2(m[0][0], m[0][2]);
  int k = int(heya.x + .5) * 4; vG0 = uG[k]; vG1 = uG[k + 1]; vG2 = uG[k + 2]; vG3 = uG[k + 3]; vK = uK[k]; vT = uK[k + 1]; vJ0 = uK[k + 2]; vJ1 = uK[k + 3];
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
// ---- どの材でも使う計算（置きものの材 mono も同じ）
const KYOTU = `
uniform float uT, uAka, uTM, uKu; uniform vec3 uFog, uSd, uSc, uSp; uniform vec2 uFogD;   // uSd：日の向き、uSc：日の色、uSp：床の日だまりのまん中（x, z）と強さ
float h1(float n) { return fract(sin(n * 127.1 + 3.7) * 43758.5453); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + 1.3) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float mura(vec2 p) { return vn(p) * .5 + vn(p * 2.13 + 7.1) * .3 + vn(p * 4.4 + 3.3) * .2; }   // 大きなむら 0〜1
float bo(float d, float w, float p) { return clamp((w - d) / (2. * p) + .5, 0., 1.) - clamp((-w - d) / (2. * p) + .5, 0., 1.); }   // 幅 2w の桟が、ぼけ p でさえぎる割合
float hizasi(vec3 w) {   // 天窓からの日ざしが届くか（桟の影ごと。日の大きさのぶん、縁がやわらぐ）
  float t = (${YO.toFixed(2)} - w.y) / uSd.y; vec2 q = w.xz + uSd.xz * t; float r = length(q); if (r > 2.7) return 0.; float p = t * .0047 + .006, a = (1. - smoothstep(-p, p, r - 2.36)) * smoothstep(-p, p, r - .43) * (1. - bo(r - 1.345, .045, p));
  float u = (atan(q.x, -q.y) - 3.14159265) / ${(2 * HA).toFixed(6)}; return a * (1. - bo(r * sin(abs(u - floor(u + .5)) * ${(2 * HA).toFixed(6)}), .036, p)); }
vec3 teri(vec3 w, vec3 n) { vec3 d = vec3(uSp.x, 0., uSp.y) - w; float k = dot(d, d) + .5; d /= sqrt(k); return uSc * uSd.y * vec3(.47, .40, .30) * 12.5 * max(dot(n, d), 0.) * max(-d.y, 0.) / (3.1416 * k + 12.5); }   // 日だまりからの照り返し
vec3 agx(vec3 c) {   // 写真のような、なだらかな肩（AgX）
  c = mat3(.842479062, .042328242, .042375655, .0784336, .878468636, .0784336, .079223745, .079166127, .879142974) * max(c, 0.); c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.); vec3 x = c * c, y = x * x;
  c = 15.5 * y * x - 40.14 * y * c + 31.96 * y - 6.868 * x * c + .4298 * x + .1191 * c - .00232; float l = dot(c, vec3(.2126, .7152, .0722)); c = l + 1.12 * (pow(max(c, 0.), vec3(1.12)) - l);
  return clamp(mat3(1.196879005, -.052896852, -.052971636, -.098020881, 1.15190313, -.09804345, -.099029744, -.098961177, 1.151073673) * c, 0., 1.); }
// 空気の中の日の筋：目からその面までの線が、天窓から斜めに下りる光の柱（まん中の輪と、桟の輪を除く）を通る長さのぶんだけ、うっすら明るい（式でそのまま求めるので、ざらつかない。粒は飛ばさない）
float toru(float a, float b, float q, float r) { float g = b * b - a * (q - r * r); if (g <= 0.) return 0.; g = sqrt(g); return max(min((-b + g) / a, 1.) - max((-b - g) / a, 0.), 0.); }
vec3 suji(vec3 w) {
  vec3 o = cameraPosition, d = w - o; vec2 q = o.xz + uSd.xz * (${YO.toFixed(2)} - o.y) / uSd.y, e = d.xz - uSd.xz * d.y / uSd.y; float a = dot(e, e) + 1e-6, b = dot(q, e), k = dot(q, q), s = toru(a, b, k, 2.36); if (s <= 0.) return vec3(0.);
  return uSc * uKu * length(d) * .86 * (s - toru(a, b, k, .43) - toru(a, b, k, 1.39) + toru(a, b, k, 1.30)); }
void dasu(vec3 c, float a) { float d = distance(vW, cameraPosition); c = (mix(c, uFog, smoothstep(uFogD.x, uFogD.y, d) * .6) + suji(vW)) * uAka; if (uTM > .5) { c = agx(c); c += .35 * (c * c * (3. - 2. * c) - c); c += (h2(gl_FragCoord.xy + fract(uT) * 61.) - .5) / 255.; } gl_FragColor = vec4(c, 1.) * a; }
`;
const UTURI = `
uniform sampler2D tE; uniform float uHiro, uEw; uniform vec4 uNe;   // tE：見回しの画（灯りの組ごとに 2×2）。円堂はまん中、部屋は景の間のまん中から
vec3 miru(vec3 c, float l, vec3 g0, vec3 g1, vec3 g2, vec3 g3) { vec2 u = vec2(atan(c.x, -c.z) * .1591549 + .5, .5 - asin(clamp(c.y, -1., 1.)) * .3183099); float e = exp2(l) * .5 / uEw; u.y = clamp(u.y, e * 2., 1. - e * 2.); u.x = clamp(u.x, e, 1. - e); u *= .5;
  vec3 a = textureLod(tE, u, l).rgb, b = textureLod(tE, u + vec2(.5, 0.), l).rgb, d = textureLod(tE, u + vec2(0., .5), l).rgb, f = textureLod(tE, u + vec2(.5), l).rgb; return a * a * uNe.x * g0 + b * b * uNe.y * g1 + d * d * uNe.z * g2 + f * f * uNe.w * g3; }
float kasu(vec3 n, float ro) { vec3 a = dFdx(n), b = dFdy(n); return sqrt(min(ro * ro + min((dot(a, a) + dot(b, b)) * 1.1, .42), 1.)); }   // 一画素のなかで面の向きが大きく変わる細い物は、映り込みをぼかす（照りがとぎれとぎれに見えないように）
float dan(float ro) { return clamp(log2(1. + ro * ro * uEw * .42), 0., 6.); }
vec3 kabeE(vec3 p, vec3 r) {   // 円堂の中の点 p から r の向きに見えるもの → まん中から見た向き（座標は円堂のまん中が原点）
  float a = dot(r.xz, r.xz) + 1e-5, b = dot(p.xz, r.xz), q = dot(p.xz, p.xz) - 201., t = (-b + sqrt(max(b * b - a * q, 0.))) / a; vec3 h = p + r * t;
  if (h.y > 8.6) { vec3 o = vec3(p.x, (p.y - 8.6) / .42, p.z), d = vec3(r.x, r.y / .42, r.z); a = dot(d, d); b = dot(o, d); q = dot(o, o) - 240.; t = (-b + sqrt(max(b * b - a * q, 0.))) / a; h = p + r * t; } else if (h.y < 0.) { t = p.y / max(-r.y, 1e-3); h = p + r * t; }
  return normalize(h - vec3(0., 1.6, 0.)); }
`;
const FS0 = `
uniform sampler2D tL, tA, tB, tF, tM; uniform vec3 uMr, uIsi, uTen, uAoE; uniform vec4 uNor, uAo;   // tF：置きものの影（円堂の床）、tM：床に映る置きものと碧
varying vec3 vW, vP, vN, vE; varying vec2 vU, vL; flat varying vec3 vG0, vG1, vG2, vG3, vK, vT, vJ0, vJ1; flat varying vec3 vI; flat varying vec2 vY;
${KYOTU}${UTURI}
// 光の画：四つの組を 2×2 に並べた白黒（平方根で入れてある）
vec4 hika4() { vec2 q = clamp(vL, .0006, .9994) * .5; vec4 s = vec4(texture2D(tL, q).r, texture2D(tL, q + vec2(.5, 0.)).r, texture2D(tL, q + vec2(0., .5)).r, texture2D(tL, q + vec2(.5)).r); return s * s * uNor; }
vec3 soto(vec3 c) { return vec3(c.x * vY.x - c.z * vY.y, c.y, c.x * vY.y + c.z * vY.x); }   // 部品の座標の向き → 館の向き
vec3 hikari(out vec4 s) { s = hika4(); s += (uHiro > .5 ? 0. : uHiro < -.5 ? .011 : .006) * exp(-s * 45.);   // 部屋と書架の間：棚の奥や梁の裏が真っ黒につぶれないよう、まわり込む光を少し残す
  vec3 E = s.x * vG0 + s.y * vG1 + s.z * vG2 + s.w * vG3; if (uHiro > .5) { vec3 n = soto(normalize(vN)); E += uSc * hizasi(vW) * max(dot(n, uSd), 0.) + teri(vW, n); } return E; }
vec3 deko(vec3 n, float h) { vec3 dx = dFdx(vP), dy = dFdy(vP), a = cross(dy, n), b = cross(n, dx); float d = dot(dx, a); return normalize(abs(d) * n - sign(d) * (dFdx(h) * a + dFdy(h) * b)); }
// 映り込み：見回しの画を、壁の形に合わせて引く
vec3 utsuri(vec3 n, float ro) {
  vec3 v = normalize(vE), r = reflect(-v, n), c; vec3 tn = vec3(1.);
  if (uHiro > .5) c = kabeE(vW, soto(r));
  else if (uHiro < -.5) { vec3 k = vec3(r.x > 0. ? 3.76 : -3.76, r.y > 0. ? 6.1 : 0., r.z > 0. ? .1 : -14.4), t3 = (k - vP) / (abs(r) + 1e-4) * sign(r); c = normalize(vP + r * max(min(t3.x, min(t3.y, t3.z)), 0.) - vec3(.9, 1.6, -6.6)); }
  else { vec3 k = vec3(r.x > 0. ? ${HALF.toFixed(1)} : -${HALF.toFixed(1)}, r.y > 0. ? 6.1 : 0., 0.); vec2 t2 = (k.xy - vP.xy) / (abs(r.xy) + 1e-4) * sign(r.xy); float t = max(min(t2.x, t2.y), 0.); vec3 h = vP + r * min(t, 24.); float z = -h.z - ${FOY.toFixed(1)}; z = (fract(z / ${BAY.toFixed(1)}) - .5) * ${BAY.toFixed(1)}; c = normalize(vec3(h.x, h.y - 1.6, -z)); tn = mix(vec3(1.), vK / .32, smoothstep(1., 1.2, h.y) * smoothstep(6.1, 5.9, h.y) * step(t2.x, t2.y)); }
  return miru(c, dan(ro), vG0, vG1, vG2, vG3) * tn; }
float fre(vec3 n, float f0) { float c = clamp(dot(normalize(vE), n), 0., 1.), k = 1. - c; k *= k * k * k * k; return f0 + (1. - f0) * k; }
// 床に映る碧（uAo＝立つ所 x・z と見えている度合い、uAoE＝受けている光）：体を、高さごとに太さの違う丸い柱とみて、遠いほどにじませる
vec4 aoUtsu(vec3 r, float ro) {
  float l = length(r.xz) + 1e-4; vec2 d = r.xz / l, e = uAo.xy - vW.xz; float t = dot(e, d); if (t <= 0. || r.y <= 0.) return vec4(0.);
  float y = t * r.y / l, b = .012 + (t + y) * (ro * ro * 1.1 + .010), q = b * 1.6 + .02, w = mix(.33, .155, smoothstep(0., 1.02, y)); w = mix(w, .20, smoothstep(1.04, 1.24, y)); w = mix(w, .07, smoothstep(1.25, 1.34, y)); w = mix(w, .115, smoothstep(1.34, 1.42, y));
  float a = (1. - smoothstep(-b, b, length(e - d * t) - w)) * (1. - smoothstep(1.57 - q, 1.57 + q, y));
  vec3 c = mix(vec3(.030, .33, .31), vec3(.80, .78, .74), smoothstep(.30 - q, .30 + q * 2., y)); c = mix(c, vec3(.014, .080, .068), smoothstep(1.13 - q, 1.13 + q, y)); c = mix(c, vec3(.055, .30, .27), smoothstep(1.36 - q, 1.36 + q, y)); return vec4(c * uAoE, a * uAo.z); }
// 磨いた床の映り込み：目の向きに少しずつ傾けて引き、縦に伸びたにじみを作る。置きものは tM から
vec3 yukaE(vec3 n, float ro) {
  vec3 v = normalize(vE), a = normalize(vec3(v.x, 0., v.z) + 1e-4), o = vec3(0.); float w = 0., s = ro * ro * 1.7 + .002;
  for (int i = 0; i < TAPS; i++) { float x = (float(i) + .5) / float(TAPS) * 2. - 1., g = exp(-x * x * 1.6); o += utsuri(normalize(n + a * x * s), ro) * g; w += g; }
  o /= w; if (uMr.z > 0.) { vec3 q = soto(n); vec2 u = vec2(gl_FragCoord.x * uMr.x, 1. - gl_FragCoord.y * uMr.y) + q.xz * vec2(.9, -.9); vec4 m = textureLod(tM, u, clamp(1. + ro * 9., 0., 4.)) * uMr.z; o = o * (1. - m.a) + m.rgb; }
  if (uAo.z > 0.) { vec4 m = aoUtsu(soto(reflect(-v, n)), ro); o = mix(o, m.rgb, m.a); }
  return o; }
`;
// 0 石と漆喰：tA＝石灰岩の板 12 枚、tB＝R 漆喰・B しみ
const FS_ISI = `
vec4 isi(vec2 P, float fw) {   // 切石積み：段の高さはそろい、石の幅は一つずつ違う。rgb＝色、a＝高さ
  const float HR = .4513, Y0 = .948; float j = floor((P.y - Y0) / HR), ly = P.y - Y0 - j * HR, w = .80 + .24 * h1(j), X = P.x + h1(j + 17.) * w, i = floor(X / w);
  float b0 = i * w + (h2(vec2(i, j)) - .5) * .34 * w, b1 = (i + 1.) * w + (h2(vec2(i + 1., j)) - .5) * .34 * w;
  if (X < b0) { i -= 1.; b1 = b0; b0 = i * w + (h2(vec2(i, j)) - .5) * .34 * w; } else if (X >= b1) { i += 1.; b0 = b1; b1 = (i + 1.) * w + (h2(vec2(i + 1., j)) - .5) * .34 * w; }
  float lx = X - b0, lw = b1 - b0, r1 = h2(vec2(i + 3., j + 5.)), r2 = h2(vec2(i + 11., j + 2.)), r3 = h2(vec2(i + 7., j + 29.)), d = min(min(lx, lw - lx), min(ly, HR - ly));
  float k = floor(r1 * 12.), ws = max(lw, 1.08); vec2 u = vec2(clamp(lx / ws + r2 * (1. - lw / ws), 0., 1.), ly / HR); if (fract(r3 * 8.) > .5) u.x = 1. - u.x; if (fract(r3 * 16.) > .5) u.y = 1. - u.y;
  vec2 q = vec2(mod(k, 4.) * 344. + 4. + u.x * 335., floor(k / 4.) * 176. + 4. + u.y * 167.) / vec2(1376., 528.), gx = dFdx(P) * vec2(335. / 1376. / ws, 167. / 528. / HR), gy = dFdy(P) * vec2(335. / 1376. / ws, 167. / 528. / HR);
  vec3 c = textureGrad(tA, q, gx, gy).rgb; c *= 1. + (h2(vec2(i, j + 41.)) - .5) * .15; c *= 1. + (r2 - .5) * vec3(.03, 0., -.04);
  float m = clamp((d - .0016 + fw * .5) / (.0016 + fw), 0., 1.), a = min(1., .0040 / (.0040 + fw)); c *= 1. - .58 * (1. - m) * a; float e = clamp(1. - d / .03, 0., 1.); c *= 1. - .10 * e * e * (.4 + r3);
  return vec4(c, pow(clamp((d - .0012) / .0065, 0., 1.), .6) * smoothstep(.0085, .0022, fw)); }
void main() {
  vec3 n = normalize(vN); vec4 s; vec3 E = hikari(s), c; float ro = .8, h = 0., m = vI.x, f0 = .03; vec2 P = vU; float fw = length(fwidth(P)); float mu = mura(P * .55 + vI.y * 9.);
  if (m < .5) { vec4 q = isi(P, fw); c = q.rgb * uIsi * mix(.86, 1.06, mu); h = q.a * .006; ro = .62; }
  else { vec3 k = m < 1.5 ? vec3(.62, .55, .44) : m < 6.5 ? vec3(.66, .60, .50) : m < 7.5 ? uTen : m < 12.5 ? vK : vT; vec3 q = texture2D(tB, P * .55 + vI.y).rgb; float f = .74 + .52 * q.r; c = k * f * mix(.86, 1.10, mu) * (.90 + .2 * q.b); h = q.r * .0032; ro = m < 1.5 ? .55 : .8; }
  vec3 n2 = deko(n, h); float up = dot(n2 - n, normalize(vec3(0., 1., 0.) + n * .2)); vec3 o = c * E * (1. + 1.5 * up);
  o += utsuri(n2, kasu(n, ro)) * fre(n2, f0) * .35 * smoothstep(0., .5, dot(s, vec4(.6))); dasu(o, 1.); }`;
// 1 大理石：tA＝R 雲・G 筋・B 粒
const FS_DAI = `
vec3 dai(vec3 q, vec3 a, vec3 b, vec3 v, float kv) { vec3 c = mix(a, b, smoothstep(.2, .8, q.r)); c = mix(c, v, q.g * kv); return c * (.92 + .16 * q.b); }
// 円堂の床：11 の面に合わせた放射の石敷き（書き出しの道具 haku_yuka.py と同じ決まり）。rgb＝色、a＝目地 0〜1。t＝石ごとの乱れ
vec4 yuka(vec2 P, vec2 gx, vec2 gy, float fw, out vec3 t, out float d) {
  float r = length(P), a = atan(P.x, -P.y) / 6.2831853, ri = 0., ro = 1.15, m = 1., k = 0., c = 0.;
  if (r > 12.97) { k = 11.; ri = 12.97; ro = 16.5; m = 66.; } else if (r > 12.55) { k = 10.; ri = 12.55; ro = 12.97; m = 44.; c = 2.; } else if (r > 11.55) { k = 9.; ri = 11.55; ro = 12.55; m = 66.; c = 3.; }
  else if (r > 9.95) { k = 8.; ri = 9.95; ro = 11.55; m = 44.; c = 1.; } else if (r > 8.35) { k = 7.; ri = 8.35; ro = 9.95; m = 44.; c = 1.; } else if (r > 6.75) { k = 6.; ri = 6.75; ro = 8.35; m = 44.; }
  else if (r > 6.45) { k = 5.; ri = 6.45; ro = 6.75; m = 44.; c = 2.; } else if (r > 4.75) { k = 4.; ri = 4.75; ro = 6.45; m = 22.; c = 1.; } else if (r > 3.05) { k = 3.; ri = 3.05; ro = 4.75; m = 22.; c = 1.; }
  else if (r > 1.40) { k = 2.; ri = 1.40; ro = 3.05; m = 11.; } else if (r > 1.15) { k = 1.; ri = 1.15; ro = 1.40; m = 22.; c = 2.; }
  float u = fract(a + (c != 1. && mod(k, 2.) > .5 ? .5 / m : 0.) + 1.) * m, i = floor(u), f = u - i; d = min(min(r - ri, ro - r), min(f, 1. - f) * 6.2831853 * r / m);
  if (k < .5) { float e = .44 + .58 * (1. - abs(fract(a * 11. + .5) - .5) * 2.); d = min(abs(r - e) * .55, ro - r); bool st = r < e; i = st ? 1. : 2.; c = st ? 2. : 0.; } else if (c == 1.) c = mod(i + k, 2.) < .5 ? 1. : 0.; else if (c == 3.) c = 1.;
  t = vec3(h2(vec2(i + 3., k * 7. + 5.)), h2(vec2(i + 11., k * 3. + 2.)), h2(vec2(i + 7., k * 5. + 29.))); float an = t.z * 6.2831853; mat2 M = mat2(cos(an), sin(an), -sin(an), cos(an)) * .42; vec3 q = textureGrad(tA, M * P + t.xy * 9., M * gx, M * gy).rgb, o;
  if (c > 1.5) o = dai(q, vec3(.062, .047, .036), vec3(.125, .092, .064), vec3(.42, .33, .21), .6);
  else { o = c < .5 ? dai(q, vec3(.45, .39, .305), vec3(.60, .54, .445), vec3(.28, .215, .145), .55) : dai(q, vec3(.35, .25, .150), vec3(.50, .385, .255), vec3(.21, .135, .08), .55); o *= (.86 + .26 * t.y) * (1. + (t.x - .5) * vec3(.045, 0., -.045)); }
  float g = clamp((d - .0012 + fw * .5) / (.0014 + fw), 0., 1.), l = min(1., .0032 / (.0032 + fw)); return vec4(o * (1. - .60 * (1. - g) * l), mix(1., g, l)); }
void main() {
  vec3 n = normalize(vN); vec4 s; vec3 E = hikari(s), c; float m = vI.x, ro = .2, f0 = .045, k = 1.; vec2 o = vec2(vI.y * 7.3, vI.y * 3.1);
  if (m > 4.5) {   // 床
    float mu = mura((uHiro > .5 ? vW.xz : vU) * 1.7); vec3 t;
    if (uHiro > .5) { vec2 P = vW.xz, gx = dFdx(P), gy = dFdy(P); float fw = length(fwidth(P)); float d, e; vec3 t2; vec4 q = yuka(P, gx, gy, fw, t, d);
      if (d < fw * .75) q = (yuka(P + gx * .125 + gy * .375, gx, gy, fw, t2, e) + yuka(P - gx * .125 - gy * .375, gx, gy, fw, t2, e) + yuka(P + gx * .375 - gy * .125, gx, gy, fw, t2, e) + yuka(P - gx * .375 + gy * .125, gx, gy, fw, t2, e)) * .25;   // 石のふちに近い画素だけ、四回見て平均する（色の境がぎざぎざしない）
      c = q.rgb; k = q.a; vec3 kage = texture2D(tF, P / 32. + .5).rgb; E = s.x * vG0 * kage.r + s.y * vG1 * kage.g + s.z * vG2 * kage.b + uSc * uSd.y * hizasi(vW); }
    else { vec2 P = vU; float fw = length(fwidth(P)), w = 1.12, j = floor(P.y / w), ly = P.y - j * w, Lg = 1.55 + .5 * h1(j + 3.), X = P.x + h1(j + 17.) * 9., i = floor(X / Lg), b0 = i * Lg + (h2(vec2(i, j)) - .5) * .7, b1 = (i + 1.) * Lg + (h2(vec2(i + 1., j)) - .5) * .7; if (X < b0) { i -= 1.; b1 = b0; b0 = i * Lg + (h2(vec2(i, j)) - .5) * .7; } else if (X >= b1) { i += 1.; b0 = b1; b1 = (i + 1.) * Lg + (h2(vec2(i + 1., j)) - .5) * .7; }
      float d = min(min(X - b0, b1 - X), min(ly, w - ly)); t = vec3(h2(vec2(i, j + 7.)), h2(vec2(i + 5., j)), .5); c = dai(texture2D(tA, P * (t.x > .5 ? 1. : -1.) * .42 + t.xy * 9.).rgb, vec3(.45, .39, .305), vec3(.60, .54, .445), vec3(.28, .215, .145), .55) * (.86 + .24 * t.y); float g = clamp((d - .0010 + fw * .5) / (.0012 + fw), 0., 1.), a = min(1., .0030 / (.0030 + fw)); c *= 1. - .62 * (1. - g) * a; k = mix(1., g, a); }
    ro = mix(.07, .24, mu) + .03 * t.z; vec2 W = vW.xz * 1.3; n = normalize(n + vec3(t.x - .5, 0., t.y - .5) * .0045 + vec3(vn(W) - .5, 0., vn(W + 31.) - .5) * .0045);
    dasu(c * E * .97 + yukaE(n, ro) * fre(n, f0) * k, 1.); return; }
  if (m < 2.5) { c = dai(texture2D(tA, vU * .62 + o).rgb, vec3(.55, .48, .37), vec3(.72, .66, .55), vec3(.26, .20, .13), .7); ro = .24; }
  else if (m < 3.5) { c = dai(texture2D(tA, vU * .5 + o).rgb, vec3(.36, .27, .18), vec3(.58, .47, .33), vec3(.70, .60, .44), .75); ro = .15; }
  else { c = dai(texture2D(tA, vU * .62 + o).rgb, vec3(.012, .013, .014), vec3(.03, .032, .033), vec3(.42, .36, .26), .7); ro = .16; }
  dasu(c * E * .97 + utsuri(n, kasu(n, ro)) * fre(n, f0) * k, 1.); }`;
// 2 木：tA＝木目
const FS_KI = `
void main() {
  vec3 n = normalize(vN); vec4 s; vec3 E = hikari(s), c; float m = vI.x, ro, h, coat = .05, k = 1.; float mu = mura(vP.zy * .8 + vP.x + vI.y * 5.);
  if (m < 11.5) { float g = texture2D(tA, vU * vec2(.625, .9615) + vec2(vI.y * 13.7, vI.y * 5.1)).r, f = smoothstep(.02, .98, g); c = m < 10.5 ? mix(vec3(.084, .043, .023), vec3(.196, .108, .058), f) : mix(vec3(.036, .026, .019), vec3(.078, .056, .040), f); c *= mix(.82, 1.12, mu); ro = mix(.26, .40, vn(vU * 2.4)); h = g * .0010;
    vec3 n2 = deko(n, h * smoothstep(.02, .002, length(fwidth(vU)))); dasu(c * E + utsuri(n2, kasu(n, ro)) * fre(n2, coat) * smoothstep(0., .35, dot(s, vec4(.6))), 1.); return; }
  // 板張りの床：幅も長さも少しずつ違う長い板
  vec2 P = vU; float fw = length(fwidth(P)), w = .152, j = floor(P.x / w), lx = P.x - j * w, Lg = 2.6 + 1.3 * h1(j + 3.), Y = P.y + h1(j + 11.) * 7., i = floor(Y / Lg), ly = Y - i * Lg, d = min(min(lx, w - lx), min(ly, Lg - ly)); vec2 r = vec2(h2(vec2(i, j)), h2(vec2(i + 9., j + 4.)));
  float g = textureGrad(tA, vec2(Y * .625 + r.x * 9., (lx / w * .62 + r.x * .36 + floor(r.y * 4.)) * .25), vec2(dFdx(P.y) * .625, dFdx(P.x) / w * .155), vec2(dFdy(P.y) * .625, dFdy(P.x) / w * .155)).r, f = smoothstep(.02, .98, g); c = mix(vec3(.140, .074, .037), vec3(.300, .172, .092), f) * (.74 + .5 * r.x) * mix(vec3(1.), vec3(1.05, .97, .88), r.y); c *= mix(.80, 1.10, mu);
  float q = clamp((d - .0009 + fw * .5) / (.0012 + fw), 0., 1.), a = min(1., .0026 / (.0026 + fw)); c *= 1. - .72 * (1. - q) * a; ro = mix(.20, .38, vn(P * vec2(9., 1.3))) + .10 * g; h = g * .0008; k = mix(1., q, a); if (vI.z == 1.) { c *= .72; ro *= .5; } n = normalize(n + vec3(r.x - .5, 0., r.y - .5) * .006);
  k *= mix(.55, 1., smoothstep(.2, .8, 1. - clamp(dot(normalize(vE), n), 0., 1.)));   // つやを落とした板：足もとの近くでは天窓の照りを弱く、遠くの浅い角ではそのまま
  dasu(c * E + yukaE(n, ro) * fre(n, coat) * k * smoothstep(0., .35, dot(s, vec4(.6))), 1.); }`;
// 3 金物
const KIN = `vec3 kinIro(float m, float f) { return m < 8.5 ? mix(vec3(.86, .60, .26), vec3(.55, .35, .13), f) : mix(vec3(.80, .60, .30), vec3(.42, .29, .13), f); }`;
const FS_KIN = `${KIN}
void main() {
  vec3 n = normalize(vN); vec4 s; vec3 E = hikari(s); float m = vI.x, f = mura(vP.xy * 9. + vP.z * 7.); vec3 c = kinIro(m, f); float ro = mix(.20, .45, f), a = pow(1. - clamp(dot(normalize(vE), n), 0., 1.), 5.);
  vec3 q = utsuri(n, kasu(n, ro)); dasu(mix(c, vec3(1.), a) * (q * 1.1 + E * .38), 1.); }`;
// 4 絨毯：tB＝G 毛足
const FS_JUT = `
void main() {
  vec3 n = normalize(vN); vec4 s; vec3 E = hikari(s); float x = abs(vU.y - 1.2), fw = fwidth(vU.y) + .002; float e = max(max(smoothstep(.022 + fw, .022 - fw, abs(x - 1.05)), smoothstep(.007 + fw, .007 - fw, abs(x - .93))), smoothstep(.006 + fw, .006 - fw, abs(x - 1.12))); float f = texture2D(tB, vU * 1.9).g, g = texture2D(tB, vU * .31).b, k = .42 + 1.16 * f; vec3 c = mix(vJ0, vJ1, e * .85) * k * (.80 + .4 * g); c = mix(vec3(dot(c, vec3(.3, .6, .1))), c, .86) * .64;
  vec3 n2 = deko(n, f * .0035 * smoothstep(.02, .002, length(fwidth(vU)))); float a = pow(1. - clamp(dot(normalize(vE), n), 0., 1.), 3.); dasu(c * E * (1. + 1.2 * dot(n2 - n, vec3(.5, 0., .8))) + c * E * a * .8, 1.); }`;
// 5 光る物：光る天井・灯の玉・天窓
// 景の空（2026-12-25）：いま見ている景の雨・風・雪・月・日を、その部屋のガラスの天井と窓に出す。
// uKr＝部屋の番号・その空の時計・横の流れ・木の葉の枯れぐあい、uKa＝量・粒の大きさ（風と日は雲）・かすみ・日ざし、uKb＝空の色と明るさ。値は keisora.js が、なだらかに動かす
export const KES = `uniform vec4 uKr; uniform vec4 uKa; uniform vec3 uKb;`;
const FS_HI = `${KES}
float nm(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
// 葉一枚（長さ 2L・先のとがった形。b＝ぼけ）と、葉の層（g＝1 m あたりの格子、p＝ある割合）
float ha(vec2 q, float a, float L, float b) { float c = cos(a), s = sin(a); q = vec2(q.x * c + q.y * s, q.y * c - q.x * s) / L; if (abs(q.x) > 1.) return 0.; return nm(b / L, -b / L, abs(q.y) - (1. - q.x * q.x) * (.40 + .12 * q.x)) * (1. - .35 * nm(.05, 0., abs(q.y))); }
vec2 haso(vec2 P, float g, float p, float L, float b, float ro) { vec2 q = P * g, e = floor(q); float r = h2(e); q = (q - e - .5 - (vec2(h2(e + vec2(3., 8.)), h2(e + vec2(9., 2.))) - .5) * .6) / g; return vec2(r < p ? ha(q, r * 61. + ro * (r - .5), L * (.7 + .6 * h2(e + 5.)), b) : 0., r); }
// ガラスの天井の向こうの空。部屋ごとに、土ぼこりと落ち葉・雨・風の雲・雪・枝葉・枝葉（ふち）・月・日。P＝天井の上の場所（m）、d＝目からの向き、fw＝一画素の大きさ（m）
vec3 sora(float r, vec2 P, vec3 d, float fw) {
  vec2 k = P / vec2(.81, .7) + .5, id = floor(k), E = (.5 - abs(k - id - .5)) * vec2(.81, .7); float e = min(E.x, E.y), pv = h2(id + vec2(4., 0.)), ew = .022 + fw * .5, to = nm(.55, .16, fw), t, a; vec2 q;
  bool ke = abs(r - uKr.x) < .5; vec4 A = ke ? uKa : vec4(1., 1., 0., 0.); vec3 C = ke ? uKb : vec3(1.); float T = ke ? uKr.y : uT, X = ke ? uKr.z : 0.;
  vec3 o = vec3((.93 + .12 * pv) * (1. - .26 * .022 / ew * exp(-e / ew) - .10 * exp(-e / (.10 + fw))) * (.86 + .28 * mura(P * .23 + vec2(uT * .012, 3.))));
  if (r < .5) { q = haso(P, 1.7, .22 + .40 * step(.6, h2(id + vec2(0., 3.))), .058, .006 + fw, 0.); t = mura(P * 2.3) * .7 * to + .35 * (1. - to) + vn(P * 19.) * .18 * nm(.06, .02, fw) + .45 * exp(-e / (.06 + fw)); o *= mix(vec3(1.05, 1.03, .98), vec3(.50, .36, .21), nm(.42, 1.05, t)); o *= mix(vec3(1.), vec3(.24, .15, .06), q.x * .92 * to); }
  else if (r < 1.5) { float w = 0.; for (int n = 0; n < 3; n++) { float N = float(n), g = 2.6 + 1.5 * N; q = P * g + N * vec2(7.3, 3.1); vec2 c = floor(q); a = h2(c + vec2(N * 13., 0.)); t = T / (.9 + .9 * h2(c + vec2(5., 1.))) + a * 7.; float m = floor(t), b, z; t -= m; z = length(q - c - .5 - (vec2(h2(c + vec2(m * .37 + 2., 0.)), h2(c + vec2(0., m * .61 + 9.))) - .5) * .5); b = (.034 + .04 * t) * mix(.55, 1., min(A.y, 1.4)); vec2 x = vec2(z - t * .42 * A.y, z - t * .42 * A.y + b * 1.8) / b; w += step(h2(c + vec2(m * .29, N * 3. + 1.)), .62 * A.x) * ((exp(-x.x * x.x) - 1.1 * exp(-x.y * x.y)) * (1. - t) * (1. - t) + 1.2 * nm(.085 * A.y, .02, z) * nm(.16, .02, t)); }
    o *= mix(.90 + .14 * vn(P * 27.) * nm(.05, .015, fw), .62 + .46 * vn(vec2(P.x * 5. + vn(P * 2.) * 3., P.y * 1.3 - T * .35)), clamp(.12 + .88 * A.x, 0., 1.)) * vec3(.90, .97, 1.05) * max(1. + .85 * w * nm(.14, .04, fw), .25) + vec3(1.5, 1.2, .8) * A.w * max(w, 0.) * nm(.14, .04, fw); }
  else if (r < 2.5) { t = nm(.34, .66, mura(P * .34 + T * vec2(.10, -.16)) * .7 + mura(P * .9 + vec2(T * .17 + 4., -T * .27)) * .3 + (A.y - 1.) * .30); o *= mix(vec3(.42, .60, .80), vec3(1.10, 1.10, 1.08), t);
    q = haso(P, 1.9, .30 + .34 * step(.55, h2(id + vec2(0., 3.))), .062, .006 + fw, 0.); o *= mix(vec3(1.), mix(vec3(.30, .30, .10), vec3(.46, .27, .10), ke ? uKr.w : 0.), q.x * .92 * to); q = haso(P + vec2(.35 * sin(T * .5), T * .55 + .25 * sin(T * 1.3 + P.x)), .8, .40 * A.x, .060, .014 + fw, T * 2.); o *= mix(vec3(1.), mix(vec3(.36, .38, .20), vec3(.44, .26, .10), ke ? uKr.w : 0.), q.x * .85 * to); }
  else if (r < 3.5) { t = mura(P * 1.1 + vec2(5., 0.)) * .75 + mix(.175, mura(P * 3.7 + vec2(0., 9.)) * .35, to) + .34 * exp(-e / (.09 + fw)) + (pv - .5) * .22 + (A.x - 1.) * .16; t = nm(.42, .86, t); o *= mix(vec3(1.22, 1.20, 1.16), vec3(.40, .47, .58), t) * (1. + .14 * (vn(P * 41.) - .5) * nm(.036, .01, fw) * t);
    q = P * 5.; vec2 c = floor(q); a = T / (2.6 + 2. * h2(c)) + h2(c) * 9.; float m = floor(a), z = length(q - c - .5 - (vec2(h2(c + vec2(m * .41, 2.)), h2(c + vec2(7., m * .23))) - .5) * .6); a -= m; o *= 1. - .45 * step(h2(c + 3.), .7 * A.x) * nm(.10 * A.y, .05 * A.y, z) * nm(0., .10, a) * nm(1., .55, a) * (1. - t) * nm(.06, .02, fw); }
  else if (r < 5.5) { bool i4 = r < 4.5; t = mura(P * .55 + 3. * r) + (i4 ? 0. : .34 * nm(.5, 1.5, abs(P.x)) - .24);
    for (int n = 0; n < 4; n++) { float N = float(n), w = .012 + .02 * N, p = nm(.30 + .03 * N, .62, t) * .97; q = haso(P + w * vec2(sin(uT * (.9 + .2 * N) + P.y * 1.3 + N), cos(uT * (.7 + .2 * N) + P.x * 1.7 + N)) + N * vec2(3.7, 1.9), 5.4 - .8 * N, p, .088 + .014 * N, .008 + .012 * N + fw, 0.); vec3 c = i4 ? mix(vec3(.52, .68, .22), vec3(.40, .54, .20), h1(floor(q.y * 97.))) : mix(vec3(.62, .78, .26), vec3(.50, .66, .24), h1(floor(q.y * 97.))); o *= mix(vec3(1.), c, mix(p * .28, q.x * .90, nm(.24, .07, fw))); } }
  else if (r < 7.5) { bool tu = r < 6.5; t = 1. - dot(d, tu ? vec3(-.075, .360, -.930) : vec3(.10, .43, -.897)); a = mura(d.xz / max(d.y, .02) * 2.2 * vec2(1.1) + vec2(uT * .02, 0.)); float g = nm(.25, .75, a);   // 月と日：ガラスごしの、にじんだ明かり。雲がかかると、うすれる
    o = tu ? o * (.10 + .62 * a * a) + vec3(2.9, 2.75, 2.2) * (exp(-t * 5200.) * 3.2 * (1. - A.z) + exp(-t * 420.) * .75 + exp(-t * 40.) * (.22 + .5 * A.z)) * (.30 + .80 * g) * A.x : o * (.62 + .44 * a) + vec3(1.7, 1.18, .62) * (exp(-t * 900.) * 3.4 + exp(-t * 70.) * 1.1 + exp(-t * 10.) * .36) * (.55 + .55 * g) * A.x; }
  if (ke) { if (r < 5.5) o = mix(o, vec3(1.02, 1.03, 1.04) * (.90 + .1 * pv), A.z * .85); if (r < 3.5) { t = 1. - dot(d, vec3(.10, .80, -.592)); o += vec3(1.7, 1.45, 1.05) * A.w * (exp(-t * 60.) * 1.3 + exp(-t * 7.) * .42); } o *= C; }
  return o; }
void main() {
  vec3 n = normalize(vN); float m = vI.x, c = clamp(dot(normalize(vE), n), 0., 1.); vec3 o; vec2 w2 = fwidth(vP.xz);
  if (m < 16.5 && vI.z < 7.5) o = vG3 * .95 * sora(vI.z, vP.xz, -normalize(vE), max(w2.x, w2.y));
  else if (m < 16.5) { float g = .84 + .2 * mura(vP.xz * 3.1); vec2 q = abs(fract(vP.xz / vec2(.81, .7) + .5) - .5); o = vG3 * 1.35 * g * (.86 + .14 * smoothstep(.5, .3, max(q.x, q.y))); }
  else if (m < 17.5) o = vG1 * (.8 + 3.6 * c * sqrt(c)); else if (m < 18.5) o = vG1 * 7.; else o = vG0 * (6.5 + 1.4 * mura(vP.xz * 2.));
  dasu(o, 1.); }`;
const FS = [FS_ISI, FS_DAI, FS_KI, FS_KIN, FS_JUT, FS_HI];

// 素材を読む：index.html の頭で読み始めた物を受けとる。混んだ機械では、まれに中身が途中で切れるので、少しあけて読み直す（2026-12-25）
// 頁の頭で荷ほどきまで済ませた物（一度だけ渡す）。無ければ null
async function sakidori(u) { window.__hajime?.(); const p = window.__toku?.[u]; if (!p) return null; delete window.__toku[u]; try { const r = await p; if (window.__saki) delete window.__saki[u]; return r; } catch (e) { return null; } }
export async function toru(u) {
  globalThis.__hajime?.(); const s = globalThis.__saki?.[u]; if (s) { delete globalThis.__saki[u]; try { return await s; } catch (e) { /* 下で読み直す */ } }
  for (let i = 0; ; i++) { try { const r = await fetch(u, i ? { cache: 'reload' } : {}); if (!r.ok) throw new Error(u + ' ' + r.status); return await r.blob(); } catch (e) { if (i > 3) throw e; await new Promise(f => setTimeout(f, 200 << i)); } }
}
export function building({ P = 'bld/', renderer, sp = false, rooms, v = '', half = false, syo = null }) {
  const G = new T.Group(); G.name = '館'; const st = { ready: false, M: {}, tex: {}, zone: null, n: 0, sh: {} }, fr = new T.Frustum(), pm = new T.Matrix4(), ANI = Math.min(sp ? 4 : 8, renderer.capabilities.getMaxAnisotropy());
  // 置く所：円堂の面 11・玄関・部屋（はじめ・景の間・奥）
  const put = (th, u) => new T.Matrix4().makeRotationY(-th).setPosition(Math.sin(th) * (R + u), 0, -Math.cos(th) * (R + u));
  const OKI = { aki: [], kabe: [], genkan: [], iri: [], ma: [], oku: [] };
  for (let k = 0; k < NF; k++) OKI[k === NF - 1 ? 'kabe' : 'aki'].push({ m: put(Math.PI + k * 2 * HA, 0), h: 8, y: 0 });
  OKI.genkan.push({ m: put(Math.PI, 0), h: 8, y: 0 });
  for (const r of rooms) { const h = r.i; OKI.iri.push({ m: put(r.th, 0), h, y: 0 }); for (let k = 0; k < r.rows; k++) OKI.ma.push({ m: put(r.th, FOY + k * BAY), h, y: FOY + k * BAY }); OKI.oku.push({ m: put(r.th, FOY + r.rows * BAY), h, y: FOY + r.rows * BAY }); }
  if (syo != null) OKI.syoka = [{ m: put(syo, 0), h: rooms.length + 1, y: 0 }];
  const TAMA = { syoka: [0, 3.1, -7.45, 9.4], aki: [0, 6, 7, 11], kabe: [0, 6, 7, 11], genkan: [0, 3.3, -3.5, 5.5], iri: [0, 3.1, -1.5, 5.4], ma: [0, 3.1, -2.8, 5.9], oku: [0, 3.1, -1.5, 5.4] };   // 部品ごとの、入っているかを見る球
  for (const k in OKI) for (const o of OKI[k]) { const [x, y, z, r] = TAMA[k]; o.s = new T.Sphere(new T.Vector3(x, y, z).applyMatrix4(o.m), r); }
  const uG = [], uK = [];
  for (const r of [...rooms, null, 1]) { const a = r === 1 ? SYO : r ? HEYA[r.slug] || HEYA.tsuchi : HIRO, k = a.tomo; uG.push(a.hi.clone(), a.tomoC ? a.tomoC.clone() : L(TOMO[0] * k, TOMO[1] * k, TOMO[2] * k), a.mado.clone(), a.lay.clone()); uK.push(C(a.kabe), C(a.tenj), C(a.jut[0]), C(a.jut[1])); }
  const sd = new T.Vector3(-HI.to[0], YO, -HI.to[1]).normalize();
  const px = (r, g, b) => { const t = new T.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; }, kuro = px(90, 90, 90), siro = px(255, 255, 255), nasi = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); nasi.needsUpdate = true;
  const com = { uG: { value: uG }, uK: { value: uK }, uT: { value: 0 }, uAka: { value: 1 }, uTM: { value: 1 }, uKu: { value: .0065 }, uFog: { value: new T.Color(0x6b5a45) }, uFogD: { value: new T.Vector2(26, 120) }, uSd: { value: sd }, uSc: { value: HI.c.clone() }, uSp: { value: new T.Vector3(HI.to[0], HI.to[1], 1) }, uEw: { value: 1024 }, tF: { value: siro }, tM: { value: nasi }, uMr: { value: new T.Vector3(1, 1, 0) }, uIsi: { value: new T.Vector3(1.06, 1.02, .94) }, uTen: { value: new T.Vector3(.48, .37, .22) }, uAo: { value: new T.Vector4(0, 0, 0, 0) }, uAoE: { value: new T.Vector3(.5, .5, .5) }, uKr: { value: new T.Vector4(-9, 0, 0, 0) }, uKa: { value: new T.Vector4(1, 1, 0, 0) }, uKb: { value: new T.Vector3(1, 1, 1) }, uTu: { value: new T.Vector4(0, 1, 0, 0) }, uMd: { value: new T.Vector4(0, 0, 0, 0) }, uSk: { value: 1 }, uMc: { value: new T.Vector3(1, 1, 1) }, tKo: { value: siro } };
  const img = async (n, o = {}) => { const i = await sakidori(P + n + v) || await createImageBitmap(await toru(P + n + v), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); const t = new T.Texture(i); t.flipY = false; t.wrapS = t.wrapT = o.rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.anisotropy = o.ani || 1; t.minFilter = T.LinearMipmapLinearFilter; if (o.gray) t.format = T.RedFormat; if (o.srgb) t.colorSpace = T.SRGBColorSpace; t.userData.w = i.width; t.needsUpdate = true; t.onUpdate = () => { i.close?.(); t.onUpdate = null; }; return t; };
  const Ne = { hiro: { value: new T.Vector4(6, 6, 6, 6) }, heya: { value: new T.Vector4(6, 6, 6, 6) }, syoka: { value: new T.Vector4(6, 6, 6, 6) } };   // 画の割り戻しの倍率（組ごと。akari.json）
  const mat = (k, n, hiro, syo_ = n === 'syoka') => new T.ShaderMaterial({ name: `館${k}${n}`, vertexShader: VS, fragmentShader: FS0 + FS[k], defines: { TAPS: sp ? 3 : 7 }, toneMapped: false, uniforms: { ...com, tL: { value: kuro }, tE: { value: kuro }, tA: { value: kuro }, tB: { value: kuro }, uNor: { value: new T.Vector4(6, 6, 6, 6) }, uNe: hiro ? Ne.hiro : syo_ ? Ne.syoka : Ne.heya, uHiro: { value: hiro ? 1 : syo_ ? -1 : 0 } } });
  // 形を読む
  async function kata(buf, kumu) {   // kumu：材を並行で組んでから出す（あとから来る書架の間）
    const n = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), B = 4 + n;
    if (J.k.syoka) st.hon = J.k.syoka.hon;
    for (const k in J.k) { if (!OKI[k]) continue;
      const d = J.k[k], g = new T.BufferGeometry(), at = (A, o, s) => new T.BufferAttribute(new A(buf, B + o, d.n * s), s, true), p = at(Int16Array, d.p, 4); g.setAttribute('position', p); g.setAttribute('position4', p); g.setAttribute('muki', at(Int8Array, d.v, 4)); g.setAttribute('moyo', at(Int16Array, d.u, 2)); g.setAttribute('hika', at(Uint16Array, d.l, 2)); g.setIndex(new T.BufferAttribute(new (d.w === 2 ? Uint16Array : Uint32Array)(buf, B + d.x, d.i), 1));
      const O = OKI[k], N = O.length, he = new T.InstancedBufferAttribute(new Float32Array(N * 2), 2); g.setAttribute('heya', he); d.g.forEach(([c, a, m], i) => g.addGroup(a, m, i)); const ms = d.g.map(([c]) => mat(c, k, k === 'aki' || k === 'kabe')), o = new T.InstancedMesh(g, ms, N); o.name = '館_' + k; o.frustumCulled = false; o.matrixAutoUpdate = false; o.count = 0; o.raycast = () => {}; o.userData.kumi = d.g.map(x => x[0]); if (kumu) await kumu(o); st.M[k] = o; G.add(o); }
  }
  // 口（弓形の開き。幅 5 m）ごしに見えるか。上から見た図で確かめる：目から口の両はしへ引いた線のあいだに、その所があるか
  const Dk = 2.62, KUTI = [...rooms.map(r => r.th), Math.PI, ...(syo != null ? [syo] : [])].map(th => ({ x: Math.sin(th), z: -Math.cos(th) }));   // そのあとに玄関・書架の間
  const uv = (f, x, z) => [x * f.x + z * f.z - R, z * f.x - x * f.z];   // その口から奥への距離 u と、横のずれ v
  let naka = -1, cx = 0, cz = 0; const cuv = KUTI.map(() => [0, 0]);
  const mukou = (i, u0, u1) => { const [u, v] = cuv[i]; if (i === naka) return true; if (u > -.02) return false; const a = (u0 - u) / -u, b = (u1 - u) / -u; return Math.min(v + (-Dk - v) * a, v + (-Dk - v) * b) < HALF + .4 && Math.max(v + (Dk - v) * a, v + (Dk - v) * b) > -HALF - .4; };
  const deru = (x0, z0, x1, z1) => { if (naka < 0) return true; const f = KUTI[naka], [u, v] = cuv[naka]; if (u < .02) return true; const q = (x, z) => { const [a, b] = uv(f, x, z); return a > u - .05 ? null : v + (b - v) * u / (u - a); }, a = q(x0, z0), b = q(x1, z1); return a === null || b === null || (Math.min(a, b) < Dk && Math.max(a, b) > -Dk); };   // 部屋の中にいるとき、口の外のその所が見えるか
  st.heya = rooms.map(() => true); const maOn = rooms.map(r => new Array(r.rows).fill(true)), hasi = (th, u, w) => [Math.sin(th) * (R + u) + Math.cos(th) * w, -Math.cos(th) * (R + u) + Math.sin(th) * w];
  const HA_ = Math.PI / NF, kabeW = R * Math.tan(HA_);
  for (let k = 0; k < NF; k++) { const o = OKI[k === NF - 1 ? 'kabe' : 'aki'][k === NF - 1 ? 0 : k], th = Math.PI + k * 2 * HA_; o.f = [...hasi(th, 0, -kabeW), ...hasi(th, 0, kabeW)]; }
  { const o = OKI.genkan[0]; o.r = rooms.length; o.l = 8; } if (syo != null) { const o = OKI.syoka[0]; o.r = rooms.length + 1; o.l = 14.9; } for (const k of ['iri', 'ma', 'oku']) for (const o of OKI[k]) { o.r = o.h; o.l = k === 'ma' ? BAY : 3.2; }
  const KH = KUTI.map((f, i) => { const th = i < rooms.length ? rooms[i].th : i > rooms.length ? syo : Math.PI; return [...hasi(th, 0, -Dk), ...hasi(th, 0, Dk)]; });
  function kutiGosi(cam) {
    const e = cam.matrixWorld.elements; cx = e[12]; cz = e[14]; naka = -1; KUTI.forEach((f, i) => { const q = uv(f, cx, cz); cuv[i][0] = q[0]; cuv[i][1] = q[1]; if (q[0] > -.02 && Math.abs(q[1]) < HALF + .5) naka = i; });
    const soto = naka < 0 && Math.hypot(cx, cz) > R + 1.2;   // 書架の間など、口の外にいる：しぼらない
    const de = KH.map((q, i) => i === naka || soto || deru(...q));
    for (const k in OKI) for (const o of OKI[k]) o.mi = soto || (o.f ? deru(...o.f) : de[o.r] && mukou(o.r, o.y, o.y + o.l));
  }
  const mieru = (i, k) => maOn[i]?.[k] ?? true;   // 部屋 i の k 列目の景の間が、いま見えているか
  // 見えている部品だけを並べる（数が変わったときだけ書きかえる）
  function narabe(cam) {
    kutiGosi(cam); st.heya.fill(false);
    pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); let n = 0;
    for (const k in st.M) { const o = st.M[k], L_ = OKI[k]; let c = 0, key = 0; for (let i = 0; i < L_.length; i++) if (L_[i].mi && fr.intersectsSphere(L_[i].s)) { key = (key * 31 + i + 1) | 0; L_[i].on = true; c++; if (L_[i].r < rooms.length) st.heya[L_[i].r] = true; } else L_[i].on = false; n += c;
      if (o.userData.key !== key || o.count !== c) { let j = 0; const h = o.geometry.attributes.heya; for (const q of L_) if (q.on) { o.setMatrixAt(j, q.m); h.setXY(j, q.h, q.y); j++; } o.count = c; o.visible = c > 0; o.userData.key = key; o.instanceMatrix.needsUpdate = true; h.needsUpdate = true; } }
    let j = 0; rooms.forEach((r, i) => { for (let k = 0; k < r.rows; k++) maOn[i][k] = OKI.ma[j++].on; });
    st.n = n; st.syo = !!OKI.syoka?.[0].on;
  }
  const kake = f => { for (const k in st.M) st.M[k].material.forEach((m, i) => f(m, st.M[k].userData.kumi[i], k)); };
  const KV = '?v=20270101j', bin = async n => { const z = await sakidori(P + n + KV); if (z) return z; const b = await toru(P + n + KV); return new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
  let nori = null;   // 読めた模様と光を、部品 K（無ければ全部）にのせる
  async function yomu() {
    const e = sp ? '_s' : '';
    const kb = bin('kata_a.bin.gz');
    const S = { dairi: img(`dairi${e}.webp`, { rep: 1, ani: ANI }), isi: img('isi_c.webp', { srgb: 1, ani: ANI }), ki: img(`ki${e}.webp`, { rep: 1, ani: ANI, gray: 1 }), koma: img(`koma${e}.webp`, { rep: 1, ani: ANI }) };
    const Lq = Object.fromEntries(Object.keys(OKI).filter(k => k !== 'syoka').map(k => [k, img(`hika_${k}${e}.webp`, { gray: 1, ani: 2 })])), Eq = { hiro: img(`utsu_hiro${e}.webp`), heya: img(`utsu_heya${e}.webp`) }, Fq = img('yuka_kage.webp').catch(() => null), Jq = toru(P + 'akari.json' + v).then(b => b.text()).then(JSON.parse).catch(() => null);
    await kata(await kb);
    const [d, i, w, m, eh, er, kf, J] = await Promise.all([S.dairi, S.isi, S.ki, S.koma, Eq.hiro, Eq.heya, Fq, Jq]);
    nori = K => kake((q, c, k) => { if (K && k !== K) return; const u = q.uniforms; if (c === 0) { u.tA.value = i; u.tB.value = m; } else if (c === 1) u.tA.value = d; else if (c === 2) u.tA.value = w; else if (c === 4) u.tB.value = m; u.tE.value = k === 'aki' || k === 'kabe' ? eh : er; if (J?.nor[k]) u.uNor.value.fromArray(J.nor[k]); }); nori();
    com.uEw.value = eh.userData.w / 2; if (kf) com.tF.value = kf; Object.assign(st.tex, { d, i, w, m, eh, er }); if (J) { st.sh = J.sh; if (J.nor.syoka) st.norS = new T.Vector4().fromArray(J.nor.syoka); for (const k in J.ne) Ne[k].value.fromArray(J.ne[k]); }
    for (const k in Lq) { const t = await Lq[k]; st.tex['L' + k] = t; kake((q, c, n) => { if (n === k) q.uniforms.tL.value = t; }); }
    st.ready = true; return st;
  }
  // 書架の間の形と光（はじめの一枚には写らないので、歩けるようになってから読む）
  async function yomuSyo(kumu) { if (st.tex.es || syo == null) return; const e = sp ? '_s' : ''; const kb = bin('kata_b.bin.gz'), [l, u] = await Promise.all([img(`hika_syoka${e}.webp`, { gray: 1, ani: 2 }), img(`utsu_syoka${e}.webp`)]); await kata(await kb, kumu); st.tex.Lsyoka = l; st.tex.es = u; nori('syoka'); kake((q, c, k) => { if (k === 'syoka') { q.uniforms.tL.value = l; q.uniforms.tE.value = u; } }); }
  return { group: G, st, com, OKI, NS: rooms.length + 1, yomu, yomuSyo, narabe, mieru, kake, uG, uK, sd, Ne };
}
export { KYOTU, UTURI, KIN, TOMO };
