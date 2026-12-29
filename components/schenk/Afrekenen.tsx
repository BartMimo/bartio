"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { euro } from "@/lib/schenk/winkel";
import { Regels, useMandje } from "./Mandje";

/** Bezorgdag en kaartje werken echt. Gegevens en betaling vragen we bewust niet: het merk is bedacht. */
export default function Afrekenen() {
  const { merk, regels, totaal } = useMandje(), [dagen, zetDagen] = useState<string[]>([]), [dag, zetDag] = useState(0), [kado, zetKado] = useState(false), [tekst, zetTekst] = useState(merk.kaart), [klaar, zetKlaar] = useState(false), eind = useRef<HTMLHeadingElement>(null);
  useEffect(() => { const uit: string[] = [], d = new Date(); while (uit.length < 4) { d.setDate(d.getDate() + 1); if (d.getDay() && !["1-1", "25-12", "26-12"].includes(`${d.getDate()}-${d.getMonth() + 1}`)) uit.push(d.toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" })); } zetDagen(uit); }, []);
  useEffect(() => { if (klaar) { scrollTo({ top: 0 }); eind.current?.focus({ preventScroll: true }); } }, [klaar]);
  const verzend = totaal >= merk.gratis ? 0 : merk.verzend, kaart = kado ? 195 : 0;
  if (klaar) return <main className="afrekenen klaar"><div><h1 ref={eind} tabIndex={-1}>{merk.eind}</h1><p className="groot">{merk.uitleg}</p><div className="knoppen"><a className="knop" href="/#contact">Ook zo’n winkel?</a><button className="link" onClick={() => zetKlaar(false)}>Terug naar je bestelling</button></div></div></main>;
  if (!regels.length) return <main className="afrekenen klaar"><div><h1>{merk.leeg}</h1><div className="knoppen"><Link className="knop" href={`${merk.pad}/winkel`}>{merk.kies}</Link></div></div></main>;
  return (
    <main className="afrekenen">
      <div className="stappen">
        <h1>Afrekenen</h1>
        <fieldset><legend>Wanneer ben je thuis?</legend><div className="keuzes">{dagen.map((d, i) => <label key={d} className="keus"><input type="radio" name="dag" checked={dag === i} onChange={() => zetDag(i)} /><span>{d}</span></label>)}</div></fieldset>
        <fieldset><legend>Is het een cadeau?</legend>
          <label className="keus breed"><input type="checkbox" checked={kado} onChange={(e) => zetKado(e.target.checked)} /><span>Pak het in en doe er een kaartje bij, {euro(195)}</span></label>
          {kado && <div className="kaartje"><label><span>Jouw tekst</span><textarea value={tekst} maxLength={90} rows={3} onChange={(e) => zetTekst(e.target.value)} /></label><div className="kaart" aria-hidden="true"><p>{tekst || " "}</p></div></div>}
        </fieldset>
      </div>
      <aside className="bon"><h2>Je bestelling</h2><Regels />
        <dl><div><dt>Bezorging{dagen[dag] ? `, ${dagen[dag]}` : ""}</dt><dd>{verzend ? euro(verzend) : "gratis"}</dd></div>{kado && <div><dt>Cadeau met kaartje</dt><dd>{euro(kaart)}</dd></div>}</dl>
        <p className="som"><span>Totaal</span><strong>{euro(totaal + verzend + kaart)}</strong></p><button className="knop" onClick={() => zetKlaar(true)}>Verder naar betalen</button></aside>
    </main>
  );
}
