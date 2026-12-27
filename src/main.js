import * as THREE from "three";
import { egri, arasi } from "./yol.js";
import { desenler, KAYMA } from "./desen.js";
import { kur, UNITE, DUZEY, VARAK, KESIM, YAPISTIR, TUTKAL, KALDIR, DIK, KATLAMA, RAF, SON } from "./sahne.js";

const kok = document.documentElement, $ = s => document.querySelector(s);
const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
const bolumler = [...document.querySelectorAll("main > section")];
const MATBAA = bolumler.findIndex(b => b.id === "matbaa");
const yazilar = bolumler.map(b => b.querySelector(".yazi"));

// --- teklif formu: şimdiki sitedeki gibi WhatsApp'ta hazır mesaj açar ----------------------------------------
$("#form").addEventListener("submit", e => {
  e.preventDefault();
  const v = new FormData(e.target), al = k => v.get(k) || "-";
  const metin = ["Merhaba Göktaş Matbaa, web siteniz üzerinden teklif almak istiyorum.", "", `Ad / Firma: ${al("ad")}`, `Telefon: ${al("telefon")}`,
    `E-posta: ${al("eposta")}`, `Ürün türü: ${al("urun")}`, "", "Proje detayları:", al("mesaj")].join("\n");
  window.open(`https://wa.me/905343256368?text=${encodeURIComponent(metin)}`, "_blank", "noopener,noreferrer");
});

// --- renk şeridi: duraklar arasında gezinme ------------------------------------------------------------------
const duraklar = bolumler.filter(b => b.dataset.ad).map(b => {
  const a = document.createElement("a"), s = document.createElement("span");
  a.href = `#${b.id}`; a.style.setProperty("--r", b.dataset.renk); s.textContent = b.dataset.ad; a.append(s); $(".serit").append(a); return [b, a];
});
let ust = [], boy = [], ekran = innerHeight;
const olc = () => { ekran = innerHeight; const y = scrollY; ust = bolumler.map(b => b.getBoundingClientRect().top + y); boy = bolumler.map(b => b.offsetHeight); };
const konum = y => { let i = bolumler.length - 1; while (i > 0 && y < ust[i]) i--; return i + Math.min(1, Math.max(0, (y - ust[i]) / boy[i])); };
// durağa basınca yazının göründüğü yere git
const GOR = { bas: 0, varak: .68, yapistirma: .5, katlama: .56, son: .3, matbaa: 0, teklif: 0 };
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]'), b = a && document.querySelector(a.hash);
  if (!b || !kok.classList.contains("canli")) return;
  e.preventDefault(); const i = bolumler.indexOf(b); olc();
  scrollTo({ top: ust[i] + boy[i] * (GOR[b.id] ?? .5), behavior: "instant" });
  if (b.id === "teklif") $("#form input").focus({ preventScroll: true });
});

// --- zaman çizelgesi (T = bölüm sırası + oran) ---------------------------------------------------------------
const GIDIS = [[1, 10.4], [5, 76]];                                // hat boyunca sabit hız: her oda bir bölüm
const xYol = egri([[0, 0], [.35, 0], [1, 10.4]]), xVarak = egri([[5, 76], [5.3, VARAK], [5.95, VARAK], [6.3, KESIM], [7, KESIM]]);
const tabakaX = T => T < 1 ? xYol(T) : T < 5 ? GIDIS[0][1] + (T - 1) * (GIDIS[1][1] - GIDIS[0][1]) / 4 : xVarak(T);
const varakKafa = egri([[5.28, 3.6], [5.42, 0], [5.47, 0], [5.62, 3.9]]), kesimKafa = egri([[6.28, 3.6], [6.42, 0], [6.47, 0], [6.6, 3.9]]);
// kutunun yeri: [x, y, z], sonra dönüşler
const kutuYer = egri([[6.6, [KESIM, DUZEY, 0]], [6.8, [KESIM + 1, DUZEY + .5, 0]], [7.04, [KESIM + 7, 4.8, 0]], [7.17, [KESIM + 7.4, 4.8, 0]], [7.33, [YAPISTIR - 6.2, DUZEY, 0]], [7.86, [YAPISTIR + 6.6, DUZEY, 0]],
  [8.14, [KATLAMA - 1, 3.7, .8]], [8.6, [KATLAMA, 3.2, 1.4]], [9, [KATLAMA + 2, .012, 6.6]], [9.75, [KATLAMA + 2, .012, 6.6]],
  [9.9, [KATLAMA + 8, 4, 5]], [10.25, [RAF[0], .712, .3]], [10.75, [RAF[0], .712, .3]], [10.9, [RAF[0] + 4, 4.6, 3]], [13, [SON - 6, 5, 2]], [13.9, [SON, .512, 0]], [14, [SON, .512, 0]]]);
