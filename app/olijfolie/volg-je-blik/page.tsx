import type { Metadata } from "next";
import { Volgen } from "@/components/scheut/Winkel";
export const metadata: Metadata = { title: "Volg je blik" };
export default function Pagina() { return <main className="los"><Volgen /></main>; }
