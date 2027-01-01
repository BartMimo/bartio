import * as THREE from "three";
import { alsTextuur, doek2d, lerp, naar, smoothstep } from "@/lib/schenk/toneel";
import { TEGEL, U } from "./model";

/** De achtertuin waar het bad in staat: gras, terras, schutting, was, parasol en het licht van de dag. 1 eenheid is 20 cm. */
let zaad = 7; const tel = () => { zaad = (zaad * 16807) % 2147483647; return zaad / 2147483647; }; const tussen = (a: number, b: number) => a + tel() * (b - a);
const RUIS = `float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
  float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
  float vak4(vec2 p,vec4 r){ vec2 q=abs(p-r.xy)-r.zw; return length(max(q,0.))+min(max(q.x,q.y),0.); }
  float baan(vec2 p){ return smoothstep(-.12,.12,sin((p.x*.94+p.y*.34)*.62)); }
  float vlek(vec2 p){ return ru(p*.23)*.6+ru(p*.9+7.)*.4; }`;
const ver = (x: number, z: number, hx: number, hz: number) => new THREE.Vector4(x, z, hx, hz);

/* ---------- grond en gras ---------- */
/** baden en terrassen zijn vlakken [x, z, halve breedte, halve diepte]. */
export function maakGrond(baden: THREE.Vector4[], terrassen: THREE.Vector4[], veel: boolean, grootte = 46) {
  const u = { tijd: { value: 0 }, mid: { value: new THREE.Vector2() }, vak: { value: grootte }, baden: { value: baden }, ter: { value: terrassen.length ? terrassen : [ver(0, -9999, 1, 1)] } }, NB = baden.length, NT = u.ter.value.length;
  const kop = `uniform vec4 baden[${NB}]; uniform vec4 ter[${NT}]; ${RUIS}`, groep = new THREE.Group();
  const grond = new THREE.MeshLambertMaterial();
  grond.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vG;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvG=(modelMatrix*vec4(position,1.)).xz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec2 vG; ${kop}`).replace("#include <color_fragment>", `
      vec2 p=vG; float aa=fwidth(p.x)+fwidth(p.y), fijn=1.-smoothstep(.05,.3,aa); float v=vlek(p);
      vec3 k=mix(vec3(.045,.125,.018),vec3(.105,.215,.03),v*.75+baan(p)*.25); k*=.78+.5*mix(.5,ru(p*9.)*.6+ru(p*vec2(31.,23.))*.4,fijn);
      float db=99.; for(int i=0;i<${NB};i++) db=min(db,vak4(p,baden[i]));
      for(int i=0;i<${NT};i++){ float d=vak4(p,ter[i]); if(d<.28){ vec2 t=(p-ter[i].xy+ter[i].zw)/${TEGEL.toFixed(1)}, c=floor(t), f=abs(fract(t)-.5); float a2=(fwidth(t.x)+fwidth(t.y)), dv=.5-max(f.x,f.y)+(ru(p*7.)-.5)*.008;
        float ruit=mod(c.x+c.y,2.), voeg=1.-smoothstep(.012,.022+a2*.6,dv), kant=1.-smoothstep(.02,.07+a2,dv);
        vec3 tg=mix(vec3(.74,.64,.47),vec3(.66,.27,.13),ruit); tg*=.82+.3*h2(c+11.); tg*=.84+.2*ru(p*1.3+5.)+.22*mix(.5,ru(p*18.),fijn)*.8; tg*=1.-.14*kant; tg=mix(tg,vec3(.17,.16,.07)+vec3(-.06,.05,-.03)*ru(p*3.),voeg*.85);
        vec3 band=vec3(.42,.40,.36)*(.8+.35*ru(p*6.)); tg=mix(tg,band,smoothstep(-.01,.01,d)); k=mix(tg,k,smoothstep(.22,.28,d)); } }
      k*=mix(.42,1.,smoothstep(-.3,1.1,db)); diffuseColor.rgb=k;`);
  };
  const vloer = new THREE.Mesh(new THREE.PlaneGeometry(300, 520).rotateX(-Math.PI / 2), grond); vloer.position.z = 90; vloer.receiveShadow = true; groep.add(vloer);

  /* Sprieten: één veld dat met de camera meeschuift, dus altijd even veel werk */
  const n = veel ? 21000 : 9500, PER = veel ? 7 : 6, pos: number[] = [], nor: number[] = [], hg: number[] = [], ix: number[] = [];
  for (let b = 0; b < PER; b++) { const a = (b / PER) * 6.28 + tel(), r = tussen(0.02, 0.2), x = Math.cos(a) * r, z = Math.sin(a) * r, d = tel() * 3.14, w = tussen(0.018, 0.03), h = tussen(0.17, 0.3), dx = Math.cos(d) * w, dz = Math.sin(d) * w, lx = Math.cos(a) * tussen(0.04, 0.16), lz = Math.sin(a) * tussen(0.04, 0.16), q = pos.length / 3;
    pos.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x - dx * 0.7 + lx * 0.4, h * 0.62, z - dz * 0.7 + lz * 0.4, x + dx * 0.7 + lx * 0.4, h * 0.62, z + dz * 0.7 + lz * 0.4, x + lx, h, z + lz); hg.push(0, 0, 0.62, 0.62, 1); for (let i = 0; i < 5; i++) nor.push(lx * 2, 1, lz * 2); ix.push(q, q + 1, q + 2, q + 2, q + 1, q + 3, q + 2, q + 3, q + 4); }
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = n; g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("hg", new THREE.Float32BufferAttribute(hg, 1)); g.setIndex(ix);
  const pl = new Float32Array(n * 4); for (let i = 0; i < n; i++) pl.set([tel() * grootte, tel() * grootte, tel() * 6.28, tussen(0.7, 1.35)], i * 4); g.setAttribute("plek", new THREE.InstancedBufferAttribute(pl, 4));
  const sm = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  sm.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute vec4 plek; attribute float hg; uniform vec2 mid; uniform float vak,tijd; varying vec3 vK; ${kop}`).replace("#include <begin_vertex>", `
      vec2 wp=mid+mod(plek.xy-mid+vak*.5,vak)-vak*.5; float gr=1.-smoothstep(vak*.38,vak*.5,length(wp-mid)), db=99.; for(int i=0;i<${NB};i++) db=min(db,vak4(wp,baden[i])); gr*=smoothstep(-.35,-.1,db); for(int i=0;i<${NT};i++) gr*=smoothstep(.2,.5,vak4(wp,ter[i]));
      float cs=cos(plek.z),sn=sin(plek.z),sc=plek.w*gr; vec2 b2=mat2(cs,sn,-sn,cs)*position.xz; float wd=(sin(tijd*1.5+wp.x*.5+wp.y*.35)+.5*sin(tijd*3.1+wp.x*1.7))*.05*hg*hg;
      vec3 transformed=vec3(wp.x+b2.x*sc+wd,position.y*sc*(.8+.5*ru(wp*.7)),wp.y+b2.y*sc+wd*.5);
      float vv=vlek(wp); vK=mix(vec3(.035,.10,.012),mix(vec3(.13,.27,.035),vec3(.24,.36,.055),vv*.8+baan(wp)*.3)*(.75+.5*fract(plek.w*57.)),hg); vK*=mix(.5,1.,smoothstep(-.2,1.,db));`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vK;").replace("#include <color_fragment>", "diffuseColor.rgb=vK;").replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;");
  };
  const gras = new THREE.Mesh(g, sm); gras.frustumCulled = false; gras.receiveShadow = true; groep.add(gras); return { groep, u };
}
export type Grond = ReturnType<typeof maakGrond>;

