import type { Metadata } from "next";
import { Suspense } from "react";
import { Bewaard } from "@/components/modewinkel/Aanbod";
export const metadata: Metadata = { title: "Bewaard" };
export default function Pagina() { return <Suspense fallback={<div className="leeg hoog" />}><Bewaard /></Suspense>; }
