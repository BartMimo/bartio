import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { DOOS, aarde, clubLak, doosDruk, teeLak } from "./print";
import type { Serie } from "./series";

/** Maten: 1 eenheid is ongeveer 23 mm, dus een tee van 70 mm is 3 lang en een bal (42,7 mm) heeft straal 0,9. */
export const TEE = 3, BAL = 0.9;
const V2 = (x: number, y: number) => new THREE.Vector2(x, y);

let teeGeo: THREE.BufferGeometry | null = null;
function teeVorm() {
  if (teeGeo) return teeGeo;
  const lijn = new THREE.CatmullRomCurve3([[0.012, 0], [0.09, 0.2], [0.155, 0.5], [0.165, 1.2], [0.165, 2.0], [0.185, 2.35], [0.26, 2.66], [0.39, 2.88], [0.415, 2.95]].map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal").getPoints(60).map((p) => V2(p.x, p.y));
  const punten = [V2(0, 0), ...lijn, V2(0.412, 2.985), V2(0.39, 3), V2(0.36, 2.99), V2(0.3, 2.93), V2(0.2, 2.875), V2(0.1, 2.85), V2(0, 2.845)];
  const g = new THREE.LatheGeometry(punten, 56), uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setY(i, Math.min(1, p.getY(i) / 3)); return (teeGeo = g);
}
const teeMat = new Map<string, THREE.Material>();
export function maakTee(s: Serie) {
  let m = teeMat.get(s.id);
  if (!m) { const { map, glans } = teeLak(s); m = new THREE.MeshPhysicalMaterial({ map, roughnessMap: glans, roughness: 1, clearcoatMap: glans, clearcoat: 1, clearcoatRoughness: 0.08 }); teeMat.set(s.id, m); }
  const t = new THREE.Mesh(teeVorm(), m); t.castShadow = t.receiveShadow = true; return t;
}

let balGeo: THREE.BufferGeometry | null = null, balMat: THREE.Material;
/** Golfbal met 336 putjes, gelijk verdeeld over de bol. */
export function maakBal() {
  if (!balGeo) {
    const N = 336, put: THREE.Vector3[] = []; for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963; put.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 56); g.deleteAttribute("uv"); g.deleteAttribute("normal"); g = mergeVertices(g, 1e-5);
    const p = g.attributes.position, v = new THREE.Vector3(), R = 0.092;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let d = 9; const van = Math.max(0, Math.floor(((1 - v.y) / 2) * N) - 26), tot = Math.min(N, van + 53); for (let k = van; k < tot; k++) d = Math.min(d, v.distanceToSquared(put[k])); d = Math.sqrt(d) / R; const diep = d < 1 ? (1 - d * d) ** 0.7 * 0.021 : 0; v.multiplyScalar(BAL * (1 - diep)); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); balGeo = g; balMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  }
  const b = new THREE.Mesh(balGeo, balMat); b.castShadow = b.receiveShadow = true; return b;
}

