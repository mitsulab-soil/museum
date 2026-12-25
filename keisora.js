// 景の空（2026-12-25）：碧が話している景・見上げている景の雨・風・雪・月・日を、その部屋のガラスの天井と窓、部屋の明るさに出す。
// 言葉のちがいで、同じ天井の空が変わる。画の式は building.js（天井）と hall.js（窓）。ここは値の表と、なだらかな移り変わりだけ。
//   a＝量（雨・木の葉・雪・月や日の強さ） g＝粒の大きさ（風・月・日は雲の多さ） f＝かすみ h＝日ざし v＝速さ s＝横の流れ c＝空の色と明るさ
//   n＝強さの波（降ってはやむ・強まりゆるむ） p＝波のひとめぐり（秒）。1 がその部屋のふだん。
const E = (a, g, f, h, v, s, c, n = 0, p = 14) => ({ a, g, f, h, v, s, c, n, p });
export const SORA = {
  ame: {
    shigure: E(.95, 1, .06, .30, 1, 0, [.96, .98, 1.0], .95, 16), samidare: E(1.15, .95, .20, 0, 1, 0, [.76, .81, .88]), yudachi: E(1.7, 1.6, .20, 0, 1.6, 0, [.56, .62, .71]), murasame: E(1.3, 1.25, .10, 0, 1.2, 0, [.72, .78, .85], .55, 11),
    harusame: E(.36, .5, .32, 0, .6, 0, [1.05, 1.05, 1.03]), akisame: E(.9, .85, .22, 0, .9, 0, [.73, .80, .88]), kirisame: E(.08, .4, .72, 0, .4, 0, [.98, 1.0, 1.03]), kitsune: E(.5, .7, 0, 1, .9, 0, [1.12, 1.06, .95]), jiu: E(.8, .9, .10, 0, .9, 0, [.90, .95, .97]),
    varsha: E(1.7, 1.5, .28, 0, 1.5, 0, [.62, .68, .69]), jangma: E(1.3, 1.1, .26, 0, 1.1, 0, [.66, .72, .79]), garua: E(.05, .4, .85, 0, .35, 0, [.93, .95, .96]), kanilehua: E(.3, .45, .40, 0, .6, 0, [.92, .99, .96]),
  },
  kaze: {
    nowaki: E(1.9, 1.5, .12, 0, 3.0, 3.0, [.68, .74, .79]), kogarashi: E(1.8, .7, 0, 0, 2.4, 2.6, [.96, .98, 1.04]), haruichiban: E(1.5, 1.2, .15, 0, 2.6, 2.4, [1.05, 1.0, .92]), kochi: E(.8, .8, .05, 0, .9, .6, [1.03, 1.02, .98]),
    kunpu: E(.9, .6, 0, 0, .9, .7, [1.03, 1.07, .94]), nagi: E(0, .5, .05, 0, .02, 0, [1.05, 1.01, .94]), oroshi: E(1.5, .9, 0, 0, 2.4, 2.6, [.86, .92, 1.04]), mistral: E(1.3, .1, 0, 0, 2.6, 2.6, [1.04, 1.08, 1.13]),
    scirocco: E(1.1, 1.0, .55, 0, 1.8, 1.8, [1.05, .95, .76]), zephyr: E(.45, .5, .03, 0, .5, .3, [1.04, 1.04, 1.0]), harmattan: E(1.0, .9, .70, 0, 1.6, 1.6, [1.02, .92, .74]), buran: E(1.7, 1.6, .42, 0, 3.0, 3.2, [.80, .88, .99]),
  },
  yuki: {
    botanyuki: E(1.0, 1.9, .10, 0, .75, 0, [.98, 1.0, 1.02]), sasameyuki: E(.7, .6, .04, 0, .8, .1, [.98, 1.0, 1.03]), kazahana: E(.22, .7, 0, .8, .8, .7, [1.10, 1.08, 1.02]), dokayuki: E(2.1, 1.5, .55, 0, 1.2, .3, [.98, 1.02, 1.07]),
    zarameyuki: E(0, 1, 0, .7, 1, 0, [1.08, 1.06, 1.0]), jifubuki: E(1.9, .85, .60, 0, 1.2, 4.0, [1.0, 1.04, 1.09]), rikka: E(.5, 1.1, 0, 0, .5, 0, [1.0, 1.02, 1.05]), qanik: E(1.0, 1, .05, 0, .9, .1, [.96, 1.0, 1.04]),
  },
  tsuki: {
    mikazuki: E(.35, 1, 0, 0, 1, 0, [1.5, 1.2, 1.28]), yumihari: E(.7, 1, 0, 0, 1, 0, [1.2, 1.12, 1.15]), mochizuki: E(1.3, 1, 0, 0, 1, 0, [1.15, 1.15, 1.10]), izayoi: E(1.2, 1, .05, 0, 1, 0, [1.10, 1.08, 1.05]), ariake: E(.5, 1, .10, 0, 1, 0, [2.1, 2.1, 2.2]),
    meigetsu: E(1.35, 1, 0, 0, 1, 0, [1.2, 1.15, 1.0]), oborozuki: E(.8, 1, .75, 0, 1, 0, [1.25, 1.22, 1.15]), kangetsu: E(1.4, 1, 0, 0, 1, 0, [1.0, 1.12, 1.3]), gesshoku: E(.2, 1, 0, 0, 1, 0, [1.05, .76, .68]), moyo: E(1.3, 1, 0, 0, 1, 0, [1.1, 1.1, 1.1]),
  },
  taiyo: {
    hinode: E(.9, 1, .12, 0, 1, 0, [1.12, .82, .64]), yuhi: E(.9, 1, .08, 0, 1, 0, [1.12, .74, .53]), hakumei: E(.1, 1, .10, 0, 1, 0, [.64, .68, .94]), byakuya: E(.7, 1, .10, 0, 1, 0, [1.05, .93, .82]), kagerou: E(1.3, 1, .10, 0, 1, 0, [1.12, 1.04, .92]),
    komorebi: E(1, 1, 0, 0, 1, 0, [.98, 1.10, .85]), nisshoku: E(.35, 1, 0, 0, 1, 0, [.62, .66, .73]), aurora: E(0, 1, 0, 0, 1, 0, [.80, .50, .56]), nichirin: E(1.5, 1, 0, 0, 1, 0, [1.12, 1.08, 1.0]), hideri: E(1.4, 1, .10, 0, 1, 0, [1.18, 1.08, .92]),
  },
};
// 日の部屋の窓：写真の空のどこを見るか [横, 縦, 段（1 上・−1 下・2 森の写真・3 オーロラ）, 裏返し, 窓に見える色と明るさ 赤・緑・青]
export const UTUSI = { hinode: [.12, -.20, 1, 1, .84, .50, .36], yuhi: [-.22, -.19, 1, 0, .54, .28, .14], hakumei: [.36, -.15, -1, 0, .20, .20, .37], byakuya: [.14, -.10, 1, 0, .66, .52, .38], kagerou: [.02, .12, -1, 0, .50, .66, .84], komorebi: [0, .10, 2, 0, .92, .96, .74], nisshoku: [.02, .20, -1, 0, .17, .21, .31], aurora: [0, 0, 3, 0, 1, 1, 1], nichirin: [-.22, .16, 1, 0, .50, .46, .40], hideri: [.02, .24, -1, 0, .36, .60, .94] };
// 月の部屋の窓：その月が出ている時刻の空の色と明るさ（夕方の三日月・日が昇ってからの有明・夜ふけの望月）
export const YORU = { mikazuki: [.62, .44, .56], yumihari: [.46, .44, .72], mochizuki: [.24, .30, .58], izayoi: [.24, .30, .58], ariake: [.86, .98, 1.22], meigetsu: [.27, .32, .58], oborozuki: [.42, .45, .56], kangetsu: [.18, .26, .56], gesshoku: [.20, .18, .34], moyo: [.24, .30, .58] }, YUGURE = [.52, .55, .86];
const HUTU = [0, 0, 0, 0, 1, 1, 1];
const FUDAN = E(1, 1, 0, 0, 1, 0, [1, 1, 1]);   // その部屋のふだんの空
const KARE = { kogarashi: .95, oroshi: .85, buran: .9, harmattan: .55, haruichiban: .45, kochi: .25, mistral: .15, nowaki: .12 };   // かぜの部屋の木の葉：晩秋から早春の風は枯れ色
// 窓に出す月の、太陽からの離れ（度。＋＝満ちてゆく、−＝欠けてゆく、360 を足した値＝月食）
export const TUKI = { mikazuki: 34, yumihari: 90, mochizuki: 179, izayoi: -167, ariake: -118, meigetsu: 179, oborozuki: 178, kangetsu: 176, gesshoku: 539, moyo: 179 };
const OTO = .82, TUYO = .7;   // 灯を落とすときの、灯の下げ幅と空の光の上げ幅