const cevir = egri([[6.82, 0], [7.04, .5], [7.17, .5], [7.32, 1]]);  // yarım tur: ortada baskılı yüz bize bakar, sonra bant üstüne ters yatar
const donus = egri([[7.9, 0], [8.6, 1.25], [9.75, 1.25], [10.25, 1.12], [10.75, 1.12], [13.9, .85], [14.5, 1]]);
const kvr = (a, b) => T => arasi(a, b, T);
const kDil = kvr(8.14, 8.36), kKapak = kvr(8.2, 8.5), ac = kvr(14.12, 14.5);
// kamera: [odak x, y, z], uzaklık, yan açı, yükseklik açısı, sığması gereken genişlik
const F = (T, x, y, z, u, yan, yuk, en) => [T, [x, y, z, u, yan, yuk, en]];
const hatK = T => F(T, tabakaX(T) + 1.4, 2.7, 0, 15, 13, 25, 6.6);
const kam = egri([
  F(0, -.6, 2.9, 0, 13.5, -18, 15, 6.6), F(.45, 2.2, 3, 0, 14, 4, 18, 6.4), hatK(1), hatK(2), hatK(3), hatK(4), hatK(5),
  F(5.3, VARAK + .3, 2.6, 0, 14, 34, 25, 7), F(5.5, VARAK + .6, 2.6, 0, 12.5, 56, 27, 6), F(5.7, VARAK + 1.3, 1.95, .75, 6.8, 64, 37, 3.4), F(5.92, VARAK + 1.2, 2, .5, 7.6, 52, 36, 3.6),
  F(6.25, KESIM, 2.8, 0, 15, 24, 25, 7.4), F(6.65, KESIM + .6, 2.6, 0, 14, 12, 32, 7.2), F(7.04, KESIM + 8, 4.6, 0, 14.5, 0, 3, 6.4), F(7.17, KESIM + 8.4, 4.6, 0, 13.5, 4, 4, 6.4),
  F(7.33, YAPISTIR - 4.4, 1.9, 0, 14.5, 10, 26, 7.4), F(7.5, YAPISTIR - 2.6, 1.2, .3, 12, 22, 32, 5.6), F(7.7, YAPISTIR + .9, 1.2, .3, 13, 8, 28, 6.6), F(7.86, YAPISTIR + 6, 2.4, 0, 13.5, -10, 17, 6.8),
  F(8.25, KATLAMA - .6, 3.7, 1, 12, 2, 18, 5.4), F(8.6, KATLAMA, 3.3, 1.2, 9.5, 12, 24, 4.4), F(9.05, KATLAMA + 1.8, .9, 6, 9.5, -8, 20, 4.6), F(9.6, KATLAMA - .9, .6, 1, 27, -22, 25, 13.5), F(9.8, KATLAMA + 2, 1, 1, 25, -14, 24, 12.5),
  F(10.25, RAF[0], 1.7, 0, 13.5, -7, 13, 7.4), F(10.65, RAF[0] + .3, 1.7, 0, 13, 7, 14, 7.4), F(11.25, RAF[1] - .2, 1.6, 0, 13, -7, 17, 7.4), F(11.65, RAF[1] + .2, 1.6, 0, 13, 7, 18, 7.4),
  F(12.2, RAF[2] - .2, 1.5, 0, 13.5, -7, 21, 8), F(12.5, RAF[2] + .3, 1.5, 0, 13, 8, 23, 8), F(13, RAF[2] + 2, 1.6, 0, 13, 10, 22, 8),
  F(13.95, SON - 1, .8, 0, 12.5, -24, 15, 5.4), F(14.3, SON - .8, .9, 0, 11, -12, 24, 4.8), F(14.6, SON, 1.1, 0, 6.4, 0, 62, 3), F(14.95, SON, .56, 0, 1.15, 0, 86, .5), F(16, SON, .56, 0, 1.05, 0, 86, .5),
]);
// yazının göründüğü aralıklar
const PENCERE = { bas: [-1, -.5, .3, .5], varak: [.5, .6, .86, .97], kesim: [.3, .42, .72, .86], yapistirma: [.36, .45, .76, .86], katlama: [.34, .46, .76, .88], seri: [.2, .34, .7, .82], ambalaj: [.12, .24, .62, .78], kurumsal: [.12, .24, .62, .78], yayin: [.08, .16, .34, .46], son: [.06, .16, .4, .52] };

