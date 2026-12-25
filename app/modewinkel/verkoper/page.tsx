import type { Metadata } from "next";
import { Verkoper } from "@/components/modewinkel/Verkoper";
export const metadata: Metadata = { title: "Mijn winkel" };
export default async function Pagina({ searchParams }: { searchParams: Promise<{ start?: string }> }) { const { start } = await searchParams; return <Verkoper key={start} start={start} />; }
