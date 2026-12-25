// 案内の碧（立体・12/24 からの新しい碧）を、three.js の館に入れる橋渡し。
// 形・歩き・表情・服の計算は、碧の部品（aoi3/）のまま。館から渡すのは、立つ所・歩いているか・向き・まわりの明るさ・見る人の場所・隠れる奥行きだけ。
// 描く順：three の描画がすんだ、そのすぐあと（同じ画面に重ねる）。画架・柱・台のうしろに立てば隠れる。
import * as T from 'three';
import { make } from './aoi3/aoi.js?v=12251050';
const { hypot, max, min, exp } = Math;
// 道具の見え方の式（碧の部品がどこかで呼ぶ名前）。館では道具を使わないので、色はそのまま
const IRO = 'uniform int mode;uniform vec3 wv;uniform float xk;vec3 kure(vec3 c){return c;}const vec3 HIC=vec3(1.05,.735,.42);vec3 look(vec3 c,float d,vec2 f){return c;}';
// 館の仕上げ（building.js の agx と同じ曲線）を、白い服の明るさに当てる
const agx = c => {
  const m = (a, v) => a.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  let x = m([[.842479062, .0784336, .079223745], [.042328242, .878468636, .079166127], [.042375655, .0784336, .879142974]], c.map(v => max(v, 0)));
  x = x.map(v => min(1, max(0, (Math.log2(max(v, 1e-10)) + 12.47393) / 16.5))).map(v => { const a = v * v, b = a * a; return 15.5 * b * a - 40.14 * b * v + 31.96 * b - 6.868 * a * v + .4298 * a + .1191 * v - .00232; });
  const l = x[0] * .2126 + x[1] * .7152 + x[2] * .0722; x = x.map(v => l + 1.12 * (max(v, 0) ** 1.12 - l));
  return m([[1.196879005, -.098020881, -.099029744], [-.052896852, 1.15190313, -.098961177], [-.052971636, -.09804345, 1.151073673]], x).map(v => min(1, max(0, v)));
};
export function aoiHasi({ renderer, camera, groundY = () => 0 }) {
  const gl = renderer.getContext(), AO = make(gl, new URL('./aoi3/', import.meta.url).href, IRO), V = (a, b, c) => new T.Vector3(a, b, c); renderer.resetState();
  const iro = [.9, .9, .9]; let hajime = true, saki = null;
  // three は、絵を送るときの旗（上下を返す・透け具合を掛ける）を、送ったあとも残す。そこへ碧の「髪の形と色の表」が届くと、表が上下逆に入り、髪が黒く崩れた（通信の順番しだい・2026-12-25）。
  // 碧の部品が読み終わるまで、three が描くたび・絵を送るたびに、旗を元へ戻す
  const hata = () => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); }; hata();
  for (const k of ['render', 'initTexture']) { const f = renderer[k]; renderer[k] = function (...a) { try { return f.apply(this, a); } finally { if (hajime) hata(); } }; }
  AO.ready.then(() => { hajime = false; renderer.resetState(); });
  const hone = (k, o = [0, 0, 0]) => { const e = AO.H()?.M?.[k]; return e ? V(e[0] * o[0] + e[4] * o[1] + e[8] * o[2] + e[12], e[1] * o[0] + e[5] * o[1] + e[9] * o[2] + e[13], e[2] * o[0] + e[6] * o[1] + e[10] * o[2] + e[14]) : null; };
  return {
    AO, ready: AO.ready, get M() { return AO.H()?.m ?? null; }, hone,
    get kumi() { return hajime; },   // 読みこんでいるあいだは、three の側が、覚えている状態を毎こま捨てる（絵のつけかえが割りこむため）
    /** 碧のまわりの明るさ：E＝碧の顔の向きの面が受ける光（線形の RGB）。館の仕上げを通した「白い服の明るさ」にして渡す */
    hikari(E, dt = 1) { const w = agx(E.map(v => v * .80)), k = 1 - exp(-dt * 4); for (let i = 0; i < 3; i++) iro[i] += (w[i] + (1 - w[i]) * .28 - iro[i]) * k; },
    /** o＝{ x, z, walk, face, far } */
    draw(dt, o) {
      if (!AO.ok) return false; const m = camera.matrixWorld.elements, p = camera.projectionMatrix.elements, y = groundY(o.x, o.z), h = hypot(m[0], m[2]) || 1;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST); gl.colorMask(true, true, true, true); gl.blendEquation(gl.FUNC_ADD);
      // 館の座標（y が上）→ 碧の部品の「景色の側の座標」（X＝x・Y＝−z・高さ＝y）。R は 右・前・上
      AO.draw({ dt, E: [m[12], -m[14], m[13]], R: [m[0], -m[2], m[1], -m[8], m[10], -m[9], m[4], -m[6], m[5]], tn: [1 / p[0], 1 / p[5]], sf: [-p[8], -p[9]], pz: [-p[10], p[14]], rt: [m[0] / h, -m[2] / h, 0], A: [o.x, -o.z, y], walk: !!o.walk, face: o.face, far: o.far ?? .5, tint: iro.slice() });
      renderer.resetState(); return true;
    },
    /** 出なおすとき（遠くへ移ったとき）：ふっと現れる */
    oku(x, z, yaw) { AO.s.al = 0; AO.oku(x, z, yaw); },
    /** 見る先（館の座標）。null で見る人へ。毎こま呼んでよい：同じ所・動いている生き物は、入れものを替えずに、少し遅れてなめらかに追う
        （2026-12-25：毎こま新しい入れもので渡していて、部品が向き直しつづけ、1.1 秒ごとにまばたきをしていた） */
    miru(v, t) {
      if (!v) { saki = null; AO.miru3(null); return; }
      const a = [v.x, v.y, v.z], ima = performance.now() / 1000, dt = saki ? ima - saki.t : 9;
      if (dt > .6 || hypot(a[0] - saki.v[0], a[1] - saki.v[1], a[2] - saki.v[2]) > .6) saki = { p: a.slice() };
      else { const k = 1 - exp(-dt * 7); for (let i = 0; i < 3; i++) saki.p[i] += (a[i] - saki.p[i]) * k; }
      saki.v = a; saki.t = ima; AO.miru3(saki.p, t);
    },
    /** ほほえむ：w＝強さ・d＝秒。続けて頼むあいだは、口もとの左右のずれを変えない */
    emi(w, d) { const k = AO.ky, sa = k.n === 'smile' ? k.sa : null; AO.kao('smile', w, d); if (sa != null) k.sa = sa; },
    sasu(v) { AO.sasu([v.x, v.y, v.z]); },
    /** 生き物が指にとまる：p＝生き物の場所を返す式、T＝とまるまでの秒 */
    tomaru(p, T_ = 3) { if (!p) { AO.cho(null); return; } let la = [0, 1.4, 0]; AO.cho({ T: T_, kizuku: min(1.2, T_ * .3), p: () => { const v = p(); if (v) la = [v.x, v.y, v.z]; return la; } }); },
    yubi() { return hone('rightIndexDistal'); }, atama() { return hone('head', [0, .08, 0]); },
  };
}
