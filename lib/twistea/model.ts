import * as THREE from "three";
import { smaken, type Smaak } from "./smaken";
import { HOOG, KAP, dekselMateriaal, kapMateriaal, kokerMateriaal, logoIn, theeMateriaal } from "./label";

/** Maten in eenheden van één kokerbreedte, opgemeten van de productfoto's. */
export const R = 1.16, STAP = Math.PI / 3, KNOP_Y = 3.0, TUIT_Y = 1.92, VLOER = 0.34;
export const BUIS = { onder: 3.42, boven: 5.62 }, KOKER_Y = 3.8;

export const zwart = new THREE.MeshPhysicalMaterial({ color: 0x1b1b1d, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.45 });
const band = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.95, side: THREE.DoubleSide });
export const staal = new THREE.MeshStandardMaterial({ color: 0xd9d6d2, metalness: 1, roughness: 0.2, side: THREE.DoubleSide });

/** Glas zonder dure lichtbreking: alleen de weerspiegeling telt op bij wat erachter zit. */
export const glas = new THREE.MeshPhysicalMaterial({
  color: 0x000000, roughness: 0.04, metalness: 0, ior: 1.6, specularIntensity: 1, envMapIntensity: 0.7, opacity: 0.62, transparent: true,
  blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
});

const buisGlas = glas.clone(); buisGlas.opacity = 0.3;

const draai = (p: [number, number][], mat: THREE.Material, n = 72) => {
  const m = new THREE.Mesh(new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n), mat);
  m.castShadow = m.receiveShadow = true; return m;
};
const boog = (cx: number, cy: number, r: number, van: number, tot: number, n = 6): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = van + ((tot - van) * i) / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

function achthoek(r: number, d: number, schuin: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: schuin, bevelThickness: schuin, bevelSegments: 3 });
}

/* ---------- losse thee ---------- */
const kruimel = new THREE.IcosahedronGeometry(1, 0);
export const theeStukMat = new THREE.MeshStandardMaterial({ roughness: 0.82, flatShading: true });
export function gooi(n: number) {
  const m = new THREE.InstancedMesh(kruimel, theeStukMat, n);
  m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
  m.frustumCulled = false; return m;
}
export type Maten = THREE.Vector3[];
/** Geeft elk stukje een kleur en vorm uit de mix van een smaak. */
export function meng(m: THREE.InstancedMesh, s: Smaak, maten: Maten, schaal = 1) {
  const som = s.mix.reduce((a, x) => a + x[1], 0), k = new THREE.Color();
  let zaad = 13; const r = () => ((zaad = (zaad * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < m.count; i++) {
    let w = r() * som, x = s.mix[0]; for (const y of s.mix) { x = y; if ((w -= y[1]) <= 0) break; }
    k.set(x[0]).multiplyScalar(0.8 + r() * 0.45); m.setColorAt(i, k);
    const g = schaal * (0.75 + r() * 0.6);
    const [a, b, c] = x[2] === "naald" ? [0.075, 0.011, 0.011] : x[2] === "blad" ? [0.058, 0.034, 0.007] : [0.042, 0.034, 0.026];
    (maten[i] ??= new THREE.Vector3()).set(a * g, b * g, c * g);
  }
  m.instanceColor!.needsUpdate = true;
}

/* ---------- koker ---------- */
export type Kleding = { koker: THREE.Material; kap: THREE.Material; deksel: THREE.Material; rand: THREE.Material; kern: THREE.Material };
export function maakKleding(): Kleding[] {
  return smaken.map((s) => ({
    koker: kokerMateriaal(s), kap: kapMateriaal(s), deksel: dekselMateriaal(s), kern: theeMateriaal(s),
    rand: new THREE.MeshStandardMaterial({ color: s.koker, roughness: 0.7 }),
  }));
}
const kokerGeo = new THREE.CylinderGeometry(0.5, 0.5, HOOG, 96, 1, true).translate(0, HOOG / 2, 0).rotateY(Math.PI);
const randGeo = new THREE.TorusGeometry(0.483, 0.019, 12, 96).rotateX(Math.PI / 2);
const dekselGeo = new THREE.CircleGeometry(0.47, 64).rotateX(-Math.PI / 2);
const kapGeo = new THREE.CylinderGeometry(0.5, 0.5, KAP, 96, 1, true).translate(0, KAP / 2, 0).rotateY(Math.PI);

/** De bovenkant van de koker, die over de houder schuift. Nulpunt = onderrand. */
export class Koker {
  groep = new THREE.Group(); smaak = -1;
  private zij = new THREE.Mesh(kokerGeo); private randen = [0, 1].map(() => new THREE.Mesh(randGeo)); private deksel = new THREE.Mesh(dekselGeo);
  constructor(private kast: Kleding[]) {
    this.randen[0].position.y = HOOG; this.randen[1].position.y = 0.004; this.deksel.position.y = HOOG - 0.045;
    this.groep.add(this.zij, ...this.randen, this.deksel);
    this.groep.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
  }
  trek(i: number) {
    if (i === this.smaak) return; this.smaak = i; const k = this.kast[i];
    this.zij.material = k.koker; this.deksel.material = k.deksel; this.randen.forEach((r) => (r.material = k.rand));
  }
}

/** De onderkant van een volle koker, met de binnenbus waar de thee in zit. */
export function onderkant(k: Kleding) {
  const g = new THREE.Group(), kap = new THREE.Mesh(kapGeo, k.kap), rand = new THREE.Mesh(randGeo, k.rand), bodem = new THREE.Mesh(dekselGeo, k.rand);
  rand.position.y = 0.01; bodem.rotation.x = Math.PI; bodem.position.y = 0.02;
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.455, 0.455, 1.75, 64, 1, true).translate(0, 0.9, 0), new THREE.MeshStandardMaterial({ color: 0xd9c4a5, roughness: 0.85, side: THREE.DoubleSide }));
  const thee = new THREE.Mesh(new THREE.CircleGeometry(0.45, 48).rotateX(-Math.PI / 2), k.kern); thee.position.y = 1.5;
  g.add(kap, rand, bodem, bus, thee); g.traverse((o) => { o.castShadow = true; });
  return { groep: g, thee };
}

