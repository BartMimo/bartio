"use client";
import { useMemo, useState } from "react";
import { useWinkel } from "@/lib/rookie/winkel";
import { BRONNEN } from "@/lib/rookie/data";
import { PERIODES, aantalDagen, binnen, euroRond, getal, groepen, perDag, perProduct, procent, stuks, vergelijk, type Periode } from "@/lib/rookie/reken";
import { Foto, Keuze, L } from "./Basis";
import { Lijn, Staven } from "./Grafiek";
import { Verschil } from "./Overzicht";

const WEEK = ["ma", "di", "wo", "do", "vr", "za", "zo"];
export default function Bezoekers() {
  const { s } = useWinkel(), [per, zetPer] = useState<Periode>("30");
  const dagen = useMemo(() => perDag(s), [s]), c = useMemo(() => vergelijk(dagen, per), [dagen, per]), lijn = useMemo(() => ({ nu: groepen(c.nu, "bezoekers"), vorig: c.vorig && groepen(c.vorig, "bezoekers") }), [c]);
  const d = useMemo(() => {
    const b = s.bezoek.slice(-aantalDagen(per, s.bezoek.length)), best = binnen(s, per), som = (f: (x: (typeof b)[0]) => number) => b.reduce((t, x) => t + f(x), 0), alle = som((x) => x.bronnen.reduce((p, q) => p + q, 0));
    const verkocht = perProduct(best), kijk = s.producten.map((p) => ({ p, n: som((x) => x.kijk[p.id] ?? 0), k: verkocht[p.id]?.stuks ?? 0 })).sort((x, y) => y.n - x.n).slice(0, 8);
    const uren = WEEK.map(() => Array<number>(8).fill(0)); for (const x of best) { const t = new Date(x.tijd); uren[(t.getDay() + 6) % 7][Math.floor(t.getHours() / 3)]++; }
    const plaats: Record<string, number> = {}; for (const x of best) plaats[x.klant.plaats] = (plaats[x.klant.plaats] ?? 0) + 1;
    return { alle, bron: BRONNEN.map((naam, i) => { const van = best.filter((x) => x.bron === naam); return { naam, n: som((x) => x.bronnen[i]), best: van.length, omzet: van.reduce((t, x) => t + x.pakketten.reduce((u, p) => u + (p.status === "retour" ? 0 : p.regels.reduce((q, r) => q + r.prijs * r.aantal, 0)), 0), 0) }; }).sort((x, y) => y.n - x.n), mobiel: som((x) => x.mobiel * x.bronnen.reduce((p, q) => p + q, 0)) / Math.max(1, alle),
      weg: [["Bezoekt de winkel", alle], ["Bekijkt een product", som((x) => x.product)], ["Kiest een maat", som((x) => x.maat)], ["Hangt iets aan het winkelrek", som((x) => x.rek)], ["Bestelt", best.length]] as [string, number][], kijk, uren, max: Math.max(1, ...uren.flat()), plaats: Object.entries(plaats).sort((x, y) => y[1] - x[1]).slice(0, 6), n: best.length };
  }, [s, per]);
  const piek = d.uren.flatMap((r, i) => r.map((n, u) => ({ n, i, u }))).sort((a, b) => b.n - a.n)[0], val = d.weg.slice(1).map(([naam, n], i) => ({ naam, over: d.weg[i][1] ? n / d.weg[i][1] : 0 })).sort((a, b) => a.over - b.over)[0];
  return <div className="blok ruim">
    <div className="titelregel"><h1>Bezoekers</h1><Keuze label="Periode" opties={PERIODES} waarde={per} zet={zetPer} /></div>
    <p className="grootcijfer"><b>{getal(c.som.bezoekers)}</b> bezoekers <Verschil nu={c.som.bezoekers} was={c.vorige?.bezoekers} /></p>
    <Lijn {...lijn} naam="Bezoekers" toon={getal} />
    <p className="grijs">Alleen mensen die ‘Toestaan’ kiezen bij de vraag over meten tellen mee. Het echte aantal ligt dus hoger.</p>
    <section className="tussen"><h2>Van binnenlopen tot bestellen</h2><p className="intro">De meeste mensen haken af bij de stap ‘{val.naam.toLowerCase()}’. Daar valt het meest te winnen.</p>
      <ol className="trechter">{d.weg.map(([naam, n], i) => <li key={naam}><i style={{ width: `${Math.max(1, (n / Math.max(1, d.alle)) * 100)}%` }} /><b>{getal(n)}</b><span>{naam}</span><small>{i ? `${procent((n / Math.max(1, d.weg[i - 1][1])) * 100, 0)} gaat door` : "Iedereen"}</small></li>)}</ol></section>
    <section className="twee tussen"><div><h2>Waar ze vandaan komen</h2><Staven rijen={d.bron.map((b) => ({ sleutel: b.naam, naam: b.naam, waarde: b.n, toon: getal(b.n), bij: `${stuks(b.best, "bestelling", "bestellingen")}, ${euroRond(b.omzet)}` }))} /></div>
      <div><h2>Waar klanten wonen</h2><Staven rijen={d.plaats.map(([naam, n]) => ({ sleutel: naam, naam, waarde: n, toon: getal(n) }))} /><p className="toestel"><b>{procent(d.mobiel * 100, 0)}</b> kijkt op een telefoon.</p></div></section>
    <section className="tussen"><h2>Meest bekeken</h2><ul className="lijst kijk"><li className="lijstkop" aria-hidden="true"><span /><span>Product</span><span className="rechts">Bekeken</span><span className="rechts">Verkocht</span><span className="rechts">Per 100 keer bekeken</span></li>{d.kijk.map(({ p, n, k }) => <li key={p.id}><L p={p.id}><Foto p={p} /><b>{p.naam}</b><span className="rechts">{getal(n)}</span><span className="rechts">{getal(k)}</span><span className="rechts">{(n ? (k / n) * 100 : 0).toLocaleString("nl-NL", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</span></L></li>)}</ul></section>
    <section className="tussen"><h2>Wanneer er wordt besteld</h2><p className="intro">{piek.n > 0 && `Het drukst is het op ${["maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"][piek.i]} tussen ${piek.u * 3} en ${piek.u * 3 + 3} uur. Een goed moment om iets te plaatsen.`}</p>
      <div className="uren" role="table" aria-label="Bestellingen per dag en tijd"><div role="row"><span role="columnheader" />{d.uren[0].map((_, u) => <span role="columnheader" key={u}>{u * 3} uur</span>)}</div>{d.uren.map((r, i) => <div role="row" key={i}><span role="rowheader">{WEEK[i]}</span>{r.map((n, u) => { const k = n / d.max; return <span role="cell" key={u} style={{ background: `color-mix(in oklab, #1c1c1e ${Math.round(k * 100)}%, #e9e2d4)`, color: k > .45 ? "#f4f1ea" : "#1c1c1e" }}>{n || ""}</span>; })}</div>)}</div></section>
  </div>;
}
