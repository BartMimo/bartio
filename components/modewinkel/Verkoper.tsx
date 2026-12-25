"use client";
import Link from "next/link";
import { useState } from "react";
import { COMMISSIE, euro, klein, MAKERS, opMaat, voorraad, type Product } from "@/lib/modewinkel/data";
import { laad, maakKlaar } from "@/lib/modewinkel/foto";
import { uitbetaling, useWinkel } from "@/lib/modewinkel/winkel";
import { Toevoegen } from "./Toevoegen";

export function Verkoper({ start = "" }: { start?: string }) {
  const w = useWinkel(), [tab, zetTab] = useState("Producten"), [bewerk, zetBewerk] = useState<Product | "nieuw" | null>(null), [vers, zetVers] = useState<Product | null>(null), [begin, zetBegin] = useState(start === "begin");
  if (!w.klaar) return <div className="leeg hoog" />;
  if (begin) return <Begin klaar={() => { zetBegin(false); zetBewerk("nieuw"); }} terug={() => zetBegin(false)} />;
  const m = w.maker(w.actief) ?? MAKERS[0], ps = w.alle.filter((p) => p.maker === m.slug).sort((a, b) => b.sinds - a.sinds), eigen = w.makers.filter((x) => x.eigen);
  const orders = w.bestellingen.flatMap((b) => b.delen.filter((d) => d.maker === m.slug).map((d) => ({ b, d }))), nieuw = orders.filter((o) => o.d.status === "nieuw").length, tegoed = orders.filter((o) => o.d.status === "verzonden").reduce((s, o) => s + uitbetaling(o.d), 0), onderweg = orders.filter((o) => o.d.status === "nieuw" || o.d.status === "ingepakt").reduce((s, o) => s + uitbetaling(o.d), 0);
  const bewaar = (p: Product) => { if (bewerk !== "nieuw" && !p.eigen) { const { slug, ...rest } = p; w.wijzig(slug, rest); } else w.voegToe(p); zetVers(bewerk === "nieuw" ? p : null); if (bewerk !== "nieuw") w.meld("Opgeslagen"); zetBewerk(null); window.scrollTo({ top: 0 }); };
  if (bewerk) return <div className="beheer"><Toevoegen key={bewerk === "nieuw" ? "n" : bewerk.slug} maker={m.slug} begin={bewerk === "nieuw" ? undefined : bewerk} klaar={bewaar} terug={() => zetBewerk(null)} /></div>;
  return (
    <div className="beheer">
      <div className="beheer-kop"><div><h1>{m.naam}</h1><label>Je kijkt als <select value={m.slug} onChange={(e) => { w.kiesActief(e.target.value); zetVers(null); }}>{[...eigen, ...MAKERS, ...(m.eigen && !eigen.some((e) => e.slug === m.slug) ? [m] : [])].map((x) => <option key={x.slug} value={x.slug}>{x.naam}</option>)}</select></label></div>
        <div className="beheer-knoppen"><button type="button" className="knop" onClick={() => zetBewerk("nieuw")}>Product toevoegen</button><button type="button" className="knop licht" onClick={() => zetBegin(true)}>Eigen merk beginnen</button></div></div>
      {vers && <div className="vers" role="status">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={vers.fotos[0]} alt="" width={96} height={120} /><div><h2>{vers.naam} hangt in de winkel</h2><p>Hij staat vooraan op de voorpagina, op je eigen pagina en in de zoekresultaten.</p><p><Link className="knop" href="/modewinkel">Bekijk de voorpagina</Link> <Link className="link" href={`/modewinkel/product/${vers.slug}`}>Naar het product</Link> <button type="button" className="link" onClick={() => zetBewerk("nieuw")}>Nog een toevoegen</button></p></div></div>}
      <div className="tabs" role="group" aria-label="Onderdeel">{["Producten", "Bestellingen", "Uitbetaling"].map((t) => <button type="button" key={t} aria-pressed={tab === t} onClick={() => zetTab(t)}>{t}{t === "Bestellingen" && nieuw > 0 && <b>{nieuw}</b>}</button>)}</div>
      {tab === "Producten" && (ps.length ? <ul className="beheer-lijst">{ps.map((p) => <li key={p.slug} className={p.offline ? "offline" : ""}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={klein(p.fotos[0])} alt="" width={72} height={90} /><div><strong>{p.naam}</strong><span>{euro(p.prijs)}</span></div>
        <div className="stand">{Object.keys(p.maten).sort(opMaat).map((x) => <label key={x}>{x}<input type="number" min={0} max={999} value={p.maten[x]} aria-label={`Voorraad ${p.naam} maat ${x}`} onChange={(e) => w.wijzig(p.slug, { maten: { ...p.maten, [x]: Math.max(0, Math.min(999, Math.floor(+e.target.value) || 0)) } })} /></label>)}</div>
        <span className="staat">{p.offline ? "Niet zichtbaar" : voorraad(p) ? "In de winkel" : "Uitverkocht"}</span>
        <div className="acties"><button type="button" className="link" onClick={() => { zetVers(null); zetBewerk(p); }}>Aanpassen</button><button type="button" className="link" onClick={() => w.wijzig(p.slug, { offline: !p.offline })}>{p.offline ? "Terugzetten" : "Verbergen"}</button>{p.eigen && <button type="button" className="link" onClick={() => { w.haalWeg(p.slug); if (vers?.slug === p.slug) zetVers(null); w.meld(`${p.naam} is verwijderd`); }}>Verwijderen</button>}</div></li>)}</ul>
        : <div className="leeg"><h2>Je rek is nog leeg</h2><p>Met één foto, een naam en een prijs hangt je eerste stuk in de winkel.</p><button type="button" className="knop" onClick={() => zetBewerk("nieuw")}>Product toevoegen</button></div>)}
      {tab === "Bestellingen" && (orders.length ? <div className="orders">{orders.map(({ b, d }) => <section key={b.nr}><div><h2>{b.nr}</h2><p>{b.klant.naam}<br />{b.klant.straat} {b.klant.nummer}<br />{b.klant.postcode} {b.klant.plaats}</p></div>
        <div>{d.regels.map((r) => <p className="bon" key={r.slug + r.maat}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={klein(r.foto)} alt="" width={48} height={60} /><span>{r.naam}<small>Maat {r.maat}, {r.aantal} {r.aantal === 1 ? "stuk" : "stuks"}</small></span><b>{euro(r.prijs * r.aantal)}</b></p>)}</div>
        <div>{d.status === "nieuw" && <button type="button" className="knop" onClick={() => w.zetStatus(b.nr, m.slug, "ingepakt")}>Ik heb het ingepakt</button>}{d.status === "ingepakt" && <button type="button" className="knop" onClick={() => w.zetStatus(b.nr, m.slug, "verzonden")}>Ik heb het verzonden</button>}{d.status === "verzonden" && <p className="staat">Verzonden, code {d.code}</p>}{d.status === "retour" && <p className="staat">Retour aangemeld door de klant</p>}<small>Jij ontvangt {euro(uitbetaling(d))}</small></div></section>)}</div>
        : <div className="leeg"><h2>Nog geen bestellingen</h2><p>Plaats zelf een proefbestelling bij {m.naam}, dan komt die hier binnen.</p><Link className="knop" href={`/modewinkel/makers/${m.slug}`}>Naar je winkelpagina</Link></div>)}
      {tab === "Uitbetaling" && <div className="uitbetaling"><div><span>Klaar om uit te betalen</span><strong>{euro(tegoed)}</strong></div><div><span>Komt vrij zodra je het verstuurt</span><strong>{euro(onderweg)}</strong></div><p>Je krijgt {100 - COMMISSIE * 100}% van je verkopen en alle verzendkosten die klanten betalen.</p></div>}
      <p className="klein">Alles op dit scherm blijft in deze browser. <button type="button" className="link" onClick={() => { if (window.confirm("Alles wat je hebt toegevoegd en besteld verdwijnt. Doorgaan?")) { w.opnieuw(); zetVers(null); } }}>Voorbeeldwinkel opnieuw beginnen</button></p>
    </div>
  );
}