/* ---------- de Display ---------- */
export type Arm = { groep: THREE.Group; knop: THREE.Group; koker: Koker; kern: THREE.Mesh; strook: THREE.InstancedMesh; maten: Maten; smaak: number };

export function maakDisplay(kast: Kleding[]) {
  const vast = new THREE.Group(), draaier = new THREE.Group(); vast.add(draaier);
  vast.add(draai([[0, 0], [1.84, 0], ...boog(1.84, 0.06, 0.06, -Math.PI / 2, 0), ...boog(1.8, VLOER - 0.1, 0.1, 0, Math.PI / 2), [0, VLOER]], zwart, 128));
  draaier.add(draai([[0.27, VLOER], [0.27, 5.7], [0.31, 5.72], [0.31, 5.98], [0.27, 6.02], [0, 6.02]], zwart, 48));
  // Lus om hem op te tillen
  const punten = Array.from({ length: 41 }, (_, i) => { const t = (i / 40) * Math.PI * 2 - Math.PI / 2; return new THREE.Vector2(Math.cos(t) * 0.17 * (1 + 0.45 * Math.sin(t)), 6.45 + Math.sin(t) * 0.46); });
  const pos: number[] = [], idx: number[] = [];
  punten.forEach((p, i) => { pos.push(p.x, p.y, -0.13, p.x, p.y, 0.13); if (i) { const a = i * 2; idx.push(a - 2, a - 1, a, a, a - 1, a + 1); } });
  const lus = new THREE.BufferGeometry(); lus.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); lus.setIndex(idx); lus.computeVertexNormals();
  const l = new THREE.Mesh(lus, band); l.castShadow = true; l.rotation.y = 0.5; draaier.add(l);

  const bekerP: [number, number][] = [[0.17, TUIT_Y + 0.3], [0.2, TUIT_Y], [0.27, TUIT_Y], [0.5, 2.55], [0.52, 2.62], [0.52, 3.36], ...boog(0.525, 3.4, 0.03, -Math.PI / 2, Math.PI / 2), [0.47, 3.43], [0.47, 3.3]];
  const beker = draai(bekerP, zwart).geometry, buis = new THREE.CylinderGeometry(0.465, 0.465, BUIS.boven - BUIS.onder, 64, 1, true).translate(0, (BUIS.boven + BUIS.onder) / 2, 0);
  const buisRand = new THREE.TorusGeometry(0.465, 0.013, 10, 64).rotateX(Math.PI / 2);
  const kernGeo = new THREE.CylinderGeometry(0.435, 0.435, 1, 48).translate(0, 0.5, 0);
  const knopGeo = achthoek(0.27, 0.13, 0.025), ringGeo = achthoek(0.19, 0.02, 0.012), steel = new THREE.CylinderGeometry(0.05, 0.05, 0.34, 16).rotateX(Math.PI / 2);
  const brug = new THREE.BoxGeometry(0.2, 0.7, 0.5);

  const armen: Arm[] = Array.from({ length: 6 }, (_, i) => {
    const hoek = new THREE.Group(), g = new THREE.Group(); hoek.rotation.y = i * STAP; g.position.z = R; hoek.add(g); draaier.add(hoek);
    const b = new THREE.Mesh(beker, zwart), br = new THREE.Mesh(brug, zwart); br.position.set(0, 2.95, -0.65);
    b.castShadow = b.receiveShadow = br.castShadow = true;
    const knop = new THREE.Group(), kn = new THREE.Mesh(knopGeo, zwart), ring = new THREE.Mesh(ringGeo, zwart), st = new THREE.Mesh(steel, staal);
    kn.position.z = 0.2; ring.position.z = 0.37; kn.castShadow = true; knop.add(kn, ring, st); knop.position.set(0, KNOP_Y, 0.52);
    const kern = new THREE.Mesh(kernGeo, kast[i].kern); kern.position.y = BUIS.onder; kern.receiveShadow = true;
    const strook = gooi(430), maten: Maten = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    meng(strook, smaken[i], maten, 1.15);
    for (let k = 0; k < 430; k++) {
      const a = Math.random() * 6.283; e.set((Math.random() - 0.5) * 0.7, a + Math.PI / 2 * 0 + (Math.random() - 0.5) * 0.6, Math.random() * 6.28);
      M.compose(new THREE.Vector3(Math.sin(a) * 0.437, BUIS.onder + 0.02 + Math.random() * 0.5, Math.cos(a) * 0.437), q.setFromEuler(e), maten[k]); strook.setMatrixAt(k, M);
    }
    const bg = new THREE.Mesh(buis, buisGlas), r1 = new THREE.Mesh(buisRand, glas); r1.position.y = BUIS.boven; bg.renderOrder = 3; r1.renderOrder = 3;
    const koker = new Koker(kast); koker.trek(i); koker.groep.position.y = KOKER_Y;
    g.add(b, br, knop, kern, strook, bg, r1, koker.groep);
    return { groep: g, knop, koker, kern, strook, maten, smaak: i };
  });
  return { vast, draaier, armen };
}

