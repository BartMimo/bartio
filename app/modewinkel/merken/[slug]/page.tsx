import type { Metadata } from "next";
import { MerkPagina } from "@/components/modewinkel/MerkPagina";
import { MERKEN } from "@/lib/modewinkel/data";
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => MERKEN.map((m) => ({ slug: m.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, m = MERKEN.find((x) => x.slug === slug); return m ? { title: m.naam, description: m.kort } : { title: "Merk" }; }
export default async function Pagina({ params }: P) { const { slug } = await params; return <MerkPagina key={slug} slug={slug} />; }
