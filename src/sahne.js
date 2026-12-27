// Dünya: yan yana renkli odalar. Kâğıt bir odadan ötekine geçerken sınırdaki ünite ona yeni rengi basar.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { TABAKA, KUTU } from "./desen.js";
import { arasi } from "./yol.js";
import { kartMalzemesi, Tabaka, Kutu, fire } from "./kart.js";

export const UNITE = [14, 30, 46, 62];
export const TUTKAL = -2.7, KALDIR = [-0.6, 2.2], DIK = [2.4, 4.6];      // yapıştırma makinesinin içindeki yerler, ortasına göre
export const DUZEY = 2.3;                                          // kâğıdın hattaki yüksekliği
export const VARAK = 88, KESIM = 100, YAPISTIR = 117, KATLAMA = 141, RAF = [165, 176, 187], SON = 206;
const ODALAR = [
  [-70, 14, "#cfc3aa"], [14, 30, "#1ba9dc"], [30, 46, "#d92b74"], [46, 62, "#f6c917"], [62, 79, "#1d1f22"],
  [79, 107, "#143247"], [107, 125, "#e8694f"], [125, 156, "#143247"], [156, 196, "#e2d8c3"], [196, 278, "#e6aa37"],
];

export function kur(canvas, d, telefon) {
  const cizer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  cizer.toneMapping = THREE.NeutralToneMapping;
  cizer.shadowMap.enabled = true; cizer.shadowMap.type = THREE.PCFShadowMap;
  const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(35, 1, 0.1, 220);
  sahne.background = new THREE.Color("#cfc3aa");
  const ortam = new THREE.PMREMGenerator(cizer), oda = new RoomEnvironment();
  sahne.environment = ortam.fromScene(oda, 0.03).texture; sahne.environmentIntensity = 0.62; ortam.dispose();

  const gunes = new THREE.DirectionalLight("#fff4e2", 2.5);
  gunes.castShadow = true; gunes.shadow.mapSize.setScalar(telefon ? 1024 : 2048);
  gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.035; gunes.shadow.radius = 4;
  sahne.add(gunes, gunes.target);

  const mat = (renk, r = 0.7, metal = 0, ek = {}) => new THREE.MeshStandardMaterial({ color: renk, roughness: r, metalness: metal, ...ek });
  const koy = (geo, m, x = 0, y = 0, z = 0, ana = sahne) => {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; ana.add(o); return o;
  };
  const kutuGeo = (x, y, z, r = 0.08) => new RoundedBoxGeometry(x, y, z, 3, r);
  const silGeo = (r, boy, n = 40) => new THREE.CylinderGeometry(r, r, boy, n).rotateX(Math.PI / 2);

  // --- odalar: zemin ile duvar tek parça, köşesiz ------------------------------------------------------------
  for (const [x0, x1, renk] of ODALAR) {
    const kesit = [[34, 0], [-5, 0]];
    for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; kesit.push([-5 - 4 * Math.sin(a), 4 - 4 * Math.cos(a)]); }
    kesit.push([-9, 60]);
    const v = [], ix = [];
    kesit.forEach(([z, y]) => v.push(x0, y, z, x1, y, z));
    for (let i = 0; i < kesit.length - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
    const o = koy(g, mat(renk, 1, 0, { side: THREE.DoubleSide, envMapIntensity: 0.7 })); o.castShadow = false;
  }

  // --- hat: kâğıdın üstünde gittiği iki ray -------------------------------------------------------------------
  const celik = mat("#c9d1d4", 0.28, 0.85), koyu = mat("#25343d", 0.5, 0.2);
  for (const z of [-1.7, 1.7]) koy(kutuGeo(99, 0.07, 0.07, 0.02), celik, 57.5, DUZEY - 0.12, z);
  const ayak = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, DUZEY - 0.15, 10), celik, 40), mx = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) ayak.setMatrixAt(i, mx.makeTranslation(9 + (i >> 1) * 5.1, (DUZEY - 0.15) / 2, i & 1 ? 1.7 : -1.7));
  ayak.castShadow = true; ayak.frustumCulled = false; sahne.add(ayak);

  // --- dört baskı ünitesi -------------------------------------------------------------------------------------
  const silindirler = [], murekkep = ["#0c9fd6", "#d91a6c", "#f7c600", "#101214"];
  UNITE.forEach((x, i) => {
    const u = new THREE.Group(); u.position.x = x; sahne.add(u);
    const renk = mat(murekkep[i], 0.14, 0, { envMapIntensity: 1.1 }), govde = mat("#8b979d", 0.45, 0.35);
    // makinenin gövdesi arkada durur, silindirler öne açık: kesit gibi
    const s = new THREE.Shape(); s.moveTo(-2.3, 0); s.lineTo(2.3, 0); s.lineTo(2.3, 5.2); s.lineTo(1.5, 7.2); s.lineTo(-1.5, 7.2); s.lineTo(-2.3, 6.2); s.closePath();
    koy(new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3 }), govde, 0, 0, -4.4, u);
    koy(kutuGeo(4.75, 0.35, 1.8, 0.05), koyu, 0, 0.17, -3.6, u);
    const boy = 4.9, z = -0.2;
    const sil = (r, sx, sy, m, yon) => {
      const o = koy(silGeo(r, boy), m, sx, sy, z, u);
      koy(silGeo(r * 0.32, boy + 0.5, 20), celik, sx, sy, z, u);
      const gobek = koy(silGeo(r * 0.8, 0.06), koyu, 0, 0, boy / 2, o); gobek.castShadow = false;
      for (let k = 0; k < 3; k++) koy(silGeo(r * 0.13, 0.09, 16), celik, Math.cos(k * 2.094) * r * 0.5, Math.sin(k * 2.094) * r * 0.5, boy / 2 + 0.01, o);
      silindirler.push([o, yon / r]); return o;
    };
    sil(0.95, 0, DUZEY - 0.97, celik, 1);                          // karşı baskı
    sil(0.95, 0, DUZEY + 0.99, renk, -1);                          // kauçuk
    sil(0.8, 0.25, DUZEY + 2.72, celik, 1);                        // kalıp
    sil(0.34, -0.72, DUZEY + 3.42, renk, -1); sil(0.34, 0.95, DUZEY + 3.62, renk, -1); sil(0.26, 0.25, DUZEY + 3.98, renk, 1);
  });

  // --- varak ve kesim presi -----------------------------------------------------------------------------------
  const pres = (x, kafaMat, altMat) => {
    const g = new THREE.Group(); g.position.x = x; sahne.add(g);
    koy(kutuGeo(6.5, 0.5, 4.9, 0.1), koyu, 0, DUZEY - 0.42, 0, g); koy(kutuGeo(5.6, DUZEY - 0.6, 4, 0.1), mat("#5a6d78", 0.5, 0.3), 0, (DUZEY - 0.6) / 2, 0, g);
    for (const a of [-3.5, 3.5]) for (const b of [-2.75, 2.75]) koy(new THREE.CylinderGeometry(0.13, 0.13, 7.6, 20), celik, a, 3.8, b, g);
    koy(kutuGeo(7.7, 0.7, 6.2, 0.16), mat("#8b979d", 0.45, 0.35), 0, 7.7, 0, g);
    const kafa = new THREE.Group(); g.add(kafa);
    koy(kutuGeo(7.4, 0.4, 6, 0.1), koyu, 0, 0.74, 0, kafa); koy(kutuGeo(6.7, 0.55, 5.1, 0.06), kafaMat, 0, 0.285, 0, kafa);
    koy(new THREE.CylinderGeometry(0.42, 0.42, 5, 28), celik, 0, 3.2, 0, kafa);
    if (altMat) altMat(kafa); return { kafa, govde: g };
  };
  const altin = mat("#e9a72f", 0.2, 1);
  const varakPres = pres(VARAK, altin);
  const kesimPres = pres(KESIM, mat("#c79a62", 0.75));

  // --- katlama ve yapıştırma makinesi: kayışlar kartonu taşır, tutkal akar, eğri raylar kanatları kaldırır ------
  const yapistir = new THREE.Group(); yapistir.position.x = YAPISTIR; sahne.add(yapistir);
  const govdeM = mat("#5d7280", 0.45, 0.35), beyaz = mat("#f4f3ee", 0.5), merdane = [];
  const kayisT = d.kayis(); const kayisM = new THREE.MeshStandardMaterial({ map: kayisT, roughness: 0.75 });
  for (const z of [-2.75, 2.75]) {
    koy(kutuGeo(12.4, 1.05, 0.2, 0.05), govdeM, 0, DUZEY - 0.95, z, yapistir);
    for (const x of [-5.4, -1.8, 1.8, 5.4]) { koy(kutuGeo(0.34, DUZEY - 1.4, 0.34, 0.04), celik, x, (DUZEY - 1.4) / 2, z, yapistir); koy(new THREE.CylinderGeometry(0.3, 0.34, 0.12, 20), celik, x, 0.06, z, yapistir); }
  }
  for (let i = 0; i < 13; i++) { const o = koy(silGeo(0.11, 5.4, 14), celik, -5.7 + i * 0.95, DUZEY - 0.26, 0, yapistir); merdane.push(o); }
  for (const z of [-0.62, 0, 0.62]) { const o = koy(new THREE.BoxGeometry(12.2, 0.1, 0.3), kayisM, 0, DUZEY - 0.07, z, yapistir); o.castShadow = false; }
  // yuvarlak köşeli kemerler
  const kemer = x => {
    const yol = new THREE.CurvePath(), p = [[-2.75, DUZEY - 0.5], [-2.75, DUZEY + 1.9], [-2.2, DUZEY + 2.45], [2.2, DUZEY + 2.45], [2.75, DUZEY + 1.9], [2.75, DUZEY - 0.5]].map(([z, y]) => new THREE.Vector3(x, y, z));
    yol.add(new THREE.LineCurve3(p[0], p[1])); yol.add(new THREE.QuadraticBezierCurve3(p[1], new THREE.Vector3(x, DUZEY + 2.45, -2.75), p[2])); yol.add(new THREE.LineCurve3(p[2], p[3]));
    yol.add(new THREE.QuadraticBezierCurve3(p[3], new THREE.Vector3(x, DUZEY + 2.45, 2.75), p[4])); yol.add(new THREE.LineCurve3(p[4], p[5]));
    koy(new THREE.TubeGeometry(yol, 60, 0.13, 12), koyu, 0, 0, 0, yapistir);
  };
  kemer(TUTKAL); kemer(-5.2);
  // tutkal: depo, iki hortum, iki meme
  koy(kutuGeo(1.5, 0.75, 1.5, 0.1), beyaz, TUTKAL, DUZEY + 2.95, 0, yapistir); koy(kutuGeo(1.52, 0.16, 1.52, 0.03), mat("#d92b3c", 0.5), TUTKAL, DUZEY + 2.95, 0, yapistir);
  const tutkalM = mat("#ffc845", 0.12, 0, { emissive: "#c77f00", emissiveIntensity: 0.25 }), damla = [];
  for (const y of [-1, 1]) {
    const z = y * (KUTU.en / 2 - KUTU.kulak / 2);
    koy(kutuGeo(0.34, 0.6, 0.34, 0.05), celik, TUTKAL, DUZEY + 0.92, z, yapistir);
    const uc = koy(new THREE.CylinderGeometry(0.13, 0.04, 0.36, 18), koyu, TUTKAL, DUZEY + 0.46, z, yapistir); uc.castShadow = false;
    koy(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 10), celik, TUTKAL, DUZEY + 1.8, z, yapistir);
    koy(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.7, 2.9, y * 0.4], [1.15, 2.3, y * 0.9], [0.75, 1.3, z * 1.12], [0.16, 0.95, z]].map(([a, b, c]) => new THREE.Vector3(TUTKAL + a, DUZEY + b, c))), 30, 0.06, 10), mat("#2f6fd0", 0.4), 0, 0, 0, yapistir);
    const a = koy(new THREE.CylinderGeometry(0.035, 0.05, 0.3, 12), tutkalM, TUTKAL, DUZEY + 0.17, z, yapistir); a.castShadow = false; damla.push(a);
  }
  // kanadı kaldıran eğri raylar
  for (const y of [-1, 1]) {
    const n = []; for (let i = 0; i <= 24; i++) { const x = KALDIR[0] - 1.6 + (KALDIR[1] - KALDIR[0] + 3) * i / 24, a = Math.PI / 2 * arasi(KALDIR[0], KALDIR[1], x); n.push(new THREE.Vector3(x, DUZEY - 0.1 * Math.cos(a) + KUTU.yuk * 0.8 * Math.sin(a), y * (KUTU.en / 2 + 0.12 * Math.sin(a) + KUTU.yuk * 0.8 * Math.cos(a)))); }
    koy(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n), 60, 0.06, 12), celik, 0, 0, 0, yapistir);
    for (const i of [3, 21]) { const p = n[i]; koy(new THREE.CylinderGeometry(0.05, 0.05, p.y - DUZEY + 0.75, 10), celik, p.x, (p.y + DUZEY - 0.75) / 2, p.z, yapistir); }
  }
  // kumanda ekranı ve acil durdurma, arkada durur
  koy(kutuGeo(0.22, 3.1, 0.22, 0.03), celik, 3.6, DUZEY + 0.3, -3.3, yapistir);
  const pano = new THREE.Group(); pano.position.set(3.6, DUZEY + 2.2, -3.2); pano.rotation.y = -0.12; yapistir.add(pano);
  koy(kutuGeo(2.2, 1.7, 0.4, 0.07), beyaz, 0, 0, 0, pano); const ekranM = new THREE.MeshStandardMaterial({ map: d.pano(), roughness: 0.3, emissive: "#ffffff", emissiveMap: d.pano(), emissiveIntensity: 0.35 });
  const cam = koy(new THREE.PlaneGeometry(1.5, 1.05), ekranM, -0.22, 0.12, 0.211, pano); cam.castShadow = false;
  koy(silGeo(0.2, 0.06, 24), mat("#f6c917", 0.5), 0.78, -0.5, 0.22, pano); koy(silGeo(0.12, 0.18, 24), mat("#d92b3c", 0.4), 0.78, -0.5, 0.3, pano);

  // --- kâğıt ve ondan çıkan kutu ------------------------------------------------------------------------------
  const tabakaMat = kartMalzemesi(d, UNITE), kutuMat = kartMalzemesi(d, UNITE);
  kutuMat.userData.u.uMetal.value = 1; kutuMat.bumpScale = 3;
  const tabaka = new Tabaka(tabakaMat); tabaka.rotation.order = "YXZ"; sahne.add(tabaka);
  const acik = new Kutu(kutuMat), don = new THREE.Group(); don.add(acik); sahne.add(don);
  const artik = fire(kutuMat); artik.rotation.x = -Math.PI / 2; sahne.add(artik);

  // havada süzülen boş kâğıtlar ve besleme yığını
  const bos = mat("#fffdf6", 0.85, 0, { side: THREE.DoubleSide, emissive: "#fff6e2", emissiveIntensity: 0.16 }), yaprakG = new THREE.PlaneGeometry(2.6, 1.9, 8, 6);
  { const p = yaprakG.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.16 * Math.sin(p.getX(i) * 1.7) + 0.07 * p.getY(i) * p.getX(i)); yaprakG.computeVertexNormals(); }
  const yaprak = new THREE.InstancedMesh(yaprakG, bos, 16); yaprak.castShadow = true; yaprak.frustumCulled = false; sahne.add(yaprak);
  const yigin = new THREE.Group(); yigin.position.set(5.6, 0, -4.6); sahne.add(yigin);
  koy(kutuGeo(5, 0.3, 3.6, 0.04), mat("#c79a62", 0.8), 0, 0.15, 0, yigin);
  for (let i = 0; i < 16; i++) koy(new THREE.BoxGeometry(4.5, 0.1, 3.2), bos, Math.sin(i * 7) * 0.05, 0.36 + i * 0.112, Math.cos(i * 5) * 0.05, yigin);

  // --- seri üretim: aynı kutunun kopyaları --------------------------------------------------------------------
  const tek = acik.tekParca();
  const N = [6, 5, 5], cok = new THREE.InstancedMesh(tek, kutuMat, N[0] * N[1] * N[2]), yerler = [];
  for (let y = 0; y < N[1]; y++) for (let z = 0; z < N[2]; z++) for (let x = 0; x < N[0]; x++) {
    if (x + z * 0.7 + y * 1.1 > 9.2) continue;
    yerler.push([KATLAMA - 6.4 + x * 2.42 + (x > 2 ? 0.9 : 0), y * (KUTU.yuk + 0.03), -4.6 + z * 1.9, x + z + y * 3 + ((x * 7 + z * 3) % 4) * 0.4]);
  }
  cok.count = yerler.length; cok.castShadow = cok.receiveShadow = true; cok.frustumCulled = false; sahne.add(cok);
  acik.tutkal(tutkalM);                                          // kopyalar alındıktan sonra: seri kutularda tutkal görünmez
  // kapalı kutu: kapak yukarı, ön yüz +z yönünde
  const kapaliQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)));

  // --- ürünler ------------------------------------------------------------------------------------------------
  const krem = mat("#fffaf0", 0.8), gece = mat("#102633", 0.6), mavi = mat("#1f679b", 0.6), mercan = mat("#ee5f4b", 0.65), sari = mat("#e6aa37", 0.55), mavi2 = mat("#1ba9dc", 0.6);
  const kaide = (x, z, gx, gy, gz, m = krem) => koy(kutuGeo(gx, gy, gz, 0.06), m, x, gy / 2, z);
  const resim = (r) => new THREE.MeshStandardMaterial({ map: r, roughness: 0.6 });
  const yuzlu = (gx, gy, gz, on, yan) => { const o = new THREE.Mesh(new THREE.BoxGeometry(gx, gy, gz), [yan, yan, yan, yan, on, yan]); o.castShadow = o.receiveShadow = true; return o; };
  const yer = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, "YXZ"); sahne.add(o); return o; };
  {
    const X = RAF[0];                                              // ambalaj: çanta, uzun kutu, kılıf
    kaide(X, 0, 3.6, 0.7, 3); kaide(X + 3.3, -1.6, 2.8, 1.5, 2.4, sari); kaide(X - 3.3, -1.8, 2.6, 0.4, 2.4, mavi);
    const canta = yuzlu(2.1, 2.7, 0.95, resim(d.kapakResmi("#102633", 9)), gece); yer(canta, X + 3.3, 1.5 + 1.35, -1.6, -0.25);
    for (const z of [-0.36, 0.36]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 10, 30, Math.PI), sari); t.scale.y = 1.5; t.position.set(0, 1.35, z); t.castShadow = true; canta.add(t); }
    const uzun = yuzlu(1.25, 3, 1.25, resim(d.kapakResmi("#fffdf8", 23, "Kutu")), krem); yer(uzun, X - 3.5, 0.4 + 1.5, -1.9, 0.35);
    yer(new THREE.Mesh(kutuGeo(1.5, 0.5, 1, 0.02), mercan), X - 2.7, 0.65, -0.2, 0.5).castShadow = true;
  }
  {
    const X = RAF[1];                                              // kurumsal: dosya, antetli, broşür
    kaide(X, -0.6, 7, 0.9, 3.4, mavi);
    const dayali = (o, x, z, e, ry = 0) => yer(o, x, 0.9 + e / 2 * Math.cos(0.2) + 0.03, z, ry, -0.2);
    dayali(yuzlu(2, 2.8, 0.1, resim(d.kapakResmi("#102633", 77, "Dosya")), gece), X - 2.1, -1.2, 2.8, 0.18);
    dayali(yuzlu(1.95, 2.7, 0.04, resim(d.kapakResmi("#fffdf8", 5, "Antetli")), krem), X + 0.35, -1.35, 2.7, -0.06);
    dayali(yuzlu(1.5, 2.1, 0.18, sari, krem), X + 2.5, -1.1, 2.1, -0.3);
    // üçe katlanan broşürler ayakta, yanlarında yatan bir deste
    for (const [bx, bz, ry, renkler] of [[X - 0.9, 0.5, 0.2, [mercan, krem, mercan]], [X + 1.5, 0.45, -0.25, [krem, mavi2, krem]]]) {
      const b = new THREE.Group(); yer(b, bx, 0.9, bz, ry); b.scale.setScalar(0.58);
      renkler.forEach((m, i) => { const o = koy(new THREE.BoxGeometry(0.62, 1.25, 0.03), m, (i - 1) * 0.55, 0.625, 0, b); o.rotation.y = i & 1 ? 0.48 : -0.48; });
    }
    for (let i = 0; i < 7; i++) yer(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 1.3), i % 2 ? krem : sari), X + 2.7 + Math.sin(i * 3) * 0.03, 0.92 + i * 0.043, 0.35, -0.2 + Math.sin(i) * 0.04).castShadow = true;
  }
  {
    const X = RAF[2];                                              // yayın: açık katalog, kitaplar, rulo, etiket
    kaide(X, 0.1, 4.8, 0.8, 3.2, mercan); kaide(X + 3.9, -1.5, 2.4, 1.6, 2.4); kaide(X - 3.8, -1.6, 2.4, 0.5, 2.4, gece);
    const kitap = new THREE.Group(); kitap.position.set(X, 0.84, 0.1); kitap.rotation.y = 0.12; sahne.add(kitap);
    const sol = resim(d.kapakResmi("#fffdf8", 61, "Katalog")), sag = resim(d.kapakResmi("#102633", 19, "Yayın")); sol.side = sag.side = THREE.DoubleSide;
    for (const [y, m] of [[-1, sol], [1, sag]]) for (let k = 0; k < 6; k++) {
      const g = new THREE.PlaneGeometry(1.9, 2.55, 14, 1).rotateX(-Math.PI / 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 0.95) / 1.9, t = y > 0 ? u : 1 - u; p.setX(i, y * t * (1.9 - k * 0.015)); p.setY(i, 0.03 + k * 0.028 + 0.34 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * (0.45 + k * 0.1)); }
      g.computeVertexNormals(); const o = new THREE.Mesh(g, k === 5 ? m : krem2()); o.castShadow = o.receiveShadow = true; kitap.add(o);
    }
    [[gece, 0.36], [krem, 0.28], [sari, 0.42], [mavi, 0.3]].reduce((h, [m, e], i) => { yer(new THREE.Mesh(kutuGeo(1.6, e, 2.05, 0.03), m), X + 3.9, h + e / 2, -1.5, i * 0.16 - 0.2).castShadow = true; return h + e + 0.01; }, 1.6);
    for (const [i, m] of [krem, mavi, sari].entries()) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.9, 28), m); yer(o, X - 4.2 + i * 0.55, 0.5 + 1.45, -1.8 + (i & 1) * 0.5, 0, 0, 0); o.castShadow = true; }
    for (let i = 0; i < 4; i++) yer(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 6), [sari, mavi, mercan, gece][i]), X - 1.6 + i * 0.72, 0.03, 2.6 + (i & 1) * 0.4, i).castShadow = true;
  }
  function krem2() { return kur.sayfa ??= new THREE.MeshStandardMaterial({ color: "#fffdf8", roughness: 0.85, side: THREE.DoubleSide }); }

  // --- son: altın oda -----------------------------------------------------------------------------------------
  koy(new THREE.CylinderGeometry(2, 2, 0.5, 6), gece, SON, 0.25, 0); koy(new THREE.CylinderGeometry(2.6, 2.6, 0.22, 6), krem, SON, 0.11, 0);

  return { cizer, sahne, kamera, gunes, tabaka, tabakaMat, kutuMat, acik, don, artik, yaprak, yigin, silindirler, merdane, kayisT, damla, yapistir, varakPres, kesimPres, cok, yerler, kapaliQ };
}
