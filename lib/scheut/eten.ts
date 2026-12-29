import * as THREE from "three";
import { alsTextuur, doek2d } from "@/lib/schenk/toneel";

const V = (p: [number, number][]) => p.map(([x, y]) => new THREE.Vector2(x, y));
const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
let zaad = 5; const kans = () => ((zaad = (zaad * 16807) % 2147483647) / 2147483647);

/* ---------- olie ---------- */
export type WandU = { wandK: { value: THREE.Color }; woordK: { value: THREE.Color }; woord: { value: THREE.Texture }; vak: { value: THREE.Vector4 }; wandZ: { value: number } };
/** Een straal olie. Hij breekt de muur en de letters erachter, zoals een echte dikke straal. Nulpunt is de tuit, hij valt naar beneden. */
export function maakStraal(wand: WandU, dik: number) {
  const u = { ...wand, kleur: { value: new THREE.Color("#e0a800") }, tijd: { value: 0 }, dik: { value: dik }, lang: { value: 10 }, kop: { value: 0 }, staart: { value: 0 }, plat: { value: 1 } };
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 32, 160, true).translate(0, -0.5, 0), new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `uniform float tijd,dik,lang,kop,staart,plat; varying vec3 vN,vP;
      void main(){ float d=-position.y*lang;
        float r=dik*(.4+.6*exp(-d*.42));
        r*=1.+smoothstep(1.5,8.,d)*(.07*sin(d*1.9-tijd*5.)+.05*sin(d*3.7-tijd*7.));
        r+=plat*dik*1.5*exp(-(lang-d)*5.)*smoothstep(lang-.5,lang,kop);
        r*=sqrt(clamp((kop-d)/.45,0.,1.))*sqrt(clamp((d-staart)/.35,0.,1.));
        if(d>kop||d<staart) r=0.;
        vec3 p=vec3(position.x*r,-d,position.z*r);
        p.x+=-.3*(1.-exp(-d*1.1))+.03*sin(d*.7-tijd*2.1)*smoothstep(0.,6.,d); p.z+=.03*cos(d*.6-tijd*1.7)*smoothstep(0.,6.,d);
        vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*vec3(position.x,0.,position.z)); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 kleur,wandK,woordK; uniform sampler2D woord; uniform vec4 vak; uniform float dik; varying vec3 vN,vP;
      void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vP); float k=clamp(dot(N,V),0.,1.); vec3 rechts=normalize(cross(vec3(0.,1.,0.),V)); float zij=dot(N,rechts);
        vec2 op=vec2(vP.x-zij*4.5,vP.y); vec2 q=(op-vak.xy)/vak.zw+.5; float w=(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)?texture2D(woord,q).a:0.;
        vec3 c=mix(wandK,woordK,w); c*=pow(kleur,vec3(.3+.75*k)); c+=kleur*(.3+.3*pow(1.-k,2.));
        c*=mix(.62,1.,smoothstep(.0,.45,k));
        c+=vec3(1.,.97,.85)*(smoothstep(.13,.05,abs(zij+.5))*.95+smoothstep(.05,.01,abs(zij-.62))*.5);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })); m.frustumCulled = false; return { mesh: m, u };
}
export const olieMat = (kleur: string) => new THREE.MeshPhysicalMaterial({ color: kleur, roughness: 0.12, transparent: true, opacity: 0.94, specularIntensity: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.02, emissive: kleur, emissiveIntensity: 0.05, envMapIntensity: 0.55 });
/** Een plas met een bolle rand en een grillige omtrek. Straal 1, schaal hem met de hoeveelheid. */
export function maakPlas(mat: THREE.Material, grillig = 0.12, hoog = 0.07, z = 1) {
  const R = 26, S = 128, p: number[] = [0, hoog, 0], idx: number[] = [];
  for (let i = 1; i <= R; i++) for (let j = 0; j < S; j++) { const f = i / R, a = (j / S) * Math.PI * 2, uit = 1 + grillig * (Math.sin(a * 3 + z) * 0.6 + Math.sin(a * 5 + z * 2.3) * 0.35 + Math.sin(a * 2 + z * 4) * 0.5); p.push(Math.cos(a) * f * uit, hoog * Math.sqrt(Math.max(0, 1 - f ** 7)), Math.sin(a) * f * uit); }
  for (let j = 0; j < S; j++) { idx.push(0, 1 + ((j + 1) % S), 1 + j); for (let i = 0; i < R - 1; i++) { const a = 1 + i * S + j, b = 1 + i * S + ((j + 1) % S); idx.push(a, b, a + S, b, b + S, a + S); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}

/* ---------- het bord ---------- */
export function maakBord() {
  const g = new THREE.Group(), klei = new THREE.MeshPhysicalMaterial({ color: "#f3f1fb", roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const bord = mesh(new THREE.LatheGeometry(V([[0, 0], [1.6, 0], [1.72, 0.06], [2.25, 0.2], [2.95, 0.46], [3.06, 0.53], [3.08, 0.58], [3.02, 0.61], [2.9, 0.58], [2.2, 0.32], [1.9, 0.2], [1.6, 0.14], [0, 0.13]]), 120), klei); g.add(bord);
  // Burrata: een zak room met een knoop bovenin
  const bg = new THREE.SphereGeometry(1, 96, 64), bp = bg.attributes.position;
  for (let i = 0; i < bp.count; i++) { let x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i); const a = Math.atan2(z, x), top = THREE.MathUtils.smoothstep(y, 0.45, 1), knel = 1 - 0.34 * THREE.MathUtils.smoothstep(y, 0.7, 0.93) * (1 - THREE.MathUtils.smoothstep(y, 0.95, 1)); const pl = 1 + 0.06 * top * Math.sin(a * 9 + y * 3) + 0.02 * Math.sin(a * 4 + 1); x *= pl * knel; z *= pl * knel; y = y < 0 ? y * 0.62 : y * 0.78 + Math.max(0, y - 0.82) * 1.5; bp.setXYZ(i, x * 1.12, y, z * 1.06); }
  bg.computeVertexNormals(); const kaas = mesh(bg, new THREE.MeshPhysicalMaterial({ color: "#fffaf0", roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.28, sheen: 0.4, sheenColor: new THREE.Color("#fff1d8") })); kaas.position.y = 0.72; g.add(kaas);
  // Olie over de kaas: loopt in slierten naar beneden naarmate er meer op zit
  const jasU = { loop: { value: 0 } }, jasMat = olieMat("#e0a800"); jasMat.opacity = 0.82; jasMat.onBeforeCompile = (s) => {
    s.uniforms.loop = jasU.loop; s.vertexShader = "varying vec3 vO;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vO=position;");
    s.fragmentShader = "varying vec3 vO; uniform float loop;\n" + s.fragmentShader.replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
      float ho=atan(vO.z,vO.x), sl=.5+.28*sin(ho*3.+.6)+.22*sin(ho*7.+2.)+.12*sin(ho*13.); float diep=1.12-vO.y; if(diep>loop*(.85+sl*.95)) discard;`); };
  const jas = new THREE.Mesh(bg, jasMat); jas.scale.setScalar(1.018); jas.position.copy(kaas.position); jas.receiveShadow = true; g.add(jas);
  // Tomaatjes
  const tg = new THREE.SphereGeometry(1, 40, 28), tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i), r = Math.hypot(x, z); tp.setY(i, y * 0.93 - (y > 0 ? 0.2 * Math.exp(-r * r * 9) : 0)); } tg.computeVertexNormals();
  const kroon = new THREE.BufferGeometry(), kp: number[] = [], ki: number[] = []; for (let b = 0; b < 5; b++) { const a = (b / 5) * 6.283; for (let i = 0; i <= 6; i++) { const f = i / 6, w = 0.13 * (1 - f) * (0.4 + f * 1.6) + 0.004, y = 0.04 + Math.sin(f * 2.6) * 0.16 + f * 0.05; for (const s of [-1, 1]) kp.push(Math.cos(a) * f * 0.72 - Math.sin(a) * w * s, y, Math.sin(a) * f * 0.72 + Math.cos(a) * w * s); if (i) { const k = kp.length / 3 - 4; ki.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } }
  kroon.setAttribute("position", new THREE.Float32BufferAttribute(kp, 3)); kroon.setIndex(ki); kroon.computeVertexNormals(); const groen = new THREE.MeshStandardMaterial({ color: "#3c7a2a", roughness: 0.7, side: THREE.DoubleSide });
  const tom = ["#d9220f", "#e8380f", "#f39a12", "#c8170d"].map((k) => new THREE.MeshPhysicalMaterial({ color: k, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 }));
  ([[1.75, 0.35, 0.42, 0], [1.42, 1.2, 0.36, 2], [0.55, 1.78, 0.44, 1], [-0.55, 1.62, 0.34, 3], [-1.6, 0.95, 0.43, 0], [-1.86, 0.02, 0.33, 2], [-1.4, -1.1, 0.42, 1], [1.5, -0.95, 0.4, 3], [0.2, -1.8, 0.4, 0]] as const).forEach(([x, z, r, k], i) => {
    const t = new THREE.Group(), b = mesh(tg, tom[k]), kr = mesh(kroon, groen); kr.position.y = 0.72; if (i % 3 !== 2) t.add(kr); t.add(b); t.scale.setScalar(r); t.position.set(x, 0.22 + r * 0.86 + Math.max(0, Math.hypot(x, z) - 1.75) * 0.3, z); t.rotation.set((kans() - 0.5) * 1.5 + 0.35, kans() * 6, (kans() - 0.5) * 1.5); g.add(t);
  });
  // Basilicum
  const lg = new THREE.PlaneGeometry(1, 0.62, 18, 10), lp = lg.attributes.position; for (let i = 0; i < lp.count; i++) { const x = lp.getX(i) + 0.5, y = lp.getY(i) / 0.31, w = Math.sin(Math.min(1, x * 1.02) * Math.PI) ** 0.72 * 0.31 * (1 - x * 0.22); lp.setXYZ(i, x, y * w, 0.16 * Math.sin(x * 2.9) - 0.0 + 0.13 * y * y * Math.sin(x * 3.14) + 0.012 * Math.cos(x * 40) * Math.abs(y)); } lg.computeVertexNormals();
  const bm = new THREE.MeshPhysicalMaterial({ color: "#2f7d1f", roughness: 0.42, clearcoat: 0.3, side: THREE.DoubleSide });
  ([[0.62, 1.12, 1.0, 0.5, 0.9], [0.95, 0.95, 0.9, -0.5, 0.8], [-0.95, 0.75, 1.05, 2.6, 0.85], [-1.0, 0.72, -0.55, 3.6, 0.8], [1.05, 0.8, -0.4, -0.2, 0.75]] as const).forEach(([x, y, z, d, s]) => { const l = mesh(lg, bm); l.position.set(x, y - 0.05, z); l.rotation.order = "YXZ"; l.rotation.set(-Math.PI / 2 + 0.25, d, 0.1); l.scale.setScalar(s); g.add(l); });
  // Peper en zoutvlokken
  const pep = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.028, 0), new THREE.MeshStandardMaterial({ roughness: 0.7 }), 150), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), K = new THREE.Color();
  for (let i = 0; i < 150; i++) { const a = kans() * 6.28, r = Math.sqrt(kans()) * 2.5, op = r < 0.95; P.set(Math.cos(a) * r, op ? 0.74 + 0.8 * Math.sqrt(Math.max(0, 1 - (r / 1.13) ** 2)) : 0.16 + Math.max(0, r - 1.6) * 0.23, Math.sin(a) * r); const s = 0.6 + kans() * 0.9; pep.setMatrixAt(i, M.compose(P, Q.setFromEuler(new THREE.Euler(kans() * 6, kans() * 6, 0)), S.set(s, s * 0.7, s))); pep.setColorAt(i, K.set(i % 3 ? "#2a211c" : "#ffffff")); }
  g.add(pep);
  return { groep: g, jasMat, loop: jasU.loop };
}

