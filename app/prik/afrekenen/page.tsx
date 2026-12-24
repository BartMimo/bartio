import type { Metadata } from "next";
import Afrekenen from "@/components/prik/Afrekenen";
export const metadata: Metadata = { title: "Afrekenen" };
export default function Pagina() { return <main className="afrekenen"><Afrekenen /></main>; }
