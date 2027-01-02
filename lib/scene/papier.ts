import * as THREE from "three";
import { ruit } from "./materials";

/** 24 vellen papier die door elkaar waaien en per proces een andere vorm aannemen. Vier soorten, zes van elk. */
export type Vorm = "documenten" | "contracten" | "controles" | "klantvragen" | "cijfers" | "wolk";
const AANTAL = 24, FONT = "Commissioner, sans-serif", B = 760, H = 1075;
const INKT = "#06245a", ZACHT = "#4a6191";

type Blad = { kop: string; kleur: string; regels: string[] };
const bladen: Blad[] = [
  { kop: "Factuur", kleur: "#0a5fe0", regels: ["Factuurnummer 2026-0418", "Betalen binnen 30 dagen", "", "12 x onderhoud", "3 x materiaal", "1 x voorrijkosten", "", "Subtotaal", "Btw 21%", "Totaal"] },
  { kop: "Contract", kleur: "#06245a", regels: ["1. Dit contract loopt drie jaar.", "2. De prijs stijgt elk jaar mee.", "3. Opzeggen kan tot 6 maanden", "    voor de einddatum.", "4. Zonder opzegging volgt een", "    verlenging van twee jaar.", "5. Betaling binnen 14 dagen.", "6. Schade melden binnen 48 uur.", "7. Nederlands recht geldt."] },
  { kop: "Mail", kleur: "#12b0ff", regels: ["Onderwerp: waar blijft", "mijn bestelling?", "", "Goedemorgen,", "Vorige week bestelde ik", "twee stoelen. Wanneer", "worden ze bezorgd?", "", "Groet, een klant"] },
  { kop: "Offerte", kleur: "#7cb8ff", regels: ["Geldig tot eind januari", "", "Levering in week 6", "Montage door ons", "Garantie vijf jaar", "", "Akkoord:", "Datum:", "Handtekening:"] },
  { kop: "Antwoord", kleur: "#0a5fe0", regels: ["Je bestelling komt", "donderdag", "", "Goedemorgen,", "De twee stoelen staan", "klaar. We bezorgen ze", "donderdagochtend.", "", "Concept, nog nalezen"] },
];
const REGEL = (i: number) => 330 + i * 72;

