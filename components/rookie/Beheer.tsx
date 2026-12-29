"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { WinkelRond, useWinkel } from "@/lib/rookie/winkel";
import { euro, isLaat, magUit } from "@/lib/rookie/reken";
import { pakketSom } from "@/lib/rookie/data";
import { Foto, L, Leeg, Venster, ga, usePad, useVraag, venster } from "./Basis";
import Overzicht from "./Overzicht";
import { Merken, MerkPagina } from "./Merken";
import Aanmeldingen from "./Aanmeldingen";
import { Producten, ProductLade } from "./Producten";
import { Bestellingen, BestelLade } from "./Bestellingen";
import Uitbetalen from "./Uitbetalen";
import DebutDrop from "./DebutDrop";
import Bezoekers from "./Bezoekers";
import Instellingen from "./Instellingen";
import { LEVMENU, LevBestelLade, Leverancier } from "./Leverancier";

const MENU: [string, string][] = [["", "Overzicht"], ["merken", "Merken"], ["aanmeldingen", "Aanmeldingen"], ["producten", "Producten"], ["bestellingen", "Bestellingen"], ["uitbetalen", "Uitbetalen"], ["debut-drop", "Debut Drop"], ["bezoekers", "Bezoekers"], ["instellingen", "Instellingen"]];
const Merkteken = () => <img src="/rookie/logo.svg" width="69" height="58" alt="" />;

export default function Beheer() {
  return <Suspense fallback={<Laden />}><WinkelRond laden={<Laden />}><Schil /></WinkelRond></Suspense>;
}
const Laden = () => <div className="laden" role="status"><div className="stang" /><Merkteken /><p>Het rek wordt klaargezet</p></div>;

