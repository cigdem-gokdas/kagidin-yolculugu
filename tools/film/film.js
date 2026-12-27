// Tanıtım filmi: sitedeki sahneyi tek çekimde, kare kare çizer. film.py bu dosyayı sayfaya ekler; sitede kullanılmaz.
import { egri, arasi } from "/src/yol.js";

export const SURE = 30, KARE = 30, VURUS = [7, 9.5];
// saniye -> yolculuktaki yer
const yer = egri([[0, .02], [1.6, .5], [2.1, .92], [2.5, 1.22], [3.5, 2.195], [4.5, 3.17], [5.5, 4.15], [6.3, 5], [6.8, 5.32], [7, 5.42], [7.25, 5.47], [7.7, 5.64], [8.9, 5.9], [9.35, 6.28],
  [9.5, 6.42], [9.75, 6.47], [10.1, 6.62], [10.9, 6.98], [11.3, 7.06], [11.7, 7.17], [12.2, 7.34], [14.8, 7.8], [15.3, 7.93], [15.9, 8.2], [16.6, 8.5], [17, 8.66], [17.7, 9.02], [19.5, 9.66], [19.9, 9.78],
  [20.5, 10.3], [21.2, 10.6], [21.8, 11.3], [22.5, 11.6], [23.1, 12.25], [23.8, 12.5], [24.9, 13.9], [25.3, 14.12], [26, 14.46], [26.9, 14.96], [30, 15]]);
const KREM = "#fffdf8", GECE = "#102633";
const YAZI = [
  [.25, 2.05, ["Boş bir kâğıt"], GECE], [2.45, 3.3, ["Camgöbeği"], GECE], [3.45, 4.3, ["Macenta"], KREM], [4.45, 5.3, ["Sarı"], GECE], [5.45, 6.35, ["Siyah"], KREM],
  [7.15, 9.05, ["Altın varak"], KREM], [9.65, 11.1, ["Özel kesim"], KREM], [12.4, 14.7, ["Katlama ve", "yapıştırma"], GECE], [15.9, 17.35, ["Kutu hazır"], KREM], [18, 19.7, ["Bir kutudan", "binlercesine"], KREM],
  [20.35, 21.35, ["Ambalaj"], GECE], [21.65, 22.65, ["Kurumsal baskı"], GECE], [22.95, 23.95, ["Katalog ve yayın"], GECE],
];
const cik = x => 1 - 2 ** (-10 * Math.min(1, Math.max(0, x)));

