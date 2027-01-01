import * as THREE from "three";

/**
 * Het toneel onder /olijfolie en /wijn: camera, scroll, aanwijzen en de tekenlus. Wat er te zien is staat per merk in wereld.ts.
 * De onderdelen van een pagina staan in 3D onder elkaar; de camera zakt mee met het scrollen.
 */
export const { clamp, smoothstep, lerp } = THREE.MathUtils;
export const zacht = (x: number) => { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
export const naar = (a: number, b: number, dt: number, k: number) => lerp(a, b, 1 - Math.exp(-dt * k));
export type Pose = { r: number; hoek: number; hoog: number; x: number; y: number; z: number; sx: number; sy: number };
export const pose = (r: number, hoek: number, hoog: number, x: number, y: number, z: number, sx = 0, sy = 0): Pose => ({ r, hoek, hoog, x, y, z, sx, sy });
export const mengPose = (a: Pose, b: Pose, t: number) => { const o = {} as Pose; for (const k in a) o[k as keyof Pose] = lerp(a[k as keyof Pose], b[k as keyof Pose], t); return o; };

export type Raak = (o: THREE.Object3D[]) => THREE.Intersection | undefined;
export interface Spel {
  /** Hoogte van elk onderdeel in 3D, op volgorde van data-fase. */
  plek: Record<string, number>;
  stand(id: string): Pose;
  stap(dt: number, nu: number, id: string, duur: number): void;
  teken?(): void;
  tik?(id: string, raak: Raak): void;
  veeg?(id: string, dx: number, klaar: boolean): void;
  beweeg?(id: string, raak: Raak, e: PointerEvent): boolean;
  meet?(smal: boolean): void;
  /** Alles één keer klaarzetten zodat het later niet hapert. */
  warm?(): void;
}

export function maakToneel(canvas: HTMLCanvasElement, belichting = 1) {
  const html = document.documentElement, tik = matchMedia("(hover: none) and (pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = belichting;
  // Safari op iPhone vergelijkt schaduwdieptes niet betrouwbaar; VSM rekent het zelf uit
  renderer.shadowMap.type = tik ? THREE.VSMShadowMap : THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.5, 160);
  const muis = { x: 0, y: 0, gx: 0, gy: 0 }, vrij: Record<string, [number, number]> = {};
  const T = {
    renderer, scene, camera, tik, muis, B: 1, H: 1, smal: false, id: "",
    /** Op een telefoon: laat een vak van w bij h eenheden precies passen tussen het menu en de tekst. */
    pas(id: string, w: number, h: number, x: number, y: number, z: number, hoek = 0, helling = 0): Pose {
      const [a, b] = vrij[id] ?? [62, T.H * 0.5], maat = Math.min(T.B / w, (b - a) / h), r = T.H / (maat * 0.5359);
      return pose(r * Math.cos(helling), hoek, r * Math.sin(helling), x, y, z, 0, 0.5 - (a + b) / 2 / T.H);
    },
    kamer(k: string) {
      if (k === kamerNu) return; kamerNu = k;
      html.style.setProperty("--kamer", k); html.style.backgroundColor = document.body.style.backgroundColor = k;
      if (tik) { clearTimeout(tikje); tikje = window.setTimeout(schuifje, 450); }
    },
    start, stop,
  };
  let kamerNu = "", tikje = 0, weg = false, raf = 0, dpr = Math.min(devicePixelRatio, 1.75), spel: Spel, voorbijNu = 0, cam: Pose | null = null, nu = 0;
  const bezoek: Record<string, number> = {};
  // Safari ververst de strook achter de adresbalk pas bij het scrollen: één beeldpunt heen en terug is genoeg
  const schuifje = () => { const y = scrollY; requestAnimationFrame(() => { if (weg || Math.abs(scrollY - y) > 0.5) return; scrollBy({ top: 1, behavior: "instant" }); requestAnimationFrame(() => requestAnimationFrame(() => { if (Math.abs(scrollY - y - 1) < 0.6) scrollTo({ top: y, behavior: "instant" }); })); }); };

  const secties = [...document.querySelectorAll<HTMLElement>("section[data-fase]")].map((el) => ({ el, id: el.dataset.fase!, top: 0, h: 0, vast: 0 }));
  const zetMist = () => { if (vrij[T.id]) html.style.setProperty("--mist", `${vrij[T.id][1]}px`); };
  function meet() {
    T.B = canvas.clientWidth; T.H = canvas.clientHeight; T.smal = T.B / T.H < 0.95;
    renderer.setPixelRatio(dpr); renderer.setSize(T.B, T.H, false); camera.aspect = T.B / T.H;
    for (const s of secties) {
      const r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.h = r.height; s.vast = (s.el.firstElementChild as HTMLElement).offsetHeight;
      if (T.smal) { const t = [...s.el.querySelectorAll<HTMLElement>(".paneel")].filter((e) => e.offsetHeight); if (t.length) vrij[s.id] = [62, Math.min(...t.map((e) => e.offsetTop)) - 12]; }
    }
    spel?.meet?.(T.smal); if (T.id) zetMist();
  }
  const oog = new ResizeObserver(meet);

  /* aanwijzen, tikken en vegen */
  const straal = new THREE.Raycaster(), punt = new THREE.Vector2(); let sleep: { x0: number; y0: number; id: number } | null = null;
  const raakVan = (e: PointerEvent): Raak => (o) => { punt.set((e.clientX / T.B) * 2 - 1, 1 - (e.clientY / T.H) * 2); straal.setFromCamera(punt, camera); return straal.intersectObjects(o, true)[0]; };
  const opUi = (e: PointerEvent) => (e.target as HTMLElement).closest?.("a,button,input,dialog,label,header,footer");
  const neer = (e: PointerEvent) => { if (!opUi(e)) sleep = { x0: e.clientX, y0: e.clientY, id: e.pointerId }; };
  const beweeg = (e: PointerEvent) => {
    if (e.pointerType === "mouse") { muis.gx = e.clientX / T.B - 0.5; muis.gy = e.clientY / T.H - 0.5; }
    if (sleep && e.pointerId === sleep.id && Math.abs(e.clientX - sleep.x0) > 8) { html.classList.add("sleept"); spel.veeg?.(T.id, e.clientX - sleep.x0, false); }
    html.classList.toggle("wijst", !opUi(e) && !!spel.beweeg?.(T.id, raakVan(e), e) && e.pointerType === "mouse");
  };
  const op = (e: PointerEvent) => {
    if (!sleep || e.pointerId !== sleep.id) return; const dx = e.clientX - sleep.x0, dy = e.clientY - sleep.y0; sleep = null; html.classList.remove("sleept");
    if (e.type === "pointercancel") spel.veeg?.(T.id, 0, true); else if (Math.abs(dx) > 8) spel.veeg?.(T.id, dx, true); else if (Math.abs(dy) < 8) spel.tik?.(T.id, raakVan(e));
  };

  function teken(dt: number) {
    nu += dt; const y = scrollY; let i = 0; while (i < secties.length - 1 && y >= secties[i + 1].top - 1) i++;
    const s = secties[i], t = i < secties.length - 1 ? clamp((y - (s.top + s.h - T.H)) / T.H, 0, 1) : 0, stuur = t > 0.5 ? secties[i + 1] : s, rust = t < 0.3 || t > 0.72;
    for (const z of secties) z.el.classList.toggle("nu", z === stuur && rust);
    if (stuur.id !== T.id) { T.id = stuur.id; html.dataset.toneel = T.id; zetMist(); html.classList.remove("wijst"); }
    bezoek[T.id] = (bezoek[T.id] ?? 0) + dt;
    muis.x = naar(muis.x, muis.gx, dt, 4); muis.y = naar(muis.y, muis.gy, dt, 4);
    spel.stap(dt, nu, T.id, bezoek[T.id]);
    const doel = t > 0 ? mengPose(spel.stand(s.id), spel.stand(secties[i + 1].id), smoothstep(t, 0, 0.96)) : spel.stand(s.id);
    if (!cam) cam = doel; else { const f = 1 - Math.exp(-dt * 9); for (const k in cam) cam[k as keyof Pose] = lerp(cam[k as keyof Pose], doel[k as keyof Pose], f); }
    const hk = cam.hoek + muis.x * 0.16;
    camera.position.set(cam.x + Math.sin(hk) * cam.r, cam.y + cam.hoog + muis.y * 0.7, cam.z + Math.cos(hk) * cam.r); camera.lookAt(cam.x, cam.y, cam.z);
    // Komt de voettekst in beeld, dan schuift het beeld mee omhoog
    const eind = secties[secties.length - 1], voorbij = Math.max(0, Math.round(y - (eind.top + eind.h - eind.vast)));
    if (voorbij !== voorbijNu) { voorbijNu = voorbij; html.style.setProperty("--voorbij", String(voorbij)); }
    camera.setViewOffset(T.B, T.H, -cam.sx * T.B, cam.sy * T.H + voorbij, T.B, T.H);
    if (spel.teken) spel.teken(); else renderer.render(scene, camera);
  }

  async function start(s: Spel) {
    spel = s; meet(); oog.observe(document.body); oog.observe(canvas);
    addEventListener("pointerdown", neer); addEventListener("pointermove", beweeg); addEventListener("pointerup", op); addEventListener("pointercancel", op);
    await renderer.compileAsync(scene, camera);
    for (const k in s.plek) { camera.position.set(0, s.plek[k] + 6, 26); camera.lookAt(0, s.plek[k], 0); s.warm?.(); if (s.teken) s.teken(); else renderer.render(scene, camera); await new Promise((r) => setTimeout(r)); }
    let vorige = 0, som = 0, beelden = 0, gemeten = 0;
    const lus = (t: number) => {
      if (weg) return; raf = requestAnimationFrame(lus); const ms = vorige ? t - vorige : 16; vorige = t; teken(Math.min(ms, 40) / 1000);
      // Houdt het toestel het niet bij, dan gaat de scherpte vanzelf omlaag
      if (ms < 200) { som += ms; beelden++; } if (beelden === 45) { const g = som / 45; som = beelden = 0; if (++gemeten > 2 && g > 21 && dpr > 1) { dpr = Math.max(1, dpr * 0.82); meet(); } }
    };
    if (!weg) raf = requestAnimationFrame(lus);
  }
  function stop() {
    weg = true; clearTimeout(tikje); cancelAnimationFrame(raf); oog.disconnect(); delete html.dataset.toneel; html.classList.remove("wijst", "sleept");
    for (const k of ["--kamer", "--mist", "--voorbij"]) html.style.removeProperty(k); html.style.backgroundColor = document.body.style.backgroundColor = "";
    removeEventListener("pointerdown", neer); removeEventListener("pointermove", beweeg); removeEventListener("pointerup", op); removeEventListener("pointercancel", op);
    renderer.dispose(); renderer.forceContextLoss();
  }
  return T;
}
export type Toneel = ReturnType<typeof maakToneel>;

/** Fotostudio als omgeving: zachte lampen rondom geven glas, lak en olie hun glanslijnen. */
export function studio(renderer: THREE.WebGLRenderer, grond: string, lampen: [number, number, number, number, number, number, string?][]) {
  const s = new THREE.Scene(); s.background = new THREE.Color(grond);
  for (const [x, y, z, w, h, f, k] of lampen) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k ?? "#ffffff").multiplyScalar(f), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.02).texture; p.dispose(); return t;
}
export const doek2d = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); return c.getContext("2d")!; };
export const alsTextuur = (c: CanvasRenderingContext2D, kleur = true) => { const t = new THREE.CanvasTexture(c.canvas); if (kleur) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/** Eén product om rond te draaien, voor de productpagina's. */
export function maakKijker(canvas: HTMLCanvasElement, opties: { ding: THREE.Object3D; hoog: number; midden: number; omgeving(r: THREE.WebGLRenderer): THREE.Texture; zon?: number; belichting?: number; /** Hoe schuin je van boven kijkt; 0,1 is bijna recht van voren */ helling?: number }) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = opties.belichting ?? 1;
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, 0.5, 80); s.environment = opties.omgeving(r); s.environmentIntensity = 0.85;
  const zon = new THREE.DirectionalLight(0xfff1dc, opties.zon ?? 2); zon.position.set(-5, 8, 9); s.add(zon, opties.ding);
  let hoek = -0.45, snel = 0, vast: { x: number; id: number } | null = null, zicht = true, raf = 0, toen = 0, uit = false;
  const maat = () => { const b = canvas.clientWidth, h = canvas.clientHeight; if (!b || !h) return; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(b, h, false); c.aspect = b / h; const ver = opties.hoog / (2 * Math.tan((12 * Math.PI) / 180)) / Math.min(1, c.aspect * 1.5); const hl = opties.helling ?? 0.1; c.position.set(0, opties.midden + ver * hl, hl > 0.1 ? Math.sqrt(1.21 - hl * hl) * ver : ver * 1.1); c.lookAt(0, opties.midden, 0); c.updateProjectionMatrix(); };
  const neer = (e: PointerEvent) => { vast = { x: e.clientX, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); }, sleep = (e: PointerEvent) => { if (!vast || e.pointerId !== vast.id) return; const d = (e.clientX - vast.x) * 0.012; vast.x = e.clientX; hoek += d; snel = d * 60; }, los = () => { vast = null; };
  canvas.addEventListener("pointerdown", neer); canvas.addEventListener("pointermove", sleep); canvas.addEventListener("pointerup", los); canvas.addEventListener("pointercancel", los);
  const oog = new ResizeObserver(maat); oog.observe(canvas); const kijk = new IntersectionObserver(([e]) => { zicht = e.isIntersecting; }); kijk.observe(canvas);
  const lus = (t: number) => { if (uit) return; raf = requestAnimationFrame(lus); const dt = Math.min(0.04, (t - toen) / 1000); toen = t; if (!zicht) return; if (!vast) { snel = naar(snel, 0.35, dt, 2.2); hoek += snel * dt; } opties.ding.rotation.y = hoek; r.render(s, c); };
  maat(); raf = requestAnimationFrame(lus);
  return () => { uit = true; cancelAnimationFrame(raf); oog.disconnect(); kijk.disconnect(); r.dispose(); r.forceContextLoss(); };
}
