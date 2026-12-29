"use client";
import { useMemo, useState } from "react";
import { useWinkel } from "@/lib/rookie/winkel";
import { BEDENKTIJD, maakUitbetaling, pakketCommissie, pakketSom, type Pakket, type Staat } from "@/lib/rookie/data";
import { csv, dagKort, euro, euroRond, magUit, stuks, wachtNog } from "@/lib/rookie/reken";
import { L, Leeg, Passend, Zeker, useTel } from "./Basis";

export default function Uitbetalen() {
  const { s, doe, meld } = useWinkel(), [open, zetOpen] = useState<string | null>(null), [zeker, zetZeker] = useState<string[] | null>(null);
  const r = useMemo(() => {
    const t = new Map<string, { id: string; naam: string; klaar: { nr: string; p: Pakket }[]; wacht: number; wachtN: number }>();
    for (const b of s.bestellingen) for (const p of b.pakketten) { if (p.batch || p.status === "retour") continue; const x = t.get(p.merk) ?? { id: p.merk, naam: p.merknaam, klaar: [], wacht: 0, wachtN: 0 }; if (magUit(p)) x.klaar.push({ nr: b.nr, p }); else if (wachtNog(p)) { x.wacht += pakketSom(p) - pakketCommissie(p); x.wachtN++; } t.set(p.merk, x); }
    return [...t.values()].map((x) => ({ ...x, u: maakUitbetaling("", x.id, x.naam, 0, x.klaar.map((k) => k.p)) })).sort((a, b) => b.u.bedrag - a.u.bedrag);
  }, [s]);
  const klaar = r.filter((x) => x.klaar.length), som = klaar.reduce((t, x) => t + x.u.bedrag, 0), nu = useTel(som);
  const betaal = (ids: string[]) => {
    let n = Math.max(0, ...s.uitbetalingen.map((u) => +u.id.slice(2)));
    const lijst = klaar.filter((x) => ids.includes(x.id)).map((x) => ({ ...x.u, id: `U-${String(++n).padStart(3, "0")}`, tijd: Date.now() })), bij = Object.fromEntries(lijst.map((u) => [u.merk, u.id]));
    doe(lijst.length === 1 ? `${euro(lijst[0].bedrag)} aan ${lijst[0].merknaam} staat op betaald` : `${lijst.length} merken staan op betaald, samen ${euro(lijst.reduce((t, u) => t + u.bedrag, 0))}`, (x: Staat) => ({ ...x, uitbetalingen: [...lijst, ...x.uitbetalingen], bestellingen: x.bestellingen.map((b) => (b.pakketten.some((p) => bij[p.merk] && magUit(p)) ? { ...b, pakketten: b.pakketten.map((p) => (bij[p.merk] && magUit(p) ? { ...p, batch: bij[p.merk] } : p)) } : b)) }), "/uitbetalen");
  };
  const mijn = s.uitbetalingen.reduce((t, u) => t + u.commissie, 0);
  return <>
    <section className="donker blok"><p className="opschrift">Klaar om uit te betalen aan {stuks(klaar.length, "merk", "merken")}</p><div className="reus smal"><Passend tekst={euroRond(nu)} meet={euroRond(som)} max={200} /></div>
      <p className="intro">Een pakket telt mee als het {BEDENKTIJD} dagen geleden is bezorgd. Dan is de bedenktijd van de klant voorbij. Jouw commissie is er al af.</p>
      {klaar.length > 1 && <button type="button" className="knop licht" onClick={() => zetZeker(klaar.map((x) => x.id))}>Zet alles op betaald</button>}</section>
    <div className="blok">
      {r.length ? <ul className="uitlijst">{r.map((x) => <li key={x.id}><div className="uitrij"><b>{x.naam}</b><dl><div><dt>Verkocht</dt><dd>{euro(x.u.omzet)}</dd></div><div><dt>Jouw commissie</dt><dd>− {euro(x.u.commissie)}</dd></div><div><dt>Naar het merk</dt><dd><strong>{euro(x.u.bedrag)}</strong></dd></div></dl>
        <div className="knoppen"><button type="button" className="knop" disabled={!x.klaar.length} onClick={() => zetZeker([x.id])}>Zet op betaald</button>{x.klaar.length > 0 && <button type="button" className="knop leeg" aria-expanded={open === x.id} onClick={() => zetOpen(open === x.id ? null : x.id)}>{open === x.id ? "Sluit" : `Bekijk ${stuks(x.klaar.length, "pakket", "pakketten")}`}</button>}</div></div>
        {x.wachtN > 0 && <p className="grijs">Nog {euro(x.wacht)} volgt later: {stuks(x.wachtN, "pakket is", "pakketten zijn")} onderweg of in de bedenktijd.</p>}
        {open === x.id && <ul className="lijst uitpak">{x.klaar.map((k) => <li key={k.nr}><L b={k.nr}><b>{k.nr}</b><span>{k.p.regels.map((q) => q.naam).join(", ")}</span><span>Bezorgd {dagKort(k.p.sinds)}</span><span className="rechts">{euro(pakketSom(k.p) - pakketCommissie(k.p))}</span></L></li>)}</ul>}</li>)}</ul> : <Leeg titel="Niets uit te betalen"><p>Alles is betaald.</p></Leeg>}
      <div className="titelregel tussen"><h2>Eerder betaald</h2><button type="button" className="knop leeg" onClick={() => { csv("uitbetalingen.csv", [["Nummer", "Datum", "Merk", "Pakketten", "Verkocht", "Commissie", "Betaald aan merk"], ...s.uitbetalingen.map((u) => [u.id, new Date(u.tijd).toLocaleDateString("nl-NL"), u.merknaam, u.pakketten, u.omzet, u.commissie, u.bedrag])]); meld("Uitbetalingen gedownload voor Excel"); }}>Download voor Excel</button></div>
      <p className="grijs">Aan deze betalingen heb je {euro(mijn)} commissie verdiend.</p>
      <ul className="lijst eerder"><li className="lijstkop" aria-hidden="true"><span>Nummer</span><span>Merk</span><span>Datum</span><span className="rechts">Jouw commissie</span><span className="rechts">Betaald</span></li>{s.uitbetalingen.slice(0, 40).map((u) => <li key={u.id}><div><b>{u.id}</b><span>{u.merknaam}</span><span>{dagKort(u.tijd)}</span><span className="rechts">{euro(u.commissie)}</span><span className="rechts">{euro(u.bedrag)}</span></div></li>)}</ul>
    </div>
    {zeker && <Zeker titel={zeker.length === 1 ? `${klaar.find((x) => x.id === zeker[0])?.naam} op betaald zetten?` : "Alles op betaald zetten?"} knop="Zet op betaald" sluit={() => zetZeker(null)} doe={() => betaal(zeker)}><p>Het gaat om {euro(klaar.filter((x) => zeker.includes(x.id)).reduce((t, x) => t + x.u.bedrag, 0))}. In deze proefversie wordt er geen geld overgemaakt.</p></Zeker>}
  </>;
}
