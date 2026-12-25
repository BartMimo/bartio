import type { Metadata } from "next";
import { Suspense } from "react";
import { AlleMakers } from "@/components/modewinkel/MakerPagina";
export const metadata: Metadata = { title: "De makers" };
export default function Pagina() { return <Suspense fallback={<div className="leeg hoog" />}><AlleMakers /></Suspense>; }
