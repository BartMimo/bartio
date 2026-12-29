"use client";
import { useMemo, useState } from "react";
import { useWinkel } from "@/lib/rookie/winkel";
import { DAG, pakketCommissie, pakketSom, type Bestelling, type Pakket, type Status } from "@/lib/rookie/data";
import { csv, dagKort, euro, geleden, isLaat, stuks } from "@/lib/rookie/reken";
import { Etiket, Foto, Keuze, L, Leeg, STATUS, Venster, Zeker, ga, useVraag, venster } from "./Basis";

export const StatusEtiket = ({ p }: { p: Pakket }) => isLaat(p) ? <Etiket soort="vol">Te laat</Etiket> : <Etiket soort={p.status}>{STATUS[p.status]}</Etiket>;
/** Lijst met bestellingen. Met een merk erbij tellen alleen de pakketten van dat merk. */
export function BestelRijen({ lijst, merk }: { lijst: Bestelling[]; merk?: string }) {
  const { s } = useWinkel(), [n, zetN] = useState(30), foto = useMemo(() => new Map(s.producten.map((p) => [p.id, p])), [s.producten]);
  return <><ul className="lijst best"><li className="lijstkop" aria-hidden="true"><span>Bestelling</span><span>Kleding</span><span>Klant</span><span>Stand</span><span className="rechts">Bedrag</span><span className="rechts">Voor jou</span></li>
    {lijst.slice(0, n).map((b) => { const pak = merk ? b.pakketten.filter((p) => p.merk === merk) : b.pakketten; return <li key={b.nr}><L b={b.nr}><span><b>{b.nr}</b><small>{geleden(b.tijd)}</small></span><span className="fotos">{pak.flatMap((p) => p.regels).map((r, i) => { const p = foto.get(r.p); return p ? <Foto key={i} p={p} /> : <span key={i} className="foto" title={r.naam} />; })}<small>{pak.map((p) => p.merknaam).join(", ")}</small></span><span>{b.klant.naam}<small>{b.klant.plaats}</small></span><span className="standen">{pak.map((p) => <StatusEtiket key={p.merk} p={p} />)}</span><span className="rechts">{euro(pak.reduce((t, p) => t + pakketSom(p), 0))}</span><span className="rechts jij">{euro(pak.reduce((t, p) => t + (p.status === "retour" ? 0 : pakketCommissie(p)), 0))}</span></L></li>; })}</ul>
    {lijst.length > n && <p className="meer"><button type="button" className="knop leeg" onClick={() => zetN(n + 60)}>Toon meer ({lijst.length - n} over)</button></p>}</>;
}

