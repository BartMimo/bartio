"use client";
import Link from "next/link";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { Kaart } from "./Kaart";

export function MerkPagina({ slug }: { slug: string }) {
  const w = useWinkel(), m = w.merk(slug), ps = w.producten.filter((p) => p.merk === slug);
  if (!m) return <div className="leeg hoog">{w.klaar && <><h1>Dit merk staat niet in de winkel</h1><Link className="knop" href="/modewinkel/merken">Bekijk alle merken</Link></>}</div>;
  return (
    <>
      <section className="merk-kop">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {m.foto && <img src={m.foto} alt={`Campagnebeeld van ${m.naam}`} width={1500} height={1500} fetchPriority="high" />}
        <div><h1>{m.naam}</h1><p>{m.verhaal || m.kort}</p></div>
      </section>
      <section className="deel">{ps.length ? <div className="raster redactie">{ps.map((p, i) => <Kaart key={p.slug} p={p} groot={i === 0 && ps.length > 4} eerst={i < 3} />)}</div> : <div className="leeg"><h2>De collectie komt eraan</h2><p>Van dit merk staat nu niets online.</p><Link className="knop" href="/modewinkel/winkel">Bekijk de winkel</Link></div>}</section>
    </>
  );
}
