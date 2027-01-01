import * as THREE from "three";
import { alsTextuur, clamp, doek2d, lerp, smoothstep } from "@/lib/schenk/toneel";
import { KLEUR, binnen, type Bad } from "./badjes";

/** 1 eenheid in 3D is 20 cm; een terrastegel van 30 cm is dus 1,5. */
export const U = 1 / 20, TEGEL = 1.5;
export const ZON = new THREE.Vector3(-0.5, 0.78, -0.36).normalize();
export const LAMPEN: [number, number, number, number, number, number, string?][] = [
  [-7, 9, -5, 6, 6, 9, "#fff4dc"], [6, 10, 3, 9, 5, 2.4, "#eaf6ff"], [0, 4, 12, 16, 3, 1.5, "#ffffff"], [-12, 3, 3, 3, 8, 1.3, "#dff1ff"], [0, -8, 0, 30, 30, 0.75, "#ffd9c4"],
];
export const laadLetters = () => Promise.all([document.fonts.load('400 80px "Bagel Fat One"', "poedel"), document.fonts.load('800 40px Gabarito', "cm")]);

/* ---------- letters en eendje uit Blender (tools/poedel-opblazen.py) ---------- */
type Info = { van: number; punten: number; ix: number; n: number; maat: number; lo: number[]; hi: number[]; x: number; y: number };
export type Vormen = Record<string, { geo: THREE.BufferGeometry; info: Info }>;
let vormen: Promise<Vormen> | undefined;
export const laadVormen = () => (vormen ??= (async () => {
  const [info, buf] = await Promise.all([fetch("/poedel/vormen.json").then((r) => r.json() as Promise<Record<string, Info>>), fetch("/poedel/vormen.bin").then((r) => r.arrayBuffer())]), uit: Vormen = {};
  for (const k in info) {
    const i = info[k], g = new THREE.BufferGeometry(), a = new THREE.InterleavedBuffer(new Int16Array(buf, i.van, i.punten * 6), 6), b = new THREE.InterleavedBuffer(new Int8Array(buf, i.van, i.punten * 12), 12);
    g.setAttribute("position", new THREE.InterleavedBufferAttribute(a, 3, 0, true)); g.setAttribute("normal", new THREE.InterleavedBufferAttribute(b, 3, 8, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, i.ix, i.n), 1));
    uit[k] = { geo: g, info: i };
  }
  return uit;
})());

