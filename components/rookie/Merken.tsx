"use client";
import { useMemo, useRef, useState } from "react";
import { useWinkel } from "@/lib/rookie/winkel";
import { pakketCommissie, pakketSom, type Merk } from "@/lib/rookie/data";
import { PERIODES, binnen, euro, euroRond, getal, groepen, maandLang, perDag, perMerk, perProduct, procent, stuks, toonMaat, vergelijk, type Maat, type Periode } from "@/lib/rookie/reken";
import { Etiket, Foto, Getal, Hangt, Keuze, L, Leeg, Passend, Schakel, Tekst, Veld, Zeker, ga, useSlinger, venster } from "./Basis";
import { Lijn } from "./Grafiek";
import { Verschil } from "./Overzicht";
import { ProductRaster } from "./Producten";
import { BestelRijen } from "./Bestellingen";
import { mailGeldig, slug, uniek, wijzigMerk } from "./hulp";

export function Merken() {
  const { s, doe } = useWinkel(), [toon, zetToon] = useState<string | null>(null);
  const t = useMemo(() => perMerk(binnen(s, "30")), [s]), rij = [...s.merken].sort((a, b) => b.sinds - a.sinds), nu = rij.find((m) => m.id === toon) ?? rij[0];
  const p = nu && (s.producten.find((x) => x.id === nu.uitgelicht) ?? s.producten.find((x) => x.merk === nu.id)), wacht = s.aanmeldingen.filter((a) => a.status === "nieuw").length;
  return <section className="merkenvak">
    <div className="namen">
      <div className="titelregel"><h1>{stuks(s.merken.length, "merk", "merken")} op het rek</h1><span className="knoppen">{wacht > 0 && <L className="knop licht" naar="/aanmeldingen">{stuks(wacht, "aanmelding", "aanmeldingen")} bekijken</L>}<L className="knop rand" naar="/merken/nieuw">Zelf een merk toevoegen</L></span></div>
      {!rij.length && <Leeg titel="Er hangt nog geen merk"><p>Neem een aanmelding aan of voeg zelf een merk toe.</p></Leeg>}
      <ul>{rij.map((m) => <li key={m.id} onPointerEnter={() => zetToon(m.id)} onFocus={() => zetToon(m.id)}>
        <L naar={`/merken/${m.id}`} className="merkrij"><b>{m.naam}</b><span>{m.plaats}, {stuks(s.producten.filter((x) => x.merk === m.id).length, "product", "producten")}{m.status === "pauze" && " (op pauze)"}</span></L>
        <dl><div><dt>Verkocht, 30 dagen</dt><dd>{euroRond(t[m.id]?.omzet ?? 0)}</dd></div><div><dt>Voor jou</dt><dd>{euroRond(t[m.id]?.commissie ?? 0)}</dd></div>
          <div><dt>Commissie</dt><dd><Getal label={`Commissie van ${m.naam}`} waarde={m.commissie} max={90} na="%" zet={(n) => doe(`Commissie van ${m.naam} is nu ${procent(n, 0)}`, wijzigMerk(m.id, { commissie: n }), `/merken/${m.id}/commissie`)} /></dd></div></dl></li>)}</ul>
    </div>
    <div className="merkbeeld">{p && <L p={p.id} key={p.id}><Foto p={p} groot /><span>{p.naam}</span></L>}</div>
  </section>;
}

const TABS: [string, string][] = [["", "Cijfers"], ["gegevens", "Gegevens"], ["producten", "Producten"], ["commissie", "Commissie"], ["bestellingen", "Bestellingen"]];
const NIEUW = (pct: number): Merk => ({ id: "nieuw", naam: "", plaats: "", specialiteit: "", kort: "", verhaal: "", uitgelicht: "", contact: "", email: "", telefoon: "", instagram: "", levertijd: "", commissie: pct, status: "pauze", sinds: Date.now(), drop: null });

