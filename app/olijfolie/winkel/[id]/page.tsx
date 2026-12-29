import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Product from "@/components/scheut/Product";
import { olien, vindOlie } from "@/lib/scheut/olien";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => olien.map((o) => ({ id: o.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const o = vindOlie((await params).id); return o ? { title: `${o.naam}, olijfolie`, description: o.zin } : {}; }
export default async function Pagina({ params }: Props) {
  const o = vindOlie((await params).id); if (!o) notFound();
  return (
    <main className="product los"><Product key={o.id} id={o.id} />
      <section className="ander"><h2>Staat er goed naast</h2><ul className="vakken drie">{olien.filter((x) => x !== o).map((x) => <li key={x.id} style={{ background: x.muur }}><Link href={`/olijfolie/winkel/${x.id}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/olijfolie/${x.id}.webp`} alt="" width={800} height={1000} loading="lazy" /><h3>{x.naam}</h3></Link></li>)}</ul></section></main>
  );
}
