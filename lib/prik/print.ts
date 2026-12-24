import * as THREE from "three";
import { INKT, ROOM, series, type Patroon, type Serie } from "./series";

/** Drukwerk op doeken: de lak op de tees en de opdruk van het schuifdoosje. */
type C = CanvasRenderingContext2D;
const doek = (w: number, h: number): C => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c.getContext("2d")!; };
const toeval = (n: number) => { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
export const laadLetters = () => Promise.all(["40px Rammetto", "600 40px Familjen"].map((f) => document.fonts.load(f, "prık€")));

/** Vult een vlak met het patroon van een serie. `e` is de maat van één herhaling; bij w = e sluit het rondom aan. */
function vul(c: C, soort: Patroon, a: string, b: string, w: number, h: number, e: number) {
  c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = c.strokeStyle = b;
  const golf = (y0: number, dik: number, hoog: number, per: number) => { c.lineWidth = dik; c.beginPath(); for (let x = -8; x <= w + 8; x += 6) c.lineTo(x, y0 + Math.sin((x / e) * Math.PI * 2 * per) * hoog); c.stroke(); };
  if (soort === "golven") for (let y = 0; y < h + e; y += e * 0.27) golf(y, e * 0.105, e * 0.055, 2);
  if (soort === "hark") for (let y = -e; y < h + e; y += e * 0.115) golf(y, e * 0.03, e * 0.13, 1);
  if (soort === "blok") for (let y = 0, r = 0; y < h; y += e / 4, r++) for (let k = 0; k < w / (e / 4); k++) if ((k + r) % 2) c.fillRect((k * e) / 4, y, e / 4 + 1, e / 4 + 1);
  if (soort === "streep") for (let y = -w - e; y < h + e; y += e / 2) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + w); c.lineTo(w, y + w + e / 4); c.lineTo(0, y + e / 4); c.fill(); }
  if (soort === "bier") {
    const r = toeval(77); for (let k = 0; k < (w * h) / (e * e) * 34; k++) { const x = r() * w, y = r() * h, m = e * (0.012 + r() * 0.035); c.globalAlpha = 0.85; for (const d of [-w, 0, w]) { c.beginPath(); c.arc(x + d, y, m, 0, 7); c.fill(); } }
    c.globalAlpha = 1; const diep = Math.min(h * 0.3, e * 0.62); c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= w; x += 4) c.lineTo(x, diep + Math.sin((x / e) * Math.PI * 4) * e * 0.05 + Math.sin((x / e) * Math.PI * 6 + 1) * e * 0.045); c.lineTo(w, 0); c.fill();
  }
  if (soort === "fore") {
    c.textAlign = "center"; c.textBaseline = "middle"; const m = e * 0.4; c.font = `${m}px Rammetto`; const lang = c.measureText("FORE!").width + m * 0.45;
    for (let k = 0; k < w / (e / 2); k++) for (let j = -1; j < h / lang + 1; j++) { c.save(); c.translate((k + 0.5) * (e / 2), (j + 0.5 + (k % 2) * 0.5) * lang); c.rotate(-Math.PI / 2); c.fillText("FORE!", 0, m * 0.04); c.restore(); }
  }
  c.restore();
}

const plaat = (c: HTMLCanvasElement, kleur = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = kleur ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; };

/** Lak boven, blank berkenhout onder. Boven in het beeld is de kop van de tee. */
export function teeLak(s: Serie) {
  const W = 512, H = 1536, k = doek(W, H), g = doek(W / 2, H / 2), r = toeval(9), rand = H * 0.79;
  k.fillStyle = "#e3bd86"; k.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { k.strokeStyle = r() > 0.4 ? "rgba(140,84,36,.17)" : "rgba(255,232,190,.25)"; k.lineWidth = 1 + r() * 3; const x = r() * W, y = rand - 60 + r() * (H - rand); k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + r() * 14 - 7, y + 80, x + r() * 10 - 5, y + 90 + r() * 200); k.stroke(); }
  k.save(); k.beginPath(); k.moveTo(0, 0); for (let x = 0; x <= W; x += 4) k.lineTo(x, rand + Math.sin((x / W) * Math.PI * 2) * 7 + Math.sin((x / W) * Math.PI * 6) * 3); k.lineTo(W, 0); k.clip();
  vul(k, s.patroon, s.a, s.b, W, H, W); k.restore();
  // groen: ruwheid, rood: laklaag
  g.fillStyle = "rgb(0,175,0)"; g.fillRect(0, 0, W / 2, H / 2); g.fillStyle = "rgb(255,80,0)"; g.fillRect(0, 0, W / 2, rand / 2);
  return { map: plaat(k.canvas), glans: plaat(g.canvas, false) };
}