type Stand = "alles" | "laat" | Status;
export function Bestellingen() {
  const { s, meld } = useWinkel(), v = useVraag(), [q, zetQ] = useState(""), stand = (v.get("status") ?? "alles") as Stand, merk = v.get("merk") ?? "", van = +(v.get("van") ?? 0), tot = +(v.get("tot") ?? 0);
  const zet = (k: string, w: string) => { const n = new URLSearchParams(location.search); if (w) n.set(k, w); else n.delete(k); if (k === "van") n.delete("tot"); ga(`/bestellingen${n.size ? `?${n}` : ""}`, true); };
  const basis = useMemo(() => s.bestellingen.filter((b) => (!van || (b.tijd >= van && b.tijd < tot + DAG)) && (!merk || b.pakketten.some((p) => p.merk === merk)) && `${b.nr} ${b.klant.naam} ${b.klant.plaats} ${b.pakketten.flatMap((p) => p.regels.map((r) => r.naam)).join(" ")}`.toLowerCase().includes(q.trim().toLowerCase())), [s, van, tot, merk, q]);
  const past = (x: Stand) => (b: Bestelling) => x === "alles" || b.pakketten.some((p) => (!merk || p.merk === merk) && (x === "laat" ? isLaat(p) : p.status === x)), lijst = basis.filter(past(stand)), n = (x: Stand) => basis.filter(past(x)).length;
  return <div className="blok ruim">
    <div className="titelregel"><h1>Bestellingen</h1><button type="button" className="knop leeg" onClick={() => { csv("bestellingen.csv", [["Nummer", "Datum", "Klant", "Plaats", "Merk", "Product", "Maat", "Bedrag", "Commissie %", "Stand"], ...lijst.flatMap((b) => b.pakketten.flatMap((p) => p.regels.map((r) => [b.nr, new Date(b.tijd).toLocaleDateString("nl-NL"), b.klant.naam, b.klant.plaats, p.merknaam, r.naam, r.maat, r.prijs * r.aantal, r.pct, STATUS[p.status]])))]); meld(`${stuks(lijst.length, "bestelling", "bestellingen")} gedownload voor Excel`); }}>Download voor Excel</button></div>
    <div className="filters"><input type="search" placeholder="Zoek op nummer, klant of product" aria-label="Zoek een bestelling" value={q} onChange={(e) => zetQ(e.target.value)} /><select aria-label="Merk" value={merk} onChange={(e) => zet("merk", e.target.value)}><option value="">Alle merken</option>{s.merken.map((m) => <option key={m.id} value={m.id}>{m.naam}</option>)}</select>{van > 0 && <button type="button" className="knop leeg" onClick={() => zet("van", "")}>{van === tot ? dagKort(van) : `${dagKort(van)} t/m ${dagKort(tot)}`}, toon alle dagen</button>}</div>
    <Keuze label="Stand" waarde={stand} zet={(x) => zet("status", x === "alles" ? "" : x)} opties={[["alles", "Alles", n("alles")], ["laat", "Te laat", n("laat")], ["nieuw", "Te versturen", n("nieuw")], ["verzonden", "Onderweg", n("verzonden")], ["bezorgd", "Bezorgd", n("bezorgd")], ["retour", "Retour", n("retour")]]} />
    <div className="lijstvak">{lijst.length ? <BestelRijen key={stand + merk + van} lijst={lijst} merk={merk || undefined} /> : <Leeg titel={stand === "laat" ? "Niets is te laat" : "Geen bestellingen gevonden"}><p>{stand === "laat" ? "Alle merken versturen op tijd." : "Er past geen bestelling bij deze keuze."}</p></Leeg>}</div>
  </div>;
}