export function createKeisora({ B, rooms, terasu, mori }) {
  let tuK = null, md = HUTU; const com = B.com, moto = rooms.map((r, i) => [0, 1, 2, 3].map(k => B.uG[i * 4 + k].clone())), ima = { a: 1, g: 1, f: 0, h: 0, v: 1, s: 0, c: [1, 1, 1] };
  let heya = -1, tm = 0, yoko = 0, t0 = 0, kei = null, aru = false, ku = 0, kuT = 0, ka = 0;   // ka＝葉の枯れぐあい、ku＝壁の灯を落とした度合い（外の空の光だけで見る。目がなれるぶん、空の光は少し強く見える）
  const hikari = i => { const s = 1 + TUYO * ku, k = .72 + .28 * ku, c = ima.c; for (let q = 0; q < 4; q++) { const m = moto[i][q], o = B.uG[i * 4 + q]; if (q === 1) o.copy(m).multiplyScalar(1 - OTO * ku); else o.set(m.x * s * (1 + (c[0] - 1) * k), m.y * s * (1 + (c[1] - 1) * k), m.z * s * (1 + (c[2] - 1) * k)); } terasu(i); };
  const modosu = i => { for (let q = 0; q < 4; q++) B.uG[i * 4 + q].copy(moto[i][q]); terasu(i); };
  const st = {
    get kei() { return kei; }, kurasu(v) { kuT = v; },
    // 月の部屋だけ：窓の向こうの、その向きに、その名の月を出す。出したら true
    tuki(k, d) { const e = rooms[k.room].slug === 'tsuki' ? TUKI[k.id] || 0 : 0; tuK = k; com.uTu.value.set(d.x, d.y, d.z, e * Math.PI / 180 || (k.id === 'nichirin' ? 1 : 0)); return !!e; }, aru: k => !!SORA[rooms[k.room].slug]?.[k.id],
    // i＝いまいる部屋（いなければ −1）、k＝その景（なければ、ふだんの空へもどる）
    tick(dt, i, k) {
      if (i !== heya) { if (heya >= 0) modosu(heya); heya = i; Object.assign(ima, { a: 1, g: 1, f: 0, h: 0, v: 1, s: 0, c: [1, 1, 1] }); tm = com.uT.value; yoko = 0; aru = false; ku = kuT = ka = 0; com.uKr.value.set(i < 0 ? -9 : i, tm, 0, 0); com.uKa.value.set(1, 1, 0, 0); com.uKb.value.set(1, 1, 1); }
      if (i < 0) { kei = null; return; }
      if (k !== kei) { kei = k; t0 = 0; } t0 += dt; if (com.uTu.value.w && tuK !== k) com.uTu.value.w = 0;
      if (rooms[i].slug === 'taiyo') {   // 日の部屋：窓に来る空を替える（いちど薄れて、替わって、また見える）
        const w = UTUSI[k?.id] || HUTU, ti = w !== md, u = com.uSk; if (k?.id === 'komorebi') mori?.();
        u.value = ti ? Math.max(0, u.value - dt * 2.6) : Math.min(1, u.value + dt * 1.4); if (ti && u.value <= 0) { md = w; com.uMd.value.set(w[0], w[1], w[2], w[3]); com.uMc.value.set(w[4], w[5], w[6]); }
      } else { com.uSk.value = 1; if (rooms[i].slug === 'tsuki') { const w = YORU[k?.id] || YUGURE, q = com.uMc.value, e = 1 - Math.exp(-dt * 2.4); q.set(q.x + (w[0] - q.x) * e, q.y + (w[1] - q.y) * e, q.z + (w[2] - q.z) * e); } }
      const m = (k && SORA[rooms[i].slug]?.[k.id]) || FUDAN, e = 1 - Math.exp(-dt * 2.4), nami = m.n ? 1 - m.n * (.5 - .5 * Math.cos(t0 / m.p * 6.2832)) : 1; let sa = 0;
      for (const q of ['a', 'g', 'f', 'h', 'v', 's']) { const w = q === 'a' ? m.a * nami : q === 'h' ? m.h * (m.n ? 1 - nami * .8 : 1) : m[q], d = w - ima[q]; sa += Math.abs(d); ima[q] += d * e; }
      { const d = kuT - ku; sa += Math.abs(d); ku += d * (1 - Math.exp(-dt * 1.7)); }
      for (let q = 0; q < 3; q++) { const d = m.c[q] - ima.c[q]; sa += Math.abs(d); ima.c[q] += d * e; }
      tm += dt * ima.v; yoko += dt * ima.s; ka += ((rooms[i].slug === 'kaze' && KARE[k?.id] || 0) - ka) * e; com.uKr.value.set(i, tm % 1000, yoko % 1000, ka); com.uKa.value.set(ima.a, ima.g, ima.f, ima.h); com.uKb.value.set(...ima.c);
      if (sa > .004 || aru) hikari(i); aru = sa > .004;
    },
  };
  return st;
}
