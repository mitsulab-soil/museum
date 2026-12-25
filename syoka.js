// 書架の間（写実）：書架にならぶ本・見せて並べる表紙・机の上のひらいた本・題の札。
// 建物（書架・机・はしご・灯り・床・天井）と、本が受ける光は building.js（部品 syoka）。光は、棚の一段ごとに計算した画から引く。
import * as T from 'three';
import { KYOTU, UTURI } from './building.js?v=20261225a';
const { PI, cos, sin, abs, min, max, floor, round } = Math, MIN = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';

// 背の題：実在する本の名だけ
const DAI = ['万葉集', '古今和歌集', '枕草子', '方丈記', '徒然草', '源氏物語', '土佐日記', '更級日記', '今昔物語集', '梁塵秘抄', '山家集', '新古今和歌集', 'おくのほそ道', '猿蓑', '北越雪譜', '雪華図説', '和漢三才図会', '大和本草', '本草綱目', '本草図譜', '草木図説', '農業全書', '日本永代蔵', '江戸名所図会', '東都歳時記', '日本山海名産図会', '養生訓', '花譜', '菜譜', '画本虫撰', '訓蒙図彙', '千虫譜', '蘭学事始', '解体新書', '天工開物', '山海経', '詩経', '論語', '荘子', '種の起原', '昆虫記', '博物誌', '遠野物語', '武蔵野', '草枕', '春と修羅', '風土記', '日本書紀', '古事記', '竹取物語', '伊勢物語', '百人一首', '雨月物語', '蕪村句集', '一茶発句集', '歳時記'];
const HIKA = `
uniform sampler2D tL; uniform vec4 uNor; uniform vec3 uG4[4];
vec3 hika(vec2 u) { vec2 q = clamp(u, .0006, .9994) * .5; vec4 s = vec4(texture2D(tL, q).r, texture2D(tL, q + vec2(.5, 0.)).r, texture2D(tL, q + vec2(0., .5)).r, texture2D(tL, q + vec2(.5)).r); s = s * s * uNor; s += .011 * exp(-s * 45.); return s.x * uG4[0] + s.y * uG4[1] + s.z * uG4[2] + s.w * uG4[3]; }
vec3 utu(vec3 r, float ro) { return miru(normalize(r), dan(ro), uG4[0], uG4[1], uG4[2], uG4[3]); }`;
const VSB = `
attribute vec4 ba, bs, bl; attribute vec3 bc; attribute vec3 bk;   // ba：背の下のまん中と傾き、bs：幅・高さ・奥行き・乱れ、bl：光の画の場所と、上へ 1 m の動き、bc：地の色、bk：作り・題・金か墨か
uniform vec2 uMuki; varying vec3 vW, vQ, vC, vNl; varying vec2 vL; flat varying vec3 vK; flat varying vec4 vS;
void main() { vec3 q = position; vec2 p = vec2(q.x * bs.x, q.y * bs.y); float a = ba.w, e = sign(a) * bs.x * .5; if (abs(a) > .001) { float c = cos(a), s = sin(a); p = vec2(e + (p.x - e) * c + p.y * s, -(p.x - e) * s + p.y * c); }
  vec3 A = vec3(uMuki.x, 0., uMuki.y), N = vec3(-uMuki.y, 0., uMuki.x), P = ba.xyz + A * p.x + vec3(0., p.y, 0.) + N * q.z * bs.z; vec4 w = modelMatrix * vec4(P, 1.); vW = w.xyz; vQ = q; vC = bc; vK = bk; vS = bs; vNl = normal; vL = bl.xy + bl.zw * p.y; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FSB = `
