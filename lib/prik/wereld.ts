import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { series } from "./series";
import { laadLetters } from "./print";
import { BAL, LADE_SCHAAL, TEE, ladePlek, letterMat, maakBal, maakDoos, maakDriver, maakGras, maakSpat, maakTee, maakVlag, studio, wind, type Doos } from "./model";

export type Slag = "prikt" | "ligt" | "klaar" | "laadt" | "vliegt" | "uit";
export type Uitslag = { meters: number; soort: "rol" | "water" | "kort" | "green" | "albatros" | "ver" };
export type Melding = { laden?: number; toon?: number; slag?: Slag; uitslag?: Uitslag; keus?: number[]; dicht?: boolean };
export type Wereld = { toon(i: number): void; laad(): void; los(): void; opnieuw(): void; leg(i: number): void; haal(i: number): void; leeg(): void; verras(): void; naam(n: string): void; stop(): void };

const { clamp, smoothstep, lerp } = THREE.MathUtils;
const zacht = (x: number) => { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
const naar = (a: number, b: number, dt: number, k: number) => lerp(a, b, 1 - Math.exp(-dt * k));
type Pose = { r: number; hoek: number; hoog: number; x: number; y: number; z: number; sx: number; sy: number };
const pose = (r: number, hoek: number, hoog: number, x: number, y: number, z: number, sx = 0, sy = 0): Pose => ({ r, hoek, hoog, x, y, z, sx, sy });
const meng = (a: Pose, b: Pose, t: number) => { const o = {} as Pose; for (const k in a) o[k as keyof Pose] = lerp(a[k as keyof Pose], b[k as keyof Pose], t); return o; };

/** De plekken staan onder elkaar; de camera zakt mee met het scrollen. */
const PLEK: Record<string, number> = { start: 0, series: -26, slag: -52, doos: -82, slot: -108 };
const HOLE = 240, KAMER_SLAG = "#9adcff", KAMER_DOOS = "#ffd60a", KAMER_SLOT = "#ff9a4d";

export async function maakWereld(canvas: HTMLCanvasElement, meld: (m: Melding) => void): Promise<Wereld> {
  meld({ laden: 0.1 });
  const html = document.documentElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.5, 160); scene.environment = studio(renderer); scene.environmentIntensity = 0.8;
  const [font] = await Promise.all([new FontLoader().loadAsync("/prik/rammetto.json"), laadLetters()]);
  meld({ laden: 0.35 }); await new Promise((r) => setTimeout(r));
  const licht = Math.min(innerWidth, innerHeight) < 700;

  /* ---------- kamer: de nieuwe kleur rolt als een heuvel omhoog ---------- */
  const rauw = (h: string) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace);
  const kamerU = { a: { value: rauw(series[0].kamer) }, b: { value: rauw(series[0].kamer) }, t: { value: 1 }, beeld: { value: 1 } }; let kamerNu = series[0].kamer;
  const kamer = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: kamerU, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,1.,1.); }",
    fragmentShader: `uniform vec3 a,b; uniform float t,beeld; varying vec2 v;
      void main(){ float x=v.x*beeld, kam=t*1.5-.25+sin(x*2.1+1.)*.11*(1.-t)+sin(x*4.7)*.035*(1.-t);
        float w=t>=1.?1.:1.-smoothstep(kam-.002,kam+.002,v.y); gl_FragColor=vec4(mix(a,b,w),1.); }`,
  })); kamer.frustumCulled = false; kamer.renderOrder = -10; scene.add(kamer);

  const zon = new THREE.DirectionalLight(0xfff4e2, 2.7); zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048);
  Object.assign(zon.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 1, far: 44 }); zon.shadow.radius = 4; zon.shadow.bias = -0.0004; zon.shadow.normalBias = 0.03; scene.add(zon, zon.target);

  const toneel: Record<string, THREE.Group> = {}; for (const k in PLEK) { toneel[k] = new THREE.Group(); toneel[k].position.y = PLEK[k]; scene.add(toneel[k]); }
  const vloer = (g: THREE.Group, y: number) => { const v = new THREE.Mesh(new THREE.PlaneGeometry(60, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: 0x06301f, opacity: 0.22 })); v.position.y = y; v.receiveShadow = true; g.add(v); };
  const spat = maakSpat(); scene.add(spat.mesh);
  const wP = new THREE.Vector3(), plek = (g: string, x: number, y: number, z: number) => wP.set(x, y + PLEK[g], z);

  /* ---------- 1. het woordmerk ---------- */
  const EM = 4.1, DIK = 1.9, VOOR = 1.7;
  const st = toneel.start, plag = maakGras(12.6, 3.4, DIK, licht, 0.7, 0.34); st.add(plag); vloer(st, -DIK - 0.12);
  type Letter = { o: THREE.Object3D; x: number; y: number; z: number; hoek: number; hs: number; kan: number; ks: number; vy: number; wacht: number; los: boolean };
  const letters: Letter[] = [], rood = letterMat(series[0].a), glief = font.data.glyphs as unknown as Record<string, { ha: number }>, eh = (c: string) => (glief[c].ha / font.data.resolution) * EM;
  const IB = 1.62, totaal = eh("p") + eh("r") + IB + eh("k"); let lx = -totaal / 2, teeX = 0;
  for (const c of "prik") {
    if (c === "i") { teeX = lx + IB / 2 - 0.05; lx += IB; continue; }
    const b = eh(c), geo = new THREE.ExtrudeGeometry(font.generateShapes(c, EM), { depth: 0.9, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.1, bevelSegments: 5, curveSegments: 14 }).translate(-b / 2, 0, -0.45);
    const m = new THREE.Mesh(geo, rood); m.castShadow = m.receiveShadow = true; st.add(m); letters.push({ o: m, x: lx + b / 2, y: 0, z: VOOR, hoek: 0, hs: 0, kan: 0, ks: 0, vy: 0, wacht: 0.15 + letters.length * 0.14, los: true }); m.position.y = 9; lx += b;
  }
  const iTee = maakTee(series[0]); iTee.scale.set(1.75, 1.22, 1.75); st.add(iTee); const iTop = 2.42, iBal = maakBal(); st.add(iBal); const BS = 0.88; iBal.scale.setScalar(BS);
  let iY = 8, iV = 0, iIn = false, bY = 13, bV = 0, bLos = true, bDraai = 0;
  const hop = () => { if (!bLos) { bLos = true; bV = 11.5; bDraai = 7; duw(teeX, 0.9); spat.gooi(plek("start", teeX, 0.1, VOOR), 10, 3); } };
  const duw = (x: number, k: number) => { for (const l of letters) { const d = l.x - x; l.hs -= (Math.sign(d) * k * 5) / (1 + Math.abs(d) * 0.5); l.ks += k * 2 * (Math.random() - 0.3); } };

  /* ---------- 2. zes series op een rij ---------- */
  const se = toneel.series, AFST = 3.1, rij = new THREE.Group(); se.add(rij);
  { const g = maakGras(AFST * 5 + 30, 2.6, 1.6, true, 0.3, 0.32); g.position.x = AFST * 2.5; rij.add(g); }
  const tees = series.map((s, i) => { const t = maakTee(s); t.position.x = i * AFST; rij.add(t); return { t, op: 0, draai: 0 }; });
  let serieF = 0, serie = 0, aangeraakt = false, wacht = 0;
  const kiesSerie = (i: number) => { i = clamp(i, 0, 5); if (i !== serie) { serie = i; meld({ toon: i }); } };

  /* ---------- 3. de slag ---------- */
  const sl = toneel.slag, afslag = maakGras(8, 6.5, 1.5, licht, 1.4, 0.3); sl.add(afslag); vloer(sl, -1.62);
  const VLAG = new THREE.Vector3(-1.5, -1.6, -46), VIJVER = new THREE.Vector3(4, -2.4, -22);
  const green = maakGras(19, 13, 1.8, true, 6, 0.2), vlag = maakVlag(); green.position.copy(VLAG); green.position.x += 1; vlag.groep.position.copy(VLAG); sl.add(green, vlag.groep);
  const poel = maakGras(13, 7.5, 1.5, true, 3.7, 0.4, [5, 2.7]); poel.position.copy(VIJVER);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 60).rotateX(-Math.PI / 2).scale(5, 1, 2.6), new THREE.MeshPhysicalMaterial({ color: 0x1f8bff, emissive: 0x0b55d8, emissiveIntensity: 0.5, roughness: 0.3, envMapIntensity: 0.4 })); water.position.copy(VIJVER); water.position.y += 0.1; sl.add(poel, water);
  const sTee = maakTee(series[0]), sBal = maakBal(), driver = maakDriver(); sl.add(sTee, sBal, driver);
  const DIEP = 1.25, KOP = TEE - DIEP + BAL - 0.12;
  let slag: Slag = "prikt", kracht = 0, laadT = 0, vluchtT = 0, landing = new THREE.Vector3(), uitslag: Uitslag = { meters: 0, soort: "kort" }, geraakt = false, geland = false, stil3 = 0, autoSlag = false, prikT = 0, balT = -1, geprikt = false, terug = 0;
  const teeV = new THREE.Vector3(), teeP = new THREE.Vector3(), baan = new THREE.Vector3(); let club = 1.5;
  const zetSlag = (s: Slag) => { if (s !== slag) { slag = s; meld({ slag: s }); } };
  const laad = () => { if (slag === "klaar") { laadT = 0; kracht = 0; zetSlag("laadt"); } };
  function losLaten() {
    if (slag !== "laadt") return; const k = kracht, scheef = (Math.random() - 0.5) * 2;
    let m: number, s: Uitslag["soort"];
    if (k < 0.2) { m = 4 + k * 90; s = "rol"; landing.set(scheef * 1.5, 0.3, -2.6); }
    else if (k < 0.62) { m = lerp(80, 150, (k - 0.2) / 0.42); s = "water"; landing.set(VIJVER.x + scheef * 3, VIJVER.y + 0.3, VIJVER.z + scheef); }
    else if (k < 0.78) { m = lerp(165, 215, (k - 0.62) / 0.16); s = "kort"; landing.set(scheef * 6, -9, lerp(-32, -37, (k - 0.62) / 0.16)); }
    else if (k <= 0.93) { const mis = Math.abs(k - 0.86) / 0.075; m = HOLE - mis * 9 * Math.sign(0.86 - k); s = mis < 0.2 ? "albatros" : "green"; if (s === "albatros") { m = HOLE; landing.copy(VLAG).setY(VLAG.y + 0.3); } else landing.set(VLAG.x + scheef * 3 - 2, VLAG.y + BAL * 0.9, VLAG.z + 1.8 + mis * 1.5); }
    else { m = lerp(272, 305, (k - 0.93) / 0.07); s = "ver"; landing.set(VLAG.x + 16 * Math.sign(scheef), 2, -120); }
    uitslag = { meters: Math.round(m), soort: s }; vluchtT = 0; geraakt = geland = false; zetSlag("vliegt");
  }
  const opnieuw = () => { if (slag !== "uit") return; terug = 1; prikT = 0; balT = -1; geprikt = false; kracht = 0; zetSlag("prikt"); };

  /* ---------- 4. je eigen doosje ---------- */
  const ds = toneel.doos, eigen = maakDoos(null), eigenDraai = new THREE.Group(); eigenDraai.add(eigen.groep); ds.add(eigenDraai); vloer(ds, 0);
  let keus: number[] = [], naam = "", open = 1, dicht = false; const vak: ({ t: THREE.Mesh; y: number; v: number; w: number; serie: number } | null)[] = Array(12).fill(null), los3 = ladePlek(0, 0).clone();
  const werkBij = () => { eigen.teken([...keus], naam); meld({ keus: [...keus] }); };
  const zetTee = (k: number, s: number, w: number) => { const oud = vak[k]; if (oud) eigen.lade.remove(oud.t); const t = maakTee(series[s]); t.scale.setScalar(LADE_SCHAAL); eigen.lade.add(t); vak[k] = { t, y: 5.5, v: 0, w, serie: s }; t.visible = false; };
  const leg = (s: number) => { if (keus.length >= 4) return; const n = keus.length; keus.push(s); for (let k = 0; k < 3; k++) zetTee(n * 3 + k, s, k * 0.09); werkBij(); };
  const haalWeg = () => { for (let k = 0; k < 12; k++) { if (vak[k]) eigen.lade.remove(vak[k]!.t); vak[k] = null; } };
  const haal = (i: number) => { keus.splice(i, 1); haalWeg(); keus.forEach((s, n) => { for (let k = 0; k < 3; k++) { zetTee(n * 3 + k, s, 0); vak[n * 3 + k]!.y = 0; } }); werkBij(); };
  const leeg = () => { keus = []; haalWeg(); werkBij(); };

  /* ---------- 5. de stapel ---------- */
  meld({ laden: 0.7 }); await new Promise((r) => setTimeout(r));
  const so = toneel.slot, stapel: { d: Doos; y: number; v: number; doel: number; x: number }[] = []; vloer(so, 0);
  [[0, -2.95, 0, 0.12], [5, 2.95, 0, -0.1], [4, -2.6, 1, -0.16], [1, 2.75, 1, 0.14], [3, -0.1, 2, 0.05], [2, 0.15, 3, -0.2]].forEach(([s, x, laag, dr]) => { const d = maakDoos(series[s]); d.groep.position.set(x, 0, laag % 2 ? 0.1 : -0.1); d.groep.rotation.y = dr; so.add(d.groep); stapel.push({ d, y: 12, v: 0, doel: laag * 0.88, x }); });
  const topBal = maakBal(); so.add(topBal);

  /* ---------- losse spullen die je onderweg voorbij ziet komen ---------- */
  const zweef: { o: THREE.Object3D; y: number; x: number; z: number; s: number }[] = [];
  [-13, -39].forEach((y, k) => { for (let i = 0; i < 7; i++) { const o = i % 4 === 3 ? maakBal() : maakTee(series[(i + k * 2) % 6]); o.castShadow = false; const x = ((i - 3) / 3) * 8 + (Math.random() - 0.5) * 1.5; scene.add(o); zweef.push({ o, y: y + (Math.random() - 0.5) * 7, x, z: -3 + Math.random() * 5, s: Math.random() * 6 }); } });

  /* ---------- pagina meten ---------- */
  const secties = [...document.querySelectorAll<HTMLElement>("section[data-fase]")].map((el) => ({ el, id: el.dataset.fase!, top: 0, h: 0, stappen: [...el.querySelectorAll<HTMLElement>("[data-van]")].map((e) => ({ el: e, van: +e.dataset.van!, tot: +e.dataset.tot! })) }));
  let B = 1, H = 1, smal = false, dpr = Math.min(devicePixelRatio, 1.75);
  function meet() { B = canvas.clientWidth; H = canvas.clientHeight; smal = B / H < 0.95; renderer.setPixelRatio(dpr); renderer.setSize(B, H, false); camera.aspect = kamerU.beeld.value = B / H; for (const s of secties) { const r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.h = r.height; } }
  const oog = new ResizeObserver(meet); oog.observe(document.body); oog.observe(canvas); meet();

  /* ---------- aanwijzen, tikken en vegen ---------- */
  const muis = { x: 0, y: 0, gx: 0, gy: 0 }, straal = new THREE.Raycaster(), punt = new THREE.Vector2(); let nu = 0, nuId = "", sleep: { x: number; x0: number; id: number; van: number } | null = null, vorigLetter = -1;
  const raak = (e: PointerEvent, o: THREE.Object3D[]) => { punt.set((e.clientX / B) * 2 - 1, 1 - (e.clientY / H) * 2); straal.setFromCamera(punt, camera); return straal.intersectObjects(o, false)[0]?.object; };
  const opUi = (e: PointerEvent) => (e.target as HTMLElement).closest("a,button,input,dialog,label,header,footer");
  const neer = (e: PointerEvent) => { if (opUi(e)) return; sleep = { x: e.clientX, x0: e.clientX, id: e.pointerId, van: serie }; };
  const beweeg = (e: PointerEvent) => {
    if (e.pointerType === "mouse") { muis.gx = e.clientX / B - 0.5; muis.gy = e.clientY / H - 0.5; }
    if (sleep && e.pointerId === sleep.id) { sleep.x = e.clientX; if (nuId === "series" && Math.abs(sleep.x - sleep.x0) > 8) { aangeraakt = true; html.classList.add("sleept"); } return; }
    if (e.pointerType !== "mouse" || opUi(e)) return;
    if (nuId === "start") { const o = raak(e, [iBal, iTee, ...letters.map((l) => l.o)]), n = letters.findIndex((l) => l.o === o); if (n >= 0 && n !== vorigLetter) { letters[n].hs += (e.movementX > 0 ? -1 : 1) * 1.6; letters[n].ks += 0.8; } vorigLetter = n; html.classList.toggle("wijst", o === iBal || o === iTee); }
    else if (nuId === "series") html.classList.toggle("wijst", !!raak(e, tees.map((t) => t.t))); else html.classList.remove("wijst");
  };
  const op = (e: PointerEvent) => {
    if (!sleep || e.pointerId !== sleep.id) return; const dx = sleep.x - sleep.x0; html.classList.remove("sleept");
    if (nuId === "series" && Math.abs(dx) > 40 && e.type === "pointerup") kiesSerie(sleep.van - Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / (smal ? 200 : 300))));
    else if (Math.abs(dx) < 8 && e.type === "pointerup") { if (nuId === "start" && raak(e, [iBal, iTee])) hop(); if (nuId === "series") { const n = tees.findIndex((t) => t.t === raak(e, tees.map((x) => x.t))); if (n >= 0) { aangeraakt = true; kiesSerie(n); } } }
    sleep = null;
  };
  addEventListener("pointerdown", neer); addEventListener("pointermove", beweeg); addEventListener("pointerup", op); addEventListener("pointercancel", op);

  /* ---------- camerastanden ---------- */
  let ver = 0;
  function stand(id: string): Pose {
    const y = PLEK[id];
    switch (id) {
      case "series": { const x = serieF * AFST; return smal ? pose(23, 0, 1.6, x, y + 1.9, 0, 0, 0.17) : pose(14.5, 0, 1.1, x, y + 2.75, 0, -0.22, 0); }
      case "slag": { const a = smal ? pose(27, 0.1, 5, 0, y + 1.6, -1, 0, 0.12) : pose(17, 0.1, 3.6, 0, y + 2.3, -1, 0.19, 0), b = smal ? pose(38, 0.1, 9, VLAG.x - 3, y + 3.2, VLAG.z + 8, 0, 0.14) : pose(27, 0.12, 6, VLAG.x - 2.5, y + 3.6, VLAG.z + 5, 0.17, 0); return meng(a, b, ver); }
      case "doos": { const o = zacht(open); return smal ? pose(lerp(24, 27, o), 0, lerp(16, 24, o), 0, y, 0, 0, 0.225) : pose(lerp(11.5, 19, o), lerp(0.16, 0, o), lerp(10, 16.5, o), 0, y + 0.3, 0, -0.235, 0); }
      case "slot": return smal ? pose(45, 0.12, 9, 0, y + 1.9, 0, 0, 0.15) : pose(18.5, 0.12, 3.6, 0, y + 1.95, 0, 0, 0.1);
      default: return smal ? pose(46, 0.1, 2.4, 0, y + 0.8, 0, 0, 0.13) : pose(19.5, 0, 1.5, 0, y + 1.05, 0, 0, 0.1);
    }
  }

  let cam: Pose | null = null; const bezoek: Record<string, number> = {};
  function teken(dt: number) {
    nu += dt; wind.value = nu;
    const y = scrollY; let i = 0; while (i < secties.length - 1 && y >= secties[i + 1].top - 1) i++;
    const s = secties[i], p = clamp((y - s.top) / Math.max(1, s.h - H), 0, 1), t = i < secties.length - 1 ? clamp((y - (s.top + s.h - H)) / H, 0, 1) : 0, tz = smoothstep(t, 0, 0.96), stuur = t > 0.5 ? secties[i + 1] : s, sp = t > 0.5 ? 0 : p, id = stuur.id, rust = t < 0.3 || t > 0.72;
    for (const z of secties) for (const k of z.stappen) k.el.classList.toggle("aan", z === stuur && rust && sp >= k.van && (sp < k.tot || k.tot >= 1));
    if (id !== nuId) { nuId = id; html.dataset.toneel = id; html.classList.remove("wijst"); }
    bezoek[id] = (bezoek[id] ?? 0) + dt;

    const wens = id === "start" ? series[0].kamer : id === "series" ? series[serie].kamer : id === "slag" ? KAMER_SLAG : id === "doos" ? (keus.length ? series[keus[keus.length - 1]].kamer : KAMER_DOOS) : KAMER_SLOT;
    if (wens !== kamerNu) { if (kamerU.t.value > 0.45) kamerU.a.value.copy(kamerU.b.value); kamerU.b.value.copy(rauw(wens)); kamerU.t.value = 0; kamerNu = wens; html.style.setProperty("--kamer", wens); }
    kamerU.t.value = Math.min(1, kamerU.t.value + dt * (0.7 + kamerU.t.value * 1.4));

    start(dt); rijTees(dt, id === "series" && t < 0.3); slaan(dt, id === "slag", sp); doosje(dt); stapelen(dt);
    for (const z of zweef) { z.o.position.set(z.x, z.y + Math.sin(nu * 0.7 + z.s) * 0.3, z.z); z.o.rotation.set(nu * 0.5 + z.s, z.s, nu * 0.35 + z.s * 2); z.o.visible = Math.abs(z.y - (cam?.y ?? 0)) < 14; }
    spat.stap(dt);

    const doel = t > 0 ? meng(stand(s.id), stand(secties[i + 1].id), tz) : stand(s.id);
    if (!cam) cam = doel; else { const f = 1 - Math.exp(-dt * 9); for (const k in cam) cam[k as keyof Pose] = lerp(cam[k as keyof Pose], doel[k as keyof Pose], f); }
    let dichtst = "start"; for (const k in PLEK) { toneel[k].visible = Math.abs(PLEK[k] - cam.y) < 20; if (Math.abs(PLEK[k] - cam.y) < Math.abs(PLEK[dichtst] - cam.y)) dichtst = k; }
    const zx = dichtst === "series" ? serieF * AFST : 0; zon.position.set(zx - 7, PLEK[dichtst] + 17, 10); zon.target.position.set(zx, PLEK[dichtst] + 1, 0);
    muis.x = naar(muis.x, muis.gx, dt, 4); muis.y = naar(muis.y, muis.gy, dt, 4);
    const hk = cam.hoek + muis.x * 0.2; camera.position.set(cam.x + Math.sin(hk) * cam.r, cam.y + cam.hoog + muis.y * 0.9, cam.z + Math.cos(hk) * cam.r); camera.lookAt(cam.x, cam.y, cam.z);
    camera.setViewOffset(B, H, -cam.sx * B, cam.sy * H, B, H); renderer.render(scene, camera);
  }

  function start(dt: number) {
    for (const l of letters) {
      if (nu < l.wacht) continue;
      if (l.los) { l.vy -= 42 * dt; l.o.position.y += l.vy * dt; if (l.o.position.y <= l.y) { l.o.position.y = l.y; if (l.vy < -4) { l.vy *= -0.26; l.ks += 2.4; l.hs += (Math.random() - 0.5) * 2; spat.gooi(plek("start", l.x, 0.1, VOOR - 0.6), 9, 5); } else { l.los = false; l.vy = 0; } } }
      l.hs += (-l.hoek * 150 - l.hs * 7) * dt; l.hoek += l.hs * dt; l.ks += (-l.kan * 150 - l.ks * 7) * dt; l.kan += l.ks * dt;
      l.o.position.x = l.x; l.o.position.z = l.z; l.o.rotation.set(l.kan, 0, l.hoek);
    }
    if (nu > 0.75 && !iIn) { iV -= 60 * dt; iY += iV * dt; if (iY <= 0) { iY = 0; iIn = true; duw(teeX, 1); spat.gooi(plek("start", teeX, 0.1, VOOR), 26, 7); } }
    iTee.position.set(teeX, iTop - TEE * 1.22 + iY, VOOR); iTee.rotation.y = 0.35 + nu * 0.25;
    const rustY = iTop + BAL * BS - 0.16;
    if (nu > 1.25 && bLos) { bV -= 30 * dt; bY += bV * dt; if (bY < rustY && bV < 0) { bY = rustY; if (bV < -3) { bV *= -0.34; duw(teeX, 0.35); } else { bV = 0; bLos = false; } } }
    bDraai *= Math.exp(-dt * (bLos ? 0.4 : 3)); iBal.position.set(teeX, bY, VOOR); iBal.rotation.x -= bDraai * dt * 2; iBal.rotation.y += dt * 0.25;
  }

  function rijTees(dt: number, hier: boolean) {
    // Zolang niemand iets aanraakt komt elke serie één keer langs
    if (hier && !aangeraakt && serie < 5) { wacht += dt; if (wacht > 3.2) { wacht = 0; kiesSerie(serie + 1); } }
    serieF = naar(serieF, sleep && nuId === "series" ? clamp(sleep.van - (sleep.x - sleep.x0) / (smal ? 200 : 300), -0.3, 5.3) : serie, dt, 6);
    tees.forEach((x, k) => {
      const wil = k === serie ? 1 : 0, was = x.op; x.op = naar(x.op, wil, dt, wil ? 5 : 8); if (wil && was < 0.06 && x.op >= 0.06 && nuId === "series") spat.gooi(plek("series", (k) * AFST, 0.1, 0.2), 22, 5.5);
      const o = zacht(x.op), op1 = 1 - (1 - x.op) ** 2; x.draai += dt * (0.55 + (1 - o) * 4 * x.op);
      x.t.position.set(k * AFST - o * (smal ? 0.9 : 1.05), lerp(-2.25, smal ? 0.95 : 0.75, op1), 0.3 + o * 2.2); x.t.scale.setScalar(1 + o * (smal ? 0.18 : 0.42)); x.t.rotation.set(o * 0.1, x.draai, o * -0.34);
    });
  }

  function slaan(dt: number, hier: boolean, p: number) {
    vlag.wapper(nu); const v = sTee.position;
    if (!hier && slag !== "prikt" && bezoek.slag) { if (slag === "laadt") { kracht = 0; zetSlag("klaar"); } ver = naar(ver, 0, dt, 3); }
    if (hier) prikT += dt; if (terug > 0) terug = Math.max(0, terug - dt * 1.4);
    if (slag === "prikt" || slag === "ligt" || slag === "klaar" || slag === "laadt") {
      const in1 = zacht((prikT - 0.35) / 0.5); v.set(0, lerp(4.5, -DIEP, in1 * in1), 0); sTee.rotation.set(0, 0.4 + (1 - in1) * 5, 0); sTee.scale.setScalar(1);
      if (in1 >= 0.97 && !geprikt) { geprikt = true; spat.gooi(plek("slag", 0, 0.1, 0), 26, 6); zetSlag("ligt"); }
      if (geprikt && balT < 0 && (p > 0.3 || autoSlag || uitslag.meters)) balT = 0; if (balT >= 0) balT += dt;
      sBal.visible = balT >= 0; if (balT >= 0) { const h = balT < 0.5 ? 9 * (1 - (balT / 0.5) ** 2) : balT < 0.86 ? 1.1 * Math.sin(((balT - 0.5) / 0.36) * Math.PI) : 0; sBal.position.set(0, KOP + h, 0); sBal.rotation.x = -Math.min(balT, 0.9) * 3; }
      const mag = p > 0.62 && balT > 0.9; if (mag && slag === "ligt") zetSlag("klaar"); if (!mag && slag === "klaar") zetSlag("ligt");
      // Doet de bezoeker niets, dan slaat hij één keer zelf
      if (slag === "klaar" && hier && !autoSlag) { stil3 += dt; if (stil3 > 7) { autoSlag = true; laad(); } } else if (slag === "laadt" && !autoSlag) autoSlag = true;
      if (slag === "laadt") { laadT += dt; const r = (laadT / 1.35) % 2; kracht = r < 1 ? r : 2 - r; if (stil3 > 7 && laadT > 1.13 + autoMis) { stil3 = 0; losLaten(); } }
      club = naar(club, slag === "laadt" ? 0.1 + kracht * 0.62 : mag ? 0.02 : 1.9, dt, slag === "laadt" ? 14 : 4); driver.visible = club < 1.8; driver.rotation.x = -club;
      ver = naar(ver, 0, dt, 3.5);
    } else {
      vluchtT += dt; const a = vluchtT, raakT = 0.17;
      if (a < raakT) driver.rotation.x = lerp(-club, 0, (a / raakT) ** 2); else { driver.rotation.x = Math.min(2.4, (a - raakT) * 8); driver.visible = a < 0.5; }
      if (a >= raakT && !geraakt) { geraakt = true; spat.gooi(plek("slag", 0, 0.4, 0), 34, 8); teeV.set(0.9, 9.5, 2.4); teeP.set(0, -DIEP + 0.3, 0); baan.copy(sBal.position); }
      if (geraakt) {
        const rol = uitslag.soort === "rol", duur = rol ? 1.1 : uitslag.soort === "ver" ? 3.6 : 2.5, f = Math.min(1, (a - raakT) / duur);
        const top = rol ? 0.4 : 8 + uitslag.meters / 32; sBal.position.lerpVectors(baan, landing, f); sBal.position.y += Math.sin(f * Math.PI) * top; sBal.rotation.x -= dt * 16 * (1 - f);
        if (f >= 1) {
          if (!geland) { geland = true; if (uitslag.soort === "water") spat.gooi(plek("slag", landing.x, landing.y, landing.z), 50, 11, ["#ffffff", "#8fd0ff", "#1c6fe8"], 3.4); if (uitslag.soort === "green" || uitslag.soort === "albatros") spat.gooi(plek("slag", landing.x, landing.y, landing.z), uitslag.soort === "albatros" ? 110 : 26, uitslag.soort === "albatros" ? 14 : 6, uitslag.soort === "albatros" ? ["#e8321f", "#ffd60a", "#ff7db4", "#ffffff", "#1c46dc"] : undefined, 3.4); meld({ uitslag }); zetSlag("uit"); }
          const na = a - raakT - duur; if (uitslag.soort === "green") sBal.position.y += Math.abs(Math.sin(Math.min(1, na / 0.9) * Math.PI * 2)) * 1.2 * Math.max(0, 1 - na / 0.9); if (uitslag.soort !== "green" && uitslag.soort !== "rol") sBal.visible = false;
        } else html.style.setProperty("--vlucht", String(f));
        // De tee tolt omhoog en valt terug in het gras
        const g = dt * (a < 0.9 ? 0.5 : 1); teeV.y -= 17 * g; teeP.addScaledVector(teeV, g); if (teeP.y < 0.32 && teeV.y < 0) { teeP.y = 0.32; teeV.multiplyScalar(0); sTee.rotation.x = naar(sTee.rotation.x, 1.45, dt, 9); } else { sTee.rotation.x += g * 13; sTee.rotation.z += g * 2; } v.copy(teeP);
        const mee = uitslag.soort !== "rol"; ver = naar(ver, mee && a > 0.75 ? 1 : 0, dt, 2.1);
      }
    }
    html.style.setProperty("--kracht", slag === "laadt" || slag === "vliegt" || slag === "uit" ? kracht.toFixed(3) : "0");
  }
  const autoMis = Math.random() < 0.5 ? -0.06 : 0.02;

  function doosje(dt: number) {
    const vol = keus.length === 4, stilT = vak.every((v) => v && v.y === 0), wil = vol && stilT ? 0 : 1; open = clamp(open + Math.sign(wil - open) * dt * 1.15, 0, 1); if (Math.abs(wil - open) < dt) open = wil;
    const o = zacht(open), uit = o * 5.15; eigen.lade.position.x = uit; eigen.groep.position.x = -uit / 2; eigen.groep.position.y = 0; eigenDraai.rotation.y = smal ? -o * Math.PI / 2 : (1 - o) * 0.1;
    if (smal) eigenDraai.scale.setScalar(lerp(1.05, 0.98, o));
    if ((open === 0) !== dicht) { dicht = open === 0; meld({ dicht }); }
    vak.forEach((v, k) => { if (!v) return; if (v.w > 0) { v.w -= dt; return; } v.t.visible = true; if (v.y > 0 || v.v) { v.v -= 48 * dt; v.y += v.v * dt; if (v.y <= 0) { v.y = 0; v.v = v.v < -5 ? -v.v * 0.22 : 0; if (v.v) v.y = 0.001; } }
      ladePlek(k, eigen.bodem, los3); const kant = k % 2 ? -1 : 1; v.t.position.set(los3.x, los3.y + v.y, los3.z); v.t.rotation.set((kant * Math.PI) / 2, 0, 0); });
  }

  function stapelen(dt: number) {
    if (!bezoek.slot) { stapel.forEach((x) => (x.d.groep.visible = false)); topBal.visible = false; return; }
    stapel.forEach((x, k) => { if (bezoek.slot < 0.05 + k * 0.13) return; x.d.groep.visible = true; x.v -= 40 * dt; x.y += x.v * dt; if (x.y < x.doel) { x.y = x.doel; x.v = x.v < -3 ? -x.v * 0.16 : 0; } x.d.groep.position.y = x.y; });
    const b = bezoek.slot - 1.1; topBal.visible = b > 0; const val = Math.max(0, 1 - b / 0.4) ** 2 * 9, h = b < 0.4 ? val : Math.abs(Math.sin((b - 0.4) * 7)) * Math.max(0, 0.7 - (b - 0.4)); topBal.position.set(0.9, 4 * 0.88 + BAL - 0.03 + h, 0.2); topBal.rotation.z = -b * 0.1;
  }

  /* ---------- lus ---------- */
  html.style.setProperty("--kamer", kamerNu);
  for (const x of stapel) x.d.groep.visible = true; for (const k in toneel) toneel[k].visible = true;
  await renderer.compileAsync(scene, camera); meld({ laden: 0.95 });
  let raf = 0, vorige = 0, som = 0, beelden = 0, gemeten = 0, weg = false;
  // Eén keer alles tekenen, zodat er later niets hapert
  for (const k in PLEK) { camera.position.set(0, PLEK[k] + 8, 30); camera.lookAt(0, PLEK[k], 0); zon.position.set(-7, PLEK[k] + 17, 10); zon.target.position.set(0, PLEK[k], 0); renderer.render(scene, camera); }
  const lus = (t: number) => { if (weg) return; raf = requestAnimationFrame(lus); const ms = vorige ? t - vorige : 16; vorige = t; teken(Math.min(ms, 40) / 1000); if (ms < 200) { som += ms; beelden++; } if (beelden === 45) { const g = som / 45; som = beelden = 0; if (++gemeten > 2 && g > 21 && dpr > 1) { dpr = Math.max(1, dpr * 0.82); meet(); } } };
  raf = requestAnimationFrame(lus); meld({ laden: 1 });

  return {
    toon(i) { aangeraakt = true; kiesSerie(i); }, laad, los: losLaten, opnieuw, leg, haal, leeg,
    verras() { leeg(); [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, 4).forEach((x, k) => setTimeout(() => !weg && leg(x), 200 + k * 380)); },
    naam(n) { naam = n; eigen.teken([...keus], n); },
    stop() { weg = true; cancelAnimationFrame(raf); oog.disconnect(); delete html.dataset.toneel; html.classList.remove("wijst", "sleept"); removeEventListener("pointerdown", neer); removeEventListener("pointermove", beweeg); removeEventListener("pointerup", op); removeEventListener("pointercancel", op); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
