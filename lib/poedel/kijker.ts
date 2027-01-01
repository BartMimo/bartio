import * as THREE from "three";
import { maakKijker, studio } from "@/lib/schenk/toneel";
import { bad } from "./badjes";
import { LAMPEN, U, laadLetters, laadPrint, laadVormen, maakBad, maakEend, maakWater } from "./model";

/** Het gevulde bad met een eendje op ware grootte. Gebruikt door de bestelpagina en de foto's. */
export async function bouwBad() {
  await laadLetters(); const [v, print] = await Promise.all([laadVormen(), laadPrint()]), m = maakBad(bad, print), w = maakWater(m), e = maakEend(v), g = new THREE.Group(); m.groep.add(e); g.add(m.groep);
  e.position.set(-m.binnen.ax * 0.3, 0.05 + bad.water * U - 0.13, m.binnen.az * 0.25); e.rotation.y = 0.6; return { g, m, w, e };
}
export async function kijkBad(canvas: HTMLCanvasElement) {
  const { g, m, w } = await bouwBad(), t0 = performance.now(), voor = w.mesh.onBeforeRender; w.mesh.onBeforeRender = (...a) => { w.u.tijd.value = (performance.now() - t0) / 1000; voor.apply(w.mesh, a); };
  return maakKijker(canvas, { ding: g, hoog: m.ax * 2.2, midden: m.H * 0.4, helling: 0.55, omgeving: (r) => studio(r, "#a9c6dd", LAMPEN), zon: 3 });
}
