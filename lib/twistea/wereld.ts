import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { smaken } from "./smaken";
import { KAP, laadLogo } from "./label";
import {
  BUIS, KOKER_Y, R, STAP, TUIT_Y, VLOER, gooi, maakBakje, maakDamp, maakDisplay, maakGlas, maakKleding, maakStraal, maakVocht, maakZeef, meng, onderkant,
  type Arm, type Maten,
} from "./model";

export type Kopje = "klaar" | "draait" | "dosis" | "schenkt" | "trekt" | "drink";
export type Melding = { laden?: number; kopje?: Kopje; smaak?: number; toon?: number; keus?: (number | null)[] };
export type Wereld = {
  kies(i: number): void; toon(i: number): void; draai(): void; water(): void; opnieuw(): void;
  leg(i: number): void; haal(plek: number): void; leeg(): void; verras(): void; stop(): void;
};

const { clamp, smoothstep, lerp } = THREE.MathUtils, TAU = Math.PI * 2;
const zacht = (x: number) => { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
const ZAND = "#ead8c4";
type Pose = { r: number; hoek: number; hoog: number; x: number; y: number; z: number; sx: number; sy: number };
const pose = (r: number, hoek: number, hoog: number, x: number, y: number, z: number, sx = 0, sy = 0): Pose => ({ r, hoek, hoog, x, y, z, sx, sy });
const meng2 = (a: Pose, b: Pose, t: number) => { const o = {} as Pose; for (const k in a) o[k as keyof Pose] = lerp(a[k as keyof Pose], b[k as keyof Pose], t); return o; };

/** Waarden op vaste momenten, met een zachte overgang ertussen. */
function sleutels(q: number, k: number[][]) {
  if (q <= k[0][0]) return k[0].slice(1);
  for (let i = 1; i < k.length; i++) if (q <= k[i][0]) { const t = zacht((q - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return k[i].slice(1).map((v, j) => lerp(k[i - 1][j + 1], v, t)); }
  return k[k.length - 1].slice(1);
}

function studio(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x8d8782);
  const lamp = (x: number, y: number, z: number, w: number, h: number, f: number, k = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k).multiplyScalar(f), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  lamp(0, 9, 3, 11, 5, 5); lamp(-9, 2, 4, 2.2, 11, 11, 0xfff4e6); lamp(9, 3, 2, 3, 9, 6); lamp(4, 1, 10, 1.4, 5, 5); lamp(0, 2, -10, 9, 3, 2.5); lamp(0, -8, 0, 20, 20, 0.5, 0xffe9d2);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.02).texture; p.dispose(); return t;
}

export async function maakWereld(canvas: HTMLCanvasElement, meld: (m: Melding) => void): Promise<Wereld> {
  meld({ laden: 0.1 });
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.5, 60);
  scene.environment = studio(renderer);

  const [font] = await Promise.all([new FontLoader().loadAsync("/twistea/fredoka.json"), laadLogo()]);
  meld({ laden: 0.35 });
  await new Promise((r) => setTimeout(r));

  /* ---------- kamer ---------- */
  const kamerU = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, t: { value: 1 }, mid: { value: new THREE.Vector2(0.5, 0.5) }, beeld: { value: 1 } };
  const kamer = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: kamerU, depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,1.,1.); }`,
    fragmentShader: `uniform vec3 a,b; uniform float t,beeld; uniform vec2 mid; varying vec2 v;
      float r(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 p=(v-mid)*vec2(beeld,1.); float d=length(p), m=max(beeld,1.)*1.25;
        float w=1.-smoothstep(t*m-.012,t*m+.012,d+.0001); if(t>=1.) w=1.;
        vec3 k=mix(a,b,w); k=mix(k*1.0+.14*(1.-k),k*.95,smoothstep(0.,1.1,d)); k*=1.-.05*smoothstep(.45,0.,v.y);
        gl_FragColor=vec4(k+(r(gl_FragCoord.xy)-.5)/255.,1.); }`,
  }));
  kamer.frustumCulled = false; kamer.renderOrder = -10; scene.add(kamer);
  const rauw = (h: string) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace);
  let kamerNu = smaken[0].kamer; kamerU.a.value.copy(rauw(kamerNu)); kamerU.b.value.copy(rauw(kamerNu));

  const zon = new THREE.DirectionalLight(0xfff1e0, 2.6); zon.position.set(-5, 13, 8); zon.target.position.set(0, 2.4, 0.5); zon.castShadow = true;
  zon.shadow.mapSize.set(2048, 2048); Object.assign(zon.shadow.camera, { left: -7, right: 7, top: 7.5, bottom: -6, near: 1, far: 32 }); zon.shadow.radius = 5; zon.shadow.bias = -0.0004; zon.shadow.normalBias = 0.02;
  scene.add(zon, zon.target);
  const vloer = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: 0x3a0d10, opacity: 0.3 })); vloer.receiveShadow = true; scene.add(vloer);

  /* ---------- spullen ---------- */
  const kast = maakKleding(); meld({ laden: 0.6 });
  await new Promise((r) => setTimeout(r));
  const { vast, draaier, armen } = maakDisplay(kast); scene.add(vast);
  const onder = onderkant(kast[5]); armen[5].groep.add(onder.groep);
  const VN = 1300, vul = gooi(VN), vulM: Maten = []; meng(vul, smaken[5], vulM, 1.25); armen[5].groep.add(vul);
  const zweef = gooi(120), zweefM: Maten = []; meng(zweef, smaken[0], zweefM, 2.1); zweef.castShadow = true; scene.add(zweef); let zweefSmaak = 0;

  const G = new THREE.Vector3(1.55, 0, 2.6), BAK = new THREE.Vector3(0, VLOER, R);
  const tafel = new THREE.Group(), glas = maakGlas(), zeef = maakZeef(), bakje = maakBakje(), vocht = maakVocht(), straal = maakStraal(), damp = maakDamp();
  tafel.add(glas, zeef, bakje, vocht.mesh, straal.mesh, damp.mesh); scene.add(tafel);
  const DN = 300, dosis = gooi(DN), dosisM: Maten = []; meng(dosis, smaken[0], dosisM, 1.05); tafel.add(dosis);

  /* ---------- letters rondom ---------- */
  const RING = 7.2, ring = new THREE.Group(); scene.add(ring);
  const letterMat = new THREE.MeshPhysicalMaterial({ color: 0xfff7ec, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, emissive: 0xfff0e0, emissiveIntensity: 0.22 });
  const letters: { m: THREE.Mesh; s: number; n: number }[] = []; let lang = 0;
  { const cache = new Map<string, THREE.BufferGeometry>(), schaal = 3.5 / font.data.resolution;
    for (const c of "Let's twist to happiness!") {
      const g = (font.data.glyphs as Record<string, { ha: number }>)[c];
      if (c !== " ") {
        let geo = cache.get(c);
        if (!geo) { geo = new THREE.ExtrudeGeometry(font.generateShapes(c, 3.5), { depth: 0.34, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.12, bevelSegments: 5, curveSegments: 10 }); geo.translate((-g.ha * schaal) / 2, 0, -0.17); cache.set(c, geo); }
        const m = new THREE.Mesh(geo, letterMat); ring.add(m); letters.push({ m, s: lang + (g.ha * schaal) / 2, n: letters.length });
      }
      lang += g.ha * schaal + 0.1;
    }
    lang += 2.6; }

  /* ---------- foto's in een spiraal ---------- */
  const spiraal = new THREE.Group(); scene.add(spiraal);
  const fotos = ["draaien", "bank", "zeefje", "samen", "kast", "buiten", "boven", "cadeau"], lader = new THREE.TextureLoader();
  const FR = 3.7, fotoGeo = new THREE.CylinderGeometry(FR, FR, 3.3, 24, 1, true, -0.297, 0.594);
  const fotoTex = await Promise.all(fotos.map((f) => lader.loadAsync(`/twistea/${f}.webp`)));
  const panelen = fotoTex.map((t) => {
    t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; const g = new THREE.Group();
    for (const kant of [THREE.FrontSide, THREE.BackSide] as const) g.add(new THREE.Mesh(fotoGeo, new THREE.ShaderMaterial({
      uniforms: { t: { value: t }, om: { value: kant === THREE.BackSide ? 1 : 0 } }, side: kant, transparent: true,
      vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform sampler2D t; uniform float om; varying vec2 v; void main(){ vec2 q=abs((v-.5)*vec2(2.2,3.3))-vec2(1.1,1.65)+.14; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.14; float a=1.-smoothstep(-fwidth(d),0.,d); if(a<.01) discard;
        gl_FragColor=vec4(texture2D(t,vec2(mix(v.x,1.-v.x,om),v.y)).rgb*mix(1.,.8,om),a); }`,
    })));
    spiraal.add(g); return g;
  });
  meld({ laden: 0.8 });

  /* ---------- pagina meten ---------- */
  type Sectie = { el: HTMLElement; id: string; top: number; h: number; stappen: { el: HTMLElement; van: number; tot: number; smaak: number }[] };
  const secties: Sectie[] = [...document.querySelectorAll<HTMLElement>("[data-fase]")].map((el) => ({
    el, id: el.dataset.fase!, top: 0, h: 0, stappen: [...el.querySelectorAll<HTMLElement>("[data-van]")].map((e) => ({ el: e, van: +e.dataset.van!, tot: +e.dataset.tot!, smaak: +(e.dataset.smaak ?? -1) })),
  }));
  let B = 1, H = 1, smal = false, dpr = Math.min(devicePixelRatio, 1.75);
  function meet() {
    B = canvas.clientWidth; H = canvas.clientHeight; smal = B / H < 0.95;
    renderer.setPixelRatio(dpr); renderer.setSize(B, H, false); camera.aspect = B / H; kamerU.beeld.value = B / H;
    for (const s of secties) { const r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.h = r.height; }
  }
  const oog = new ResizeObserver(meet); oog.observe(document.body); oog.observe(canvas); meet();

  /* ---------- toestand ---------- */
  let gekozen = 0, tA = -1, tB = -1, kopje: Kopje = "klaar", autoA = false, autoB = false;
  let keus: (number | null)[] = Array(6).fill(null), plek = 0, laatste = -1;
  const val = armen.map(() => ({ h: 9, v: 0, peil: 1 }));
  let nu = 0, rot = -0.35, vrij = rot, snel = 0, wasVrij = true, ringS = 0, gz = 0, vorigeBesturing = "";
  // Smakenkiezer: loopt door als een draaischijf, dus 6 is weer dezelfde smaak als 0
  let smaakF = 0, smaakDoel = 0, aangeraakt = false, wacht = 0, gemeld = 0;
  const rond = (x: number) => ((Math.round(x) % 6) + 6) % 6;
  const toon = (k: number) => { aangeraakt = true; smaakDoel = k + 6 * Math.round((smaakF - k) / 6); };
  let cam: Pose | null = null, knopDraai = 0;
  const muis = { x: 0, y: 0, gx: 0, gy: 0 };

  const zetKopje = (k: Kopje) => { if (k !== kopje) { kopje = k; meld({ kopje: k }); } };
  const kies = (i: number) => { gekozen = i; tA = tB = -1; knopDraai = 0; meng(dosis, smaken[i], dosisM, 1.05); vocht.u.kleur.value.copy(rauw(smaken[i].thee)); zetKopje("klaar"); meld({ smaak: i }); };
  const doeDraai = () => { if (tA < 0) { tA = nu; zetKopje("draait"); } };
  const doeWater = () => { if (tB < 0 && kopje === "dosis") { tB = nu; zetKopje("schenkt"); } };
  const trekAan = (a: Arm, s: number) => { if (a.smaak !== s) { a.smaak = s; a.kern.material = kast[s].kern; meng(a.strook, smaken[s], a.maten, 1.15); herschik(a); } a.koker.trek(s); };
  const herschik = (a: Arm) => { const M = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); for (let k = 0; k < a.strook.count; k++) { a.strook.getMatrixAt(k, M); M.decompose(p, q, s); a.strook.setMatrixAt(k, M.compose(p, q, a.maten[k])); } a.strook.instanceMatrix.needsUpdate = true; };
  const meldKeus = () => meld({ keus: [...keus] });
  const leg = (s: number) => { const p = keus.indexOf(null); if (p < 0) return; keus[p] = s; laatste = s; trekAan(armen[p], s); val[p].h = Math.max(val[p].h, 5); val[p].v = 0; plek = p; meldKeus(); };
  kies(0);

  /* ---------- slepen ---------- */
  let sleep: { x: number; id: number; ver: number; van: number; dx: number } | null = null; const straalkast = new THREE.Raycaster(), punt = new THREE.Vector2();
  const opKnop = (x: number, y: number) => { if (vorigeBesturing !== "kopje") return false; punt.set((x / B) * 2 - 1, 1 - (y / H) * 2); straalkast.setFromCamera(punt, camera); return straalkast.intersectObject(armen[gekozen].knop, true).length > 0; };
  const neer = (e: PointerEvent) => { if ((e.target as HTMLElement).closest("a,button")) return; sleep = { x: e.clientX, id: e.pointerId, ver: 0, van: smaakDoel, dx: 0 }; };
  const beweeg = (e: PointerEvent) => {
    muis.gx = e.clientX / B - 0.5; muis.gy = e.clientY / H - 0.5;
    if (sleep && e.pointerId === sleep.id) { const dx = e.clientX - sleep.x; sleep.x = e.clientX; sleep.ver += Math.abs(dx); sleep.dx += dx; if (vorigeBesturing === "smaken" && sleep.ver > 6) { aangeraakt = true; smaakDoel = sleep.van - sleep.dx / (smal ? 170 : 240); document.documentElement.classList.add("sleept"); } if (wasVrij) { vrij += dx * 0.0075; snel = lerp(snel, dx * 0.0075 * 60, 0.4); if (sleep.ver > 6) document.documentElement.classList.add("sleept"); } }
    else if (e.pointerType === "mouse") canvas.parentElement!.classList.toggle("opknop", opKnop(e.clientX, e.clientY));
  };
  const los = (e: PointerEvent) => { if (sleep && sleep.ver < 6 && e.type === "pointerup" && opKnop(e.clientX, e.clientY)) doeDraai(); if (sleep && smaakDoel % 1) { const d = smaakDoel - sleep.van; smaakDoel = sleep.van + (Math.abs(d) > 0.12 ? Math.sign(d) * Math.max(1, Math.round(Math.abs(d))) : 0); } sleep = null; document.documentElement.classList.remove("sleept"); };
  addEventListener("pointerdown", neer); addEventListener("pointermove", beweeg); addEventListener("pointerup", los); addEventListener("pointercancel", los);

  /* ---------- camerastanden ---------- */
  function stand(id: string, p: number): Pose {
    switch (id) {
      case "smaken": { const bocht = Math.abs(smaakF - Math.round(smaakF)) * 2;
        return smal ? pose(15 + bocht * 2, 0, 1.6, 0, 4.3, 0.6, 0, 0.235) : pose(10.4 + bocht * 2.2, 0.1, 1.5, 0, 4.6, 0.7, -0.22, 0); }
      case "vullen": return smal ? pose(20, 0.05, 1.8, 0, 4.9, 0.6, 0, 0.17) : pose(lerp(13.4, 11.6, zacht((p - 0.82) / 0.18)), lerp(-0.12, 0.14, p), 1.6, 0, 5, 0.6, 0.17, 0);
      case "kopje": {
        const a = smal ? pose(16.5, 0.2, 2.1, 0.3, 2.1, 1, 0, 0.16) : pose(11.6, 0.3, 2.0, 0.35, 2.2, 1.1, 0.17, 0);
        const b = smal ? pose(9.6, 0.34, 2.0, G.x - 0.1, 1.1, G.z, 0, 0.16) : pose(7.6, 0.42, 1.5, G.x - 0.1, 1.05, G.z, 0.16, 0);
        return meng2(a, b, gz); }
      case "fotos": return smal ? pose(21, 0, 1.2, 0, 3.2, 0, 0, 0.1) : pose(18.5, 0, 1.4, 0, 3.2, 0, 0.215, 0);
      case "stel": return smal ? pose(23, 0, 3.6, 0, 3.6, 0, 0, 0.215) : pose(16, 0, 3.6, 0, 3.45, 0, 0.19, 0);
      default: return smal ? pose(22, 0, 1.9, 0, 3.3, 0, 0, 0.185) : pose(17, 0, 1.8, 0, 3.15, 0, 0, 0.055);
    }
  }
  const w = (id: string, i: number, t: number) => (secties[i]?.id === id ? 1 - t : 0) + (secties[i + 1]?.id === id ? t : 0);

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), P = new THREE.Vector3(), P2 = new THREE.Vector3(), nul = new THREE.Vector3(1e-5, 1e-5, 1e-5), S = new THREE.Vector3();
  const rnd = Float32Array.from({ length: 6000 }, () => Math.random()), rr = (i: number, k: number) => rnd[(i * 7 + k * 1301) % 6000];
  const zetStuk = (m: THREE.InstancedMesh, i: number, p: THREE.Vector3, s: THREE.Vector3, d: number) => { Eu.set(rr(i, 1) * 6.3 + d, rr(i, 2) * 6.3 + d * 0.7, rr(i, 3) * 6.3); m.setMatrixAt(i, M.compose(p, Q.setFromEuler(Eu), s)); };

  function teken(dt: number) {
    nu += dt;
    const y = scrollY; let i = 0; while (i < secties.length - 1 && y >= secties[i + 1].top - 1) i++;
    const s = secties[i], p = clamp((y - s.top) / Math.max(1, s.h - H), 0, 1), t = i < secties.length - 1 ? clamp((y - (s.top + s.h - H)) / H, 0, 1) : 0;
    const tz = smoothstep(t, 0, 0.96), stuur = t > 0.5 ? secties[i + 1] : s, sp = t > 0.5 ? 0 : p, id = stuur.id;
    const W = (n: string) => w(n, i, t);

    if (id === "smaken") {
      // Zolang niemand iets aanraakt draait hij één rondje langs alle smaken
      if (!aangeraakt && t < 0.05 && smaakDoel < 6) { wacht += dt; if (wacht > 3.4) { wacht = 0; smaakDoel++; } }
    }
    smaakF = lerp(smaakF, smaakDoel, 1 - Math.exp(-dt * (sleep ? 14 : 5.5))); if (Math.abs(smaakF - smaakDoel) < 0.001) smaakF = smaakDoel;
    const toonNu = rond(smaakF); if (rond(smaakDoel) !== gemeld) { gemeld = rond(smaakDoel); meld({ toon: gemeld }); }
    for (const z of secties) for (const k of z.stappen) if (k.smaak >= 0) k.el.classList.toggle("aan", z === stuur && (t < 0.3 || t > 0.72) && k.smaak === toonNu && Math.abs(smaakF - Math.round(smaakF)) < 0.3); else k.el.classList.toggle("aan", z === stuur && (t < 0.3 || t > 0.72) && sp >= k.van && (sp < k.tot || k.tot >= 1));

    /* draaien */
    const isVrij = id === "start" || id === "slot";
    if (isVrij) {
      if (!wasVrij) { vrij = rot; snel = 0; }
      if (!sleep) { vrij += (snel + 0.16) * dt; } snel *= Math.exp(-dt * (sleep ? 12 : 1.6));
      rot = lerp(rot, vrij, 1 - Math.exp(-dt * 14));
    } else {
      const doel = id === "smaken" ? -smaakF * STAP : id === "vullen" ? -5 * STAP : id === "kopje" ? -gekozen * STAP : id === "fotos" ? -gekozen * STAP - sp * TAU : -plek * STAP;
      rot = lerp(rot, doel + TAU * Math.round((rot - doel) / TAU), 1 - Math.exp(-dt * (id === "smaken" ? 11 : 5)));
    }
    wasVrij = isVrij; draaier.rotation.y = rot;

    /* kamer */
    const wens = id === "start" ? smaken[0].kamer : id === "smaken" ? smaken[toonNu].kamer : id === "vullen" ? smaken[5].kamer : id === "kopje" ? smaken[gekozen].kamer
      : id === "stel" ? (laatste < 0 ? ZAND : smaken[laatste].kamer) : id === "slot" ? smaken[1].kamer : ZAND;
    if (wens !== kamerNu) { kamerU.a.value.copy(kamerU.t.value > 0.5 ? kamerU.b.value : kamerU.a.value); kamerU.b.value.copy(rauw(wens)); kamerU.t.value = 0; kamerNu = wens; document.documentElement.style.setProperty("--kamer", wens); }
    kamerU.t.value = Math.min(1, kamerU.t.value + dt / 0.95 * (0.35 + kamerU.t.value * 1.5));

    if (id !== vorigeBesturing) { if (vorigeBesturing === "kopje") { autoA = autoB = false; } vorigeBesturing = id; document.documentElement.dataset.toneel = id; if (id === "stel") plek = Math.max(0, keus.indexOf(null)); }

    /* kokers op hun plek */
    const wv = W("vullen"), q = secties[i + 1]?.id === "vullen" ? t - 1 : s.id === "vullen" ? p : 1, vult = wv > 0 && (q < 1 || s.id === "vullen") && !(s.id === "vullen" && t > 0.02 && q >= 1);
    const vol = keus.every((k) => k !== null), eigen = id === "stel" || (id === "slot" && vol);
    armen.forEach((a, k) => {
      const v = val[k], zit = id === "stel" ? keus[k] !== null : nu > 0.25 + k * 0.13;
      if (eigen) { if (keus[k] !== null) trekAan(a, keus[k]!); } else if (v.h > 7 || a.smaak !== k) trekAan(a, k);
      if (zit) { v.v -= 34 * dt; v.h += v.v * dt; if (v.h < 0) { v.h = 0; v.v = v.v < -1.2 ? -v.v * 0.24 : 0; } }
      else { v.v = Math.min(v.v + 26 * dt, 14); v.h = Math.min(9, v.h + v.v * dt); if (v.h >= 9) v.v = 0; }
      v.peil = lerp(v.peil, zit ? 1 : 0, 1 - Math.exp(-dt * 5));
      const g = a.koker.groep; g.position.set(0, KOKER_Y + v.h, 0); g.rotation.z = 0; g.visible = v.h < 8.9;
      let peil = v.peil;
      if (k === 5 && vult) {
        const f = smal ? 0.66 : 1, [x, yy, z, d] = sleutels(q, [[-1, 0, 0, 0, 0], [-0.72, 0, 2.35, 0, 0], [-0.4, -1.7 * f, 2.5, 0.5, 0.06], [-0.08, -2.15 * f, 0.9, 0.75, 0], [0.04, -2.15 * f, 0.9, 0.75, 0], [0.15, -1.3 * f, 3.1, 0.8, -0.12], [0.27, 2.3 * f, 0.9, 0.9, -0.3], [0.62, 2.3 * f, 1.0, 0.9, -0.26], [0.74, 0, 2.7, 0, 0], [0.88, 0, 0, 0, 0]]);
        g.position.set(x, KOKER_Y + yy, z); g.rotation.z = d; g.visible = true;
        peil = q < 0 ? 1 - smoothstep(q, -0.8, -0.45) : smoothstep(q, 0.38, 0.6);
        const [ox, oy, oz, od] = sleutels(q, [[-0.7, -8, 5, 0.75, 0], [-0.08, -2.15 * f, KOKER_Y + 0.9 - KAP, 0.75, 0], [0.17, -2.15 * f, KOKER_Y + 0.9 - KAP, 0.75, 0], [0.29, -1.84, 6.6, 0, -0.75], [0.37, -1.84, 7.06, 0, -2.0], [0.57, -1.84, 7.12, 0, -2.12], [0.7, -7, 8.4, 0, -1]]);
        onder.groep.position.set(ox, oy, oz); onder.groep.rotation.z = od; onder.thee.position.y = lerp(1.5, 0.3, smoothstep(q, 0.36, 0.56));
      }
      a.kern.scale.y = Math.max(0.001, peil * 2.02); a.kern.visible = peil > 0.01; a.strook.visible = peil > 0.03 && !(k === 5 && vult && q > 0.3 && q < 0.62);
      const sy = Math.min(1, peil * 4); a.strook.scale.y = sy; a.strook.position.y = BUIS.onder * (1 - sy);
    });
    onder.groep.visible = vult && q > -0.72 && q < 0.72; vul.visible = vult && q > 0.34 && q < 0.92;
    if (vul.visible) {
      for (let k = 0; k < VN; k++) {
        const b = k / VN, qb = 0.36 + b * 0.2, f = (q - qb) / 0.045;
        if (f <= 0) { zetStuk(vul, k, P.set(0, 5, 0), nul, 0); continue; }
        const a = rr(k, 4) * TAU, eind = BUIS.onder + b * 2.02 + 0.03, g = Math.min(1, f);
        P.set(lerp(-0.34 + rr(k, 5) * 0.12, Math.sin(a) * 0.437, g), lerp(5.95 + rr(k, 6) * 0.1, eind, g * g), lerp((rr(k, 7) - 0.5) * 0.5, Math.cos(a) * 0.437, g));
        zetStuk(vul, k, P, vulM[k], g < 1 ? f * 5 : 0);
      }
      vul.instanceMatrix.needsUpdate = true;
    }

    /* zwevende thee rond de gekozen koker */
    const ws = W("smaken"); zweef.visible = ws > 0.02;
    if (zweef.visible) {
      const n = toonNu; if (n !== zweefSmaak) { zweefSmaak = n; meng(zweef, smaken[n], zweefM, 2.1); }
      const rust = Math.abs(smaakF - Math.round(smaakF)) * 2, groot = zacht((1 - rust) * 1.2) * zacht(ws);
      for (let k = 0; k < zweef.count; k++) {
        const a = rr(k, 1) * TAU + nu * (0.16 + rr(k, 2) * 0.16) + rust * 2.4, straalR = 1.2 + rr(k, 3) * 0.75 + rust * 1.1;
        P.set(Math.sin(a) * straalR - (smal ? 0 : 0.35), 4.5 + (rr(k, 4) - 0.5) * 4.4 + Math.sin(nu * 0.6 + k) * 0.12, R + Math.cos(a) * straalR);
        const voor = P.z > R + 0.5 && Math.abs(P.x) < 0.66 ? 0 : smal ? 1 : 1 - smoothstep(P.x, 1.15, 1.45); // het etiket blijft leesbaar
        zetStuk(zweef, k, P, S.copy(zweefM[k]).multiplyScalar(Math.max(1e-4, groot * voor)), nu * (0.4 + rr(k, 5)));
      }
      zweef.instanceMatrix.needsUpdate = true;
    }

    kopjeThee(dt, W("kopje"), id === "kopje" ? sp : -1);

    /* letters */
    const wl = i === 0 ? 1 - tz : W("slot") > 0 ? zacht(W("slot")) : 0; ring.visible = wl > 0.01;
    if (ring.visible) {
      ringS += dt * 0.62 - snel * dt * 1.1; const hoogte = smal ? -0.7 : 3.55;
      for (const l of letters) {
        let a = ((l.s - ringS - 4.5) % lang + lang) % lang; if (a > lang / 2) a -= lang;
        const h = a / RING, op = 1 - smoothstep(Math.abs(h), 1.15, 1.45), in1 = zacht((nu - 0.5 - Math.abs(a) * 0.06) * 1.2);
        l.m.visible = op > 0; if (op <= 0) continue;
        l.m.position.set(Math.sin(h) * RING, hoogte + Math.sin(nu * 1.3 + l.n * 0.6) * 0.07 - (1 - in1) * 9 + (1 - wl) * 7, -Math.cos(h) * RING + 1.4);
        l.m.rotation.set(0, -h * 0.92, Math.sin(nu * 0.9 + l.n) * 0.025); l.m.scale.setScalar(Math.max(0.001, op));
      }
    }

    /* foto's */
    const wf = W("fotos"); spiraal.visible = wf > 0.01;
    if (spiraal.visible) {
      const pf = s.id === "fotos" ? p * 7.2 + t * 2.4 : (t - 1) * 2.4;
      panelen.forEach((g, k) => { const d = k - pf; g.rotation.y = d * 1.05; g.position.y = 3.2 - d * 1.3; g.scale.setScalar(1); g.visible = Math.abs(d) < 5; });
    }

    /* camera */
    const doel = meng2(stand(s.id, p), t > 0 ? stand(secties[i + 1].id, 0) : stand(s.id, p), tz);
    if (!cam) cam = doel; else { const f = 1 - Math.exp(-dt * 9); for (const k in cam) cam[k as keyof Pose] = lerp(cam[k as keyof Pose], doel[k as keyof Pose], f); }
    muis.x = lerp(muis.x, muis.gx, 1 - Math.exp(-dt * 4)); muis.y = lerp(muis.y, muis.gy, 1 - Math.exp(-dt * 4));
    const hk = cam.hoek + muis.x * 0.16, start = (1 - zacht(nu / 1.8)) * 5;
    camera.position.set(cam.x + Math.sin(hk) * (cam.r + start), cam.y + cam.hoog + muis.y * 0.7, cam.z + Math.cos(hk) * (cam.r + start)); camera.lookAt(cam.x, cam.y, cam.z);
    camera.setViewOffset(B, H, -cam.sx * B, cam.sy * H, B, H); kamerU.mid.value.set(0.5 + cam.sx, 0.5 + cam.sy);
    renderer.render(scene, camera);
  }

  /** Van knop tot kopje: dosering in het bakje, bakje in het zeefje, water erbij, laten trekken. */
  function kopjeThee(dt: number, wk: number, p: number) {
    tafel.visible = wk > 0.01;
    if (p > 0.34 && !autoA) { autoA = true; doeDraai(); } if (p > 0.62 && !autoB && kopje === "dosis") { autoB = true; doeWater(); }
    if (!tafel.visible && tA < 0) { armen[gekozen].knop.rotation.z = 0; return; }
    const a = tA < 0 ? -1 : nu - tA, b = tB < 0 ? -1 : nu - tB;
    if (a > 2.3 && tB < 0) zetKopje("dosis"); if (b > 4.7 && b < 8) zetKopje("trekt"); if (b > 9.3) zetKopje("drink");
    knopDraai = a < 0 ? 0 : -zacht(a / 1.7) * TAU; armen.forEach((x, k) => (x.knop.rotation.z = k === gekozen ? knopDraai : 0));
    gz = lerp(gz, b > 0.25 ? 1 : 0, 1 - Math.exp(-dt * 2.6));

    const kom = (1 - zacht(wk)) * 9;
    glas.position.set(G.x + kom, 0, G.z); glas.rotation.y = 0.42;
    // Bakje: van onder de tuit naar boven het glas, kantelen, en terug
    const [bx, by, bz, bd] = b < 0 ? [BAK.x, BAK.y, BAK.z, 0] : sleutels(b, [[0, BAK.x, BAK.y, BAK.z, 0], [0.5, 0.15, 0.75, 2.2, 0], [1.25, G.x - 0.62, 2.0, G.z, 0], [1.85, G.x - 0.5, 1.98, G.z, -1.75], [2.35, G.x - 0.5, 2.0, G.z, -1.9], [3.0, G.x - 1.1, 1.6, G.z - 0.4, 0], [3.7, BAK.x, BAK.y, BAK.z, 0]]);
    bakje.position.set(bx - kom, by, bz); bakje.rotation.z = bd; bakje.updateMatrix();
    // Zeefje: in het glas, en na het trekken terug in zijn bakje
    const zy = GLAS_TOP, [zx, zh, zz] = b < 0 ? [G.x, zy, G.z] : sleutels(b, [[8.1, G.x, zy, G.z], [8.7, G.x, zy + 1.15, G.z], [9.4, BAK.x + 0.1, 1.75, BAK.z + 1.15], [10, BAK.x, BAK.y + 0.83, BAK.z]]);
    zeef.position.set(zx + kom, zh, zz); zeef.rotation.y = 0.42;

    const peil = b < 0 ? 0 : zacht((b - 2.75) / 2.0), hoog = Math.max(0.001, peil * 1.02);
    vocht.mesh.visible = peil > 0.002; vocht.mesh.position.set(G.x + kom, 0.1, G.z); vocht.mesh.scale.y = hoog;
    vocht.u.tijd.value = nu; vocht.u.trek.value = b < 0 ? 0 : zacht((b - 3.6) / 4.6);
    const giet = b < 0 ? 0 : smoothstep(b, 2.6, 2.8) * (1 - smoothstep(b, 4.5, 4.7)); straal.mesh.visible = giet > 0; straal.u.dekking.value = giet; straal.u.tijd.value = nu;
    const val0 = b < 0 ? 0 : clamp((b - 2.55) / 0.3, 0, 1), einde = lerp(7, 0.1 + hoog, val0 * val0); straal.mesh.position.set(G.x + 0.05, einde, G.z); straal.mesh.scale.y = Math.max(0.01, 8 - einde);
    damp.u.tijd.value = nu; damp.u.dekking.value = b < 0 ? 0 : 0.5 * smoothstep(b, 3.6, 6); damp.mesh.visible = damp.u.dekking.value > 0; damp.mesh.position.set(G.x, 1.1, G.z); damp.mesh.lookAt(camera.position.x, 1.1, camera.position.z);

    // Elk stukje thee volgt dezelfde weg
    for (let k = 0; k < DN; k++) {
      const f = k / DN, start = 0.3 + f * 1.25, v = (a - start) / 0.52;
      if (a < 0 || v <= 0) { zetStuk(dosis, k, P.set(0, 2.4, R), nul, 0); continue; }
      const an = rr(k, 1) * TAU, ra = Math.sqrt(rr(k, 2)) * 0.33, laag = 0.055 + (1 - ra / 0.34) * 0.15 * f + rr(k, 3) * 0.02;
      let draaiing = 0;
      P.set(Math.cos(an) * ra, laag, Math.sin(an) * ra).applyMatrix4(bakje.matrix);
      if (v < 1) { P2.set(BAK.x + (rr(k, 4) - 0.5) * 0.24, TUIT_Y, BAK.z + (rr(k, 5) - 0.5) * 0.24); P.set(lerp(P2.x, P.x, v), lerp(P2.y, P.y, v * v), lerp(P2.z, P.z, v)); draaiing = v * 6; }
      const wegT = 1.62 + rr(k, 6) * 0.55, u = b < 0 ? 0 : (b - wegT) / 0.3;
      if (u > 0) {
        const g = Math.min(1, u), nat = b < 0 ? 0 : smoothstep(b, 2.9, 4.4), zw = an + nu * 0.35 * nat, r2 = ra * 0.86;
        P2.set(zeef.position.x + Math.cos(zw) * r2, zeef.position.y - 0.74 + rr(k, 7) * 0.1 + nat * (rr(k, 8) * 0.5) * (1 - smoothstep(b, 7.6, 8.6) * 0.8), zeef.position.z + Math.sin(zw) * r2);
        P.set(lerp(G.x - 0.18, P2.x, g), lerp(P.y, P2.y, g * g), lerp(P.z, P2.z, g)); draaiing = g < 1 ? u * 4 : nat * nu * 0.2;
      }
      zetStuk(dosis, k, P, dosisM[k], draaiing);
    }
    dosis.instanceMatrix.needsUpdate = true;
  }
  const GLAS_TOP = 1.33;

  /* ---------- lus ---------- */
  await renderer.compileAsync(scene, camera); meld({ laden: 0.95 });
  let raf = 0, vorige = 0, som = 0, beelden = 0, gemeten = 0;
  const lus = (t: number) => {
    raf = requestAnimationFrame(lus); const ms = vorige ? t - vorige : 16; vorige = t; teken(Math.min(ms, 50) / 1000);
    if (ms < 200) { som += ms; beelden++; }
    if (beelden === 45) { const g = som / 45; som = beelden = 0; if (++gemeten > 2 && g > 21 && dpr > 1) { dpr = Math.max(1, dpr * 0.82); meet(); } }
  };
  // Eén keer alles tekenen, zodat er later niets hapert
  for (const o of [tafel, spiraal, zweef, vul, onder.groep, ring]) o.visible = true; renderer.render(scene, camera);
  raf = requestAnimationFrame(lus); meld({ laden: 1, smaak: 0 });

  return {
    kies, toon, draai: doeDraai, water: doeWater, opnieuw: () => kies(gekozen), leg,
    haal(k) { keus[k] = null; plek = k; meldKeus(); },
    leeg() { keus = Array(6).fill(null); plek = 0; laatste = -1; meldKeus(); },
    verras() { keus = Array(6).fill(null); const r = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5); meldKeus(); r.forEach((x, k) => setTimeout(() => leg(x), 250 + k * 420)); },
    stop() {
      cancelAnimationFrame(raf); delete document.documentElement.dataset.toneel; oog.disconnect(); removeEventListener("pointerdown", neer); removeEventListener("pointermove", beweeg); removeEventListener("pointerup", los); removeEventListener("pointercancel", los);
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); }); renderer.dispose();
    },
  };
}
