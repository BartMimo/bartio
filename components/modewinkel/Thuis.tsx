"use client";
import Link from "next/link";
import { useState } from "react";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { Held } from "./Held";
import { Kaart } from "./Kaart";
import { Loper } from "./Loper";
import { LookKiezer } from "./Look";

export function Thuis() {
  const w = useWinkel(), nieuw = w.producten.slice(0, 7), sale = w.producten.filter((p) => p.was).slice(0, 4), baan = w.producten.slice(7).map((_, i, l) => l[(i * 5) % l.length]).slice(0, 18);
  return (
    <>
      <Held />
      <section className="deel">
        <div className="deel-kop"><h2>Net binnen</h2><Link className="link" href="/modewinkel/winkel">Alle {w.producten.length} stuks</Link></div>
        <div className="raster redactie">{nieuw.map((p, i) => <Kaart key={p.slug} p={p} groot={i === 0} eerst={i < 2} />)}</div>
      </section>
      <section className="ingang" aria-label="Winkel voor">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {(["Dames", "Heren"] as const).map((v) => <Link key={v} href={`/modewinkel/winkel?voor=${v}`}><img src={`/modewinkel/c/${v.toLowerCase()}.webp`} alt="" width={1400} height={1600} loading="lazy" /><h2>{v}</h2></Link>)}
      </section>
      <section className="catwalk"><div className="deel-kop"><h2>Loop er even langs</h2><p>Sleep de foto&apos;s opzij en klik op wat je mooi vindt.</p></div><Loper stukken={baan} /></section>
      <section className="deel"><LookKiezer /></section>
      <MerkenLijst />
      {sale.length > 0 && <section className="deel"><div className="deel-kop"><h2>Sale</h2><Link className="link" href="/modewinkel/winkel?sale=1">Alles in de sale</Link></div><div className="raster">{sale.map((p) => <Kaart key={p.slug} p={p} />)}</div></section>}
    </>
  );
}

export function MerkenLijst({ kop = "h2" }: { kop?: "h1" | "h2" }) {
  const w = useWinkel(), [aan, zetAan] = useState(0), K = kop;
  return (
    <section className="merken">
      <div className="merken-lijst"><K>De merken</K><ul>{w.merken.map((m, i) => <li key={m.slug} className={i === aan ? "aan" : ""}><Link href={`/modewinkel/merken/${m.slug}`} onPointerEnter={() => zetAan(i)} onFocus={() => zetAan(i)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.foto} alt="" width={120} height={120} loading="lazy" /><strong>{m.naam}</strong><span>{m.kort}</span></Link></li>)}</ul></div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="merken-beeld" aria-hidden="true">{w.merken.map((m, i) => <img key={m.slug} className={i === aan ? "aan" : ""} src={m.foto} alt="" loading="lazy" />)}</div>
    </section>
  );
}
