import type { Metadata } from "next";
import { ProductPagina } from "@/components/modewinkel/Product";
import { PRODUCTEN } from "@/lib/modewinkel/data";
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => PRODUCTEN.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, p = PRODUCTEN.find((x) => x.slug === slug); return p ? { title: p.naam, description: p.tekst } : { title: "Product" }; }
export default async function Pagina({ params }: P) { const { slug } = await params; return <ProductPagina key={slug} slug={slug} />; }