/* ---------- glas, zeefje en bakje ---------- */
export const GLAS = { r: 0.5, h: 1.32, bodem: 0.09 };
export function maakGlas() {
  const g = new THREE.Group();
  // Geribbeld theeglas: onderin loopt een krans van ribbels
  const geo = new THREE.LatheGeometry([[0, 0], [0.4, 0], [0.43, 0.03], [0.46, 0.2], [0.485, 0.5], [0.5, 0.75], [0.51, 1.0], [0.52, GLAS.h - 0.02], [0.51, GLAS.h], [0.49, GLAS.h - 0.02], [0.47, 0.75], [0.44, 0.2], [0.4, GLAS.bodem], [0, GLAS.bodem]].map(([x, y]) => new THREE.Vector2(x, y)), 144);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i), r = Math.hypot(x, z); if (r < 0.42) continue;
    const f = 1 + 0.014 * Math.cos(Math.atan2(z, x) * 24) * THREE.MathUtils.smoothstep(y, 0.02, 0.1) * (1 - THREE.MathUtils.smoothstep(y, 0.55, 0.62));
    p.setX(i, x * f); p.setZ(i, z * f);
  }
  geo.computeVertexNormals();
  const wand = new THREE.Mesh(geo, glas); wand.renderOrder = 6;
  const oor = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.49, 1.08], [0.72, 1.1], [0.86, 0.95], [0.84, 0.66], [0.68, 0.46], [0.48, 0.42]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 48, 0.05, 14), glas);
  oor.renderOrder = 6;
  const l = new THREE.CanvasTexture(logoIn("#1b1214", 320)); l.colorSpace = THREE.SRGBColorSpace;
  const merk = new THREE.Mesh(new THREE.CylinderGeometry(0.515, 0.515, 0.42, 24, 1, true, -0.41, 0.82), new THREE.MeshStandardMaterial({ map: l, transparent: true, roughness: 0.4, depthWrite: false }));
  merk.position.y = 0.86; merk.renderOrder = 7;
  // Schaduw van het glas op tafel
  const voet = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.6, 24), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); voet.position.y = 0.3; voet.castShadow = true;
  g.add(wand, oor, merk, voet);
  return g;
}

