import * as THREE from "three";
import { FontLoader, type Font } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { lak } from "./materials";

export const laadFont = () => new Promise<Font>((ok, fout) => new FontLoader().load("/3d/commissioner.json", ok, undefined, fout));

type Letter = {
  mesh: THREE.Mesh; thuis: THREE.Vector3; pos: THREE.Vector3; snel: THREE.Vector3;
  rot: THREE.Vector3; draai: THREE.Vector3; wacht: number; onder: number;
};

/** Een woord van losse 3D-letters met veren: ze vallen, stuiteren, wijken voor de muis en komen terug. */
export class Woord {
  groep = new THREE.Group();
  letters: Letter[] = [];
  breedte = 0;
  tekst = "";
  private cache = new Map<string, { g: THREE.BufferGeometry; b: number; mid: THREE.Vector3 } | null>();
  private mat = lak(0xffffff, { roughness: 0.3, emissive: 0xfff3e0, emissiveIntensity: 0.34, envMapIntensity: 1.2 });

  constructor(private font: Font, private kap = 1.4) {}

  private teken(c: string) {
    if (!this.cache.has(c)) {
      const data = this.font.data as unknown as { glyphs: Record<string, { ha: number }>; resolution: number };
      const glief = data.glyphs[c];
      const em = this.kap / 0.713;
      if (!glief) this.cache.set(c, null);
      else {
        const g = new TextGeometry(c, { font: this.font, size: em, depth: this.kap * 0.24, curveSegments: 10, bevelEnabled: true, bevelSize: this.kap * 0.018, bevelThickness: this.kap * 0.03, bevelOffset: -this.kap * 0.004, bevelSegments: 5 });
        g.computeBoundingBox();
        const mid = new THREE.Vector3();
        if (c.trim()) { g.boundingBox!.getCenter(mid); g.translate(-mid.x, -mid.y, -mid.z); }
        this.cache.set(c, { g, b: (glief.ha / data.resolution) * em, mid });
      }
    }
    return this.cache.get(c);
  }

  /** Zet een nieuwe tekst. Letters die al goed staan blijven staan, nieuwe vallen erin. */
  zet(tekst: string, val = true) {
    if (tekst === this.tekst) return;
    const tekens = [...tekst].filter((c) => this.teken(c));
    let breed = 0; const plek: number[] = [];
    for (const c of tekens) { plek.push(breed); breed += this.teken(c)!.b * 0.985; }
    this.breedte = breed;
    const oud = this.letters; this.letters = [];
    tekens.forEach((c, i) => {
      const { g, mid } = this.teken(c)!;
      const thuis = new THREE.Vector3(plek[i] + mid.x - breed / 2, mid.y - this.kap / 2, 0);
      const onder = g.boundingBox ? (g.boundingBox.max.y - g.boundingBox.min.y) / 2 : 0;
      let l = oud[i];
      if (l && l.mesh.geometry === g) { l.thuis = thuis; delete oud[i]; }
      else {
        const mesh = new THREE.Mesh(g, this.mat); mesh.castShadow = mesh.receiveShadow = true;
        this.groep.add(mesh);
        l = {
          mesh, thuis, onder, pos: thuis.clone(), snel: new THREE.Vector3(), rot: new THREE.Vector3(), draai: new THREE.Vector3(),
          wacht: val ? (oud.length ? 0 : i * 0.075) : 0,
        };
        if (val) { l.pos.y += 3.4; l.rot.set(0.5 - Math.random(), 0.6 - Math.random() * 1.2, (0.5 - Math.random()) * 0.9); }
      }
      this.letters.push(l);
    });
    oud.forEach((l) => l && this.groep.remove(l.mesh));
    this.tekst = tekst;
  }

  /** Opnieuw laten vallen. */
  val() {
    this.letters.forEach((l, i) => { l.pos.copy(l.thuis); l.pos.y += 3.6; l.snel.set(0, 0, 0); l.wacht = i * 0.075; l.rot.set(0.4, Math.random() - 0.5, (Math.random() - 0.5) * 0.9); });
  }

  knal(p: THREE.Vector3, kracht = 1) {
    for (const l of this.letters) {
      const d = l.pos.clone().sub(p); const a = kracht * 9 / (0.7 + d.lengthSq());
      d.z = 0; d.normalize();
      l.snel.x += d.x * a * 0.55; l.snel.y += Math.abs(d.y) * a * 0.4 + a * 0.6; l.snel.z += a * 0.75 * (0.4 + Math.random() * 0.6);
      l.draai.x -= a * (0.6 + Math.random()); l.draai.y += d.x * a * 0.9; l.draai.z -= d.x * a * 0.6;
    }
  }

  stap(dt: number, muis: THREE.Vector3 | null, muisSnel: THREE.Vector2) {
    const n = Math.max(1, Math.ceil(dt / 0.009)), h = Math.min(dt, 0.05) / n;
    for (let s = 0; s < n; s++) for (const l of this.letters) {
      if (l.wacht > 0) { l.wacht -= h; continue; }
      const k = 62, c = 7.2;
      l.snel.x += ((l.thuis.x - l.pos.x) * k - l.snel.x * c) * h;
      l.snel.y += (Math.max(-26, (l.thuis.y - l.pos.y) * k) - l.snel.y * c * 0.7) * h;
      l.snel.z += ((l.thuis.z - l.pos.z) * k * 0.7 - l.snel.z * c) * h;
      l.draai.x += (-l.rot.x * 58 - l.draai.x * 6) * h; l.draai.y += (-l.rot.y * 58 - l.draai.y * 6) * h; l.draai.z += (-l.rot.z * 58 - l.draai.z * 6) * h;
      if (muis) {
        const dx = l.pos.x - muis.x, dy = l.pos.y - muis.y, d2 = dx * dx + dy * dy, R = this.kap * 0.95;
        if (d2 < R * R) {
          const f = 1 - Math.sqrt(d2) / R;
          l.snel.z -= f * 34 * h; l.snel.x += (dx * 16 + muisSnel.x * 5) * f * h;
          l.draai.y += (muisSnel.x * 7 - dx * 26) * f * h; l.draai.x += (-muisSnel.y * 7 + dy * 26) * f * h;
        }
      }
      l.pos.addScaledVector(l.snel, h); l.rot.addScaledVector(l.draai, h);
      const vloer = -this.kap / 2 + l.onder * Math.max(0.55, Math.abs(Math.cos(l.rot.z)));
      if (l.pos.y < Math.min(vloer, l.thuis.y)) { l.pos.y = Math.min(vloer, l.thuis.y); if (l.snel.y < -0.4) { l.draai.z += (Math.random() - 0.5) * 2; l.snel.y *= -0.36; } }
    }
    for (const l of this.letters) { l.mesh.position.copy(l.pos); l.mesh.rotation.set(l.rot.x, l.rot.y, l.rot.z); }
  }
}
