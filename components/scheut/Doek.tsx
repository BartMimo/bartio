"use client";
import { maakDoek } from "@/components/schenk/Doek";
import type { Melding, Wereld } from "@/lib/scheut/wereld";
const d = maakDoek<Wereld, Omit<Required<Melding>, "laden">>(() => import("@/lib/scheut/wereld").then((m) => m.maakWereld), { toon: 0, ml: 0, schenkt: false });
export default d.Doek; export const useScheut = d.useDoek;
