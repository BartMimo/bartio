import * as THREE from "three";
import { alsTextuur, clamp, doek2d, maakToneel, naar, pose, smoothstep, studio, type Pose, type Raak } from "@/lib/schenk/toneel";
import { KLEUR, bad, liters } from "./badjes";
import { LAMPEN, U, ZON, laadLetters, laadPrint, laadVormen, maakBad, maakEend, maakMeloen, maakPomp, maakSlang, maakSpetters, maakTerras, maakWater, opDrijflaag, vinyl, type BadModel, type Water } from "./model";

export type Melding = { laden?: number; toon?: number; druk?: number; liter?: number; stroomt?: boolean };
export type Wereld = { toon(i: number): void; pomp(aan: boolean): void; leeg(): void; kraan(aan: boolean): void; leegWater(): void; bommetje(): void; stop(): void };

/** Eén groot terras. Bij het scrollen vlieg je van plek naar plek, steeds verder naar voren. */
const Z: Record<string, number> = { start: 0, pompen: 42, maat: 84, vullen: 130, bommetje: 172 };
type Drijver = { o: THREE.Object3D; x: number; z: number; y: number; vx: number; vz: number; vy: number; hoek: number; vh: number; r: number; th?: [number, number, number]; kx: number; kz: number; diepte: number; licht: number };
type Plek = { id: string; m: BadModel; w: Water; drijvers: Drijver[] };

