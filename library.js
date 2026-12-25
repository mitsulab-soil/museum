/* 図書館（library）：美術館と同じ 3D の世界の、地下（y＝LIB.Y）にある閲覧室と、本の読み手（見開き・頁めくり）。2026-10-07。
   本人（2026-10-07）：「森羅図書館も別で３dで本棚を作って、そこに、月百景、雨百景などの本があり、それを選ぶと、本の形式で読めるようにしてください。」
   同日：「同じ３dモデルで中央にワープするところがあって、はじめは博物館に入って、ワープすると図書館に移動するようにしてください。」
   表示する名前は names.json（M.names）だけから引く。コードの識別子は library／museum／hub。 */
import { esc, credit } from "./common.js";

// 2026-10-07 本人「図書館を別の場所として作らず、美術館の中に書架の部屋を一室設け」→ 円堂の玄関わきの扉から入る、地上の一室（座標はこの部屋の中のもの。+z が円堂の側＝入口）
// 2026-10-08 本人「書架の間の入口だけ小さい」→ ほかの部屋の入口（半幅 2.5 m・アーチの頂 5.2 m）とそろえた
export const LIB = { Y: 0, X: 4.4, Z: 7.2, H: 6.2, DOOR: 2.5, DOORH: 5.2 };
const DISP = { z: -5.0, w: 2.55, d: .7 };                 // 奥の「百景の棚」（表紙を見せて並べる）
const TABLES = [[-2.2, 1.4]];                             // 読書の机（一台）
const DISP2 = { x: 3.2, z: 1.4, w: .7, d: .6 };          // 右の小さな台（百景のほかの本）。表紙を部屋のまん中（−x）へ
// 本の一覧：百景の八冊（rooms）と、ほかの本（window.BOOKS＝_dev/build_books.py）
export function bookList(rooms) {
  return [...rooms.map(r => ({ id: r.slug, kind: "hyakkei", name: r.name, desc: r.desc, acc: r.acc, motif: r.slug, r })), ...(window.BOOKS || [])];
}

export function libWalkable(x, z) {
  if (Math.abs(x) < LIB.DOOR - .7 && z > LIB.Z - 1.2 && z < LIB.Z + 1.2) return true;   // 入口（円堂からの扉）
  if (Math.abs(x) > LIB.X - 1.25 || Math.abs(z) > LIB.Z - 1.1) return false;
  if (Math.abs(x + 2.9) < .5 && Math.abs(z + 2.0) < .55 || Math.abs(x - 2.9) < .5 && Math.abs(z - 4.1) < .55) return false;   // はしごの足もと
  if (Math.abs(x) < DISP.w + .5 && Math.abs(z - DISP.z) < DISP.d + .5) return false;
  for (const [tx, tz] of TABLES) if (Math.abs(x - tx) < 1.5 && Math.abs(z - tz) < 2.3) return false;
  if (Math.abs(x - DISP2.x) < DISP2.d + .5 && Math.abs(z - DISP2.z) < DISP2.w + .5) return false;
  return true;
}

