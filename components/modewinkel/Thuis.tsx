"use client";
import Link from "next/link";
import { useState } from "react";
import { euro, type Maker } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { Kaart } from "./Kaart";
import { Rek } from "./Rek";

export function Thuis() {
  const w = useWinkel(), rek = w.producten.slice(0, 16), rest = w.producten.slice(16, 21);
  return (
    <>
      <Rek producten={rek} />
      <section className="deel">
        <div className="deel-kop"><h2>Ook in de winkel</h2><Link href="/modewinkel/winkel">Alle {w.producten.length} stuks</Link></div>
        <div className="uitstal">{rest.map((p, i) => <Kaart key={p.slug} p={p} groot={i === 0} />)}</div>
      </section>
      <Makers lijst={w.makers.slice(0, 7)} />
      <section className="verdien">
        <div><h2>Maak je zelf kleding? Hang het hier op.</h2><p>Je zet een foto neer, vult een naam en prijs in en je staat in de winkel. Je betaalt pas als je iets verkoopt.</p><Link className="knop" href="/modewinkel/verkopen">Zo werkt verkopen</Link></div>
        <Rekenhulp kort />
      </section>
    </>
  );
}

export function Makers({ lijst, kop = true }: { lijst: Maker[]; kop?: boolean }) {
  const [aan, zetAan] = useState(0), w = useWinkel(), nu = lijst[Math.min(aan, lijst.length - 1)];
  return (
    <section className="deel makers">
      {kop && <div className="deel-kop"><h2>De makers</h2><Link href="/modewinkel/makers">Maak kennis</Link></div>}
      <div className="makers-vak">
        <ul>{lijst.map((m, i) => (
          <li key={m.slug} className={i === aan ? "aan" : ""}><Link href={`/modewinkel/makers/${m.slug}`} onPointerEnter={() => zetAan(i)} onFocus={() => zetAan(i)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.foto} alt="" loading="lazy" width={600} height={400} /><strong>{m.naam}</strong><span>{m.vak}, {m.plaats}</span></Link></li>
        ))}</ul>
        <div className="makers-beeld" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {lijst.map((m, i) => <img key={m.slug} src={m.foto} alt="" loading="lazy" className={i === aan ? "aan" : ""} />)}
          <p>{nu.kort} <b>{w.producten.filter((p) => p.maker === nu.slug).length} stuks in de winkel.</b></p>
        </div>
      </div>
    </section>
  );
}

export function Rekenhulp({ kort = false }: { kort?: boolean }) {
  const [prijs, zetPrijs] = useState(90), [n, zetN] = useState(12), jij = Math.round(prijs * 85);
  return (
    <div className="reken">
      <label>Je verkoopt een stuk voor <output>{euro(prijs * 100)}</output><input type="range" min={20} max={350} step={5} value={prijs} onChange={(e) => zetPrijs(+e.target.value)} /></label>
      {!kort && <label>Zoveel stuks per maand <output>{n}</output><input type="range" min={1} max={100} value={n} onChange={(e) => zetN(+e.target.value)} /></label>}
      <div className="reken-balk" aria-hidden="true"><i /><i /></div>
      <dl><div><dt>Voor jou</dt><dd>{euro(jij)}</dd></div><div><dt>Voor de winkel, 15%</dt><dd>{euro(prijs * 100 - jij)}</dd></div></dl>
      {!kort && <p>Dat is <strong>{euro(jij * n)}</strong> per maand. Over je verkoopprijs draag je zelf nog btw af. De verzendkosten die een klant betaalt, krijg je helemaal.</p>}
    </div>
  );
}
