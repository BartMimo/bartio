"use client";
import Link from "next/link";
import { euro } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { Kaart, stofStijl } from "./Kaart";
import { Makers } from "./Thuis";

export function MakerPagina({ slug }: { slug: string }) {
  const w = useWinkel(), m = w.maker(slug), ps = w.producten.filter((p) => p.maker === slug);
  if (!m) return <div className="leeg hoog">{w.klaar && <><h1>Deze maker kennen we niet</h1><Link className="knop" href="/modewinkel/makers">Alle makers</Link></>}</div>;
  return (
    <div style={ps[0] ? stofStijl(ps[0]) : undefined}>
      <section className="maker-kop"><div><h1>{m.naam}</h1><p className="maker-sub">{m.vak} uit {m.plaats}</p><p>{m.verhaal || m.kort}</p><p className="klein">{m.verzend ? <>Verzending {euro(m.verzend)}, gratis vanaf {euro(m.gratisVanaf)}.</> : "Verzending is altijd gratis."}</p></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {m.foto && <img src={m.foto} alt={`Bij ${m.naam}`} fetchPriority="high" />}</section>
      <section className="deel">{ps.length ? <div className="raster">{ps.map((p, i) => <Kaart key={p.slug} p={p} eerst={i < 2} />)}</div> : <div className="leeg"><h2>Deze maker hangt de eerste stukken nog op</h2></div>}</section>
    </div>
  );
}
export function AlleMakers() { const w = useWinkel(); return <><div className="aanbod-kop los"><h1>De makers</h1><p>Zij ontwerpen, maken en versturen alles zelf.</p></div><Makers lijst={w.makers} kop={false} /></>; }
