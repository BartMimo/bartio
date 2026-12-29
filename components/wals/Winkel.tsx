"use client";
import Link from "next/link";
import { useState } from "react";
import Kijker from "@/components/schenk/Kijker";
import { Erbij, useMandje } from "@/components/schenk/Mandje";
import { euro } from "@/lib/schenk/winkel";
import { doosPrijs, gerechten, vindWijn, wijnen } from "@/lib/wals/wijnen";
import { flesRegel } from "./Spel";

const alles = wijnen.map((w) => w.id);
export function Aanbod() {
  const [eet, zetEet] = useState(""), past = (e: string[]) => !eet || e.includes(eet), rij = eet ? [...wijnen].sort((a, b) => +past(b.eten) - +past(a.eten)) : wijnen, goed = wijnen.filter((w) => past(w.eten));
  return (
    <>
      <div className="vraag"><h1>Wat staat er op tafel?</h1><div className="chips" role="group" aria-label="Kies een gerecht">{gerechten.map((g) => <button key={g} aria-pressed={eet === g} onClick={() => zetEet(eet === g ? "" : g)}>{g}</button>)}</div><p className="advies" aria-live="polite">{eet ? `Bij ${eet} schenken wij ${goed.map((w) => w.naam).join(" of ")}.` : "Kies een gerecht, dan zetten wij de goede wijn vooraan."}</p></div>
      <ul className="vakken">{rij.map((w) => (
        <li key={w.id} className={past(w.eten) ? "" : "dof"} style={{ "--zaal": w.zaal, "--licht": w.licht } as React.CSSProperties}><Link href={`/wijn/winkel/${w.id}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/wijn/${w.id}.webp`} alt={`Fles ${w.naam}`} width={800} height={1000} /><h2>{w.naam}</h2><p>{w.soort} uit {w.streek}, {w.land}</p></Link>
          <div><strong>{euro(w.prijs)}</strong><Erbij className="knop klein" regel={flesRegel(w)}>In mandje</Erbij></div></li>))}</ul>
      <section className="set">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/wijn/doos.webp" alt="Gele houten kist met zes flessen Wals" width={1200} height={1000} loading="lazy" />
        <div><h2>De hele danskaart</h2><p>Van elke wijn één fles in een houten kist. Zes landen, zes dansen en een reden om zes keer iets lekkers te koken.</p>
          <div className="knoppen"><Erbij regel={{ id: `doos-${[...alles].sort().join("-")}`, naam: "Doos van zes", sub: "Van elke wijn één", prijs: doosPrijs(alles), foto: "/wijn/doos.webp" }}>In mandje, {euro(doosPrijs(alles))}</Erbij><Link className="link" href="/wijn#doos">Zelf vullen</Link></div></div></section>
    </>
  );
}
export function Product({ id }: { id: string }) {
  const w = vindWijn(id)!, { erbij } = useMandje(), [n, zetN] = useState(1), korting = n === 6, prijs = korting ? Math.round((w.prijs * 0.9) / 5) * 5 : w.prijs;
  return (
    <div className="product-in" style={{ "--zaal": w.zaal, "--licht": w.licht } as React.CSSProperties}>
      <Kijker soort="fles" id={id} foto={`/wijn/${id}.webp`} alt={`Fles ${w.naam}`} />
      <div className="product-tekst"><h1>{w.naam}</h1><p className="herkomst">{w.soort} uit {w.streek}, {w.land}</p><p className="groot">{w.zin}</p><p>{w.verhaal}</p>
        <ul className="geuren" aria-label="Je ruikt en proeft">{w.geuren.map((g) => <li key={g}>{g}</li>)}</ul>
        <div className="keuzes" role="group" aria-label="Hoeveel flessen?">{[1, 3, 6].map((k) => <label className="keus" key={k}><input type="radio" name="aantal" checked={n === k} onChange={() => zetN(k)} /><span><b>{k === 1 ? "1 fles" : `${k} flessen`}</b>{k === 6 ? "10% korting" : euro(w.prijs * k)}</span></label>)}</div>
        <button className="knop groot-knop" onClick={() => erbij({ ...flesRegel(w), id: korting ? `${w.id}-zes` : w.id, naam: korting ? `${w.naam}, doos van zes` : w.naam, prijs: korting ? prijs * 6 : prijs, aantal: korting ? 1 : n })}>In mandje, {euro(prijs * n)}</button>
        <dl><div><dt>Druif</dt><dd>{w.druif}</dd></div><div><dt>Schenk op</dt><dd>{w.graden}</dd></div><div><dt>Lekker bij</dt><dd>{w.eten.join(", ")}</dd></div><div><dt>Alcohol</dt><dd>{w.alcohol}</dd></div></dl></div>
    </div>
  );
}
