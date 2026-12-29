"use client";
import { useMemo, useRef, useState } from "react";
import { useWinkel } from "@/lib/rookie/winkel";
import { DAG, maandMidden, maandNaamVan } from "./hulp";
import { PERIODES, binnen, euro, euroRond, geleden, groepen, isLaat, magUit, perDag, perMerk, perProduct, procent, stuks, telOp, toonMaat, vergelijk, verschil, type Maat, type Periode } from "@/lib/rookie/reken";
import { beginDag, pakketCommissie, pakketSom } from "@/lib/rookie/data";
import { Foto, Hangt, Keuze, L, Passend, ga, useSlinger, useTel } from "./Basis";
import { Lijn, Staven } from "./Grafiek";

const MATEN: [Maat, string][] = [["omzet", "Omzet"], ["commissie", "Jouw commissie"], ["bestellingen", "Bestellingen"], ["bezoekers", "Bezoekers"], ["conversie", "Bezoek dat koopt"], ["gemiddeld", "Per bestelling"]];
export function Verschil({ nu, was }: { nu: number; was?: number | null }) { const d = verschil(nu, was); return d === null ? null : <span className={`verschil${d < 0 ? " min" : ""}`}>{d >= 0 ? "+" : "−"}{procent(Math.abs(d), 0)}</span>; }
const TIJD: Record<Periode, string> = { "7": "in de laatste 7 dagen", "30": "in de laatste 30 dagen", "90": "in de laatste 90 dagen", alles: "sinds de opening" };

