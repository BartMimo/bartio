"use client";
/// <reference types="react/canary" />
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { startTransition, useState, ViewTransition } from "react";
import { KLEUREN, MATEN, SOORTEN } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { Kaart } from "./Kaart";
import { zoekt } from "./Schil";

const PRIJZEN = [["75", "Tot € 75"], ["125", "Tot € 125"], ["200", "Tot € 200"]];

export function Aanbod() {
  const w = useWinkel(), zp = useSearchParams(), [filter, zetFilter] = useState(false);
  const v = (k: string) => zp.get(k) ?? "", lijst = (k: string) => v(k).split(",").filter(Boolean);
  const zet = (k: string, x: string) => { const q = new URLSearchParams(zp.toString()); if (x) q.set(k, x); else q.delete(k); const s = q.toString(); startTransition(() => window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname)); };
  const wissel = (k: string, x: string) => { const l = lijst(k); zet(k, (l.includes(x) ? l.filter((i) => i !== x) : [...l, x]).join(",")); };
  const soort = v("soort"), makers = lijst("maker"), kleuren = lijst("kleur"), maten = lijst("maat"), tot = +v("tot"), q = v("q"), orde = v("orde");
  const basis = w.producten.filter((p) => (!soort || p.soort === soort) && (!q || zoekt(q, [p.naam, p.soort, p.kleur, p.stof, w.maker(p.maker)?.naam, w.maker(p.maker)?.vak])));
  const past = (p: (typeof basis)[number], zonder = "") => (zonder === "maker" || !makers.length || makers.includes(p.maker)) && (zonder === "kleur" || !kleuren.length || kleuren.includes(p.kleur)) && (zonder === "maat" || !maten.length || maten.some((m) => p.maten[m] > 0)) && (zonder === "tot" || !tot || p.prijs <= tot * 100);
  const uit = basis.filter((p) => past(p)); if (orde === "laag") uit.sort((a, b) => a.prijs - b.prijs); if (orde === "hoog") uit.sort((a, b) => b.prijs - a.prijs);
  const telt = (k: string, f: (p: (typeof basis)[number]) => boolean) => basis.filter((p) => past(p, k) && f(p)).length;
  const aantal = makers.length + kleuren.length + maten.length + (tot ? 1 : 0), leeg = () => startTransition(() => window.history.replaceState(null, "", window.location.pathname));
  const keuze = (k: string, x: string, tekst: React.ReactNode, n: number, aan: boolean, klik: () => void) => <button type="button" key={k + x} aria-pressed={aan} disabled={!n && !aan} onClick={klik}>{tekst}<small>{n}</small></button>;
  return (
    <div className="aanbod">
      <div className="aanbod-kop"><h1>{q ? `“${q}”` : soort || "De hele winkel"}</h1>{q && <button type="button" className="link" onClick={() => zet("q", "")}>Zoekopdracht wissen</button>}</div>
      <div className="soorten" role="group" aria-label="Soort kleding"><button type="button" aria-pressed={!soort} onClick={() => zet("soort", "")}>Alles</button>{SOORTEN.filter((s) => w.producten.some((p) => p.soort === s)).map((s) => <button type="button" key={s} aria-pressed={s === soort} onClick={() => zet("soort", s)}>{s}</button>)}</div>
      <div className="aanbod-balk">
        <button type="button" className="filterknop" aria-expanded={filter} aria-controls="filters" onClick={() => zetFilter(!filter)}>{filter ? "Filters verbergen" : "Filters"}{aantal > 0 && <b>{aantal}</b>}</button>
        <span role="status">{uit.length} {uit.length === 1 ? "stuk" : "stuks"}</span>
        {aantal > 0 && <button type="button" className="link" onClick={leeg}>Alles wissen</button>}
        <label>Sorteer op <select value={orde} onChange={(e) => zet("orde", e.target.value)}><option value="">Nieuwste eerst</option><option value="laag">Prijs, laag naar hoog</option><option value="hoog">Prijs, hoog naar laag</option></select></label>
      </div>
      <div id="filters" className={filter ? "filters open" : "filters"} inert={!filter}><div><div className="filters-in">
        <fieldset><legend>Maat</legend><div className="chips">{[...MATEN.letters, ...MATEN.broek].map((m) => keuze("maat", m, m, telt("maat", (p) => p.maten[m] > 0), maten.includes(m), () => wissel("maat", m)))}</div></fieldset>
        <fieldset><legend>Kleur</legend><div className="chips">{Object.entries(KLEUREN).filter(([k]) => basis.some((p) => p.kleur === k)).map(([k, h]) => keuze("kleur", k, <><i style={{ background: h }} />{k}</>, telt("kleur", (p) => p.kleur === k), kleuren.includes(k), () => wissel("kleur", k)))}</div></fieldset>
        <fieldset><legend>Maker</legend><div className="chips">{w.makers.map((m) => keuze("maker", m.slug, m.naam, telt("maker", (p) => p.maker === m.slug), makers.includes(m.slug), () => wissel("maker", m.slug)))}</div></fieldset>
        <fieldset><legend>Prijs</legend><div className="chips">{PRIJZEN.map(([x, t]) => keuze("tot", x, t, telt("tot", (p) => p.prijs <= +x * 100), v("tot") === x, () => zet("tot", v("tot") === x ? "" : x)))}</div></fieldset>
      </div></div></div>
      {uit.length ? <div className="raster">{uit.map((p, i) => <ViewTransition key={p.slug} enter="erbij" exit="eraf" update="schuif" default="none"><div><Kaart p={p} eerst={i < 4} /></div></ViewTransition>)}</div>
        : <div className="leeg"><h2>Hier hangt nu niets</h2><p>Haal een filter weg of kijk bij een andere maat.</p><button type="button" className="knop" onClick={leeg}>Laat alles zien</button></div>}
    </div>
  );
}

export function Bewaard() {
  const w = useWinkel(), l = w.hart.map((h) => w.product(h)).filter((p) => p && !p.offline);
  return <div className="aanbod"><div className="aanbod-kop"><h1>Bewaard</h1></div>{l.length ? <div className="raster">{l.map((p) => <Kaart key={p!.slug} p={p!} />)}</div> : w.klaar && <div className="leeg"><h2>Je hebt nog niets bewaard</h2><p>Tik bij een kledingstuk op Bewaar, dan vind je het hier terug.</p><Link className="knop" href="/modewinkel/winkel">Bekijk de winkel</Link></div>}</div>;
}
