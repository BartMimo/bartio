import type { Metadata } from "next";
import { Suspense } from "react";
import { MerkenLijst } from "@/components/modewinkel/Thuis";
export const metadata: Metadata = { title: "De merken" };
export default function Pagina() { return <Suspense fallback={<div className="leeg hoog" />}><MerkenLijst kop="h1" /></Suspense>; }
