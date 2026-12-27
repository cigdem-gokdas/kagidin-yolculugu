// Kâğıdın yolculuğu, ikinci film: açılışta yazılan gerçek kod tel çizime, tel çizim görüntüye döner; sonda yolculuk başa sarar. Sitede kullanılmaz.
import * as THREE from "three";
import { egri, arasi } from "/src/yol.js";
import { UNITE, DUZEY, VARAK, KESIM, YAPISTIR, KATLAMA, RAF } from "/src/sahne.js";

const KARE = 30, KREM = "#fffdf8", GECE = "#0b1d29";
const VURUS = [[3, .7], [5, .45], [6, .45], [7, .45], [8, .45], [9.5, 1.3], [12, 1.2], [18.5, .9], [24.75, .8]];
const cik = x => 1 - 2 ** (-10 * Math.min(1, Math.max(0, x))), kis = x => Math.min(1, Math.max(0, x)), ara = (a, b, u) => a + (b - a) * u;

export async function hazirla({ yerlestir, s }) {
  const { cizer, sahne, kamera, tabaka, don, yerler } = s, W = innerWidth, H = innerHeight, dik = H > W, kaynak = cizer.domElement;
  const tuval = (al = false) => { const c = document.createElement("canvas"); c.width = W; c.height = H; return [c, c.getContext("2d", { alpha: al })]; };
  const [c, g] = tuval(), [cA, gA] = tuval(), [cB, gB] = tuval(), [cC, gC] = tuval();
  c.style.cssText = "position:fixed;inset:0;z-index:99"; document.body.append(c);
  const logo = new Image(); logo.src = "/assets/logo.webp"; await logo.decode();
  await document.fonts.load('800 40px "Bricolage Grotesque Variable"', "Kutu ğışçöü");
  const yazi = (g, b, k = 800) => { g.font = `${k} ${b}px "Bricolage Grotesque Variable"`; g.fontStretch = "condensed"; g.letterSpacing = `${-b * .005}px`; };

  // --- ekrana gelen kod sitenin kendi dosyalarından okunur ---
  const dosya = Object.fromEntries(await Promise.all(["kart", "sahne", "main"].map(async a => [a, (await (await fetch(`/src/${a}.js`)).text()).split("\n")])));
  const parca = (a, bas, n) => {
    const i = dosya[a].findIndex(l => l.includes(bas)); if (i < 0) throw Error(`kodda yok: ${bas}`);
    const l = dosya[a].slice(i, i + n), g0 = Math.min(...l.filter(x => x.trim()).map(x => x.search(/\S/))), en = dik ? 46 : 74, r = [];
    for (let m of l.map(x => x.slice(g0))) { while (m.length > en) { let k = m.lastIndexOf(" ", en); if (k < 12) k = en; r.push(m.slice(0, k)); m = "    " + m.slice(k).trimStart(); } r.push(m); }
    return r;
  };
  const KOD = { kagit: parca("kart", "export class Tabaka", 6) };
  const RENK = [[/^\/\/.*/, "#6f8b9b"], [/^(["'`]).*?\1/, "#ff6fa8"], [/^\b(export|class|extends|constructor|const|let|new|this|return|super|for|float|vec2|mat2|if)\b/, "#46c8f5"], [/^\d*\.?\d+/, "#ffd23c"], [/^[A-Za-zğüşıöçĞÜŞİÖÇ_]+/, "#f4efe2"], [/^\s+/, "#fff"], [/^./, "#9fb6c3"]];
  const kodYaz = (l, x, y, b, harf, imlec = true) => {
    g.font = `500 ${b}px Menlo, monospace`; g.fontStretch = "normal"; g.letterSpacing = "0px"; const w = g.measureText("m").width; let n = harf, sx = x, sy = y;
    for (let i = 0; i < l.length && n > 0; i++) {
      let m = l[i].slice(0, Math.ceil(n)), k = 0; n -= l[i].length + 1; sy = y + i * b * 1.55;
      while (m) { const [d, r] = RENK.map(([q, r]) => [q.exec(m), r]).find(([d]) => d); g.fillStyle = r; g.fillText(d[0], x + k * w, sy); k += d[0].length; m = m.slice(d[0].length); }
      sx = x + k * w;
    }
    if (imlec) { g.fillStyle = "#ffd23c"; g.fillRect(sx + 3, sy - b * .85, w * .9, b * 1.08); }
  };

  // --- sahnenin içinde duran dev yazılar: makineler ve kâğıt önlerinden geçer ---
  const yazilar = [], dunya = (m, renk, x, y, z, en, yer = false) => {
    const k = document.createElement("canvas"), q = k.getContext("2d"), b = 420; yazi(q, b); const w = Math.ceil(q.measureText(m).width + 40), h = Math.ceil(b * 1.3);
    k.width = w; k.height = h; yazi(q, b); q.fillStyle = renk; q.fillText(m, 20, b * .98);
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const o = new THREE.Mesh(new THREE.PlaneGeometry(en, en * h / w), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }));
    o.position.set(x, y, z); if (yer) o.rotation.x = -Math.PI / 2; sahne.add(o); yazilar.push(o); return o;
  };
  // [çekim başlangıcı, bitişi, yazı]: her yazı yalnız kendi çekiminde görünür
  const Y = (a, b, m, renk, yatay, dikey) => { const o = dunya(m, renk, ...(dik ? dikey : yatay)); o.userData.an = [a, b]; };
  Y(4.5, 5.5, "Camgöbeği", KREM, [20.6, 4.5, -4.8, 7.4], [16.4, 8.6, -4.8, 6.4]); Y(5.5, 6.5, "Macenta", KREM, [34.6, .03, 4.3, 6.6, true], [33.6, .03, 6, 5.4, true]);
  Y(6.5, 7.5, "Sarı", "#102633", [52.6, 4.5, -4.8, 6], [45.8, 8.6, -4.8, 4.6]); Y(7.5, 8.5, "Siyah", KREM, [69, 4.5, -4.8, 6.8], [65.4, 8.8, -4.8, 5.4]);
  Y(8.5, 11.5, "Altın varak", "#f3bd4d", [VARAK + .4, 5.6, -5, 10.4], [VARAK - .6, 10, -4.8, 7.2]); Y(11.5, 13.5, "Özel kesim", KREM, [KESIM + 1, 5.6, -5, 10], [KESIM + 1.2, 10, -4.8, 6.8]);
  Y(13.5, 16.5, "Yapıştırma", "#102633", [YAPISTIR + 2.6, 5.9, -5.4, 8.6], [YAPISTIR + 4.6, 6.7, -5.4, 5.6]); Y(18.75, 21, "Bir kutudan binlercesine", KREM, [KATLAMA - .6, 7.2, -6.2, 16], [KATLAMA - 1.4, 9, -8, 11]);
  Y(21, 21.75, "Ambalaj", "#102633", [RAF[0] - .6, 5.1, -5, 6.6], [RAF[0], 7, -5, 5.6]); Y(21.75, 22.5, "Kurumsal", "#102633", [RAF[1] + .4, 5.1, -5, 7], [RAF[1], 6.8, -5, 5.8]); Y(22.5, 23.25, "Yayın", "#102633", [RAF[2] - .4, 5, -5, 4.8], [RAF[2], 6.8, -5, 4.4]);

  // --- süsler: duvarda kabaran petekler, odaların havada dönen parçaları ---
  const ODA = [[-70, 14, "#cfc3aa"], [14, 30, "#1ba9dc"], [30, 46, "#d92b74"], [46, 62, "#f6c917"], [62, 79, "#1d1f22"], [79, 107, "#143247"], [107, 125, "#e8694f"], [125, 156, "#143247"], [156, 196, "#e2d8c3"], [196, 278, "#e6aa37"]];
  const rs = i => { const v = Math.sin(i * 91.7 + 4.1) * 24634.6345; return v - Math.floor(v); }, odaR = x => ODA.find(o => x < o[1])[2], ns = new THREE.Object3D(), rk = new THREE.Color();
  const PR = 1.12, petekler = []; for (let j = 0; j < 11; j++) for (let x = -24 + (j & 1) * PR * .866; x < 226; x += PR * 1.732) petekler.push([x, 4.7 + j * PR * 1.5]);
  const petek = new THREE.InstancedMesh(new THREE.CylinderGeometry(PR * .93, PR * .985, 1, 6).rotateX(Math.PI / 2).translate(0, 0, .5), new THREE.MeshStandardMaterial({ roughness: .85, envMapIntensity: .7 }), petekler.length);
  petekler.forEach(([x], i) => { rk.set(odaR(x)); const l = rs(i); rk.offsetHSL(0, 0, (l - .5) * .07); if (l > .965 && x > 79) rk.set("#e6aa37"); petek.setColorAt(i, rk); });
  petek.frustumCulled = false; petek.castShadow = petek.receiveShadow = true; sahne.add(petek);
  const M = (c, r = .35, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: 1.1 }), damlaG = new THREE.SphereGeometry(.42, 32, 20), halka = new THREE.TorusGeometry(.62, .1, 10, 6), kupG = new THREE.BoxGeometry(.8, .8, .8), kagitG = new THREE.CylinderGeometry(.55, .55, .06, 6);
  // [x0, x1, şekil, renkler]
  const SUS = [[15, 29, damlaG, ["#fffdf8", "#0b7fae", "#7fdcff"], .12], [31, 45, damlaG, ["#ff8dbd", "#96124c", "#fffdf8"], .12], [47, 61, damlaG, ["#fffdf8", "#d99a00", "#ffe680"], .12], [63, 78, damlaG, ["#4a4f55", "#0a0b0c", "#8b9298"], .1],
    [80, 95, halka, ["#ffc04a", "#e9a72f"], .2, 1], [95, 106.5, kagitG, ["#1ba9dc", "#d92b74", "#f6c917", "#fffdf8"], .6], [108, 124, halka, ["#ffd9c9", "#a83a26", "#ffc845"], .4], [126, 155, kupG, ["#1f679b", "#e6aa37", "#ee5f4b", "#fffdf8"], .5], [157, 196, kagitG, ["#1f679b", "#e6aa37", "#ee5f4b", "#1ba9dc"], .5]];
  const susler = SUS.flatMap(([a, b, G, renk, pur, met], k) => Array.from({ length: Math.round((b - a) * .95) }, (_, i) => {
    const n = k * 50 + i, o = new THREE.Mesh(G, M(renk[i % renk.length], pur, met ?? 0)); o.castShadow = true;
    o.userData = { x: a + (i + .5 + (rs(n) - .5) * .8) * (b - a) / Math.round((b - a) * .95), y: 3.6 + rs(n + .3) * 6.4, z: -7.7 + rs(n + .6) * .8, n, b: .45 + rs(n + .8) * .75 }; sahne.add(o); return o;
  })).filter(o => {                                               // yazının önüne ve arkasına süs gelmez
    const { x, y } = o.userData, ust = yazilar.some(m => Math.abs(m.position.x - x) < m.geometry.parameters.width / 2 + 1.6 && Math.abs(m.position.y - y) < m.geometry.parameters.height / 2 + .7); if (ust) sahne.remove(o); return !ust;
  });
  const susle = (a, px) => {                                       // petekler kâğıdın geçtiği yerde dalga dalga kabarır
    petekler.forEach(([x, y], i) => { const d = Math.hypot(x - px, (y - 5) * .8), h = .16 + .16 * Math.sin(a * 1.6 + x * .55 + y * .7) + .62 * Math.exp(-((d - 3.5) ** 2) / 14) * (.55 + .45 * Math.sin(d * 1.5 - a * 5)); ns.position.set(x, y, -9.02); ns.rotation.set(0, 0, 0); ns.scale.set(1, 1, Math.max(.04, h)); ns.updateMatrix(); petek.setMatrixAt(i, ns.matrix); });
    petek.instanceMatrix.needsUpdate = true;
    for (const o of susler) { const { x, y, z, n, b } = o.userData; o.position.set(x, y + Math.sin(a * 1.1 + n) * .35, z); o.rotation.set(a * (.3 + rs(n) * .7) + n, a * (.4 + rs(n + 2) * .8), n); o.scale.setScalar(b); }
  };

  // --- presten sıçrayan altın ve kâğıt parçaları ---
  const sacil = (n, m, bx, bz) => { const o = new THREE.InstancedMesh(new THREE.PlaneGeometry(.17, .11), m, n); o.frustumCulled = false; o.visible = false; sahne.add(o); return { o, n, bx, bz }; };
  const altin = sacil(420, new THREE.MeshStandardMaterial({ color: "#ffc04a", metalness: 1, roughness: .18, side: THREE.DoubleSide, envMapIntensity: 2.2 }), 3.1, 2.4);
  const kirpik = sacil(260, new THREE.MeshStandardMaterial({ roughness: .7, side: THREE.DoubleSide }), 3, 2.3);
  ["#1ba9dc", "#d92b74", "#f6c917", "#fffdf8", "#ee5f4b"].forEach((r, i, l) => { for (let k = i; k < kirpik.n; k += l.length) kirpik.o.setColorAt(k, new THREE.Color(r)); });
  const nes = new THREE.Object3D(), ras = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const patlat = ({ o, n, bx, bz }, x, u) => {
    o.visible = u > 0 && u < 2.6; if (!o.visible) return;
    for (let i = 0; i < n; i++) {
      const a = ras(i) * Math.PI * 2, hiz = 2.5 + ras(i + .3) * 7, sur = (1 - Math.exp(-u * 1.9)) / 1.9, dx = Math.cos(a), dz = Math.sin(a);
      nes.position.set(x + dx * (bx + hiz * sur), Math.max(.03, DUZEY + .2 + (1 + ras(i + .6) * 8) * sur - 1.9 * u * u), dz * (bz + hiz * sur));
      nes.rotation.set(u * (3 + ras(i + 1) * 9) + i, u * (2 + ras(i + 2) * 7), i); nes.scale.setScalar((.5 + ras(i + 4)) * kis((2.6 - u) * 2)); nes.updateMatrix(); o.setMatrixAt(i, nes.matrix);
    }
    o.instanceMatrix.needsUpdate = true;
  };

  // --- tel çizim: önce koyu dolgu, üstüne kafes; arkadaki çizgiler gizli kalır ---
  const dolgu = new THREE.MeshBasicMaterial({ color: "#0d2331", toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5 });
  const tel = new THREE.MeshBasicMaterial({ color: "#5fd0ff", toneMapped: false, wireframe: true, side: THREE.DoubleSide, transparent: true, opacity: .95 });
  const odalar = sahne.children.filter(o => o.isMesh && o.geometry.attributes.position?.count === 22), zemin = new THREE.GridHelper(400, 400, "#1f5672", "#173f55");
  zemin.position.set(70, .004, 0); zemin.material.toneMapped = false; zemin.visible = false; sahne.add(zemin); if (odalar.length !== 10) throw Error(`oda ${odalar.length}`);
  const arka = sahne.background, koyuZemin = new THREE.Color(GECE);
  const telCiz = () => {
    const kapat = [...odalar, ...yazilar, petek, ...susler], eski = kapat.map(o => o.visible); kapat.forEach(o => { o.visible = false; }); zemin.visible = true; sahne.background = koyuZemin;
    sahne.overrideMaterial = dolgu; cizer.render(sahne, kamera); zemin.visible = false; sahne.background = null; cizer.autoClear = false; sahne.overrideMaterial = tel; cizer.render(sahne, kamera);
    cizer.autoClear = true; sahne.overrideMaterial = null; sahne.background = arka; kapat.forEach((o, i) => { o.visible = eski[i]; });
  };

  // --- çekimler: [başlangıç, bitiş, yolculuktaki yer, kamera(u, yer, saniye)] ---
  kamera.clearViewOffset();
  const kur = (x, y, z, uz, yan, yuk, en, aci = 35, yatis = 0) => {
    kamera.fov = aci; kamera.updateProjectionMatrix(); const tn = Math.tan(aci * Math.PI / 360), d = Math.max(uz, en / (2 * tn * kamera.aspect)), a = yan * Math.PI / 180, b = yuk * Math.PI / 180;
    kamera.position.set(x + d * Math.sin(a) * Math.cos(b), Math.max(.25, y + d * Math.sin(b)), z + d * Math.cos(a) * Math.cos(b)); kamera.lookAt(x, y, z); kamera.rotateZ(yatis * Math.PI / 180);
  };
  const duz = (a, b, p, q) => t => ara(p, q, (t - a) / (b - a)), K = () => tabaka.position, B = () => don.position;
  const CEKIM = [
    [0, 4.5, egri([[0, .02], [3, .12], [4, .3], [4.5, .5]]), (u, T, t) => { const k = egri([[0, 0], [3, .45], [4.5, 1]])(t); kur(K().x + .2, K().y - .1, 0, ara(12, 8.6, k), ara(-62, 26, k), ara(34, 9, k), 7, 38, ara(-7, 3, k)); }],
    [4.5, 5.5, egri([[4.5, 1.02], [5, 1.22], [5.5, 1.5]]), u => kur(K().x + 2.2, 2.9, 0, 10.5, ara(44, 24, u), ara(5, 11, u), 7.2, 42, ara(4, 0, u))],
    [5.5, 6.5, egri([[5.5, 2], [6, 2.195], [6.5, 2.5]]), u => kur(K().x + ara(.6, .1, u), 1.5, dik ? 1.4 : 1, ara(15, 12.5, u), ara(-6, 4, u), 82, 7.4, 40, ara(-9, 0, u))],
    [6.5, 7.5, egri([[6.5, 2.97], [7, 3.17], [7.5, 3.45]]), u => kur(K().x + 1.6, 3.1, 0, 11, ara(-34, -16, u), ara(12, 6, u), 7.4, 42, ara(-4, 0, u))],
    [7.5, 8.5, egri([[7.5, 3.96], [8, 4.15], [8.5, 4.5]]), u => kur(K().x + 1.8, 3.1, 0, ara(8.5, 12.5, u), ara(54, 10, u), ara(3, 12, u), 7.4, 44, ara(6, 0, u))],
    [8.5, 9.75, egri([[8.5, 5.29], [9.2, 5.3], [9.5, 5.42], [9.75, 5.46]]), (u, T, t) => kur(VARAK + .2, 3.1, 0, ara(14, 10.8, cik((t - 8.5) / 1.4)), ara(30, 22, u), ara(4, 9, u), 9, 40, 0)],
    [9.75, 11.5, egri([[9.75, 5.47], [10.2, 5.62], [11.5, 5.66]]), u => kur(VARAK + ara(.2, 1.2, arasi(0, .5, u)), ara(2.9, 2.3, u), ara(0, .5, u), ara(10.8, 6, arasi(0, .7, u)), ara(22, 78, arasi(0, 1, u)), ara(9, 34, arasi(0, .8, u)), 3.7, 40, ara(0, -7, u))],
    [11.5, 12.25, egri([[11.5, 6.27], [11.8, 6.3], [12, 6.42], [12.25, 6.46]]), u => kur(KESIM + .2, 3.1, 0, ara(13, 11, u), ara(-26, -20, u), ara(5, 8, u), 9, 40, 0)],
    [12.25, 13.5, egri([[12.25, 6.465], [12.6, 6.6], [13.1, 6.95], [13.5, 7.08]]), u => { const k = arasi(.1, 1, u); kur(ara(KESIM + .2, B().x + .9, k), ara(3.1, B().y, k), 0, ara(11, 10, k), ara(-20, 16, k), ara(8, -2, k), 7, 42, ara(0, 5, k)); }],
    [13.5, 16.5, egri([[13.5, 7.33], [16.5, 7.86]]), u => kur(B().x + ara(1.6, -.2, u), DUZEY + .35, ara(.4, 0, u), ara(8, 11.5, arasi(.5, 1, u)), ara(62, -34, arasi(0, 1, u)), ara(15, 22, u), 6.4, 44, ara(5, -3, u))],
    [16.5, 18.75, egri([[16.5, 7.98], [18.5, 8.5], [18.75, 8.52]]), (u, T, t) => { const k = egri([[16.5, 0], [17.4, .45], [18.5, .97], [18.75, 1]])(t); kur(B().x, B().y + .25, B().z, ara(8, 5.6, k), ara(-76, 40, k), ara(4, 28, k), 4.3, 40, ara(-10, 0, k)); }],
    [18.75, 21, egri([[18.75, 9.02], [20.5, 9.66], [21, 9.68]]), u => { const k = arasi(0, 1, u); kur(KATLAMA - ara(-1.6, .6, k), ara(1.1, 2.9, k), ara(5, -.6, k), ara(7, 23, k), ara(34, -16, k), ara(3, 17, k), ara(5, 15, k), 42, ara(6, 0, k)); }],
    [21, 21.75, duz(21, 21.75, 10.4, 10.5), u => kur(RAF[0], 2.3, -.4, ara(13.5, 11.5, cik(u)), ara(-24, -13, cik(u)), 9, 8.4, 38, ara(-3, 0, cik(u)))],
    [21.75, 22.5, duz(21.75, 22.5, 11.4, 11.5), u => kur(RAF[1], 2.4, -.4, ara(13.5, 11.5, cik(u)), ara(26, 13, cik(u)), 11, 8.4, 38, ara(3, 0, cik(u)))],
    [22.5, 23.25, duz(22.5, 23.25, 12.3, 12.4), u => kur(RAF[2], 2.3, -.4, ara(13.5, 11.5, cik(u)), ara(-22, -10, cik(u)), 13, 8.4, 38, ara(-3, 0, cik(u)))],
    [23.25, 24.75, egri([[23.25, 12.3], [23.5, 12.1], [24.55, .25], [24.75, .03]]), null],
    [24.75, 30, egri([[24.75, .03], [30, .06]]), (u, T, t) => kur(K().x + .2, K().y - .1, 0, 9.5, ara(-14, 14, (t - 24.75) / 2), 14, 7, 38, 0)],
  ];
  const cekim = t => CEKIM.find(x => t < x[1]) ?? CEKIM.at(-1);
  const kur1 = a => { const [t0, t1, yer, kam] = cekim(a), T = yer(a); kamera.fov = 35; kamera.updateProjectionMatrix(); yerlestir(T, a); for (const o of yazilar) o.visible = a >= o.userData.an[0] && a < o.userData.an[1]; if (a > 21.75 && a < 23.25) don.visible = false; patlat(altin, VARAK, a < 11.5 ? a - 9.5 : -1); patlat(kirpik, KESIM, a < 13.5 ? a - 12 : -1); susle(a, don.visible ? don.position.x : tabaka.position.x); kam?.((a - t0) / (t1 - t0), T, a); };

  // --- tel çizimin göründüğü yer: null, "hep" ya da çizim yolu ---
  const daire = (r) => { g.beginPath(); g.arc(W * .5, H * .46, r, 0, 7); };
  const R = Math.hypot(W, H) * .6, dar = (a, b) => t => { const u = (t - a) / (b - a); return u <= 0 || u >= 1 ? null : [ara(-.3, 1, u), ara(0, 1.3, u)]; };      // röntgen bandı: ekranı tarar, geçtiği yer tele döner
  const TARA = [[dar(14.2, 15.5), 0], [dar(16.8, 17.9), 0]];
  const [parla, gP] = tuval(); parla.width = W >> 2; parla.height = H >> 2;

  return t => {
    const acil = cik((t - 3) / .8), kapan = arasi(24.85, 25.5, t), tara = TARA.map(([f, k]) => [f(t), k]).find(([b]) => b), telVar = t < 3.8 || t > 24.75 || !!tara, gercek = t >= 3 && kapan < 1;
    const N = t > 23.25 && t < 24.75 ? 26 : 10;
    for (let i = 0; i < N; i++) {
      kur1(t + i / N * .5 / KARE);
      if (gercek) { cizer.render(sahne, kamera); gA.globalAlpha = 1 / (i + 1); gA.drawImage(kaynak, 0, 0, W, H); }
      if (telVar) { telCiz(); gB.globalAlpha = 1 / (i + 1); gB.drawImage(kaynak, 0, 0, W, H); }
    }
    if (telVar) { gP.filter = "blur(3px)"; gP.drawImage(cB, 0, 0, W >> 2, H >> 2); gP.filter = "none"; gB.globalAlpha = .55; gB.globalCompositeOperation = "lighter"; gB.drawImage(parla, 0, 0, W, H); gB.globalCompositeOperation = "source-over"; gB.globalAlpha = 1; }
    // vuruşta kısa yakınlaşma, sarsıntı ve baskıdaki gibi renk kayması
    let sx = 0, sy = 0, k = 1, kay = 0;
    for (const [v, f] of VURUS) { const u = t - v; if (u >= 0 && u < .7) { const q = Math.exp(-u * 8) * f; sy += Math.sin(u * 75) * 15 * q; sx += Math.sin(u * 57) * 9 * q; k += .045 * q; kay += 20 * q; } }
    for (const x of CEKIM) { const u = t - x[0]; if (u >= 0 && u < .3 && x[0] > 4) k += .03 * Math.exp(-u * 12); }
    k += .012; const koy = (q, c, dx = 0) => q.drawImage(c, sx + dx - W * (k - 1) / 2, sy - H * (k - 1) / 2, W * k, H * k);
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    if (gercek) {
      if (kay < .8) koy(g, cA); else {
        g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
        ["#f00", "#0f0", "#00f"].forEach((r, i) => { gC.globalCompositeOperation = "source-over"; koy(gC, cA, (i - 1) * kay); gC.globalCompositeOperation = "multiply"; gC.fillStyle = r; gC.fillRect(0, 0, W, H); g.globalCompositeOperation = "lighter"; g.drawImage(cC, 0, 0); });
        g.globalCompositeOperation = "source-over";
      }
    }
    if (t < 3) koy(g, cB);
    else if (t < 3.8) { g.save(); g.beginPath(); g.rect(0, 0, W, H); g.moveTo(W / 2 + R * acil, H * .46); g.arc(W / 2, H * .46, R * acil, 0, Math.PI * 2, true); g.closePath(); g.clip(); koy(g, cB); g.restore(); g.lineWidth = 10 * (1 - acil) + 1; g.strokeStyle = "#ffd23c"; daire(R * acil); g.stroke(); }
    else if (t > 24.85) { g.save(); daire(R * kapan + 1); g.clip(); koy(g, cB); g.restore(); if (kapan < 1) { g.lineWidth = 6; g.strokeStyle = "#ffd23c"; daire(R * kapan + 1); g.stroke(); } }
    else if (tara) {
      const [[q, p]] = tara, eg = H * .12, kose = o => ara(-eg, W + eg, o);
      g.save(); g.beginPath(); g.moveTo(kose(q) + eg / 2, 0); g.lineTo(kose(p) + eg / 2, 0); g.lineTo(kose(p) - eg / 2, H); g.lineTo(kose(q) - eg / 2, H); g.closePath(); g.clip(); koy(g, cB);
      g.restore();
      g.lineWidth = 7; g.strokeStyle = "#ffd23c"; for (const o of [p, q]) if (o > 0 && o < 1) { g.beginPath(); g.moveTo(kose(o) + eg / 2, 0); g.lineTo(kose(o) - eg / 2, H); g.stroke(); }
    }
    // açılış: kod yazıldıkça kâğıt belirir
    if (t < 3.35) {
      g.globalAlpha = (1 - arasi(3, 3.3, t)); const b = dik ? 34 : 40, y = dik ? H * .67 : H * .56;
      const gr = g.createLinearGradient(0, y - 260, 0, y); gr.addColorStop(0, "#0b1d2900"); gr.addColorStop(1, "#0b1d29d0"); g.fillStyle = gr; g.fillRect(0, y - 260, W, H);
      if (t < 1.1) { g.fillStyle = GECE; g.globalAlpha = 1 - arasi(.35, 1.1, t); g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      kodYaz(KOD.kagit, dik ? 60 : 100, y, b, t * 150); g.globalAlpha = 1;
    }
    // kapanış
    if (t > 25.2) {
      const sol = dik ? 70 : 110, b = dik ? 238 : 250, l = ["Kâğıdın", "yolculuğu"], y = dik ? H * .3 : H * .36;
      g.fillStyle = "#faf4e8"; const z = cik((t - 26) / .7); if (z > 0) { g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo((W + H * .21) * z, 0); g.lineTo((W + H * .21) * z - H * .2, H); g.lineTo(0, H); g.fill(); g.restore(); }
      l.forEach((m, i) => {
        const u = cik((t - 26.1 - i * .12) / .6), Y = y + i * b * .93; if (u <= 0) return; yazi(g, b); g.save(); g.beginPath(); g.rect(0, Y - b * .95, W, b * 1.2); g.clip();
        // dört renk önce ayrı düşer, sonra üst üste oturur
        const d = 46 * (1 - cik((t - 26.35 - i * .12) / .7)); g.globalCompositeOperation = "multiply";
        if (d > .3) [["#1ba9dc", -1], ["#e2207a", 1], ["#ffd21f", 0]].forEach(([r, s]) => { g.fillStyle = r; g.fillText(m, sol + s * d, Y + b * 1.2 * (1 - u) + (s ? 0 : d * .6)); });
        g.globalAlpha = d > .3 ? kis(1 - d / 46) : 1; g.fillStyle = "#102633"; g.fillText(m, sol, Y + b * 1.2 * (1 - u)); g.restore();
      });
      const f = arasi(27.1, 27.5, t), y2 = y + (l.length - 1) * b * .93 + (dik ? 150 : 130); g.globalAlpha = f; yazi(g, dik ? 62 : 58, 700); g.letterSpacing = "0px"; g.fillStyle = "#1f679b"; g.fillText("Çiğdem Gökdaş", sol, y2);
      yazi(g, dik ? 50 : 44, 600); g.letterSpacing = "0px"; g.fillStyle = "#102633"; g.fillText("goktasmatbaa.netlify.app", sol, y2 + (dik ? 78 : 68));
      const lw = dik ? 400 : 330, lh = lw * .35, p = 22, ly = y2 + (dik ? 150 : 120); g.beginPath(); g.fillStyle = "#102633"; g.roundRect(sol, ly, lw + 2 * p, lh + 2 * p, 16); g.fill(); g.drawImage(logo, sol + p, ly + p, lw, lh); g.globalAlpha = 1;
      const KUP = [["#2b86c4", "#1f679b", "#123f63"], ["#f4bf54", "#e6aa37", "#b97a0b"], ["#ff8d72", "#ee5f4b", "#b93a35"], ["#1d4a66", "#102633", "#081721"], ["#fff6df", "#f0dfb9", "#d8bd86"], ["#ef6ca0", "#d92b74", "#961a50"]];
      const r0 = dik ? 96 : 104, dx = r0 * Math.sqrt(3); let zz = 41;
      for (let j = -1; j * r0 * 1.5 < H + r0; j++) for (let i = -1; i * dx < W + dx; i++) {
        zz = zz * 16807 % 2147483647; const px = i * dx + (j & 1 ? dx / 2 : 0), py = j * r0 * 1.5, u = dik ? (py - H * .8) / (H * .2) : (px - W * .74 - (H - py) * .1) / (W * .26); if (u < 0) continue;
        const o = cik((t - 26.3 - (1 - u) * .7 - (zz % 97) / 400) / .5), q = r0 * o; if (o <= 0) continue;
        const dolu = arasi(26.9, 27.5, t - (zz % 53) / 160);           // küpler de önce tel, sonra renk
        [[3, 4, 5], [1, 2, 3], [5, 0, 1]].forEach((kk, n) => { g.beginPath(); g.moveTo(px, py); kk.forEach(a => g.lineTo(px + q * Math.cos(a * Math.PI / 3 + Math.PI / 6), py + q * Math.sin(a * Math.PI / 3 + Math.PI / 6))); g.closePath(); g.globalAlpha = dolu; g.fillStyle = KUP[zz % 6][n]; g.fill(); g.globalAlpha = 1; g.lineWidth = dolu < 1 ? 2 : 1; g.strokeStyle = dolu < .5 ? "#1f679b" : KUP[zz % 6][n]; g.stroke(); });
      }
    }
    return c;
  };
}
