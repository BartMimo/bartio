import type { Metadata } from "next";
import { MakerPagina } from "@/components/modewinkel/MakerPagina";
import { MAKERS } from "@/lib/modewinkel/data";
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => MAKERS.map((m) => ({ slug: m.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, m = MAKERS.find((x) => x.slug === slug); return m ? { title: m.naam, description: m.kort } : { title: "Maker" }; }
export default async function Pagina({ params }: P) { const { slug } = await params; return <MakerPagina key={slug} slug={slug} />; }
