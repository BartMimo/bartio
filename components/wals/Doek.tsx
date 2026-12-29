"use client";
import { maakDoek } from "@/components/schenk/Doek";
import type { Melding, Wereld } from "@/lib/wals/wereld";
const d = maakDoek<Wereld, Omit<Required<Melding>, "laden">>(() => import("@/lib/wals/wereld").then((m) => m.maakWereld), { toon: 0, vaart: 0, geuren: 0, walst: false, doos: [] });
export default d.Doek; export const useWals = d.useDoek;
