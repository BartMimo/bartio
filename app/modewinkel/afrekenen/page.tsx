import type { Metadata } from "next";
import { Suspense } from "react";
import { Afrekenen } from "@/components/modewinkel/Afrekenen";
export const metadata: Metadata = { title: "Afrekenen" };
export default function Pagina() { return <Suspense fallback={<div className="leeg hoog" />}><Afrekenen /></Suspense>; }