/* ---------- licht door de olijfboom ---------- */
/** Takken die alleen een schaduw geven: ze hangen tussen de zon en de muur, buiten beeld. */
export function maakTakken() {
  const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), bv = new THREE.Shape(); bv.moveTo(0, 0); bv.bezierCurveTo(0.35, 0.17, 0.85, 0.16, 1.25, 0); bv.bezierCurveTo(0.85, -0.16, 0.35, -0.17, 0, 0);
  const n = 330, blad = new THREE.InstancedMesh(new THREE.ShapeGeometry(bv, 6), mat, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1); blad.castShadow = true; blad.frustumCulled = false; let i = 0;
  for (let t = 0; t < 7; t++) {
    const x0 = -8 + t * 2.1 + kans(), y0 = 6.5 - kans() * 2.5, h = -0.75 - kans() * 0.7, pts = Array.from({ length: 6 }, (_, k) => new THREE.Vector3(x0 + Math.cos(h) * k * 1.25, y0 + Math.sin(h) * k * 1.25 - k * k * 0.05, (kans() - 0.5) * 0.8)), kr = new THREE.CatmullRomCurve3(pts);
    const tak = new THREE.Mesh(new THREE.TubeGeometry(kr, 24, 0.05, 6), mat); tak.castShadow = true; tak.frustumCulled = false; g.add(tak);
    for (let k = 0; k < 47 && i < n; k++) { const f = 0.08 + (k / 47) * 0.92, r = kr.getTangent(f), a = Math.atan2(r.y, r.x) + (k % 2 ? 1 : -1) * (0.6 + kans() * 0.5); kr.getPoint(f, P); S.setScalar(0.75 + kans() * 0.5); Q.setFromEuler(new THREE.Euler((kans() - 0.5) * 1.1, (kans() - 0.5) * 1.1, a)); blad.setMatrixAt(i++, M.compose(P, Q, S)); }
  }
  g.add(blad); return g;
}

/** Ruwe kalkmuur: heel licht reliëf, zodat strijklicht iets te doen heeft. */
export function kalk() {
  const c = doek2d(512, 512), d = c.createImageData(512, 512), r = Array.from({ length: 65536 }, () => Math.random()), n = (x: number, y: number, s: number) => { const X = (x / 512) * s, Y = (y / 512) * s, i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, q = (a: number, b: number) => r[((a % s) * 131 + (b % s) * 197 + s * 7) & 65535], e = f * f * (3 - 2 * f), h = g * g * (3 - 2 * g); return (q(i, j) * (1 - e) + q(i + 1, j) * e) * (1 - h) + (q(i, j + 1) * (1 - e) + q(i + 1, j + 1) * e) * h; };
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const v = 255 * (n(x, y, 6) * 0.45 + n(x, y, 18) * 0.3 + n(x, y, 64) * 0.17 + n(x, y, 200) * 0.08), k = (y * 512 + x) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; }
  c.putImageData(d, 0, 0); const t = alsTextuur(c, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