export function BestelLade({ nr }: { nr: string }) {
  const { s, doe } = useWinkel(), b = s.bestellingen.find((x) => x.nr === nr), [retour, zetRetour] = useState<Pakket | null>(null), [notitie, zetNotitie] = useState(b?.notitie ?? ""), dicht = () => venster(null);
  if (!b) return <Venster titel="Bestelling" sluit={dicht}><div className="ladekop"><h2>Bestelling niet gevonden</h2><button type="button" className="sluit" onClick={dicht}>Sluit</button></div><p>Controleer het nummer of zoek op de naam van de klant.</p></Venster>;
  const zet = (p: Pakket, status: Status, tekst: string) => doe(tekst, (x) => ({ ...x, bestellingen: x.bestellingen.map((o) => (o.nr !== nr ? o : { ...o, pakketten: o.pakketten.map((q) => (q.merk !== p.merk ? q : { ...q, status, sinds: Date.now(), track: status === "verzonden" ? q.track || `3S${String(Date.now()).slice(-9)}` : q.track })) })) }), `/bestellingen?b=${nr}`);
  const som = b.pakketten.reduce((t, p) => t + pakketSom(p), 0), mijn = b.pakketten.reduce((t, p) => t + (p.status === "retour" ? 0 : pakketCommissie(p)), 0), STAP: Status[] = ["nieuw", "verzonden", "bezorgd"], eerder = s.bestellingen.filter((x) => x.klant.email === b.klant.email && x.nr !== nr);
  return <Venster titel={`Bestelling ${nr}`} sluit={dicht}>
    <div className="ladekop"><div><h2>{nr}</h2><p className="grijs">{geleden(b.tijd)}, via {b.bron}, op een {b.mobiel ? "telefoon" : "computer"}</p></div><button type="button" className="sluit" onClick={dicht}>Sluit</button></div>
    <div className="ladelijf">
      {b.pakketten.map((p) => <section className="pakket" key={p.merk}><div className="titelregel"><h3>Pakket van {s.merken.some((m) => m.id === p.merk) ? <L naar={`/merken/${p.merk}`}>{p.merknaam}</L> : p.merknaam}</h3><StatusEtiket p={p} /></div>
        <ul>{p.regels.map((r, i) => { const pr = s.producten.find((x) => x.id === r.p), in_ = <>{pr ? <Foto p={pr} /> : <span className="foto" />}<span><b>{r.naam}</b><small>Maat {r.maat}, {r.pct}% commissie</small></span><span>{euro(r.prijs * r.aantal)}</span></>; return <li key={i}>{pr ? <L p={r.p}>{in_}</L> : <div>{in_}</div>}</li>; })}</ul>
        {p.status === "retour" ? <p>Retour gekomen op {dagKort(p.sinds)}. Over dit pakket krijg jij geen commissie.</p> : <ol className="stappen">{STAP.map((x, i) => <li key={x} className={i <= STAP.indexOf(p.status) ? "gedaan" : ""}>{["Besteld", "Verstuurd", "Bezorgd"][i]}</li>)}</ol>}
        {p.track && <p className="grijs">Volgcode {p.track}</p>}
        <div className="knoppen">{p.status === "nieuw" && <button type="button" className="knop" onClick={() => zet(p, "verzonden", `Pakket van ${p.merknaam} is onderweg`)}>Zet op verstuurd</button>}{p.status === "verzonden" && <button type="button" className="knop" onClick={() => zet(p, "bezorgd", `Pakket van ${p.merknaam} is bezorgd`)}>Zet op bezorgd</button>}{(p.status === "bezorgd" || p.status === "verzonden") && !p.batch && <button type="button" className="knop leeg" onClick={() => zetRetour(p)}>Verwerk retour</button>}{p.batch && <L className="tekstknop" naar="/uitbetalen">Uitbetaald met {p.batch}</L>}</div></section>)}
      <dl className="kenmerken totaal"><dt>Klant betaalde</dt><dd>{euro(som)}</dd><dt>Voor {b.pakketten.length > 1 ? "de merken" : b.pakketten[0].merknaam}</dt><dd>{euro(b.pakketten.reduce((t, p) => t + (p.status === "retour" ? 0 : pakketSom(p)), 0) - mijn)}</dd><dt>Voor jou</dt><dd><b>{euro(mijn)}</b></dd></dl>
      <section><h3>Klant</h3><p>{b.klant.naam} uit {b.klant.plaats}<br />{b.klant.email}</p>{eerder.length > 0 && <p>Kocht al eerder: {eerder.slice(0, 3).map((x, i) => <span key={x.nr}>{i > 0 && ", "}<L b={x.nr}>{x.nr}</L></span>)}</p>}</section>
      <form className="veld" onSubmit={(e) => { e.preventDefault(); doe(`Notitie bij ${nr} bewaard`, (x) => ({ ...x, bestellingen: x.bestellingen.map((o) => (o.nr === nr ? { ...o, notitie: notitie.trim() } : o)) }), `/bestellingen?b=${nr}`); }}><label htmlFor="notitie">Notitie, alleen voor jou</label><textarea id="notitie" rows={3} value={notitie} onChange={(e) => zetNotitie(e.target.value)} />{notitie.trim() !== b.notitie && <button className="knop">Bewaar notitie</button>}</form>
    </div>
    {retour && <Zeker titel="Retour verwerken?" knop="Verwerk retour" sluit={() => zetRetour(null)} doe={() => zet(retour, "retour", `Retour van ${retour.merknaam} verwerkt`)}><p>{retour.merknaam} betaalt de klant {euro(pakketSom(retour))} terug. Jouw commissie van {euro(pakketCommissie(retour))} vervalt.</p></Zeker>}
  </Venster>;
}