uniform sampler2D tDai; uniform vec2 uMuki; uniform mat3 uNai; varying vec3 vW, vQ, vC, vNl; varying vec2 vL; flat varying vec3 vK; flat varying vec4 vS;
${KYOTU}${UTURI}${HIKA}
float dai(vec2 p, float k) { vec2 u = (vec2(mod(k, 14.), floor(k / 14.)) + clamp(p, .02, .98)) / vec2(14., 4.); return texture2D(tDai, vec2(u.x, u.y)).r; }
void main() {
  float x = vQ.x, y = vQ.y * vS.y, w = vS.x, h = vS.y, r = vS.w, me = 0., ro = .55, ao = 1.; vec3 A = vec3(uMuki.x, 0., uMuki.y), N = vec3(-uMuki.y, 0., uMuki.x), n = N, c = vC; vec2 g = vec2(x * w, y);
  float mu = mura(g * vec2(38., 17.) + r * 31.), fi = vn(g * 900.) * .5 + vn(g * 410. + r * 7.) * .5;
  c = mix(c, vec3(dot(c, vec3(.3, .6, .1))) * vec3(1.14, .98, .76), .24 + .24 * fract(r * 43.)) * mix(.84, 1.08, fract(r * 17.));   // 年を経た革と布の色。一冊ずつ、やけ方がちがう
  if (vNl.z > .5) {   // 背
    n = normalize(N + A * x * 1.15); ao = .42 + .58 * smoothstep(.5, .36, abs(x)); float kd = floor(vK.x + .5), e = min(y, h - y), nb = 0., ki = 0., fw = fwidth(y) * .75 + 1e-5;
    c *= mix(.80, 1.14, mu) * mix(.93, 1.05, fi); float su = smoothstep(.012, .0, e) * smoothstep(.35, .75, mu) + smoothstep(.40, .5, abs(x)) * smoothstep(.45, .8, mu) * .6; c = mix(c, c * 1.5 + vec3(.05, .034, .020), su * .55);
    if (kd < .5) { ki = smoothstep(.0012 + fw, .0012 - fw, abs(e - .017)) + smoothstep(.0006 + fw, .0006 - fw, abs(e - .021)); ro = .72; }
    else if (kd < 1.5) { for (int i = 0; i < 5; i++) { float yb = h * (.115 + .19 * float(i)), d = (y - yb) / .0042; nb += -d * 1.9 * exp(-d * d) ; ki += smoothstep(.0005 + fw, .0005 - fw, abs(abs(y - yb) - .0085)) * .8; } c = mix(c, c * .72, clamp(-nb, 0., 1.) * .5); ro = .42; float yl = (y - h * .59) / (h * .15); if (abs(yl) < .5) { float fy = fwidth(yl); c = mix(vec3(.070, .017, .012), vec3(.020, .026, .021), step(.5, fract(r * 7.))) * mix(.75, 1.2, mu); ki = max(ki, smoothstep(.035 + fy, .035 - fy, abs(abs(yl) - .41)) * .8); } }
    else if (kd < 2.5) { float yl = abs(y - h * .72), hl = h * .17; if (yl < hl && abs(x) < .40) { c = vec3(.56, .48, .345) * mix(.86, 1.05, mu); ro = .85; } }
    else ro = .8;
    // 題（縦書き）
    float hd = h * (kd > .5 && kd < 1.5 ? .135 : .30), wd = min(w * .74, hd * .25), yc = h * (kd > .5 && kd < 1.5 ? .59 : .72); hd = min(hd, wd * 4.); vec2 q = vec2(g.x / wd + .5, .5 - (y - yc) / hd); if (vK.y > -.5 && q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { float t = smoothstep(.35, .65, dai(q, vK.y)); if (vK.z > .5) ki = max(ki, t); else c = mix(c, vec3(.035, .028, .024), t * .9); }
    ki = clamp(ki, 0., 1.) * mix(1., .35, smoothstep(.55, .85, mu)); c = mix(c, vec3(.72, .49, .19), ki); me = ki; ro = mix(ro, .34, ki); n = normalize(n + vec3(0., nb * .55, 0.) + (fi - .5) * .10 * (1. - ki)); }
  else if (vNl.y > .5) { float s = abs(x) * w; bool hy = w * .5 - s < .0028; n = vec3(0., 1., 0.); if (!hy) { c = vec3(.60, .50, .35) * (.80 + .22 * h1(floor(x * w * 5200.) + r * 9.)); ao = .75 + .25 * smoothstep(-1., -.8, vQ.z); ro = .9; } else c *= 1.1; ao *= .8; }
  else { n = A * sign(vNl.x); ao = .34 + .3 * smoothstep(-.25, 0., vQ.z); c *= mix(.85, 1.1, mu); ro = .6; }
  vec3 v = normalize(cameraPosition - vW), nw = normalize(mat3(uNai) * n), E = hika(vL) * ao, rl = reflect(-v, nw) * uNai; float a = pow(1. - clamp(dot(v, nw), 0., 1.), 5.); vec3 q = utu(rl, ro) * mix(.35, 1., ao);
  dasu(mix(c * E + q * (.035 + .4 * a * (1. - ro)) * min(1., dot(E, vec3(2.))), c * (q + E * .55), me), 1.); }`;
// 表紙：布張りの板に、箔の題（画は coverTex）。ひらいた本も同じ材
const VSH = `varying vec3 vW, vN; varying vec2 vU, vL; uniform vec2 uLa, uLb, uLc; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vU = uv; vL = uLa + uv.x * uLb + uv.y * uLc; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FSH = `
uniform sampler2D map; uniform mat3 uNai; uniform float uKami; varying vec3 vW, vN; varying vec2 vU, vL; ${KYOTU}${UTURI}${HIKA}
void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW), c = texture2D(map, vU).rgb, E = hika(vL); float s = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)), k = uKami > .5 ? 0. : smoothstep(.10, .24, s) * smoothstep(.16, .34, c.r), f = vn(vU * vec2(700., 920.)) * .5 + vn(vU * vec2(310., 400.)) * .5; c *= mix(.93, 1.06, f); n = normalize(n + (f - .5) * .06 * (1. - k)); float a = pow(1. - clamp(dot(v, n), 0., 1.), 5.); vec3 q = utu(reflect(-v, n) * uNai, mix(.62, .33, k)); dasu(c * E * (1. - k * .35) + q * mix(vec3(.03 + .3 * a), c * 1.3, k), 1.); }`;

export function syokaMono({ B, THREE = T, th, sp = false }) {
  const g = new T.Group(), H = B.st.hon || [], tex = B.st.tex, i4 = B.NS * 4, U = { ...B.com, tE: { value: tex.es }, uNe: B.Ne.syoka, tL: { value: tex.Lsyoka }, uNor: { value: B.st.norS }, uG4: { value: B.uG.slice(i4, i4 + 4) }, uNai: { value: new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(-th)) }, uHiro: { value: 0 } };
  let seed = 20261225; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[floor(R() * a.length)];
  // 題の画：14×4 に一つずつ、縦書き
  const cv = document.createElement('canvas'); cv.width = 1792; cv.height = 2048; { const q = cv.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, cv.width, cv.height); q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; DAI.forEach((s, k) => { const x = (k % 14 + .5) * 128, y0 = floor(k / 14) * 512, z = min(112, 470 / s.length); q.font = `600 ${z}px ${MIN}`; [...s].forEach((c, j) => q.fillText(c, x, y0 + 256 + (j - (s.length - 1) / 2) * z * 1.04)); }); }
  const tDai = new T.CanvasTexture(cv); tDai.flipY = false; tDai.anisotropy = 4; tDai.generateMipmaps = true; tDai.minFilter = T.LinearMipmapLinearFilter;
  // 本をならべる
  const IRO = [[.22, .115, .052], [.082, .042, .024], [.15, .032, .022], [.034, .062, .040], [.030, .044, .080], [.024, .021, .020], [.47, .40, .28], [.125, .112, .050], [.23, .215, .18], [.30, .19, .070], [.045, .068, .115], [.19, .075, .040], [.105, .060, .034], [.060, .082, .075]];
  const N = [[], [], []]; const muki = [[0, -1], [0, 1], [1, 0]];
  for (const h of H) if (h[0] === 0) { const [, x, y, z, ax, , az, , bh, , u0, v0, u1, v1, u2, v2] = h, L = Math.hypot(ax, az), a = [ax / L, az / L], f = abs(a[0]) > .5 ? 2 : a[1] < 0 ? 0 : 1, uy = [(u2 - u0) / bh, (v2 - v0) / bh]; let s = .004 + R() * .012; const hi = y < 2.1 ? [.255, .318] : [.205, .30];
    const oku = (q, w, hh, d, c, k, t, m, lean = 0, zz = 0) => { const p = q / L; N[f].push([x + a[0] * q - a[1] * zz, y, z + a[1] * q + a[0] * zz, lean, w, hh, d, R(), u0 + (u1 - u0) * p, v0 + (v1 - v0) * p, uy[0], uy[1], ...c, k, t, m]); };
    while (s < L - .022) { const k = R() < .34 ? 1 : R() < .42 ? 0 : R() < .55 ? 2 : 3, c = pick(IRO).map(q => q * (.82 + R() * .36)), t = floor(R() * DAI.length), kin = k === 1 || (k === 0 && c[0] + c[1] + c[2] < .42) ? 1 : 0, w0 = (.024 + R() * R() * .040) * (sp ? 1.18 : 1), h0 = hi[0] + R() * (hi[1] - hi[0]), d0 = .15 + R() * .07, n = R() < .42 ? 3 + floor(R() * 7) : 1, z0 = -.004 - R() * .014;
      for (let j = 0; j < n && s + w0 < L - .004; j++) { const w = n > 1 ? w0 * (.92 + R() * .16) : w0; oku(s + w / 2, w * .985, h0 + (n > 1 ? (R() - .5) * .0016 : 0), d0, c, k, k === 3 ? -1 : t, kin, 0, z0 + (R() - .5) * (n > 1 ? .003 : .008)); s += w; }
      const nokori = L - s; if (nokori < .17 && nokori > .07 && R() < .7) { const w = .026 + R() * .012, hh = hi[0] + R() * .03, a_ = -Math.asin(min(.34, (nokori - w * 1.1) / hh * .72)); oku(s + w / 2 + hh * sin(-a_) + .001, w, hh, .17, pick(IRO), 0, floor(R() * DAI.length), 1, a_, -.012); break; } if (R() < .035) s += .05 + R() * .07; } }
  const box = () => { const p = [], n = [], i = [], men = (a, b, c, d, m) => { const k = p.length / 3; for (const q of [a, b, c, d]) { p.push(...q); n.push(...m); } i.push(k, k + 1, k + 2, k, k + 2, k + 3); }; men([-.5, 0, 0], [.5, 0, 0], [.5, 1, 0], [-.5, 1, 0], [0, 0, 1]); men([-.5, 1, 0], [.5, 1, 0], [.5, 1, -1], [-.5, 1, -1], [0, 1, 0]); men([.5, 0, 0], [.5, 0, -1], [.5, 1, -1], [.5, 1, 0], [1, 0, 0]); men([-.5, 0, -1], [-.5, 0, 0], [-.5, 1, 0], [-.5, 1, -1], [-1, 0, 0]); return [new T.Float32BufferAttribute(p, 3), new T.Float32BufferAttribute(n, 3), i]; }, [bp, bn, bi] = box();
  const hon = N.map((l, f) => { const q = new T.InstancedBufferGeometry(); q.setAttribute('position', bp); q.setAttribute('normal', bn); q.setIndex(bi); q.instanceCount = l.length; const at = (nm, o, s) => { const d = new Float32Array(l.length * s); l.forEach((e, i) => { for (let k = 0; k < s; k++) d[i * s + k] = e[o + k]; }); q.setAttribute(nm, new T.InstancedBufferAttribute(d, s)); }; at('ba', 0, 4); at('bs', 4, 4); at('bl', 8, 4); at('bc', 12, 3); at('bk', 15, 3);
    const m = new T.Mesh(q, new T.ShaderMaterial({ name: '本' + f, vertexShader: VSB, fragmentShader: FSB, toneMapped: false, side: T.DoubleSide, uniforms: { ...U, tDai: { value: tDai }, uMuki: { value: new T.Vector2(...muki[f]) } } })); const bx = new T.Box3(); for (const e of l) bx.expandByPoint(new T.Vector3(e[0], e[1], e[2])).expandByPoint(new T.Vector3(e[0], e[1] + .33, e[2])); q.boundingBox = bx; q.boundingSphere = bx.getBoundingSphere(new T.Sphere()); q.boundingSphere.radius += .3; m.raycast = () => {}; g.add(m); return m; });
  // 表紙の材（h＝光の画のしるしの行）
  const hyousi = (h, map, kami = 0) => new T.ShaderMaterial({ name: '表紙', vertexShader: VSH, fragmentShader: FSH, toneMapped: false, uniforms: { ...U, map: { value: map }, uKami: { value: kami }, uLa: { value: new T.Vector2(h[10], h[11]) }, uLb: { value: new T.Vector2(h[12] - h[10], h[13] - h[11]) }, uLc: { value: new T.Vector2(h[14] - h[10], h[15] - h[11]) } } });
  return { group: g, hon, hyousi, HY: H.filter(h => h[0] === 1), HIRA: H.find(h => h[0] === 2), kazu: N.map(l => l.length) };
}