// 書架の間（写実。2026-12-25）：建物・書架・机・灯りは館の部品 syoka（building.js）、本と表紙の描き方は syoka.js。ここでは、押せる物と、歩ける所の面を置く
export function buildLibrary(ctx) {
  const { THREE, world, hall: H, th, kakusu, fit, rooms, NAMES, clickables, floors, blockers, ceils, sp, renderer, scene, camera, EX, MINCHO, GOTH } = ctx, Z0 = 7.7;   // Z0：館の部品の奥行き 0（円堂の壁の芯）
  const nuri = new THREE.MeshBasicMaterial(), kakusi = (w, h, d, x, y, z, to) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), nuri); m.position.set(x, y, z); m.visible = false; world.add(m); m.updateWorldMatrix(true, false); to.push(m); };
  kakusi(8.4, .02, 14.9, 0, -.01, .25, floors); kakusi(8.4, .1, 14.9, 0, 6.2, .25, ceils);
  for (const s of [-1, 1]) kakusi(.5, 6.2, 14.9, s * 3.95, 3.1, .25, blockers); kakusi(8.4, 6.2, .5, 0, 3.1, -6.95, blockers); kakusi(5.1, 2.6, .7, 0, 1.3, -5.0, blockers); kakusi(1.3, .78, 3.2, -2.2, .39, 1.4, blockers); kakusi(.6, 1.05, 1.8, 3.2, .52, 1.4, blockers);
  const featured = [], N = rooms.length;
  rooms.forEach((r, i) => { const x = (i % 4 - 1.5) * 1.1; featured.push({ i, mesh: null, base: new THREE.Vector3(), stand: new THREE.Vector3(x * .7, 0, DISP.z + 2.3), look: new THREE.Vector3(x, 0, DISP.z) }); });
  (window.BOOKS || []).forEach((b, k) => featured.push({ i: N + k, mesh: null, base: new THREE.Vector3(), stand: new THREE.Vector3(DISP2.x - 2.0, 0, DISP2.z), look: new THREE.Vector3(DISP2.x, 0, DISP2.z), side: true }));
  const desk = { stand: new THREE.Vector3(TABLES[0][0] + 2.0, 0, TABLES[0][1]), look: new THREE.Vector3(TABLES[0][0], 0, TABLES[0][1]) };
  const lib = { featured, desk, ready: null, kumu, tick };
  // 本と表紙をならべる（歩けるようになってから。はじめの一枚には写らない）
  function kumu() { return lib.ready ||= (async () => {
    const [{ syokaMono }] = await Promise.all([import("./syoka.js?v=20261225c"), H.yomuSyo()]); if (!H.B.st.hon) return;
    const S = syokaMono({ B: H.B, th, sp }), g = new THREE.Group(); g.position.z = Z0; g.add(S.group);
    const list = bookList(rooms); S.HY.slice(0, featured.length).forEach((h, k) => {
      const f = featured[k], b = list[k], o = new THREE.Group(), a = new THREE.Vector3(h[4], h[5], h[6]), up = new THREE.Vector3(h[7], h[8], h[9]), w = a.length(), hh = up.length(); a.normalize(); up.normalize(); const n = a.clone().cross(up);
      o.matrix.makeBasis(a, up, n).setPosition(new THREE.Vector3(h[1], h[2], h[3]).addScaledVector(a, w / 2).addScaledVector(up, hh / 2)); o.matrix.decompose(o.position, o.quaternion, o.scale);
      const cover = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), S.hyousi(h, coverTex(THREE, { name: b.name, desc: b.desc, acc: b.acc, motif: b.motif }, NAMES, MINCHO, GOTH))); cover.userData = { book: f.i }; clickables.push(cover); o.add(cover);
      const K = new H.Kata(), c = new THREE.Color(b.acc).multiplyScalar(.30); for (const z of [-.0035, -.0745]) { K.zai(H.Z.kami, .4, [c.r, c.g, c.b]); K.oku2(0, 0, z).hako(w, hh, .006, .0015); K.modoru(); } K.oku2(-w / 2 + .003, 0, -.039).hako(.006, hh, .074, .002); K.modoru(); K.zai(H.Z.kami, .6, [1, .96, .86], .8); K.oku2(.002, 0, -.039).hako(w - .018, hh - .016, .064, .001); K.modoru(); o.add(H.mesh(K, -2));
      if (f.side) { const q = new H.Kata(); q.zai(H.Z.sin); for (const s of [-1, 1]) { q.kuda([[s * .13, -hh / 2 + .004, .03], [s * .13, -hh / 2 - .002, -.02], [s * .13, -hh / 2 + .02, -.09], [s * .13, .06, -.085]], .004, 6); q.kuda([[s * .13, .05, -.085], [s * .11, -hh / 2 - .002, -.30]], .004, 6); } o.add(H.mesh(q, -2)); }
      f.mesh = o; f.base.copy(o.position); g.add(o); });
    // 机の上の、ひらいた本：左に絵、右にその題と、ひとこと
    if (S.HIRA) { const h = S.HIRA, A = [h[4], h[5], h[6]], U = [h[7], h[8], h[9]], NX = 14, p = [], uv = [], nn = [], ix = [], hi = t => .006 + .017 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.abs(t - .5) * 2 + .04)), .55); for (let j = 0; j <= 1; j++) for (let i = 0; i <= 2 * NX; i++) { const t = i / (2 * NX), e = .004, d = (hi(t + e) - hi(t - e)) / (2 * e) / .44; p.push(h[1] + A[0] * t + U[0] * j, h[2] + hi(t), h[3] + A[2] * t + U[2] * j); const m = new THREE.Vector3(0, 1, 0).addScaledVector(new THREE.Vector3(...A).normalize(), -d * .8).normalize(); nn.push(m.x, m.y, m.z); uv.push(t, j); } for (let i = 0; i < 2 * NX; i++) { const a = i, b = i + 1, c = i + 2 * NX + 1, d = c + 1; ix.push(a, b, d, a, d, c); }
      const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); G.setAttribute("normal", new THREE.Float32BufferAttribute(nn, 3)); G.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(ix); const bk = new THREE.Mesh(G, S.hyousi(h, hiraki(THREE, EX(), MINCHO, fit), 1)); bk.material.side = THREE.DoubleSide; bk.raycast = () => {}; g.add(bk);
      const K = new H.Kata(); K.zai(H.Z.kami, .4, [.16, .075, .045]); K.oku2(h[1] + (A[0] + U[0]) / 2, h[2] - .0005, h[3] + (A[2] + U[2]) / 2).hako(Math.abs(U[0]) + .012, .004, Math.abs(A[2]) + .014, .001); K.modoru(); g.add(H.mesh(K, -2)); }
    // 棚の題
    { const c = document.createElement("canvas"); c.width = 1024; c.height = 128; const q = c.getContext("2d"); q.textAlign = "center"; q.textBaseline = "middle"; const s = `${NAMES.series}　${N}冊`; fit(q, s, 900, `600 %px ${MINCHO}`, 84); q.fillStyle = "rgba(20,10,4,.6)"; q.fillText(s, 514, 68); q.fillStyle = "#dcb976"; q.fillText(s, 512, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.76, .22), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(0, 2.36, -12.347); m.raycast = () => {}; g.add(m); }
    try { await renderer.compileAsync(g, camera, scene); } catch (e) {}
    world.add(g); world.updateMatrixWorld(true); lib.g = g; lib.S = S;
  })().catch(e => console.warn("書架の間：", e?.message ?? e)); }
  function tick(dt, t, hoverI) { if (!lib.g) return; const on = H.B.st.syo; if (lib.g.visible !== on) lib.g.visible = on; if (!on) return; for (const f of featured) { if (f.side || !f.mesh) continue; const want = f.i === hoverI ? .12 : 0; f.mesh.position.z += (f.base.z + want - f.mesh.position.z) * Math.min(1, dt * 8); } }
  return lib;
}
// ひらいた本の見開き：左の頁に広間の絵の一枚、右の頁にその題と作者（縦書き）
function hiraki(THREE, EX, MINCHO, fit) {
  const c = document.createElement("canvas"); c.width = 1408; c.height = 960; const g = c.getContext("2d"); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const kaku = im => { g.fillStyle = "#efe5cf"; g.fillRect(0, 0, 1408, 960); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${120 + k % 60},${96 + k % 40},60,.035)`; g.fillRect((k * 7919) % 1408, (k * 104729) % 960, 2 + k % 9, 1); }
    const s = g.createLinearGradient(560, 0, 848, 0); s.addColorStop(0, "rgba(70,45,20,0)"); s.addColorStop(.5, "rgba(50,30,12,.42)"); s.addColorStop(1, "rgba(70,45,20,0)"); g.fillStyle = s; g.fillRect(560, 0, 288, 960);
    if (im) { const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(500 / w, 740 / h); g.drawImage(im, 330 - w * k / 2, 480 - h * k / 2, w * k, h * k); }
    const it = EX?.items?.[0]?.w || EX?.items?.[0] || {}, tate = (s, x, y, z, col) => { g.font = `600 ${z}px ${MINCHO}`; g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; [...s].forEach((q, j) => g.fillText(q, x, y + j * z * 1.12)); };
    tate(String(it.title || "梅に鶯").replace(/[（(].*/, "").slice(0, 10), 1210, 190, 54, "#2c2016"); tate(String(it.artist || it.by || "").replace(/[（(].*/, "").slice(0, 8), 1110, 240, 36, "#4a3827"); t.needsUpdate = true; };
  const im = EX?.items?.[0]?.tex?.image || EX?.items?.[0]?.full?.material?.uniforms?.map?.value?.image; kaku(im && (im.complete ?? true) ? im : null); return t;
}

// 表紙（布の地・金の縁・題・連作の一行・主題のしるし）
const MOTIF = {
  tsuchi: g => { for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-90, -40 + k * 22); for (let x = -90; x <= 90; x += 10) g.lineTo(x, -40 + k * 22 + Math.sin(x * .05 + k) * 5); g.stroke(); } },
  ame: g => { for (let k = 0; k < 14; k++) { const x = -80 + k * 12, y = -50 + (k * 37) % 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 34); g.stroke(); } },
  kaze: g => { for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-90, -30 + k * 30); g.bezierCurveTo(-30, -60 + k * 30, 30, 0 + k * 30, 70, -30 + k * 30); g.arc(60, -20 + k * 30, 10, -Math.PI / 2, Math.PI, false); g.stroke(); } },
  yuki: g => { for (let a = 0; a < 6; a++) { g.save(); g.rotate(a * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -60); g.moveTo(0, -35); g.lineTo(-14, -48); g.moveTo(0, -35); g.lineTo(14, -48); g.stroke(); g.restore(); } },
  hyakkei: g => { g.beginPath(); g.ellipse(0, 0, 70, 34, -.5, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-55, 30); g.lineTo(55, -30); g.stroke(); },
  yasai: g => { g.beginPath(); g.arc(0, 12, 40, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -28); g.quadraticCurveTo(-30, -70, -50, -50); g.moveTo(0, -28); g.quadraticCurveTo(30, -70, 50, -54); g.stroke(); },
  tsuki: g => { g.beginPath(); g.arc(0, 0, 50, 0, 7); g.stroke(); g.beginPath(); g.arc(20, -8, 44, 0, 7); g.stroke(); },
  kanten: g => { g.beginPath(); g.arc(-26, -18, 22, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-70, 30); g.bezierCurveTo(-60, 0, -20, 4, -10, 18); g.bezierCurveTo(10, -6, 50, -2, 52, 22); g.bezierCurveTo(80, 22, 80, 46, 56, 48); g.lineTo(-62, 48); g.bezierCurveTo(-86, 46, -84, 30, -70, 30); g.stroke(); g.font = "28px serif"; g.fillStyle = "#e7cf93"; g.textAlign = "center"; g.fillText("● ◐ ○", 0, -64); },
  ehon: g => { g.beginPath(); g.ellipse(0, 10, 56, 34, 0, Math.PI, 0); g.stroke(); for (let k = -40; k <= 40; k += 16) { g.beginPath(); g.moveTo(k, 10); g.lineTo(k * 1.05, -18 - (40 - Math.abs(k)) * .3); g.stroke(); } g.beginPath(); g.moveTo(-66, 10); g.lineTo(66, 10); g.stroke(); g.beginPath(); g.arc(-62, -4, 6, 0, 7); g.stroke(); },
  rakugo: g => { g.beginPath(); g.moveTo(0, 50); g.lineTo(-62, -30); g.arc(0, 50, 100, Math.PI * 1.29, Math.PI * 1.71); g.lineTo(0, 50); g.stroke(); for (let a = -.34; a <= .35; a += .17) { g.beginPath(); g.moveTo(0, 50); g.lineTo(Math.sin(a) * 98, 50 - Math.cos(a) * 98); g.stroke(); } },
  taiyo: g => { g.beginPath(); g.arc(0, 0, 32, 0, 7); g.stroke(); for (let a = 0; a < 12; a++) { g.save(); g.rotate(a * Math.PI / 6); g.beginPath(); g.moveTo(0, -44); g.lineTo(0, -68); g.stroke(); g.restore(); } },
};
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) * k, g = ((n >> 8) & 255) * k, b = (n & 255) * k; return `rgb(${r | 0},${g | 0},${b | 0})`; }
// 表紙：布張り（織り目）・箔押しの二重枠と題・四隅の金具・帯（2026-10-07 本人「本の表紙・外装をより高級感のあるデザインに」）
function coverTex(THREE, r, N, MINCHO, GOTH) {
  const W = 512, H = 683, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const base = shade(r.acc, .38);
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  // 布の織り目（縦糸と横糸）と、わずかな斑
  for (let y = 0; y < H; y += 2) { g.fillStyle = `rgba(255,255,255,${y % 4 ? .025 : .05})`; g.fillRect(0, y, W, 1); }
  for (let x = 0; x < W; x += 2) { g.fillStyle = `rgba(0,0,0,${x % 4 ? .03 : .06})`; g.fillRect(x, 0, 1, H); }
  const gr = g.createRadialGradient(W * .4, H * .35, 40, W / 2, H / 2, W * .9); gr.addColorStop(0, "rgba(255,255,255,.08)"); gr.addColorStop(1, "rgba(0,0,0,.35)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // 背の溝（左）
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(30, 0, 6, H); g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(36, 0, 3, H);
  // 箔押し（金の二重枠と、角の唐草）
  const gold = g.createLinearGradient(0, 0, W, H); gold.addColorStop(0, "#f6e3a8"); gold.addColorStop(.45, "#c99a42"); gold.addColorStop(.55, "#f1d68f"); gold.addColorStop(1, "#a97a2c");
  g.strokeStyle = gold; g.lineWidth = 5; g.strokeRect(62, 30, W - 92, H - 60); g.lineWidth = 1.6; g.strokeRect(74, 42, W - 116, H - 84);
  for (const [x, y, sx, sy] of [[74, 42, 1, 1], [W - 42, 42, -1, 1], [74, H - 42, 1, -1], [W - 42, H - 42, -1, -1]]) {
    g.save(); g.translate(x, y); g.scale(sx, sy); g.lineWidth = 2; g.beginPath(); g.moveTo(0, 36); g.quadraticCurveTo(4, 4, 36, 0); g.moveTo(10, 30); g.quadraticCurveTo(14, 14, 30, 10); g.stroke(); g.restore();
  }
  // 題（箔押しの金・明朝）
  g.textAlign = "center"; g.textBaseline = "middle"; const cx = (W + 32) / 2;
  g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 3; g.shadowOffsetY = 2;
  g.fillStyle = gold; { let z = 70; g.font = `600 ${z}px ${MINCHO}`; while (g.measureText(r.name).width > W - 150 && z > 28) { z -= 2; g.font = `600 ${z}px ${MINCHO}`; } } g.fillText(r.name, cx, 150);
  g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.fillStyle = "#e8d6a8"; { let z = 22; g.font = `${z}px ${MINCHO}`; while (g.measureText(r.desc).width > W - 160 && z > 13) { z--; g.font = `${z}px ${MINCHO}`; } } g.fillText(r.desc, cx, 214);
  g.save(); g.translate(cx, 360); g.scale(1.25, 1.25); g.strokeStyle = gold; g.lineWidth = 3.2; g.lineCap = "round"; (MOTIF[r.motif] || MOTIF.tsuchi)(g); g.restore();
  // 帯（下）：生成り地に連作の名
  g.fillStyle = "#efe4c8"; g.fillRect(36, H - 170, W - 36, 96); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(36, H - 170, W - 36, 3);
  g.fillStyle = shade(r.acc, .55); g.font = `600 26px ${MINCHO}`; g.fillText(["kanten", "ehon", "rakugo"].includes(r.motif) ? N.library : N.series, cx, H - 134);
  g.fillStyle = "#5a4a34"; g.font = `16px ${GOTH}`; g.fillText(`${N.museum}　${N.library} 蔵`, cx, H - 100);
  // 角の金具（四隅の三角）
  for (const [x, y, sx, sy] of [[W, 0, -1, 1], [W, H, -1, -1], [36, 0, 1, 1], [36, H, 1, -1]]) {
    g.save(); g.translate(x, y); g.scale(sx, sy); const m = g.createLinearGradient(0, 0, 40, 40); m.addColorStop(0, "#f2d892"); m.addColorStop(1, "#8a6424");
    g.fillStyle = m; g.beginPath(); g.moveTo(0, 0); g.lineTo(44, 0); g.lineTo(0, 44); g.closePath(); g.fill(); g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.arc(12, 12, 3, 0, 7); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------------------------------------------------------------- 本の読み手：見開き（左＝絵・図、右＝見出しと文）。2026-10-07 作り直し
//   本人（2026-10-07）：「本のレイアウトを見開きに：左ページに絵・図・グラフなど、右ページに文章。右ページは、見出し＝気の利いた一言、その下に説明。」
//   「碧が『いま開いているページ』を読むようにする（ページをめくると、そのページを読む）。」
//   見開きの中身と碧の読む文は data/museum.js の pages（_dev/pages.py）。狭い画面は、絵の下に文を重ねて一見開き＝一画面。
export function createReader({ rooms, T, NAMES, PAGES, openZoom, onSpread, onClose }) {
  const $ = id => document.getElementById(id);
  const st = { i: -1, sp: [], s: 0, busy: false, b: null, aloud: true };
  const BOOKS_ = bookList(rooms);
  const single = () => innerWidth < 760;
  const keiOf = (r, id) => r.kei.find(k => k.id === id);
  function leftHTML(S) {
    const b = st.b, r = b.r, L = S.L;
    if (L.t === "cover") return `<div class="cover lux" style="--acc:${b.acc}"><div class="kick" style="color:#f3e2b3">${esc(b.kind === "hyakkei" ? NAMES.series : NAMES.library)}</div><h1>${esc(b.name)}</h1><div class="orn"></div><p>${esc(b.desc)}</p><p style="font-size:15px;opacity:.8">${esc(NAMES.library)} 蔵</p></div>`;
    if (L.t === "blank") return `<div class="endp" aria-hidden="true"></div>`;
    if (L.t === "type") return `<div class="pin fig typo"><div class="big" style="--c:${b.acc}">${esc(L.text)}</div><div class="yomi">${esc(L.sub || "")}</div></div>`;
    if (L.t === "keys") { const k = keiOf(r, L.k), h = window.HAIKEI?.[r.slug]?.[k.id]?.h || []; return `<div class="pin fig typo"><div class="keys" style="--c:${r.acc}">${h.map(([a, p]) => `<div><b>${esc(a)}</b><span>${esc(p)}</span></div>`).join("")}</div></div>`; }
    if (L.t === "mark") { const it = b.groups[L.g].items[L.i]; return `<div class="pin fig typo"><div class="mk">${it.mark}</div><div class="big sm" style="--c:${b.acc}">${esc(it.text)}</div><div class="yomi">${esc(it.yomi)}</div><div class="yomi">${esc(it.region)}・${esc(it.lang)}　／　しるし：${esc(it.verdict)}</div></div>`; }
    const k = keiOf(r, L.k), w = k.works[L.wi];
    if (L.t === "quote") return `<div class="pin fig"><blockquote style="--c:${r.acc}">${esc(w.quote)}</blockquote><div class="cap">${credit(w)}</div></div>`;
    return `<div class="pin fig"><figure><img src="${esc(w.f)}" alt="${esc(w.title || "")}" data-zoom="${L.k}/${L.wi}"></figure><div class="cap">${credit(w)}</div></div>`;
  }
  function rightHTML(S, n) {
    const b = st.b, r = b.r, R = S.R, folio = `<div class="folio">${n + 1}</div>`;
    if (b.kind === "kanten") {
      if (R.t === "intro") return `<div class="pin"><div class="kick">はじめに</div><h2>${esc(b.name)}</h2><p>${esc(b.desc)}。いま目の前にある徴から、数時間から数日先の天気を読むことば。</p><p>${esc(b.note)}</p><h3>しるし</h3>${b.verdicts.map(v => `<p><b style="font-size:22px">${v.mark}</b>　${esc(v.v)}（${v.n} 景）── ${esc(v.def_)}</p>`).join("")}</div>${folio}`;
      if (R.t === "toc") return `<div class="pin"><div class="kick">目次 ── 見るところ</div><h2>見るところ</h2><ul class="toc">${b.groups.map((g, gi) => `<li><button data-go="${st.sp.findIndex(x => x.R.g === gi)}"><span>${g.no}</span><span>${esc(g.name)}</span><small>${g.items.length} 景</small></button></li>`).join("")}</ul></div>${folio}`;
      if (R.t === "kitem") { const g = b.groups[R.g], it = g.items[R.i]; return `<div class="pin"><div class="kick">${esc(g.name)}</div><h2>${esc(S.h)}</h2><p>${esc(it.meaning)}</p>${it.layers.map(([a, t]) => `<h3>${esc(a)}</h3><p>${esc(t)}</p>`).join("")}<h3>どこで確かめたか（典拠）</h3><p style="font-size:15px">${esc(it.src)}</p></div>${folio}`; }
      if (R.t === "colophon") return `<div class="pin"><div class="kick">奥付</div><h2>${esc(b.name)}</h2><p>${esc(NAMES.library)} 蔵。中身は mitsulab の作品のデータから、そのまま組みました。典拠は各頁に。</p></div>${folio}`;
    }
    if (R.t === "intro") return `<div class="pin"><div class="kick">はじめに</div><h2>${esc(r.name)}</h2><p>${esc(r.desc)}。</p><p>この本には、${r.kei.length} の景と、${r.n} 点の絵・写真・ことばが収めてあります。${single() ? "上に絵、下に文" : "左の頁に絵、右の頁に文"}。めくると、${esc(NAMES.guide)}が読みます。</p></div>${folio}`;
    if (R.t === "toc") return `<div class="pin"><div class="kick">目次</div><h2>目次</h2><ul class="toc">${r.kei.map(k => { const j = st.sp.findIndex(x => x.R.t === "kei" && x.R.k === k.id); return `<li><button data-go="${j}"><span>${esc(k.no || "")}</span><span>${esc(k.name)}</span><small>${j + 1}</small></button></li>`; }).join("")}</ul></div>${folio}`;
    if (R.t === "colophon") return `<div class="pin"><div class="kick">奥付</div><h2>${esc(r.name)}</h2><p>${esc(NAMES.library)} 蔵。中身は mitsulab の連作《${esc(NAMES.series)}》のデータから組みました。図版は保護期間の満了した美術作品（各館のオープンアクセス・CC0／パブリックドメイン）と、Wikimedia Commons の CC の写真です。一点ごとの権利と元のページは、各頁の札にあります。CC BY-SA の写真は、この画面の中だけで使います。</p><p><a href="${esc(r.page)}" target="_blank" rel="noopener">${esc(NAMES.series)}で「${esc(r.name)}」をひらく</a></p></div>${folio}`;
    const k = keiOf(r, R.k);
    if (R.t === "kei") { const sub = S.h !== k.name ? `<p class="sub">${esc(k.no || "")}　${esc(k.name)}　<span class="yomi">${esc(k.yomi)}</span></p>` : `<div class="yomi">${esc(k.yomi)}　${esc(k.en || "")}</div>`;
      return `<div class="pin" style="--c:${r.acc}"><div class="kick">${esc(k.no || "")}</div><h2>${esc(S.h)}</h2>${sub}<p>${esc(k.lead)}</p>${k.invite ? `<h3>やってみる</h3><p>${esc(k.invite)}</p>` : ""}${(b => b ? `<h3>${single() ? "上" : "左"}の絵の背景</h3><p>${esc(b)}</p>` : "")(window.HAIKEI?.[r.slug]?.[k.id]?.w?.[S.L.wi]?.[2])}${k.snd ? `<h3>借りた録音</h3><p style="font-size:15px">${esc(k.snd.label)}（${esc(k.snd.where)}）。録音者・権利は${esc(NAMES.museum)}の札に。</p>` : ""}</div>${folio}`; }
    if (R.t === "hito") { const h = window.HAIKEI?.[r.slug]?.[k.id]?.h || []; return `<div class="pin"><div class="kick">${esc(k.no || "")}　${esc(k.name)}</div><h2>${esc(S.h)}</h2>${h.map(([a, p, t]) => `<h3>${esc(a)}　<small>${esc(p)}</small></h3><p>${esc(t)}</p>`).join("")}</div>${folio}`; }
    if (R.t === "layers") return `<div class="pin"><div class="kick">${esc(k.no || "")}　${esc(k.name)}　景のはなし</div><h2>${esc(S.h)}</h2>${k.layers.map(([a, t]) => `<h3>${esc(a)}</h3><p>${esc(t)}</p>`).join("")}</div>${folio}`;
    const w = k.works[R.wi], hb = window.HAIKEI?.[r.slug]?.[k.id]?.w?.[R.wi], bg = hb?.[2], note = hb ? hb[0] + hb[1] : w.note;   // 作品の背景（2026-12-11）
    return `<div class="pin"><div class="kick">${esc(k.no || "")}　${esc(k.name)}</div><h2>${esc(S.h)}</h2>${note ? `<p>${esc(note)}</p>` : `<p>${esc(w.title || "")}</p>`}${bg ? `<h3>この作品の背景</h3><p>${esc(bg)}</p>` : ""}</div>${folio}`;
  }
  function wire(el) {
    el.querySelectorAll("[data-go]").forEach(x => x.onclick = () => jumpTo(+x.dataset.go));
    el.querySelectorAll("[data-zoom]").forEach(x => x.onclick = () => { const [kid, wi] = x.dataset.zoom.split("/"); const w = keiOf(st.b.r, kid)?.works[+wi]; if (w) openZoom(w); });
  }
  function fillL(el, s) { el.innerHTML = s == null ? "" : leftHTML(st.sp[s]); wire(el); }
  function fillR(el, s) { el.innerHTML = s == null ? "" : (single() ? `<div class="stack">${leftHTML(st.sp[s])}${rightHTML(st.sp[s], s)}</div>` : rightHTML(st.sp[s], s)); wire(el); }
  function render(speak = true) {
    $("spread").classList.toggle("single", single());
    fillL($("pgL"), st.s); fillR($("pgR"), st.s);
    const tot = st.sp.length;
    $("rdPos").textContent = `${st.s + 1} / ${tot}`;
    $("rdPrev").disabled = st.s <= 0; $("rdNext").disabled = st.s >= tot - 1;
    $("curlPrev").hidden = st.s <= 0; $("curlNext").hidden = st.s >= tot - 1;
    $("rdAoi").textContent = st.aloud ? `${NAMES.guide}が読む：オン` : `${NAMES.guide}が読む：オフ`; $("rdAoi").setAttribute("aria-pressed", String(st.aloud));
    const nx = st.sp[st.s + 1]; if (nx?.L.wi != null && st.b.r) { const w = keiOf(st.b.r, nx.L.k)?.works[nx.L.wi]; if (w?.f) { const im = new Image(); im.src = w.f; } }
    if (speak && st.aloud) { const S = st.sp[st.s]; onSpread?.(single() ? S.say.filter(x => !/^左の頁は/.test(x)) : S.say, S); }   // スマホは上下に並ぶので、「左の頁は」の一言は読まない
  }
  function turn(dir) {
    const ns = st.s + dir; if (ns < 0 || ns >= st.sp.length || st.busy) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.dataset.rm === "1";
    if (reduce || single()) { st.s = ns; render(); $("pgR").querySelector(".pin")?.scrollTo?.(0, 0); return; }
    st.busy = true;
    const sp = $("spread"), leaf = document.createElement("div"); leaf.className = "leaf";
    const front = document.createElement("div"), back = document.createElement("div");
    front.className = "pg " + (dir > 0 ? "r" : "l"); back.className = "pg bk " + (dir > 0 ? "l" : "r");
    if (dir > 0) { front.innerHTML = rightHTML(st.sp[st.s], st.s); back.innerHTML = leftHTML(st.sp[ns]); leaf.style.left = "50%"; leaf.style.transformOrigin = "left center"; fillR($("pgR"), ns); }
    else { front.innerHTML = leftHTML(st.sp[st.s]); back.innerHTML = rightHTML(st.sp[ns], ns); leaf.style.left = "0"; leaf.style.transformOrigin = "right center"; fillL($("pgL"), ns); }
    leaf.append(front, back); sp.appendChild(leaf);
    requestAnimationFrame(() => requestAnimationFrame(() => { leaf.style.transform = dir > 0 ? "rotateY(-180deg)" : "rotateY(180deg)"; }));
    const end = () => { leaf.remove(); st.s = ns; render(); st.busy = false; };
    leaf.addEventListener("transitionend", end, { once: true }); setTimeout(() => { if (st.busy) end(); }, 1100);
  }
  function jumpTo(s) { if (s < 0) return; st.s = s; render(); }
  function open(i) {
    st.i = i; st.b = BOOKS_[i]; st.sp = PAGES[st.b.id] || []; st.s = 0;
    $("rdTitle").textContent = `${st.b.name}　─　${NAMES.library}`;
    $("reader").hidden = false; document.body.classList.add("reading"); render(); $("rdNext").focus({ preventScroll: true });
  }
  function close() { $("reader").hidden = true; document.body.classList.remove("reading"); st.i = -1; onClose?.(); }
  $("rdPrev").onclick = () => turn(-1); $("rdNext").onclick = () => turn(1); $("rdClose").onclick = close;
  $("rdToc").onclick = () => { const n = st.sp.findIndex(p => p.R.t === "toc"); jumpTo(n < 0 ? 0 : n); };
  $("rdAoi").onclick = () => { st.aloud = !st.aloud; render(st.aloud); if (!st.aloud) onSpread?.(null); };
  // 頁の角：押すとめくる。つまんで引くと、引いたぶんだけめくれて、離すと最後までめくる
  for (const [id, dir] of [["curlNext", 1], ["curlPrev", -1]]) {
    const el = $(id); let x0 = null;
    el.addEventListener("pointerdown", e => { e.stopPropagation(); x0 = e.clientX; el.classList.add("drag"); el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", e => { if (x0 == null) return; const k = Math.min(1.8, 1 + Math.abs(e.clientX - x0) / 120); el.querySelector("i").style.transform = `scale(${k})`; });
    el.addEventListener("pointerup", e => { e.stopPropagation(); x0 = null; el.classList.remove("drag"); el.querySelector("i").style.transform = ""; turn(dir); });
  }
  // 指でめくる
  let sx = null;
  $("book").addEventListener("pointerdown", e => { if (e.target.closest("button,a,img")) return; sx = e.clientX; });
  $("book").addEventListener("pointerup", e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1); });
  addEventListener("resize", () => { if (st.i >= 0) render(false); });
  return { open, close, goto: jumpTo, get isOpen() { return st.i >= 0; }, key(e) { if (st.i < 0) return false; if (e.key === "ArrowRight" || e.key === "PageDown") turn(1); else if (e.key === "ArrowLeft" || e.key === "PageUp") turn(-1); else if (e.key === "Escape") close(); else return false; e.preventDefault(); return true; }, state: st, turn };
}
