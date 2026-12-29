import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Product } from "@/components/wals/Winkel";
import { vindWijn, wijnen } from "@/lib/wals/wijnen";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => wijnen.map((w) => ({ id: w.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const w = vindWijn((await params).id); return w ? { title: `${w.naam}, ${w.soort.toLowerCase()} uit ${w.land}`, description: w.zin } : {}; }
export default async function Pagina({ params }: Props) {
  const w = vindWijn((await params).id); if (!w) notFound(); const i = wijnen.indexOf(w);
  return (
    <main className="product los"><Product key={w.id} id={w.id} />
      <section className="ander"><h2>Volgende dans</h2><ul className="vakken">{[1, 2, 3].map((k) => wijnen[(i + k) % 6]).map((x) => <li key={x.id} style={{ "--zaal": x.zaal, "--licht": x.licht } as React.CSSProperties}><Link href={`/wijn/winkel/${x.id}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/wijn/${x.id}.webp`} alt="" width={800} height={1000} loading="lazy" /><h3>{x.naam}</h3></Link></li>)}</ul></section></main>
  );
}
