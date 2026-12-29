import * as THREE from "three";
import { etiket } from "./etiket";
import type { Wijn } from "./wijnen";

const V = (p: [number, number][]) => p.map(([x, y]) => new THREE.Vector2(x, y));
const glad = (p: [number, number][], n = 80) => new THREE.SplineCurve(V(p)).getPoints(n);
export const LAMPEN: [number, number, number, number, number, number, string?][] = [[-8, 4, 4, 1.4, 11, 9, "#fff0dd"], [8, 5, 2, 1, 12, 7, "#ffe2c8"], [0, 10, 0, 9, 3, 5], [4, 2, 10, 0.7, 7, 2.4], [-3, 3, 11, 0.5, 5, 1.6], [0, 3, -9, 14, 5, 0.9, "#ffb99a"]];

/* ---------- fles ---------- */
/** 8,1 hoog, straal 1,05. Bubbels krijgen een zwaardere fles met muselet-kap. */
export const FLES = 8.1;
function flesVorm(b: boolean) {
  const p: [number, number][] = b
    ? [[0.7, 0.2], [0.95, 0.02], [1.13, 0.1], [1.16, 0.4], [1.16, 1.6], [1.16, 3.3], [1.1, 3.95], [0.86, 4.85], [0.58, 5.7], [0.43, 6.5], [0.4, 7.2], [0.4, 7.5]]
    : [[0.7, 0.2], [0.88, 0.02], [1.03, 0.09], [1.06, 0.36], [1.06, 1.6], [1.06, 3.5], [1.04, 4.05], [0.87, 4.75], [0.58, 5.55], [0.41, 6.3], [0.375, 7.1], [0.375, 7.7]];
  return [new THREE.Vector2(0, 0.45), new THREE.Vector2(0.45, 0.38), ...glad(p, 110), ...V(b ? [[0.45, 7.5], [0.45, 7.68], [0.37, 7.72]] : [[0.42, 7.7], [0.43, 7.76], [0.43, 7.98], [0.41, 8.04], [0.3, 8.05]])];
}
const kast = new Map<string, unknown>(); const bewaar = <T>(k: string, maak: () => T) => { if (!kast.has(k)) kast.set(k, maak()); return kast.get(k) as T; };
export function maakFles(w: Wijn) {
  const g = new THREE.Group(), soort = w.bubbel ? "b" : "s", R = w.bubbel ? 1.16 : 1.06;
  const lijf = bewaar(`lijf-${soort}`, () => new THREE.LatheGeometry(flesVorm(!!w.bubbel), 96)), helder = w.id === "flamenco" || w.id === "kartuli";
  // Gekleurd glas met wijn erin: donker in het midden, licht langs de rand waar je door minder wijn kijkt
  const glasM = bewaar(`glas-${w.id}`, () => { const m = new THREE.MeshPhysicalMaterial({ color: helder ? w.wijn : w.fles, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.1 }); m.onBeforeCompile = (s) => { s.uniforms.kantK = { value: new THREE.Color(helder ? w.licht : w.wijn) }; s.uniforms.gloed = { value: helder ? 0.55 : 0.3 }; s.fragmentShader = "uniform vec3 kantK; uniform float gloed;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n float kant=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.2); totalEmissiveRadiance+=kantK*(kant*gloed+.05);"); }; return m; });
  const papier = bewaar(`papier-${w.id}`, () => { const { map, glans } = etiket(w); return new THREE.MeshStandardMaterial({ map, roughnessMap: glans, metalnessMap: glans, roughness: 1, metalness: 1, envMapIntensity: 1.1 }); });
  const kapM = bewaar(`kap-${w.id}`, () => new THREE.MeshPhysicalMaterial({ color: w.papier, roughness: 0.42, metalness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.3 }));
  const et = bewaar(`et-${soort}`, () => new THREE.CylinderGeometry(R + 0.012, R + 0.012, 2.3, 64, 1, true, -0.905, 1.81).translate(0, 2.02, 0));
  const kap = bewaar(`kap-${soort}`, () => new THREE.LatheGeometry(w.bubbel ? V([[0.66, 5.5], [0.53, 5.95], [0.46, 6.5], [0.43, 7.2], [0.44, 7.45], [0.5, 7.55], [0.52, 7.8], [0.56, 7.95], [0.53, 8.3], [0.4, 8.5], [0.2, 8.57], [0, 8.58]]) : V([[0.44, 6.18], [0.41, 6.5], [0.395, 7.1], [0.395, 7.68], [0.45, 7.74], [0.455, 8.02], [0.43, 8.09], [0.38, 8.1], [0, 8.1]]), 64));
  const a = new THREE.Mesh(lijf, glasM), b = new THREE.Mesh(et, papier), c = new THREE.Mesh(kap, kapM); g.add(a, b, c); return g;
}