/* ---------- texturen die alle badjes delen ---------- */
const ruis1 = (n: number, zaad: number) => { const a = Array.from({ length: n }, (_, i) => { const s = Math.sin(i * 127.1 + zaad * 311.7) * 43758.5; return s - Math.floor(s); }); return (x: number) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(a[((i % n) + n) % n], a[(((i + 1) % n) + n) % n], u); }; };
let plooiT: THREE.Texture | undefined;
/** Plooitjes die vanaf de lasnaad in het plastic trekken: hieraan herken je opblaasgoed. */
const plooien = () => {
  if (plooiT) return plooiT; const B = 1024, H = 256, c = doek2d(B, H), im = c.createImageData(B, H), a = ruis1(64, 1), b = ruis1(150, 2), l = ruis1(40, 3);
  for (let x = 0; x < B; x++) { const k = (a((x / B) * 64) - 0.5) * 1.1 + (b((x / B) * 150) - 0.5) * 0.8, lang = 0.035 + 0.075 * l((x / B) * 40);
    for (let y = 0; y < H; y++) { const v = 1 - y / H, d = Math.min(Math.abs(v - 0.25), Math.abs(v - 0.75)), i = (y * B + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 128 + 120 * k * Math.exp(-((d / lang) ** 2)); im.data[i + 3] = 255; } }
  c.putImageData(im, 0, 0); plooiT = alsTextuur(c, false); plooiT.wrapS = plooiT.wrapT = THREE.RepeatWrapping; return plooiT;
};
/** De print van het echte bad: dieren uitgeknipt uit de productfoto, met hun Engelse naam. Drie rijen, een per laag. */
let printT: Promise<THREE.Texture> | undefined; const PRINT_B = 2048, PRINT_H = 1536;
export const laadPrint = () => (printT ??= (async () => {
  const c = doek2d(PRINT_B, PRINT_H), beeld = (n: string) => new Promise<HTMLImageElement>((k, f) => { const i = new Image(); i.onload = () => k(i); i.onerror = f; i.src = `/poedel/print/${n}.webp`; }), R = PRINT_H / 3;
  for (const [n, x, y, h0, dr] of [["krab", 210, R * 0.66, 290, 0.12], ["walvis", 690, R * 1.06, 480, 0], ["vis", 1230, R * 0.72, 210, -0.1], ["schildpad", 1700, R * 1.12, 400, -0.15], ["zeepaard", 1290, R * 1.98, 480, 0], ["inktvis", 800, R * 2.5, 300, 0], ["vis", 250, R * 1.75, 190, 0.1], ["krab", 1850, R * 2.45, 270, 0.15]] as const) { const i = await beeld(n), h = h0 * 1.18, b = (h * i.width) / i.height; c.save(); c.translate(x, y); c.rotate(dr); c.drawImage(i, -b / 2, -h / 2, b, h); c.restore(); }
  c.fillStyle = "#1a1030"; c.font = "800 76px Gabarito"; for (const [t, x, y] of [["crab", 320, 400], ["whale", 860, 340], ["fish", 1370, 405], ["turtle", 1330, 690], ["sea horse", 960, 960], ["octopus", 230, 1330], ["fish", 380, 920], ["crab", 1620, 1330]] as const) c.fillText(t, x, y);
  c.fillStyle = "rgb(255 255 255 / .8)"; for (const [x, y, r] of [[520, 360, 20], [555, 300, 12], [1080, 560, 22], [1110, 500, 12], [1480, 820, 22], [1520, 760, 13], [90, 1180, 20], [60, 1120, 12], [1130, 1350, 20], [1960, 950, 17]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  const t = alsTextuur(c); t.wrapS = THREE.RepeatWrapping; return t;
})());

/* ---------- het badje ---------- */
type Pad = { x: number; z: number; nx: number; nz: number; u: number }[];
const padVan = (ax: number, az: number, r: number, n: number): Pad => {
  const rx = ax - r, rz = az - r, kw = (Math.PI / 2) * r, L = 4 * kw + 4 * rx + 4 * rz, uit: Pad = [];
  // begin midden voor (z+), zodat de naad van de opdruk achteraan kan
  const stuk: [number, (s: number) => [number, number, number, number]][] = [
    [rx, (s) => [-s, -az, 0, -1]], [kw, (s) => { const h = s / r; return [-rx - Math.sin(h) * r, -rz - Math.cos(h) * r, -Math.sin(h), -Math.cos(h)]; }], [2 * rz, (s) => [-ax, -rz + s, -1, 0]], [kw, (s) => { const h = s / r; return [-rx - Math.cos(h) * r, rz + Math.sin(h) * r, -Math.cos(h), Math.sin(h)]; }],
    [2 * rx, (s) => [-rx + s, az, 0, 1]], [kw, (s) => { const h = s / r; return [rx + Math.sin(h) * r, rz + Math.cos(h) * r, Math.sin(h), Math.cos(h)]; }], [2 * rz, (s) => [ax, rz - s, 1, 0]], [kw, (s) => { const h = s / r; return [rx + Math.cos(h) * r, -rz - Math.sin(h) * r, Math.cos(h), -Math.sin(h)]; }], [rx, (s) => [rx - s, -az, 0, -1]],
  ];
  for (let i = 0; i <= n; i++) { let s = (i / n) * L, j = 0; while (j < stuk.length - 1 && s > stuk[j][0]) s -= stuk[j++][0]; const [x, z, nx, nz] = stuk[j][1](Math.min(s, stuk[j][0])); uit.push({ x, z, nx, nz, u: i / n }); }
  return uit;
};
const omtrek = (ax: number, az: number, r: number) => 2 * Math.PI * r + 4 * (ax - r) + 4 * (az - r);

export function maakBad(b: Bad, print: THREE.Texture) {
  const groep = new THREE.Group(), ax = (b.b / 2) * U, az = (b.d / 2) * U, hr = b.hoek * U, A = (b.ring / 2) * U, H = b.hoog * U, stap = H / (b.ringen + 0.12), BB = stap * 0.56;
  const hart = padVan(ax - A, az - A, Math.max(0.05, hr - A), ax > 6 ? 220 : 168), M = 26, L = omtrek(ax, az, hr), wand = new THREE.Color(KLEUR.wand), randK = new THREE.Color(KLEUR.rand);
  const druk = new Array(b.ringen).fill(1), keren = Math.max(1, Math.round(L / ((b.ringen * BB * 0.72 * Math.PI * PRINT_B) / PRINT_H)));
  const ringen = Array.from({ length: b.ringen }, (_, r) => {
    const i = b.ringen - 1 - r, g = new THREE.BufferGeometry(), N = hart.length, pos = new Float32Array(N * (M + 1) * 3), uv = new Float32Array(N * (M + 1) * 2), nor = new Float32Array(N * (M + 1) * 3), ix: number[] = [];
    for (let a = 0; a < N; a++) for (let m = 0; m <= M; m++) { const q = a * (M + 1) + m; uv[q * 2] = hart[a].u; uv[q * 2 + 1] = m / M; if (a < N - 1 && m < M) ix.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    const bump = plooien().clone(); bump.repeat.set(Math.max(1, Math.round(L / 9)), 1); bump.offset.x = r * 0.37;
    const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.09, bumpMap: bump, bumpScale: 5, envMapIntensity: 0.9 }); mat.color = wand; const eigen = { randK: { value: randK }, prent: { value: print }, keren: { value: keren }, laag: { value: new THREE.Vector3(r, b.ringen, i === 0 ? 1 : 0) } };
    mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, eigen); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vRing;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRing = uv;");
      // Zon schijnt een beetje door het plastic heen; daarom gloeit het zelf
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vRing; uniform vec3 randK, laag; uniform sampler2D prent; uniform float keren;")
        .replace("#include <color_fragment>", "#include <color_fragment>\nfloat hh = (vRing.y - .32) / .36; vec2 pq = vec2(vRing.x * keren, (laag.x + clamp(hh, 0., 1.)) / laag.y); vec4 pr = textureGrad(prent, pq, dFdx(pq), dFdy(pq)); if (hh > 0. && hh < 1.) diffuseColor.rgb = mix(diffuseColor.rgb, pr.rgb, pr.a); float bl = laag.z * smoothstep(.612, .618, vRing.y) * (1. - smoothstep(.955, .961, vRing.y)); diffuseColor.rgb = mix(diffuseColor.rgb, randK, bl);")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.17;"); };
    const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; groep.add(mesh); return { g, mesh, pos, nor };
  });
  const n1 = ruis1(19, 5);
  /** Zet de ringen in vorm. druk 0 is slap plastic op de grond, 1 is strak. wiebel schudt het geheel even. */
  const vorm = (p: number[], wiebel = 0, t = 0) => {
    let y = 0.03;
    ringen.forEach((r, k0) => {
      const d = p[k0], slap = 1 - d, B = lerp(0.035, BB, smoothstep(d, 0, 1)), AA = A * lerp(1.42, 1, d), h = lerp(0.055, stap, smoothstep(d, 0, 1)), mid = y + h * 0.5 + (k0 ? slap * 0.16 : 0); y += h;
      hart.forEach((c, a) => {
        const u = c.u * 38, kreuk = slap * ((n1(c.u * 19) - 0.5) * 0.9 + (n1(u + 13) - 0.5) * 0.3), zak = slap * d * 4, hub = slap * (Math.max(0, n1(u + 5) - 0.3) * 0.5 + n1(c.u * 76) * 0.1), zw = wiebel * Math.sin(t * 17 + k0 * 0.9 + c.u * 12.566) * 0.06 * (k0 + 1);
        for (let m = 0; m <= M; m++) {
          const w = (m / M - 0.5) * Math.PI * 2, co = Math.cos(w), si = Math.sin(w), q = (a * (M + 1) + m) * 3, uit = co * AA * (1 + slap * (n1(u + 9) - 0.5) * 0.3) + kreuk * 0.6 + zw, hoog = si * B * (1 + zak * (n1(u + 3) - 0.5) * 0.5);
          r.pos[q] = c.x + c.nx * uit; r.pos[q + 1] = Math.max(0.012 + k0 * 0.01, mid + hoog + hub * (0.25 + 0.3 * co * co)); r.pos[q + 2] = c.z + c.nz * uit;
        }
      });
      r.g.attributes.position.needsUpdate = true; r.g.computeVertexNormals();
      // de naad waar begin en eind elkaar raken, rondom en in de lengte
      const N = hart.length, nr = r.g.attributes.normal as THREE.BufferAttribute, W = M + 1, som = (i: number, j: number) => { const x = nr.getX(i) + nr.getX(j), yy = nr.getY(i) + nr.getY(j), z = nr.getZ(i) + nr.getZ(j), l = Math.hypot(x, yy, z) || 1; nr.setXYZ(i, x / l, yy / l, z / l); nr.setXYZ(j, x / l, yy / l, z / l); };
      for (let a = 0; a < N; a++) som(a * W, a * W + M); for (let m = 0; m <= M; m++) som(m, (N - 1) * W + m); nr.needsUpdate = true; if (!r.g.boundingSphere) r.g.computeBoundingSphere();
    });
  };
  vorm(druk);

  /* blauwe bodem */
  const vlak = new THREE.Shape(), rand = padVan(ax - A, az - A, Math.max(0.05, hr - A), 120); rand.forEach((p, i) => (i ? vlak.lineTo(p.x, p.z) : vlak.moveTo(p.x, p.z)));
  const bodemMat = new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25, side: THREE.DoubleSide }); bodemMat.color.set(KLEUR.bodem);
  const bodem = new THREE.Mesh(new THREE.ShapeGeometry(vlak), bodemMat); bodem.rotation.x = Math.PI / 2; bodem.position.y = 0.05; bodem.receiveShadow = true; groep.add(bodem);

  /* elke laag heeft een eigen ventiel, rechts voor */
  const helder = new THREE.MeshPhysicalMaterial({ color: "#cfeefb", roughness: 0.25, clearcoat: 1 }), ventielen = hart.length ? Array.from({ length: b.ringen }, (_, laag) => { const ventiel = new THREE.Group(), v1 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.12, 24), helder), v2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.13, 24), helder); v2.position.y = 0.1; ventiel.add(v1, v2); ventiel.traverse((o) => (o.castShadow = true)); groep.add(ventiel); return { ventiel, laag }; }) : [];
  const vp = hart.reduce((m, p) => (Math.hypot(p.nx - 0.93, p.nz - 0.36) < Math.hypot(m.nx - 0.93, m.nz - 0.36) ? p : m)); const zetVentiel = (p: number[]) => { let y = 0.03; for (const { ventiel, laag } of ventielen) { const h = lerp(0.055, stap, smoothstep(p[laag], 0, 1)), o = (laag - 1) * 0.55, tx = -vp.nz, tz = vp.nx; ventiel.position.set(vp.x + vp.nx * A * 0.97 + tx * o, y + h * 0.62, vp.z + vp.nz * A * 0.97 + tz * o); y += h; ventiel.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(vp.nx * 0.95, 0.28, vp.nz * 0.95).normalize()); } }; zetVentiel(druk);
  return { groep, vorm, zetVentiel, ventielen, ax, az, hr, A, H, stap, bad: b, binnen: { ax: (binnen(b).b / 2) * U, az: (binnen(b).d / 2) * U, r: binnen(b).hoek * U } };
}
export type BadModel = ReturnType<typeof maakBad>;