function Schil() {
  const { s, proef } = useWinkel(), pad = usePad(), v = useVraag(), [menu, zetMenu] = useState(false), [zoek, zetZoek] = useState(false);
  const deel = pad[0] ?? "", lev = deel === "leverancier", nieuwste = [...s.merken].sort((a, b) => b.sinds - a.sinds), laatst = useRef<string>(undefined), mk = lev ? s.merken.find((m) => m.id === pad[1]) ?? nieuwste[0] : undefined;
  if (lev && mk) laatst.current = mk.id;
  const naarLev = `/leverancier/${(deel === "merken" && s.merken.find((m) => m.id === pad[1])?.id) || (laatst.current && s.merken.some((m) => m.id === laatst.current) ? laatst.current : nieuwste[0]?.id ?? "")}`;
  const tel: Record<string, number> = useMemo(() => ({
    aanmeldingen: s.aanmeldingen.filter((a) => a.status === "nieuw").length,
    bestellingen: s.bestellingen.filter((b) => b.pakketten.some((p) => isLaat(p))).length,
    uitbetalen: new Set(s.bestellingen.flatMap((b) => b.pakketten.filter((p) => magUit(p)).map((p) => p.merk))).size,
  }), [s]);
  useEffect(() => {
    const t = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !location.pathname.includes("/leverancier")) { e.preventDefault(); zetZoek((z) => !z); } };
    addEventListener("keydown", t); return () => removeEventListener("keydown", t);
  }, []);
  useEffect(() => { document.title = lev ? `${mk?.naam ?? "Leverancier"} | Rookie Rack voor merken` : `${pad[0] === "merken" && pad[1] ? s.merken.find((m) => m.id === pad[1])?.naam ?? "Merk" : MENU.find((m) => m[0] === deel)?.[1] ?? "Beheer"} | Rookie Rack beheer`; });
  const levTel = mk ? s.bestellingen.filter((b) => b.pakketten.some((p) => p.merk === mk.id && p.status === "nieuw")).length : 0;
  const links = (na?: () => void) => lev ? LEVMENU.map(([naar, naam]) => <L key={naar} naar={`/leverancier/${mk?.id}${naar && `/${naar}`}`} onClick={na} aria-current={(pad[2] ?? "") === naar ? "page" : undefined}>{naam}{naar === "bestellingen" && levTel > 0 && <b>{levTel}<span className="verborgen"> te versturen</span></b>}</L>) : MENU.map(([naar, naam]) => <L key={naar} naar={`/${naar}`} onClick={na} aria-current={deel === naar ? "page" : undefined}>{naam}{tel[naar] > 0 && <b><span className="verborgen">, </span>{tel[naar]}<span className="verborgen"> open</span></b>}</L>);
  const Pagina = () => {
    switch (deel) {
      case "": return <Overzicht />;
      case "leverancier": return mk ? <Leverancier key={mk.id} m={mk} deel={pad[2] ?? ""} id={pad[3]} /> : <div className="blok ruim"><Leeg titel="Er is nog geen leverancier"><p>Neem eerst een merk aan in het beheer.</p><L className="knop" naar="/aanmeldingen">Naar aanmeldingen</L></Leeg></div>;
      case "merken": return pad[1] ? <MerkPagina key={pad[1]} id={pad[1]} deel={pad[2]} /> : <Merken />;
      case "aanmeldingen": return <Aanmeldingen id={pad[1]} />;
      case "producten": return <Producten />;
      case "bestellingen": return <Bestellingen />;
      case "uitbetalen": return <Uitbetalen />;
      case "debut-drop": return <DebutDrop />;
      case "bezoekers": return <Bezoekers />;
      case "instellingen": return <Instellingen />;
      default: return <div className="blok ruim"><Leeg titel="Deze pagina hangt niet op het rek"><L className="knop" naar="/">Naar het overzicht</L></Leeg></div>;
    }
  };
  return <>
    <a className="naarinhoud" href="#inhoud">Naar de inhoud</a>
    <div className="proef"><p>Voorstel van Bartio met verzonnen cijfers. <span>Wat je wijzigt blijft in jouw browser.</span></p>
      {lev && mk && <label>Je kijkt mee als<select value={mk.id} onChange={(e) => ga(`/leverancier/${e.target.value}${["producten", "bestellingen", "uitbetalingen", "merkpagina"].includes(pad[2]) ? `/${pad[2]}` : ""}`)}>{nieuwste.map((m) => <option key={m.id} value={m.id}>{m.naam}</option>)}</select></label>}
      <button type="button" className="tekstknop" onClick={() => proef(mk?.id)}>Laat een bestelling binnenkomen</button>
      <L className="wissel" naar={lev ? "/" : naarLev}>{lev ? "Switch naar beheer" : "Switch naar leverancier"}</L></div>
    <header className={`kop${lev ? " lev" : ""}${lev && !pad[2] ? " zonder" : ""}${deel === "" || (deel === "merken" && pad[1]) ? " zonder" : ""}`}>
      <L naar={lev ? `/leverancier/${mk?.id ?? ""}` : "/"} className="logo" aria-label="Rookie Rack, naar het overzicht"><Merkteken /><span>Rookie Rack</span></L>
      <nav aria-label="Hoofdmenu">{links()}</nav>
      {lev ? mk && <L className="knop toevoeg" naar={`/leverancier/${mk.id}/producten/nieuw`} aria-label="Product toevoegen"><span className="lang">Product toevoegen</span><span className="kort">Toevoegen</span></L> : <button type="button" className="zoekknop" onClick={() => zetZoek(true)}>Zoeken<kbd>⌘K</kbd></button>}
      <button type="button" className="menuknop" onClick={() => zetMenu(true)}>Menu</button>
      <div className="stang" />
    </header>
    <main id="inhoud">{Pagina()}</main>
    {menu && <Venster soort="vol" titel="Menu" sluit={() => zetMenu(false)}><button type="button" className="sluit" onClick={() => zetMenu(false)}>Sluit</button><nav className="grootmenu">{links(() => zetMenu(false))}</nav></Venster>}
    {zoek && <Zoek sluit={() => zetZoek(false)} />}
    {!lev && v.get("p") && <ProductLade key={v.get("p")! + (v.get("bij") ?? "")} id={v.get("p")!} bij={v.get("bij") ?? undefined} />}
    {v.get("b") && (lev ? mk && <LevBestelLade key={v.get("b")} nr={v.get("b")!} m={mk} /> : <BestelLade key={v.get("b")} nr={v.get("b")!} />)}
    <Meldplek />
  </>;
}