export async function maakWereld(canvas: HTMLCanvasElement, meld: (m: Melding) => void): Promise<Wereld> {
  meld({ laden: 0.1 }); const T = maakToneel(canvas, 1.04), { scene, renderer } = T; renderer.shadowMap.enabled = true; scene.environment = studio(renderer, "#a9c6dd", LAMPEN); scene.environmentIntensity = 0.72;
  const [vormen, print] = await laadLetters().then(() => Promise.all([laadVormen(), laadPrint()])); meld({ laden: 0.35 });
  const grond = new THREE.Color(KLEUR.grond), LK = [KLEUR.rood, KLEUR.geel, KLEUR.roze]; scene.background = grond; let keus = 0;
  const zon = new THREE.DirectionalLight(0xfff0d6, 3.1); zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048); Object.assign(zon.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 }); zon.shadow.radius = T.tik ? 4 : 2.5; zon.shadow.normalBias = 0.04; zon.shadow.bias = -0.0005; scene.add(zon, zon.target, new THREE.HemisphereLight(0xdcefff, 0xffd9c9, 0.7));
  const terras = maakTerras(grond); scene.add(terras.groep); const groepen: Record<string, THREE.Group> = {}; for (const k in Z) { const g = new THREE.Group(); g.position.z = Z[k]; scene.add(g); groepen[k] = g; }
  const plekken: Plek[] = [], maakPlek = (id: string) => { const m = maakBad(bad, print), w = maakWater(m); groepen[id].add(m.groep); const p: Plek = { id, m, w, drijvers: [] }; plekken.push(p); return p; };
  const drijf = (p: Plek, o: THREE.Object3D, x: number, z: number, r: number, diepte: number, extra: Partial<Drijver> = {}) => { const d: Drijver = { o, x, z, y: 0, vx: 0, vz: 0, vy: 0, hoek: 0, vh: 0, r, kx: 0, kz: 0, diepte, licht: 1, ...extra }; p.m.groep.add(o); p.drijvers.push(d); return d; };

  /* 1. de letters drijven in het grootste badje */
  const held = maakPlek("start"), letters = [..."poedel"].map((l, i) => { const v = vormen[l], mat = vinyl(LK[i % 3]); const m = new THREE.Mesh(v.geo, mat), g = new THREE.Group(); g.add(opDrijflaag(m)); return { d: drijf(held, g, 0, 0, 0.5, 0.1), m, v: v.info }; });
  const zetLetters = (smal: boolean) => {
    const s = smal ? 1.3 : 1.36, rijen = smal ? [letters.slice(0, 3), letters.slice(3)] : [letters]; held.m.groep.rotation.y = smal ? -Math.PI / 2 : 0;
    rijen.forEach((rij, ri) => { const gat = 0.1 * s, br = rij.reduce((n, l) => n + (l.v.hi[0] - l.v.lo[0]) * s + gat, -gat); let x = -br / 2; rij.forEach((l) => { const w = (l.v.hi[0] - l.v.lo[0]) * s, cx = x + w / 2, cz = -(l.v.y - 0.64) * s + (smal ? (ri ? 2.15 : -1.45) : 0.15); x += w + gat; l.m.scale.setScalar(l.v.maat * s); l.d.r = Math.min(w, (l.v.hi[1] - l.v.lo[1]) * s) * 0.47;
        // smal: het badje ligt een kwartslag gedraaid, dus de letters draaien terug
        const th: [number, number, number] = smal ? [cz, -cx, Math.PI / 2] : [cx, cz, 0]; l.d.th = th; l.d.x = th[0]; l.d.z = th[1]; l.d.hoek = th[2]; }); });
  };

  /* 2. oppompen */
  const po = maakBad(bad, print), pomp = maakPomp(), pg = groepen.pompen; pg.add(po.groep, pomp.groep); pomp.groep.position.set(8.9, 0, 3.2); pomp.groep.rotation.y = -0.5;
  const vp = new THREE.Vector3(99, 0, 0), vd = new THREE.Vector3(); po.zetVentiel([0, 0, 0]); let slangO: THREE.Mesh | null = null;
  const slangMat = new THREE.MeshPhysicalMaterial({ color: "#f4f6fb", roughness: 0.35, clearcoat: 0.6 });
  /** De slang zit op het ventiel van de laag die je nu oppompt. */
  const zetSlang = (laag: number, dt: number) => { vd.copy(po.ventielen[laag].ventiel.position); const v = vp; if (v.x > 90) v.copy(vd); else if (v.distanceTo(vd) < 0.01 && slangO) return; else v.lerp(vd, 1 - Math.exp(-dt * 8)); const s = maakSlang([[v.x, v.y, v.z], [v.x + 0.5, v.y + 0.22, v.z + 0.22], [v.x + 1, 0.16, v.z + 0.9], [v.x + 0.7, 0.1, v.z + 1.9], [7, 0.1, 4.2], [8.05, 0.13, 2.95]], 0.085, "#fff"); if (slangO) { slangO.geometry.dispose(); slangO.geometry = s.geometry; } else { s.material = slangMat; slangO = s; pg.add(s); } };
  let druk = 0, drukDoel = 0, wiebel = 0, trap = 0, pompt = false, wacht = 0, zelf = 0, gemeldD = -1, loopt = false, vormD = -1;
  const ringDruk = (p: number) => [0, 1, 2].map((i) => smoothstep(p, i * 0.27, i * 0.27 + 0.46));

  /* 3. de maten op de tegels */
  const ma = maakPlek("maat"), mg = groepen.maat; drijf(ma, maakEend(vormen), -2.6, 0.7, 0.42, 0.13, { hoek: 2.6 }); drijf(ma, maakMeloen(), 2.5, -0.5, 1, 0.45, { hoek: 0.6 });
  const lijnen = [[`${bad.b} cm`, bad.b * U], [`${bad.d} cm`, bad.d * U], [`${bad.hoog} cm`, bad.hoog * U]].map(([t, l], i) => {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: "#1d1152", transparent: true, toneMapped: false }), c = doek2d(512, 160); c.font = '400 128px "Bagel Fat One"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText(t as string, 256, 84);
    const L = l as number, balk = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat), k1 = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.9), mat), k2 = k1.clone(), tekst = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.31), new THREE.MeshBasicMaterial({ map: alsTextuur(c), color: "#1d1152", transparent: true, toneMapped: false, depthWrite: false })); balk.scale.set(L, 0.13, 1); k1.position.x = -L / 2; k2.position.x = L / 2; tekst.position.y = -0.95; g.add(balk, k1, k2, tekst);
    if (i === 0) { g.rotation.x = -Math.PI / 2; g.position.set(0, 0.03, bad.d * U / 2 + 1.15); } else if (i === 1) { g.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); g.position.set(-bad.b * U / 2 - 1, 0.03, 0); } else { balk.rotation.z = k1.rotation.z = k2.rotation.z = Math.PI / 2; k1.position.set(0, -L / 2, 0); k2.position.set(0, L / 2, 0); tekst.position.set(-2.35, 0, 0); g.position.set(-bad.b * U / 2 - 0.75, L / 2 + 0.03, bad.d * U / 2 - 0.4); }
    mg.add(g); return { g, mat, tekst: tekst.material as THREE.MeshBasicMaterial };
  });

  /* 4. vullen met de tuinslang */
  const vu = maakPlek("vullen"), eend = drijf(vu, maakEend(vormen), 0.2, -0.7, 0.42, 0.13, { hoek: 2.5 }), slang = maakSlang([[17, 0.16, -5], [12.4, 0.16, -2.5], [11, 0.16, 1.4], [8.8, 0.16, 1.9], [7.5, 0.6, 0.9], [6.4, 3.05, 0.25], [5.3, 3.62, 0], [4.6, 3.5, -0.08]], 0.17, "#1e9e57", "#ffd431"), tuit = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.23, 0.6, 24), new THREE.MeshPhysicalMaterial({ color: "#ff7a12", roughness: 0.3, clearcoat: 1 }));
  tuit.position.set(4.45, 3.46, -0.09); tuit.rotation.z = Math.PI / 2 + 0.28; tuit.castShadow = true; groepen.vullen.add(slang, tuit);
  const T0 = new THREE.Vector3(4.17, 3.38, -0.1), straalU = { tijd: { value: 0 }, kop: { value: 0 }, dik: { value: 0 } }, straal = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 18, 40, true).translate(0, -0.5, 0), new THREE.MeshPhysicalMaterial({ color: "#dff6ff", roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.72, emissive: "#9be2fa", emissiveIntensity: 0.35 })); straal.frustumCulled = false; straal.position.copy(T0); groepen.vullen.add(straal);
  // Valt in een boog: naar voren gaat gelijkmatig, naar beneden steeds sneller
  (straal.material as THREE.MeshPhysicalMaterial).onBeforeCompile = (s) => { Object.assign(s.uniforms, straalU); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float tijd, kop, dik;").replace("#include <begin_vertex>", "float f = -position.y * kop; float ww = dik * (1. - .35 * f) * (1. + .13 * sin(f * 21. - tijd * 30.) + .09 * sin(atan(position.z, position.x) * 3. + f * 13. - tijd * 19.)); vec3 transformed = vec3(-2.1 * f + position.x * ww, -2.45 * f * f - .15 * f + position.y * 0. , position.z * ww);"); };
  const VOL = bad.water * U, VOL_L = liters(bad); let peil = 0, stroom = false, kop = 0, zelfK = 0, gemeldL = -1, aangeraakt = false; vu.w.zet(0);

  /* 5. bommetje */
  const bo = maakPlek("bommetje"), meloen = drijf(bo, maakMeloen(), 0.6, 0, 1, 0.42, { y: 40, licht: 0 }); drijf(bo, maakEend(vormen), -3.2, 1, 0.42, 0.13, { hoek: 0.7 }); drijf(bo, maakEend(vormen), 3.6, -1.2, 0.42, 0.13, { hoek: 3.9 }); let gevallen = false, valt = false;
  const bom = () => { if (valt) return; valt = true; meloen.y = 15; meloen.vy = -9; meloen.x = 0.2 + Math.random() * 0.8; meloen.z = (Math.random() - 0.5) * 0.8; meloen.licht = 0; meloen.vx = meloen.vz = 0; };

  /* spetters */
  const tmp = new THREE.Vector3(), bij = (x: number, z: number): [Plek, THREE.Vector3] | null => { for (const p of plekken) { if (!p.m.groep.parent!.visible) continue; tmp.set(x, 0, z); p.m.groep.worldToLocal(tmp); if (Math.abs(tmp.x) < p.m.ax && Math.abs(tmp.z) < p.m.az) { const qx = Math.max(0, Math.abs(tmp.x) - p.m.ax + p.m.hr), qz = Math.max(0, Math.abs(tmp.z) - p.m.az + p.m.hr); if (Math.hypot(qx, qz) < p.m.hr) return [p, tmp]; } } return null; };
  const spet = maakSpetters(T.tik ? 380 : 720, (x, z) => (bij(x, z) ? "water" : "tegel")); scene.add(spet.mesh, spet.nat);
  const plons = (p: Plek, x: number, z: number, n: number, kracht: number, ruim = 0.3) => { const w = p.m.groep.localToWorld(tmp.set(x, p.w.mesh.position.y + 0.1, z)).clone(); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 0.35 + Math.random() * 0.65; spet.spat(w.x + Math.cos(a) * ruim, w.y, w.z + Math.sin(a) * ruim, Math.cos(a) * kracht * s * 0.5, kracht * (0.55 + Math.random() * 0.75), Math.sin(a) * kracht * s * 0.5, (0.035 + Math.random() ** 2 * 0.1) * (kracht > 7 ? 1.55 : 1)); } };
  meld({ laden: 0.55 }); await new Promise((r) => setTimeout(r));

  /* ---------- camera ---------- */
  function stand(id: string): Pose {
    const z = Z[id], s = T.smal;
    switch (id) {
      case "pompen": return s ? T.pas(id, 17.2, 10, 1.9, 1, z + 0.4, 0.05, 0.72) : pose(24, 0.2, 22.5, 1.9, 0.5, z + 0.3, 0.19, 0);
      case "maat": { const h = [0.02, -0.5, -0.34][keus]; return s ? T.pas(id, [14.4, 17, 18.6][keus], 10.4, [0, -1.6, -2.1][keus], 0.6, z + 0.6, h, [0.86, 0.9, 0.42][keus]) : pose([20, 22.5, 36.5][keus], h, [22.5, 26, 13][keus], [0, -2.1, -2][keus], 0.5, z + 0.9, -0.205, 0); }
      case "vullen": return s ? T.pas(id, 14, 9, 0.7, 1, z, -0.05, 0.8) : pose(18, -0.18, 22.5, 0.4, 0.6, z, 0.2, 0);
      case "bommetje": return s ? T.pas(id, 13.4, 11, 0, 1.6, z, 0, 0.62) : pose(24, 0, 17, 0, 0.6, z + 0.6, 0, 0.1);
      default: return s ? T.pas(id, 7.7, 12.6, 0, 1.2, z, 0, 1.12) : pose(13, 0, 21.5, 0, 0.6, z + 0.6, 0, 0.075);
    }
  }
  const L = { h: 0, dx: 0, dz: 0 }, q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), op = new THREE.Vector3(0, 1, 0), nrm = new THREE.Vector3();

  function dobber(p: Plek, dt: number, nu: number) {
    const peilY = p.w.mesh.visible ? p.w.mesh.position.y : -1, m = p.m.binnen;
    p.drijvers.forEach((d, i) => {
      if (d.licht && peilY > 0) p.w.golven.lees(d.x, d.z, L); else { L.h = 0; L.dx = L.dz = 0; }
      if (d.th) { d.vx += (d.th[0] - d.x) * 9 * dt; d.vz += (d.th[1] - d.z) * 9 * dt; d.vh += (d.th[2] - d.hoek) * 10 * dt; }
      if (d.licht && p.w.u.diep.value > 0.16) { d.vx -= L.dx * 20 * dt; d.vz -= L.dz * 20 * dt; d.vh += (L.dx - L.dz) * 2.4 * dt; if (!d.th) { d.vx += Math.sin(nu * 0.31 + i * 2) * 0.1 * dt; d.vz += Math.cos(nu * 0.27 + i) * 0.1 * dt; d.vh += Math.sin(nu * 0.2 + i) * 0.06 * dt; } }
      for (let j = i + 1; j < p.drijvers.length; j++) { const e = p.drijvers[j]; if (!d.licht || !e.licht) continue; const dx = e.x - d.x, dz = e.z - d.z, a = Math.hypot(dx, dz) || 0.01, o = d.r + e.r - a; if (o > 0) { const k = Math.min(o * 26, 14) * dt; d.vx -= (dx / a) * k; d.vz -= (dz / a) * k; e.vx += (dx / a) * k; e.vz += (dz / a) * k; } }
      const rem = Math.exp(-dt * 1.5); d.vx *= rem; d.vz *= rem; d.vh *= rem; d.x += d.vx * dt; d.z += d.vz * dt; d.hoek += d.vh * dt;
      // de rand van het badje
      const rx = m.ax - m.r, rz = m.az - m.r, px = clamp(d.x, -rx, rx), pz = clamp(d.z, -rz, rz), ux = d.x - px, uz = d.z - pz, ul = Math.hypot(ux, uz), mx = Math.max(0.05, m.r - d.r); if (ul > mx) { const a = ux / ul, b = uz / ul, v = d.vx * a + d.vz * b; d.x = px + a * mx; d.z = pz + b * mx; if (v > 0) { d.vx -= a * v * 1.4; d.vz -= b * v * 1.4; } }
      if (d.licht) { const doel = Math.max(0.06, peilY + L.h - d.diepte); d.vy += (doel - d.y) * 46 * dt; d.vy *= Math.exp(-dt * 4.5); d.y += d.vy * dt; if (d === eend && d.y < 0.06) { d.y = 0.06; d.vy = 0; } }
      d.o.position.set(d.x, d.y, d.z); nrm.set(-L.dx * 0.9, 1, -L.dz * 0.9).normalize(); q1.setFromUnitVectors(op, nrm); q2.setFromAxisAngle(op, d.hoek); q1.multiply(q2); d.o.quaternion.slerp(q1, 1 - Math.exp(-dt * 9));
    });
  }

  let dicht = "start"; const middenX = new THREE.Vector3(), zicht: Record<string, number> = { start: 17, pompen: 15, maat: 15, vullen: 15, bommetje: 19 };
  function stap(dt: number, nu: number, id: string, duur: number) {
    T.kamer(KLEUR.grond);
    const cz = T.camera.position.z; dicht = id; for (const k in Z) groepen[k].visible = k === id || Math.abs(Z[k] - cz + 14) < 34;
    zon.target.position.set(id === "pompen" ? 1.5 : 0, 0, Z[id]); zon.position.copy(zon.target.position).addScaledVector(ZON, 34);
    middenX.set(zon.target.position.x, 0, Z[id]); terras.u.mid.value.set(middenX.x, middenX.z, naar(terras.u.mid.value.z, zicht[id], dt, 3));

    lijnen.forEach((l, i) => { const o = naar(l.mat.opacity, i === keus ? 1 : 0, dt, 7); l.mat.opacity = l.tekst.opacity = o; });
    /* 2 */
    if (id === "pompen") {
      if (!aangepompt && duur > 0.9 && zelf < 3) { zelf += dt * 1.6; if (trap <= 0 && zelf < 3) trap = 1; } // laat zien hoe het werkt
      if (pompt && trap <= 0) trap = 1;
    } else if (drukDoel > 0 && drukDoel < 1 && !pompt) drukDoel = Math.min(1, drukDoel + dt * 0.8);
    if (trap > 0) { const voor = trap; trap -= dt * 2.9; if (voor > 0.55 && trap <= 0.55) { drukDoel = Math.min(1, drukDoel + 0.082); wiebel = 1; } }
    pomp.zet(trap > 0 ? 1 - Math.sin(clamp(1 - trap, 0, 1) * Math.PI) * 0.94 : 1);
    druk = naar(druk, drukDoel, dt, loopt ? 2.2 : 6); if (loopt && druk < 0.02) { loopt = false; } wiebel = naar(wiebel, 0, dt, 3.2);
    if (groepen.pompen.visible && (Math.abs(druk - vormD) > 0.0008 || wiebel > 0.03)) { vormD = druk; const r = ringDruk(druk); po.vorm(r, wiebel * r[0], nu); po.zetVentiel(r); }
    if (groepen.pompen.visible) zetSlang(druk < 0.3 ? 0 : druk < 0.6 ? 1 : 2, dt);
    const dr = Math.round(Math.min(1, druk * 1.004) * 100); if (dr !== gemeldD) { gemeldD = dr; meld({ druk: dr }); }

    /* 4 */
    if (id !== "vullen" && stroom) { stroom = false; meld({ stroomt: false }); }
    if (id === "vullen" && !aangeraakt && duur > 1.1 && zelfK < 1.3) { zelfK += dt; stroom = zelfK < 1.3; }
    kop = clamp(kop + dt * (stroom ? 3.4 : -5), 0, 1); straalU.kop.value = Math.min(kop, Math.sqrt(Math.max(0.02, (T0.y - 0.05 - peil) / 2.5))); straalU.dik.value = naar(straalU.dik.value, stroom ? 0.15 : 0, dt, stroom ? 12 : 9); straalU.tijd.value = nu; straal.visible = straalU.dik.value > 0.01;
    if (stroom && kop > 0.8) { peil = Math.min(VOL, peil + dt * VOL * (peil < 0.1 ? 0.07 : 0.125)); vu.w.zet(peil); const vx = T0.x - 2.1 * straalU.kop.value; if (peil > 0.02) { vu.w.golven.duw(vx + (Math.random() - 0.5) * 0.15, -0.1 + (Math.random() - 0.5) * 0.15, 0.3, -34 * dt * Math.min(1, peil * 2)); } if (Math.random() < dt * 34) plons(vu, vx, -0.1, 1, 3 + Math.random() * 1.5, 0.12); if (peil >= VOL) { stroom = false; meld({ stroomt: false }); } }
    const li = Math.round(((peil / VOL) * VOL_L) / 10) * 10; if (li !== gemeldL) { gemeldL = li; meld({ liter: li }); }

    /* 5 */
    if (id === "bommetje" && duur > 0.7 && !gevallen) { gevallen = true; bom(); }
    if (valt) { meloen.vy -= 34 * dt; meloen.y += meloen.vy * dt; meloen.hoek += dt * 2; if (meloen.y < bo.w.mesh.position.y + 0.2) { valt = false; meloen.licht = 1; meloen.vy = -9; const n = T.tik ? 260 : 520; bo.w.golven.duw(meloen.x, meloen.z, 1.15, -26); plons(bo, meloen.x, meloen.z, n * 0.6, 12.5, 0.9); plons(bo, meloen.x, meloen.z, n * 0.4, 8.5, 1.3); for (const d of bo.drijvers) if (d !== meloen) { const a = Math.hypot(d.x - meloen.x, d.z - meloen.z) || 1; d.vx += ((d.x - meloen.x) / a) * 3; d.vz += ((d.z - meloen.z) / a) * 3; d.vy += 5; } } }

    for (const p of plekken) { if (!groepen[p.id].visible) continue; p.w.u.tijd.value = nu; if (p.id === id) p.w.golven.stap(dt); dobber(p, dt, nu); }
    spet.stap(dt, (x, z, r) => { const h = bij(x, z); if (h && h[0].w.mesh.visible) h[0].w.golven.duw(h[1].x, h[1].z, 0.22, -r * 9); });
  }
  let aangepompt = false, vorigeX = 0, vorigeZ = 0, laatstP: Plek | null = null;
  const vlak = new THREE.Mesh(new THREE.PlaneGeometry(400, 600).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ visible: false })); scene.add(vlak);
  const waterPunt = (id: string, raak: Raak): [Plek, number, number] | null => { const ps = plekken.filter((p) => p.id === id && p.w.mesh.visible); for (const p of ps) { vlak.position.y = p.w.mesh.position.y; vlak.updateMatrixWorld(); const h = raak([vlak]); if (!h) return null; const b = bij(h.point.x, h.point.z); if (b && b[0] === p) return [p, b[1].x, b[1].z]; } return null; };
  const toon = (i: number) => { if (i !== keus) { keus = i; meld({ toon: i }); } };

  await T.start({
    plek: { start: 0 }, stand, stap,
    warm() { for (const k in groepen) groepen[k].visible = true; straal.visible = true; vu.w.mesh.visible = true; stap(0.016, 0, "start", 0); for (const k in groepen) groepen[k].visible = true; for (const p of plekken) p.w.schaduw(renderer, scene); },
    meet(smal) { zetLetters(smal); },
    teken() {
      // alleen het badje dat je ziet krijgt een nieuwe schaduw op de bodem
      const aan = Object.entries(groepen).filter(([, g]) => g.visible); for (const p of plekken) { if (p.id !== dicht || !p.w.mesh.visible) continue; for (const [k, g] of aan) g.visible = k === p.id; p.w.schaduw(renderer, scene); } for (const [, g] of aan) g.visible = true; renderer.render(scene, T.camera);
    },
    tik(id, raak) {
      if (id === "pompen") { aangepompt = true; if (trap <= 0) trap = 1; return; }
      const w = waterPunt(id, raak); if (w) { w[0].w.golven.duw(w[1], w[2], 0.5, -11); plons(w[0], w[1], w[2], 26, 6, 0.3); }
    },
    veeg(id, dx, klaar) { if (id === "maat" && klaar && Math.abs(dx) > 45) toon((keus + (dx < 0 ? 1 : 2)) % 3); },
    beweeg(id, raak, e) {
      if (id === "pompen") return !!raak([pomp.groep]); const w = waterPunt(id, raak); if (!w) { laatstP = null; return false; }
      const [p, x, z] = w; if (laatstP === p) { const v = Math.min(1.2, Math.hypot(x - vorigeX, z - vorigeZ)); if (v > 0.02) { p.w.golven.duw(x, z, 0.42, -v * (e.pointerType === "mouse" ? 5.5 : 8)); for (const d of p.drijvers) { const a = Math.hypot(d.x - x, d.z - z); if (a < d.r + 0.35) { d.vx += (x - vorigeX) * 2.6; d.vz += (z - vorigeZ) * 2.6; d.vh += (x - vorigeX) * 0.5; } } } } laatstP = p; vorigeX = x; vorigeZ = z; return true;
    },
  });
  held.w.golven.duw(-5, 2, 1.2, -6); T.kamer(KLEUR.grond); meld({ laden: 1 });
  return {
    toon,
    pomp(aan) { aangepompt = true; pompt = aan; loopt = false; if (aan && trap <= 0) trap = 1; },
    leeg() { aangepompt = true; loopt = true; drukDoel = 0; trap = 0; },
    kraan(aan) { aangeraakt = true; if (aan && peil >= VOL) return; stroom = aan; meld({ stroomt: aan }); },
    leegWater() { aangeraakt = true; peil = 0; vu.w.zet(0); stroom = false; meld({ stroomt: false }); },
    bommetje: bom, stop: T.stop,
  };
}