export default function Overzicht() {
  const { s } = useWinkel(), [per, zetPer] = useState<Periode>("30"), [maat, zetMaat] = useState<Maat>("omzet"), hero = useRef<HTMLElement>(null);
  const dagen = useMemo(() => perDag(s), [s]), c = useMemo(() => vergelijk(dagen, per), [dagen, per]);
  const top = useMemo(() => { const t = perProduct(binnen(s, per)); return s.producten.map((p) => ({ p, ...(t[p.id] ?? { stuks: 0, omzet: 0, retour: 0 }) })).sort((a, b) => b.stuks - a.stuks).slice(0, 3); }, [s, per]);
  const merken = useMemo(() => Object.entries(perMerk(binnen(s, per))).sort((a, b) => b[1].omzet - a[1].omzet), [s, per]);
  const lijn = useMemo(() => ({ nu: groepen(c.nu, maat), vorig: c.vorig && groepen(c.vorig, maat) }), [c, maat]);
  useSlinger(hero, top.map((t) => t.p.id).join());
  const bedrag = useTel(c.som.omzet), mijn = useTel(c.som.commissie), d = verschil(c.som.omzet, c.vorige?.omzet);
  const vandaag = telOp(dagen.slice(-1));

  const taken = useMemo(() => {
    const t: { titel: string; bij: string; naar: string }[] = [], nieuw = s.aanmeldingen.filter((a) => a.status === "nieuw"), alle = s.bestellingen.flatMap((b) => b.pakketten);
    if (nieuw.length) t.push({ titel: `${stuks(nieuw.length, "merk wil", "merken willen")} op je rek`, bij: nieuw.map((a) => a.naam).join(", "), naar: "/aanmeldingen" });
    const keur = s.producten.filter((p) => p.keuring); if (keur.length) t.push({ titel: `${stuks(keur.length, "product wacht", "producten wachten")} op je goedkeuring`, bij: keur.map((p) => p.naam).join(", "), naar: "/producten?keuring=1" });
    const laat = alle.filter((p) => isLaat(p)); if (laat.length) t.push({ titel: `${stuks(laat.length, "pakket is", "pakketten zijn")} te laat`, bij: [...new Set(laat.map((p) => p.merknaam))].join(", "), naar: "/bestellingen?status=laat" });
    const uit = alle.filter((p) => magUit(p)); if (uit.length) t.push({ titel: `${euro(uit.reduce((x, p) => x + pakketSom(p) - pakketCommissie(p), 0))} staat klaar voor merken`, bij: "De bedenktijd van deze pakketten is voorbij", naar: "/uitbetalen" });
    const laag = s.producten.filter((p) => p.live && Object.values(p.voorraad).some((n) => n <= s.instellingen.laagBij)); if (laag.length) t.push({ titel: `${stuks(laag.length, "product heeft", "producten hebben")} een maat die bijna op is`, bij: laag.slice(0, 3).map((p) => p.naam).join(", ") + (laag.length > 3 ? ` en ${laag.length - 3} meer` : ""), naar: "/producten?voorraad=laag" });
    const straks = maandMidden(Date.now(), 1); if (!s.merken.some((m) => m.drop && maandMidden(m.drop) === straks)) t.push({ titel: `De Debut Drop van ${maandNaamVan(straks)} is nog vrij`, bij: "Kies welk merk de beste plek krijgt", naar: "/debut-drop" });
    return t;
  }, [s]);

  return <>
    <section className="toneel" ref={hero}><div className="stang" />
      <div className="toneeltekst">
        <Keuze label="Periode" opties={PERIODES} waarde={per} zet={zetPer} />
        <div><p className="opschrift">Verkocht {TIJD[per]}</p>
          <div className="reus"><Passend tekst={euroRond(bedrag)} meet={euroRond(c.som.omzet)} max={230} /></div>
          <p className="intro"><b>{euroRond(mijn)}</b> daarvan is commissie voor jou.{d !== null && <> Er is {procent(Math.abs(d), 0)} {d >= 0 ? "meer" : "minder"} verkocht dan in de {c.n} dagen ervoor.</>}</p></div>
      </div>
      <ul className="toneelrek">{top.map(({ p, stuks: n }) => <li key={p.id}><L p={p.id}><span className="plek"><Hangt p={p} groot /></span><span className="onder"><b>{p.naam}</b>{n} verkocht</span></L></li>)}</ul>
    </section>

    <section className="blok cijfers">
      <div className="maattabs" role="group" aria-label="Kies wat de grafiek laat zien">{MATEN.map(([m, naam]) => <button key={m} type="button" aria-pressed={m === maat} onClick={() => zetMaat(m)}><span>{naam}</span><b>{toonMaat(m, c.som[m])}</b><Verschil nu={c.som[m]} was={c.vorige?.[m]} /></button>)}</div>
      <Lijn {...lijn} naam={MATEN.find((m) => m[0] === maat)![1]} toon={(n) => toonMaat(maat, n)} kies={(p) => ga(maat === "bezoekers" || maat === "conversie" ? "/bezoekers" : `/bestellingen?van=${p.tijd}&tot=${p.tot}`)} />
      {!c.vorig && per !== "alles" && <p className="grijs">De winkel is nog te kort open om met de periode ervoor te vergelijken.</p>}
    </section>

    <section className="blok twee">
      <div><h2>Dit vraagt je aandacht</h2>
        {taken.length ? <ul className="taken">{taken.map((t) => <li key={t.naar}><L naar={t.naar}><b>{t.titel}</b><span>{t.bij}</span></L></li>)}</ul> : <p className="intro">Alles is bij. Er wacht niets op jou.</p>}</div>
      <div><h2>Verkoop per merk</h2>
        <Staven rijen={merken.map(([id, m]) => ({ sleutel: id, naam: m.naam, waarde: m.omzet, toon: euroRond(m.omzet), bij: `${euroRond(m.commissie)} commissie voor jou`, doe: s.merken.some((x) => x.id === id) ? () => ga(`/merken/${id}`) : undefined }))} /></div>
    </section>

    <section className="blok">
      <div className="titelregel"><h2>Net binnen</h2><L naar={`/bestellingen?van=${beginDag(Date.now())}&tot=${beginDag(Date.now())}`}>{stuks(vandaag.bestellingen, "bestelling", "bestellingen")} vandaag</L></div>
      <ul className="binnen">{s.bestellingen.slice(0, 6).map((b) => { const r = b.pakketten.flatMap((p) => p.regels), p = s.producten.find((x) => x.id === r[0].p); return <li key={b.nr}><L b={b.nr}>{p ? <Foto p={p} /> : <span className="foto" />}<b>{r[0].naam}{r.length > 1 && ` en ${r.length - 1} meer`}</b><span>{b.klant.naam} uit {b.klant.plaats}</span><span>{euro(b.pakketten.reduce((x, q) => x + pakketSom(q), 0))}, {Date.now() - b.tijd < DAG * 2 ? geleden(b.tijd) : geleden(b.tijd).split(",")[0]}</span></L></li>; })}</ul>
    </section>
  </>;
}
