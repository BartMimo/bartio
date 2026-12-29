import type { Metadata } from "next";
import { Aanbod } from "@/components/scheut/Winkel";
export const metadata: Metadata = { title: "Winkel" };
export default function Pagina() { return <main className="winkel los"><Aanbod /></main>; }
