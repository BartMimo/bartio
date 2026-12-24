import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { laadLetters } from "./print";
import { BAL, LADE_SCHAAL, TEE, ladePlek, letterMat, maakBal, maakDoos, maakGras, maakTee, studio } from "./model";
import { series } from "./series";

/** Maakt de productfoto's uit de 3D-modellen. Niet gebruikt door de site zelf; zie bartio.md voor hoe je ze opnieuw maakt. */
export async function maakFotos(bewaar: (naam: string, beeld: Blob) => Promise<unknown>) {
  await laadLetters(); const font = await new FontLoader().loadAsync("/prik/rammetto.json");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const env = studio(renderer);
  const schiet = async (naam: string, b: number, h: number, kleur: string | null, bouw: (s: THREE.Scene) => void, van: [number, number, number], naar: [number, number, number], fov = 24) => {
    const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, b / h, 0.5, 90); s.environment = env; s.environmentIntensity = 0.8;
    const zon = new THREE.DirectionalLight(0xfff4e2, 2.7); zon.position.set(-7, 16, 9); zon.castShadow = true; zon.shadow.mapSize.set(4096, 4096); Object.assign(zon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); zon.shadow.radius = 5; zon.shadow.normalBias = 0.03; zon.shadow.bias = -0.0004; s.add(zon);
    bouw(s); cam.position.set(...van); cam.lookAt(...naar); renderer.setPixelRatio(1); renderer.setSize(b, h); renderer.setClearColor(0, 0); renderer.render(s, cam);
    const c = document.createElement("canvas"); c.width = b; c.height = h; const x = c.getContext("2d")!; if (kleur) { x.fillStyle = kleur; x.fillRect(0, 0, b, h); } x.drawImage(renderer.domElement, 0, 0);
    await bewaar(naam, await new Promise<Blob>((r) => c.toBlob((z) => r(z!), "image/png")));
  };
  const vloer = (s: THREE.Scene, y = 0) => { const v = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: 0x06301f, opacity: 0.24 })); v.position.y = y; v.receiveShadow = true; s.add(v); };
  const ligt = (s: THREE.Scene, k: number, x: number, z: number, d: number) => { const g = new THREE.Group(), t = maakTee(series[k]); t.rotation.z = -Math.PI / 2 + 0.085; t.position.set(-1.5, 0.05, 0); t.rotation.order = "YXZ"; g.add(t); g.position.set(x, 0.0, z); g.rotation.y = d; t.position.y = 0.16; s.add(g); };
  const vulLade = (d: ReturnType<typeof maakDoos>, keus: (k: number) => number, uit: number) => { d.lade.position.x = uit; for (let k = 0; k < 12; k++) { const t = maakTee(series[keus(k)]); t.scale.setScalar(LADE_SCHAAL); ladePlek(k, d.bodem, t.position); t.rotation.x = ((k % 2 ? -1 : 1) * Math.PI) / 2; d.lade.add(t); } };
  for (const [i, z] of series.entries()) {
    await schiet(z.id, 1200, 1200, z.kamer, (s) => { vloer(s); const d = maakDoos(z); vulLade(d, () => i, 2.2); d.groep.rotation.y = 0.32; d.groep.position.set(-1.15, 0, -0.5); s.add(d.groep); ligt(s, i, -1.7, 2.75, 0.25); ligt(s, i, 1.5, 3.1, -0.5); }, [1.2, 16.6, 16], [0, 0.1, 0.6]);
    await schiet(`${z.id}-gras`, 1200, 1200, z.kamer, (s) => { const g = maakGras(5.6, 4.4, 1.7, false, 1.2, 0.34), t = maakTee(z), b = maakBal(); t.position.y = -0.75; t.rotation.y = 0.5; b.position.y = TEE - 0.75 + BAL - 0.12; s.add(g, t, b); vloer(s, -1.82); }, [4, 4.4, 15.5], [0, 0.95, 0]);
    await schiet(`${z.id}-los`, 200, 400, null, (s) => { const t = maakTee(z); t.rotation.set(0.12, 0.4, -0.14); t.position.set(-0.2, -1.5, 0); s.add(t); }, [0, 0.6, 9], [0, 0, 0], 20);
  }
  await schiet("mix", 1200, 1200, "#ffe3b8", (s) => { vloer(s); const d = maakDoos(null); d.teken([3, 1, 0, 4], "Joost"); vulLade(d, (k) => [3, 1, 0, 4][Math.floor(k / 3)], 2.6); d.groep.rotation.y = 0.32; d.groep.position.set(-1.3, 0, -0.5); s.add(d.groep); ligt(s, 3, -1.7, 2.75, 0.25); ligt(s, 1, 1.5, 3.1, -0.5); }, [1.2, 16.6, 16], [0, 0.1, 0.6]);
  const woord = (s: THREE.Scene) => {
    const EM = 4.1, gl = font.data.glyphs as unknown as Record<string, { ha: number }>, eh = (c: string) => (gl[c].ha / font.data.resolution) * EM; s.add(maakGras(12.6, 3.4, 1.9, false, 0.7, 0.34)); vloer(s, -2.02); let x = -(eh("p") + eh("r") + 1.62 + eh("k")) / 2; const m = letterMat(series[0].a);
    for (const c of "prik") { if (c === "i") { const t = maakTee(series[0]), b = maakBal(); t.scale.set(1.75, 1.22, 1.75); t.position.set(x + 0.76, 2.42 - 3.66, 1.7); t.rotation.y = 0.6; b.scale.setScalar(0.88); b.position.set(x + 0.76, 2.42 + BAL * 0.88 - 0.16, 1.7); s.add(t, b); x += 1.62; continue; }
      const o = new THREE.Mesh(new THREE.ExtrudeGeometry(font.generateShapes(c, EM), { depth: 0.9, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.1, bevelSegments: 5, curveSegments: 14 }), m); o.position.set(x, 0, 1.25); o.castShadow = o.receiveShadow = true; s.add(o); x += eh(c); }
  };
  await schiet("held", 1600, 900, series[0].kamer, woord, [1.5, 2.8, 21], [0, 1, 0]);
  await schiet("deelbeeld", 1200, 630, series[0].kamer, woord, [1.5, 2.8, 19], [0, 1.05, 0]);
  await schiet("icoon", 256, 256, series[0].kamer, (s) => { const t = maakTee(series[0]), b = maakBal(); t.scale.set(1.9, 1, 1.9); t.position.y = -2.3; b.position.y = 1.5; b.scale.setScalar(1.15); s.add(t, b); }, [0, 0.6, 14], [0, 0, 0], 20);
}
