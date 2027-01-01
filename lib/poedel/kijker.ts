import * as THREE from "three";
import { naar, studio } from "@/lib/schenk/toneel";
import { bad } from "./badjes";
import { LAMPEN, U, ZON, laadLetters, laadPrint, laadVormen, maakBad, maakEend, maakWater } from "./model";
import { badVlak, maakBladschaduw, maakEmmer, maakGrond, maakMadelief, maakStrandbal } from "./tuin";

/** Het gevulde bad met een eendje op ware grootte. Gebruikt door de bestelpagina en de foto's. */
export async function bouwBad() {
  await laadLetters(); const [v, print] = await Promise.all([laadVormen(), laadPrint()]), m = maakBad(bad, print), w = maakWater(m), e = maakEend(v), g = new THREE.Group(); m.groep.add(e); g.add(m.groep);
  e.position.set(-m.binnen.ax * 0.3, 0.05 + bad.water * U - 0.13, m.binnen.az * 0.25); e.rotation.y = 0.6; return { g, m, w, e };
}
/** De bestelpagina: je loopt om het bad heen, het gras en de zon blijven liggen. */
export async function kijkBad(canvas: HTMLCanvasElement) {
  const { g, m, w } = await bouwBad(), tik = matchMedia("(hover: none) and (pointer: coarse)").matches, r = new THREE.WebGLRenderer({ canvas, antialias: true }), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(30, 1, 0.5, 160);
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.04; r.shadowMap.enabled = true; r.shadowMap.type = tik ? THREE.VSMShadowMap : THREE.PCFShadowMap; s.environment = studio(r, "#a9c6dd", LAMPEN); s.environmentIntensity = 0.72;
  const zon = new THREE.DirectionalLight(0xfff0d6, 3.3), vlak = [badVlak(0, 0, bad.b, bad.d)], grond = maakGrond(vlak, [], !tik, 52), blad = maakBladschaduw(220); zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048); Object.assign(zon.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 90 }); zon.shadow.radius = tik ? 4 : 2.5; zon.shadow.normalBias = 0.04; zon.shadow.bias = -0.0005; zon.position.copy(ZON).multiplyScalar(44); blad.position.copy(ZON).multiplyScalar(20); blad.position.x -= 10;
  const bal = maakStrandbal(), em = maakEmmer(); bal.position.set(-3.4, 0, -6); em.position.set(3.6, 0.05, -5.6); s.add(zon, zon.target, new THREE.HemisphereLight("#dcefff", "#8fae62", 0.95), g, grond.groep, blad, bal, em, maakMadelief(vlak, -22, 22, 90));
  let hoek = -0.5, snel = 0, vast: { x: number; id: number } | null = null, zicht = true, raf = 0, toen = 0, nu = 0, uit = false, ver = 30;
  const maat = () => { const b = canvas.clientWidth, h = canvas.clientHeight; if (!b || !h) return; r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setSize(b, h, false); c.aspect = b / h; const breed = b > 900, deel = breed ? 0.5 : 0.92; ver = m.ax * 2.25 / (2 * Math.tan(Math.PI / 12) * c.aspect * deel); if (breed) c.setViewOffset(b, h, b * 0.215, 0, b, h); else c.setViewOffset(b, h, 0, -h * 0.03, b, h); c.updateProjectionMatrix(); };
  const neer = (e: PointerEvent) => { vast = { x: e.clientX, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); }, sleep = (e: PointerEvent) => { if (!vast || e.pointerId !== vast.id) return; const d = (e.clientX - vast.x) * 0.01; vast.x = e.clientX; hoek -= d; snel = -d * 60; }, los = () => { vast = null; };
  canvas.addEventListener("pointerdown", neer); canvas.addEventListener("pointermove", sleep); canvas.addEventListener("pointerup", los); canvas.addEventListener("pointercancel", los);
  const oog = new ResizeObserver(maat); oog.observe(canvas); const kijk = new IntersectionObserver(([e]) => { zicht = e.isIntersecting; }); kijk.observe(canvas);
  const teken = (dt: number) => { nu += dt; w.u.tijd.value = grond.u.tijd.value = nu; c.position.set(Math.sin(hoek) * ver * 0.8, ver * 0.62, Math.cos(hoek) * ver * 0.8); c.lookAt(0, m.H * 0.4, 0); r.render(s, c); };
  const lus = (t: number) => { if (uit) return; raf = requestAnimationFrame(lus); const dt = Math.min(0.04, (t - toen) / 1000); toen = t; if (!zicht) return; if (!vast) { snel = naar(snel, -0.12, dt, 2.2); hoek += snel * dt; } teken(dt); };
  maat(); w.schaduw(r, s); teken(0.01); raf = requestAnimationFrame(lus);
  return () => { uit = true; cancelAnimationFrame(raf); oog.disconnect(); kijk.disconnect(); r.dispose(); r.forceContextLoss(); };
}
