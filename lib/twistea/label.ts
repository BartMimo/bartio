import * as THREE from "three";
import type { Smaak } from "./smaken";

/** Tekent de verpakking na op doeken: bedrukt karton met echte goudfolie, dus kleur en glans zijn twee aparte beelden. */

const GOUD = "#e6b27a", FOLIE = "rgb(0,62,255)", KARTON = "rgb(0,172,0)";
export const OMTREK = Math.PI, HOOG = 1.96, KAP = 0.52;
const E = 640; // beeldpunten per eenheid
const W = Math.round(OMTREK * E);

type C = CanvasRenderingContext2D;
type Vlak = { kleur: C; glans: C };

function doek(w: number, h: number): C {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  return c.getContext("2d")!;
}
function vlak(w: number, h: number, basis: string): Vlak {
  const kleur = doek(w, h), glans = doek(w, h);
  kleur.fillStyle = basis; kleur.fillRect(0, 0, w, h);
  glans.fillStyle = KARTON; glans.fillRect(0, 0, w, h);
  return { kleur, glans };
}
const folie = (v: Vlak, teken: (c: C) => void) => {
  for (const [c, k] of [[v.kleur, GOUD], [v.glans, FOLIE]] as const) { c.save(); c.strokeStyle = k; c.fillStyle = k; teken(c); c.restore(); }
};

let logo: HTMLImageElement;
export async function laadLogo() {
  logo = new Image(); logo.src = "/twistea/logo.png"; await logo.decode();
  await Promise.all(["600 40px Fredoka", "400 40px Poppins", "500 40px Poppins", "40px Sacramento"].map((f) => document.fonts.load(f, "Aa")));
}

export function logoIn(kleur: string, maat: number) {
  const c = doek(maat, Math.round((maat * logo.height) / logo.width));
  c.drawImage(logo, 0, 0, c.canvas.width, c.canvas.height);
  c.globalCompositeOperation = "source-in"; c.fillStyle = kleur; c.fillRect(0, 0, maat, c.canvas.height);
  return c.canvas;
}
const zetLogo = (v: Vlak, x: number, y: number, m: number) => {
  for (const [c, k] of [[v.kleur, GOUD], [v.glans, FOLIE]] as const) { const l = logoIn(k, Math.round(m)); c.drawImage(l, x - l.width / 2, y - l.height / 2); }
};

/** Eén blad: een spitse omtrek met een nerf. */
function blad(c: C, x: number, y: number, hoek: number, lang: number, breed: number) {
  c.save(); c.translate(x, y); c.rotate(hoek);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(lang * 0.25, -breed, lang * 0.7, -breed, lang, 0); c.bezierCurveTo(lang * 0.7, breed, lang * 0.25, breed, 0, 0);
  c.moveTo(0, 0); c.quadraticCurveTo(lang * 0.5, -breed * 0.12, lang * 0.8, 0); c.stroke(); c.restore();
}

/** Een waaier van lijnen tussen twee bogen, zoals op de onderkant van de kokers. */
function waaier(c: C, x: number, y: number, s: number, spiegel: number, n = 24) {
  const a = [0, 1, 0.02, 0.62, -0.1, 0.3, -0.16, 0], b = [0.12, 1.05, 0.62, 1.0, 0.5, 0.42, 0.92, 0.02];
  c.save(); c.translate(x, y); c.scale(s * spiegel, s); c.lineWidth = 0.0125; c.beginPath();
  for (let i = 0; i <= n; i++) {
    const t = (i / n) ** 0.9, m = a.map((v, k) => v + (b[k] - v) * t);
    c.moveTo(m[0], m[1]); c.bezierCurveTo(m[2], m[3], m[4], m[5], m[6], m[7]);
  }
  c.stroke(); c.restore();
}

