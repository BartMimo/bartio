import type { Metadata } from "next";
import { Partner } from "@/components/modewinkel/Partner";
export const metadata: Metadata = { title: "Merkenportaal" };
export default async function Pagina({ searchParams }: { searchParams: Promise<{ start?: string }> }) { const { start } = await searchParams; return <Partner key={start} start={start} />; }
