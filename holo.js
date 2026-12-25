/* 館の 3D 模型と、空中に浮く 3D の表示（2026-10-09）。
   本人（2026-10-09）：「部屋に入ったときのグラフィックを、3D 空間に重なる 3D デザインに（平面の札ではなく、空中に浮く立体の表示）。
   広間の中央に博物館の 3D 模型を置き、触れると、館の 3D 模型と部屋の名前・ジャンルの名前が出て、それを押すと移動できる。
   広間だけでなく、どこからでも画面上で 3D 地図を開ける（ボタン一つ）。」
   - 模型は略図：部屋はどれも同じ長さ（LM m）の帯にし、区画（鳥・けもの…）を色の段で見せる（館内の地図と同じ考え方）。
   - 三つの使い方：①広間のまん中の台の上の模型（world）②どこからでも開く 3D 地図（カメラの前に浮かぶ）③部屋に入ったときの、その部屋の立体の札と区画の帯。
   - 押せるもの：部屋（一度目で区画の名が出る・二度目でその部屋へ）・区画（そこへ歩く）・書架の間・広間。 */

const LM = 21;   // 略図の部屋の長さ（m）

export function createHolo(o) {
  const { THREE, scene, camera, rooms, ENT, LIB_FACE, NF, faceTh, HA, R, HALF, DOOR, VEST, LIB, libWorld, NAMES, GOTH, MINCHO } = o;
  const RR = R / Math.cos(HA);
  const WF = (f, u, v) => new THREE.Vector3(f.d.x * (R + u) + f.p.x * v, 0, f.d.y * (R + u) + f.p.y * v);
  const pickables = [];

  // ---------------------------------------------------------------- 部品
  function prism(cs, h, col, op, y0 = 0) {   // 床の多角形（world の xz）を、高さ h の立体に
    const s = new THREE.Shape(); cs.forEach((p, k) => k ? s.lineTo(p.x, -p.z) : s.moveTo(p.x, -p.z)); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .55, roughness: .4, metalness: .1, transparent: true, opacity: op, depthWrite: op > .9 }));
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), new THREE.LineBasicMaterial({ color: 0x6b4d1c, transparent: true, opacity: .7 }));
    m.add(e); return m;
  }
  function label(text, sub, wM, opt = {}) {   // いつも見る人を向く札（スプライト）
    const px = 512, c = document.createElement("canvas"), g = c.getContext("2d");
    const big = Math.round(px * (opt.size || .2)), small = Math.round(big * .55);
    g.font = `700 ${big}px ${opt.mincho ? MINCHO : GOTH}`; const tw = Math.max(g.measureText(text).width, sub ? (g.font = `${small}px ${GOTH}`, g.measureText(sub).width) : 0);
    c.width = Math.ceil(tw + big * 1.1); c.height = Math.ceil(big * (sub ? 2.15 : 1.5));
    const r = big * .09;
    g.fillStyle = opt.bg || "rgba(250,245,233,.96)"; g.beginPath(); g.roundRect(2, 2, c.width - 4, c.height - 4, r); g.fill();
    g.strokeStyle = opt.edge || "#9a7434"; g.lineWidth = Math.max(3, big * .05); g.stroke();
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = opt.fg || "#2f2317";
    g.font = `700 ${big}px ${opt.mincho ? MINCHO : GOTH}`; g.fillText(text, c.width / 2, sub ? c.height * .37 : c.height / 2);
    if (sub) { g.font = `${small}px ${GOTH}`; g.fillStyle = "#5c4a33"; g.fillText(sub, c.width / 2, c.height * .74); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    sp.scale.set(wM, wM * c.height / c.width, 1); sp.renderOrder = 30; return sp;
  }

  // ---------------------------------------------------------------- 模型（world の寸法・略図）。opt.labels＝部屋の名、opt.zonesFor＝区画の名を出す部屋の番号
  function buildModel(opt = {}) {
    const g = new THREE.Group(), H = 2.4;
    const lob = []; for (let k = 0; k < NF; k++) { const a = faceTh(k) + HA; lob.push(new THREE.Vector3(Math.sin(a) * RR, 0, -Math.cos(a) * RR)); }
    const hub = prism(lob, H * 1.25, 0xd8c7a4, .9); hub.userData.holo = { t: "hub" }; g.add(hub); pickables.push(hub);
    // 丸屋根（小さな半球）
    const dome = new THREE.Mesh(new THREE.SphereGeometry(RR * .92, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x5f8a78, emissive: 0x2a4a3e, emissiveIntensity: .5, transparent: true, opacity: .55, depthWrite: false }));
    dome.scale.y = .35; dome.position.y = H * 1.25; g.add(dome);
    const ent = prism([WF(ENT, -.2, -DOOR - .4), WF(ENT, VEST, -DOOR - .4), WF(ENT, VEST, DOOR + .4), WF(ENT, -.2, DOOR + .4)], H, 0xb9a888, .85); ent.userData.holo = { t: "hub" }; g.add(ent); pickables.push(ent);
    const libc = [[-LIB.X, -LIB.Z], [LIB.X, -LIB.Z], [LIB.X, LIB.Z + .5], [-LIB.X, LIB.Z + .5]].map(([x, z]) => libWorld(new THREE.Vector3(x, 0, z)));
    const lib = prism(libc, H, 0x7a5532, .92); lib.userData.holo = { t: "lib" }; g.add(lib); pickables.push(lib);
    const parts = { g, rooms: [], lib, hub };
    for (const r of rooms) {
      const KU = LM / r.L, base = prism([WF(r, -.2, -HALF), WF(r, LM, -HALF), WF(r, LM, HALF), WF(r, -.2, HALF)], H * .25, new THREE.Color(r.acc).getHex(), .5);
      base.userData.holo = { t: "room", i: r.i }; g.add(base); pickables.push(base);
      const zs = r.zones?.length ? r.zones : [{ name: r.name, u0: 0, u1: r.L, col: r.acc }];
      const segs = zs.map((z, zi) => {
        const u0 = Math.max(0, (z.u0 ?? 0) * KU), u1 = Math.min(LM, (z.u1 ?? r.L) * KU);
        const m = prism([WF(r, u0 + .15, -HALF + .4), WF(r, u1 - .15, -HALF + .4), WF(r, u1 - .15, HALF - .4), WF(r, u0 + .15, HALF - .4)], H * (.55 + .25 * (zi % 2)), new THREE.Color(z.col || r.acc).getHex(), .82, H * .25);
        m.userData.holo = zs === r.zones ? { t: "zone", i: r.i, zi } : { t: "room", i: r.i }; g.add(m); pickables.push(m); return m;
      });
      let lab = null;
      if (opt.labels) { lab = label(r.name, null, opt.labelW || 9, { size: .2, edge: r.acc }); lab.position.copy(WF(r, LM + 1.5, 0)).setY(H * 2.2); lab.userData.holo = { t: "room", i: r.i }; g.add(lab); pickables.push(lab); }
      const zl = (r.zones || []).map((z, zi) => { const l = label(z.name, `${z.ids.length} 景`, opt.zoneW || 5.2, { size: .18, edge: z.col || r.acc }); const u = ((z.u0 + z.u1) / 2) * KU; l.position.copy(WF(r, u, 0)).setY(H * 1.9); l.visible = false; l.userData.holo = { t: "zone", i: r.i, zi }; g.add(l); pickables.push(l); return l; });
      parts.rooms.push({ base, segs, lab, zl });
    }
    if (opt.labels) {
      const lh = label(NAMES.hub, null, (opt.labelW || 9) * .8, { size: .2 }); lh.position.set(0, H * 3.2, -RR * .55); lh.userData.holo = { t: "hub" }; g.add(lh); pickables.push(lh);
      const ll = label(NAMES.library, null, (opt.labelW || 9) * .8, { size: .2, edge: "#c9a45c" }); ll.position.copy(libWorld(new THREE.Vector3(0, 0, 0))).setY(H * 2.2); ll.userData.holo = { t: "lib" }; g.add(ll); pickables.push(ll);
    }
    return parts;
  }
  const mapPt = (x, z, region, local) => { const reg = region(x, z); if (reg.kind === "room") { const l = local(x, z), r = rooms[l.i]; return WF(r, l.u * LM / r.L, l.v); } return new THREE.Vector3(x, 0, z); };

  // ---------------------------------------------------------------- ①広間のまん中の台と模型
  const SC_P = 1 / 50;
  const ped = new THREE.Group(); ped.position.set(0, 0, -1.9); scene.add(ped);
  // 2026-12-25 写実に：石の脚・黒い石の天板・青銅の館の模型。部屋の名は、その部屋のある向きに刻む。押すと 3D 地図がひらく
  { const m = o.hall.dai({ NF, faceTh, names: [...rooms.map(r => [r.th, r.name]), [LIB_FACE.th, NAMES.library], [ENT.th, "玄関"]] }); m.children[0].raycast = THREE.Mesh.prototype.raycast; m.children[0].userData.holo = { t: "open" }; pickables.push(m.children[0]); ped.add(m); }
  const pm = { g: new THREE.Group() };
  const pedHint = label("館の地図", null, .46, { size: .2, mincho: 1 }); pedHint.material.depthTest = true; pedHint.position.set(0, .47, .46);   /* 2026-12-25 絵の前に浮いて見えたので、台の石の脚へ */   /* 2026-11-22 スマホは奥の名札と重なるので出さない（下の毎こまの判定で） */ pedHint.userData.holo = { t: "open" }; ped.add(pedHint); pickables.push(pedHint);

  // ---------------------------------------------------------------- ②どこからでも開く 3D 地図（カメラの前に浮かぶ）
  if (!camera.parent) scene.add(camera);
  const holo = new THREE.Group(); holo.visible = false; camera.add(holo);
  const hm = buildModel({ labels: true, labelW: 13, zoneW: 8.5 }); holo.add(hm.g);
  { const back = new THREE.Mesh(new THREE.CircleGeometry(R + LM + 6, 48), new THREE.MeshBasicMaterial({ color: 0xf6efe0, transparent: true, opacity: .9, depthTest: false, depthWrite: false, toneMapped: false }));
    back.rotation.x = -Math.PI / 2; back.position.y = -.3; back.renderOrder = 10; back.userData.bg = true; hm.g.add(back);
    const rim = new THREE.Mesh(new THREE.RingGeometry(R + LM + 5.4, R + LM + 6, 64), new THREE.MeshBasicMaterial({ color: 0x9a7434, transparent: true, opacity: .9, depthTest: false, toneMapped: false, side: THREE.DoubleSide }));
    rim.rotation.x = -Math.PI / 2; rim.position.y = -.25; rim.renderOrder = 11; rim.userData.bg = true; hm.g.add(rim); }
  hm.g.rotation.x = .9;
  const meMk = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3, 10), new THREE.MeshBasicMaterial({ color: 0xb8402c, depthTest: false, toneMapped: false })); meMk.renderOrder = 31;
  const meG = new THREE.Group(); meMk.rotation.x = -Math.PI / 2; meG.add(meMk); hm.g.add(meG);
  const meLab = label("いまここ", null, 6, { size: .2, bg: "#b8402c", edge: "#fff8e6", fg: "#fffaf0" }); hm.g.add(meLab);
  const aoiMk = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 8), new THREE.MeshBasicMaterial({ color: 0x2f7f78, depthTest: false, toneMapped: false })); aoiMk.renderOrder = 31; hm.g.add(aoiMk);
  hm.g.traverse(m => { if (m.material) { m.material.depthTest = false; m.material.depthWrite = false; if (!m.userData.bg) m.renderOrder = Math.max(m.renderOrder || 0, 20); } });
  let focus = -1, openT = 0;
  function layoutHolo() {
    const asp = camera.aspect, d = 1.5, halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * d * asp, rad = Math.min(.62, halfW * (asp < .8 ? .8 : .92));
    hm.g.scale.setScalar(rad / (R + LM + 6)); holo.position.set(0, asp < .8 ? -.05 : -.12, -d);
  }
  function setFocus(i) {
    focus = i;
    hm.rooms.forEach((R_, k) => { for (const l of R_.zl) l.visible = k === i; if (R_.lab) R_.lab.material.opacity = i < 0 || k === i ? 1 : .55; for (const s of R_.segs) s.material.opacity = i < 0 || k === i ? .82 : .35; });
  }
  function open() { layoutHolo(); setFocus(-1); holo.visible = true; pedHint.visible = false; pm.g.visible = false; openT = 0; holo.scale.setScalar(.6); o.onOpen?.(); }
  function close() { holo.visible = false; pedHint.visible = true; pm.g.visible = true; setFocus(-1); o.onClose?.(); }

  // ---------------------------------------------------------------- ③部屋に入ったときの立体の札と区画の帯
  const card = new THREE.Group(); card.visible = false; camera.add(card);
  let cardT = 0, cardPos = null, cardRoom = -1, cardP = 1;
  // 札の置き場所と大きさ（画面の画素で決める。スマホで下の字幕のぶん絵をずらしているときも、同じ所に出る）
  function cardOku(k = 1, y = 0) { const v = camera.view?.enabled ? camera.view : null, H_ = v ? v.fullHeight : innerHeight, p = 2 * 1.7 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / H_; card.scale.setScalar(p / cardP); card.position.set(0, (H_ / 2 - (v ? v.offsetY : 0) - (camera.aspect < .8 ? 80 : 104) - (1 - k) * -14) * p + y, -1.7); }
  function showRoom(i, me) {
    for (const c of [...card.children]) { card.remove(c); c.traverse(m => { m.geometry?.dispose(); m.material?.map?.dispose(); m.material?.dispose?.(); const k = pickables.indexOf(m); if (k >= 0) pickables.splice(k, 1); }); }
    const r = rooms[i]; cardRoom = i;
    // 2026-12-25 絵にかからないように、上寄りに小さく：真鍮の細い縁の札（部屋の名と一言）の下に、区画の札を細い棒で吊る。字の大きさは画面の画素で決める。区画の札は押すとそこへ歩く
    const pm_ = 2 * 1.7 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / innerHeight, tate = camera.aspect < .8, D2 = 2.5, sin = new THREE.MeshBasicMaterial({ color: 0xb08a45, transparent: true, depthTest: false, toneMapped: false });
    const ita = (w, h, kaku, x, y, z, ro, data) => {   // 札 1 枚（w, h は画面の画素）
      const c = document.createElement("canvas"); c.width = Math.round(w * D2); c.height = Math.round(h * D2); const g = c.getContext("2d"); g.scale(D2, D2);
      const p = g.createLinearGradient(0, 0, 0, h); p.addColorStop(0, "#fdf9ef"); p.addColorStop(1, "#f3ead6"); g.fillStyle = p; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle"; kaku(g, w, h);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const W = w * pm_, H_ = h * pm_, e = 1.6 * pm_, q = new THREE.Group();
      const atu = new THREE.Mesh(new THREE.BoxGeometry(W + 2 * e, H_ + 2 * e, .012), sin); atu.renderOrder = ro; const men = new THREE.Mesh(new THREE.PlaneGeometry(W, H_), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })); men.position.z = .0075; men.renderOrder = ro + 1;
      if (data) for (const m of [atu, men]) { m.userData.holo = data; pickables.push(m); } q.add(atu, men); q.position.set(x * pm_, -y * pm_, z); card.add(q); return q; };
    const hakaru = document.createElement("canvas").getContext("2d"), haba = (s, f) => (hakaru.font = f, hakaru.measureText(s).width);
    const f1 = `600 ${tate ? 25 : 29}px ${MINCHO}`, f2 = `500 ${tate ? 13 : 14}px ${MINCHO}`, k1 = `第${"一二三四五六七八九十"[i] || i + 1}室`, tw = Math.max(haba(k1, f2) + 16 + haba(r.name, f1), haba(r.desc, f2)) + 56, th = tate ? 66 : 74;
    ita(tw, th, (g, w, h) => { const a = haba(k1, f2), b = haba(r.name, f1), x0 = (w - a - 14 - b) / 2; g.textAlign = "left"; g.fillStyle = "#6b4d1c"; g.font = f2; g.fillText(k1, x0, h * .39 + 3); g.fillStyle = "#2f2317"; g.font = f1; g.fillText(r.name, x0 + a + 14, h * .39); g.textAlign = "center"; g.fillStyle = "#5c4a33"; g.font = f2; g.fillText(r.desc, w / 2, h * .76); }, 0, th / 2, 0, 40);
    const zs = r.zones?.length > 1 ? r.zones : null; let y = th;
    if (zs) {
      const z1 = `600 ${tate ? 15 : 16}px ${MINCHO}`, z2 = `500 12.5px ${MINCHO}`, SA = 8, zh = 44, max = tate ? innerWidth - 24 : 620; const L = [[]]; let x = 0;
      zs.forEach((z, zi) => { const k = `${z.ids.length} 景`, w = haba(z.name, z1) + 8 + haba(k, z2) + 26; if (x && x + w > max) { L.push([]); x = 0; } L.at(-1).push({ z, zi, k, w }); x += w + SA; });
      for (const G of L) { const W = G.reduce((a, q) => a + q.w, 0) + SA * (G.length - 1); let x = -W / 2; y += 12;
        for (const q of G) { const cx = x + q.w / 2; if (Math.abs(cx) < (G === L[0] ? tw / 2 - 6 : 1e4)) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4 * pm_, 13 * pm_), sin); b.position.set(cx * pm_, -(y - 5.5) * pm_, -.002); b.renderOrder = 39; card.add(b); }
          ita(q.w, zh - 8, (g, w, h) => { const a = haba(q.z.name, z1), b = haba(q.k, z2), x0 = (w - a - 7 - b) / 2; g.fillStyle = q.z.col || r.acc; g.fillRect(0, h - 3, w, 3); g.textAlign = "left"; g.fillStyle = "#2f2317"; g.font = z1; g.fillText(q.z.name, x0, h * .47); g.fillStyle = "#5c4a33"; g.font = z2; g.fillText(q.k, x0 + a + 7, h * .5); }, cx, y + (zh - 8) / 2, 0, 41, { t: "zone", i, zi: q.zi }); x += q.w + SA; }
        y += zh - 8; }
    }
    cardP = pm_; cardOku();  card.visible = true; cardT = 0; cardPos = me.clone(); card.traverse(m => { if (m.material) m.material.opacity = 0; });
  }
  // 2026-10-14 11 人：スマホで区画の札「暮らし」「世界の雨」が碧の顔にかかった → 縦長では札を上へ（.12 → .33）
  function hideRoom() { card.visible = false; cardRoom = -1; }
  function foldRoom() { if (card.visible && cardT < 9) cardT = 9; }   // そっと消しはじめる

  // ---------------------------------------------------------------- 毎こま
  function tick(dt, me, yaw, region, local, aoiPos, t) {
    { const pw = ped.getWorldPosition(new THREE.Vector3()); const dx = me.x - pw.x, dz = me.z - pw.z, d = Math.hypot(dx, dz) || 1; pedHint.visible = innerWidth >= 500 && !holo.visible && d > 2.6; pedHint.position.set(dx / d * .54, .47, dz / d * .54); }   // 近づいたら札を消す（2026-10-14 11 人：台の上の絵を半分隠した）
    if (holo.visible) {
      openT += dt; const k = Math.min(1, openT / .35); holo.scale.setScalar(.6 + .4 * (1 - (1 - k) ** 3));
      const q = mapPt(me.x, me.z, region, local); meG.position.set(q.x, 4.2, q.z); meG.rotation.y = yaw + Math.PI; meLab.position.set(q.x, 9, q.z);
      if (aoiPos) { const a = mapPt(aoiPos.x, aoiPos.z, region, local); aoiMk.visible = true; aoiMk.position.set(a.x, 4, a.z); } else aoiMk.visible = false;
    }
    if (card.visible) {
      cardT += dt; const k = 1 - (1 - Math.min(1, cardT / .4)) ** 3; cardOku(k, Math.sin(t * 1.3) * .003);
      if (cardT < 9 && cardPos && Math.hypot(me.x - cardPos.x, me.z - cardPos.z) > 3.2) cardT = 9;   // 奥へ歩きだしたら、早めに消える
      const f = cardT > 9 ? Math.max(0, 1 - (cardT - 9) / .5) : k; card.traverse(m => { if (m.material) m.material.opacity = f; }); if (cardT > 9 && f <= 0) hideRoom();
    }
  }
  // 押されたもの：{ t: "open" | "hub" | "lib" | "room" | "zone", i, zi }
  function hit(ray) {
    const vis = pickables.filter(m => { let p = m; while (p) { if (!p.visible) return false; p = p.parent; } return true; });
    const order = [...vis.filter(m => m.isSprite), ...vis.filter(m => !m.isSprite)];
    const hs = ray.intersectObjects(order, false); if (!hs.length) return null;
    const sp = hs.find(h => h.object.isSprite && (holo.visible || card.visible ? isHolo(h.object) : true));
    const h0 = sp || hs[0]; let m = h0.object; while (m && !m.userData.holo) m = m.parent;
    return m ? { ...m.userData.holo, dist: h0.distance, holo: isHolo(h0.object) } : null;
  }
  const isHolo = m => { while (m) { if (m === holo || m === card) return true; m = m.parent; } return false; };
  return { open, close, showRoom, hideRoom, foldRoom, tick, hit, setFocus, get open_() { return holo.visible; }, get focus() { return focus; }, get cardRoom() { return cardRoom; }, ped, layoutHolo };
}
