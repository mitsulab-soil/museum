// © mitsulab. 森羅博物館のこびっと「タネ」。見る人より先に駆けていき、絵の下の手すりに跳びのって、見る前のひとことを一つだけ言う。
// 形＝tane.bin.gz（mitsulab.jp の「こびっとのいる町」と同じ形）。動きの角度も同じ式。館からは、目の場所と行き先だけを読む（館の動きには手を出さない）。
import * as T from "three";
import { HIRO, IRI, KEI, OSU } from "./kotoba.js?v=20261228a";
const TATE = innerWidth < innerHeight * .8, SE = TATE ? .38 : .46, TESURI = 1.171, MAE = .125, DAI = .882;   // 背の高さ・手すりの上・壁からの出・広間の台の上（m）
const { sin, cos, abs, min, max, hypot, atan2, sign, PI } = Math, TAU = PI * 2, D = PI / 180, clamp = (v, a, b) => min(b, max(a, v)), wrap = a => atan2(sin(a), cos(a));
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

async function katachi() {
  let b = await (await fetch(new URL("tane.bin.gz?v=20261227a", import.meta.url))).arrayBuffer(); const h = new Uint8Array(b, 0, 2);
  if (h[0] === 31 && h[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), M = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  let o = 4 + n; for (const p of J.parts) {
    const a = new Int8Array(b, o, p.v * 8), u = new Uint8Array(b, o, p.v * 8), P = new Float32Array(p.v * 3), N = new Float32Array(p.v * 3), C = new Float32Array(p.v * 3);
    for (let i = 0; i < p.v; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = a[i * 8 + k] - p.p[k]; N[i * 3 + k] = M[u[i * 8 + 3]][k]; C[i * 3 + k] = (u[i * 8 + 4 + k] / 255) ** 2.2; }
    o += p.v * 8; const g = p.g = new T.BufferGeometry(); g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(o, o + p.i * 2)), 1)); o += p.i * 2;
    g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("color", new T.BufferAttribute(C, 3));
  }
  return J;
}
const boke = (() => { let t; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(12,8,4,.86)"); g.addColorStop(.45, "rgba(12,8,4,.46)"); g.addColorStop(1, "rgba(12,8,4,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return t = new T.CanvasTexture(c); }; })();

