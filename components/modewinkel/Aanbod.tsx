"use client";
/// <reference types="react/canary" />
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { startTransition, useState, ViewTransition } from "react";
import { KLEUREN, MATEN, SOORTEN } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { past as pastVraag } from "@/lib/modewinkel/zoek";
import { Kaart } from "./Kaart";

const PRIJZEN = [["100", "Tot € 100"], ["200", "Tot € 200"], ["300", "Tot € 300"]];

export function Aanbod() {
  const w = useWinkel(), zp = useSearchParams(), [filter, zetFilter] = useState(false);
  const v = (k: string) => zp.get(k) ?? "", lijst = (k: string) => v(k).split(",").filter(Boolean);
  const schrijf = (q: URLSearchParams) => { const s = q.toString(); startTransition(() => window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname)); };
  const zet = (k: string, x: string) => { const q = new URLSearchParams(zp.toString()); if (x) q.set(k, x); else q.delete(k); schrijf(q); };
  const wissel = (k: string, x: string) => { const l = lijst(k); zet(k, (l.includes(x) ? l.filter((i) => i !== x) : [...l, x]).join(",")); };
  const voor = v("voor"), soorten = lijst("soort"), merken = lijst("merk"), kleuren = lijst("kleur"), maten = lijst("maat"), tot = +v("tot") || 0, vanaf = +v("vanaf") || 0, q = v("q"), sale = v("sale") === "1", orde = v("orde");
  const vraag = { voor, soorten: [], kleuren: [], merken: [], tot: 0, vanaf, sale, rest: q.split(" ").filter(Boolean) };
  const breed = w.producten.filter((p) => pastVraag(vraag, p, w.merk(p.merk)?.naam)), basis = breed.filter((p) => !soorten.length || soorten.includes(p.soort));
  const past = (p: (typeof basis)[number], zonder = "") => (zonder === "merk" || !merken.length || merken.includes(p.merk)) && (zonder === "kleur" || !kleuren.length || kleuren.includes(p.kleur)) && (zonder === "maat" || !maten.length || maten.some((m) => p.maten[m] > 0)) && (zonder === "tot" || !tot || p.prijs <= tot * 100);
  const uit = basis.filter((p) => past(p)); if (orde === "laag") uit.sort((a, b) => a.prijs - b.prijs); if (orde === "hoog") uit.sort((a, b) => b.prijs - a.prijs);
  const telt = (k: string, f: (p: (typeof basis)[number]) => boolean) => basis.filter((p) => past(p, k) && f(p)).length;
  const aantal = merken.length + kleuren.length + maten.length + (tot ? 1 : 0), leeg = () => schrijf(new URLSearchParams(voor ? { voor } : {}));
  const keuze = (k: string, x: string, tekst: React.ReactNode, n: number, aan: boolean, klik: () => void) => <button type="button" key={k + x} aria-pressed={aan} disabled={!n && !aan} onClick={klik}>{tekst}<small>{n}</small></button>;
  const naam = q ? `“${q}”` : [sale ? "Sale" : "", soorten.length === 1 ? soorten[0] : ""].filter(Boolean).join(", "), titel = naam ? (voor ? `${naam} voor ${voor.toLowerCase()}` : naam) : voor || "Nieuw";
  return (
    <div className="aanbod">
      <div className="aanbod-kop"><h1>{titel}</h1><div className="voor" role="group" aria-label="Voor wie">{["", "Dames", "Heren"].map((x) => <button key={x} type="button" aria-pressed={voor === x} onClick={() => zet("voor", x)}>{x || "Alles"}</button>)}</div></div>
      <div className="aanbod-balk">
        <div className="soorten" role="group" aria-label="Soort kleding"><button type="button" aria-pressed={!soorten.length} onClick={() => zet("soort", "")}>Alles</button>{SOORTEN.filter((s) => breed.some((p) => p.soort === s) || soorten.includes(s)).map((s) => <button type="button" key={s} aria-pressed={soorten.includes(s)} onClick={() => zet("soort", soorten.includes(s) ? "" : s)}>{s}</button>)}</div>
        <div className="balk-rechts">
          <span role="status">{uit.length} {uit.length === 1 ? "stuk" : "stuks"}</span>
          <button type="button" className="filterknop" aria-expanded={filter} aria-controls="filters" onClick={() => zetFilter(!filter)}>Filters{aantal > 0 && <b>{aantal}</b>}</button>
          <label><span className="weg">Sorteer op</span><select value={orde === "nieuw" ? "" : orde} onChange={(e) => zet("orde", e.target.value)}><option value="">Nieuwste eerst</option><option value="laag">Prijs oplopend</option><option value="hoog">Prijs aflopend</option></select></label>
        </div>
      </div>
      <div id="filters" className={filter ? "filters open" : "filters"} inert={!filter}><div><div className="filters-in">
        <fieldset><legend>Maat</legend><div className="chips">{[...MATEN.letters, ...MATEN.broek].filter((m) => basis.some((p) => m in p.maten)).map((m) => keuze("maat", m, m, telt("maat", (p) => p.maten[m] > 0), maten.includes(m), () => wissel("maat", m)))}</div></fieldset>
        <fieldset><legend>Kleur</legend><div className="chips">{Object.entries(KLEUREN).filter(([k]) => basis.some((p) => p.kleur === k)).map(([k, h]) => keuze("kleur", k, <><i style={{ background: h }} />{k}</>, telt("kleur", (p) => p.kleur === k), kleuren.includes(k), () => wissel("kleur", k)))}</div></fieldset>
        <fieldset><legend>Merk</legend><div className="chips">{w.merken.filter((m) => basis.some((p) => p.merk === m.slug)).map((m) => keuze("merk", m.slug, m.naam, telt("merk", (p) => p.merk === m.slug), merken.includes(m.slug), () => wissel("merk", m.slug)))}</div></fieldset>
        <fieldset><legend>Prijs</legend><div className="chips">{PRIJZEN.map(([x, t]) => keuze("tot", x, t, telt("tot", (p) => p.prijs <= +x * 100), v("tot") === x, () => zet("tot", v("tot") === x ? "" : x)))}</div></fieldset>
      </div></div></div>
      {(aantal > 0 || q || sale || vanaf > 0) && <div className="gekozen">{q && <button type="button" onClick={() => zet("q", "")}>“{q}”</button>}{sale && <button type="button" onClick={() => zet("sale", "")}>Sale</button>}{vanaf > 0 && <button type="button" onClick={() => zet("vanaf", "")}>Vanaf € {vanaf}</button>}{tot > 0 && <button type="button" onClick={() => zet("tot", "")}>Tot € {tot}</button>}{(["maat", "kleur", "merk"] as const).flatMap((k) => lijst(k).map((x) => <button type="button" key={k + x} onClick={() => wissel(k, x)}>{k === "merk" ? w.merk(x)?.naam : k === "maat" ? `Maat ${x}` : x}</button>))}<button type="button" className="link" onClick={leeg}>Alles wissen</button></div>}
      {uit.length ? <div className="raster">{uit.map((p, i) => <ViewTransition key={p.slug} enter="erbij" exit="eraf" update="schuif" default="none"><div><Kaart p={p} eerst={i < 4} /></div></ViewTransition>)}</div>
        : w.klaar && <div className="leeg"><h2>Niets gevonden</h2><p>Haal een filter weg, dan zie je meer.</p><button type="button" className="knop" onClick={leeg}>Wis de filters</button></div>}
    </div>
  );
}

export function Bewaard() {
  const w = useWinkel(), l = w.hart.map((h) => w.product(h)).filter((p) => p && !p.offline);
  return <div className="aanbod"><div className="aanbod-kop"><h1>Bewaard</h1></div>{l.length ? <div className="raster">{l.map((p) => <Kaart key={p!.slug} p={p!} />)}</div> : w.klaar && <div className="leeg"><h2>Je hebt nog niets bewaard</h2><p>Tik op het hartje bij een kledingstuk, dan vind je het hier terug.</p><Link className="knop" href="/modewinkel/winkel">Bekijk wat nieuw is</Link></div>}</div>;
}
