"use client";
import { useState } from "react";
import { useWinkel } from "@/lib/rookie/winkel";
import type { Instellingen as I } from "@/lib/rookie/data";
import { geleden } from "@/lib/rookie/reken";
import { Getal, L, Schakel, Tekst, Veld, Zeker } from "./Basis";

export default function Instellingen() {
  const { s, doe, opnieuw } = useWinkel(), [c, zetC] = useState(s.instellingen), [weg, zetWeg] = useState(false), zet = (w: Partial<I>) => zetC((x) => ({ ...x, ...w })), anders = JSON.stringify(c) !== JSON.stringify(s.instellingen);
  return <div className="blok ruim twee"><div><h1>Instellingen</h1>
    <form className="formulier" onSubmit={(e) => { e.preventDefault(); doe("Instellingen bewaard", (x) => ({ ...x, instellingen: c }), "/instellingen"); }}>
      <section><h2>Voor nieuwe merken</h2><div className="velden"><Veld naam="Standaardcommissie" uitleg="Staat klaar als je een merk aanneemt.">{(id) => <Getal id={id} waarde={c.commissie} max={90} na="%" zet={(commissie) => zet({ commissie })} />}</Veld><Veld naam="Waarschuw bij weinig voorraad" uitleg="Vanaf dit aantal heet een maat ‘bijna op’.">{(id) => <Getal id={id} waarde={c.laagBij} max={50} na="stuks" zet={(n) => zet({ laagBij: Math.round(n) })} />}</Veld></div></section>
      <section><h2>Producten van leveranciers</h2><Schakel aan={!!c.keuren} zet={(keuren) => zet({ keuren })}>Ik wil nieuwe producten eerst goedkeuren</Schakel><p className="grijs">Staat dit uit, dan komt een nieuw product meteen in de winkel.</p></section>
      <section><h2>Bedrijfsgegevens</h2><div className="velden"><Tekst naam="Naam" waarde={c.naam} zet={(naam) => zet({ naam })} /><Tekst naam="E-mail" type="email" waarde={c.email} zet={(email) => zet({ email })} /><Tekst naam="KVK-nummer" waarde={c.kvk} zet={(kvk) => zet({ kvk })} uitleg={c.kvk ? undefined : "Nog niet ingevuld"} /><Tekst naam="Btw-nummer" waarde={c.btw} zet={(btw) => zet({ btw })} uitleg={c.btw ? undefined : "Nog niet ingevuld"} /></div></section>
      <section><h2>Mail mij bij</h2><div className="schakels"><Schakel aan={c.meldBestelling} zet={(meldBestelling) => zet({ meldBestelling })}>Een nieuwe bestelling</Schakel><Schakel aan={c.meldAanmelding} zet={(meldAanmelding) => zet({ meldAanmelding })}>Een nieuwe aanmelding</Schakel></div></section>
      <div className={`bewaarbalk${anders ? " aan" : ""}`}><p>{anders ? "Je hebt wijzigingen die nog niet zijn bewaard." : "Alles is bewaard."}</p><button className="knop" disabled={!anders}>Bewaar wijzigingen</button></div></form></div>
    <div><h2>Logboek</h2><p className="grijs">Alles wat je wijzigt komt hier te staan.</p><ul className="logboek">{s.log.slice(0, 25).map((l, i) => <li key={i}>{l.naar ? <L naar={l.naar.startsWith("?") ? `/bestellingen${l.naar}` : l.naar}>{l.tekst}</L> : l.tekst}<small>{geleden(l.tijd)}</small></li>)}</ul>
      <section className="tussen"><h2>Opnieuw beginnen</h2><p>Zet alle voorbeeldgegevens terug zoals ze waren.</p><p className="knoppen"><button type="button" className="knop leeg" onClick={() => zetWeg(true)}>Zet alles terug</button></p></section></div>
    {weg && <Zeker titel="Alles terugzetten?" knop="Zet alles terug" sluit={() => zetWeg(false)} doe={opnieuw}><p>Al je wijzigingen in deze proefversie verdwijnen.</p></Zeker>}</div>;
}
