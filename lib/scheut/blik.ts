import * as THREE from "three";
import { alsTextuur, doek2d } from "@/lib/schenk/toneel";
import type { Olie } from "./olien";

/** Het blik: 1,9 breed, 1,15 diep en 3,3 hoog. Nulpunt is het midden van de bodem. */
export const BLIK = { b: 1.9, d: 1.15, h: 3.3, r: 0.3 };
const OM = 2 * (BLIK.b + BLIK.d) - 8 * BLIK.r + 2 * Math.PI * BLIK.r;

export const laadLetters = () => Promise.all(["900 60px Anybody", "600 30px Anybody", "expanded 900 60px Anybody", "ultra-condensed 900 60px Anybody", "ultra-expanded 900 60px Anybody"].map((f) => document.fonts.load(f, "scheut")));

/** Schrijft een woord precies passend in een vak. */
function vul(c: CanvasRenderingContext2D, t: string, x: number, y: number, b: number, h: number, stand = "ultra-condensed") {
  c.save(); c.font = `${stand} 900 400px Anybody`; c.textAlign = "left"; c.textBaseline = "alphabetic"; const m = c.measureText(t), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, hh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  c.translate(x, y); c.scale(b / w, h / hh); c.fillText(t, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent); c.restore();
}

/** De opdruk: het woord loopt door een oliespiegel, en daaronder wisselen de kleuren van plek. */
export function blikDruk(o: Olie, inhoud = "500 ml") {
  const E = 420, W = OM * E, H = BLIK.h * E, c = doek2d(W, H), m = W / 2, half = (BLIK.b / 2) * E, fase = { dip: 0.4, bak: 2.2, sla: 4, toe: 5.4 }[o.id] ?? 0;
  const teken = (vlak: string, letter: string) => {
    c.fillStyle = vlak; c.fillRect(0, 0, W, H); c.fillStyle = letter;
    for (const x of [m, 0, W]) {
      vul(c, o.naam.toLowerCase(), x - half * 0.86, H * 0.2, half * 1.72, H * 0.6);
      vul(c, "scheut", x - half * 0.86, H * 0.075, half * 0.98, H * 0.052, "ultra-expanded");
      c.font = `600 ${E * 0.105}px Anybody`; c.textBaseline = "alphabetic"; c.textAlign = "right"; c.fillText(inhoud, x + half * 0.86, H * 0.122);
      c.textAlign = "left"; c.font = `600 ${E * 0.098}px Anybody`; c.fillText("Olijfolie extra vierge", x - half * 0.86, H * 0.862); c.fillText(o.olijf, x - half * 0.86, H * 0.9); c.fillText(o.streek, x - half * 0.86, H * 0.938);
    }
    // Zijkanten: waar hij lekker bij is, rechtop
    for (const x of [m - W / 4, m + W / 4]) { c.save(); c.translate(x, H * 0.8); c.rotate(-Math.PI / 2); c.textAlign = "left"; c.textBaseline = "middle"; c.font = `600 ${E * 0.17}px Anybody`; c.fillText(`Lekker op ${o.lekker.slice(0, 2).join(" en ")}`, 0, 0, H * 0.62); c.restore(); }
  };
  teken(o.a, o.b); c.save(); c.beginPath(); c.moveTo(0, H);
  for (let i = 0; i <= 160; i++) { const u = i / 160; c.lineTo(u * W, H * (0.565 + 0.085 * Math.sin(u * Math.PI * 4 + fase) + 0.022 * Math.sin(u * Math.PI * 10 + fase * 2))); }
  c.lineTo(W, H); c.closePath(); c.clip(); teken(o.b, o.a); c.restore();
  return alsTextuur(c);
}

/** Een afgeronde rechthoek die je als een draaibank langs een profiel trekt: [uitstulping, hoogte]. */
function bus(profiel: [number, number][], uvHoog = 1) {
  const omtrek: [number, number, number, number][] = [], n = 12, X = BLIK.b / 2 - BLIK.r, Z = BLIK.d / 2 - BLIK.r;
  const erbij = (x: number, z: number, nx: number, nz: number) => omtrek.push([x, z, nx, nz]);
  erbij(0, -BLIK.d / 2, 0, -1);
  for (const [cx, cz, a0] of [[-X, -Z, -Math.PI / 2], [-X, Z, -Math.PI], [X, Z, Math.PI / 2], [X, -Z, 0]] as const) for (let i = 0; i <= n; i++) { const a = a0 - (i / n) * (Math.PI / 2); erbij(cx + Math.cos(a) * BLIK.r, cz + Math.sin(a) * BLIK.r, Math.cos(a), Math.sin(a)); }
  erbij(0, -BLIK.d / 2, 0, -1);
  const lang = [0]; for (let i = 1; i < omtrek.length; i++) lang.push(lang[i - 1] + Math.hypot(omtrek[i][0] - omtrek[i - 1][0], omtrek[i][1] - omtrek[i - 1][1]));
  const p: number[] = [], uv: number[] = [], idx: number[] = [], K = omtrek.length, tot = lang[K - 1];
  profiel.forEach(([uit, y], j) => omtrek.forEach(([x, z, nx, nz], i) => { p.push(x + nx * uit, y, z + nz * uit); uv.push(lang[i] / tot, y / uvHoog); if (j && i) { const a = j * K + i; idx.push(a - 1 - K, a - K, a, a - 1 - K, a, a - 1); } }));
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // De naad achterop netjes glad
  const no = g.attributes.normal; for (let j = 0; j < profiel.length; j++) for (const i of [j * K, j * K + K - 1]) no.setXYZ(i, 0, no.getY(i), -Math.sqrt(1 - no.getY(i) ** 2)); return g;
}
const vlak = (uit: number) => { const s = new THREE.Shape(), x = BLIK.b / 2 + uit, z = BLIK.d / 2 + uit, r = BLIK.r + uit; s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.absarc(x - r, -z + r, r, -Math.PI / 2, 0); s.lineTo(x, z - r); s.absarc(x - r, z - r, r, 0, Math.PI / 2); s.lineTo(-x + r, z); s.absarc(-x + r, z - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -z + r); s.absarc(-x + r, -z + r, r, Math.PI, Math.PI * 1.5); return new THREE.ShapeGeometry(s, 10).rotateX(-Math.PI / 2); };