export function maakZeef() {
  const g = new THREE.Group(), c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!;
  x.fillStyle = "#fff"; x.fillRect(0, 0, 64, 64); x.fillStyle = "#000"; for (const [a, b] of [[16, 16], [48, 48]]) { x.beginPath(); x.arc(a, b, 9, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(44, 12); t.anisotropy = 8;
  const gaas = staal.clone(); gaas.alphaMap = t; gaas.transparent = true; gaas.depthWrite = false; gaas.alphaTest = 0.02;
  const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.33, 0.74, 64, 1, true).translate(0, -0.4, 0), gaas); wand.renderOrder = 4;
  const kraag = draai([[0.4, -0.06], [0.405, 0], [0.56, 0.02], [0.57, 0.035], [0.56, 0.05], [0.4, 0.035], [0.39, -0.06]], staal);
  const vorm = new THREE.Shape(); vorm.moveTo(0.5, -0.17); vorm.quadraticCurveTo(0.78, -0.15, 0.82, 0); vorm.quadraticCurveTo(0.78, 0.15, 0.5, 0.17);
  const lip = new THREE.ExtrudeGeometry(vorm, { depth: 0.025, bevelEnabled: false }).rotateX(-Math.PI / 2);
  for (const r of [0.75, 0.75 + Math.PI]) { const m = new THREE.Mesh(lip, staal); m.rotation.y = r; m.position.y = 0.022; m.castShadow = true; g.add(m); }
  g.add(wand, kraag); return g;
}
export const maakBakje = () => draai([[0, 0.02], [0.36, 0.02], [0.4, 0.0], ...boog(0.4, 0.07, 0.07, -Math.PI / 2, Math.PI / 2, 8), [0.41, 0.2], [0.42, 0.215], [0.4, 0.22], [0.385, 0.16], [0.36, 0.045], [0, 0.045]], staal);

/** De thee in het glas: helder water waar de kleur vanaf het zeefje naar beneden trekt. */
export function maakVocht() {
  const u = { kleur: { value: new THREE.Color("#c4490c") }, trek: { value: 0 }, tijd: { value: 0 }, vol: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN,vV,vP; void main(){ vP=position; vec4 m=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-m.xyz; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform vec3 kleur; uniform float trek,tijd; varying vec3 vN,vV,vP;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
      float n(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){
        float ruis=n(vP*vec3(5.,1.6,5.)+vec3(0.,tijd*.35,tijd*.1))*.6+n(vP*vec3(11.,3.,11.)+vec3(0.,tijd*.6,0.))*.4;
        float diep=vP.y; // 1 = boven
        float k=smoothstep(0.,.55, trek*2.1-(1.-diep)*1.15+(ruis-.5)*.55*(1.-trek)-.12);
        float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.6);
        vec3 water=vec3(.86,.93,.95);
        vec3 t=mix(kleur*1.12,kleur*.62,f*.75+(1.-diep)*.12);
        t+=kleur*.35*smoothstep(.25,.0,abs(vP.x+.16))*(1.-f);
        gl_FragColor=vec4(mix(water,t,k), mix(.2+f*.3,.9,k));
      }`,
  });
  const geo = new THREE.CylinderGeometry(0.47, 0.41, 1, 64, 1).translate(0, 0.5, 0);
  const m = new THREE.Mesh(geo, mat); m.renderOrder = 5;
  return { mesh: m, u };
}

export function maakStraal() {
  const u = { tijd: { value: 0 }, dekking: { value: 0 } };
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 1, 24, 40, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `uniform float tijd; varying vec3 vN,vV; varying float y; void main(){ y=position.y; vec3 p=position; p.xz*=1.+.22*sin(y*26.+tijd*24.)*(1.-y)+.1*sin(y*61.+tijd*41.); vec4 m=modelViewMatrix*vec4(p,1.); vN=normalMatrix*normal; vV=-m.xyz; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform float dekking; varying vec3 vN,vV; varying float y; void main(){ float f=1.-abs(dot(normalize(vN),normalize(vV))); vec3 k=mix(vec3(.8,.9,.95),vec3(1.),smoothstep(.55,.2,abs(f-.35))); gl_FragColor=vec4(k,dekking*(.42+f*.5)*smoothstep(1.,.85,y)); }`,
  })); m.renderOrder = 5; return { mesh: m, u };
}

export function maakDamp() {
  const u = { tijd: { value: 0 }, dekking: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.4).translate(0, 1.2, 0), new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float tijd,dekking; varying vec2 v;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=v; p.x+=(n(vec2(p.y*2.4-tijd*.5,3.))-.5)*.5*p.y; float s=n(vec2(p.x*5.,p.y*2.-tijd*.55))*.6+n(vec2(p.x*11.,p.y*4.-tijd*.9))*.4;
        float a=smoothstep(.38,.85,s)*smoothstep(.36,.0,abs(p.x-.5))*smoothstep(0.,.15,v.y)*smoothstep(1.,.35,v.y); gl_FragColor=vec4(1.,1.,1.,a*dekking); }`,
  })); m.renderOrder = 8; return { mesh: m, u };
}