function druk({ kop, kleur, regels }: Blad) {
  const c = document.createElement("canvas"); c.width = B; c.height = H;
  const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, B, H);
  x.fillStyle = kleur; x.fillRect(0, 0, B, 36);
  x.textBaseline = "top"; x.font = `800 104px ${FONT}`; x.fillText(kop, 60, 120);
  regels.forEach((r, i) => { x.fillStyle = i % 3 ? ZACHT : INKT; x.font = `560 41px ${FONT}`; x.fillText(r, 60, REGEL(i)); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

type Doel = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number; bol: number; kleur?: string; soort?: number };
const ruis = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const plat = { rx: 0, ry: 0, rz: 0, bol: 0.12 };

const warboel = (i: number, t: number): Doel => {
  const h = ruis(i, 1) * 6.283 + t * (0.5 + ruis(i, 2) * 0.5), r = 0.7 + ruis(i, 3) * 1.7;
  return { x: Math.cos(h) * r, y: (ruis(i, 4) - 0.5) * 3.9 + Math.sin(t * 1.3 + i) * 0.2, z: Math.sin(h) * r * 0.8, rx: Math.sin(t * 0.9 + i) * 0.9, ry: h * 0.6, rz: Math.sin(t * 0.7 + i * 2) * 0.9, s: 0.72, bol: 1 };
};
const STAVEN = [3, 4, 5, 5, 7], LEIDER = 1, AFWIJKEND = 8, glad = THREE.MathUtils.smoothstep;

const vormen: Record<Vorm, (i: number, t: number) => Doel> = {
  // Losse vellen die achter en naast het woord langs waaien
  wolk: (i, t) => {
    const h = ruis(i, 1) * 6.283 + t * (0.1 + ruis(i, 2) * 0.1), k = ruis(i, 4);
    return { x: Math.cos(h) * (3.2 + ruis(i, 3) * 3), y: k * 1.75 - 0.15 + Math.sin(t * 0.8 + i) * 0.15, z: Math.sin(h) * 1.2 - 2.4, rx: Math.sin(t * 0.5 + i) * 0.7, ry: Math.sin(h * 1.5 + i) * 1.1, rz: Math.sin(t * 0.4 + i * 2) * 0.8, s: 0.8 + ruis(i, 6) * 0.35, bol: 1.1, kleur: "#5aa2ff" };
  },
  // Elke soort op een eigen stapel
  documenten: (i) => {
    const soort = i % 4, k = Math.floor(i / 4);
    return { ...plat, x: (soort % 2 ? 0.88 : -0.98) + k * 0.055, y: (soort < 2 ? 0.95 : -0.72) - k * 0.05, z: k * 0.1, s: 0.98 };
  },
  // Eén contract naar voren, met gemarkeerde zinnen
  contracten: (i, t) => {
    if (i === LEIDER) return { ...plat, x: 0, y: -0.02, z: 1.1, rz: -0.02 + Math.sin(t * 0.6) * 0.008, s: 2.12, bol: 0.06, soort: 1 };
    const h = ((i - 12) / 12) * 1.25;
    return { ...plat, x: Math.sin(h) * 1.75, y: Math.cos(h) * 1.9 - 1.2, z: -0.7 - (i % 4) * 0.12, rz: -h * 0.75, s: 1, soort: 1 };
  },
  // Alles naast elkaar, één vel wijkt af
  controles: (i, t) => {
    const k = i % 6, r = Math.floor(i / 6), af = i === AFWIJKEND;
    return { ...plat, x: (k - 2.5) * 0.64, y: (1.5 - r) * 0.89, z: af ? 1.15 : 0, rz: af ? 0.07 + Math.sin(t * 1.6) * 0.03 : 0, s: af ? 0.95 : 0.56, kleur: af ? "#ffb04d" : undefined, soort: 0 };
  },
  // Een stroom: links komt de vraag binnen, halverwege draait hij om en wordt het een antwoord
  klantvragen: (i, t) => {
    if (i % 3) return { ...plat, x: 0, y: 0, z: -1, s: 0 };
    const u = (i / AANTAL + t * 0.035) % 1, rand = Math.min(1, u * 8, (1 - u) * 8);
    return { x: (u - 0.5) * 4.4, y: Math.sin(u * Math.PI * 2) * 0.75, z: Math.sin(u * Math.PI) * 0.9, rx: 0, ry: -0.3 + glad(u, 0.4, 0.6) * Math.PI * 2, rz: Math.cos(u * Math.PI * 2) * -0.1, s: 1.15 * rand, bol: 0.5, soort: u < 0.5 ? 2 : 4 };
  },
  // Vellen worden staven
  cijfers: (i) => {
    let k = 0, r = i; while (r >= STAVEN[k]) r -= STAVEN[k++];
    return { ...plat, x: (k - 2) * 0.72, y: -1.62 + r * 0.5, z: -r * 0.05, s: 0.6, kleur: k === 4 ? "#8fc4ff" : undefined };
  },
};

export function papieren(namen: Vorm[]) {
  const groep = new THREE.Group();
  const geo = new THREE.PlaneGeometry(1, H / B, 8, 12), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin((x + 0.5) * 2.6 + y * 0.9) * 0.13 + y * y * 0.12); }
  geo.computeVertexNormals();
  const beelden = bladen.map(druk), wit = new THREE.Color("#fff"), kleur = new THREE.Color();
  const stof = { roughness: 0.85, metalness: 0, clippingPlanes: ruit, clipShadows: true };
  const achter = new THREE.MeshStandardMaterial({ ...stof, color: namen[0] === "wolk" ? "#4f97f5" : "#dfe9fb", side: THREE.BackSide });
  const vellen = Array.from({ length: AANTAL }, (_, i) => {
    const g = new THREE.Group(), voor = new THREE.MeshStandardMaterial({ ...stof, map: beelden[i % 4], emissive: 0xffffff, emissiveMap: beelden[i % 4], emissiveIntensity: namen[0] === "wolk" ? 0 : 0.2 });
    const a = new THREE.Mesh(geo, voor), b = new THREE.Mesh(geo, achter); a.castShadow = a.receiveShadow = true; g.add(a, b); groep.add(g);
    return { g, voor, nu: warboel(i, 0) };
  });
  // Markeerstift op het voorste contract: regels 2, 3 en 5.
  const stift = new THREE.MeshBasicMaterial({ color: "#ffd84a", transparent: true, blending: THREE.MultiplyBlending, premultipliedAlpha: true, depthWrite: false, clippingPlanes: ruit, toneMapped: false });
  const strepen = [[1, 590], [2, 590], [3, 350], [4, 560], [5, 540]].map(([r, lang]) => {
    const g = new THREE.PlaneGeometry(lang / B, 54 / B); g.translate(lang / B / 2, 0, 0);
    const m = new THREE.Mesh(g, stift); m.position.set((52 - B / 2) / B, (H / 2 - REGEL(r) - 20) / B, 0.3); m.scale.x = 0; m.renderOrder = 2; vellen[LEIDER].g.add(m); return m;
  });

  let laatst = -9, open0 = 0, sinds = 0, welke = -1;
  const tik = (deel: number, t: number, open: number, muis?: { x: number; y: number }) => {
    const opnieuw = t - laatst > 0.3 || open < 0.02, dt = Math.min(0.05, Math.max(0, t - laatst)); laatst = t;
    if (opnieuw) { open0 = t; welke = -1; vellen.forEach((v, i) => (v.nu = warboel(i, t))); strepen.forEach((s) => (s.scale.x = 0)); }
    const los = t - open0 < 1.5, k = los ? -1 : Math.round(deel * (namen.length - 1));
    if (k !== welke) { welke = k; sinds = t; }
    const naam = namen[k], vers = Math.exp(-(t - sinds) * 3.2);
    vellen.forEach((v, i) => {
      const d = los ? warboel(i, t) : vormen[naam](i, t), n = v.nu, a = 1 - Math.exp(-dt * (3.4 + ruis(i, 7) * 2.6));
      // Bij elke nieuwe vorm dwarrelen de vellen eerst even op.
      const op = los ? 0 : vers * (ruis(i, 5) - 0.35);
      // De muis blaast de vellen opzij.
      let wx = 0, wy = 0, wz = 0;
      if (muis) { const dx = n.x - muis.x, dy = n.y - muis.y, af = Math.hypot(dx, dy), kr = Math.max(0, 1 - af / 1.15) ** 2; if (kr) { wx = (dx / (af + 0.1)) * kr * 1.3; wy = (dy / (af + 0.1)) * kr * 1.3; wz = kr * 0.5; } }
      const sprong = naam === "klantvragen" && !los && Math.abs(d.x - n.x) > 3; if (sprong) n.x = d.x;
      n.x += (d.x + wx - n.x) * a; n.y += (d.y + op * 1.1 + wy - n.y) * a; n.z += (d.z + op * 2 + wz - n.z) * a;
      // Kortste kant op draaien
      const draai = (van: number, naar: number) => van + Math.atan2(Math.sin(naar - van), Math.cos(naar - van)) * a;
      n.rx = draai(n.rx, d.rx + op - wy * 0.5); n.ry = draai(n.ry, d.ry + op + wx * 0.5); n.rz = draai(n.rz, d.rz + op * 0.6);
      n.s += (d.s - n.s) * a; n.bol += (d.bol - n.bol) * a;
      v.g.position.set(n.x, n.y, n.z); v.g.rotation.set(n.rx, n.ry, n.rz); v.g.scale.set(n.s, n.s, Math.max(0.01, n.s * n.bol));
      const vel = beelden[d.soort ?? i % 4]; if (v.voor.map !== vel) v.voor.map = v.voor.emissiveMap = vel;
      v.voor.color.lerp(d.kleur ? kleur.set(d.kleur) : wit, a);
    });
    strepen.forEach((s, i) => { const aan = naam === "contracten" && t - sinds > 0.9 + i * 0.22; s.scale.x += ((aan ? 1 : 0) - s.scale.x) * (1 - Math.exp(-dt * (aan ? 7 : 16))); s.visible = s.scale.x > 0.01; });
  };
  return { groep, tik };
}
