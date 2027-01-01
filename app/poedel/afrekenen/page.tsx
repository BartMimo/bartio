import type { Metadata } from "next";
import { Afrekenen } from "@/components/poedel/Bestellen";
export const metadata: Metadata = { title: "Afrekenen" };
export default function Pagina() { return <div className="los"><Afrekenen /></div>; }
