import type { Metadata } from "next";
import { Suspense } from "react";
import { Bestellingen } from "@/components/modewinkel/Bestelling";
export const metadata: Metadata = { title: "Mijn bestellingen" };
export default function Pagina() { return <Suspense fallback={<div className="leeg hoog" />}><Bestellingen /></Suspense>; }
