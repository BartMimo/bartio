"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { euro, klein } from "@/lib/modewinkel/data";
import { useWinkel, type Bestelling } from "@/lib/modewinkel/winkel";

const STAP = ["nieuw", "ingepakt", "verzonden"], NAAM = ["Ontvangen", "Ingepakt", "Verzonden"];
export const bedrag = (b: Bestelling) => b.delen.reduce((s, d) => s + d.regels.reduce((t, r) => t + r.prijs * r.aantal, 0), b.verzend);

export function Bestellingen() {
  const w = useWinkel(), nr = useSearchParams().get("nr"), b = w.bestellingen.find((x) => x.nr === nr);
  if (!w.klaar) return <div className="leeg hoog" />;
  if (b) return (
    <div className="bestelling">
      <h1>Dank je, {b.klant.naam.split(" ")[0]}</h1>
      <p className="intro">Bestelling {b.nr} is binnen. We bezorgen {b.delen.length === 1 ? "hem" : `hem in ${b.delen.length} pakketten`} op {b.klant.straat} {b.klant.nummer} in {b.klant.plaats}.</p>
      {b.delen.map((d) => { const stap = STAP.indexOf(d.status), m = w.merk(d.merk); return (
        <section key={d.merk} className="pakket">
          <h2>{m?.naam}</h2>
          {d.status === "retour" ? <p className="retour" role="status">Je hebt een retour aangemeld. Stuur het pakket binnen 30 dagen terug. Je krijgt je geld terug zodra het binnen is.</p> : <ol aria-label="Voortgang">{NAAM.map((n, i) => <li key={n} className={i <= stap ? "klaar" : ""} aria-current={i === stap ? "step" : undefined}>{n}</li>)}</ol>}
          {d.regels.map((r) => <p className="bon" key={r.slug + r.maat}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={klein(r.foto)} alt="" width={48} height={60} /><span>{r.naam}<small>Maat {r.maat}, {r.aantal} {r.aantal === 1 ? "stuk" : "stuks"}</small></span><b>{euro(r.prijs * r.aantal)}</b></p>)}
          {d.status === "verzonden" && <p className="track">Volgcode {d.code} <button type="button" className="link" onClick={() => w.zetStatus(b.nr, d.merk, "retour")}>Retour aanmelden</button></p>}
        </section>); })}
      <p className="bon-verzend"><span>Verzending</span><b>{b.verzend ? euro(b.verzend) : "Gratis"}</b></p>
      <p className="totaal"><span>Totaal</span><strong>{euro(bedrag(b))}</strong></p>
      <div className="uitleg"><h2>Kijk mee in het portaal van het merk</h2><p>Het merk ziet deze bestelling direct in het eigen portaal. Zet hem daar op verzonden en kom hier terug.</p><Link className="knop" href="/modewinkel/partner" onClick={() => w.kiesActief(b.delen[0].merk)}>Open het merkenportaal</Link></div>
    </div>);
  return (
    <div className="bestelling"><h1>Mijn bestellingen</h1>{w.bestellingen.length ? <ul className="bestel-lijst">{w.bestellingen.map((x) => <li key={x.nr}><Link href={`/modewinkel/bestelling?nr=${x.nr}`}><strong>{x.nr}</strong><span>{new Date(x.tijd).toLocaleDateString("nl-NL", { day: "numeric", month: "long" })}</span><span>{x.delen.length === 1 ? "1 pakket" : `${x.delen.length} pakketten`}</span><b>{euro(bedrag(x))}</b></Link></li>)}</ul> : <div className="leeg"><h2>Je hebt nog niets besteld</h2><p>Na een proefbestelling volg je hier je pakketten.</p><Link className="knop" href="/modewinkel/winkel">Bekijk wat nieuw is</Link></div>}</div>
  );
}
