"use client";
import { maakDoek } from "@/components/schenk/Doek";
import type { Melding, Wereld } from "@/lib/poedel/wereld";
const d = maakDoek<Wereld, Omit<Required<Melding>, "laden">>(() => import("@/lib/poedel/wereld").then((m) => m.maakWereld), { toon: 0, druk: 0, liter: 0, stroomt: false, lamp: true });
export default d.Doek; export const usePoedel = d.useDoek;
