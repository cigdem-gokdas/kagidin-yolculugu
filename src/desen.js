// Tabakanın üstüne basılan desen, varak maskesi ve oda yazıları: hepsi kodla çizilir.
import * as THREE from "three";

export const TABAKA = { boy: 5.9, en: 4.3 };                       // dünya birimi
export const KUTU = { en: 2.2, der: 1.7, yuk: 0.8, kulak: 0.3, dil: 0.35 };
export const KAYMA = 1.025;                                        // taban ortasından tabaka ortasına
const PX = 340;                                                    // birim başına nokta

const RENK = [
  ["#2b86c4", "#1f679b", "#123f63"], ["#f4bf54", "#e6aa37", "#b97a0b"], ["#ff8d72", "#ee5f4b", "#b93a35"],
  ["#1d4a66", "#102633", "#081721"], ["#fff6df", "#f0dfb9", "#d8bd86"], ["#ef6ca0", "#d92b74", "#961a50"],
];

function tuval(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }

// altıgenlerden kurulan kutu deseni
function kup(g, x, y, r, renk) {
  const p = a => [x + r * Math.cos(a * Math.PI / 3 + Math.PI / 6), y + r * Math.sin(a * Math.PI / 3 + Math.PI / 6)];
  [[3, 4, 5], [1, 2, 3], [5, 0, 1]].forEach((k, i) => {
    g.fillStyle = g.strokeStyle = renk[i]; g.beginPath(); g.moveTo(x, y);
    k.forEach(a => g.lineTo(...p(a))); g.closePath(); g.fill(); g.lineWidth = 1; g.stroke();
  });
}

function rastgele(tohum) { return () => (tohum = (tohum * 16807) % 2147483647) / 2147483647; }

function kupler(g, w, h, r, tohum) {
  const z = rastgele(tohum), dx = r * Math.sqrt(3);
  for (let j = -1; j * r * 1.5 < h + r; j++) for (let i = -1; i * dx < w + dx; i++) {
    kup(g, i * dx + (j & 1 ? dx / 2 : 0), j * r * 1.5, r, RENK[Math.floor(z() * RENK.length)]);
  }
}

/** Kutu koordinatından (taban ortası, y yukarı) tuvale; dondur: yazının yukarısı -x yönüne baksın. */
function yerles(g, x, y, ciz) {
  g.save(); g.translate((x - KAYMA + TABAKA.boy / 2) * PX, (TABAKA.en / 2 - y) * PX); g.rotate(-Math.PI / 2); ciz(g); g.restore();
}

function yazi(g, metin, y, boy, kalin = 800, enCok) {
  g.font = `${kalin} ${boy}px "Bricolage Grotesque Variable", sans-serif`;
  g.fontStretch = "condensed"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(metin, 0, y, enCok);
}

function doku(c, renkli = false) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = renkli ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

