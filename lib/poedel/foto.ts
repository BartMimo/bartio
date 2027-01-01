import * as THREE from "three";
import { studio } from "@/lib/schenk/toneel";
import { KLEUR, bad } from "./badjes";
import { bouwBad } from "./kijker";
import { LAMPEN, U, ZON, laadPrint, laadVormen, maakBad, maakTerras, maakWater, opDrijflaag, vinyl } from "./model";

/** Maakt de productfoto's uit de 3D-modellen. De site zelf gebruikt dit niet; zie bartio.md. */
export async function maakFotos(bewaar: (naam: string, b: Blob) => Promise<unknown>) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.04; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; const env = studio(r, "#a9c6dd", LAMPEN);
  const schiet = async (naam: string, b: number, h: number, s: THREE.Scene, c: THREE.Camera, schaduw?: (s: THREE.Scene) => void) => {
    const zon = new THREE.DirectionalLight(0xfff0d6, 3.1); zon.position.copy(ZON).multiplyScalar(34); zon.castShadow = true; zon.shadow.mapSize.set(4096, 4096); Object.assign(zon.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 70 }); zon.shadow.radius = 2.5; zon.shadow.normalBias = 0.04; zon.shadow.bias = -0.0005;
    s.environment = env; s.environmentIntensity = 0.72; s.add(zon, new THREE.HemisphereLight(0xdcefff, 0xffd9c9, 0.7)); r.setPixelRatio(1); r.setSize(b, h); r.setClearColor(0, 0); schaduw?.(s); r.render(s, c); await bewaar(naam, await new Promise<Blob>((k) => r.domElement.toBlob((z) => k(z!), "image/png")));
  };
  { const { g, m, w } = await bouwBad(), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1000 / 760, 0.5, 120); g.rotation.y = -0.42; w.u.tijd.value = 3; s.add(g); const a = m.ax * 4.7; c.position.set(0, a * 0.5, a * 0.9); c.lookAt(0, m.H * 0.36, 0); await schiet("bad", 1400, 1064, s, c, (x) => w.schaduw(r, x)); }
  { const { g, m, w } = await bouwBad(), s = new THREE.Scene(), c = new THREE.OrthographicCamera(-m.ax, m.ax, m.az, -m.az, 1, 60); w.u.tijd.value = 2; c.position.set(0, 30, 0); c.up.set(0, 0, -1); c.lookAt(0, 0, 0); s.add(g); await schiet("boven", 900, Math.round((900 * bad.d) / bad.b), s, c, (x) => w.schaduw(r, x)); }
  const print = await laadPrint(), LK = [KLEUR.rood, KLEUR.geel, KLEUR.roze];
  const v = await laadVormen();
  const held = (woord: string, sch: number) => { const s = new THREE.Scene(), G = new THREE.Color(KLEUR.grond), m = maakBad(bad, print), w = maakWater(m), t = maakTerras(G); s.background = G; t.u.mid.value.set(0, 0, 16); s.add(m.groep, t.groep); w.u.tijd.value = 5; w.golven.duw(-2, 1.6, 0.8, -5); w.golven.duw(3, -1, 0.7, -5); for (let i = 0; i < 26; i++) w.golven.stap(0.0167);
    const l = [...woord].map((x) => v[x].info), br = l.reduce((n, i) => n + (i.hi[0] - i.lo[0] + 0.1) * sch, -0.1 * sch); let x = -br / 2; [...woord].forEach((q, i) => { const o = new THREE.Mesh(v[q].geo, vinyl(LK[i % 3])), b = (l[i].hi[0] - l[i].lo[0]) * sch; o.scale.setScalar(l[i].maat * sch); o.position.set(x + b / 2, 0.05 + bad.water * U - 0.1, -(l[i].y - 0.64) * sch + 0.15); o.rotation.y = [0.04, -0.05, 0.03, -0.04, 0.06, -0.03][i]; x += b + 0.1 * sch; s.add(opDrijflaag(o)); }); return { s, w }; };
  for (const [n, b, h, px, py, pz, fov] of [["held", 1800, 1000, 0, 21, 11.5, 30], ["deelbeeld", 1200, 630, 0, 18, 9.5, 30]] as const) { const { s, w } = held("poedel", 1.36), c = new THREE.PerspectiveCamera(fov, b / h, 0.5, 200); c.position.set(px, py, pz); c.lookAt(0, 0.6, 0.2); await schiet(n, b, h, s, c, (x) => w.schaduw(r, x)); }
  const s = new THREE.Scene(), p = new THREE.Mesh(v.p.geo, vinyl(KLEUR.rood)), c = new THREE.PerspectiveCamera(24, 1, 0.5, 50); p.scale.setScalar(v.p.info.maat); s.add(p); c.position.set(0, 4.9, 0.9); c.lookAt(0, 0, 0); await schiet("icoon", 256, 256, s, c);
}
