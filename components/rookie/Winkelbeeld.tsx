"use client";
/** Voorbeelden van de echte winkelpagina's van Rookie Rack, nagebouwd volgens rookierack.nl/sneakpreview. Ze bewegen live mee met het formulier. */
import { useEffect, useRef, useState } from "react";
import { VELD, type Merk, type Product } from "@/lib/rookie/data";
import { euro } from "@/lib/rookie/reken";
import { Foto, Hangt, Keuze, Passend, Venster, useSlinger } from "./Basis";

export type Scherm = "telefoon" | "computer";
/** Toont een pagina op ware breedte en schaalt hem in het vak. Je kunt er gewoon in scrollen en klikken. */
export function Kijkvak({ children, naam }: { children: React.ReactNode; naam: string }) {
  const vak = useRef<HTMLDivElement>(null), [b, zetB] = useState(0), [scherm, zetScherm] = useState<Scherm>("telefoon"), [groot, zetGroot] = useState(false);
  useEffect(() => { const o = new ResizeObserver(([e]) => zetB(e.contentRect.width)); o.observe(vak.current!); return () => o.disconnect(); }, []);
  const breed = scherm === "telefoon" ? 390 : 1240, schaal = Math.min(1, (scherm === "telefoon" ? Math.min(b - 12, 350) : b) / breed), hoog = scherm === "telefoon" ? 640 : Math.max(420, Math.min(640, b * .78));
  return <div className="kijkvak"><div className="kijkkop"><h2>Zo ziet de klant het</h2><Keuze label="Scherm" waarde={scherm} zet={zetScherm} opties={[["telefoon", "Telefoon"], ["computer", "Computer"]]} /></div>
    <div ref={vak} className={`kijkraam ${scherm}`}>{b > 0 && <div className="raam" style={{ width: breed * schaal, height: hoog }}><div className="blad" style={{ width: breed, height: hoog / schaal, transform: `scale(${schaal})` }}>{children}</div></div>}</div>
    <button type="button" className="tekstknop" onClick={() => zetGroot(true)}>Bekijk op ware grootte</button>
    {groot && <Venster soort="vol" titel={`Voorbeeld van ${naam}`} sluit={() => zetGroot(false)}><div className="ware"><div className="warekop"><p>Voorbeeld van {naam}</p><button type="button" onClick={() => zetGroot(false)}>Terug naar bewerken</button></div><div className="blad">{children}</div></div></Venster>}</div>;
}
const Kop = () => <div className="wkop"><nav aria-hidden="true"><span>Home</span><span>Debut Drop</span><span>Mannen</span><span>Vrouwen</span><span>Merken</span><span>Voor merken</span></nav><span className="wmenu" aria-hidden="true">Menu</span><b>Rookie Rack</b><img src="/rookie/icoon.svg" alt="" /></div>;
const Tegel = ({ p, m }: { p: Product; m: Merk }) => <li><Foto p={p} /><small>{m.naam}</small><b>{p.naam || "Naam van je product"}</b><span>{euro(p.prijs)}</span></li>;

export function ProductPagina({ p, m, meer }: { p: Product; m: Merk; meer: Product[] }) {
  const [maat, zetMaat] = useState(""), [tekst, zetTekst] = useState(""), op = p.voorraad[maat] === 0, los = Object.values(p.voorraad).every((n) => n === 0);
  return <div className="winkel"><Kop />
    <section className="wproduct"><div className="wfoto" style={{ background: VELD[p.veld] }}>{p.foto ? <img src={p.foto} alt="" /> : <p style={{ color: p.veld === "antraciet" ? "#e3d5be" : "#1c1c1e" }}>Hier komt je foto</p>}</div>
      <div className="winfo"><p className="grijs"><u>{m.naam}</u> uit {m.plaats}</p><p className="wh1">{p.naam || "Naam van je product"}</p><p className="wprijs">{euro(p.prijs)} <small>incl. btw, zonder verzendkosten</small></p>
        <p className="wtekst">{p.beschrijving || "Hier komt je beschrijving. Vertel hoe het draagt en waar het bij past."}</p>
        <p className="wlabel">Kies je maat</p><div className="wmaten">{Object.entries(p.voorraad).map(([x, n]) => <button key={x} type="button" disabled={!n} aria-pressed={maat === x} onClick={() => { zetMaat(x); zetTekst(""); }}>{x}</button>)}</div>
        <button type="button" className="knop" onClick={() => zetTekst(!maat || op ? "Kies eerst een maat." : "Dit is een voorbeeld, er wordt niets besteld.")} disabled={los}>{los ? "Uitverkocht" : "Hang aan mijn winkelrek"}</button>{tekst && <p className="wmeld" role="status">{tekst}</p>}
        <dl className="kenmerken"><dt>Kleur</dt><dd>{p.kleurnaam || "Nog invullen"}</dd><dt>Stof</dt><dd>{p.stof || "Nog invullen"}</dd><dt>Pasvorm</dt><dd>{p.pasvorm || "Nog invullen"}</dd><dt>Verzending</dt><dd>{m.naam} verstuurt je bestelling zelf{m.levertijd && `, ${m.levertijd[0].toLowerCase()}${m.levertijd.slice(1)}`}</dd><dt>Retour</dt><dd>14 dagen bedenktijd. {m.naam} betaalt je terug.</dd></dl></div></section>
    {meer.length > 0 && <section className="wmeer"><p className="wh2">Meer van {m.naam}</p><ul className="wraster">{meer.slice(0, 4).map((x) => <Tegel key={x.id} p={x} m={m} />)}</ul></section>}</div>;
}
export function MerkVoorbeeld({ m, producten }: { m: Merk; producten: Product[] }) {
  const vak = useRef<HTMLDivElement>(null), p = producten.find((x) => x.id === m.uitgelicht) ?? producten[0]; useSlinger(vak, p?.id);
  return <div className="winkel wmerk"><Kop />
    <section className="wetalage" ref={vak}><div className="stang" /><div className="reus"><Passend als="p" tekst={m.naam || "Je merknaam"} max={300} /></div>{p && <div className="wstuk"><span className="plek"><Hangt p={p} groot /></span></div>}{p && <p className="wnu"><b>{p.naam}</b>{m.naam}, {euro(p.prijs)}</p>}</section>
    <section className="wverhaal"><p className="wh2">{m.kort || "Hier komt je merk in één zin."}</p><div>{(m.verhaal || "Hier komt je verhaal.").split(/\n\n+/).map((t, i) => <p key={i}>{t}</p>)}<dl className="kenmerken"><dt>Thuisbasis</dt><dd>{m.plaats || "Nog invullen"}</dd><dt>Specialiteit</dt><dd>{m.specialiteit || "Nog invullen"}</dd></dl></div></section>
    <section className="wmeer"><p className="wh2">De collectie</p><ul className="wraster">{producten.map((x) => <Tegel key={x.id} p={x} m={m} />)}</ul></section></div>;
}
