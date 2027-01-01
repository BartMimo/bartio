import * as THREE from "three";
import { studio } from "@/lib/schenk/toneel";
import { KLEUR, bad } from "./badjes";
import { bouwBad } from "./kijker";
import { LAMPEN, ZON, laadVormen, vinyl } from "./model";

/** Maakt de productfoto's uit de 3D-modellen. De site zelf gebruikt dit niet; held, plons, avond en gras zijn schermafdrukken van de site. Zie bartio.md. */
export async function maakFotos(bewaar: (naam: string, b: Blob) => Promise<unknown>) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.04; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; const env = studio(r, "#a9c6dd", LAMPEN);
  const schiet = async (naam: string, b: number, h: number, s: THREE.Scene, c: THREE.Camera, schaduw?: (s: THREE.Scene) => void) => {
    const zon = new THREE.DirectionalLight(0xfff0d6, 3.1); zon.position.copy(ZON).multiplyScalar(34); zon.castShadow = true; zon.shadow.mapSize.set(4096, 4096); Object.assign(zon.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 70 }); zon.shadow.radius = 2.5; zon.shadow.normalBias = 0.04; zon.shadow.bias = -0.0005;
    s.environment = env; s.environmentIntensity = 0.72; s.add(zon, new THREE.HemisphereLight(0xdcefff, 0xffd9c9, 0.7)); r.setPixelRatio(1); r.setSize(b, h); r.setClearColor(0, 0); schaduw?.(s); r.render(s, c); await bewaar(naam, await new Promise<Blob>((k) => r.domElement.toBlob((z) => k(z!), "image/png")));
  };
  { const { g, m, w } = await bouwBad(), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1000 / 760, 0.5, 120); g.rotation.y = -0.42; w.u.tijd.value = 3; s.add(g); const a = m.ax * 4.7; c.position.set(0, a * 0.5, a * 0.9); c.lookAt(0, m.H * 0.36, 0); await schiet("bad", 1400, 1064, s, c, (x) => w.schaduw(r, x)); }
  { const { g, m, w } = await bouwBad(), s = new THREE.Scene(), c = new THREE.OrthographicCamera(-m.ax, m.ax, m.az, -m.az, 1, 60); w.u.tijd.value = 2; c.position.set(0, 30, 0); c.up.set(0, 0, -1); c.lookAt(0, 0, 0); s.add(g); await schiet("boven", 900, Math.round((900 * bad.d) / bad.b), s, c, (x) => w.schaduw(r, x)); }
  const v = await laadVormen();
  const s = new THREE.Scene(), p = new THREE.Mesh(v.p.geo, vinyl(KLEUR.rood)), c = new THREE.PerspectiveCamera(24, 1, 0.5, 50); p.scale.setScalar(v.p.info.maat); s.add(p); c.position.set(0, 4.9, 0.9); c.lookAt(0, 0, 0); await schiet("icoon", 256, 256, s, c);
}
