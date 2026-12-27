// Kâğıt: dört rengi sırayla alan malzeme, bükülen tabaka ve ondan kesilip katlanan kutu.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { TABAKA, KUTU, KAYMA } from "./desen.js";

const KALIN = 0.022;

export function kartMalzemesi(d, unite) {
  const u = {
    uDesen: { value: d.desen }, uVarak: { value: d.varak }, uX: { value: 1e3 }, uBoy: { value: new THREE.Vector2(TABAKA.boy, TABAKA.en) },
    uUnite: { value: new THREE.Vector4(...unite) }, uMetal: { value: 0 }, uNet: { value: 1 },
  };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.78, side: THREE.DoubleSide, bumpMap: d.varak, bumpScale: 0, envMapIntensity: 0.8 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
      attribute float yuz; varying float vYuz; varying vec2 vU; varying float vYol; uniform float uX; uniform vec2 uBoy;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
      vYuz = yuz; vU = uv; vYol = uX + (uv.x - .5) * uBoy.x;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying float vYuz; varying vec2 vU; varying float vYol; uniform sampler2D uDesen, uVarak; uniform vec2 uBoy; uniform vec4 uUnite; uniform float uMetal, uNet;
      float nokta(float ton, vec2 p, float aci) {                    // tram noktası: uzakta düz tona döner
        float c = cos(aci), s = sin(aci); p = mat2(c, -s, s, c) * p * 26.;
        float w = length(fwidth(p)), r = sqrt(ton) * .74;
        return mix(smoothstep(r + w * .6, r - w * .6, length(fract(p) - .5)), ton, smoothstep(.22, .6, w));
      }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      float baski = vYuz * (gl_FrontFacing ? 1. : 0.);
      vec3 ham = texture2D(uDesen, vU).rgb, eksik = 1. - ham;
      float k = min(eksik.r, min(eksik.g, eksik.b));
      vec3 cmy = (eksik - k) / max(1. - k, 1e-3);
      vec4 acik = smoothstep(uUnite - .02, uUnite + .02, vec4(vYol)) * baski;
      vec2 yer = vU * uBoy;
      vec3 renk = vec3(1.);
      renk *= mix(vec3(1.), vec3(.02, .64, .88), nokta(cmy.r, yer, .26) * acik.x);
      renk *= mix(vec3(1.), vec3(.90, .06, .48), nokta(cmy.g, yer, 1.31) * acik.y);
      renk *= mix(vec3(1.), vec3(1., .88, .05), nokta(cmy.b, yer, 0.) * acik.z);
      renk *= mix(vec3(1.), vec3(.07), nokta(k, yer, .785) * acik.w);
      renk = mix(renk, ham, uNet * acik.w);
      float metal = texture2D(uVarak, vU).r * uMetal * baski;
      diffuseColor.rgb = mix(pow(renk, vec3(2.2)) * vec3(.985, .972, .94), vec3(1., .64, .17), metal);`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor, .17, metal);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
      metalnessFactor = metal;`);
  };
  m.customProgramCacheKey = () => "kart";
  m.userData.u = u;
  return m;
}

/** Baskıdan geçen bükülebilir tabaka. Yatay durur, yazılı yüzü yukarı bakar. */
export class Tabaka extends THREE.Mesh {
  constructor(malzeme) {
    const g = new THREE.PlaneGeometry(TABAKA.boy, TABAKA.en, 60, 16);
    g.rotateX(-Math.PI / 2);
    g.setAttribute("yuz", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1));
    super(g, malzeme);
    this.duz = g.attributes.position.array.slice();
    this.castShadow = this.receiveShadow = true;
    this.frustumCulled = false;
  }

  /** yukseklik(x, z) -> [y, dy/dx, dy/dz], tabakanın kendi koordinatında */
  buk(yukseklik) {
    const p = this.geometry.attributes.position, n = this.geometry.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const [y, dx, dz] = yukseklik(this.duz[i * 3], this.duz[i * 3 + 2]), l = 1 / Math.hypot(dx, 1, dz);
      p.setY(i, y); n.setXYZ(i, -dx * l, l, -dz * l);
    }
    p.needsUpdate = n.needsUpdate = true;
  }
}

const cizgi = noktalar => new THREE.Shape(noktalar.map(n => new THREE.Vector2(...n)));

/** Açık kutudaki yerinde duran bir parça; uv tabakadaki yerinden gelir. */
function parca(sekil, kose = [0, 0]) {
  const g = new THREE.ExtrudeGeometry(sekil, { depth: KALIN, bevelEnabled: false });
  g.translate(0, 0, -KALIN);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, yuz = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, (p.getX(i) - KAYMA) / TABAKA.boy + 0.5, p.getY(i) / TABAKA.en + 0.5);
    yuz[i] = n.getZ(i) > 0.5 ? 1 : 0;
  }
  g.setAttribute("yuz", new THREE.BufferAttribute(yuz, 1));
  g.translate(-kose[0], -kose[1], 0);
  return g;
}