export const wind = { value: 0 };
let grasMat: THREE.MeshLambertMaterial | null = null, spriet: THREE.BufferGeometry, grondMat: THREE.Material, plagMat: THREE.Material;
function grasSpul() {
  if (grasMat) return;
  spriet = new THREE.PlaneGeometry(0.085, 1, 1, 3).translate(0, 0.5, 0); const p = spriet.attributes.position, k: number[] = [], n = spriet.attributes.normal;
  const laag = new THREE.Color("#07502a"), top = new THREE.Color("#56b63a"), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y ** 1.6 * 0.92)); p.setZ(i, y * y * 0.22); c.lerpColors(laag, top, y); k.push(c.r, c.g, c.b); n.setXYZ(i, 0, 1, 0.25); }
  spriet.setAttribute("color", new THREE.Float32BufferAttribute(k, 3));
  grasMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  grasMat.onBeforeCompile = (s) => { s.uniforms.wind = wind; s.vertexShader = "uniform float wind;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
    vec3 plek = instanceMatrix[3].xyz; transformed.x += position.y*position.y*(sin(wind*1.7+plek.x*.9+plek.z*.6)*.16+sin(wind*3.1+plek.x*2.3)*.05);`)
    // Beide kanten van een spriet vangen licht van boven, anders wordt de helft zwart
    .replace("#include <defaultnormal_vertex>", "vec3 transformedNormal = normalize((viewMatrix*vec4(0.,1.,.25,0.)).xyz);"); s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;"); };
  plagMat = new THREE.MeshStandardMaterial({ map: aarde(), roughness: 1 }); grondMat = new THREE.MeshLambertMaterial({ color: 0x0f6a34 });
}
/** Een uitgesneden plag gras: aarde aan de zijkant, losse sprieten erop. De bovenkant ligt op y = 0. */
export function maakGras(b: number, d: number, dik: number, licht: boolean, hoek = 0.6, hoogte = 0.3, gat?: [number, number]) {
  grasSpul(); const g = new THREE.Group(), vorm = new THREE.Shape(), x = b / 2, z = d / 2, r = Math.min(hoek, x, z);
  vorm.moveTo(-x + r, -z); vorm.lineTo(x - r, -z); vorm.absarc(x - r, -z + r, r, -Math.PI / 2, 0, false); vorm.lineTo(x, z - r); vorm.absarc(x - r, z - r, r, 0, Math.PI / 2, false); vorm.lineTo(-x + r, z); vorm.absarc(-x + r, z - r, r, Math.PI / 2, Math.PI, false); vorm.lineTo(-x, -z + r); vorm.absarc(-x + r, -z + r, r, Math.PI, Math.PI * 1.5, false);
  const grond = new THREE.Mesh(new THREE.ExtrudeGeometry(vorm, { depth: dik, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 20 }).rotateX(Math.PI / 2), [grondMat, plagMat]); grond.position.y = -0.06; grond.castShadow = grond.receiveShadow = true; g.add(grond);
  const n = Math.round(b * d * (licht ? 150 : 270)), gras = new THREE.InstancedMesh(spriet, grasMat!, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), k = new THREE.Color();
  for (let i = 0; i < n; i++) {
    let px = 0, pz = 0; do { px = (Math.random() * 2 - 1) * x; pz = (Math.random() * 2 - 1) * z; } while (Math.hypot(Math.max(0, Math.abs(px) - x + r), Math.max(0, Math.abs(pz) - z + r)) > r || (gat && (px / gat[0]) ** 2 + (pz / gat[1]) ** 2 < 1));
    E.set((Math.random() - 0.5) * 0.5, Math.random() * 6.3, (Math.random() - 0.5) * 0.5); S.set(licht ? 1.4 : 1, hoogte * (0.6 + Math.random() * 0.75), 1);
    gras.setMatrixAt(i, M.compose(P.set(px, -0.02, pz), Q.setFromEuler(E), S)); const t = 0.78 + Math.random() * 0.4; gras.setColorAt(i, k.setRGB(t, t, t * 0.9));
  }
  gras.receiveShadow = true; g.add(gras); return g;
}

/** Losse stukjes die wegspatten: gras, zand of water. */
export function maakSpat(n = 150) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.3), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), n), d = Array.from({ length: n }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), t: 9, s: 1 }));
  m.frustumCulled = false; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), K = new THREE.Color(); let kop = 0;
  for (let i = 0; i < n; i++) { m.setColorAt(i, K.set("#4fbf4a")); m.setMatrixAt(i, M.makeScale(0, 0, 0)); }
  return { mesh: m,
    gooi(p: THREE.Vector3, aantal: number, kracht: number, kleuren = ["#4fbf4a", "#7fe04e", "#6b3f22"], maat = 1) { for (let k = 0; k < aantal; k++) { const i = kop++ % n, a = Math.random() * 6.3, r = Math.random(); d[i].p.copy(p); d[i].v.set(Math.cos(a) * r * kracht * 0.5, (0.5 + Math.random()) * kracht, Math.sin(a) * r * kracht * 0.5); d[i].t = 0; d[i].s = maat; m.setColorAt(i, K.set(kleuren[k % kleuren.length])); } if (m.instanceColor) m.instanceColor.needsUpdate = true; },
    stap(dt: number) { d.forEach((x, i) => { if (x.t > 2) return; x.t += dt; x.v.y -= 16 * dt; x.p.addScaledVector(x.v, dt); const s = x.t > 1.6 ? 0 : x.s * (1 - x.t / 1.7); m.setMatrixAt(i, M.compose(x.p, Q.setFromEuler(E.set(x.t * 9 + i, x.t * 7, i)), S.set(s, s, s))); }); m.instanceMatrix.needsUpdate = true; } };
}

/** Driver: kop met plat slagvlak (richting -z) en een steel. Het draaipunt zit bij de handen. */
export function maakDriver() {
  const g = new THREE.Group(), kop = new THREE.Group(), geo = new THREE.SphereGeometry(1, 64, 40), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; y = y < 0 ? y * 0.5 : y * 0.62; x *= 1.75; z = z < 0 ? Math.max(z * 1.5, -0.72 - (1 - (x / 1.75) ** 2) * 0.1) : z * 1.65; p.setXYZ(i, x, y, z); }
  { const u = geo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 3.5 + 0.5, 0.5 - p.getZ(i) / 3.5); } geo.computeVertexNormals(); const lak = new THREE.MeshPhysicalMaterial({ map: clubLak(), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 }), staal = new THREE.MeshStandardMaterial({ color: 0xcfd6da, metalness: 1, roughness: 0.24 });
  const lijf = new THREE.Mesh(geo, lak), blad = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20).scale(1.32, 0.46, 0.05), staal); blad.position.z = -0.8; kop.add(lijf, blad); kop.position.set(0, 0.62, 1.7);
  const L = 15, voet = new THREE.Vector3(-1.35, 0.85, 1.75), hand = new THREE.Vector3(-6.6, L, 1.75), as = hand.clone().sub(voet), lengte = as.length();
  const steel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.13, lengte, 20), staal), hals = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 1.2, 24), new THREE.MeshPhysicalMaterial({ color: 0xffd60a, roughness: 0.4, clearcoat: 1 }));
  for (const [m, f] of [[steel, lengte / 2], [hals, 0.2]] as const) { m.position.copy(voet).addScaledVector(as.clone().normalize(), f); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), as.clone().normalize()); }
  const alles = new THREE.Group(); alles.add(kop, steel, hals); alles.position.set(0, -L, 0); g.add(alles); g.position.set(0, L, 0); g.traverse((o) => { o.castShadow = true; }); return g;
}

export function maakVlag(kleur = "#e8321f") {
  const g = new THREE.Group(), stok = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 7.4, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })); stok.position.y = 3.7; stok.castShadow = true;
  const doek = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.2, 24, 6).translate(1.8, 0, 0), new THREE.MeshLambertMaterial({ color: kleur, side: THREE.DoubleSide })); doek.position.y = 6.3; doek.castShadow = true;
  const gat = new THREE.Mesh(new THREE.CircleGeometry(1.15, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x06301f })); gat.position.y = 0.24; g.add(stok, doek, gat);
  return { groep: g, wapper(t: number) { const p = doek.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2 - t * 5) * 0.09 * p.getX(i)); p.needsUpdate = true; doek.geometry.computeVertexNormals(); } };
}

const D = 0.05;
/** Schuifdoosje als een luciferdoosje: huls met opdruk en een lade voor twaalf tees. De lade schuift naar rechts (x). */
export function maakDoos(s: Serie | null) {
  const { b, d, h } = DOOS, g = new THREE.Group(), druk = doosDruk(s), karton = (k: THREE.ColorRepresentation, map?: THREE.Texture) => new THREE.MeshPhysicalMaterial({ color: k, map: map ?? null, roughness: 0.62, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const wit = karton("#f3e7d0"), rug = karton(druk.vlak), boven = karton(0xffffff, druk.boven), zij = karton(0xffffff, druk.zij), huls = new THREE.Group(), lade = new THREE.Group();
  const plaat = (w: number, hh: number, dd: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, naar: THREE.Group) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, dd), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; naar.add(o); return o; };
  plaat(b, D, d, [rug, rug, boven, wit, rug, rug], 0, h - D / 2, 0, huls); plaat(b, D, d, [rug, rug, wit, rug, rug, rug], 0, D / 2, 0, huls);
  plaat(b, h - 2 * D, D, [rug, rug, rug, rug, zij, wit], 0, h / 2, d / 2 - D / 2, huls); plaat(b, h - 2 * D, D, [rug, rug, rug, rug, wit, zij], 0, h / 2, -d / 2 + D / 2, huls);
  const lb = b - 0.04, ld = d - 2 * D - 0.05, lh = h - 2 * D - 0.06, y0 = D + 0.02;
  plaat(lb, D, ld, wit, 0, y0 + D / 2, 0, lade); for (const k of [-1, 1]) { plaat(lb, lh, D, wit, 0, y0 + lh / 2, k * (ld / 2 - D / 2), lade); plaat(D, lh, ld, wit, k * (lb / 2 - D / 2), y0 + lh / 2, 0, lade); }
  g.add(huls, lade); return { groep: g, huls, lade, teken: druk.teken, bodem: y0 + D };
}
export type Doos = ReturnType<typeof maakDoos>;
/** Plek van tee k in de lade: om en om met de kop naar voren en naar achteren. */
export const ladePlek = (k: number, bodem: number, uit = new THREE.Vector3()) => uit.set((k - 5.5) * 0.437, bodem + 0.342, k % 2 ? 1.23 : -1.23);
export const LADE_SCHAAL = 0.82;

export function letterMat(kleur: string) { return new THREE.MeshPhysicalMaterial({ color: kleur, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }); }

/** Studio als omgeving voor de glans. */
export function studio(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x9a9a96);
  const lamp = (x: number, y: number, z: number, w: number, h: number, f: number, k = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k).multiplyScalar(f), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  lamp(0, 10, 2, 12, 6, 5); lamp(-9, 3, 5, 3, 10, 8, 0xfff3e0); lamp(9, 2, 3, 2, 10, 5); lamp(3, 2, 11, 2, 4, 4); lamp(0, -8, 0, 20, 20, 0.6, 0xe8ffe0);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.02).texture; p.dispose(); return t;
}