/* ---------- planten ---------- */
const bladVorm = () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, -0.5, 0, 0.27, 0, 0.07, 0, 0.5, 0, -0.27, 0, 0.07], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); return g; };
const o3 = new THREE.Object3D(), vz = new THREE.Vector3(0, 0, 1), vr = new THREE.Vector3(), kl = new THREE.Color();
/** Bol van bladeren: [x, y, z, straal, platheid]. */
export function maakLoof(bollen: [number, number, number, number, number?][], n: number, kleuren: string[], maat = 0.9) {
  const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), m = new THREE.InstancedMesh(bladVorm(), mat, n), som = bollen.reduce((s, b) => s + b[3] ** 2, 0), kern = new THREE.MeshLambertMaterial({ color: "#1d3d12" }); let i = 0;
  // De normaal wijst naar buiten, ook bij de achterkant van een blad: zo oogt het als één zachte bol
  mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;"); };
  bollen.forEach((b, bi) => {
    const [x, y, z, r, p = 1] = b, k = new THREE.Mesh(new THREE.SphereGeometry(r * 0.86, 18, 12), kern); k.position.set(x, y, z); k.scale.y = p; k.castShadow = true; g.add(k);
    const tot = bi === bollen.length - 1 ? n : Math.min(n, i + Math.round((n * r * r) / som));
    for (; i < tot; i++) { vr.set(tussen(-1, 1), tussen(-1, 1), tussen(-1, 1)).normalize(); const d = r * tussen(0.84, 1.1); o3.position.set(x + vr.x * d, y + vr.y * d * p, z + vr.z * d); o3.quaternion.setFromUnitVectors(vz, vr); o3.rotateX(tussen(-0.8, 0.8)); o3.rotateY(tussen(-0.8, 0.8)); o3.rotateZ(tel() * 6.28); o3.scale.setScalar(maat * tussen(0.6, 1.3)); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); m.setColorAt(i, kl.set(kleuren[Math.floor(tel() * kleuren.length)]).multiplyScalar(tussen(0.7, 1.15) * (0.75 + 0.3 * (vr.y + 1) / 2))); }
  });
  m.castShadow = true; m.receiveShadow = true; g.add(m); return g;
}
/** Bloemetjes: plat in het gras (rond 0) of als toefjes op een struik. */
export function maakBloemen(plekken: [number, number, number, number, string][]) {
  const c = doek2d(128, 128); c.translate(64, 64); c.fillStyle = "#fff"; for (let i = 0; i < 11; i++) { c.rotate((Math.PI * 2) / 11); c.beginPath(); c.ellipse(0, -36, 11, 25, 0, 0, 7); c.fill(); } c.fillStyle = "#ffc414"; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill();
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: alsTextuur(c), alphaTest: 0.5, side: THREE.DoubleSide }), plekken.length);
  plekken.forEach(([x, y, z, s, k], i) => { o3.position.set(x, y, z); o3.rotation.set(tussen(-0.35, 0.35), tel() * 6, tussen(-0.35, 0.35)); o3.scale.setScalar(s); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); m.setColorAt(i, kl.set(k)); }); m.receiveShadow = true; m.frustumCulled = false; return m;
}
/** Madeliefjes in groepjes over het gazon, niet onder een bad of op een terras. */
export const maakMadelief = (dicht: THREE.Vector4[], z0: number, z1: number, n: number) => { const p: [number, number, number, number, string][] = []; while (p.length < n) { const cx = tussen(-24, 24), cz = tussen(z0, z1), a = 3 + Math.floor(tel() * 9); for (let i = 0; i < a && p.length < n; i++) { const x = cx + tussen(-1.6, 1.6), z = cz + tussen(-1.6, 1.6); if (dicht.some((v) => Math.abs(x - v.x) < v.z + 0.4 && Math.abs(z - v.y) < v.w + 0.4)) continue; p.push([x, tussen(0.2, 0.31), z, tussen(0.17, 0.27), "#ffffff"]); } } return maakBloemen(p); };
/** Een boom die je niet ziet: alleen zijn bladeren werpen schaduw. */
export function maakBladschaduw(n: number) {
  const m = new THREE.InstancedMesh(bladVorm(), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), n), takken: [number, number, number][] = []; for (let i = 0; i < 9; i++) takken.push([tussen(-9, 9), tussen(-1, 1), tussen(-6, 6)]);
  for (let i = 0; i < n; i++) { const t = takken[i % 9], a = tel() * 6.28, r = Math.sqrt(tel()) * 3.4; o3.position.set(t[0] + Math.cos(a) * r, t[1], t[2] + Math.sin(a) * r * 0.7); o3.rotation.set(-1.57 + tussen(-0.5, 0.5), tussen(-0.5, 0.5), tel() * 6.28); o3.scale.setScalar(tussen(0.8, 1.7)); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); }
  m.castShadow = true; m.frustumCulled = false; const g = new THREE.Group(); g.add(m); return g;
}