const dik = (x0, y0, x1, y1) => cizgi([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);

/** Menteşeleri olan kutu. katla({yan, on, arka, kapak, dil}) 0 düz, 1 kapalı. */
export class Kutu extends THREE.Group {
  constructor(malzeme) {
    super();
    const { en, der, yuk, kulak, dil } = KUTU, a = der / 2, b = en / 2;
    const ekle = (ana, kx, ky, sekil) => {
      const mentese = new THREE.Group(), mutlak = [kx, ky];
      const o = ana.userData.kose ?? [0, 0];
      mentese.position.set(kx - o[0], ky - o[1], 0); mentese.userData.kose = mutlak;
      const m = new THREE.Mesh(parca(sekil, mutlak), malzeme); m.castShadow = m.receiveShadow = true;
      mentese.add(m); ana.add(mentese); return mentese;
    };
    const taban = ekle(this, 0, 0, dik(-a, -b, a, b));
    this.on = ekle(taban, -a, 0, dik(-a - yuk, -b, -a, b));
    this.arka = ekle(taban, a, 0, dik(a, -b, a + yuk, b));
    this.kapak = ekle(this.arka, a + yuk, 0, dik(a + yuk, -b, a + yuk + der, b));
    this.dil = ekle(this.kapak, a + yuk + der, 0, cizgi([[a + yuk + der, -b + .03], [a + yuk + der + dil, -b + .18], [a + yuk + der + dil, b - .18], [a + yuk + der, b - .03]]));
    this.yan = [1, -1].map(s => {
      const y = [b * s, (b + yuk) * s].sort((p, q) => p - q);
      const yan = ekle(taban, 0, b * s, dik(-a + .012, y[0], a - .012, y[1]));
      yan.kulak = [1, -1].map(k => ekle(yan, (a - .03) * k, b * s, (() => {
        const x = [(a - .03) * k, (a + kulak) * k], ic = s * (b + .06), dis = s * (b + yuk - .06);
        const q = [[x[0], ic], [x[1], ic + s * .08], [x[1], dis - s * .08], [x[0], dis]];
        return cizgi(THREE.ShapeUtils.area(q.map(n => new THREE.Vector2(...n))) < 0 ? q.reverse() : q);
      })()));
      return yan;
    });
  }

  /** Ön ve arka yüzün iç kenarlarına, kulakların yapışacağı yere tutkal çizgileri koyar. */
  tutkal(malzeme) {
    const { en, der, yuk, kulak } = KUTU, a = der / 2, boy = yuk * .8;
    this.cizgiler = [[this.on, -1], [this.arka, 1]].flatMap(([yuz, s]) => [-1, 1].map(k => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(.045, boy - .09, 4, 10).rotateZ(Math.PI / 2).translate(boy / 2, 0, 0), malzeme);
      m.scale.z = .5; m.position.set(s > 0 ? yuk * .1 : -yuk * .9, k * (en / 2 - kulak / 2), -KALIN - .012); m.visible = false;
      yuz.add(m); return { m, bas: s > 0 ? a + yuk * .1 : -a - yuk * .9, boy };
    }));
  }
  /** meme: tutkal memesinin tabana göre yeri. Karton +x yönünde aktığı için çizgi sağdan sola uzar. */
  tutkalla(meme) {
    for (const { m, bas, boy } of this.cizgiler) {
      const o = Math.min(1, Math.max(0, (bas + boy - meme) / boy)); m.visible = o > .02;
      m.scale.x = Math.max(.02, o); m.userData.x0 ??= m.position.x; m.position.x = m.userData.x0 + boy * (1 - o);
    }
    return this.cizgiler.some(({ bas, boy }) => meme > bas && meme < bas + boy);
  }

  katla({ yan = 0, on = 0, arka = 0, kapak = 0, dil = 0 }) {
    const c = Math.PI / 2;
    this.yan.forEach((y, i) => {
      const s = i ? -1 : 1; y.rotation.x = -s * c * yan;
      y.kulak.forEach((k, j) => { k.rotation.y = (j ? -1 : 1) * c * Math.min(1, yan * 1.15) * 0.995; });
    });
    this.on.rotation.y = -c * on; this.arka.rotation.y = c * arka;
    this.kapak.rotation.y = c * kapak * 1.004; this.dil.rotation.y = c * dil * 0.97;
  }

  /** Kapalı halinin tek parça geometrisi: seri üretimde çoğaltmak için. */
  tekParca() {
    this.katla({ yan: 1, on: 1, arka: 1, kapak: 1, dil: 1 });
    this.updateMatrixWorld(true);
    const ters = this.matrixWorld.clone().invert(), g = [];
    this.traverse(o => { if (o.isMesh) g.push(o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(ters, o.matrixWorld))); });
    return mergeGeometries(g);
  }
}

/** Kesimden sonra düşen çerçeve. */
export function fire(malzeme) {
  const { en, der, yuk, kulak, dil } = KUTU, a = der / 2, b = en / 2, L = TABAKA.boy / 2, W = TABAKA.en / 2;
  const alt = [[-a - yuk, -b], [-a, -b], [-a, -b - .06], [-a - kulak, -b - .14], [-a - kulak, -b - yuk + .14], [-a, -b - yuk + .06], [-a, -b - yuk],
    [a, -b - yuk], [a, -b - yuk + .06], [a + kulak, -b - yuk + .14], [a + kulak, -b - .14], [a, -b - .06], [a, -b], [a + yuk + der, -b], [a + yuk + der + dil, -b + .18]];
  const s = dik(KAYMA - L, -W, KAYMA + L, W);
  s.holes.push(new THREE.Path([...alt, ...alt.map(([x, y]) => [x, -y]).reverse()].map(n => new THREE.Vector2(...n))));
  const m = new THREE.Mesh(parca(s), malzeme); m.castShadow = m.receiveShadow = true;
  return m;
}
