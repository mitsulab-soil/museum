// © mitsulab. 館の案内：こびっとの碧（2026-12-28 本人「人とのインターフェイスはこびっとに統一して」）。
// 行き先・話す中身・声は、館の側（museum.js の aoiTick・SP）のまま。ここは、体の形と動きだけを受けもつ。aoi_hasi.js（写実の碧）と同じ口を持つ。
// 形＝aoi.bin（mitsulab.jp の町のこびっとと同じ形。頂点 14 byte：場所 int16×3・面の向き int8×3・部位・色 uint8×4）
import * as T from "three";
const { sin, cos, abs, min, max, atan2, hypot, exp, PI } = Math, TAU = PI * 2, D = PI / 180, wrap = a => atan2(sin(a), cos(a)), clamp = (v, a, b) => min(b, max(a, v));
const SE = innerWidth < innerHeight * .8 ? .44 : .50, TAKASA = 23, U = SE / TAKASA;   // 背の高さ（m）
const NA = ["head", "body", "armL", "armR", "legL", "legR"], JIKU = [[.5, 12, 1], [.5, 5, .5], [-3.5, 11.4, .5], [4.5, 11.4, .5], [-1, 5, .5], [2, 5, .5]];   // 部位と、回る軸
async function katachi() {
  let b = await (await fetch(new URL("aoi.bin?v=1", import.meta.url))).arrayBuffer(); const h = new Uint8Array(b, 0, 2);
  if (h[0] === 31 && h[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const v = new DataView(b), n = v.getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), [s, c] = J.g.ko, o = 4 + n + s * 56, Q = NA.map(() => ({ p: [], n: [], c: [], i: [] }));
  for (let q = 0; q < c; q++) { const g = Q[v.getInt8(o + q * 56 + 9)], k = g.p.length / 3, a = JIKU[Q.indexOf(g)]; for (let i = 0; i < 4; i++) { const e = o + q * 56 + i * 14; for (let j = 0; j < 3; j++) { g.p.push(v.getInt16(e + j * 2, true) / 100 - a[j]); g.n.push(v.getInt8(e + 6 + j) / 127); g.c.push((v.getUint8(e + 10 + j) / 255) ** 2.2); } } { const e = (a, b, j) => g.p[(k + a) * 3 + j] - g.p[(k + b) * 3 + j], m = [0, 1, 2].reduce((s, j) => s + g.n[k * 3 + j] * (e(1, 0, (j + 1) % 3) * e(2, 0, (j + 2) % 3) - e(1, 0, (j + 2) % 3) * e(2, 0, (j + 1) % 3)), 0); g.i.push(...(m > 0 ? [k, k + 1, k + 2, k, k + 2, k + 3] : [k, k + 2, k + 1, k, k + 3, k + 2])); } /* 面の表をそろえる */ }
  return Q.map(q => { const g = new T.BufferGeometry(); for (const [k, a] of [["position", q.p], ["normal", q.n], ["color", q.c]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); g.setIndex(q.i); return g; });
}
export function aoiHasi({ groundY = () => 0 }) {
  const root = new T.Group(), naka = new T.Group(), ue = new T.Group(), B = {}, M = { pos: new T.Vector3(), yaw: 0, k: 0, calm: 0 }, AO = { ok: false, s: { al: 0 } };
  root.add(naka); naka.add(ue); naka.scale.setScalar(U); let t = 0, ph = 0, act = "", aT = 0, hanasi = null, me = null, to = null, sa = null, S = { mz: 0, le: 0, hy: 0, hp: 0, sw: 0 };
  const kage = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(12,8,4,.8)"); g.addColorStop(.45, "rgba(12,8,4,.4)"); g.addColorStop(1, "rgba(12,8,4,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const m = new T.Mesh(new T.PlaneGeometry(SE * .95, SE * .8), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -PI / 2; m.position.y = .006; m.renderOrder = 2; root.add(m); return m; })();
  // 踏み台（木。板三枚と脚。角はわずかに傾ける）
  const DAI = SE < .46 ? .68 : .66, dai = new T.Group(), ki = new T.MeshStandardMaterial({ color: 0x5a3c26, roughness: .7, envMapIntensity: .8 }), ita = (w, h, d, x, y, z, r = 0) => { const m = new T.Mesh(new T.BoxGeometry(w > .1 ? w * .74 : w * .8, h * (h > .1 ? 1 : .8), d * .78), ki); m.position.set(x * .74, y, z * .78); m.rotation.z = r; dai.add(m); };
  ita(.46, .035, .34, 0, DAI - .018, 0, .006); ita(.42, .032, .17, .004, DAI * .66, .22, -.008); ita(.42, .032, .17, -.003, DAI * .33, .36, .006); for (const x of [-.19, .19]) { ita(.035, DAI - .03, .30, x, (DAI - .03) / 2, 0, x * .12); ita(.034, DAI * .66 - .02, .15, x, (DAI * .66 - .02) / 2, .225, x * .1); ita(.034, DAI * .33 - .02, .14, x, (DAI * .33 - .02) / 2, .36, x * .1); } ita(.36, .05, .03, 0, DAI * .72, -.12);
  dai.visible = false; root.add(dai); let nose = 0, noru = 0;
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, envMapIntensity: .9 }), suru = (a, s) => { act = a; aT = s; };
  Object.assign(M, { speak(o) { hanasi = { t: 0, o }; }, stopSpeaking() { hanasi = null; }, place() {}, drive() {}, faceTo() {}, lookAt() {}, point() {}, express() {}, update() {} });
  const ready = katachi().then(G => { G.forEach((g, i) => { const m = B[NA[i]] = new T.Mesh(g, mat); m.position.set(...JIKU[i]); m.rotation.order = "YZX"; m.userData = { r: [0, 0, 0], w: [0, 0, 0] }; m.frustumCulled = false; (i > 3 ? naka : ue).add(m); }); AO.ok = true; });
  const atama = () => new T.Vector3(0, SE + .02 + noru * DAI, .02).applyMatrix4(root.matrixWorld);
  function pose(dt, aruku) {
    for (const n of NA) B[n].userData.w = [0, 0, 0]; const r = (n, x = 0, y = 0, z = 0) => { B[n].userData.w = [x * D, z * D, -y * D]; }, b = sin(t * PI * .9); let mz = .16 * b, le = 0, k = 14;
    if (hanasi) { hanasi.t += dt; if (hanasi.t > (hanasi.o?.dur || 3)) hanasi = null; }
    if (aruku > .03) { const A = sin(ph * TAU), w = min(1, aruku * 1.6); k = 40; r("legL", -46 * A * w); r("legR", 46 * A * w); r("armL", 44 * A * w - 6, 8); r("armR", -44 * A * w - 6, -8); mz = 1.1 * abs(cos(ph * TAU)) * w; le = 6 * w; r("head", -3, -3 * A, 2 * A); }
    else {
      r("armL", 2, 4 + b); r("armR", 2, -4 - b); r("head", 0, 2 * b);
      if (hanasi) { const g = sin(hanasi.t * 2.1), h = sin(hanasi.t * 5.3); r("armR", -34 - 14 * g, -16); r("armL", -10 + 6 * g, 10); r("head", -4 + 3.5 * h, 4 * g, 3 * g); mz = .35 * abs(h); }
      if (act === "sasu") { r("armR", -96, -24); r("head", -16, 5); }
      else if (act === "ureshii") { const j = abs(sin(t * PI * 1.9)); r("armL", 0, 150 * j); r("armR", 0, -150 * j); r("head", -8 * j); mz = 3.2 * j; }
      else if (sa) { r("armL", -14, 150); r("armR", -14, -150); r("head", -26); }   // 生き物が来る：両手をひろげて、頭の上にとまってもらう
    }
    if ((aT -= dt) <= 0) act = ""; const f = 1 - exp(-dt * k), ease = 1 - exp(-dt * 6);
    let hy = 0, hp = 0; const e = to || me; if (e && aruku < .1) { const dx = e.x - root.getWorldPosition(_p).x, dz = e.z - _p.z; hy = clamp(wrap(atan2(dx, dz) - M.yaw), -.95, .95); hp = -clamp(atan2(e.y - _p.y - SE * .75, max(.4, hypot(dx, dz))), -.3, .62); }
    S.hy += (hy - S.hy) * ease; S.hp += (hp - S.hp) * ease;
    for (const n of NA) { const u = B[n].userData; for (let i = 0; i < 3; i++) u.r[i] += (u.w[i] - u.r[i]) * f; B[n].rotation.set(u.r[0] + (n === "head" ? S.hp : 0), u.r[1] + (n === "head" ? S.hy : 0), u.r[2]); }
    S.mz += (mz - S.mz) * f; S.le += (le * D - S.le) * f; noru += ((nose ? 1 : 0) - noru) * (1 - exp(-dt * 7)); if (abs(noru - (nose ? 1 : 0)) < .003) noru = nose ? 1 : 0; dai.visible = noru > .02; dai.scale.setScalar(min(1, noru * 2.2)); dai.rotation.y = 0; const uk = noru * DAI + (nose ? 1 : .3) * sin(noru * PI) * .10; kage.position.y = noru > .5 ? noru * DAI + .004 : .006; kage.scale.setScalar(noru > .5 ? .5 : 1); naka.position.y = S.mz * U + uk; ue.rotation.x = S.le; root.rotation.y = M.yaw; kage.material.opacity = 1 - clamp(S.mz / 7, 0, .5);
  }
  const _p = new T.Vector3();
  return {
    AO, ready, root, M, kumi: false, takasa: SE, hikari() {}, hone: atama, yubi: atama, atama,
    /** 館が描いたあとに、毎こま呼ばれる。つぎのこまの形を決める */
    draw(dt, o) {
      if (!AO.ok) return false; dt = min(dt, .05); t += dt; const v = hypot(o.x - M.pos.x, o.z - M.pos.z) / max(dt, 1e-3), aruku = v > 6 ? 0 : v; M.pos.set(o.x, groundY(o.x, o.z), o.z);
      S.sw += (aruku - S.sw) * (1 - exp(-dt * 9)); M.k = min(1, S.sw); ph += S.sw * dt / (SE * .95); if (o.face != null) M.yaw += clamp(wrap(o.face - M.yaw) * (1 - exp(-dt * 6)), -5 * dt, 5 * dt);
      AO.s.al = min(1, AO.s.al + dt / .3); root.scale.setScalar(.6 + .4 * AO.s.al); pose(dt, S.sw); return true;
    },
    oku(x, z, yaw) { M.pos.set(x, groundY(x, z), z); M.yaw = yaw; AO.s.al = 0; S.sw = 0; },
    miru(v) { to = v ? (to || new T.Vector3()).copy(v) : null; clearTimeout(this._m); if (v) this._m = setTimeout(() => { to = null; }, 400); },   // 頼まれなくなったら、見る人へ戻る
    dai(v) { nose = v; }, hito(v) { me = v; }, emi(w) { if (w > .95) suru("ureshii", 1.5); }, sasu() { suru("sasu", 2.6); }, tomaru(p) { sa = p; },
  };
}
