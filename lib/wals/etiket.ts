import * as THREE from "three";
import { alsTextuur, doek2d } from "@/lib/schenk/toneel";
import type { Wijn } from "./wijnen";

export const laadLetters = () => Promise.all(["700 60px Kalnia", "expanded 700 60px Kalnia", "500 30px Afacad", "700 30px Afacad"].map((f) => document.fonts.load(f, "Wals")));

/** De danspassen: het spoor dat twee dansers op de vloer achterlaten. Elke dans heeft zijn eigen lijn. */
export function spoor(w: Wijn, t: number): [number, number] {
  const [a, b, d] = w.pas, r = 1 - d + d * Math.cos((b / a) * t * a); return [Math.cos(t * a) * r, Math.sin(t * a) * r];
}
export function tekenSpoor(c: CanvasRenderingContext2D, w: Wijn, x: number, y: number, s: number, dik: number, n = 7) {
  c.lineJoin = "round"; c.lineCap = "round";
  for (let k = 0; k < n; k++) { const f = 1 - k * 0.062; c.lineWidth = dik * (k ? 0.62 : 1.5); c.beginPath(); for (let i = 0; i <= 900; i++) { const [px, py] = spoor(w, (i / 900) * Math.PI * 2 + k * 0.045); c[i ? "lineTo" : "moveTo"](x + px * s * f, y + py * s * f); } c.stroke(); }
}
const doe = (c: CanvasRenderingContext2D, t: string, x: number, y: number, max: number, font: (g: number) => string, g: number) => { c.font = font(g); const b = c.measureText(t).width; if (b > max) c.font = font((g * max) / b); c.fillText(t, x, y); };

/** Het etiket: 1,9 breed en 2,3 hoog, met de danspassen in folie. */
export function etiket(w: Wijn) {
  const B = 1100, H = 1330, k = doek2d(B, H), g = doek2d(B, H), m = B / 2; k.fillStyle = w.papier; k.fillRect(0, 0, B, H); g.fillStyle = "rgb(0,190,0)"; g.fillRect(0, 0, B, H);
  for (const [c, kl] of [[k, w.inkt], [g, "rgb(0,70,235)"]] as const) { c.strokeStyle = c.fillStyle = kl; tekenSpoor(c, w, m, 470, 385, 5.5, 8); }
  k.fillStyle = w.inkt; k.textAlign = "center"; k.textBaseline = "alphabetic"; doe(k, w.naam, m, 1090, B * 0.86, (s) => `700 ${s}px Kalnia`, 220);
  k.font = "500 50px Afacad"; k.fillText(`${w.druif}, ${w.land}`, m, 1185, B * 0.9); k.font = "700 46px Afacad"; k.textAlign = "left"; k.fillText("Wals", 70, 1272); k.textAlign = "right"; k.fillText(`75 cl  ${w.alcohol}`, B - 70, 1272);
  return { map: alsTextuur(k), glans: alsTextuur(g, false) };
}
/** Woorden in een ring om het glas: de geuren die loskomen. */
export function geurRing(woord: string, kleur: string) {
  const c = doek2d(2048, 200); c.fillStyle = kleur; c.font = "700 128px Kalnia"; c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 0; i < 2; i++) c.fillText(woord, 512 + i * 1024, 104, 960); const t = alsTextuur(c); t.wrapS = THREE.RepeatWrapping; return t;
}