/** Het woordmerk: de punt op de i is een golfbal. Geeft de breedte terug. */
function merk(c: C, x: number, y: number, m: number, kleur: string, bal: string) {
  c.textAlign = "left"; c.textBaseline = "alphabetic"; c.font = `${m}px Rammetto`; c.fillStyle = kleur; c.fillText("prık", x, y);
  const i = x + c.measureText("pr").width + c.measureText("ı").width / 2; c.fillStyle = bal; c.beginPath(); c.arc(i, y - m * 0.79, m * 0.155, 0, 7); c.fill();
  return c.measureText("prık").width;
}

export const DOOS = { b: 5.5, d: 3.15, h: 0.86 };
const E = 256;
const leesbaar = (s: Serie) => (s.patroon === "fore" || s.patroon === "golven" ? ROOM : INKT);

/** Bovenkant van het schuifdoosje. Een eigen mix krijgt vier banen patroon en een naam. */
export function doosBoven(c: C, s: Serie | null, keus: number[] = [], naam = "") {
  const W = c.canvas.width, H = c.canvas.height, vlak = s ? s.a : ROOM, tekst = s ? leesbaar(s) : INKT, grens = W * 0.64;
  c.fillStyle = vlak; c.fillRect(0, 0, W, H);
  if (s) { c.save(); c.translate(grens, 0); vul(c, s.patroon, s.patroon === "streep" ? s.b : s.b, s.a, W - grens, H, H * 0.62); c.restore(); }
  else { const n = Math.max(1, keus.length), b = (W - grens) / n; if (!keus.length) { c.fillStyle = "#e9dcc3"; c.fillRect(grens, 0, W, H); } keus.forEach((k, i) => { const z = series[k]; c.save(); c.translate(grens + i * b, 0); vul(c, z.patroon, z.a, z.b, b + 1, H, b * (n > 2 ? 1 : 0.6)); c.restore(); }); }
  const m = H * 0.4; merk(c, W * 0.045, H * 0.52, m, tekst, s?.patroon === "streep" ? "#e8321f" : s ? (s.patroon === "fore" || s.patroon === "golven" ? "#ffd60a" : "#ffffff") : "#e8321f");
  c.fillStyle = tekst; c.textAlign = "left"; const regel = s ? s.naam : naam ? `van ${naam}` : "eigen mix"; let g = H * 0.125; c.font = `${g}px Rammetto`;
  while (c.measureText(regel).width > grens - W * 0.1 && g > 20) c.font = `${(g -= 4)}px Rammetto`;
  c.fillText(regel, W * 0.055, H * 0.89);
}
function doosZij(s: Serie | null) {
  const c = doek(DOOS.b * E, DOOS.h * E), W = c.canvas.width, H = c.canvas.height; c.fillStyle = s ? s.a : ROOM; c.fillRect(0, 0, W, H);
  const k = s ? leesbaar(s) : INKT; merk(c, W * 0.045, H * 0.66, H * 0.52, k, k); c.textAlign = "right"; c.fillStyle = k; c.font = `600 ${H * 0.24}px Familjen`; c.fillText("12 houten tees, 70 mm", W * 0.955, H * 0.62); return c.canvas;
}
export function doosDruk(s: Serie | null) {
  const c = doek(DOOS.b * E, DOOS.d * E); doosBoven(c, s); const boven = plaat(c.canvas), zij = plaat(doosZij(s));
  return { boven, zij, vlak: s ? s.a : ROOM, teken: (keus: number[], naam: string) => { doosBoven(c, s, keus, naam); boven.needsUpdate = true; } };
}

/** Bovenkant van de driver: het woordmerk, zo gelegd dat je het leest als je achter de bal staat. */
export function clubLak() { const c = doek(1024, 1024); c.fillStyle = "#1c46dc"; c.fillRect(0, 0, 1024, 1024); c.font = "210px Rammetto"; merk(c, 512 - c.measureText("prık").width / 2, 590, 210, ROOM, "#ffd60a"); return plaat(c.canvas); }
export function aarde() {
  const c = doek(1024, 256), r = toeval(4); c.fillStyle = "#6b3f22"; c.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 6500; i++) { c.fillStyle = ["#4e2b15", "#7a4a2a", "#5b3219", "#8a5a36"][Math.floor(r() * 4)]; c.globalAlpha = 0.35 + r() * 0.5; const m = r() ** 5 * 11 + 1.2; c.beginPath(); c.ellipse(r() * 1024, r() * 256, m * 1.3, m, r() * 3, 0, 7); c.fill(); }
  const t = plaat(c.canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.16, 0.5); return t;
}
