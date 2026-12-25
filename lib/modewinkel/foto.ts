/**
 * Maakt van een gewone foto van een merk een winkelfoto: vaste verhouding 4:5, verkleind, met de kleuren die de pagina gebruikt.
 * Alles gebeurt in de browser; de foto gaat nergens heen.
 */
import { KLEUREN } from "./data";

export type Snede = { x: number; y: number; zoom: number }; // midden (0..1) en vergroting vanaf 1
export type Klaar = { beeld: string; tint: string; rand: string; kleur: string };

export async function laad(bestand: File): Promise<HTMLCanvasElement> {
  const adres = URL.createObjectURL(bestand);
  try {
    const im = new Image(); im.src = adres; await im.decode();
    const f = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), d = document.createElement("canvas");
    d.width = Math.round(im.naturalWidth * f); d.height = Math.round(im.naturalHeight * f);
    const c = d.getContext("2d")!; c.fillStyle = "#fff"; c.fillRect(0, 0, d.width, d.height); c.drawImage(im, 0, 0, d.width, d.height);
    return d;
  } finally { URL.revokeObjectURL(adres); }
}

export function vak(b: { width: number; height: number }, s: Snede) {
  const w = Math.min(b.width, b.height * 0.8) / s.zoom, h = w * 1.25;
  return { w, h, l: Math.min(Math.max(s.x * b.width - w / 2, 0), b.width - w), t: Math.min(Math.max(s.y * b.height - h / 2, 0), b.height - h) };
}

const mid = (r: number[]) => r.sort((a, b) => a - b)[r.length >> 1] ?? 0;
const hex = (c: number[]) => "#" + c.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
function punten(bron: HTMLCanvasElement, w: number, h: number) {
  const d = document.createElement("canvas"); d.width = w; d.height = h; const c = d.getContext("2d", { willReadFrequently: true })!; c.imageSmoothingQuality = "high"; c.drawImage(bron, 0, 0, w, h);
  return c.getImageData(0, 0, w, h).data;
}
function kleurVan(p: Uint8ClampedArray, w: number, h: number, mee: (x: number, y: number) => boolean) {
  const k: number[][] = [[], [], []];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mee(x, y)) for (let i = 0; i < 3; i++) k[i].push(p[(y * w + x) * 4 + i]);
  return k.map(mid);
}

/** Zoekt waar het kledingstuk zit: alles wat duidelijk afwijkt van de rand van de foto. */
export function zoekSnede(b: HTMLCanvasElement): Snede {
  const w = 60, h = Math.max(20, Math.round((60 * b.height) / b.width)), p = punten(b, w, h), r = kleurVan(p, w, h, (x, y) => x < 3 || x >= w - 3 || y < 3);
  const xs: number[] = [], ys: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (Math.hypot(p[i] - r[0], p[i + 1] - r[1], p[i + 2] - r[2]) > 60) { xs.push(x); ys.push(y); } }
  if (xs.length < w * h * 0.03) return { x: 0.5, y: 0.5, zoom: 1 };
  xs.sort((a, c) => a - c); ys.sort((a, c) => a - c);
  const q = (a: number[], f: number) => a[Math.min(a.length - 1, Math.floor(a.length * f))];
  const l = q(xs, 0.03) / w, re = (q(xs, 0.97) + 1) / w, t = q(ys, 0.03) / h, o = (q(ys, 0.97) + 1) / h, heel = vak(b, { x: 0.5, y: 0.5, zoom: 1 });
  const nodig = Math.max(((re - l) * b.width) / 0.8, ((o - t) * b.height * 0.8) / 0.8);
  return { x: (l + re) / 2, y: (t + o) / 2, zoom: Math.min(2.2, Math.max(1, heel.w / nodig)) };
}

export function maakKlaar(b: HTMLCanvasElement, s: Snede): Klaar {
  const v = vak(b, s), d = document.createElement("canvas"); d.width = Math.round(Math.min(1200, Math.max(800, v.w))); d.height = Math.round(d.width * 1.25);
  const c = d.getContext("2d")!; c.imageSmoothingQuality = "high"; c.drawImage(b, v.l, v.t, v.w, v.h, 0, 0, d.width, d.height);
  const p = punten(d, 40, 50), stof = kleurVan(p, 40, 50, (x, y) => x > 12 && x < 27 && y > 16 && y < 35), rand = kleurVan(p, 40, 50, (x, y) => x < 4 || x > 35 || y < 4);
  return { beeld: d.toDataURL("image/jpeg", 0.84), tint: hex(stof), rand: hex(rand), kleur: kleurNaam(stof) };
}

function lab([r, g, b]: number[]) {
  const l = (n: number) => { n /= 255; return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; }, R = l(r), G = l(g), B = l(b);
  const x = Math.cbrt(0.4122 * R + 0.5363 * G + 0.0515 * B), y = Math.cbrt(0.2119 * R + 0.6807 * G + 0.1074 * B), z = Math.cbrt(0.0883 * R + 0.2817 * G + 0.63 * B);
  return [0.2105 * x + 0.7936 * y - 0.0041 * z, 1.978 * x - 2.4286 * y + 0.4506 * z, 0.0259 * x + 0.7828 * y - 0.8087 * z];
}
export function kleurNaam(c: number[]) {
  const a = lab(c); let best = "Grijs", min = 9;
  for (const [n, h] of Object.entries(KLEUREN)) { const b = lab([1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))), d = Math.hypot((a[0] - b[0]) * 0.7, (a[1] - b[1]) * 2, (a[2] - b[2]) * 2); if (d < min) { min = d; best = n; } }
  return best;
}