export async function hazirla({ yerlestir, ciz, kaynak }) {
  const W = innerWidth, H = innerHeight, dik = H > W, c = document.createElement("canvas"), g = c.getContext("2d", { alpha: false });
  c.width = W; c.height = H; c.style.cssText = "position:fixed;inset:0;z-index:99"; document.body.append(c);
  const logo = new Image(); logo.src = "/assets/logo.webp"; await logo.decode();
  const boy = dik ? 190 : 210, sol = dik ? 70 : 100, alt = dik ? H - 420 : H - 96;
  const yaz = (b, kalin = 800) => { g.font = `${kalin} ${b}px "Bricolage Grotesque Variable"`; g.fontStretch = "condensed"; g.letterSpacing = `${-b * .005}px`; };
  await document.fonts.load('800 40px "Bricolage Grotesque Variable"', "ğışçöü");
  // satır, görünmez bir çizginin altından yükselir
  const sat = m => dik ? m : [m.join(" ")];
  const satir = (m, x, y, b, renk, gir, git = 0) => {
    yaz(b); const w = g.measureText(m).width + b, h = b * 1.16;
    g.save(); g.beginPath(); g.rect(x - b * .1, y - b * .94, w, h); g.clip(); g.fillStyle = renk; g.fillText(m, x, y + h * (1 - gir) - h * git); g.restore();
  };
  const KUP = [["#2b86c4", "#1f679b", "#123f63"], ["#f4bf54", "#e6aa37", "#b97a0b"], ["#ff8d72", "#ee5f4b", "#b93a35"], ["#1d4a66", "#102633", "#081721"], ["#fff6df", "#f0dfb9", "#d8bd86"], ["#ef6ca0", "#d92b74", "#961a50"]];
  const kup = (x, y, r, renk) => [[3, 4, 5], [1, 2, 3], [5, 0, 1]].forEach((k, i) => {
    g.fillStyle = g.strokeStyle = renk[i]; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); k.forEach(a => g.lineTo(x + r * Math.cos(a * Math.PI / 3 + Math.PI / 6), y + r * Math.sin(a * Math.PI / 3 + Math.PI / 6))); g.closePath(); g.fill(); g.stroke();
  });
  return t => {
    const N = Math.min(20, Math.max(6, Math.round(Math.abs(yer(t + 1 / KARE) - yer(t)) * 260)));     // hareket bulanıklığı: kamera hızlandıkça bir karede daha çok an
    for (let i = 0; i < N; i++) {
      const a = Math.min(SURE, t + i / N * .55 / KARE); yerlestir(yer(a), a); ciz();
      let sx = 0, sy = 0, k = 1;
      for (const v of VURUS) { const u = a - v; if (u >= 0 && u < .6) { const e = Math.exp(-u * 9); sy += Math.sin(u * 70) * 16 * e; sx += Math.sin(u * 53) * 7 * e; k += .02 * e; } }
      g.globalAlpha = 1 / (i + 1); g.drawImage(kaynak, sx - W * (k - 1) / 2 - 0, sy - H * (k - 1) / 2, W * k, H * k);
    }
    g.globalAlpha = 1;
    for (const [a, b, m, renk] of YAZI) {
      if (t < a || t > b) continue;
      sat(m).forEach((s, i, n) => satir(s, sol, alt - (n.length - 1 - i) * boy * .93, boy, renk, cik((t - a - i * .09) / .55), arasi(b - .22, b, t)));
    }
    // kapanış: kutunun içi kâğıda döner, logo kendi zemininde olduğu gibi durur
    const o = arasi(26.55, 26.95, t);
    if (o > 0) {
      g.globalAlpha = o; g.fillStyle = "#faf4e8"; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      const x = sol, lw = dik ? 700 : 620, lh = lw * .35, p = lw * .06, L = cik((t - 26.85) / .7), y0 = dik ? H * .25 : H * .12;
      g.save(); g.beginPath(); g.rect(x, y0, (lw + 2 * p) * L, lh + 2 * p); g.clip(); g.fillStyle = GECE; g.beginPath(); g.roundRect(x, y0, lw + 2 * p, lh + 2 * p, 22); g.fill(); g.drawImage(logo, x + p, y0 + p, lw, lh); g.restore();
      const b = dik ? 180 : 200, ilk = y0 + lh + 2 * p + b * 1.25, s = dik ? ["Sıradaki", "yolculuk", "sizin işinizin"] : ["Sıradaki yolculuk", "sizin işinizin"];
      s.forEach((m, i) => satir(m, x, ilk + i * b * .95, b, GECE, cik((t - 27.15 - i * .12) / .6)));
      const f = arasi(27.8, 28.2, t); g.globalAlpha = f; yaz(dik ? 92 : 84, 700); g.letterSpacing = "0px"; g.fillStyle = "#1f679b"; g.fillText("0534 325 63 68", x, ilk + (s.length - 1) * b * .95 + (dik ? 160 : 138)); g.globalAlpha = 1;
      // kutunun deseni küp küp dizilir
      const R = dik ? 96 : 104, dx = R * Math.sqrt(3); let z = 41;
      for (let j = -1; j * R * 1.5 < H + R; j++) for (let i = -1; i * dx < W + dx; i++) {
        z = z * 16807 % 2147483647; const px = i * dx + (j & 1 ? dx / 2 : 0), py = j * R * 1.5, u = dik ? (py - H * .78) / (H * .22) : (px - W * .7 - (H - py) * .1) / (W * .3);
        if (u < 0) continue;
        const e = cik((t - 27.1 - (1 - u) * .7 - (z % 97) / 400) / .5); if (e > 0) kup(px, py, R * e, KUP[z % 6]);
      }
      const n = 6, renk = ["#1ba9dc", "#d92b74", "#f6c917", "#1b1d20", "#e6aa37", "#1f679b"];
      for (let i = 0; i < n; i++) { const e = cik((t - 27 - i * .06) / .5); g.fillStyle = renk[i]; g.fillRect(i * W / n, H - 26 * e, W / n + 1, 26); }
    }
    return c;
  };
}