/* ---------- glas ---------- */
/** Bolle kelk op een steel, 7 hoog. Vanaf KELK begint de wijn. */
export const KELK = 2.75, PEIL = 4.12;
const BINNEN: [number, number][] = [[0.02, KELK], [0.42, 2.82], [0.98, 3.16], [1.42, 3.72], [1.58, 4.3], [1.53, 4.95], [1.36, 5.7], [1.17, 6.5], [1.12, 6.95]];
export type Zaal = { zaal: { value: THREE.Color }; woordK: { value: THREE.Color }; woord: { value: THREE.Texture }; vak: { value: THREE.Vector4 }; aan: { value: number } };
export function maakGlas(z: Zaal) {
  const g = new THREE.Group(), binnen = glad(BINNEN, 70), glasM = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.03, ior: 1.6, specularIntensity: 1, envMapIntensity: 1.15, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const kelk = new THREE.Mesh(new THREE.LatheGeometry([...binnen, ...glad(BINNEN.map(([x, y]) => [x + 0.035, y - 0.012] as [number, number]).reverse(), 70)], 128), glasM);
  const steel = new THREE.Mesh(new THREE.LatheGeometry([...glad([[0.3, 2.78], [0.13, 2.55], [0.085, 2.1], [0.08, 1.2], [0.1, 0.55], [0.24, 0.24], [0.8, 0.12], [1.36, 0.06], [1.42, 0.03]], 60), ...V([[1.4, 0], [0, 0]])], 96), glasM); kelk.renderOrder = 8; steel.renderOrder = 6; g.add(kelk, steel);
  // Straal van de kelk per hoogte, voor de afsnede van het wijnoppervlak
  const N = 16, straal = Array.from({ length: N }, (_, i) => { const y = KELK + ((6.95 - KELK) * i) / (N - 1); let b = 0; binnen.forEach((p, k) => { if (Math.abs(p.y - y) < Math.abs(binnen[b].y - y)) b = k; }); return binnen[b].x; });
  const u = { ...z, kleur: { value: new THREE.Color("#8a0520") }, dicht: { value: 1 }, tijd: { value: 0 }, hel: { value: new THREE.Vector2() }, hol: { value: 0 }, nat: { value: 0 }, peil: { value: PEIL }, straal: { value: straal }, bubbel: { value: 0 }, midden: { value: new THREE.Vector3() } };
  const kop = `uniform vec3 zaal,woordK,kleur,midden; uniform sampler2D woord; uniform vec4 vak; uniform float aan,dicht,tijd,hol,nat,peil,bubbel; uniform vec2 hel; uniform float straal[${N}]; varying vec3 vN,vP,vL;
    float vlak(vec2 p){ return peil+dot(hel,p)+hol*(dot(p,p)-1.15)+.012*sin(p.x*5.+tijd*6.)*length(hel); }
    float wijd(float y){ float f=clamp((y-${KELK.toFixed(2)})/${(6.95 - KELK).toFixed(2)},0.,1.)*${(N - 1).toFixed(1)}; int i=int(floor(f)); float a=0.,b=0.; for(int k=0;k<${N};k++){ if(k==i) a=straal[k]; if(k==i+1) b=straal[k]; } return i>=${N - 1}?a:mix(a,b,fract(f)); }
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); } float ruis(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
    vec3 achter(vec2 p){ vec2 q=(p-vak.xy)/vak.zw+.5; float w=(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)?texture2D(woord,q).a*aan:0.; return mix(zaal*1.6,woordK,w); }`;
  const vs = "varying vec3 vN,vP,vL;", einde = "#include <tonemapping_fragment>\n#include <colorspace_fragment>";
  const lijf = new THREE.Mesh(new THREE.LatheGeometry(glad(BINNEN.map(([x, y]) => [x * 0.985, y + 0.012] as [number, number]), 70), 96), new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, transparent: true,
    vertexShader: `${vs} void main(){ vL=position; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${kop} void main(){ float s=vlak(vL.xz); vec3 V=normalize(cameraPosition-vP),N=normalize(vN); if(dot(N,V)<0.) N=-N; float k=dot(N,V);
      if(vL.y>s){ // Tranen: de film die na het walsen langs het glas terugloopt
        float ho=atan(vL.z,vL.x), op=(vL.y-s)/max(.001,nat*1.35); if(op>1.||nat<.02) discard; float tr=ruis(vec2(ho*9.,vL.y*.7+tijd*.25)); float a=smoothstep(1.,.0,op)*(.12+.5*smoothstep(.45,.8,tr))*nat; gl_FragColor=vec4(kleur*1.3,a*.75);
        ${einde}
        return; }
      float weg=2.*length(vL.xz)*k+.15; vec2 m=midden.xy+vec2(0.,${((PEIL + KELK) / 2 + 0.1).toFixed(2)}); vec2 p=m-(vP.xy-m)*2.6; vec3 a=achter(p);
      vec3 door=pow(max(kleur,vec3(.004)),vec3(weg*dicht*.62)); vec3 c=a*door+kleur*(.1+.42*pow(1.-k,1.6))+kleur*.25*smoothstep(1.3,.0,vL.y-${KELK.toFixed(2)});
      c+=kleur*.5*smoothstep(.09,.0,s-vL.y);
      if(bubbel>.0){ float ho=atan(vL.z,vL.x)*9.; float baan=fract(ho); float id=floor(ho); float b=fract(vL.y*2.4-tijd*(.35+h(vec2(id,1.))*.5)+h(vec2(id,3.))); float d=length(vec2((baan-.5)*1.,(b-.5)*2.2)); c+=vec3(1.,.96,.8)*smoothstep(.12,.05,d)*.55*bubbel; }
      gl_FragColor=vec4(c,1.);
${einde}
}` })); lijf.renderOrder = 4;
  const sp: number[] = [0, 0, 0], si: number[] = [], S = 96, RR = 22; for (let i = 1; i <= RR; i++) for (let j = 0; j < S; j++) { const a = (j / S) * Math.PI * 2; sp.push((Math.cos(a) * i * 1.75) / RR, 0, (Math.sin(a) * i * 1.75) / RR); } for (let j = 0; j < S; j++) { const j2 = (j + 1) % S; si.push(0, 1 + j2, 1 + j); for (let i = 0; i < RR - 1; i++) { const a = 1 + i * S + j, b = 1 + i * S + j2; si.push(a, b, a + S, b, b + S, a + S); } }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); sg.setIndex(si);
  const top = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, transparent: true,
    vertexShader: `${vs} uniform vec2 hel; uniform float hol,peil,tijd; void main(){ vec3 p=position; p.y=peil+dot(hel,p.xz)+hol*(dot(p.xz,p.xz)-1.15)+.012*sin(p.x*5.+tijd*6.)*length(hel); vL=p; vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=normalize(vec3(-hel.x-2.*hol*p.x,1.,-hel.y-2.*hol*p.z)); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `${kop} void main(){ float r=wijd(vL.y)*.985, d=length(vL.xz); if(d>r) discard; vec3 V=normalize(cameraPosition-vP),N=normalize(vN); float k=abs(dot(N,V)); float f=pow(1.-k,3.); vec3 R=reflect(-V,N); float lamp=smoothstep(.55,.95,R.y)*.35+smoothstep(.93,.99,dot(R,normalize(vec3(-.5,.75,-.4))))*1.2;
      vec3 c=kleur*(.5+.55*smoothstep(r-.28,r,d))+zaal*f*2.+vec3(1.,.93,.85)*lamp*(.25+f); c+=mix(kleur,vec3(1.),.45)*smoothstep(.035,.0,r-d)*.7; if(bubbel>0.) c+=vec3(1.,.95,.8)*step(.8,ruis(vL.xz*26.+tijd*.3))*smoothstep(.5,.0,r-d)*.4; gl_FragColor=vec4(c,.96);
${einde}
}` })); top.renderOrder = 5; top.frustumCulled = false;
  g.add(lijf, top); return { groep: g, u };
}

/* ---------- doos ---------- */
/** Houten kist voor zes flessen. De flessen steken er bovenuit, zodat je ziet wat je kiest. */
export const KIST = { b: 7.9, d: 5.3, h: 2.9 };
export const kistPlek = (i: number): [number, number] => [((i % 3) - 1) * 2.56, i < 3 ? 1.25 : -1.25];
export function maakKist(opdruk: THREE.Texture) {
  const g = new THREE.Group(), hout = new THREE.MeshPhysicalMaterial({ color: "#f0b52c", roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3 }), voor = hout.clone(); voor.map = opdruk; voor.color.set("#ffffff"); const { b, d, h } = KIST;
  const lat = (w: number, hh: number, dd: number, x: number, y: number, z: number, m: THREE.Material | THREE.Material[] = hout) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, dd), m); o.position.set(x, y, z); g.add(o); };
  lat(b, 0.16, d, 0, 0.08, 0); lat(b, h, 0.16, 0, h / 2, d / 2 - 0.08, [hout, hout, hout, hout, voor, hout]); lat(b, h, 0.16, 0, h / 2, -d / 2 + 0.08); for (const k of [-1, 1]) { lat(0.16, h, d - 0.32, k * (b / 2 - 0.08), h / 2, 0); lat(0.09, h - 0.7, d - 0.32, k * 1.28, (h - 0.7) / 2, 0); } lat(b - 0.32, h - 0.7, 0.09, 0, (h - 0.7) / 2, 0); return g;
}
