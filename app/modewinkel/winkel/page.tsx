import type { Metadata } from "next";
import { Suspense } from "react";
import { Aanbod } from "@/components/modewinkel/Aanbod";
export const metadata: Metadata = { title: "Winkel" };
export default function Pagina() { return <Suspense fallback={<div className="leeg hoog" />}><Aanbod /></Suspense>; }