/** De melding hoort bij het bovenste venster, anders ligt hij erachter en kun je niet op 'Ongedaan maken' klikken. */
function Meldplek() {
  const { melding, terug, sluitMelding } = useWinkel(), [plek, zetPlek] = useState<Element | null>(null);
  useEffect(() => { const kijk = () => zetPlek([...document.querySelectorAll("dialog[open]")].at(-1) ?? document.body); kijk(); document.addEventListener("close", kijk, true); return () => document.removeEventListener("close", kijk, true); });
  return plek && createPortal(<div className="meldplek" aria-live="polite">{melding && <div className="melding" key={melding.id}><p>{melding.tekst}</p>{melding.terug && <button type="button" onClick={terug}>Ongedaan maken</button>}<button type="button" onClick={sluitMelding}>Sluit</button></div>}</div>, plek);
}

/** Eén zoekveld voor alles: pagina's, merken, producten, bestellingen en klanten. */
function Zoek({ sluit }: { sluit: () => void }) {
  const { s } = useWinkel(), [q, zetQ] = useState(""), [i, zetI] = useState(0);
  const uit = useMemo(() => {
    const t = q.trim().toLowerCase(), past = (...x: string[]) => t.split(/\s+/).every((w) => x.join(" ").toLowerCase().includes(w));
    const r: { sleutel: string; soort: string; naam: string; bij: string; foto?: React.ReactNode; doe: () => void }[] = [];
    MENU.filter((m) => past(m[1])).slice(0, t ? 3 : 9).forEach(([naar, naam]) => r.push({ sleutel: "m" + naar, soort: "Pagina", naam, bij: "", doe: () => ga(`/${naar}`) }));
    if (!t) return r;
    s.merken.filter((m) => past(m.naam, m.plaats, m.contact, m.specialiteit)).slice(0, 4).forEach((m) => r.push({ sleutel: m.id, soort: "Merk", naam: m.naam, bij: m.plaats, doe: () => ga(`/merken/${m.id}`) }));
    s.aanmeldingen.filter((a) => a.status !== "aangenomen" && past(a.naam, a.contact, a.plaats)).slice(0, 3).forEach((a) => r.push({ sleutel: "a" + a.id, soort: "Aanmelding", naam: a.naam, bij: a.plaats, doe: () => ga(`/aanmeldingen/${a.id}`) }));
    s.producten.filter((p) => past(p.naam, p.cat, p.kleurnaam, s.merken.find((m) => m.id === p.merk)?.naam ?? "")).slice(0, 5).forEach((p) => r.push({ sleutel: p.id, soort: "Product", naam: p.naam, bij: euro(p.prijs), foto: <Foto p={p} />, doe: () => venster("p", p.id) }));
    s.bestellingen.filter((b) => past(b.nr, b.klant.naam, b.klant.email, b.klant.plaats)).slice(0, 5).forEach((b) => r.push({ sleutel: b.nr, soort: "Bestelling", naam: `${b.nr}, ${b.klant.naam}`, bij: euro(b.pakketten.reduce((x, p) => x + pakketSom(p), 0)), doe: () => venster("b", b.nr) }));
    return r;
  }, [q, s]);
  const open = (k: number) => { const u = uit[k]; if (u) { sluit(); u.doe(); } };
  return <Venster soort="midden" titel="Zoeken" sluit={sluit}><div className="zoek">
    <input autoFocus type="search" placeholder="Zoek een merk, product, bestelling of klant" aria-label="Zoeken" role="combobox" aria-expanded="true" aria-controls="zoekuit" aria-activedescendant={uit[i] ? `z${i}` : undefined} value={q} onChange={(e) => { zetQ(e.target.value); zetI(0); }}
      onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const n = (i + (e.key === "ArrowDown" ? 1 : -1) + uit.length) % Math.max(1, uit.length); zetI(n); document.getElementById(`z${n}`)?.scrollIntoView({ block: "nearest" }); } if (e.key === "Enter") { e.preventDefault(); open(i); } }} />
    <ul id="zoekuit" role="listbox">{uit.map((u, k) => <li key={u.sleutel} id={`z${k}`} role="option" aria-selected={k === i} onPointerMove={() => zetI(k)} onClick={() => open(k)}>{u.foto}<span><b>{u.naam}</b><small>{u.soort}</small></span><span>{u.bij}</span></li>)}</ul>
    {!uit.length && <p className="grijs">Niets gevonden voor ‘{q}’. Probeer een deel van de naam of een bestelnummer.</p>}
  </div></Venster>;
}
