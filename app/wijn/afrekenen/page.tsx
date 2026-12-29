import type { Metadata } from "next";
import Afrekenen from "@/components/schenk/Afrekenen";
export const metadata: Metadata = { title: "Afrekenen" };
export default function Pagina() { return <div className="los"><Afrekenen /></div>; }