/* ---------- golven: een echte golfsimulatie op een rooster ---------- */
export class Golven {
  nx: number; nz: number; cel: number; h: Float32Array; v: Float32Array; buren: Int32Array; open: number[] = []; data: Uint16Array; tex: THREE.DataTexture; over = 0; druk = 0;
  constructor(public ax: number, public az: number, r: number) {
    this.cel = (2 * Math.max(ax, az)) / 104; this.nx = Math.ceil((2 * ax) / this.cel); this.nz = Math.ceil((2 * az) / this.cel); const n = this.nx * this.nz;
    this.h = new Float32Array(n); this.v = new Float32Array(n); this.buren = new Int32Array(n * 4); this.data = new Uint16Array(n * 4);
    const in_ = (i: number, j: number) => { if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) return false; const x = Math.abs((i + 0.5) * this.cel - ax) - (ax - r), z = Math.abs((j + 0.5) * this.cel - az) - (az - r); return Math.hypot(Math.max(x, 0), Math.max(z, 0)) < r + this.cel; };
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) { const q = j * this.nx + i; if (!in_(i, j)) continue; this.open.push(q); [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].forEach(([a, b], k) => (this.buren[q * 4 + k] = in_(a, b) ? b * this.nx + a : q)); }
    this.tex = new THREE.DataTexture(this.data, this.nx, this.nz, THREE.RGBAFormat, THREE.HalfFloatType); this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.needsUpdate = true;
  }
  /** Duwt het water omlaag (kracht < 0) of omhoog rond een punt. */
  duw(x: number, z: number, r: number, kracht: number) {
    const c = this.cel, i0 = Math.max(0, Math.floor((x - r * 2 + this.ax) / c)), i1 = Math.min(this.nx - 1, Math.ceil((x + r * 2 + this.ax) / c)), j0 = Math.max(0, Math.floor((z - r * 2 + this.az) / c)), j1 = Math.min(this.nz - 1, Math.ceil((z + r * 2 + this.az) / c));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = (i + 0.5) * c - this.ax - x, dz = (j + 0.5) * c - this.az - z; this.v[j * this.nx + i] += kracht * Math.exp(-(dx * dx + dz * dz) / (r * r)); } this.druk = 5;
  }
  stap(dt: number) {
    this.druk -= dt; if (this.druk < 0) return; this.over = Math.min(this.over + dt, 0.034); const { h, v, buren, open } = this, ST = 1 / 120, K = (3.4 / this.cel) ** 2 * ST * ST, KK = Math.min(0.24, K);
    while (this.over >= ST) { this.over -= ST; let som = 0;
      for (const q of open) { const b = q * 4; v[q] = (v[q] + (KK / ST) * (h[buren[b]] + h[buren[b + 1]] + h[buren[b + 2]] + h[buren[b + 3]] - 4 * h[q])) * 0.9925; }
      for (const q of open) { h[q] = h[q] + v[q] * ST; som += h[q]; } som /= open.length; for (const q of open) h[q] = clamp(h[q] - som, -0.9, 0.9); }
    const f = THREE.DataUtils.toHalfFloat, s = 1 / (2 * this.cel);
    for (const q of open) { const b = q * 4; this.data[b] = f(h[q]); this.data[b + 1] = f((h[buren[b + 1]] - h[buren[b]]) * s); this.data[b + 2] = f((h[buren[b + 3]] - h[buren[b + 2]]) * s); } this.tex.needsUpdate = true;
  }
  /** Hoogte en helling op een plek. */
  lees(x: number, z: number, uit: { h: number; dx: number; dz: number }) { const i = clamp(Math.floor((x + this.ax) / this.cel), 1, this.nx - 2), j = clamp(Math.floor((z + this.az) / this.cel), 1, this.nz - 2), q = j * this.nx + i, { h } = this, s = 1 / (4 * this.cel); uit.h = h[q]; uit.dx = (h[q + 1] - h[q - 1]) * 2 * s; uit.dz = (h[q + this.nx] - h[q - this.nx]) * 2 * s; return uit; }
}