export function MerkPagina({ id, deel = "" }: { id: string; deel?: string }) {
  const { s, doe } = useWinkel(), nieuw = id === "nieuw", echt = s.merken.find((x) => x.id === id), [naam, zetNaam] = useState<string | null>(null), [weg, zetWeg] = useState(false), kop = useRef<HTMLElement>(null);
  const m = echt ?? (nieuw ? NIEUW(s.instellingen.commissie) : null), eigen = s.producten.filter((p) => p.merk === id), hangt = eigen.slice(0, 5);
  useSlinger(kop, hangt.map((p) => p.id + p.foto.length).join());
  if (!m) return <div className="blok ruim"><Leeg titel="Dit merk hangt niet meer op het rek"><L className="knop" naar="/merken">Naar alle merken</L></Leeg></div>;
  const open = s.bestellingen.flatMap((b) => b.pakketten).filter((p) => p.merk === id && !p.batch && p.status !== "retour"), best = s.bestellingen.filter((b) => b.pakketten.some((p) => p.merk === id));
  const tab = nieuw ? "gegevens" : TABS.some((t) => t[0] === deel) ? deel : "";
  return <>
    <section className="merkkop" ref={kop}><div className="stang" />
      <div className="reus"><Passend tekst={(naam ?? m.naam) || "Nieuw merk"} max={300} /></div>
      {!!hangt.length && <ul className="merkrek">{hangt.map((p) => <li key={p.id}><L p={p.id} aria-label={p.naam}><span className="plek"><Hangt p={p} /></span></L></li>)}</ul>}
      <div className="merkvoet"><p>{nieuw ? "Vul de gegevens in. Daarna hang je er kleding bij." : <>{m.specialiteit || "Kleding"} uit {m.plaats}. {m.status === "live" ? `Op het rek sinds ${maandLang(m.sinds)}.` : "Staat op pauze en is niet te zien in de winkel."}</>}</p>
        {!nieuw && <div className="knoppen"><Schakel aan={m.status === "live"} zet={(a) => doe(a ? `${m.naam} is weer te zien` : `${m.naam} staat op pauze`, wijzigMerk(id, { status: a ? "live" : "pauze" }), `/merken/${id}`)}>In de winkel</Schakel><button type="button" className="knop rand" onClick={() => zetWeg(true)}>Verwijder merk</button></div>}</div>
    </section>
    {!nieuw && <nav className="tabs blok" aria-label={`Onderdelen van ${m.naam}`}>{TABS.map(([w, t]) => <L key={w} naar={`/merken/${id}${w && `/${w}`}`} aria-current={w === tab ? "page" : undefined}>{t}</L>)}</nav>}
    <div className="blok">
      {tab === "" && <Cijfers m={m} />}
      {tab === "gegevens" && <Gegevens key={m.id} m={m} nieuw={nieuw} opNaam={zetNaam} />}
      {tab === "producten" && <><div className="titelregel"><h2>{stuks(eigen.length, "product", "producten")}</h2><button type="button" className="knop" onClick={() => venster("p", "nieuw", { bij: id })}>Product toevoegen</button></div>{eigen.length ? <ProductRaster lijst={eigen} /> : <Leeg titel={`${m.naam} heeft nog geen kleding`}><p>Voeg het eerste product toe met een foto, prijs en maten.</p></Leeg>}</>}
      {tab === "commissie" && <Commissie m={m} />}
      {tab === "bestellingen" && (best.length ? <BestelRijen lijst={best} merk={id} /> : <Leeg titel="Nog geen bestellingen"><p>Zodra iemand iets van {m.naam} koopt, zie je het hier.</p></Leeg>)}
    </div>
    {weg && <Zeker titel={`${m.naam} van het rek halen?`} knop="Verwijder merk" sluit={() => zetWeg(false)} doe={() => { doe(`${m.naam} en ${stuks(eigen.length, "product", "producten")} verwijderd`, (x) => ({ ...x, merken: x.merken.filter((q) => q.id !== id), producten: x.producten.filter((q) => q.merk !== id) }), "/merken"); ga("/merken"); }}>
      <p>{stuks(eigen.length, "product verdwijnt", "producten verdwijnen")} mee uit de winkel. {stuks(best.length, "oude bestelling blijft", "oude bestellingen blijven")} bewaard voor je administratie.</p>
      {open.length > 0 && <p><b>Let op:</b> je moet {m.naam} nog {euro(open.reduce((t, p) => t + pakketSom(p) - pakketCommissie(p), 0))} betalen. Dat bedrag blijft bij Uitbetalen staan.</p>}
      <p>Wil je het merk alleen tijdelijk verbergen, zet het dan op pauze.</p></Zeker>}
  </>;
}