export async function desenler() {
  const logo = new Image(); logo.src = "./assets/logo.webp";
  await Promise.all([logo.decode(), document.fonts.load('800 40px "Bricolage Grotesque Variable"', "Kutu ğış")]).catch(() => {});
  const W = Math.round(TABAKA.boy * PX), H = Math.round(TABAKA.en * PX);
  const [a, g] = tuval(W, H);
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);

  // baskı alanı: kenarda beyaz pay kalır
  const pay = 0.11 * PX;
  g.save(); g.beginPath(); g.rect(pay, pay, W - 2 * pay, H - 2 * pay); g.clip(); kupler(g, W, H, 0.27 * PX, 41); g.restore();
  // kapak ve ön yüz lacivert, varak burada parlar
  const { der, yuk, en } = KUTU, kapak = der / 2 + yuk + der / 2;
  const alan = (x, y, bx, by) => { g.fillStyle = "#102633"; g.fillRect((x - bx / 2 - KAYMA + TABAKA.boy / 2) * PX, (TABAKA.en / 2 - y - by / 2) * PX, bx * PX, by * PX); };
  alan(kapak, 0, der - 0.3, en - 0.3);
  alan(-der / 2 - yuk / 2, 0, yuk - 0.24, en - 0.3);

  // kayıt işaretleri ve renk şeridi: gerçek tabakalarda kesilip atılan kısım
  g.strokeStyle = "#111"; g.lineWidth = 2;
  for (const [x, y] of [[0.5, 0.055], [0.5, 0.945 + 0.03], [0.012, 0.5], [0.988, 0.5]]) {
    const X = x * W, Y = Math.min(H - 18, Math.max(18, y * H));
    g.beginPath(); g.arc(X, Y, 9, 0, 7); g.moveTo(X - 16, Y); g.lineTo(X + 16, Y); g.moveTo(X, Y - 16); g.lineTo(X, Y + 16); g.stroke();
  }
  ["#00a8e6", "#e6007e", "#ffe600", "#111", "#1f679b", "#e6aa37"].forEach((r, i) => { g.fillStyle = r; g.fillRect(W * 0.08 + i * 34, 5, 30, 26); });

  // varak maskesi: beyaz olan yer metal
  const [v, m] = tuval(W, H);
  m.fillStyle = "#000"; m.fillRect(0, 0, W, H);
  m.fillStyle = m.strokeStyle = "#fff";
  // logo olduğu gibi, kendi renkleriyle basılır; varak yalnız çevresindeki süslemede
  yerles(g, kapak, 0, c => c.drawImage(logo, -0.72 * PX, -0.252 * PX, 1.44 * PX, 0.504 * PX));
  yerles(m, kapak, 0, c => {
    const w = (en - 0.44) * PX, h = (der - 0.44) * PX, r = 0.1 * PX;
    c.lineWidth = 7; c.strokeRect(-w / 2, -h / 2, w, h);
    c.beginPath(); c.rect(-w / 2, -h / 2, w, 0.3 * PX); c.rect(-w / 2, h / 2 - 0.3 * PX, w, 0.3 * PX); c.clip(); c.lineWidth = 5;
    for (let j = -5; j <= 5; j++) for (let i = -8; i <= 8; i++) {
      const x = (i + (j & 1) / 2) * r * Math.sqrt(3) , y = j * r * 1.5; c.beginPath();
      for (let k = 0; k < 6; k++) c.lineTo(x + r * Math.cos(k * Math.PI / 3 + Math.PI / 6), y + r * Math.sin(k * Math.PI / 3 + Math.PI / 6));
      c.closePath(); (i * 3 + j * 5) % 4 === 0 ? c.fill() : c.stroke();
    }
  });
  yerles(m, -der / 2 - yuk / 2, 0, c => { yazi(c, "Markanızın dokunulabilir hali", 0, 0.15 * PX, 700, 1.72 * PX); });

  const kapakResmi = (zemin, tohum, baslik) => {                   // katalog, afiş ve kitap yüzleri
    const [c, k] = tuval(512, 700); k.fillStyle = zemin; k.fillRect(0, 0, 512, 700);
    k.save(); k.beginPath(); k.rect(0, 0, 512, 470); k.clip(); kupler(k, 512, 470, 84, tohum); k.restore();
    k.fillStyle = zemin === "#fffdf8" ? "#102633" : "#fffdf8"; k.font = '800 74px "Bricolage Grotesque Variable", sans-serif'; if (baslik) k.fillText(baslik, 34, 580); else k.drawImage(logo, 66, 505, 380, 133);
    if (baslik) { k.fillRect(34, 620, 190, 10); k.fillRect(34, 644, 120, 10); } return doku(c, true);
  };
  const kayis = () => {                                            // yapıştırma makinesinin kayışı: aktığı belli olsun diye ince dişli
    const [c, k] = tuval(64, 16); k.fillStyle = "#1c8f93"; k.fillRect(0, 0, 64, 16); k.fillStyle = "#12696e"; k.fillRect(0, 0, 10, 16);
    const t = doku(c, true); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 12.2 / 0.6; return t;
  };
  let ekran;
  const pano = () => {                                             // kumanda ekranı: açık kutunun çizimi
    if (ekran) return ekran;
    const [c, k] = tuval(300, 210); k.fillStyle = "#0e2a3a"; k.fillRect(0, 0, 300, 210); k.strokeStyle = "#7fe3d6"; k.lineWidth = 4; k.lineJoin = "round";
    k.translate(98, 105); const o = 44;
    for (const [x, y, w, h] of [[-der / 2, -en / 2, der, en], [-der / 2 - yuk, -en / 2, yuk, en], [der / 2, -en / 2, yuk, en], [der / 2 + yuk, -en / 2, der, en], [-der / 2, -en / 2 - yuk, der, yuk], [-der / 2, en / 2, der, yuk]]) k.strokeRect(x * o, y * o, w * o, h * o);
    k.fillStyle = "#ffc845"; for (const x of [-der / 2 - yuk * 0.9, der / 2 + yuk * 0.1]) for (const y of [-1, 1]) k.fillRect(x * o, y * (en / 2 - 0.15) * o - 3, yuk * 0.8 * o, 6);
    return ekran = doku(c, true);
  };
  return { desen: doku(a), varak: doku(v), kapakResmi, kayis, pano };
}