/* ---------- spullen ---------- */
const werpt = <T extends THREE.Object3D>(o: T) => { o.traverse((x) => { x.castShadow = x.receiveShadow = true; }); return o; };
const streepdoek = (banen: [string, number][], keer: number, b = 512, h = 1024) => { const c = doek2d(b, h), som = banen.reduce((s, x) => s + x[1], 0) * keer; let y = 0; for (let k = 0; k < keer; k++) for (const [kleur, w] of banen) { c.fillStyle = kleur; const d = (w / som) * h; c.fillRect(0, y, b, d + 1); y += d; } const im = c.getImageData(0, 0, b, h); for (let i = 0; i < im.data.length; i += 4) { const r = (tel() - 0.5) * 26; im.data[i] += r; im.data[i + 1] += r; im.data[i + 2] += r; } c.putImageData(im, 0, 0); return alsTextuur(c); };
/** Handdoek op het gras, 80 bij 160 cm, met een omgeslagen hoek en wat kreukels. */
export function maakHanddoek(banen: [string, number][], keer = 5) {
  const g = new THREE.PlaneGeometry(4, 8, 26, 50).rotateX(-Math.PI / 2), p = g.attributes.position, f = tel() * 9; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), hoek = Math.max(0, (x + z * 0.8 - 3.9) * 0.9); p.setXYZ(i, x - hoek * 0.75 + Math.sin(z * 1.1 + f) * 0.06, 0.3 + Math.sin(x * 1.9 + z * 0.7 + f) * 0.05 + Math.sin(z * 2.3 - x + f) * 0.035 + Math.min(0.5, hoek * 0.55), z - hoek * 0.5 + Math.sin(x * 1.6 + f) * 0.05); } g.computeVertexNormals();
  return werpt(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: streepdoek(banen, keer), side: THREE.DoubleSide })));
}
export function maakStrandbal(r = 1.05) {
  const c = doek2d(1024, 512), K = ["#e8262f", "#ffffff", "#ffc914", "#ffffff", "#1c67e8", "#ffffff"]; K.forEach((k, i) => { c.fillStyle = k; c.fillRect((i * 1024) / 6, 0, 172, 512); c.fillStyle = "rgb(0 0 0 / .16)"; c.fillRect((i * 1024) / 6 - 1, 0, 3, 512); }); c.fillStyle = "#fff"; c.fillRect(0, 0, 1024, 22); c.fillRect(0, 490, 1024, 22);
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshPhysicalMaterial({ map: alsTextuur(c), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 })); m.rotation.set(0.7, 0.3, 0.5); const g = new THREE.Group(); m.position.y = r; g.add(m); return werpt(g);
}
export function maakSlippers(kleur: string, band: string) {
  const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-0.2, 0.62); s.bezierCurveTo(-0.27, 0.25, -0.18, 0, -0.27, -0.3); s.bezierCurveTo(-0.34, -0.82, 0.3, -0.82, 0.29, -0.3); s.bezierCurveTo(0.27, 0, 0.25, 0.25, 0.24, 0.55); s.bezierCurveTo(0.2, 0.82, -0.16, 0.82, -0.2, 0.62);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 20 }).rotateX(-Math.PI / 2), zool = new THREE.MeshStandardMaterial({ color: kleur, roughness: 0.75 }), riem = new THREE.MeshPhysicalMaterial({ color: band, roughness: 0.35, clearcoat: 0.6 });
  for (const [x, z, h, sp] of [[-0.45, 0, 0.16, 1], [0.42, 0.3, -0.34, -1]]) { const p = new THREE.Group(); p.add(new THREE.Mesh(geo, zool)); for (const k of [-1, 1]) p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, 0.08, 0.42).multiply(new THREE.Vector3(1, 1, -1)), new THREE.Vector3(k * 0.13, 0.26, -0.2), new THREE.Vector3(k * 0.28, 0.08, 0.12)]), 20, 0.035, 8), riem)); p.scale.set(sp * 1.15, 1.1, 1.15); p.position.set(x, 0.24, z); p.rotation.y = h; g.add(p); }
  zool.side = THREE.DoubleSide; return werpt(g);
}
/** Parasol van 2,4 meter met acht banen. */
export function maakParasol(a = "#e8262f", b = "#fff6ea") {
  const g = new THREE.Group(), R = 6.2, S = 8, V = 10, F = 10, pos: number[] = [], kleur: number[] = [], ix: number[] = [], A = new THREE.Color(a), B = new THREE.Color(b);
  for (let s = 0; s < S; s++) { const q0 = pos.length / 3; for (let f = 0; f <= F; f++) for (let v = 0; v <= V; v++) { const t = v / V, h = ((s + f / F) / S) * Math.PI * 2, zak = Math.cos((f / F - 0.5) * Math.PI), r = R * t * (1 - 0.035 * zak * t), y = 2.3 * (1 - t ** 1.45) - 0.24 * zak * t; pos.push(Math.cos(h) * r, y, Math.sin(h) * r); const k = s % 2 ? A : B; kleur.push(k.r, k.g, k.b); } for (let f = 0; f < F; f++) for (let v = 0; v < V; v++) { const q = q0 + f * (V + 1) + v; ix.push(q, q + V + 1, q + 1, q + 1, q + V + 1, q + V + 2); } }
  const d = new THREE.BufferGeometry(); d.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); d.setAttribute("color", new THREE.Float32BufferAttribute(kleur, 3)); d.setIndex(ix); d.computeVertexNormals();
  const doek = new THREE.Mesh(d, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.85, shadowSide: THREE.DoubleSide })); doek.position.y = 9.6; const hout = new THREE.MeshStandardMaterial({ color: "#f2ece0", roughness: 0.5 }), paal = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 12.2, 16), hout), knop = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), new THREE.MeshStandardMaterial({ color: "#ffc914", roughness: 0.4 })), voet = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.4, 32), new THREE.MeshStandardMaterial({ color: "#8c8a84", roughness: 0.9 })); paal.position.y = 6; knop.position.y = 12.15; voet.position.y = 0.2; g.add(doek, paal, knop, voet); return werpt(g);
}
export function maakEmmer(kleur = "#ffc914", hengsel = "#e8262f") {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.02], [0.4, 0.02], [0.42, 0.06], [0.56, 0.95], [0.63, 0.97], [0.63, 1.03], [0.53, 1.03], [0.39, 0.1], [0, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)), 40), new THREE.MeshPhysicalMaterial({ color: kleur, roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide })), h = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.035, 8, 40, Math.PI), new THREE.MeshPhysicalMaterial({ color: hengsel, roughness: 0.4 })); h.position.y = 0.98; h.rotation.x = 1.15; g.add(m, h); g.position.y = 0.05; return werpt(g);
}