async function basla() {
  const d = await desenler(), telefon = Math.min(innerWidth, innerHeight) < 600;
  const s = kur($("#sahne"), d, telefon);
  kok.classList.add("canli"); olc();
  const { cizer, sahne, kamera, gunes, tabaka, tabakaMat, kutuMat, acik, don, artik, yaprak, silindirler, merdane, kayisT, damla, yapistir, varakPres, kesimPres, cok, yerler, kapaliQ } = s;
  const obj = new THREE.Object3D(), v = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  let oran = Math.min(devicePixelRatio, telefon ? 1.6 : 1.75), cokSon = -1;

  const boyutla = () => {
    olc(); cizer.setPixelRatio(oran); cizer.setSize(innerWidth, innerHeight, false);
    kamera.aspect = innerWidth / innerHeight; const dik = kamera.aspect < .8;
    // sahne yazıya yer açmak için dikeyde yukarı, yatayda sağa kayar
    kamera.setViewOffset(innerWidth, innerHeight, dik ? 0 : -innerWidth * .05, innerHeight * (dik ? .15 : .085), innerWidth, innerHeight);
    kamera.updateProjectionMatrix();
  };

  function yerlestir(T, z) {
    const hx = tabakaX(T), ucus = 1 - arasi(.35, .95, T);
    // tabaka
    tabaka.visible = T < 6.46;
    if (tabaka.visible) {
      const salin = sakin ? 0 : ucus;
      tabaka.position.set(hx, DUZEY + ucus * 1.7 + Math.sin(z * .8) * .12 * salin, 0);
      tabaka.rotation.set((.62 + Math.sin(z * .5) * .06 * salin) * ucus, (-.3 + Math.sin(z * .37) * .08 * salin) * ucus, .1 * ucus);
      tabaka.buk((x, k) => {
        const f = x * .95 + z * (sakin ? 0 : 1.3), g = k * 1.1 - z * (sakin ? 0 : .8), a = .4 * ucus;
        let y = a * Math.sin(f) + a * .5 * Math.cos(g + x * .3), dx = a * .95 * Math.cos(f) - a * .15 * Math.sin(g + x * .3), dz = -a * .55 * Math.sin(g + x * .3);
        if (T > .8 && T < 5.3) for (const u of UNITE) {              // silindirin üstünden geçerken hafif kabarır
          const w = hx + x - u; if (Math.abs(w) < 5) { const e = .16 * Math.exp(-w * w / 3.2); y -= e * Math.sin(w * 1.1); dx -= e * (1.1 * Math.cos(w * 1.1) - w / 1.6 * Math.sin(w * 1.1)); }
        }
        return [y, dx, dz];
      });
      const u = tabakaMat.userData.u;
      u.uX.value = hx; u.uNet.value = arasi(4.35, 5, T); u.uMetal.value = T > 5.44 ? 1 : 0; tabakaMat.bumpScale = T > 5.44 ? 3 : 0;
    }
    for (const [o, hiz] of silindirler) o.rotation.z = -hx * hiz;
    varakPres.kafa.position.y = DUZEY + .03 + varakKafa(T); kesimPres.kafa.position.y = DUZEY + .03 + kesimKafa(T);
    kesimPres.govde.position.y = -9 * (1 - arasi(5.93, 6.16, T));      // zamanı gelince zeminden yükselir

    // kesilmiş karton, katlama, kutunun kalan yolculuğu
    don.visible = T >= 6.46; artik.visible = T >= 6.46 && T < 7.1;
    if (artik.visible) { const a = arasi(6.6, 7, T); artik.position.set(KESIM - KAYMA + a * .3, DUZEY + .012 - a * 2.28, a * 4.2); artik.rotation.set(-Math.PI / 2 + a * .02, 0, a * .16); }
    if (don.visible) {
      const [x, y, k] = kutuYer(T), acikx = 1 - arasi(7.86, 8.14, T);
      don.position.set(x - KAYMA * acikx, y + .012, k);
      if (T > 10.75 && T < 13.9) don.position.y += sakin ? 0 : Math.sin(z * 1.2) * .1;
      q.setFromAxisAngle(X, -Math.PI / 2 + cevir(T) * Math.PI); don.quaternion.setFromAxisAngle(Y, donus(T) * Math.PI / 2).multiply(q);
      const a = ac(T);
      const xb = don.position.x - YAPISTIR, dikey = T > 7.3 ? arasi(DIK[0], DIK[1], xb) : 0;
      const akiyor = T > 7.3 && T < 8 ? acik.tutkalla(TUTKAL - xb) : (acik.tutkalla(1e3), false);
      damla.forEach(m => { m.visible = akiyor; });
      acik.katla({ yan: T > 7.3 ? arasi(KALDIR[0], KALDIR[1], xb) : 0, on: dikey, arka: dikey, kapak: kKapak(T) * (1 - a * 1.18), dil: kDil(T) * (1 - a * .7) });
    }
    yapistir.visible = T > 5.9 && T < 9.2;
    if (yapistir.visible) { const yol = Math.max(0, kutuYer(T)[0] - YAPISTIR + 8) + (sakin ? 0 : z * .35); kayisT.offset.x = -yol / .6 % 1; for (const o of merdane) o.rotation.z = -yol / .11; }
    // seri üretim: kutular yukarıdan yerine iner
    cok.visible = T > 8.95 && T < 10.6;
    if (cok.visible && Math.abs(T - cokSon) > 1e-4) {
      cokSon = T; const p = (Math.min(T, 9.7) - 9.02) / .62 * 26;
      yerler.forEach(([x, y, k, sira], i) => {
        const a = Math.min(1, Math.max(0, (p - sira) / 5)), o = 1 - (1 - a) ** 3;
        obj.position.set(x, y + .012 + (1 - o) * 9, k); obj.quaternion.copy(kapaliQ); obj.scale.setScalar(a > 0 ? .35 + .65 * o : 0); obj.updateMatrix(); cok.setMatrixAt(i, obj.matrix);
      });
      cok.instanceMatrix.needsUpdate = true;
    }
    yaprak.visible = T < 1.9;
    if (yaprak.visible) {
      const zz = sakin ? 0 : z;
      for (let i = 0; i < 16; i++) {
        obj.position.set(-9 + (i * 5.3) % 21, 1.2 + (i * 2.9) % 4.6 + Math.sin(zz * .5 + i) * .3, -6.4 + (i * 2.3) % 3.4);
        obj.rotation.set(i + zz * .11, i * 2.1 + zz * .13, i * .7); obj.scale.setScalar(.55 + (i % 4) * .14); obj.updateMatrix(); yaprak.setMatrixAt(i, obj.matrix);
      }
      yaprak.instanceMatrix.needsUpdate = true;
    }

    // kamera
    const [fx, fy, fz, uz, yan, yuk, en] = kam(T), tn = Math.tan(kamera.fov * Math.PI / 360);
    const u = Math.max(uz, en * (T < 14.5 ? 1.17 : 1) / (2 * tn * kamera.aspect)), ya = (yan + (kamera.aspect > .8 ? 19 * arasi(5.5, 5.66, T) * (1 - arasi(5.88, 6.08, T)) : 0)) * Math.PI / 180, yu = yuk * Math.PI / 180;
    v.set(fx, fy, fz); kamera.position.set(fx + u * Math.sin(ya) * Math.cos(yu), Math.max(.35, fy + u * Math.sin(yu)), fz + u * Math.cos(ya) * Math.cos(yu)); kamera.lookAt(v);
    gunes.intensity = 1.35 + 1.15 * arasi(.4, 1.1, T); sahne.environmentIntensity = .4 + .22 * arasi(.4, 1.1, T);
    const g = T > 9 && T < 10 ? 17 : 11.5, c = gunes.shadow.camera;
    gunes.target.position.set(fx, 0, 0); gunes.position.set(fx - 7, 17, 11);
    if (c.right !== g) { c.left = c.bottom = -g; c.right = c.top = g; c.near = 2; c.far = 46; c.updateProjectionMatrix(); }
  }

  const yazilariAyarla = T => {
    const i = Math.min(bolumler.length - 1, Math.floor(T));
    yazilar.forEach((y, k) => {
      if (!y) return;
      const [a, b, c, e] = PENCERE[bolumler[k].id] ?? [.36, .46, .72, .84], p = T - k, o = arasi(a, b, p) * (1 - arasi(c, e, p));
      y.style.opacity = o; y.style.transform = sakin ? "" : `translateY(${(1 - arasi(a, b, p)) * 26 - arasi(c, e, p) * 26}px)`;
    });
    duraklar.forEach(([b, a]) => b === bolumler[i] ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current"));
  };

  let hedef = scrollY, simdi = hedef, once = 0, sonT = -1, yavas = 0, kare = 0, sicrama = false;
  addEventListener("scroll", () => { hedef = scrollY; }, { passive: true });
  addEventListener("resize", () => { boyutla(); sonT = -1; });
  new ResizeObserver(() => { olc(); sonT = -1; }).observe($("main"));
  const dongu = ms => {
    requestAnimationFrame(dongu);
    const dt = Math.min(.1, (ms - once) / 1000); once = ms;
    sicrama = Math.abs(hedef - simdi) > ekran * 3;
    simdi = sakin || sicrama ? hedef : simdi + (hedef - simdi) * (1 - Math.exp(-dt * 8));
    if (Math.abs(hedef - simdi) < .3) simdi = hedef;
    const T = konum(simdi), degisti = Math.abs(T - sonT) > 1e-5;
    // boş yere çizme: kâğıt sayfası tuvali tamamen örtüyorsa ya da hiçbir şey kıpırdamıyorsa bekle
    const ortulu = simdi > ust[MATBAA] && simdi + ekran < ust[MATBAA + 1], canli = !sakin && (T < 1.9 || (T > 7 && T < 7.95) || (T > 10.75 && T < 13.9));
    if (degisti) yazilariAyarla(konum(hedef === simdi ? hedef : simdi));
    if (ortulu || (!degisti && !canli)) return;
    sonT = T; yerlestir(T, ms / 1000); cizer.render(sahne, kamera);
    // cihaz zorlanıyorsa çözünürlüğü düşür
    if (++kare > 30 && dt < .1) { yavas = yavas * .95 + dt * .05; if (yavas > .026 && oran > 1) { oran = Math.max(1, oran - .25); yavas = .016; boyutla(); } }
  };
  boyutla();
  // ilk kaydırmada takılmasın: her malzeme ve doku baştan karta yüklenir
  for (const T of [0, 5.7, 7.1, 7.5, 9.6, 10.4, 11.4, 12.4, 14.3]) { yerlestir(T, 0); cizer.compile(sahne, kamera); cizer.render(sahne, kamera); }
  simdi = hedef = scrollY; yerlestir(konum(simdi), 0); cizer.render(sahne, kamera); yazilariAyarla(konum(simdi));
  requestAnimationFrame(t => { once = t; dongu(t); kok.classList.add("hazir"); });
  if (location.hash) document.querySelector(`a[href="${CSS.escape ? location.hash.replace(/[^#\w-]/g, "") : ""}"]`)?.click();
}

basla().catch(h => { console.error(h); kok.classList.remove("canli"); kok.classList.add("sade"); });
