// 句の札：絵の横に掛ける、言葉の一枚。日本語と漢文はたて書き、そのほかの言葉は、その言葉の向きで横書き。
// 切れ目は、読むときの息の切れ目（五・七・五…）に合わせて手で入れた。表にない言葉は、空きと句読点で切る。
const KIRE = `畑うつや|うごかぬ雲も|なくなりぬ
昨日こそ|早苗とりしか|いつのまに|稲葉そよぎて|秋風の吹く
視よ、種播く者まかんとて出づ。|播くとき路の傍らに落ちし種あり、|鳥きたりて啄む。|土うすき磽地に落ちし種あり……|良き地に落ちし種あり、|あるひは百倍、あるひは六十倍、|あるひは三十倍の實を結べり
上つ毛野|佐野の茎立ち|折りはやし|我れは待たむゑ|今年来ずとも
はちす葉の|にごりにしまぬ|心もて|なにかは露を|玉とあざむく
わが君は|千代に八千代に|さざれ石の|巌となりて|苔のむすまで
信濃道は|今の墾道|刈りばねに|足踏ましなむ|沓はけ我が背
土乃益剛，|令甲士作堤大水之旁，|大其下，小其上，|隨水而行。……|歲埤增之，樹以荆棘，|以固其地，|雜之以柏楊，|以備決水。
埴を取りて人・馬及び|種種の物の形を造作り……|是の土物を号けて|埴輪と謂ふ
寺工太良未太。文賈古子。|鑪盤博士將徳白昧淳。|瓦博士麻奈文奴。|陽貴文陵貴文。昔麻帝彌。|畫工白加。……|始作法興寺。
縮版以載，作廟翼翼。|捄之陾陾，度之薨薨。|築之登登，削屢馮馮。
皮紫黑色。肉紅黃色。|煑汁以染紗絹之屬。|爲暑月之衣。
志賀の海女は|藻刈り塩焼き|暇なみ|櫛笥の小櫛|取りも見なくに
神無月|降りみ降らずみ|定めなき|時雨ぞ冬の|はじめなりける
五月雨を|あつめて早し|最上川
夕立の|雨降るごとに|春日野の|尾花が上の|白露思ほゆ
村雨の|露もまだひぬ|まきの葉に|霧立ちのぼる|秋の夕暮
春雨の|しくしく降るに|高円の|山の桜は|いかにかあるらむ
秋萩を|散らす長雨の|降るころは|ひとり起き居て|恋ふる夜ぞ多き
南朝四百八十寺|多少楼台煙雨中
たつた今まで|くわんくわんした|天気であったが、|ええ聞こえた、|狐の嫁入の|そばえ雨
我が欲りし|雨は降り来ぬ|かくしあらば|言挙げせずとも|年は栄えむ
野分のまたの日こそ、|いみじうあはれに|をかしけれ。
木枯の|果はありけり|海の音
桜花|散りぬる風の|なごりには|水なき空に|波ぞ立ちける
東風吹かば|にほひおこせよ|梅の花|あるじなしとて|春を忘るな
目には青葉|山ほととぎす|初鰹
熟田津に|船乗りせむと|月待てば|潮もかなひぬ|今は漕ぎ出でな
吹くからに|秋の草木の|しをるれば|むべ山風を|あらしといふらむ
沫雪の|ほどろほどろに|降りしけば|奈良の都し|思ほゆるかも
夜を寒み|朝戸を開き|出で見れば|庭もはだらに|み雪降りたり
上つ毛野|伊香保の嶺ろに|降ろ雪の|行き過ぎかてぬ|妹が家のあたり
是がまあ|つひの栖か|雪五尺
君がため|山田の沢に|ゑぐ摘むと|雪消の水に|裳の裾濡れぬ
宿かせと|刀投げ出す|雪吹哉
冬ながら|空より花の|散り来るは|雲のあなたは|春にやあるらむ
身にしみて|大根からし|秋の風
せり なずな|ごぎょう はこべら|ほとけのざ|すずな すずしろ|これぞ七草
芋の葉や|月待つ里の|焼畑
不撤薑食，|不多食
秋涼し|手毎にむけや|瓜茄子
鶺鴒が|たたいて見たる|南瓜かな
瓜食めば|子ども思ほゆ|栗食めば|まして偲はゆ
なりひさごといふ物を、|人の得させたりければ、|ある時木の枝に|かけたりければ、|風に吹かれて|鳴りけるを、|かしがましとて捨てつ
道の辺の|茨のうれに|延ほ豆の|からまる君を|はかれか行かむ
振り放けて|三日月見れば|一目見し|人の眉引き|思ほゆるかも
ほととぎす|名をも雲井に|あぐるかな|弓はり月の|いるにまかせて
春花の|貴くあらむと|望月の|満しけむと
山の端に|いさよふ月を|出でむかと|待ちつつ居るに|夜ぞ更けにける
雞聲茅店月，|人跡板橋霜
人有悲歡離合，|月有陰晴圓缺，|此事古難全。|但願人長久，|千里共嬋娟。
不明不暗朧朧月|不暖不寒慢慢風
寒月や|門なき寺の|天高し
向晩意不適|駆車登古原|夕陽無限好|只是近黄昏
東有啟明，|西有長庚。
北海，|北極出地六十五度，|夏至晷景長|六尺七寸八分，|晝八十二刻，|夜一十八刻。
野馬也，|塵埃也，|生物之以息|相吹也
十月之交、|朔月辛卯。|日有食之、|亦孔之醜。
日中有踆烏，|而月中有蟾蜍
旱既大甚|滌滌山川|旱魃為虐|如惔如焚`.split('\n');
const KESU = /[\s　／|]/g, MOTO = new Map(KIRE.map(s => [s.replace(KESU, ''), s.split('|')]));
const MIN = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","KRsub",serif', OU = '"Iowan Old Style","Palatino Linotype",Palatino,"Noto Serif","Hiragino Mincho ProN","KRsub",serif';
const TATE = s => /[ぁ-んァ-ヶ㐀-鿿]/.test(s) && !/[A-Za-z]{3}|[가-힣]/.test(s), MIGI = /[\u0590-\u08FF]/;
const { max, min, ceil, round } = Math;
/** 表にない言葉：空きと句読点で切り、長い所は 12 字までで折る */
export function kiru(q) {
  const t = MOTO.get(q.replace(KESU, '')); if (t) return t; const out = [];
  for (const p of q.replace(/([、。，；！？])/g, '$1|').split(/[\s　／|]+/).filter(Boolean)) { const n = ceil(p.length / 12), k = ceil(p.length / n); for (let i = 0; i < p.length; i += k) out.push(p.slice(i, i + k)); }
  for (let i = 0; i + 1 < out.length;) if (out[i].length + out[i + 1].length <= 9 && out.length > 6) out.splice(i, 2, out[i] + out[i + 1]); else i++;
  return out;
}
// 紙：うすい生成り。すきこんだ繊維と、ふちへ向かうわずかな色のちがい（まっ平らな一色にしない）
function kami(g, W, H, seed) {
  let a = seed >>> 0 || 7; const r = () => ((a = Math.imul(a ^ a >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  const v = g.createLinearGradient(0, 0, W * .2, H); v.addColorStop(0, '#ede3cd'); v.addColorStop(.55, '#e8dcc3'); v.addColorStop(1, '#dfd1b5'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.lineCap = 'round'; const n = round(W * H / 900);
  for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, t = r() * 6.283, l = (.006 + .022 * r() * r()) * W, b = (r() - .5) * 1.4; g.strokeStyle = r() < .55 ? `rgba(255,250,236,${.10 + .22 * r()})` : `rgba(126,96,56,${.03 + .07 * r()})`; g.lineWidth = .5 + r() * .9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(t) * l, y + Math.sin(t) * l, x + Math.cos(t) * l + Math.cos(t + b) * l, y + Math.sin(t) * l + Math.sin(t + b) * l); g.stroke(); }
  const e = g.createRadialGradient(W / 2, H * .46, min(W, H) * .42, W / 2, H / 2, Math.hypot(W, H) * .56); e.addColorStop(0, 'rgba(120,88,44,0)'); e.addColorStop(1, 'rgba(120,88,44,.13)'); g.fillStyle = e; g.fillRect(0, 0, W, H);
}
const SUMI = '#241c15', KO = /[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ]/, TEN = /[、。，．]/, MAWASU = /[ー…‥「」『』（）〔〕〈〉《》―—～：；]/;
function moji(g, c, x, y, f) {   // たて書きの一字（x・y は字の升のまん中）
  if (TEN.test(c)) return g.fillText(c, x + f * .62, y - f * .60); if (KO.test(c)) return g.fillText(c, x + f * .09, y - f * .08);
  if (!MAWASU.test(c)) return g.fillText(c, x, y); g.save(); g.translate(x, y); g.rotate(Math.PI / 2); if (c === 'ー') g.scale(1, -1); g.fillText(c, 0, 0); g.restore();
}
/** 言葉 → { c: 描いた紙, w, h: 大きさ（m） } */
export function kufuda(q, px = 700) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), seed = [...q].reduce((a, s) => Math.imul(a, 31) + s.codePointAt(0) | 0, 7); let w, h;
  if (TATE(q)) {
    const L = kiru(q).map(s => [...s.replace(/[　／]/g, ' ')]), n = L.length, tira = n === 3 && max(...L.map(l => l.length)) < 9 ? 1.15 : 0;   // 句は三行を少しずつ下げて散らす
    const naga = l => l.reduce((a, s) => a + (s === ' ' ? .5 : 1), 0), T = max(...L.map((l, i) => naga(l) + i * tira)), gy = 1.13, gx = n < 4 ? 1.95 : n < 6 ? 1.72 : 1.58;
    const f = min(.105, .80 / (gx * (n - 1) + 1), .92 / (gy * T)), tw = f * (gx * (n - 1) + 1), th = f * gy * T; w = min(1.04, max(.56, tw + .22)); h = min(1.12, max(.80, th + .22));
    c.width = round(w * px); c.height = round(h * px); kami(g, c.width, c.height, seed); g.fillStyle = SUMI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `500 ${(f * px).toFixed(1)}px ${MIN}`;
    L.forEach((l, i) => { const x = (w / 2 + tw / 2 - f / 2 - i * gx * f) * px; let y = (h - th) / 2 + (i * tira + .5) * gy * f; for (const s of l) { if (s === ' ') { y += gy * f * .5; continue; } moji(g, s, x, y * px, f * px); y += gy * f; } });
  } else {
    const rtl = MIGI.test(q), P = q.replace(/([।॥])\s*/g, '$1|').split(/\s*[|\/／]\s*/).filter(Boolean); w = 1.04; const W = .84;
    const oru = f => { g.font = `${(f * px).toFixed(1)}px ${OU}`; const out = []; for (const p of P) { let l = ''; for (const t of p.split(/\s+/)) { const s = l ? l + ' ' + t : t; if (l && g.measureText(s).width > W * px) { out.push(l); l = t; } else l = s; } out.push(l); } return out; };
    let f = .080, L = oru(f); while ((L.length * f * 1.52 > .84 || max(...L.map(l => g.measureText(l).width)) > W * px) && f > .030) { f -= .002; L = oru(f); }
    const mw = max(...L.map(l => g.measureText(l).width)) / px, th = L.length * f * 1.52; w = min(1.04, max(.70, mw + .20)); h = min(1.12, max(.56, th + .24));
    c.width = round(w * px); c.height = round(h * px); kami(g, c.width, c.height, seed); g.fillStyle = SUMI; g.font = `${(f * px).toFixed(1)}px ${OU}`; g.textBaseline = 'middle'; g.direction = rtl ? 'rtl' : 'ltr';
    const naka = L.length < 4; g.textAlign = naka ? 'center' : rtl ? 'right' : 'left'; const x = naka ? w / 2 : rtl ? w / 2 + mw / 2 : w / 2 - mw / 2; L.forEach((l, i) => g.fillText(l, x * px, ((h - th) / 2 + (i + .5) * f * 1.52) * px));
  }
  return { c, w, h };
}
