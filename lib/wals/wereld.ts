import * as THREE from "three";
import { alsTextuur, clamp, doek2d, maakToneel, naar, pose, smoothstep, studio, type Pose, type Raak } from "@/lib/schenk/toneel";
import { geurRing, laadLetters, tekenSpoor } from "./etiket";
import { LAMPEN, kistPlek, maakFles, maakGlas, maakKist, type Zaal } from "./model";
import { wijnen } from "./wijnen";

export type Melding = { laden?: number; toon?: number; vaart?: number; geuren?: number; walst?: boolean; doos?: string[] };
export type Wereld = { toon(i: number): void; wals(aan: boolean): void; bij(id: string): void; uit(i?: number): void; stop(): void };

/** Een dansvloer in het donker. Alles spiegelt in de vloer; de kleur van de zaal komt van de wijn. */
const PLEK = { start: 0, flessen: -26, walsen: -52, doos: -78, slot: -104 };
const vasteZaal = { start: 0, slot: 1 } as Record<string, number>, STAP = (Math.PI * 2) / 6, RING = 4.1;

export async function maakWereld(canvas: HTMLCanvasElement, meld: (m: Melding) => void): Promise<Wereld> {
  meld({ laden: 0.1 }); const T = maakToneel(canvas, 1.05), { scene, renderer, camera } = T; scene.environment = studio(renderer, "#17090d", LAMPEN); scene.environmentIntensity = 0.9; await laadLetters(); meld({ laden: 0.35 });

  /* ---------- zaal: kleurverloop met een lichtbundel ---------- */
  const zaalK = new THREE.Color(wijnen[0].zaal), lichtK = new THREE.Color(wijnen[0].licht), doelK = new THREE.Color();
  const schrijf = (regels: string[], b: number, h: number) => { const c = doek2d(2048, (2048 * h) / b), H = c.canvas.height / regels.length; c.fillStyle = "#fff"; c.font = "expanded 700 500px Kalnia"; regels.forEach((r, i) => { const m = c.measureText(r), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; c.save(); c.translate(8, (i + 1) * H - H * 0.03); c.scale(2030 / w, (H * 0.94) / m.actualBoundingBoxAscent); c.fillText(r, m.actualBoundingBoxLeft, 0); c.restore(); }); return alsTextuur(c); };
  const breed = { t: schrijf(["Wals"], 21.5, 9), b: 21.5, h: 9, y: 4.5 }, smalW = { t: schrijf(["Wa", "ls"], 10.6, 11.8), b: 10.6, h: 11.8, y: 5.9 };
  const Z: Zaal = { zaal: { value: zaalK }, woordK: { value: new THREE.Color("#ffb3a0") }, woord: { value: breed.t }, vak: { value: new THREE.Vector4(0, 4.5, 21.5, 9) }, aan: { value: 1 } }, geenWoord = { ...Z, aan: { value: 0 } };
  const wandU = { zaal: Z.zaal, licht: { value: lichtK }, beeld: { value: 1 }, tijd: { value: 0 }, plek: { value: new THREE.Vector2(0.5, 0.5) } };
  const wand = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: wandU, depthTest: false, depthWrite: false, vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,1.,1.); }",
    fragmentShader: `uniform vec3 zaal,licht; uniform float beeld; uniform vec2 plek; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
      void main(){ vec2 p=(v-plek)*vec2(beeld,1.); float d=length(p*vec2(.8,1.)); vec3 c=zaal*(.55+1.5*exp(-d*d*3.2)); float bundel=smoothstep(.16+.34*(1.-v.y),.0,abs(p.x))*smoothstep(.1,1.05,v.y); c+=licht*bundel*.05; gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)/200.; }` })); wand.frustumCulled = false; wand.renderOrder = -20; scene.add(wand);
  const lampA = new THREE.DirectionalLight(0xfff0dc, 2.4), lampB = new THREE.DirectionalLight(0xffffff, 1.3); lampA.position.set(-6, 9, 9); lampB.position.set(8, 5, -5); scene.add(lampA, lampA.target, lampB, new THREE.HemisphereLight(0xffffff, 0x442222, 0.5));
  const toneel: Record<string, THREE.Group> = {}; for (const k in PLEK) { toneel[k] = new THREE.Group(); toneel[k].position.y = PLEK[k as keyof typeof PLEK]; scene.add(toneel[k]); }

  /* ---------- dansvloer ---------- */
  const vloerU = { zaal: Z.zaal, licht: { value: lichtK }, tijd: { value: 0 }, plas: { value: new THREE.Vector2() }, groot: { value: 3 }, spin: { value: 0 }, warm: { value: 1 }, dekking: { value: 0.76 } };
  const vloer = new THREE.Mesh(new THREE.PlaneGeometry(90, 60).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: vloerU, transparent: true, vertexShader: "varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform vec3 zaal,licht; uniform vec2 plas; uniform float groot,tijd,spin,warm,dekking; varying vec2 p;
      void main(){ vec2 q=p-plas; float r=length(q)/groot, a=atan(q.y,q.x); float rand=smoothstep(1.,.93,r);
        // De lichtvlek door het glas, met de dunne lijnen die licht in een glas maakt
        float l=0.; for(int i=0;i<3;i++){ float f=float(i); float w=.52+.2*sin(a*(2.+f)+spin*(1.+f*.4)+f*2.)+.08*sin(a*5.-spin*1.6); l+=.012/(abs(r-w*(1.-f*.16))+.012); }
        vec3 c=zaal*(.5+.5*exp(-dot(p,p)*.006)); c+=licht*rand*(.1+.13*l)*warm; float dek=mix(dekking,.3,smoothstep(10.,30.,length(p))); gl_FragColor=vec4(c,dek);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); vloer.renderOrder = -5; scene.add(vloer);

  /* ---------- 1. het glas voor het woord ---------- */
  const woordM = new THREE.MeshBasicMaterial({ map: breed.t, color: "#ffb3a0", transparent: true, depthWrite: false, toneMapped: false }), woord = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), woordM); woord.position.z = -6; woord.renderOrder = -4; toneel.start.add(woord);
  const heldGlas = maakGlas(Z); toneel.start.add(heldGlas.groep);

  /* ---------- 2. zes flessen in een kring ---------- */
  meld({ laden: 0.5 }); await new Promise((r) => setTimeout(r));
  const kring = wijnen.map((w) => { const f = maakFles(w); toneel.flessen.add(f); return { f, op: 0, tol: 0 }; }); let keus = 0, kringHoek = 0, sleepX = 0;
  const kies = (i: number) => { i = (i + 6) % 6; if (i !== keus) { keus = i; geurStand = 0; meld({ toon: i, geuren: 0 }); zetRingen(); } };

  /* ---------- 3. zelf walsen ---------- */
  const glas = maakGlas(geenWoord); toneel.walsen.add(glas.groep); let vaart = 0, walst = false, geurStand = 0, zwier = 0, gemeld = -1; const vorig = new THREE.Vector2(), muisV = { v: 0 };
  const ringen = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96, 1, true), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })), achter = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, toneMapped: false })); achter.renderOrder = 2; m.add(achter); m.renderOrder = 9 + i; m.position.y = 7.6 + i * 1.12; const r = 2.05 + i * 0.5; m.scale.set(r, (r * 2 * Math.PI * 200) / 2048, r); m.rotation.set(0.2 - i * 0.13, 0, 0.13 * (i - 1)); toneel.walsen.add(m); return { m, achter: achter.material, op: 0 }; });
  const ringT = new Map<string, THREE.Texture>(); function zetRingen() { const w = wijnen[keus]; ringen.forEach((r, i) => { const s = w.id + i; if (!ringT.has(s)) ringT.set(s, geurRing(w.geuren[i], w.licht)); (r.m.material as THREE.MeshBasicMaterial).map = r.achter.map = ringT.get(s)!; (r.m.material as THREE.MeshBasicMaterial).needsUpdate = r.achter.needsUpdate = true; r.op = 0; }); } zetRingen();

  /* ---------- 4. de kist ---------- */
  const druk = doek2d(1580, 580); druk.fillStyle = "#f0b52c"; druk.fillRect(0, 0, 1580, 580); druk.fillStyle = "#47040f"; druk.font = "expanded 700 245px Kalnia"; druk.textBaseline = "middle"; druk.fillText("Wals", 90, 320); druk.strokeStyle = "#47040f"; tekenSpoor(druk, wijnen[2], 1310, 290, 200, 4, 7);
  const kist = maakKist(alsTextuur(druk)); toneel.doos.add(kist); type In = { id: string; f: THREE.Group; y: number; v: number; tol: number; weg: boolean }; const inKist: (In | null)[] = Array(6).fill(null), afval: In[] = [];
  const voorraad: Record<string, THREE.Group[]> = {}; const pak = (id: string) => voorraad[id]?.pop() ?? maakFles(wijnen.find((w) => w.id === id)!); const meldDoos = () => meld({ doos: inKist.filter(Boolean).map((x) => x!.id) });
  let schok = 0;

  /* ---------- 5. laatste dans ---------- */
  const paren = wijnen.map((w, i) => { const f = maakFles(w); toneel.slot.add(f); return { f, i }; });

  function stand(id: string): Pose {
    const y = PLEK[id as keyof typeof PLEK], s = T.smal;
    switch (id) {
      case "flessen": return s ? T.pas(id, 7.6, 10.2, 0, y + 4.5, RING * 0.4, 0, 0.1) : pose(25, 0, 3.2, 0, y + 4, 0, -0.2, 0);
      case "walsen": return s ? T.pas(id, 6.6, 12, 0, y + 5.5, 0, 0, 0.12) : pose(28.5, 0, 3.6, 0, y + 5.35, 0, 0.19, 0);
      case "doos": return s ? T.pas(id, 9.4, 10.4, 0, y + 4, 0, 0.16, 0.24) : pose(26, 0.2, 8, 0, y + 3.8, 0, -0.2, 0);
      case "slot": return s ? T.pas(id, 13, 9.6, 0, y + 4, 0, 0, 0.12) : pose(31, 0, 4.6, 0, y + 3.2, 0, 0, 0.09);
      default: return s ? T.pas(id, 10.8, 13, 0, y + 6, 0, 0, 0.03) : pose(23.5, 0, 1.7, 0, y + 3.7, 0, 0, 0.03);
    }
  }

  /** Het glas draait kleine rondjes; de wijn loopt erachteraan en kruipt tegen het glas op. */
  function draaiGlas(g: ReturnType<typeof maakGlas>, dt: number, nu: number, kracht: number, fase: number, w = wijnen[0]) {
    const k = kracht, uit = k * 0.34; g.groep.position.x = Math.cos(fase) * uit; g.groep.position.z = Math.sin(fase) * uit; g.groep.rotation.z = -Math.cos(fase) * k * 0.05; g.groep.rotation.x = Math.sin(fase) * k * 0.05;
    const a = k * 0.62, na = fase - 0.75; g.u.hel.value.set(naar(g.u.hel.value.x, -Math.cos(na) * -a + T.muis.x * 0.06, dt, 14), naar(g.u.hel.value.y, Math.sin(na) * a, dt, 14)); g.u.hol.value = naar(g.u.hol.value, k * 0.2, dt, 3); g.u.nat.value = naar(g.u.nat.value, clamp(k * 1.5, 0, 1), dt, k > 0.2 ? 2.4 : 0.22);
    g.u.tijd.value = nu; g.groep.getWorldPosition(g.u.midden.value); const f = 1 - Math.exp(-dt * 5); g.u.kleur.value.lerp(doelK.set(w.wijn), f); g.u.dicht.value = naar(g.u.dicht.value, w.soort === "Rood" ? 1 : 0.5, dt, 5); g.u.bubbel.value = naar(g.u.bubbel.value, w.bubbel ? 1 : 0, dt, 5);
  }

  let dicht = "start", heldFase = 0;
  function stap(dt: number, nu: number, id: string, duur: number) {
    const zw = wijnen[id in vasteZaal ? vasteZaal[id] : keus], f = 1 - Math.exp(-dt * 4); zaalK.lerp(doelK.set(zw.zaal), f); lichtK.lerp(doelK.set(zw.licht), f); T.kamer(zw.zaal);
    const cy = camera.position.y - 4; dicht = "start"; for (const k in PLEK) { const d = Math.abs(PLEK[k as keyof typeof PLEK] - cy); toneel[k].visible = d < 19; if (d < Math.abs(PLEK[dicht as keyof typeof PLEK] - cy)) dicht = k; }
    const py = PLEK[dicht as keyof typeof PLEK]; vloer.position.y = py + 0.002; lampA.position.set(-6, py + 9, 9); lampA.target.position.set(0, py + 3, 0); lampB.position.set(8, py + 5, -5); wandU.beeld.value = T.B / T.H; wandU.tijd.value = vloerU.tijd.value = nu;
    const st = stand(id); wandU.plek.value.set(naar(wandU.plek.value.x, 0.5 + st.sx, dt, 4), naar(wandU.plek.value.y, 0.52 + st.sy, dt, 4));
    /* 1 */
    const hk = 0.34 + 0.2 * Math.sin(nu * 0.5) + Math.min(0.4, Math.abs(T.muis.gx - T.muis.x) * 2.2); heldFase += dt * (3.1 + hk); if (toneel.start.visible) draaiGlas(heldGlas, dt, nu, hk * smoothstep(nu, 0.4, 2), heldFase);
    /* 2 */
    kringHoek = naar(kringHoek, dichtstHoek(-keus * STAP), dt, 4.2); const bezig = Math.abs(dichtstHoek(-keus * STAP) - kringHoek);
    kring.forEach((k, i) => { const a = i * STAP + kringHoek + sleepX * 0.0028, voor = i === keus ? 1 : 0; k.op = naar(k.op, voor, dt, 4); const r = RING * (T.smal ? 0.72 : 1) + k.op * 0.9; k.tol += dt * bezig * 3.5; k.tol = naar(k.tol, Math.round(k.tol / (Math.PI * 2)) * Math.PI * 2, dt, bezig < 0.4 ? 3 : 0); k.f.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); k.f.rotation.y = Math.sin(a) * 0.5 + k.tol + (voor ? Math.sin(nu * 0.8) * 0.22 : 0); k.f.scale.setScalar(0.86 + k.op * 0.14); });
    /* 3 */
    const hier = id === "walsen"; if (!hier) walst = false; muisV.v = naar(muisV.v, 0, dt, 3); const wil = hier ? Math.min(1, (walst ? 1 : 0) + muisV.v) : 0; vaart = naar(vaart, Math.max(0.1, wil), dt, wil > vaart ? 1.5 : 0.9); zwier += dt * (2.2 + vaart * 5.6); if (toneel.walsen.visible) draaiGlas(glas, dt, nu, vaart, zwier, wijnen[keus]);
    if (vaart > 0.45) geurStand = Math.min(3, geurStand + dt * 0.62 * vaart); ringen.forEach((r, i) => { const aan = geurStand > i * 0.9 + 0.35 ? 1 : 0; r.op = naar(r.op, aan, dt, 2.4); r.m.rotation.y -= dt * (0.32 + vaart * 1.5) * (i % 2 ? -0.8 : 1); r.m.position.y = 7.6 + i * 1.12 - (1 - r.op) * 1.6; (r.m.material as THREE.MeshBasicMaterial).opacity = r.op; r.achter.opacity = r.op * 0.1; r.m.visible = r.op > 0.01; });
    const g = Math.floor(vaart * 20) * 10 + ringen.filter((r) => r.op > 0.5).length; if (g !== gemeld) { gemeld = g; meld({ vaart: clamp((vaart - 0.1) / 0.9, 0, 1), geuren: g % 10 }); }
    /* 4 */
    schok = naar(schok, 0, dt, 7); kist.position.y = -schok * 0.05; inKist.forEach((x, i) => { if (!x) return; const [px, pz] = kistPlek(i); x.v -= 46 * dt; x.y += x.v * dt; if (x.y < 0.17) { if (x.v < -8) schok = 1; x.y = 0.17; x.v = x.v < -4 ? -x.v * 0.18 : 0; } x.tol = naar(x.tol, 0, dt, 4.5); x.f.position.set(px, x.y, pz); x.f.rotation.y = x.tol + (i % 3 - 1) * -0.1; });
    for (let i = afval.length - 1; i >= 0; i--) { const x = afval[i]; x.v += 60 * dt; x.y += x.v * dt; x.f.position.y = x.y; x.f.rotation.y += dt * 9; if (x.y > 22) { toneel.doos.remove(x.f); (voorraad[x.id] ??= []).push(x.f); afval.splice(i, 1); } }
    /* 5: drie paren draaien om elkaar en om de zaal */
    paren.forEach(({ f: fl, i }) => { const p = Math.floor(i / 2), a = nu * 0.32 + (p * Math.PI * 2) / 3, om = nu * 1.35 + p, k = i % 2 ? 1 : -1, R = T.smal ? 3.3 : 5.6; fl.position.set(Math.sin(a) * R + Math.cos(om) * 1.3 * k, Math.abs(Math.sin(nu * 2.02 + p)) * 0.16, Math.cos(a) * 3.2 + Math.sin(om) * 1.3 * k); fl.rotation.y = -om + (k > 0 ? 0 : Math.PI) + Math.PI / 2; fl.rotation.z = Math.sin(om) * 0.05; fl.scale.setScalar(0.92); });
    /* licht op de vloer; achter tekst spiegelt hij minder */
    vloerU.dekking.value = naar(vloerU.dekking.value, dicht === "start" ? 0.91 : dicht === "slot" ? 0.86 : 0.76, dt, 5);
    const spin = dicht === "walsen" ? zwier : heldFase; vloerU.spin.value = spin * 0.5; const gl = dicht === "walsen" ? glas : heldGlas; if (dicht === "start" || dicht === "walsen") { vloerU.plas.value.set(gl.groep.position.x + 0.7, gl.groep.position.z + 0.9); vloerU.groot.value = 3.4; vloerU.warm.value = 1; } else { vloerU.plas.value.set(0, dicht === "flessen" ? RING * 0.5 : 0); vloerU.groot.value = dicht === "slot" ? 9.5 : 7.4; vloerU.warm.value = 0.55; }
  }
  const dichtstHoek = (d: number) => { const v = Math.PI * 2; return d + Math.round((kringHoek - d) / v) * v; };

  /** Twee keer tekenen: eerst alles ondersteboven, dan de vloer eroverheen en dan het echte beeld. */
  function teken() {
    const g = toneel[dicht]; renderer.autoClear = false; renderer.clear(); wand.visible = true; vloer.visible = false; const zicht: string[] = [];
    if (camera.position.y > g.position.y + 0.2) { for (const k in toneel) if (k !== dicht && toneel[k].visible) { zicht.push(k); toneel[k].visible = false; } g.scale.y = -1; renderer.render(scene, camera); g.scale.y = 1; for (const k of zicht) toneel[k].visible = true; renderer.clearDepth(); wand.visible = false; }
    vloer.visible = true; renderer.render(scene, camera);
  }

  await T.start({
    plek: PLEK, stand, stap, teken,
    warm() { for (const k in toneel) toneel[k].visible = true; },
    meet(smal) { const w = smal ? smalW : breed; woordM.map = w.t; woordM.needsUpdate = true; Z.woord.value = w.t; Z.vak.value.set(0, w.y, w.b, w.h); woord.scale.set(w.b, w.h, 1); woord.position.y = w.y; },
    tik(id, raak: Raak) { if (id === "flessen") { const h = raak(kring.map((k) => k.f)); const i = h ? kring.findIndex((k) => k.f === h.object.parent) : -1; if (i >= 0) kies(i === keus ? i + 1 : i); } if (id === "doos") { const h = raak(inKist.filter(Boolean).map((x) => x!.f)); const i = h ? inKist.findIndex((x) => x?.f === h.object.parent) : -1; if (i >= 0) wereld.uit(i); } },
    veeg(id, dx, klaar) { if (id !== "flessen") return; sleepX = klaar ? 0 : clamp(dx, -260, 260); if (klaar && Math.abs(dx) > 45) kies(keus - Math.sign(dx)); },
    beweeg(id, raak, e) {
      if (id === "walsen") { const x = e.clientX, y = e.clientY, d = Math.hypot(x - vorig.x, y - vorig.y); vorig.set(x, y); if (d < 200) muisV.v = Math.min(1.1, muisV.v + d * 0.0011); }
      if (id === "flessen") return !!raak(kring.map((k) => k.f)); if (id === "doos") return !!raak(inKist.filter(Boolean).map((x) => x!.f)); return false;
    },
  });
  const wereld: Wereld = {
    toon: kies, wals(aan) { walst = aan; meld({ walst: aan }); },
    bij(id) { const i = inKist.findIndex((x) => !x); if (i < 0) return; const f = pak(id); f.scale.setScalar(1); toneel.doos.add(f); inKist[i] = { id, f, y: 13, v: 0, tol: 5, weg: false }; meldDoos(); },
    uit(i) { inKist.forEach((x, k) => { if (x && (i === undefined || i === k)) { x.v = 2; afval.push(x); inKist[k] = null; } }); meldDoos(); },
    stop: T.stop,
  };
  T.kamer(wijnen[0].zaal); meld({ laden: 1 }); return wereld;
}
