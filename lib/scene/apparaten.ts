import * as THREE from "three";
import { beeld, lak, metaal, ruit, schermMateriaal } from "./materials";

export function rondVlak(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
export function plak(w: number, h: number, r: number, d: number, bevel = 0.02, seg = 5) {
  const g = new THREE.ExtrudeGeometry(rondVlak(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), {
    depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: 20,
  });
  g.translate(0, 0, -d / 2 + bevel);
  return g;
}
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, schaduw = true) => {
  const o = new THREE.Mesh(g, m); o.castShadow = schaduw; return o;
};

export type Scherm = THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
export type Telefoon = { groep: THREE.Group; scherm: Scherm; kast: THREE.Group; voor: THREE.Group };

export function telefoon(beeldNaam: string, kleur: number, android = false): Telefoon {
  const sh = android ? 3.0 : 3.1, sw = android ? 1.5 : sh * (1320 / 2868);
  const w = sw + 0.12, h = sh + 0.12, r = android ? 0.17 : 0.27, d = 0.17;
  const groep = new THREE.Group(), kast = new THREE.Group(), voor = new THREE.Group();
  groep.add(kast, voor);
  kast.add(mesh(plak(w, h, r, d, 0.035, 6), metaal(kleur)));
  const rug = mesh(plak(w - 0.05, h - 0.05, r - 0.025, 0.03, 0.01), lak(kleur, { roughness: 0.5, clearcoat: 0.5 }), false);
  rug.position.z = -d / 2; kast.add(rug);
  const knop = metaal(kleur);
  const zij = (x: number, y: number, l: number) => {
    const k = mesh(new THREE.CapsuleGeometry(0.022, l, 4, 8), knop, false); k.position.set(x, y, 0); kast.add(k);
  };
  zij(w / 2, 0.55, 0.34);
  if (!android) { zij(-w / 2, 0.95, 0.12); zij(-w / 2, 0.62, 0.22); zij(-w / 2, 0.28, 0.22); }
  const eiland = mesh(plak(0.72, 0.74, 0.2, 0.08, 0.03), lak(kleur, { roughness: 0.2 }), false);
  eiland.position.set(w / 2 - 0.45, h / 2 - 0.47, -d / 2 - 0.04); kast.add(eiland);
  const zwart = lak(0x05070c, { roughness: 0.05 });
  for (const [x, y] of [[0.17, 0.17], [0.17, -0.17], [-0.15, 0]]) {
    const ring = mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.07, 40), metaal(kleur), false);
    const lens = mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.08, 40), zwart, false);
    for (const o of [ring, lens]) { o.rotation.x = Math.PI / 2; o.position.set(eiland.position.x + x, eiland.position.y + y, -d / 2 - 0.1); kast.add(o); }
  }
  const glas = mesh(plak(w - 0.045, h - 0.045, r - 0.02, 0.03, 0.01), lak(0x030406, { roughness: 0.12 }), false);
  glas.position.z = d / 2 - 0.008; voor.add(glas);
  const scherm = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), schermMateriaal(beeldNaam, sw, sh, r - 0.06));
  scherm.position.z = d / 2 + 0.0095; voor.add(scherm);
  if (android) {
    const cam = mesh(new THREE.CircleGeometry(0.035, 24), new THREE.MeshBasicMaterial({ color: 0, clippingPlanes: ruit }), false);
    cam.position.set(0, sh / 2 - 0.085, d / 2 + 0.012); voor.add(cam);
  }
  return { groep, scherm, kast, voor };
}

export function horloge(naam: string) {
  const groep = new THREE.Group();
  const w = 1.32, h = 1.56;
  groep.add(mesh(plak(w, h, 0.42, 0.42, 0.13, 10), metaal(0x2b2f36)));
  const glas = mesh(plak(w - 0.1, h - 0.1, 0.38, 0.1, 0.045, 8), lak(0x020304, { roughness: 0.04 }), false);
  glas.position.z = 0.19; groep.add(glas);
  const sw = 1.1, sh = sw * (496 / 416);
  const scherm: Scherm = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), schermMateriaal(naam, sw, sh, 0.25));
  scherm.position.z = 0.2425; groep.add(scherm);
  const kroon = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 40), metaal(0x50555e));
  kroon.rotation.z = Math.PI / 2; kroon.position.set(w / 2 + 0.03, 0.3, 0.02); groep.add(kroon);
  const knop = mesh(new THREE.CapsuleGeometry(0.035, 0.34, 4, 10), metaal(0x2b2f36)); knop.position.set(w / 2, -0.25, 0.02); groep.add(knop);
  const band = lak(0x8ee67f, { roughness: 0.62, clearcoat: 0.15 });
  for (const kant of [1, -1]) {
    const g = new THREE.BoxGeometry(1, 1, 0.1, 8, 48, 1), p = g.attributes.position, R = 1.02;
    for (let i = 0; i < p.count; i++) {
      const s = p.getY(i) + 0.5, x = p.getX(i), z = p.getZ(i), hoek = s * 2.35;
      const breed = 1.02 - 0.2 * Math.min(1, s * 1.6), rand = 1 - Math.pow(Math.abs(x) * 2, 6) * 0.25;
      const rad = R + z * rand;
      p.setXYZ(i, x * breed, kant * (0.7 + Math.sin(hoek) * rad * 0.72), -R - 0.02 + Math.cos(hoek) * rad);
    }
    if (kant < 0) { const ix = g.index!; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } }
    g.computeVertexNormals(); groep.add(mesh(g, band));
  }
  return { groep, scherm };
}

