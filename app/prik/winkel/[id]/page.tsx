import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InMandje } from "@/components/prik/Mandje";
import { PRIJS, euro, series, vindSerie } from "@/lib/prik/series";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => series.map((s) => ({ id: s.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const s = vindSerie((await params).id); return s ? { title: s.naam, description: s.zin } : {}; }

export default async function Product({ params }: Props) {
  const s = vindSerie((await params).id); if (!s) notFound();
  const i = series.indexOf(s), ander = [1, 2, 3].map((k) => series[(i + k) % series.length]);
  return (
    <main className="product" style={{ background: s.kamer }}>
      <div className="product-in">
        <div className="product-beeld">
          {/* eslint-disable @next/next/no-img-element */}
          <img src={`/prik/${s.id}.webp`} alt={`Schuifdoosje ${s.naam} met losse tees`} width={1000} height={1000} />
          <img src={`/prik/${s.id}-gras.webp`} alt={`Tee ${s.naam} in het gras met een golfbal erop`} width={1000} height={1000} />
          {/* eslint-enable @next/next/no-img-element */}
        </div>
        <div className="product-tekst">
          <h1>{s.naam}</h1><p className="groot">{s.zin}</p><p>{s.verhaal}</p>
          <p className="prijs">{euro(PRIJS)}</p><InMandje id={s.id} />
          <dl><div><dt>Aantal</dt><dd>12 tees</dd></div><div><dt>Lengte</dt><dd>70 mm</dd></div><div><dt>Materiaal</dt><dd>Berkenhout met lak</dd></div><div><dt>Verpakking</dt><dd>Schuifdoosje van karton</dd></div></dl>
        </div>
      </div>
      <section className="ander"><h2>Ook lekker prikken</h2><ul className="vakken">
        {ander.map((x) => <li key={x.id} style={{ background: x.kamer }}><Link href={`/prik/winkel/${x.id}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/prik/${x.id}.webp`} alt="" width={1000} height={1000} loading="lazy" /><h3>{x.naam}</h3></Link></li>)}
      </ul></section>
    </main>
  );
}
