import * as THREE from "three";
import { maakKijker, studio } from "@/lib/schenk/toneel";
import { laadLetters } from "./etiket";
import { FLES, LAMPEN, maakFles } from "./model";
import { vindWijn } from "./wijnen";

export async function kijkFles(canvas: HTMLCanvasElement, id: string) {
  await laadLetters(); const g = new THREE.Group(); g.add(maakFles(vindWijn(id)!));
  return maakKijker(canvas, { ding: g, hoog: FLES + 0.9, midden: FLES / 2 + 0.1, omgeving: (r) => studio(r, "#2a1418", LAMPEN), zon: 2.2, belichting: 1.05 });
}