export function laptop(naam: string, venster: number) {
  const groep = new THREE.Group(), W = 4.3, D = 2.95;
  const alu = metaal(0xdfe5ee, { roughness: 0.42, metalness: 0.55 });
  const onder = mesh(plak(W, D, 0.17, 0.12, 0.03), alu); onder.rotation.x = -Math.PI / 2; groep.add(onder);
  const bak = mesh(plak(W - 0.62, 1.42, 0.06, 0.012, 0.004), lak(0x10141b, { roughness: 0.6, clearcoat: 0 }), false);
  bak.rotation.x = -Math.PI / 2; bak.position.set(0, 0.058, -0.42); groep.add(bak);
  const rijen = [14, 14, 13, 12, 9], toets = plak(1, 1, 0.16, 0.24, 0.05, 2);
  const aantal = rijen.reduce((a, b) => a + b), toetsen = new THREE.InstancedMesh(toets, lak(0x1b212b, { roughness: 0.55, clearcoat: 0.2 }), aantal);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  let n = 0;
  rijen.forEach((c, rij) => {
    const tot = W - 0.72, breed = rij === 4 ? [1, 1, 1, 1.25, 5.4, 1.25, 1, 1, 1] : Array.from({ length: c }, (_, i) => (i === c - 1 ? 14.4 - (c - 1) * (rij > 1 ? 1 + (rij - 1) * 0.03 : 1) : rij > 1 ? 1 + (rij - 1) * 0.03 : 1));
    const som = breed.reduce((a, b) => a + b); let x = -tot / 2;
    breed.forEach((b) => {
      const w = (b / som) * tot;
      m.compose(new THREE.Vector3(x + w / 2, 0.066, -0.98 + rij * 0.275), q, new THREE.Vector3(w - 0.035, 0.235, 0.1)); toetsen.setMatrixAt(n++, m); x += w;
    });
  });
  groep.add(toetsen);
  const pad = mesh(plak(1.55, 0.92, 0.07, 0.01, 0.003), metaal(0xb8c2d0, { roughness: 0.3 }), false); pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.058, 0.86); groep.add(pad);
  const klep = new THREE.Group(); klep.position.set(0, 0.07, -D / 2 + 0.05); groep.add(klep);
  const H = 2.8, dek = mesh(plak(W, H, 0.17, 0.07, 0.025), alu); dek.position.set(0, H / 2, -0.02); klep.add(dek);
  const lijst = mesh(plak(W - 0.04, H - 0.04, 0.15, 0.02, 0.006), lak(0x04060a, { roughness: 0.15 }), false); lijst.position.set(0, H / 2, 0.012); klep.add(lijst);
  const sw = W - 0.2, sh = sw * 0.625;
  const scherm: Scherm = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), schermMateriaal(naam, sw, sh, 0.07, { venster, glans: 0.07 }));
  scherm.position.set(0, H / 2 + 0.02, 0.025); klep.add(scherm);
  return { groep, klep, scherm };
}

/** Paneel met tekst, op een canvas getekend: de code- en gegevenslaag in de uitklaptelefoon. */
export function tekstPaneel(w: number, h: number, r: number, teken: (c: CanvasRenderingContext2D, b: number, h: number) => void) {
  const c = document.createElement("canvas"); c.width = 760; c.height = Math.round((760 * h) / w);
  teken(c.getContext("2d")!, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  const m = schermMateriaal("steps-leeg", w, h, r, { glans: 0.06 }); m.uniforms.a.value = t; m.uniforms.b.value = t;
  const groep = new THREE.Group();
  const rug = mesh(plak(w, h, r, 0.04, 0.012), lak(0x0d2f66, { roughness: 0.4 })); rug.position.z = -0.024; groep.add(rug, new THREE.Mesh(new THREE.PlaneGeometry(w, h), m));
  return groep;
}

/** Losse stukken uit het echte schermbeeld (coördinaten in een beeld van 500 breed). */
export function schermStuk(naam: string, [x0, y0, x1, y1]: number[], sw: number, sh: number, dikte = 0.05, r = 0.08) {
  const k = sw / 500, w = (x1 - x0) * k, h = (y1 - y0) * k, g = new THREE.Group();
  const t = beeld(naam);
  const kaart = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
    clipping: true, clippingPlanes: ruit, transparent: true, uniforms: { t: { value: t } },
    vertexShader: `#include <clipping_planes_pars_vertex>
      varying vec2 vUv; void main(){ vUv=uv; vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;
      #include <clipping_planes_vertex>
      }`,
    fragmentShader: `#include <clipping_planes_pars_fragment>
      uniform sampler2D t; varying vec2 vUv; void main(){
      #include <clipping_planes_fragment>
      gl_FragColor=texture2D(t,vUv); if(gl_FragColor.a<.02) discard; }`,
  }));
  kaart.position.z = dikte / 2 + 0.002;
  const rug = mesh(plak(w * 0.996, h * 0.99, Math.min(r, h / 2 - 0.001), dikte, 0.012), lak(0xe6edfa, { roughness: 0.35 }));
  g.add(rug, kaart);
  g.position.set(((x0 + x1) / 2 - 250) * k, sh / 2 - ((y0 + y1) / 2) * k, 0);
  g.userData.rug = rug;
  return g;
}