/* ---------- water: breking, lichtvlekken op de bodem, spiegeling en schaduw van wat er drijft ---------- */
const leegT = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); leegT.needsUpdate = true;
export function maakWater(m: BadModel) {
  const ex = m.ax - m.A, ez = m.az - m.A, er = Math.max(0.05, m.hr - m.A), golven = new Golven(ex, ez, er), rand = padVan(ex, ez, er, 144), R = 30;
  const pos: number[] = [0, 0, 0], ix: number[] = []; for (let r = 1; r <= R; r++) rand.forEach((p) => pos.push((p.x * r) / R, 0, (p.z * r) / R)); const W = rand.length;
  for (let r = 0; r < R; r++) for (let a = 0; a < W - 1; a++) { const q = 1 + r * W + a; if (!r) ix.push(0, q, q + 1); else { const o = q - W; ix.push(o, q, o + 1, o + 1, q, q + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
  const u = { golf: { value: golven.tex }, maat: { value: new THREE.Vector3(ex, ez, er) }, in_: { value: new THREE.Vector3(m.binnen.ax, m.binnen.az, m.binnen.r) }, diep: { value: m.bad.water * U }, boven: { value: m.H - m.bad.water * U }, stapH: { value: m.stap }, ringen: { value: m.bad.ringen }, tijd: { value: 0 }, cam: { value: new THREE.Vector3() }, zon: { value: ZON.clone() }, bodem: { value: new THREE.Color(KLEUR.bodem) }, wandK: { value: new THREE.Color(KLEUR.wand) }, randK: { value: new THREE.Color(KLEUR.rand) }, drijft: { value: leegT as THREE.Texture } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, toneMapped: false,
    vertexShader: `uniform sampler2D golf; uniform vec3 maat; varying vec3 vP; void main(){ vec3 p=position; vec2 q=p.xz/(2.*maat.xy)+.5; p.y+=textureLod(golf,q,0.).r; vP=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform sampler2D golf,drijft; uniform vec3 maat,in_,cam,zon,bodem,wandK,randK; uniform float diep,boven,stapH,ringen,tijd; varying vec3 vP;
      float sd(vec2 p,vec3 m){ vec2 q=abs(p)-m.xy+m.z; return length(max(q,0.))+min(max(q.x,q.y),0.)-m.z; }
      vec3 ringK(float y){ return y>stapH*(ringen-.45)?randK:wandK; }
      float vlekken(vec2 p){ p=mod(p*1.15,6.28318)-250.; vec2 i=p; float c=1.; for(int n=0;n<4;n++){ float t=tijd*.75*(1.-3.5/float(n+1)); i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x)); c+=1./length(vec2(p.x/(sin(i.x+t)/.005),p.y/(cos(i.y+t)/.005))); } c/=4.; c=1.17-pow(c,1.4); return pow(abs(c),8.); }
      float licht(vec2 p){ vec2 q=p/(2.*maat.xy)+.5, e=vec2(.012,0.); float l=texture2D(golf,q+e.xy).g-texture2D(golf,q-e.xy).g+texture2D(golf,q+e.yx).b-texture2D(golf,q-e.yx).b; return clamp(-l*1.5,-.35,1.3); }
      float masker(vec2 p){ vec2 q=vec2(p.x,-p.y)/(2.*maat.xy)+.5; float s=0.; for(int i=0;i<8;i++){ float a=float(i)*.785; s+=texture2D(drijft,q+vec2(cos(a),sin(a))*(mod(float(i),2.)<.5?.007:.016)*vec2(maat.y/maat.x,1.)).r; } return s/8.; }
      void main(){
        vec2 q=vP.xz/(2.*maat.xy)+.5; vec3 g=texture2D(golf,q).rgb; vec2 w=vP.xz;
        vec2 rim=vec2(cos(w.x*2.1+w.y*1.3+tijd*1.5)+.7*cos(w.x*4.7-w.y*2.2-tijd*2.3),cos(w.y*2.4-w.x*.9+tijd*1.2)+.7*cos(w.y*5.1+w.x*3.1+tijd*2.6))*.022;
        vec3 n=normalize(vec3(-g.g*.9-rim.x,1.,-g.b*.9-rim.y)), V=normalize(vP-cam), R=refract(V,n,.752), S=refract(-zon,vec3(0.,1.,0.),.752);
        float d=max(.02,diep+g.r); vec2 hit=vP.xz+R.xz/max(.25,-R.y)*d; float s0=sd(vP.xz,in_), s1=sd(hit,in_), pad=d; vec3 k;
        if(s1>0.){ float f=clamp(-s0/max(.001,s1-s0),0.,1.), y=(1.-f)*d; hit=mix(vP.xz,hit,f); float b=fract(y/stapH); k=ringK(y)*(.62+.38*sin(b*3.1416))*(.75+.25*(1.-f)); pad=f*d+.1; k*=.85+.5*vlekken(hit*.8+y); }
        else { k=mix(bodem,vec3(.10,.52,.95),.45); k*=.8+.2*smoothstep(0.,.5,-s1); }
        vec2 zonop=hit-S.xz/max(.3,-S.y)*pad; float sch=masker(zonop), ring=smoothstep(-.25,.2,sd(zonop+zon.xz/zon.y*boven,in_));
        float zonlicht=(1.-.85*sch)*(1.-.8*ring); k*=.58+zonlicht*(.36+(1.25*vlekken(hit)+licht(hit)*1.25)*min(1.,pad*.8));
        vec3 dof=exp(-vec3(.50,.085,.05)*pad*1.25); k=k*dof+vec3(.0,.33,.43)*(1.-dof.r)*.62;
        vec3 uitv=reflect(V,n); uitv.y=abs(uitv.y); float F=.022+.978*pow(1.-max(0.,dot(-V,n)),5.); vec3 lucht=mix(vec3(.80,.91,1.),vec3(.25,.55,.92),smoothstep(.1,.95,uitv.y)); float wolk=smoothstep(.1,.9,sin(uitv.x*5.+1.)*sin(uitv.z*6.+tijd*.05)); lucht=mix(lucht,vec3(1.),wolk*.5);
        float raakt=smoothstep(0.,.25,sd(vP.xz+uitv.xz/max(.05,uitv.y)*boven*.8,in_)); lucht=mix(lucht,ringK(stapH*(ringen-.5))*.9,raakt);
        k=mix(k,lucht,min(1.,F*1.5)); k+=vec3(1.,.97,.88)*pow(max(0.,dot(uitv,zon)),420.)*5.*(1.-raakt*.7);
        float om=texture2D(drijft,vec2(q.x,1.-q.y)).g; k+=vec3(.5,.6,.6)*smoothstep(.13,.0,abs(s0+.02))*.35; k+=.22*om; k+=vec3(.8,.9,.9)*smoothstep(.16,.5,g.r)*.5;
        gl_FragColor=vec4(k,1.);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, mat), M = new THREE.Matrix4(), p = new THREE.Vector3(); mesh.frustumCulled = false;
  const zet = (diep: number) => { u.diep.value = diep; u.boven.value = m.H - diep; mesh.position.y = 0.05 + diep; mesh.visible = diep > 0.015; }; zet(m.bad.water * U);
  mesh.onBeforeRender = (_r, _s, c) => { M.copy(mesh.matrixWorld).invert(); u.cam.value.copy(p.setFromMatrixPosition(c.matrixWorld).applyMatrix4(M)); u.zon.value.copy(ZON).transformDirection(M); mat.uniformsNeedUpdate = true; };
  m.groep.add(mesh);

  /* plattegrond van wat er drijft, voor de schaduw onder water */
  const S = Math.max(ex, ez), doel = new THREE.WebGLRenderTarget(Math.round((512 * ex) / S), Math.round((512 * ez) / S), { depthBuffer: false }), oog = new THREE.OrthographicCamera(-ex, ex, ez, -ez, 0.1, 40), wit = new THREE.MeshBasicMaterial({ color: "#ffffff" }), zw = new THREE.Color(0), oud = new THREE.Color(); oog.layers.set(2);
  const schaduw = (r: THREE.WebGLRenderer, scene: THREE.Scene) => {
    m.groep.updateWorldMatrix(true, false); oog.matrixAutoUpdate = false; oog.matrix.multiplyMatrices(m.groep.matrixWorld, M.compose(p.set(0, 20, 0), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2), new THREE.Vector3(1, 1, 1))); oog.matrixWorldNeedsUpdate = true; oog.updateMatrixWorld(true);
    const a = scene.overrideMaterial, achter = scene.background, auto = r.shadowMap.autoUpdate, alfa = r.getClearAlpha(); r.getClearColor(oud); scene.overrideMaterial = wit; scene.background = null; r.shadowMap.autoUpdate = false; r.setClearColor(zw, 1); r.setRenderTarget(doel); r.clear(); r.render(scene, oog); r.setRenderTarget(null); r.setClearColor(oud, alfa); scene.overrideMaterial = a; scene.background = achter; r.shadowMap.autoUpdate = auto; u.drijft.value = doel.texture;
  };
  return { mesh, u, golven, zet, schaduw };
}
export type Water = ReturnType<typeof maakWater>;

/* ---------- dingen die drijven ---------- */
export const vinyl = (kleur: THREE.ColorRepresentation) => new THREE.MeshPhysicalMaterial({ color: kleur, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.07, emissive: kleur, emissiveIntensity: 0.16, envMapIntensity: 0.95 });
export const opDrijflaag = (o: THREE.Object3D) => { o.traverse((x) => { x.castShadow = x.receiveShadow = true; x.layers.enable(2); }); return o; };
export const maakEend = (v: Vormen) => {
  const g = new THREE.Group(), geel = new THREE.MeshPhysicalMaterial({ color: "#ffc90f", roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: "#ffb000", emissiveIntensity: 0.12 }), oranje = geel.clone(), zwart = new THREE.MeshPhysicalMaterial({ color: "#14120f", roughness: 0.15, clearcoat: 1 }); oranje.color.set("#ff5a14"); oranje.emissive.set("#ff3000");
  for (const [k, mt] of [["eend", geel], ["snavel", oranje]] as const) { const m = new THREE.Mesh(v[k].geo, mt); m.scale.setScalar(v[k].info.maat); g.add(m); }
  for (const z of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), zwart); o.position.set(-0.84, 1.47, z * 0.27); o.scale.set(0.7, 1.15, 0.8); g.add(o); }
  g.scale.setScalar(0.34); const buiten = new THREE.Group(); buiten.add(opDrijflaag(g)); return buiten;
};
export const maakMeloen = () => {
  const c = doek2d(1024, 512), im = c.createImageData(1024, 512), a = ruis1(64, 4), b = ruis1(200, 9); for (let y = 0; y < 512; y++) for (let x = 0; x < 1024; x++) { const wieb = (a((y / 512) * 64 + 3) - 0.5) * 20 + (b((y / 512) * 200) - 0.5) * 14, f = (((x + wieb + (b((x / 1024) * 200) - 0.5) * 8) / 1024) * 11) % 1, s = smoothstep(Math.abs(((f + 1) % 1) - 0.5), 0.17, 0.25), p = b(x / 5.12 + y / 9) * 0.25, i = (y * 1024 + x) * 4; im.data[i] = lerp(18, 112, s) + p * 50; im.data[i + 1] = lerp(70, 176, s) + p * 40; im.data[i + 2] = lerp(32, 66, s) + p * 20; im.data[i + 3] = 255; } c.putImageData(im, 0, 0);
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.95, 56, 40), new THREE.MeshPhysicalMaterial({ map: alsTextuur(c), roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2 })), st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.26, 10), new THREE.MeshStandardMaterial({ color: "#6d6a2c", roughness: 0.8 })); m.scale.y = 1.22; st.position.y = 1.02; m.add(st); const g = new THREE.Group(); g.add(opDrijflaag(m)); m.rotation.z = Math.PI / 2; return g;
};
/** Voetpomp: twee schijven met een balg ertussen, scharnierend aan de achterkant. */
export const maakPomp = () => {
  const g = new THREE.Group(), R = 1.05, plat = new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.4 }), balgM = new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.3, side: THREE.DoubleSide }); plat.color.set(KLEUR.rood); balgM.color.set(KLEUR.geel);
  const schijf = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 1.03, 0.12, 48), plat); m.castShadow = m.receiveShadow = true; return m; }, onder = schijf(), scharnier = new THREE.Group(), boven = schijf(); onder.position.y = 0.06; scharnier.position.set(-R, 0.16, 0); boven.position.set(R, 0.06, 0); for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 1.5 - Math.abs(i - 2) * 0.28), plat); r.position.set((i - 2) * 0.3, 0.08, 0); boven.add(r); } scharnier.add(boven); g.add(onder, scharnier);
  const S = 48, V = 12, pos = new Float32Array((S + 1) * (V + 1) * 3), ix: number[] = []; for (let v = 0; v < V; v++) for (let s = 0; s < S; s++) { const q = v * (S + 1) + s; ix.push(q, q + S + 1, q + 1, q + 1, q + S + 1, q + S + 2); } const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); bg.setIndex(ix); const balg = new THREE.Mesh(bg, balgM); balg.castShadow = true; balg.frustumCulled = false; g.add(balg);
  const zet = (open: number) => { const h = 0.06 + open * 0.52; scharnier.rotation.z = h; for (let v = 0; v <= V; v++) { const f = v / V, r = R * (v % 2 ? 0.97 : 0.84), w = h * f, c = Math.cos(w), s = Math.sin(w); for (let a = 0; a <= S; a++) { const al = (a / S) * Math.PI * 2, x = R + Math.cos(al) * r, q = (v * (S + 1) + a) * 3; pos[q] = -R + x * c; pos[q + 1] = 0.13 + x * s + 0.03 * f; pos[q + 2] = Math.sin(al) * r; } } bg.attributes.position.needsUpdate = true; bg.computeVertexNormals(); }; zet(1);
  return { groep: g, zet };
};
export const maakSlang = (punten: [number, number, number][], dik: number, kleur: string, streep?: string) => {
  const c = new THREE.CatmullRomCurve3(punten.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.5); const t = doek2d(8, 64); t.fillStyle = kleur; t.fillRect(0, 0, 8, 64); if (streep) { t.fillStyle = streep; t.fillRect(0, 6, 8, 9); t.fillRect(0, 38, 8, 9); } const m = new THREE.Mesh(new THREE.TubeGeometry(c, 160, dik, 14), new THREE.MeshPhysicalMaterial({ map: alsTextuur(t), roughness: 0.4, clearcoat: 0.5 })); m.castShadow = m.receiveShadow = true; return m;
};

/* ---------- terras ---------- */
export function maakTerras(grond: THREE.Color) {
  const u = { grond: { value: grond }, mid: { value: new THREE.Vector3(0, 0, 14) } };
  const tegel = new THREE.Mesh(new THREE.PlaneGeometry(260, 420).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, toneMapped: false,
    vertexShader: "varying vec2 v; void main(){ vec4 w=modelMatrix*vec4(position,1.); v=w.xz; gl_Position=projectionMatrix*viewMatrix*w; }",
    fragmentShader: `uniform vec3 grond,mid; varying vec2 v; float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
      float r(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
      void main(){ vec2 t=v/${TEGEL.toFixed(2)}+.5, i=floor(t), f=abs(fract(t)-.5); float aa=fwidth(t.x)+fwidth(t.y), dv=.5-max(f.x,f.y)+(r(v*7.)-.5)*.006, voeg=1.-smoothstep(.011,.018+aa*.6,dv), kant=1.-smoothstep(.015,.05+aa,dv), ver=1.-smoothstep(mid.z*.55,mid.z,length(v-mid.xy));
        float k=(h(i+40.)-.5)*.075+(r(v*1.7)-.5)*.05+(r(v*26.)-.5)*.07*(1.-smoothstep(.02,.08,aa)); vec3 c=grond*(1.+k*ver); c*=1.+.06*kant*ver; c=mix(c,grond*vec3(.70,.74,.66),voeg*ver*.6); gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
  const schaduw = new THREE.Mesh(tegel.geometry, new THREE.ShadowMaterial({ color: "#2b1d5c", opacity: 0.34 })); schaduw.position.y = 0.004; schaduw.receiveShadow = true;
  const groep = new THREE.Group(); groep.add(tegel, schaduw); return { groep, u };
}

/* ---------- spetters en natte plekken ---------- */
export function maakSpetters(n: number, grondHoogte: (x: number, z: number) => "tegel" | "water") {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: "#d8f4ff", roughness: 0.05, clearcoat: 1, emissive: "#8fdcf5", emissiveIntensity: 0.35, transparent: true, opacity: 0.86 }), n), P = new Float32Array(n * 7), o = new THREE.Object3D(), op = new THREE.Vector3(0, 1, 0), rv = new THREE.Vector3(); mesh.frustumCulled = false; mesh.castShadow = true; let w = 0, leeft = 0;
  const NN = 260, natA = new THREE.InstancedBufferAttribute(new Float32Array(NN * 2), 2), vlak = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); vlak.setAttribute("staat", natA); let wn = 0;
  const nat = new THREE.InstancedMesh(vlak, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2,
    vertexShader: "attribute vec2 staat; varying vec2 v; varying vec2 s; void main(){ v=position.xz; s=staat; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }",
    fragmentShader: "varying vec2 v; varying vec2 s; void main(){ float a=atan(v.y,v.x), r=length(v)+.10*sin(a*3.+s.y)+.07*sin(a*7.+s.y*2.3)+.04*sin(a*13.-s.y); float d=smoothstep(s.x*.9,s.x*.9-.12,r)*min(1.,s.x*2.5); if(d<.01) discard; gl_FragColor=vec4(.10,.07,.26,d*.27); }" }), NN); nat.frustumCulled = false; nat.position.y = 0.009; o.scale.setScalar(0); o.updateMatrix(); for (let i = 0; i < n; i++) mesh.setMatrixAt(i, o.matrix); for (let i = 0; i < NN; i++) nat.setMatrixAt(i, o.matrix);
  const plek = (x: number, z: number, r: number) => { o.position.set(x, 0, z); o.quaternion.identity(); o.scale.setScalar(r); o.updateMatrix(); nat.setMatrixAt(wn, o.matrix); natA.setXY(wn, 1, Math.random() * 6.3); wn = (wn + 1) % NN; nat.instanceMatrix.needsUpdate = true; };
  return { mesh, nat, plek,
    spat(x: number, y: number, z: number, vx: number, vy: number, vz: number, r: number) { const i = w * 7; P.set([x, y, z, vx, vy, vz, r], i); w = (w + 1) % n; leeft = 4; },
    stap(dt: number, raakWater: (x: number, z: number, r: number) => void) {
      if (leeft > 0) { leeft -= dt; for (let i = 0; i < n; i++) { const q = i * 7; if (!P[q + 6]) continue; P[q + 4] -= 24 * dt; for (let k = 0; k < 3; k++) P[q + k] += P[q + 3 + k] * dt; const x = P[q], z = P[q + 2], soort = grondHoogte(x, z);
          if (P[q + 4] < 0 && P[q + 1] < (soort === "water" ? 2 : 0.02)) { if (soort === "tegel") plek(x, z, P[q + 6] * (2.6 + Math.random() * 2.6)); else raakWater(x, z, P[q + 6]); P[q + 6] = 0; }
          rv.set(P[q + 3], P[q + 4], P[q + 5]); const v = rv.length(); o.position.set(x, P[q + 1], z); o.quaternion.setFromUnitVectors(op, rv.multiplyScalar(1 / (v || 1))); o.scale.set(P[q + 6], P[q + 6] * (1 + Math.min(0.9, v * 0.05)), P[q + 6]); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); } mesh.instanceMatrix.needsUpdate = true; }
      for (let i = 0; i < NN; i++) { const s = natA.getX(i); if (s > 0) natA.setX(i, Math.max(0, s - dt * 0.085)); } natA.needsUpdate = true;
    } };
}
