import * as THREE from "three";
import { maakKijker, studio } from "@/lib/schenk/toneel";
import { BLIK, LAMPEN, laadLetters, maakBlik } from "./blik";
import { vindOlie } from "./olien";

export async function kijkBlik(canvas: HTMLCanvasElement, id: string, inhoud?: string) {
  await laadLetters(); const g = new THREE.Group(); g.add(maakBlik(vindOlie(id)!, false, inhoud));
  return maakKijker(canvas, { ding: g, hoog: BLIK.h + 0.9, midden: BLIK.h / 2 + 0.12, omgeving: (r) => studio(r, "#a9a296", LAMPEN), zon: 2.4 });
}