function Cijfers({ m }: { m: Merk }) {
  const { s } = useWinkel(), [per, zetPer] = useState<Periode>("30"), [maat, zetMaat] = useState<Maat>("omzet");
  const dagen = useMemo(() => perDag(s, m.id).filter((d) => d.tijd + 864e5 > m.sinds), [s, m.id, m.sinds]), c = useMemo(() => vergelijk(dagen, per), [dagen, per]), lijst = useMemo(() => binnen(s, per), [s, per]);
  const lijn = useMemo(() => ({ nu: groepen(c.nu, maat), vorig: c.vorig && groepen(c.vorig, maat) }), [c, maat]), t = useMemo(() => perProduct(lijst), [lijst]);
  const eigen = s.producten.filter((p) => p.merk === m.id).sort((a, b) => (t[b.id]?.omzet ?? 0) - (t[a.id]?.omzet ?? 0)), pak = lijst.flatMap((b) => b.pakketten).filter((p) => p.merk === m.id), retour = pak.filter((p) => p.status === "retour").length;
  if (!dagen.length) return <Leeg titel="Nog geen cijfers"><p>{m.naam} hangt er net. De eerste bezoekers verschijnen hier vanzelf.</p></Leeg>;
  const M: [Maat, string][] = [["omzet", "Omzet"], ["commissie", "Jouw commissie"], ["bestellingen", "Bestellingen"], ["bezoekers", "Kleding bekeken"], ["gemiddeld", "Per bestelling"]];
  return <><div className="titelregel"><h2>Zo loopt {m.naam}</h2><Keuze label="Periode" opties={PERIODES} waarde={per} zet={zetPer} /></div>
    <div className="maattabs vijf">{M.map(([k, n]) => <button key={k} type="button" aria-pressed={k === maat} onClick={() => zetMaat(k)}><span>{n}</span><b>{toonMaat(k, c.som[k])}</b><Verschil nu={c.som[k]} was={c.vorige?.[k]} /></button>)}</div>
    <Lijn {...lijn} naam={M.find((x) => x[0] === maat)![1]} toon={(n) => toonMaat(maat, n)} kies={(p) => ga(`/bestellingen?merk=${m.id}&van=${p.tijd}&tot=${p.tot}`)} />
    <p className="grijs">{retour ? `${stuks(retour, "pakket kwam", "pakketten kwamen")} retour, dat is ${procent((retour / pak.length) * 100, 0)} van alles wat is verkocht. Retouren tellen niet mee in de omzet.` : "Er kwam in deze periode niets retour."}</p>
    <h2 className="tussen">Wat er verkoopt</h2>
    <ul className="lijst verkoop">{eigen.map((p) => <li key={p.id}><L p={p.id}><Foto p={p} /><b>{p.naam}</b><span>{getal(t[p.id]?.stuks ?? 0)} verkocht</span><span>{getal(t[p.id]?.retour ?? 0)} retour</span><span className="rechts">{euroRond(t[p.id]?.omzet ?? 0)}</span></L></li>)}</ul></>;
}

