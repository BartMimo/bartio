"use client";
import Link from "next/link";
import { useState } from "react";
import { Erbij, useMandje } from "@/components/schenk/Mandje";
import { euro } from "@/lib/schenk/winkel";
import { SET, maten, olien, partijen, pitten, prijsVan, vindOlie, type Olie } from "@/lib/scheut/olien";
import { regelVan } from "./Spel";

const gerechten = [...new Set(olien.flatMap((o) => o.lekker))].sort();

/** Alle olie op een rij. Kies wat je eet en de beste olie schuift naar voren. */
export function Aanbod() {
  const [eet, zetEet] = useState(""), rij = eet ? [...olien].sort((a, b) => +b.lekker.includes(eet) - +a.lekker.includes(eet)) : olien;
  return (
    <>
      <div className="vraag"><h1>Wat eet je vandaag?</h1><div className="chips" role="group" aria-label="Kies een gerecht">{gerechten.map((g) => <button key={g} aria-pressed={eet === g} onClick={() => zetEet(eet === g ? "" : g)}>{g}</button>)}</div></div>
      <ul className="vakken">{rij.map((o) => { const past = !eet || o.lekker.includes(eet); return (
        <li key={o.id} className={past ? "" : "dof"} style={{ background: o.muur }}><Link href={`/olijfolie/winkel/${o.id}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/olijfolie/${o.id}.webp`} alt={`Blik ${o.naam} van 500 ml`} width={800} height={1000} /><h2>{o.naam}</h2><p>{o.zin}</p></Link>
          <div><strong>{euro(o.prijs)}</strong><Erbij className="knop klein" regel={regelVan(o)}>In mandje</Erbij></div></li>); })}</ul>
      <section className="set"><div>
          <h2>Alle vier proberen</h2><p>Vier kleine blikjes van 250 ml in één doos. Dan weet je na een week wie van jullie de Bak-persoon is en wie altijd Dip pakt.</p>
          <div className="knoppen"><Erbij regel={{ id: "set", naam: "Alle vier", sub: "4 blikjes van 250 ml", prijs: SET, foto: "/olijfolie/set.webp" }}>In mandje, {euro(SET)}</Erbij><span>Los betaal je {euro(olien.reduce((n, o) => n + prijsVan(o, "250"), 0))}</span></div></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/olijfolie/set.webp" alt="De vier blikken van Scheut naast elkaar" width={1200} height={900} loading="lazy" /></section>
    </>
  );
}

const ritmes = [["een", "Eén keer", 1], ["mnd", "Elke maand", 0.9], ["2mnd", "Elke 2 maanden", 0.9]] as const;
/** Maat, abonnement en aantal. De prijs rekent meteen mee. */
export function Kopen({ o, maat, zetMaat }: { o: Olie; maat: string; zetMaat(m: string): void }) {
  const { erbij } = useMandje(), [ritme, zetRitme] = useState(0), [n, zetN] = useState(1), m = maten.find((x) => x.id === maat)!, r = ritmes[ritme], prijs = Math.round((prijsVan(o, maat) * r[2]) / 5) * 5;
  return (
    <div className="kopen">
      <fieldset><legend>Hoe groot?</legend><div className="keuzes">{maten.map((x) => <label key={x.id} className="keus"><input type="radio" name="maat" checked={maat === x.id} onChange={() => zetMaat(x.id)} /><span><b>{x.naam}</b>{x.info}</span></label>)}</div></fieldset>
      <fieldset><legend>Hoe vaak?</legend><div className="keuzes">{ritmes.map((x, i) => <label key={x[0]} className="keus"><input type="radio" name="ritme" checked={ritme === i} onChange={() => zetRitme(i)} /><span><b>{x[1]}</b>{x[2] < 1 ? "10% korting" : "Zonder abonnement"}</span></label>)}</div></fieldset>
      <div className="koop"><div className="stuks"><button aria-label="Eén minder" disabled={n < 2} onClick={() => zetN(n - 1)}>−</button><span aria-live="polite">{n}</span><button aria-label="Eén meer" disabled={n > 11} onClick={() => zetN(n + 1)}>+</button></div>
        <button className="knop" onClick={() => erbij({ ...regelVan(o, maat, m.naam), id: `${o.id}-${maat}-${r[0]}`, sub: ritme ? `${m.naam}, ${r[1].toLowerCase()}` : m.naam, prijs, aantal: n })}>In mandje, {euro(prijs * n)}</button></div>
    </div>
  );
}

/** Typ het nummer van de bodem en zie waar je olie vandaan komt. */
export function Volgen() {
  const [code, zetCode] = useState("S-2602"), [nu, zetNu] = useState("S-2602"), p = partijen[nu], o = p && vindOlie(p.olie);
  const zoek = (c: string) => { zetCode(c); zetNu(c.trim().toUpperCase()); };
  return (
    <div className="volg" style={{ background: o?.muur ?? "#c2cde0" }}>
      <div><h1>Waar komt jouw blik vandaan?</h1><p className="groot">Onder elk blik staat een nummer. Vul het in en je ziet uit welke boomgaard je olie komt en hoe snel de olijven de pers in gingen.</p>
        <form onSubmit={(e) => { e.preventDefault(); zoek(code); }}><label htmlFor="partij">Nummer onder je blik</label><div><input id="partij" value={code} onChange={(e) => zetCode(e.target.value)} autoComplete="off" spellCheck={false} /><button className="knop">Zoek</button></div></form>
        <div className="chips" role="group" aria-label="Voorbeelden">{Object.keys(partijen).map((k) => <button key={k} aria-pressed={nu === k} onClick={() => zoek(k)}>{k}</button>)}</div>
        <p className="klein">Dit zijn voorbeeldgegevens, want Scheut is een bedacht merk.</p></div>
      <div aria-live="polite" className="uitslag">{p && o ? <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/olijfolie/${o.id}.webp`} alt="" width={800} height={1000} />
        <div><h2>{o.naam}</h2><p>{p.boer}, met {o.olijf}.</p><ol><li><b>{p.pluk}</b>Van de boom</li><li><b>{p.pers}</b>In de pers, {p.uren} uur na de pluk</li><li><b>{p.blik}</b>In jouw blik, met {p.zuur} zuur. Extra vierge mag tot 0,8%.</li></ol><Link className="link" href={`/olijfolie/winkel/${o.id}`}>Bekijk {o.naam}</Link></div></>
        : <p className="groot">Dit nummer kennen we niet. Kijk nog eens onder je blik: het is een letter, een streepje en vier cijfers.</p>}</div>
    </div>
  );
}
export { pitten };