/* ---------- achterkant van de tuin ---------- */
export function maakSchutting(b: number, hoog: number) {
  const n = Math.floor(b / 1.02), c = doek2d(64, 512); c.fillStyle = "#fff"; c.fillRect(0, 0, 64, 512); for (let i = 0; i < 70; i++) { c.strokeStyle = `rgb(60 30 10 / ${0.05 + tel() * 0.14})`; c.lineWidth = 0.6 + tel() * 1.6; const x = tel() * 64, d = (tel() - 0.5) * 7; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + d, 170, x - d, 340, x + d, 512); c.stroke(); } for (let i = 0; i < 2; i++) { c.fillStyle = "rgb(60 25 8 / .5)"; c.beginPath(); c.ellipse(12 + tel() * 40, 90 + tel() * 340, 3, 6, 0, 0, 7); c.fill(); }
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.97, hoog, 0.14), new THREE.MeshLambertMaterial({ map: alsTextuur(c) }), n), balk = new THREE.MeshLambertMaterial({ color: "#8a5a34" }), g = new THREE.Group();
  for (let i = 0; i < n; i++) { o3.position.set((i - (n - 1) / 2) * 1.02, hoog / 2 + tussen(-0.05, 0.05), tussen(-0.03, 0.03)); o3.rotation.set(0, 0, tussen(-0.005, 0.005)); o3.scale.setScalar(1); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); m.setColorAt(i, kl.set("#c98d57").offsetHSL(tussen(-0.012, 0.012), tussen(-0.08, 0.05), tussen(-0.07, 0.06))); }
  const dek = new THREE.Mesh(new THREE.BoxGeometry(b, 0.18, 0.5), balk); dek.position.y = hoog + 0.1; g.add(m, dek); return werpt(g);
}
/** Rijtjeshuizen achter de schutting. De ramen gaan 's avonds aan. */
export function maakHuizen(n: number) {
  const B = 13, H = 11.5, g = new THREE.Group(), ramen = new THREE.MeshBasicMaterial({ color: "#9fc4dc" }), donker = new THREE.MeshBasicMaterial({ color: "#7fa9c4" }), steen = doek2d(512, 452); steen.fillStyle = "#9c8d7d"; steen.fillRect(0, 0, 512, 452); for (let y = 0; y < 76; y++) for (let x = -1; x < 27; x++) { kl.set("#a5532f").offsetHSL(tussen(-0.015, 0.015), tussen(-0.1, 0.06), tussen(-0.05, 0.05)); steen.fillStyle = `#${kl.getHexString()}`; steen.fillRect(x * 20 + (y % 2) * 10, y * 6, 18.6, 4.8); }
  const dak = doek2d(512, 256); for (let y = 0; y < 14; y++) for (let x = 0; x < 30; x++) { kl.set("#b4492a").offsetHSL(tussen(-0.01, 0.01), tussen(-0.1, 0.05), tussen(-0.06, 0.04)); const X = x * 17.1, Y = y * 18.3, gr = dak.createLinearGradient(X, 0, X + 17.1, 0); gr.addColorStop(0, "#5c2112"); gr.addColorStop(0.35, `#${kl.getHexString()}`); gr.addColorStop(1, "#7d2f1a"); dak.fillStyle = gr; dak.fillRect(X, Y, 17.2, 18.4); dak.fillStyle = "rgb(0 0 0 / .28)"; dak.fillRect(X, Y + 15, 17.2, 3.4); }
  const wit = new THREE.MeshLambertMaterial({ color: "#f4efe4" }), muur = new THREE.MeshLambertMaterial({ map: alsTextuur(steen) }), pan = new THREE.MeshLambertMaterial({ map: alsTextuur(dak) });
  for (let i = 0; i < n; i++) { const h = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(B, H, 8), muur), d = new THREE.Mesh(new THREE.BoxGeometry(B + 0.1, 0.4, 10.2), pan), s = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3, 1.5), muur); m.position.y = H / 2; d.position.set(0, H + 2.9, 0.2); d.rotation.x = 0.66; s.position.set(B / 2 - 0.9, H + 7, -3.4); const goot = new THREE.Mesh(new THREE.BoxGeometry(B, 0.35, 0.5), wit); goot.position.set(0, H - 0.1, 4.25); h.add(m, d, s, goot);
    for (const x of [-3.2, 3]) { const k = new THREE.Mesh(new THREE.BoxGeometry(3.3, 3, 0.2), wit), r1 = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 2.5), (i + (x > 0 ? 1 : 0)) % 3 ? ramen : donker), r2 = r1.clone(); k.position.set(x, H - 2.9, 4.02); r1.position.set(x - 0.76, H - 2.9, 4.14); r2.position.set(x + 0.76, H - 2.9, 4.14); h.add(k, r1, r2); } h.position.x = (i - (n - 1) / 2) * B; g.add(h); }
  return { groep: g, ramen, donker };
}
/** Waslijn met wapperende was. stoot is hoe hard de plons hem raakt. */
export function maakWas(b: number, hoog: number) {
  const g = new THREE.Group(), paalM = new THREE.MeshStandardMaterial({ color: "#eef1f2", roughness: 0.45 }), lijn = (x: number) => hoog - 0.75 * (1 - (x / (b / 2)) ** 2), stukken: { m: THREE.Mesh; x: number; b: number; rust: Float32Array; f: number }[] = [];
  for (const x of [-b / 2, b / 2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, hoog + 0.3, 16), paalM), t = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.6, 12), paalM); p.position.set(x, hoog / 2, 0); t.position.set(x, hoog, 0); t.rotation.x = Math.PI / 2; g.add(p, t); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => { const x = (i / 20 - 0.5) * b; return new THREE.Vector3(x, lijn(x), 0); })), 60, 0.035, 6), paalM));
  const hemd = (k: string, streep?: string) => { const c = doek2d(512, 512); c.fillStyle = k; c.beginPath(); c.moveTo(150, 6); c.quadraticCurveTo(256, 70, 362, 6); c.lineTo(504, 110); c.lineTo(440, 220); c.lineTo(388, 186); c.lineTo(392, 506); c.lineTo(120, 506); c.lineTo(124, 186); c.lineTo(72, 220); c.lineTo(8, 110); c.closePath(); c.fill(); if (streep) { c.globalCompositeOperation = "source-atop"; c.fillStyle = streep; for (let y = 60; y < 512; y += 58) c.fillRect(0, y, 512, 26); } return alsTextuur(c); };
  const sok = (k: string, p: string) => { const c = doek2d(128, 256); c.fillStyle = k; c.beginPath(); c.moveTo(30, 4); c.lineTo(92, 4); c.lineTo(92, 150); c.quadraticCurveTo(124, 200, 112, 232); c.quadraticCurveTo(84, 262, 46, 214); c.quadraticCurveTo(26, 190, 30, 150); c.closePath(); c.fill(); c.globalCompositeOperation = "source-atop"; c.fillStyle = p; for (const y of [20, 52, 84]) c.fillRect(0, y, 128, 14); return alsTextuur(c); };
  const pen = new THREE.MeshLambertMaterial({ color: "#e0a14c" }), hang = (x: number, w: number, h: number, t: THREE.Texture) => { const geo = new THREE.PlaneGeometry(w, h, 14, 14).translate(0, -h / 2, 0), m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide })); m.position.set(x, lijn(x) + 0.05, 0); m.rotation.z = Math.atan((lijn(x + 0.1) - lijn(x - 0.1)) / 0.2); g.add(m); stukken.push({ m, x, b: w, rust: new Float32Array(geo.attributes.position.array), f: tel() * 6 }); for (const s of w > 1.5 ? [-0.34, 0.34] : [0]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.14), pen); p.position.set(x + s * w, lijn(x + s * w) + 0.02, 0); g.add(p); } };
  const s = b / 26; hang(-10.4 * s, 3.6, 5.2, streepdoek([["#1c67e8", 1], ["#ffffff", 1]], 6)); hang(-6.4 * s, 3.3, 3.3, hemd("#ffc914")); hang(-3.5 * s, 0.85, 1.7, sok("#ffffff", "#e8262f")); hang(-2.4 * s, 0.85, 1.7, sok("#ffffff", "#e8262f")); hang(0.6 * s, 3.5, 3.4, hemd("#ffffff", "#e8262f")); hang(4.8 * s, 3.7, 5.3, streepdoek([["#f58ad0", 2], ["#fff3e2", 1], ["#ffc914", 1], ["#fff3e2", 1]], 4)); hang(8.2 * s, 0.85, 1.7, sok("#ffc914", "#1c67e8")); hang(10.4 * s, 2.7, 2.7, hemd("#19a7a0"));
  werpt(g); let st = 0;
  return { groep: g, stoot() { st = 1; }, stap(nu: number, dt: number) { st = naar(st, 0, dt, 0.9); for (const { m, rust, f, x } of stukken) { const p = m.geometry.attributes.position, a = p.array as Float32Array, hh = -rust[rust.length - 2]; for (let i = 0; i < p.count; i++) { const X = rust[i * 3], d = -rust[i * 3 + 1] / hh, w = Math.sin(nu * 1.35 + x * 0.25 + f * 0.25) * 0.5 + 0.35; a[i * 3 + 2] = d * (w * 0.55 + Math.sin(nu * 2.6 + X * 1.5 + d * 2.4 + f) * 0.16) - d * st * (1.6 + Math.sin(nu * 9 + f) * 1.1); a[i * 3] = X + Math.sin(nu * 1.9 + d * 2 + f) * 0.06 * d; } p.needsUpdate = true; m.geometry.computeVertexNormals(); } } };
}
/** Lampjes aan snoeren boven het bad. Geeft de plek van elke lamp terug voor de weerspiegeling in het water. */
export const SNOEREN: [number, number][] = [[-5.4, 9.4], [3.4, 9.9]];
export function maakLampjes(b: number) {
  const g = new THREE.Group(), n = 13, plek: number[] = [], zwart = new THREE.MeshStandardMaterial({ color: "#1b1d22", roughness: 0.7 }), y = (x: number, h: number) => h - 1.5 * (1 - (x / (b / 2)) ** 2);
  for (const [z, h] of SNOEREN) { g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const x = (i / 24 - 0.5) * b; return new THREE.Vector3(x, y(x, h), z); })), 80, 0.03, 6), zwart)); for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * b; plek.push(x, y(x, h) - 0.38, z); } }
  const bol = new THREE.MeshBasicMaterial({ color: "#fff", toneMapped: false }), m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.23, 16, 12), bol, n * 2), fit = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.12, 0.24, 10), zwart, n * 2); for (let i = 0; i < n * 2; i++) { o3.rotation.set(0, 0, 0); o3.scale.setScalar(1); o3.position.set(plek[i * 3], plek[i * 3 + 1], plek[i * 3 + 2]); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); o3.position.y += 0.28; o3.updateMatrix(); fit.setMatrixAt(i, o3.matrix); } m.frustumCulled = fit.frustumCulled = false;
  const c = doek2d(128, 128), gr = c.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, "rgb(255 214 140 / .95)"); gr.addColorStop(0.2, "rgb(255 180 80 / .38)"); gr.addColorStop(1, "rgb(255 150 50 / 0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); const gt = alsTextuur(c);
  const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.Float32BufferAttribute(plek, 3)); const gloed = new THREE.Points(gg, new THREE.PointsMaterial({ map: gt, size: 3.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 })); gloed.frustumCulled = false;
  const V = 46, vp = new Float32Array(V * 3), vg = new THREE.BufferGeometry(); vg.setAttribute("position", new THREE.BufferAttribute(vp, 3)); const vlieg = new THREE.Points(vg, new THREE.PointsMaterial({ map: gt, size: 0.62, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0, color: "#e9ff9a" })); vlieg.frustumCulled = false; const vz0 = Array.from({ length: V }, () => [tussen(-17, 17), tussen(0.6, 5), tussen(-9, 11), tel() * 6.28]);
  const warm = [-5, 5].map((x) => { const l = new THREE.PointLight(0xffb765, 0, 30, 1.6); l.position.set(x, 7.4, x < 0 ? -2.5 : 1.5); g.add(l); return l; }); g.add(m, fit, gloed, vlieg);
  const uit = new THREE.Color("#d9d4c6"), aan = new THREE.Color("#ffd591");
  return { groep: g, zet(a: number, nacht: number, nu: number) { bol.color.copy(uit).multiplyScalar(lerp(1, 0.35, nacht)).lerp(aan, a); gloed.material.opacity = a * nacht; gloed.visible = a * nacht > 0.01; warm.forEach((l) => (l.intensity = a * nacht * 62)); vlieg.visible = nacht > 0.4; vlieg.material.opacity = smoothstep(nacht, 0.5, 1) * 0.9; if (vlieg.visible) { vz0.forEach(([x, hy, z, f], i) => { vp[i * 3] = x + Math.sin(nu * 0.35 + f) * 1.8; vp[i * 3 + 1] = hy + Math.sin(nu * 0.8 + f * 3) * 0.5; vp[i * 3 + 2] = z + Math.cos(nu * 0.28 + f * 2) * 1.6; }); vg.attributes.position.needsUpdate = true; } } };
}
export function maakLucht() {
  const u = { boven: { value: new THREE.Color() }, onder: { value: new THREE.Color() }, wolk: { value: new THREE.Color() }, tijd: { value: 0 }, nacht: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(140, 32, 20), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, toneMapped: false, vertexShader: "varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform vec3 boven,onder,wolk; uniform float tijd,nacht; varying vec3 v; ${RUIS} float f5(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*ru(p); p=p*2.03+3.1; a*=.5; } return s; }
      void main(){ vec3 d=normalize(v); float h=clamp(d.y,0.,1.); vec3 k=mix(onder,boven,smoothstep(0.,.34,h)); vec2 p=d.xz/(h+.22)*1.5+vec2(tijd*.012,0.); float w=smoothstep(.5,.78,f5(p*1.25)), s=f5(p*1.25+vec2(.14,.1)); k=mix(k,wolk*(1.06-.28*s),w*mix(.94,.5,nacht)); vec2 q=d.xy/abs(d.z)*70.; float st=step(.985,h2(floor(q)))*smoothstep(.32,.05,length(fract(q)-.5)); k+=st*nacht*smoothstep(.08,.3,h)*(1.-w)*.8; gl_FragColor=vec4(k,1.);
      #include <colorspace_fragment>
      }` })); m.renderOrder = -1; m.frustumCulled = false; return { mesh: m, u };
}

/* ---------- licht van de dag ---------- */
type Licht = { zon: [number, number, number]; kleur: string; sterk: number; lucht: string; grond: string; rondom: number; gloed: number; boven: string; onder: string; wolk: string; kamer: string; nacht: number };
const dag = { lucht: "#dcefff", grond: "#8fae62", rondom: 0.95, gloed: 0.72, boven: "#1766cf", onder: "#8fd0f5", wolk: "#ffffff", kamer: "#28531b", nacht: 0 };
export const LICHT: Record<string, Licht> = {
  start: { ...dag, zon: [-0.5, 0.78, -0.36], kleur: "#fff0d6", sterk: 3.3 },
  pompen: { ...dag, zon: [-0.8, 0.52, -0.42], kleur: "#ffdca8", sterk: 3.4, rondom: 0.85 },
  maat: { ...dag, zon: [-0.62, 0.72, -0.3], kleur: "#ffebc8", sterk: 3.3 },
  vullen: { ...dag, zon: [-0.34, 0.86, -0.4], kleur: "#fff6e4", sterk: 3.5 },
  bommetje: { ...dag, zon: [-0.66, 0.6, 0.45], kleur: "#ffe2b0", sterk: 3.5, rondom: 1.05 },
  avond: { zon: [-0.6, 0.55, -0.55], kleur: "#8ea6ff", sterk: 0.75, lucht: "#5266d6", grond: "#22324a", rondom: 1.35, gloed: 0.2, boven: "#0b1446", onder: "#f0875a", wolk: "#b0588a", kamer: "#0c1c24", nacht: 1 },
};
export class Daglicht {
  nu: { zon: THREE.Vector3; nacht: number }; private k: Record<"kleur" | "lucht" | "grond" | "boven" | "onder" | "wolk" | "kamer", THREE.Color>; private g: Record<"sterk" | "rondom" | "gloed", number>; private c = new THREE.Color(); private v = new THREE.Vector3(); eerste = true;
  constructor(private scene: THREE.Scene, private lamp: THREE.DirectionalLight, private half: THREE.HemisphereLight, private lucht: ReturnType<typeof maakLucht>) { const z = () => new THREE.Color(); this.nu = { zon: new THREE.Vector3(0, 1, 0), nacht: 0 }; this.k = { kleur: z(), lucht: z(), grond: z(), boven: z(), onder: z(), wolk: z(), kamer: z() }; this.g = { sterk: 0, rondom: 0, gloed: 0 }; }
  stap(id: string, dt: number) {
    const L = LICHT[id], f = this.eerste ? 1 : 1 - Math.exp(-dt * 1.9); this.eerste = false; for (const n in this.k) this.k[n as keyof Daglicht["k"]].lerp(this.c.set(L[n as "kleur"]), f); for (const n in this.g) this.g[n as "sterk"] = lerp(this.g[n as "sterk"], L[n as "sterk"], f);
    this.nu.zon.lerp(this.v.set(...L.zon).normalize(), f).normalize(); this.nu.nacht = lerp(this.nu.nacht, L.nacht, f); this.lamp.color.copy(this.k.kleur); this.lamp.intensity = this.g.sterk; this.half.color.copy(this.k.lucht); this.half.groundColor.copy(this.k.grond); this.half.intensity = this.g.rondom; this.scene.environmentIntensity = this.g.gloed; this.lucht.u.boven.value.copy(this.k.boven); this.lucht.u.onder.value.copy(this.k.onder); this.lucht.u.wolk.value.copy(this.k.wolk); this.lucht.u.nacht.value = this.nu.nacht;
  }
}
/** Het vlak dat een bad op de grond inneemt. */
export const badVlak = (x: number, z: number, b: number, d: number, dwars = false) => ver(x, z, ((dwars ? d : b) / 2) * U, ((dwars ? b : d) / 2) * U);
export const terrasVlak = (x: number, z: number, nb: number, nd: number) => ver(x, z, (nb * TEGEL) / 2, (nd * TEGEL) / 2);