export function Gegevens({ m, nieuw, opNaam, opAlles }: { m: Merk; nieuw: boolean; opNaam: (n: string | null) => void; opAlles?: (m: Merk) => void }) {
  const { s, doe } = useWinkel(), [c, zetC] = useState(m), [fout, zetFout] = useState<Record<string, string>>({});
  const zet = (k: keyof Merk) => (w: string) => { const n = { ...c, [k]: w }; zetC(n); opAlles?.(n); if (fout[k]) zetFout(({ [k]: _, ...r }) => r); if (k === "naam") opNaam(w); };
  const anders = JSON.stringify(c) !== JSON.stringify(m), eigen = s.producten.filter((p) => p.merk === m.id);
  const bewaar = (e: React.FormEvent) => {
    e.preventDefault();
    const f: Record<string, string> = {}, naam = c.naam.trim();
    if (!naam) f.naam = "Geef het merk een naam."; else if (s.merken.some((x) => x.id !== m.id && x.naam.toLowerCase() === naam.toLowerCase())) f.naam = "Er hangt al een merk met deze naam.";
    if (!c.plaats.trim()) f.plaats = "Vul de plaats in. Die staat op de merkpagina.";
    if (!mailGeldig(c.email)) f.email = "Vul een geldig e-mailadres in, bijvoorbeeld naam@merk.nl.";
    zetFout(f); if (Object.keys(f).length) { requestAnimationFrame(() => document.querySelector<HTMLElement>(".veld.fout input")?.focus()); return; }
    if (nieuw) { const id = uniek(slug(naam), [...s.merken.map((x) => x.id), "nieuw"]); doe(`${naam} toegevoegd`, (x) => ({ ...x, merken: [...x.merken, { ...c, naam, id, sinds: Date.now() }] }), `/merken/${id}`); ga(`/merken/${id}/producten`); }
    else { doe(`Gegevens van ${naam} bewaard`, wijzigMerk(m.id, { ...c, naam }), `/merken/${m.id}/gegevens`); zetC({ ...c, naam }); opNaam(null); }
  };
  return <form className="formulier" onSubmit={bewaar} noValidate>
    <section><h2>Wat klanten zien</h2><div className="velden">
      <Tekst naam="Naam" waarde={c.naam} zet={zet("naam")} fout={fout.naam} max={28} uitleg="Je ziet de naam bovenaan meteen veranderen." /><Tekst naam="Plaats" waarde={c.plaats} zet={zet("plaats")} fout={fout.plaats} />
      <Tekst naam="Specialiteit" waarde={c.specialiteit} zet={zet("specialiteit")} />
      <Veld naam="Uitgelicht product" uitleg="Dit stuk staat in de lijst met merken.">{(id) => <select id={id} value={c.uitgelicht} onChange={(e) => zet("uitgelicht")(e.target.value)}>{!eigen.length && <option value="">Nog geen producten</option>}{eigen.map((p) => <option key={p.id} value={p.id}>{p.naam}</option>)}</select>}</Veld>
      <div className="breed"><Tekst naam="In één zin" waarde={c.kort} zet={zet("kort")} lang={2} max={160} uitleg={`${c.kort.length} van 160 tekens`} /></div><div className="breed"><Tekst naam="Het verhaal" waarde={c.verhaal} zet={zet("verhaal")} lang={7} /></div></div></section>
    <section><h2>Contact en verzending</h2><div className="velden">
      <Tekst naam="Contactpersoon" waarde={c.contact} zet={zet("contact")} /><Tekst naam="E-mail" type="email" waarde={c.email} zet={zet("email")} fout={fout.email} uitleg="Hier komen nieuwe bestellingen binnen." />
      <Tekst naam="Telefoon" type="tel" waarde={c.telefoon} zet={zet("telefoon")} /><Tekst naam="Instagram" waarde={c.instagram} zet={zet("instagram")} /><Tekst naam="Levertijd" waarde={c.levertijd} zet={zet("levertijd")} /></div></section>
    <div className={`bewaarbalk${anders ? " aan" : ""}`}><p>{nieuw ? "Het merk begint op pauze. Je zet het zelf in de winkel." : anders ? "Je hebt wijzigingen die nog niet zijn bewaard." : "Alles is bewaard."}</p><button className="knop" disabled={!anders}>{nieuw ? "Voeg merk toe" : "Bewaar wijzigingen"}</button>{anders && !nieuw && <button type="button" className="knop leeg" onClick={() => { zetC(m); zetFout({}); opNaam(null); opAlles?.(m); }}>Zet terug</button>}</div>
  </form>;
}

