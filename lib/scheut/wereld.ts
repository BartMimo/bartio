import * as THREE from "three";
import { alsTextuur, clamp, doek2d, maakToneel, naar, pose, studio, type Pose, type Raak } from "@/lib/schenk/toneel";
import { BLIK, LAMPEN, TUIT, laadLetters, maakBlik } from "./blik";
import { kalk, maakBord, maakPlas, maakStraal, maakTakken, olieMat, type WandU } from "./eten";
import { maakOlijven } from "./olijven";
import { olien } from "./olien";

export type Melding = { laden?: number; toon?: number; ml?: number; schenkt?: boolean };
export type Wereld = { toon(i: number): void; schenk(aan: boolean): void; schoon(): void; stop(): void };

/** Eén lange muur met planken onder elkaar. De olie loopt van plank naar plank. */
const PLEK = { start: 0, olien: -24, olijven: -46, schenken: -68, slot: -90 };
const MUUR_Z = -4.4, KAMER = { start: "#c2cde0", olijven: "#cdbfe0", slot: "#f0ac18" }, WANDEN = { start: "#bccbe6", olijven: "#c9b6e4", slot: "#bccbe6" };

export async function maakWereld(canvas: HTMLCanvasElement, meld: (m: Melding) => void): Promise<Wereld> {
  meld({ laden: 0.1 }); const T = maakToneel(canvas, 1.02), { scene, renderer } = T; renderer.shadowMap.enabled = true; scene.environment = studio(renderer, "#a9a296", LAMPEN); scene.environmentIntensity = 0.62;
  await laadLetters(); meld({ laden: 0.35 });
  const licht = T.tik;

  /* ---------- muur, planken en licht ---------- */
  const relief = kalk(), muurT = relief.clone(); muurT.repeat.set(9, 13);
  const muurMat = new THREE.MeshStandardMaterial({ color: WANDEN.start, roughness: 0.95, bumpMap: muurT, bumpScale: 2.2, envMapIntensity: 0.7 }), plankMat = new THREE.MeshStandardMaterial({ color: WANDEN.start, roughness: 0.8, bumpMap: relief, bumpScale: 0.8, envMapIntensity: 0.7 });
  const muur = new THREE.Mesh(new THREE.PlaneGeometry(110, 160), muurMat); muur.position.set(0, -45, MUUR_Z); muur.receiveShadow = true; scene.add(muur);
  const toneel: Record<string, THREE.Group> = {}; for (const k in PLEK) { toneel[k] = new THREE.Group(); toneel[k].position.y = PLEK[k as keyof typeof PLEK]; scene.add(toneel[k]); }
  const plankT = relief.clone(); plankT.repeat.set(16, 1.1); plankMat.bumpMap = plankT; const plank = (g: THREE.Group, diep = 7.4, dik = 0.55) => { const p = new THREE.Mesh(new THREE.BoxGeometry(110, dik, diep), plankMat); p.position.set(0, -dik / 2, MUUR_Z + diep / 2); p.castShadow = p.receiveShadow = true; g.add(p); return MUUR_Z + diep; };
  const zon = new THREE.DirectionalLight(0xfff0d2, 3.3), lucht = new THREE.HemisphereLight(0xe6ecff, 0xffe2b8, 0.55); zon.castShadow = true; zon.shadow.mapSize.setScalar(T.tik ? 1024 : 2048);
  Object.assign(zon.shadow.camera, { left: -13, right: 13, top: 12, bottom: -11, near: 1, far: 46 }); zon.shadow.radius = T.tik ? 4 : 3; zon.shadow.bias = -0.0005; zon.shadow.normalBias = 0.035; const takken = maakTakken(); scene.add(zon, zon.target, lucht, takken);

  /* ---------- het woord op de muur ---------- */
  const schrijf = (regels: string[], b: number, h: number) => { const c = doek2d(2048, (2048 * h) / b), H = c.canvas.height, rh = H / regels.length; c.fillStyle = "#fff"; c.font = "ultra-expanded 900 400px Anybody"; regels.forEach((r, i) => { const m = c.measureText(r), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, a = m.actualBoundingBoxAscent; c.save(); c.translate(6, (i + 1) * rh - rh * 0.04); c.scale(2036 / w, (rh * 0.92) / Math.max(a, 300)); c.fillText(r, m.actualBoundingBoxLeft, 0); c.restore(); }); return alsTextuur(c); };
  const breed = { t: schrijf(["scheut"], 20.6, 5.5), b: 20.6, h: 5.5, y: 1.5 }, hoogW = { t: schrijf(["sch", "eut"], 9.4, 7.6), b: 9.4, h: 7.6, y: 1.2 };
  const woordMat = new THREE.MeshStandardMaterial({ map: breed.t, color: "#e2432a", transparent: true, roughness: 0.9, envMapIntensity: 0.7 }), woord = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), woordMat); woord.receiveShadow = true; woord.position.z = MUUR_Z + 0.02; toneel.start.add(woord);
  const wandU: WandU = { wandK: { value: new THREE.Color(WANDEN.start) }, woordK: { value: new THREE.Color("#e2432a") }, woord: { value: breed.t }, vak: { value: new THREE.Vector4(0, 1.6, 25, 6.4) }, wandZ: { value: MUUR_Z } };

  /** Een blik dat om zijn tuit kantelt. */
  const schenker = (i: number) => { const g = new THREE.Group(), b = maakBlik(olien[i], true); b.position.set(-TUIT.x, -TUIT.y, 0); g.add(b); return g; };
  meld({ laden: 0.5 }); await new Promise((r) => setTimeout(r));

  /* ---------- 1. schenken over het woord heen ---------- */
  const heldBlik = schenker(0); toneel.start.add(heldBlik); const TIP = new THREE.Vector3(0.6, 3.4, 0.4);
  const VAL = TIP.y - PLEK.olien, straal1 = maakStraal(wandU, 0.27); straal1.u.lang.value = VAL; toneel.start.add(straal1.mesh); let kantel = 0;

  /* ---------- 2. vier blikken ---------- */
  const ol = toneel.olien, rand = plank(ol), plasMat = olieMat(olien[0].olie), blikken = olien.map((o) => { const g = maakBlik(o); ol.add(g); return { g, x: 0, z: 0, y: 0, s: 1, d: 0, plek: -1, hup: 0 }; });
  const plas1 = maakPlas(plasMat, 0.16, 0.075, 1); ol.add(plas1); let keus = 0, sleepX = 0;
  const kies = (i: number) => { i = (i + 4) % 4; if (i !== keus) { keus = i; meld({ toon: i }); } };
  const PLEKKEN: [number, number, number, number][] = [[0, 1.5, 1.2, -0.32], [2.3, -1.5, 0.94, -0.5], [-4.35, -2, 0.94, 0.42], [-2.25, -1.45, 0.94, 0.22]];
  // De olie loopt over de rand verder naar beneden
  const straal2 = maakStraal(wandU, 0.15); straal2.u.vak.value = new THREE.Vector4(0, 999, 1, 1); straal2.u.lang.value = 22; straal2.u.lang.value = PLEK.olien - PLEK.olijven - 0.4; straal2.u.kop.value = 99; ol.add(straal2.mesh);
  const lip = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), plasMat); lip.scale.set(0.3, 0.085, 0.16); ol.add(lip); const beekje = maakPlas(plasMat, 0.1, 0.06, 3); ol.add(beekje);

  /* ---------- 3. de bak olijven ---------- */
  const oj = toneel.olijven; plank(oj); const BX = 5.6, BZ = 2.6, ZM = -0.7, bak = new THREE.Group(), bakMat = new THREE.MeshPhysicalMaterial({ color: "#e2432a", roughness: 0.5, clearcoat: 0.4 }); bak.position.set(0, 0, ZM); oj.add(bak);
  const lat = (w: number, h: number, d: number, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bakMat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; bak.add(m); };
  lat(BX * 2 + 0.3, 0.1, BZ * 2 + 0.3, 0, 0.05, 0); for (const k of [-1, 1]) { lat(BX * 2 + 0.3, 0.85, 0.15, 0, 0.42, k * (BZ + 0.075)); lat(0.15, 0.85, BZ * 2, k * (BX + 0.075), 0.42, 0); }
  const ojBlik = maakBlik(olien[2]); ojBlik.position.set(0, 0.1, -0.3); ojBlik.rotation.y = -0.22; ojBlik.scale.setScalar(1.12); bak.add(ojBlik);
  const druppel = maakPlas(plasMat, 0.12, 0.06, 5); druppel.position.set(0.55, 0.004, 3.14); druppel.scale.set(0.95, 1, 0.42); oj.add(druppel);
  const olijven = maakOlijven(licht ? 420 : 640, BX, BZ, { x: 0, z: -0.3, b: BLIK.b * 1.14, d: BLIK.d * 1.4 }); olijven.mesh.position.y = 0.1; bak.add(olijven.mesh); const vlakte = new THREE.Mesh(new THREE.PlaneGeometry(40, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ visible: false })); vlakte.position.y = 0.5; bak.add(vlakte);

  /* ---------- 4. zelf schenken ---------- */
  const sc = toneel.schenken; plank(sc); const bord = maakBord(); sc.add(bord.groep); const bordPlas = maakPlas(olieMat(olien[0].olie), 0.1, 0.06, 2); bordPlas.position.y = 0.13; bord.groep.add(bordPlas);
  const eigen = olien.map((_, i) => { const g = schenker(i); sc.add(g); return g; }), straal3 = maakStraal(wandU, 0.15); straal3.u.vak.value = new THREE.Vector4(0, 999, 1, 1); straal3.u.plat.value = 0.6; sc.add(straal3.mesh);
  let schenkt = false, helling = 0, ml = 0, gemeld = 0, stroomt = false; const S3 = new THREE.Vector3(0.2, 4.6, 0); straal3.u.lang.value = S3.y - 1.62; straal3.u.kop.value = 0;

  /* ---------- 5. alle vier ---------- */
  const so = toneel.slot; plank(so, 7.4, 9); const rij = olien.map((o, i) => { const g = maakBlik(o); g.position.set((i - 1.5) * 2.5, 0, i % 2 ? 0.4 : -0.3); g.rotation.y = [0.3, -0.15, 0.12, -0.32][i]; so.add(g); return { g, y: 9, v: 0 }; });
  // De olie stijgt voor het beeld langs: alles eronder zie je door goud heen
  const zeeU = { hoog: { value: -0.2 }, tijd: { value: 0 }, kleur: { value: new THREE.Color("#ffcf1f") }, uit: { value: 0 } };
  const zee = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: zeeU, transparent: true, depthTest: false, depthWrite: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true,
    vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }",
    fragmentShader: `uniform float hoog,tijd; uniform vec3 kleur; varying vec2 v; void main(){ float g=hoog+.012*sin(v.x*7.+tijd*1.3)+.007*sin(v.x*15.-tijd*1.9); float d=g-v.y; if(d<0.) discard;
      vec3 k=mix(vec3(1.,.95,.62),kleur,smoothstep(0.,.3,d)); k*=1.-.32*exp(-d*90.); k=mix(k,vec3(1.,.99,.9),.7*smoothstep(.006,.002,abs(d-.012))); gl_FragColor=vec4(k,1.); }` })); zee.frustumCulled = false; zee.renderOrder = 50; scene.add(zee);

  /* ---------- camerastanden ---------- */
  function stand(id: string): Pose {
    const y = PLEK[id as keyof typeof PLEK], s = T.smal;
    switch (id) {
      case "olien": return s ? T.pas(id, 6.6, 6.2, 0.1, y + 2.35, 0, 0, 0.12) : pose(18.5, 0.05, 2.6, -0.9, y + 2.3, 0, -0.21, 0);
      case "olijven": return s ? T.pas(id, 10.4, 7.4, 0, y + 1.6, 0, 0, 0.42) : pose(20.5, -0.06, 10.4, 0, y + 1.4, -0.4, 0.2, 0);
      case "schenken": return s ? T.pas(id, 6.9, 7.2, 0.35, y + 2.75, 0, 0.05, 0.3) : pose(17, 0.1, 6, -0.3, y + 2.5, 0, -0.17, 0);
      case "slot": return s ? T.pas(id, 10.4, 6, 0, y + 1.9, 0, 0, 0.08) : pose(17, 0, 1.6, 0, y + 1.5, 0, 0, 0.07);
      default: return s ? T.pas(id, 9.6, 9.6, 0, y + 2.1, MUUR_Z, 0, 0) : pose(22, 0, 0.4, 0, y + 0.95, -1, 0, 0);
    }
  }
  const wandK = new THREE.Color(), doelK = new THREE.Color(), olieK = new THREE.Color(), lichtK = new THREE.Color("#fff3da"); let hoogte = 0;

  function stap(dt: number, nu: number, id: string, duur: number) {
    /* kleur van de kamer */
    const eigenKeus = id === "olien" || id === "schenken", w = eigenKeus ? olien[keus].muur : WANDEN[id as keyof typeof WANDEN]; T.kamer(eigenKeus ? olien[keus].kamer : KAMER[id as keyof typeof KAMER]);
    const f = 1 - Math.exp(-dt * 5); muurMat.color.lerp(doelK.set(w), f); plankMat.color.copy(muurMat.color).lerp(lichtK, 0.12); wandU.wandK.value.copy(wandK.copy(muurMat.color).multiplyScalar(1.05));
    olieK.set(olien[keus].olie); for (const m of [plasMat, bordPlas.material as THREE.MeshPhysicalMaterial, bord.jasMat]) { m.color.lerp(olieK, f); m.emissive.copy(m.color); } for (const s of [straal1, straal2, straal3]) { s.u.kleur.value.lerp(olieK, f); s.u.tijd.value = nu; }
    /* zon en takken hangen bij het onderdeel dat je ziet */
    hoogte = T.camera.position.y; let dicht = "start"; for (const k in PLEK) { const d = Math.abs(PLEK[k as keyof typeof PLEK] + 2 - hoogte); toneel[k].visible = d < 21; if (d < Math.abs(PLEK[dicht as keyof typeof PLEK] + 2 - hoogte)) dicht = k; }
    toneel.start.visible = hoogte > -34; const ly = PLEK[dicht as keyof typeof PLEK] + 1.6; zon.target.position.set(0, ly, -1); zon.position.set(-11, ly + 12.5, 16); takken.position.set(-6.2, ly + 7, 7.6); takken.rotation.set(0.35 + Math.sin(nu * 0.5) * 0.015, -0.5, Math.sin(nu * 0.62) * 0.035 + Math.sin(nu * 1.7) * 0.008);

    /* 1 */
    kantel = naar(kantel, nu > 0.35 ? 1 : 0, dt, 1.9); heldBlik.position.copy(TIP); const smalF = T.smal ? 0.72 : 1; heldBlik.scale.setScalar(smalF); heldBlik.rotation.z = -0.15 - 1.85 * kantel + Math.sin(nu * 0.9) * 0.015; heldBlik.rotation.y = 0;
    heldBlik.position.x = TIP.x; straal1.mesh.position.copy(TIP); straal1.mesh.position.x += 0.02; if (kantel > 0.72) straal1.u.kop.value = Math.min(VAL + 1, straal1.u.kop.value + dt * (9 + straal1.u.kop.value * 2.2));
    /* 2 */
    const geland = straal1.u.kop.value >= VAL ? 1 : 0, pl = naar(plas1.scale.x, geland ? 3.7 : 0.01, dt, 1.4); plas1.scale.set(pl, Math.min(1, pl), pl * 0.62); plas1.position.set(TIP.x - 0.6, 0.004, 0.2);
    beekje.position.set(TIP.x + 0.1, 0.004, rand - 0.9); beekje.scale.set(0.5 * geland, 1, 1.05 * geland); lip.visible = straal2.mesh.visible = pl > 2.6; lip.position.set(TIP.x + 0.1, -0.02, rand); straal2.mesh.position.set(TIP.x + 0.22, 0.02, rand + 0.14);
    blikken.forEach((b, i) => {
      const plek = (i - keus + 4) % 4, d = PLEKKEN[plek]; if (plek !== b.plek) { b.plek = plek; b.hup = 1; } b.hup = Math.max(0, b.hup - dt * 1.7); const sx = plek === 0 ? sleepX * 0.006 : sleepX * 0.002, sm = T.smal ? 0.86 : 1;
      b.x = naar(b.x, d[0] * sm + sx, dt, 5.5); b.z = naar(b.z, d[1], dt, 5.5); b.s = naar(b.s, d[2], dt, 6); b.d = naar(b.d, d[3] + (plek === 0 ? Math.sin(nu * 0.6) * 0.16 + sleepX * 0.004 : 0), dt, 5);
      b.g.position.set(b.x, 0.05 + Math.sin(b.hup * Math.PI) * 0.75, b.z); b.g.scale.setScalar(b.s); b.g.rotation.set(0, b.d, Math.sin(b.hup * Math.PI * 2) * 0.07);
    });
    /* 3 */
    if (id === "olijven" || (dicht === "olijven" && duur > 0.05)) olijven.stap(dt); olijven.vinger.aan = naar(olijven.vinger.aan, 0, dt, 1.4);
    druppel.position.x = TIP.x - 0.08;
    /* 4 */
    const kan = id === "schenken"; if (!kan && schenkt) schenkt = false;
    helling = naar(helling, schenkt ? 1 : 0, dt, schenkt ? 4.5 : 7); eigen.forEach((g, i) => { g.visible = i === keus; g.position.copy(S3); g.position.x += (1 - helling) * 0.5; g.position.y += (1 - helling) * 0.55; g.scale.setScalar(0.82); g.rotation.z = -0.95 - helling * 0.98 + Math.sin(nu * 1.1) * 0.012; });
    straal3.mesh.position.copy(S3); const loopt = helling > 0.72 && schenkt, su = straal3.u;
    if (loopt) { if (!stroomt) { stroomt = true; su.kop.value = 0; su.staart.value = 0; } su.kop.value = Math.min(su.lang.value + 0.5, su.kop.value + dt * (6 + su.kop.value * 4)); su.dik.value = naar(su.dik.value, 0.15, dt, 6); }
    else if (stroomt) { su.dik.value = naar(su.dik.value, 0.07, dt, 5); su.staart.value += dt * (3 + su.staart.value * 5); su.kop.value = Math.min(su.lang.value + 0.5, su.kop.value + dt * 14); if (su.staart.value > su.lang.value) { stroomt = false; su.kop.value = su.staart.value = 0; } }
    straal3.mesh.visible = stroomt; if (stroomt && su.kop.value >= su.lang.value && ml < 160) ml += dt * (loopt ? 15 : 3); if (Math.round(ml) !== gemeld) { gemeld = Math.round(ml); meld({ ml: gemeld }); }
    bord.loop.value = ml < 0.2 ? -1 : Math.min(2.2, 0.12 + ml / 21); const pr = ml < 9 ? 0 : Math.min(2.72, 1.15 + Math.sqrt(ml - 9) * 0.17); bordPlas.visible = pr > 0; bordPlas.scale.set(pr, 1 + ml * 0.012, pr); bordPlas.position.y = 0.12 + Math.max(0, pr - 1.55) * 0.14;
    /* 5 */
    const na = id === "slot" ? duur : 0; rij.forEach((r, i) => { if (na < 0.1 + i * 0.13) return; r.v -= 42 * dt; r.y += r.v * dt; if (r.y < 0) { r.y = 0; r.v = r.v < -3 ? -r.v * 0.2 : 0; } r.g.position.y = r.y; });
    zeeU.tijd.value = nu; zeeU.hoog.value = naar(zeeU.hoog.value, id === "slot" && na > 0.7 ? (T.smal ? 1 - (stand("slot").sy + 0.5) + 0.02 : 0.4) : -0.05, dt, id === "slot" ? 1.1 : 6); zee.visible = zeeU.hoog.value > -0.02;
  }

  await T.start({
    plek: PLEK, stand, stap,
    warm() { for (const k in toneel) toneel[k].visible = true; },
    meet(smal) { const w = smal ? hoogW : breed; woordMat.map = w.t; woordMat.needsUpdate = true; wandU.woord.value = w.t; woord.scale.set(w.b, w.h, 1); woord.position.y = w.y; wandU.vak.value.set(0, w.y, w.b, w.h); TIP.set(smal ? -0.9 : 0.6, smal ? 3.9 : 3.7, 0.4); },
    tik(id, raak: Raak) { if (id === "olien") { const n = blikken.findIndex((b) => raak([b.g])); const op = raak(blikken.map((b) => b.g)); if (op && n >= 0) { let o: THREE.Object3D | null = op.object; while (o && !blikken.some((b) => b.g === o)) o = o.parent; const i = blikken.findIndex((b) => b.g === o); if (i >= 0) kies(i === keus ? i + 1 : i); } } },
    veeg(id, dx, klaar) { if (id !== "olien") return; sleepX = klaar ? 0 : clamp(dx, -260, 260); if (klaar && Math.abs(dx) > 45) kies(keus - Math.sign(dx)); },
    beweeg(id, raak) {
      if (id === "olien") return !!raak(blikken.map((b) => b.g));
      if (id === "olijven") { const h = raak([vlakte]); if (h) { olijven.vinger.x = clamp(h.point.x, -BX, BX); olijven.vinger.z = clamp(h.point.z - ZM, -BZ, BZ); if (Math.abs(h.point.x) < BX + 0.6 && Math.abs(h.point.z - ZM) < BZ + 0.6) olijven.vinger.aan = 1; } }
      return false;
    },
  });
  T.kamer(KAMER.start); meld({ laden: 1 });
  return { toon: kies, schenk(aan) { schenkt = aan; meld({ schenkt: aan }); }, schoon() { ml = 0; }, stop: T.stop };
}
