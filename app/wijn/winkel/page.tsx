import type { Metadata } from "next";
import { Aanbod } from "@/components/wals/Winkel";
export const metadata: Metadata = { title: "Winkel" };
export default function Pagina() { return <main className="winkel los"><Aanbod /></main>; }