function Begin({ klaar, terug }: { klaar: () => void; terug: () => void }) {
  const w = useWinkel(), [naam, zetNaam] = useState(""), [plaats, zetPlaats] = useState(""), [vak, zetVak] = useState(""), [verhaal, zetVerhaal] = useState(""), [foto, zetFoto] = useState(""), [fout, zetFout] = useState("");
  return (
    <form className="begin" onSubmit={(e) => {
      e.preventDefault(); if (naam.trim().length < 2 || plaats.trim().length < 2) { zetFout("Vul in ieder geval een naam en een plaats in."); return; }
      let slug = naam.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "merk"; while (w.maker(slug)) slug += "-2";
      w.beginMaker({ slug, naam: naam.trim(), plaats: plaats.trim(), vak: vak.trim() || "Kleding", kort: verhaal.trim().split(/(?<=[.!?])\s/)[0] || `Nieuw in de winkel, uit ${plaats.trim()}.`, verhaal: verhaal.trim(), verzend: 595, gratisVanaf: 10000, foto, eigen: true }); klaar();
    }}>
      <h1>Hoe heet je merk?</h1>
      <label className="veld groot"><span className="weg">Naam van je merk</span><input autoFocus value={naam} onChange={(e) => zetNaam(e.target.value)} maxLength={28} placeholder="Jouw merk" /></label>
      <div className="twee"><label className="veld">Uit welke plaats?<input value={plaats} onChange={(e) => zetPlaats(e.target.value)} placeholder="Oss" /></label><label className="veld">Wat maak je?<input value={vak} onChange={(e) => zetVak(e.target.value)} placeholder="Breiwerk" /></label></div>
      <label className="veld">Je verhaal (mag later)<textarea rows={3} value={verhaal} onChange={(e) => zetVerhaal(e.target.value)} maxLength={500} placeholder="Hoe ben je begonnen?" /></label>
      <label className="veld">Foto van je atelier (mag later)<input type="file" accept="image/*" onChange={async (e) => { const b = e.target.files?.[0]; if (!b) return; try { zetFoto(maakKlaar(await laad(b), { x: 0.5, y: 0.5, zoom: 1 }).beeld); zetFout(""); } catch { zetFout("Deze foto kan je browser niet openen. Probeer een jpg."); } }} /></label>
      {fout && <p className="fouttekst" role="alert">{fout}</p>}
      <div className="beheer-knoppen"><button className="knop">Verder naar je eerste product</button><button type="button" className="knop licht" onClick={terug}>Terug</button></div>
    </form>
  );
}