let geo: { lijf: THREE.BufferGeometry; rand: THREE.BufferGeometry[]; deksel: THREE.BufferGeometry; dop: THREE.BufferGeometry; tuit: THREE.BufferGeometry; tuitBinnen: THREE.BufferGeometry } | null = null;
const V = (p: [number, number][]) => p.map(([x, y]) => new THREE.Vector2(x, y));
function vormen() {
  if (geo) return geo; const h = BLIK.h, naad = (y: number): [number, number][] => [[-0.05, y - 0.07], [0, y - 0.075], [0.035, y - 0.055], [0.045, y - 0.02], [0.045, y + 0.02], [0.03, y + 0.05], [0, y + 0.058], [-0.03, y + 0.045], [-0.045, y + 0.01], [-0.05, y - 0.06]];
  const dop = new THREE.LatheGeometry(V([[0, 0.42], [0.25, 0.42], [0.29, 0.4], [0.31, 0.36], [0.31, 0.03], [0.3, 0], [0.2, 0]]), 80), dp = dop.attributes.position;
  for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), z = dp.getZ(i), y = dp.getY(i); if (y > 0.02 && y < 0.38 && Math.hypot(x, z) > 0.28) { const f = 1 + 0.035 * Math.cos(Math.atan2(z, x) * 40); dp.setX(i, x * f); dp.setZ(i, z * f); } } dop.computeVertexNormals();
  return (geo = { lijf: bus([[0, 0.04], [0, h * 0.25], [0, h * 0.5], [0, h * 0.75], [0, h - 0.04]], h), rand: [bus(naad(0.07)), bus(naad(h))], deksel: vlak(-0.03), dop,
    tuit: new THREE.LatheGeometry(V([[0.36, 0], [0.36, 0.1], [0.33, 0.13], [0.25, 0.2], [0.21, 0.5], [0.155, 1.2], [0.165, 1.22], [0.165, 1.26], [0.15, 1.27], [0.125, 1.26], [0.12, 1.1]]), 48), tuitBinnen: new THREE.CircleGeometry(0.125, 24).rotateX(-Math.PI / 2) });
}
export const TUIT = { x: -0.42, y: BLIK.h + 1.24 };
const kast = new Map<string, THREE.Material>();
/** Eén blik. Met tuit om te schenken, anders met een dop. */
export function maakBlik(o: Olie, tuit = false, inhoud?: string) {
  const g = new THREE.Group(), v = vormen(), sleutel = o.id + (inhoud ?? "");
  let mat = kast.get(sleutel); if (!mat) { mat = new THREE.MeshPhysicalMaterial({ map: blikDruk(o, inhoud), roughness: 0.42, metalness: 0.08, clearcoat: 0.7, clearcoatRoughness: 0.22, envMapIntensity: 0.9 }); kast.set(sleutel, mat); }
  let metaal = kast.get("metaal") as THREE.MeshStandardMaterial; if (!metaal) { metaal = new THREE.MeshStandardMaterial({ color: "#e9e4d6", metalness: 1, roughness: 0.27, side: THREE.DoubleSide }); kast.set("metaal", metaal); }
  let dop = kast.get("dop" + o.id); if (!dop) { dop = new THREE.MeshPhysicalMaterial({ color: o.b, roughness: 0.45, clearcoat: 0.3 }); kast.set("dop" + o.id, dop); }
  const erin = (q: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o3 = new THREE.Mesh(q, m); o3.position.set(x, y, z); o3.castShadow = o3.receiveShadow = true; g.add(o3); return o3; };
  erin(v.lijf, mat); v.rand.forEach((r) => erin(r, metaal)); erin(v.deksel, metaal, 0, BLIK.h - 0.06); erin(v.deksel, metaal, 0, 0.03).rotation.x = Math.PI;
  if (tuit) { erin(v.tuit, dop, TUIT.x, BLIK.h - 0.06); erin(v.tuitBinnen, new THREE.MeshBasicMaterial({ color: "#3a2c00" }), TUIT.x, BLIK.h + 1.1); } else erin(v.dop, dop, TUIT.x, BLIK.h - 0.05);
  return g;
}
export const LAMPEN: [number, number, number, number, number, number, string?][] = [[0, 10, 2, 12, 6, 4], [-9, 4, 5, 3, 11, 7, "#fff2dc"], [9, 3, 4, 1.6, 10, 5], [2, 2, 12, 2.5, 5, 2.2], [0, -8, 0, 20, 20, 0.7, "#ffe9b0"]];
