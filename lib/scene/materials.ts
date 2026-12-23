import * as THREE from "three";

/** Vier vlakken die samen de ruit tussen de twee haken vormen. Alles in de scène wordt hierop afgesneden. */
export const ruit = [0, 1, 2, 3].map(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e4));

const laders = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();
export const geladen: Promise<unknown>[] = [];

/** Alle beelden met inhoud, om ze vooraf naar de videokaart te sturen. */
export const geladenBeelden = () => [...cache.values()].filter((t) => t.image);

export function beeld(naam: string) {
  const al = cache.get(naam);
  if (al) return al;
  let klaar!: () => void;
  geladen.push(new Promise<void>((r) => (klaar = r)));
  const t = laders.load(`/3d/${naam}.webp`, () => klaar(), undefined, () => klaar());
  // De schermshader geeft pixels ongewijzigd door, dus geen kleuromrekening.
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  cache.set(naam, t);
  return t;
}

/** Een scherm met echte schermbeelden: ronde hoeken, schuifwissel tussen twee beelden, scrollen en een lichte weerspiegeling. */
export function schermMateriaal(naam: string, w: number, h: number, radius: number, opties: { venster?: number; glans?: number } = {}) {
  return new THREE.ShaderMaterial({
    clipping: true,
    clippingPlanes: ruit,
    transparent: true,
    uniforms: {
      a: { value: beeld(naam) },
      b: { value: beeld(naam) },
      wissel: { value: 0 },
      maat: { value: new THREE.Vector2(w, h) },
      radius: { value: radius },
      vensterA: { value: opties.venster ?? 1 },
      vensterB: { value: opties.venster ?? 1 },
      scrollA: { value: 0 },
      scrollB: { value: 0 },
      glans: { value: opties.glans ?? 0.16 },
      dekking: { value: 1 },
    },
    vertexShader: /* glsl */ `
      #include <clipping_planes_pars_vertex>
      varying vec2 vUv; varying vec3 vN; varying vec3 vP;
      void main(){
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vP = mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <clipping_planes_pars_fragment>
      uniform sampler2D a; uniform sampler2D b;
      uniform float wissel, radius, vensterA, vensterB, scrollA, scrollB, glans, dekking; uniform vec2 maat;
      varying vec2 vUv; varying vec3 vN; varying vec3 vP;
      vec3 pak(sampler2D t, vec2 uv, float venster, float s){
        return texture2D(t, vec2(uv.x, (1.0 - venster) * (1.0 - s) + uv.y * venster)).rgb;
      }
      void main(){
        #include <clipping_planes_fragment>
        vec2 p = (vUv - .5) * maat;
        vec2 q = abs(p) - maat * .5 + radius;
        float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - radius;
        float rand = 1. - smoothstep(-fwidth(d), fwidth(d) * .2, d);
        vec3 k;
        float grens = 1. - wissel;
        if (vUv.x < grens) k = pak(a, vec2(vUv.x + wissel * .35, vUv.y), vensterA, scrollA) * (1. - wissel * .45);
        else k = pak(b, vec2(vUv.x - grens, vUv.y), vensterB, scrollB);
        vec3 r = reflect(normalize(vP), normalize(vN));
        float band = smoothstep(.12, .3, r.x * .8 + r.y * .6) * smoothstep(.62, .34, r.x * .8 + r.y * .6);
        k += band * glans;
        gl_FragColor = vec4(k, rand * dekking);
      }`,
  });
}

export function lak(kleur: THREE.ColorRepresentation, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: kleur, roughness: 0.28, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06,
    clippingPlanes: ruit, clipShadows: true, ...o,
  });
}

export function metaal(kleur: THREE.ColorRepresentation, o: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({
    color: kleur, roughness: 0.32, metalness: 0.92, clippingPlanes: ruit, clipShadows: true, ...o,
  });
}

/** Eigen fotostudio: grote zachte lampen rondom, zodat gebogen vlakken mooie lange glanslijnen krijgen. */
export function studio(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x3a6fb8);
  const lamp = (x: number, y: number, z: number, w: number, h: number, sterkte: number, kleur = 0xffffff) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(kleur).multiplyScalar(sterkte), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  lamp(0, 9, 2, 12, 5, 7);
  lamp(-9, 3, 4, 2.4, 10, 9);
  lamp(9, 2, 3, 3, 9, 5, 0xdcecff);
  lamp(3, 1, 11, 5, 1.2, 4);
  lamp(0, -8, 0, 20, 20, 0.7, 0x9cc8ff);
  const p = new THREE.PMREMGenerator(renderer);
  const t = p.fromScene(s, 0.025).texture;
  p.dispose();
  return t;
}