export async function createKobit({ scene, camera, renderer, me, bays, W, region, getRM = () => false, get }) {
  const J = await katachi(), U = SE / 17, root = new T.Group(), naka = new T.Group(), ue = new T.Group(), Q = {};
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, envMapIntensity: .9 });
  root.add(naka); naka.add(ue); naka.scale.setScalar(U); naka.rotation.order = ue.rotation.order = "YZX"; root.visible = false;
  for (const p of J.parts) { const m = new T.Mesh(p.g, mat); m.position.set(p.x, p.p[1], p.p[2]); m.rotation.order = "YZX"; m.userData = { r: [0, 0, 0], w: [0, 0, 0] }; (p.n.startsWith("leg") ? naka : ue).add(m); Q[p.n] = m; }
  const kage = (w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: boke(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.visible = false; m.renderOrder = 2; scene.add(m); return m; };
  const yuka = kage(1, 1), kabe = kage(1, 1); yuka.rotation.x = -PI / 2;   // 足もとの影・うしろの壁の影
  try { await renderer.compileAsync(root, camera, scene); } catch (e) {}
  scene.add(root);

  // ---- 吹き出し
  const F = document.createElement("div"); F.id = "kobitFuki"; F.innerHTML = "<b></b><span></span>"; document.body.append(F); let nanotta = false, fT = 0, fw = 0, fh = 0, gT = 0, gR = null, gF = null;
  const iu = (s, sec = 4.6) => { F.querySelector("b").textContent = nanotta ? "" : "こびっとの タネ"; nanotta = true; const semai = !!ima?.rail && innerWidth < 700; F.querySelector("span").textContent = semai ? s.replace(/([？！])\n/, "$1　").replace("\n", "") : s; F.style.fontSize = semai && s.length > 18 && !document.body.classList.contains("big") ? "15.5px" : ""; F.classList.toggle("yoko", semai); F.style.transform = "none"; F.classList.toggle("tate", !!ima?.rail && innerWidth > 699); fw = F.offsetWidth; fh = F.offsetHeight; gT = 0; fT = sec; oku(0); F.classList.add("on"); document.body.classList.toggle("taneIu", F.classList.contains("yoko")); };
  const damaru = () => { fT = 0; F.classList.remove("on"); document.body.classList.remove("taneIu"); };
  const q = V(), utsu = (x, y, z) => { q.set(x, y, z).project(camera); return { x: (q.x + 1) / 2 * innerWidth, y: (1 - q.y) / 2 * innerHeight, ok: q.z < 1 && q.z > -1 }; };
  function oku(dt) {
    const P = root.position, a = utsu(P.x, P.y, P.z), b = utsu(P.x, P.y + SE, P.z); if (!a.ok) { damaru(); return; }
    if ((gT -= dt) <= 0) { gT = .25; const g = document.getElementById("guide"), k = document.getElementById("askLine"), e = g && !g.hidden && g.getClientRects().length ? g : k?.getClientRects().length ? k : null; gR = e?.getBoundingClientRect() ?? null; gF = document.getElementById("guideFold")?.getBoundingClientRect() ?? null; }
    // 線は、いつもタネの上（下）に立つ。広い画面の絵の前では、額と額のあいだに縦書きで。狭い画面では、手すりの下に横書きで
    if (F.classList.contains("tate")) { F.classList.remove("sita", "hid"); F.style.transform = `translate(${(a.x - fw / 2).toFixed(1)}px,${max(8, b.y - fh - 6).toFixed(1)}px)`; return; }
    if (F.classList.contains("yoko")) {   // 狭い画面：手すりと字幕のあいだに、一行で
      const x = clamp(a.x - fw * .6, 10, max(10, innerWidth - fw - 10)), ue = gR && gR.width && a.y + 4 + fh > gR.top + 3; F.classList.toggle("ue", !!ue); F.classList.remove("sita", "hid");
      F.style.setProperty("--k", clamp(a.x - x, 2, fw - 4).toFixed(1) + "px"); F.style.transform = `translate(${x.toFixed(1)}px,${(ue ? b.y - fh - 4 : a.y + 4).toFixed(1)}px)`; return;
    }
    let sita = !!ima?.rail, y = sita ? a.y + 6 : b.y - fh - 6, hid = ima?.rail ? ima.muki < 0 : false; if (!hid && a.x + fw > innerWidth - 10) hid = true; else if (hid && a.x - fw < 10) hid = false;
    let x = hid ? a.x - fw : a.x; if (!hid && x + fw > innerWidth - 6) x = innerWidth - fw - 6;
    const ataru = r => r && r.width && y + fh - 12 > r.top + 4 && x < r.right && x + fw > r.left; if (sita && (y + fh > innerHeight - 8 || ataru(gR) || ataru(gF))) { sita = false; y = b.y - fh - 6; }
    F.classList.toggle("sita", sita); F.classList.toggle("hid", hid); F.style.transform = `translate(${x.toFixed(1)}px,${max(8, y).toFixed(1)}px)`;
  }

  // ---- 体の動き（町のこびっとと同じ角度の式）
  let act = "tatsu", aT = 0, ph = 0, yaw = 0, myaw = 0, S = { mz: 0, uz: 0, le: 0, sq: 0 };
  function pose(dt, t) {
    for (const n in Q) Q[n].userData.w = [0, 0, 0]; const r = (n, x = 0, y = 0, z = 0) => { Q[n].userData.w = [x * D, z * D, -y * D]; }, b2 = sin(t * PI); let mz = 0, uz = 0, le = 0, k = 16, sq = 0;
    if (act === "hashiru") { k = 60; const A = sin(ph * TAU), B = abs(cos(ph * TAU)); r("legL", -56 * A); r("legR", 56 * A); r("armL", 62 * A - 14, 14); r("armR", -62 * A - 14, -14); uz = 1.7 * B; le = 13; r("head", -7, -5 * A, 3 * A); }
    else if (act === "haneru") { k = 30; r("armL", 0, 140); r("armR", 0, -140); r("legL", -46); r("legR", 34); r("head", -8); }
    else if (act === "tefuri") { const b = sin(t * TAU * 1.9); r("armR", 0, -(150 + 20 * b)); r("head", 0, 7); }
    else if (act === "tobu") { const j = abs(sin(t * PI * 1.9)); k = 40; mz = 5 * j; r("armL", 0, 150 * j); r("armR", 0, -150 * j); r("legL", -20 * j); r("legR", 24 * j); r("head", -8 * j); }
    else if (act === "nozoku") { k = 12; le = 8; r("head", -14, -10 - 6 * b2, 12 * b2); r("armR", -60, -20); r("armL", -20, 14); }
    else if (act === "miru") { k = 10; r("head", -20 - 2 * b2, 5 * b2); r("armL", 4); r("armR", 4); }
    else if (act === "suwaru") { r("legL", -88 + 9 * b2); r("legR", -88 - 9 * b2); mz = -(J.leg - .9); r("head", -6, 3 * b2); r("armL", -20); r("armR", -20); }
    else if (act === "tame") { k = 30; sq = .2; r("armL", 40); r("armR", 40); r("head", 8); }
    else { uz = .2 * b2; r("armL", 2); r("head", 0, 2.4 * b2); }
    const f = 1 - Math.exp(-dt * k); for (const n in Q) { const u = Q[n].userData; for (let i = 0; i < 3; i++) u.r[i] += (u.w[i] - u.r[i]) * f; Q[n].rotation.set(u.r[0], u.r[1], u.r[2]); }
    S.mz += (mz - S.mz) * f; S.uz += (uz - S.uz) * f; S.le += (le * D - S.le) * f; S.sq += (sq - S.sq) * min(1, dt * 14);
    naka.position.y = S.mz * U; naka.scale.set(U * (1 + S.sq * .4), U * (1 - S.sq), U * (1 + S.sq * .4)); ue.position.y = S.uz; ue.rotation.x = S.le; root.rotation.y = yaw;
  }

  // ---- 立つ所：館の「いま向かっている絵」を読んで決める
  const seen = new Map(), iri = new Set(); let ima = null, tugi = null, machi = 0, te = [], kT = 0, hT = 0, hiroSumi = false, osu = 0, mada = null;   // mada＝まだ言っていないひとこと。見る人の画面に入ってから言う
  const mieru = (p, m = 1.1) => { q.copy(p).project(camera); return q.z < 1 && abs(q.x) < m && abs(q.y) < 1.4; };
  function basho() {
    const { space, mode } = get(); if (mode !== "walk" || space !== "museum") return null;
    const e = me.path.length ? me.path.at(-1) : me.pos, g = region(e.x, e.z);
    if (g.kind === "lobby" || g.kind === "entrance") {
      if (hypot(e.x, e.z + 1.9) > 7.5 || e.z < -2.4) return null;
      const s = innerWidth < innerHeight; return s ? { key: "hiro", p: V(-.44, DAI, -1.34), y0: DAI, k: [V(-1.5, 0, -2.5), V(-1.05, 0, -1.5)], iu: HIRO } : { key: "hiro", p: V(-2.15, 0, -.55), k: [V(-4.4, 0, -1.4)], iu: HIRO };
    }
    if (g.kind !== "room") return null;
    let best = null; for (const b of bays) {
      if (b.r.i !== g.i) continue; const c = cos(b.facing), s = sin(b.facing), L = (x, z) => [(x - b.center.x) * c - (z - b.center.z) * s, (x - b.center.x) * s + (z - b.center.z) * c], [x, z] = L(e.x, e.z);
      if (abs(x) > 2.7 || z < .6 || z > 6.4) continue; let fx; const f = me.path.length && me.faceTo;
      if (f) { const [a, d] = L(f.x, f.z); if (abs(d) > .5) continue; fx = a; }
      else { const dx = -sin(me.yaw), dz = -cos(me.yaw), vx = dx * c - dz * s, vz = dx * s + dz * c; if (vz > -.62) continue; fx = x - vx / vz * z; }
      if (abs(fx) < 2.9 && (!best || abs(fx) < abs(best.fx))) best = { b, x, z, fx, L };
    }
    if (!best) { const l = hypot(e.x - W(g.i, 1.6, 0).x, e.z - W(g.i, 1.6, 0).z); return l < 1.2 && !iri.has(g.i) ? { key: "iri" + g.i, iri: g.i, p: W(g.i, 5.7, innerWidth < innerHeight ? -.62 : -1.15), k: [W(g.i, 1.9, -1.5)], iu: IRI[bays.find(b => b.r.i === g.i)?.r.slug] } : null; }
    // 額と額のあいだ（絵にも札にも重ならない所）。縦長の画面では、見えるはばに収める
    const { b, z, x: ex } = best, S0 = b.slots.map(s => ({ x: s.x, w: (s.ww || s.mw * .9 || 1.1) / 2 + .12 })).sort((p, r) => p.x - r.x), m = S0.find(s => s.x === 0) || { x: 0, w: .6 }, mi = S0.find(s => s.x > 1), hi = S0.find(s => s.x < -1);
    const hidari = best.fx < -1.05, tw = Math.tan((TATE ? 60 : 50) * D / 2) * camera.aspect * z - (TATE ? .14 : .28), k0 = b.slots.reduce((p, s) => abs(s.x - best.fx) < abs(p.x - best.fx) ? s : p), kw = max(.31, min(.65, (k0.ww || .62) / 2)) + (TATE ? .1 : .24);
    const na = mi ? mi.x - mi.w : 1.5, nb = hi ? -hi.x - hi.w : 1.5; let x = hidari ? -(m.w + nb) / 2 : (m.w + na) / 2;
    if (best.fx > 1.05) x = max(x, min(ex - tw, k0.x - kw)); else if (hidari) x = min(x, max(ex + tw, k0.x + kw)); else if (x > ex + tw) x = max(ex + tw, min(kw, x));
    const R = (lx, y, lz) => V(lx, 0, lz).applyAxisAngle(V(0, 1, 0), b.facing).add(b.center).setY(y), d = hidari ? -1 : 1;
    return { key: `${b.r.slug}/${b.k.id}`, rail: 1, b, p: R(x, TESURI, MAE), k: [R(x + d * .95, 0, 1.0), R(x + d * .12, 0, .55)], n: b.facing, muki: x > k0.x ? 1 : -1, fuchi: R(k0.x + (x > k0.x ? 1 : -1) * ((k0.ww || k0.mw || 1) / 2 + .09), 1.7, .05), iu: KEI[b.r.slug]?.[b.k.id] };
  }
  const kabeKage = () => { const n = ima.n; kabe.position.copy(ima.p).add(V(sin(n) * -(MAE - .02) + cos(n) * .05, SE * .46, cos(n) * -(MAE - .02) - sin(n) * .05)); kabe.rotation.y = n; kabe.scale.set(SE * 1.15, SE * 1.3, 1); };
  const muku = p => atan2(p.x - root.position.x, p.z - root.position.z);
  const suru = (a, s) => ({ a, t: s });
  function deru(b) {   // あらわれる：床を駆けてきて、跳びのる
    ima = b; tugi = null; hT = 0; root.visible = true; te = []; const P = root.position; kabe.visible = false;
    const tsuku = () => { hT = 0; if (b.rail) { kabeKage(); } if (b.iri != null) iri.add(b.iri); if (b.key === "hiro") hiroSumi = true; const n = seen.get(b.key) || 0; seen.set(b.key, n + 1); if (!n && b.iu && !get().tojita) mada = { s: b.iu, k: b.key, t: .25 }; };
    if (getRM()) { P.copy(b.p); yaw = myaw = muku(camera.position); act = "tatsu"; tsuku(); te = [suru("miru", 1e9)]; return; }
    P.copy(b.k[0]); yaw = myaw = muku(b.k[1] || b.p); const y1 = b.p.y > .1;
    for (const p of b.k.slice(1)) te.push({ a: "hashiru", to: p }); if (y1) te.push(suru("tame", .12), { a: "haneru", tobu: b.p, t: .5 }); else te.push({ a: "hashiru", to: b.p });
    te.push({ f: () => { S.sq = .3; tsuku(); } }, suru("tefuri", 1.3), suru("nozoku", 2.2), { a: b.rail ? "miru" : "tatsu", t: 3.5, ushiro: b.rail });
    if (y1) te.push(suru("suwaru", 1e9)); else te.push(suru("miru", 1e9));
  }
  function kieru(sugu) { damaru(); if (!ima) return; if (sugu || getRM() || !mieru(root.position)) { root.visible = kabe.visible = yuka.visible = false; ima = null; te = []; return; }
    const n = ima.n ?? muku(camera.position), s = V(cos(n), 0, -sin(n)).multiplyScalar(.7), p = root.position.clone().add(s).setY(0).addScaledVector(V(sin(n), 0, cos(n)), ima.rail ? .5 : 0); kabe.visible = false; ima = { ...ima, sari: 1 };
    te = [{ a: "haneru", tobu: p, t: .42 }, { a: "hashiru", to: p.clone().addScaledVector(s, 1.6) }, { f: () => kieru(true) }]; }

  const hit = V(), api = {
    root, get ima() { return ima; }, get fT() { return fT; }, get te() { return te; }, F,
    /** 押した所がタネなら、跳ねて、もう一言。館の側は、ほかの物を押したことにしない */
    osareta(x, y) {
      if (!root.visible || ima?.sari) return false; const P = root.position, a = utsu(P.x, P.y, P.z), b = utsu(P.x, P.y + SE, P.z); if (!a.ok || camera.position.distanceTo(P) > 9) return false;
      const h = a.y - b.y, w = max(24, h * .36), c = (a.y + b.y) / 2; if (abs(x - a.x) > w || abs(y - c) > max(24, h / 2 + 4)) return false;
      if (te[0]?.to || te[0]?.tobu) return true; S.sq = .22; aT = 0; act = "tobu"; mada = null; iu(OSU[osu++ % OSU.length], 4); te = [suru("tobu", 1.05), suru("nozoku", 2), ima.rail || ima.p.y > .1 ? suru("suwaru", 1e9) : suru("miru", 1e9)]; return true;
    },
    tick(dt) {
      const g = get(); if ((kT -= dt) <= 0) {
        kT = .12; const b = g.tojita ? null : basho();
        if (b && b.key !== ima?.key) { if (tugi?.key !== b.key) { tugi = b; machi = b.rail && me.path.length ? 0 : .35; } }
        else { tugi = null; if (!b && ima && !ima.sari) { const P = root.position; if (camera.position.distanceTo(P) > 10 || !mieru(P, 1.5)) { if ((hT += .12) > .6) kieru(true); } else hT = 0; } }
        F.classList.toggle("ura", !!g.tojita);
      }
      if (tugi) { machi -= dt; const chikai = hypot(me.pos.x - tugi.p.x, me.pos.z - tugi.p.z) < (tugi.rail ? 6.6 : 8.5);
        if (machi <= 0 && ima && !ima.sari && !(tugi.key === "hiro" && hiroSumi && ima.key === "hiro")) kieru(false); if (machi <= 0 && !ima && chikai) { if (tugi.key === "hiro" && hiroSumi && !mieru(tugi.p)) tugi = null; else deru(tugi); } }
      if (!root.visible) return;
      const P = root.position, s = te[0]; let w = myaw;
      if (s) {
        if (s.a && s.a !== act) { act = s.a; aT = 0; }
        if (s.f) { te.shift(); s.f(); }
        else if (s.to) { const dx = s.to.x - P.x, dz = s.to.z - P.z, l = hypot(dx, dz), v = clamp(l * 4, .7, 2.6) * dt; if (l < .03) { P.copy(s.to); te.shift(); } else { const k = min(1, v / l); P.x += dx * k; P.z += dz * k; P.y = 0; w = atan2(dx, dz); ph += v * 1.25; } }
        else if (s.tobu) { s.p0 ||= P.clone(); s.u = min(1, (s.u || 0) + dt / s.t); const u = s.u, y0 = s.p0.y, y1 = s.tobu.y, h = max(y0, y1) + .22, r = Math.sqrt(h - y0) / (Math.sqrt(h - y0) + Math.sqrt(h - y1)), y = u < r ? h - (h - y0) * (1 - u / r) ** 2 : h - (h - y1) * ((u - r) / (1 - r)) ** 2;
          P.set(s.p0.x + (s.tobu.x - s.p0.x) * u, y, s.p0.z + (s.tobu.z - s.p0.z) * u); w = u > .6 && !ima.sari ? muku(camera.position) : atan2(s.tobu.x - s.p0.x, s.tobu.z - s.p0.z); if (u >= 1) te.shift(); }
        else { w = s.ushiro ? ima.n - ima.muki * PI * .72 : muku(camera.position); if (act === "tame") w = myaw; if ((s.t -= dt) <= 0) te.shift(); }
      }
      myaw = w; yaw += wrap(w - yaw) * min(1, dt * 9); aT += dt; if (!root.visible) return; pose(dt, aT);
      // 影：床では足もとに、手すりの上では壁に
      const yk = ima?.rail && P.y > .6 ? null : ima?.p.y > .1 && P.y >= DAI - .01 ? DAI : 0; yuka.visible = yk != null; if (yk != null) { const h = clamp((P.y - yk) / 1.2, 0, 1), z = SE * (.95 + h * .5); yuka.position.set(P.x, yk + .012, P.z); yuka.scale.set(z, z, 1); yuka.material.opacity = 1 - h * .85; }
      if (ima?.rail && !ima.sari) { const o = clamp((P.y - .75) / .4, 0, 1); kabe.visible = o > 0; if (o) { kabeKage(); kabe.material.opacity = .62 * o; } }
      if (mada) { if (mada.k !== ima?.key || ima.sari) mada = null; else if (mieru(P, .86) && (!ima.rail || me.path.length < 1) && (mada.t -= dt) <= 0) { iu(mada.s); mada = null; } }
      if (fT > 0) { fT -= dt; if (fT <= 0) damaru(); else oku(dt); }
    },
  };
  return api;
}