function Commissie({ m }: { m: Merk }) {
  const { s, doe } = useWinkel(), [pct, zetPct] = useState(m.commissie), eigen = s.producten.filter((p) => p.merk === m.id), voorbeeld = eigen.find((p) => p.id === m.uitgelicht) ?? eigen[0];
  const omzet = perMerk(binnen(s, "30"))[m.id]?.omzet ?? 0, som = voorbeeld?.prijs ?? 100;
  return <div className="twee"><div><h2>Wat jij per verkoop krijgt</h2>
    <Prijskaart naam={m.naam} prijs={som} pct={pct} product={voorbeeld?.naam} />
    <label className="schuif">Commissie van {m.naam}<b>{procent(pct, 0)}</b><input type="range" min={5} max={40} step={1} value={pct} onChange={(e) => zetPct(+e.target.value)} /></label>
    <p>Met dit percentage had je de laatste 30 dagen <b>{euroRond((omzet * pct) / 100)}</b> verdiend{pct !== m.commissie && <>, in plaats van {euroRond((omzet * m.commissie) / 100)} bij {procent(m.commissie, 0)}</>}.</p>
    <p className="grijs">Een nieuw percentage geldt voor bestellingen vanaf nu. Oude bestellingen houden de afspraak van toen.</p>
    <div className="knoppen"><button type="button" className="knop" disabled={pct === m.commissie} onClick={() => doe(`Commissie van ${m.naam} is nu ${procent(pct, 0)}`, wijzigMerk(m.id, { commissie: pct }), `/merken/${m.id}/commissie`)}>Bewaar {procent(pct, 0)}</button>{pct !== m.commissie && <button type="button" className="knop leeg" onClick={() => zetPct(m.commissie)}>Zet terug</button>}</div></div>
    <div><h2>Andere afspraak per product</h2><p className="grijs">Vul alleen iets in als een product afwijkt.</p>
      <ul className="lijst afspraak">{eigen.map((p) => <li key={p.id}><div><Foto p={p} /><b>{p.naam}</b><Getal label={`Commissie van ${p.naam}`} waarde={p.commissie ?? m.commissie} max={90} na="%" zet={(n) => doe(`Commissie van ${p.naam} is nu ${procent(n, 0)}`, (x) => ({ ...x, producten: x.producten.map((q) => (q.id === p.id ? { ...q, commissie: n === m.commissie ? null : n } : q)) }), `/merken/${m.id}/commissie`)} />{p.commissie !== null ? <Etiket soort="vol">Eigen afspraak</Etiket> : <span className="grijs">Volgt het merk</span>}</div></li>)}</ul></div></div>;
}

/** Laat in één beeld zien hoe de prijs wordt verdeeld tussen het merk en Rookie Rack. */
export function Prijskaart({ naam, prijs, pct, product }: { naam: string; prijs: number; pct: number; product?: string }) {
  const mijn = Math.round(prijs * pct) / 100;
  return <div className="prijskaart"><p>{product ? `Een klant betaalt ${euro(prijs)} voor ${product}` : `Een klant betaalt ${euro(prijs)}`}</p><div><span style={{ flexGrow: 100 - pct }}><small>{naam}</small><b>{euro(prijs - mijn)}</b></span><span className="mijn" style={{ flexGrow: pct }}><small>Jij</small><b>{euro(mijn)}</b></span></div></div>;
}