function naarTextuur(v: Vlak) {
  const map = new THREE.CanvasTexture(v.kleur.canvas), glans = new THREE.CanvasTexture(v.glans.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  for (const t of [map, glans]) t.anisotropy = 8;
  return { map, glans };
}

const karton = (v: Vlak) => {
  const { map, glans } = naarTextuur(v);
  return new THREE.MeshStandardMaterial({ map, roughnessMap: glans, metalnessMap: glans, roughness: 1, metalness: 1, envMapIntensity: 0.95 });
};

export function kokerMateriaal(s: Smaak) {
  const v = vlak(W, Math.round(HOOG * E), s.koker), k = v.kleur, m = W / 2;
  // Donker lint met het logo
  k.fillStyle = "rgba(20,14,14,.3)"; k.beginPath();
  k.moveTo(m - 0.17 * E, 0); k.lineTo(m + 0.17 * E, 0); k.lineTo(m + 0.17 * E, 0.4 * E); k.lineTo(m - 0.17 * E, 0.52 * E); k.fill();
  folie(v, (c) => {
    c.lineWidth = 0.0085 * E; c.lineCap = "round";
    const l = m - 0.18 * E, r = m + 0.18 * E;
    c.beginPath(); c.moveTo(l - 0.2 * E, 0); c.quadraticCurveTo(l - 0.12 * E, 0.09 * E, l, 0.14 * E); c.stroke();
    blad(c, l - 0.115 * E, 0.08 * E, 1.5, 0.27 * E, 0.032 * E);
    blad(c, l - 0.06 * E, 0.12 * E, 1.32, 0.24 * E, 0.03 * E);
    blad(c, l - 0.02 * E, 0.13 * E, 1.75, 0.19 * E, 0.024 * E);
    blad(c, r, 0.27 * E, -0.32, 0.15 * E, 0.024 * E);
    blad(c, r, 0.32 * E, 0.02, 0.24 * E, 0.036 * E);
    blad(c, r, 0.37 * E, 0.42, 0.16 * E, 0.024 * E);
  });
  zetLogo(v, m, 0.29 * E, 0.25 * E);
  k.textAlign = "center"; k.textBaseline = "alphabetic"; k.fillStyle = "#f3ebe4";
  const lang = Math.max(...s.naam.map((n) => n.length)) > 11;
  k.font = `600 ${(lang ? 0.112 : 0.128) * E}px Fredoka`;
  k.fillText(s.naam[0], m, 0.77 * E); k.fillText(s.naam[1], m, 0.915 * E);
  k.fillRect(m - 0.085 * E, 1.02 * E, 0.17 * E, 2);
  k.font = `400 ${0.046 * E}px Poppins`;
  s.label.forEach((r, i) => k.fillText(r, m, (1.15 + i * 0.062) * E, 0.86 * E));
  k.fillStyle = "#e9ddd4"; k.fillRect(0, 1.42 * E, W, 0.205 * E);
  k.fillStyle = "#3a2220";
  for (const x of [m, m - W / 2, m + W / 2]) {
    k.font = `500 ${0.047 * E}px Poppins`; k.fillText("PREMIUM LOOSE LEAF TEA", x, 1.507 * E);
    k.font = `400 ${0.037 * E}px Poppins`; k.fillText(s.band, x, 1.585 * E, 0.86 * E);
  }
  k.fillStyle = "#efe4db"; k.font = `${0.125 * E}px Sacramento`; k.fillText(s.soort, m, 1.82 * E);
  return karton(v);
}

export function kapMateriaal(s: Smaak) {
  const h = Math.round(KAP * E), v = vlak(W, h, s.koker);
  folie(v, (c) => { for (let i = -1; i < 4; i++) { waaier(c, (0.12 + i * 0.95) * E, 0, h, 1); waaier(c, (0.78 + i * 0.95) * E, h * 0.08, h * 0.95, -1, 15); } });
  return karton(v);
}

export function dekselMateriaal(s: Smaak) {
  const v = vlak(512, 512, s.koker);
  zetLogo(v, 256, 256, 235);
  folie(v, (c) => { c.font = "500 19px Poppins"; c.textAlign = "center"; const t = "LET'S TWIST TO HAPPINESS   "; const vol = t.repeat(3);
    for (let i = 0; i < vol.length; i++) { c.save(); c.translate(256, 256); c.rotate((i / vol.length) * Math.PI * 2); c.fillText(vol[i], 0, -212); c.restore(); } });
  return karton(v);
}

/** Losse thee als dicht patroon, voor de kern van de doorzichtige houder. */
export function theeMateriaal(s: Smaak) {
  const c = doek(1024, 640), som = s.mix.reduce((a, m) => a + m[1], 0);
  c.fillStyle = s.mix[0][0]; c.fillRect(0, 0, 1024, 640);
  let zaad = 7; const r = () => ((zaad = (zaad * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 5200; i++) {
    let k = r() * som, m = s.mix[0]; for (const x of s.mix) { m = x; if ((k -= x[1]) <= 0) break; }
    const kleur = new THREE.Color(m[0]).multiplyScalar(0.45 + (i / 5200) * 0.45 + r() * 0.25);
    c.save(); c.translate(r() * 1024, r() * 640); c.rotate(r() * 6.3); c.fillStyle = `#${kleur.getHexString()}`;
    const [a, b] = m[2] === "naald" ? [20, 2.6] : m[2] === "blad" ? [13, 5.5] : [9.5, 7];
    c.beginPath(); c.ellipse(0, 0, a, b, 0, 0, 6.3); c.fill(); c.restore();
  }
  const t = new THREE.CanvasTexture(c.canvas); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
}
