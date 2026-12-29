"use client";
import { useMemo, useRef, useState } from "react";
import { useWinkel } from "@/lib/rookie/winkel";
import { maandMidden, maten, type Aanmelding, type Merk, type Product } from "@/lib/rookie/data";
import { euro, geleden, maandLang, procent, stuks } from "@/lib/rookie/reken";
import { Etiket, Hangt, L, Leeg, Passend, Tekst, Veld, Venster, ga, klein, useSlinger } from "./Basis";
import { Prijskaart } from "./Merken";
import { uniek } from "./hulp";

const STAND: Record<Aanmelding["status"], string> = { nieuw: "Nieuw", vraag: "Wacht op antwoord", aangenomen: "Op het rek", afgewezen: "Afgewezen" };
export default function Aanmeldingen({ id }: { id?: string }) {
  const { s } = useWinkel(), open = s.aanmeldingen.filter((a) => a.status === "nieuw" || a.status === "vraag"), klaar = s.aanmeldingen.filter((a) => !open.includes(a)), nu = s.aanmeldingen.find((a) => a.id === id) ?? open[0] ?? null;
  const [welkom, zetWelkom] = useState<{ merk: Merk; p: Product } | null>(null);
  const rij = (a: Aanmelding) => <li key={a.id}><L naar={`/aanmeldingen/${a.id}`} aria-current={nu?.id === a.id ? "true" : undefined}><img src={klein(a.aanbod[0].foto)} alt="" /><span><b>{a.naam}</b><small>{a.plaats}, {a.status === "nieuw" ? geleden(a.tijd) : STAND[a.status].toLowerCase()}</small></span></L></li>;
  return <div className="blok ruim aanmeld">
    <aside><h1>Aanmeldingen</h1><p className="grijs">{open.length ? `${stuks(open.length, "merk wacht", "merken wachten")} op antwoord.` : "Je hebt alles beantwoord."}</p>
      <ul>{open.map(rij)}</ul>{klaar.length > 0 && <><h3>Eerder beantwoord</h3><ul>{klaar.map(rij)}</ul></>}</aside>
    {nu ? <Brief key={nu.id + nu.status} a={nu} welkom={zetWelkom} /> : <Leeg titel="Geen aanmeldingen meer"><p>Nieuwe merken komen hier binnen via de pagina ‘Voor merken’.</p></Leeg>}
    {welkom && <Welkom {...welkom} volgende={open[0]} sluit={() => zetWelkom(null)} />}
  </div>;
}

function Brief({ a, welkom }: { a: Aanmelding; welkom: (w: { merk: Merk; p: Product }) => void }) {
  const { s, doe } = useWinkel(), [pct, zetPct] = useState(s.instellingen.commissie), [mee, zetMee] = useState(a.aanbod.map((_, i) => i)), [drop, zetDrop] = useState(""), [mail, zetMail] = useState<"vraag" | "afgewezen" | null>(null);
  const prijzen = s.producten.map((p) => p.prijs), gem = prijzen.reduce((t, n) => t + n, 0) / Math.max(1, prijzen.length), hun = a.aanbod.reduce((t, p) => t + p.prijs, 0) / a.aanbod.length, cats = [...new Set(a.aanbod.map((p) => p.cat))];
  const vrij = useMemo(() => Array.from({ length: 7 }, (_, i) => maandMidden(Date.now(), i + 1)).filter((t) => !s.merken.some((m) => m.drop && maandMidden(m.drop) === t)), [s.merken]);
  const punten: [boolean, string, string][] = [
    [hun < gem * 1.4 && hun > gem * .6, "Prijs", `Gemiddeld ${euro(Math.round(hun))}. Op je rek is dat ${euro(Math.round(gem))}.`],
    [true, "Aanbod", cats.map((c) => { const n = s.producten.filter((p) => p.cat === c).length; return `${c}: je hebt er nu ${n}`; }).join(". ") + "."],
    [a.dagen <= 5, "Verzenden", a.levertijd], [!/nog niet/.test(a.retour), "Retouren", a.retour], [a.kvk, "KVK", a.kvk ? "Nummer is ingevuld." : "Nog niet ingeschreven. Zonder inschrijving kun je beter niet uitbetalen."]];
  const status = (st: Aanmelding["status"], bericht?: string) => (x: typeof s) => ({ ...x, aanmeldingen: x.aanmeldingen.map((q) => (q.id === a.id ? { ...q, status: st, bericht: bericht ?? q.bericht } : q)) });
  const neemAan = () => {
    const id = uniek(a.id, s.merken.map((m) => m.id)), velden = ["linnen", "beton", "zand", "antraciet"];
    const producten: Product[] = mee.map((i) => { const p = a.aanbod[i]; return { ...p, id: `${id}-${i + 1}`, merk: id, beschrijving: `${p.naam} van ${a.naam}, in ${p.kleurnaam.toLowerCase()}.`, soort: p.cat === "Jumpsuits" ? "jumpsuit" : "stuk", veld: velden[i % 4], pasvorm: "Recht", los: null, live: true, commissie: null, voorraad: Object.fromEntries(maten(p.voor).map((m, k) => [m, 6 + ((i * 5 + k * 3) % 9)])) }; });
    const merk: Merk = { id, naam: a.naam, plaats: a.plaats, specialiteit: a.specialiteit, kort: a.kort, verhaal: a.verhaal, uitgelicht: producten[0].id, contact: a.contact, email: a.email, telefoon: "", instagram: a.instagram, levertijd: a.levertijd, commissie: pct, status: "live", sinds: Date.now(), drop: drop ? +drop : null };
    doe(`${a.naam} hangt op het rek met ${stuks(producten.length, "product", "producten")}`, (x) => ({ ...status("aangenomen")(x), merken: [...x.merken, merk], producten: [...producten, ...x.producten] }), `/merken/${id}`);
    welkom({ merk, p: producten[0] });
  };
  const behandeld = a.status === "aangenomen" || a.status === "afgewezen";
  return <article className="brief">
    <div className="reus"><Passend als="p" tekst={a.naam} max={190} /></div>
    <p className="intro">{a.kort}</p>
    <ul className="aanbod">{a.aanbod.map((p, i) => { const aan = mee.includes(i); return <li key={p.naam}><label className={aan ? "aan" : ""}><img src={p.foto} alt="" /><input type="checkbox" disabled={behandeld} checked={aan} onChange={() => zetMee(aan ? mee.filter((x) => x !== i) : [...mee, i].sort())} /><span><b>{p.naam}</b>{euro(p.prijs)}</span></label></li>; })}</ul>
    {!behandeld && <p className="grijs">Vink uit wat je niet op het rek wilt. Je kunt later altijd producten toevoegen.</p>}
    <div className="twee">
      <section><h2>Het verhaal</h2>{a.verhaal.split("\n\n").map((t) => <p key={t}>{t}</p>)}
        <dl className="kenmerken"><dt>Contact</dt><dd>{a.contact}<br />{a.email}</dd><dt>Instagram</dt><dd>{a.instagram}</dd><dt>Gevraagde commissie</dt><dd>{procent(a.wens, 0)}</dd></dl></section>
      <section><h2>Past het op je rek?</h2><ul className="punten">{punten.map(([ok, naam, t]) => <li key={naam}><Etiket soort={ok ? "klaar" : "vol"}>{ok ? "Goed" : "Let op"}</Etiket><div><b>{naam}</b><p>{t}</p></div></li>)}</ul></section>
    </div>
    {behandeld ? <div className="afspraken"><h2>{a.status === "aangenomen" ? `${a.naam} hangt op je rek` : `Je hebt ${a.naam} afgewezen`}</h2>{a.bericht && <p>‘{a.bericht}’</p>}<div className="knoppen">{a.status === "aangenomen" ? <L className="knop licht" naar={`/merken/${s.merken.find((m) => m.email === a.email)?.id ?? ""}`}>Bekijk het merk</L> : <button type="button" className="knop licht" onClick={() => doe(`Aanmelding van ${a.naam} staat weer open`, status("nieuw"), `/aanmeldingen/${a.id}`)}>Toch opnieuw bekijken</button>}</div></div>
      : <div className="afspraken"><h2>De afspraak</h2>
        {a.status === "vraag" && <p>Je hebt een vraag gesteld: ‘{a.bericht}’</p>}
        <Prijskaart naam={a.naam} prijs={a.aanbod[0].prijs} pct={pct} product={a.aanbod[0].naam} />
        <div className="velden"><label className="schuif">Commissie<b>{procent(pct, 0)}</b><input type="range" min={5} max={40} value={pct} onChange={(e) => zetPct(+e.target.value)} /><small>{a.naam} vroeg om {procent(a.wens, 0)}. {pct !== a.wens && <button type="button" className="tekstknop" onClick={() => zetPct(a.wens)}>Neem {procent(a.wens, 0)} over</button>}</small></label>
          <Veld naam="Debut Drop" uitleg="Die maand staat het merk bovenaan de homepage.">{(id) => <select id={id} value={drop} onChange={(e) => zetDrop(e.target.value)}><option value="">Later kiezen</option>{vrij.map((t) => <option key={t} value={t}>{maandLang(t)}</option>)}</select>}</Veld></div>
        <div className="knoppen"><button type="button" className="knop licht groot" disabled={!mee.length} onClick={neemAan}>Hang {a.naam} op het rek</button><button type="button" className="knop rand" onClick={() => zetMail("vraag")}>Stel een vraag</button><button type="button" className="knop rand" onClick={() => zetMail("afgewezen")}>Wijs af</button></div>
        {!mee.length && <p>Kies minstens één product.</p>}</div>}
    {mail && <Bericht a={a} soort={mail} sluit={() => zetMail(null)} stuur={(t) => { zetMail(null); doe(mail === "vraag" ? `Vraag aan ${a.naam} klaargezet` : `${a.naam} afgewezen`, status(mail, t), `/aanmeldingen/${a.id}`); }} />}
  </article>;
}

function Bericht({ a, soort, sluit, stuur }: { a: Aanmelding; soort: "vraag" | "afgewezen"; sluit: () => void; stuur: (t: string) => void }) {
  const voor = a.contact.split(" ")[0], [t, zetT] = useState(soort === "vraag" ? `Hoi ${voor},\n\nLeuk dat je op Rookie Rack wilt hangen. ${a.dagen > 5 ? "Je maakt op bestelling. Welke stukken kun je binnen een week versturen?" : "Kun je me meer vertellen over je maten en je voorraad?"}\n\nGroet,\nRookie Rack` : `Hoi ${voor},\n\nBedankt voor je aanmelding. We kiezen nu niet voor ${a.naam}, omdat het nog niet past bij wat er al op het rek hangt. Je mag je over een half jaar gerust opnieuw aanmelden.\n\nGroet,\nRookie Rack`);
  return <Venster soort="midden" titel={soort === "vraag" ? "Stel een vraag" : "Wijs af"} sluit={sluit}><form className="zeker" onSubmit={(e) => { e.preventDefault(); stuur(t.trim()); }}><h2>{soort === "vraag" ? `Vraag aan ${a.naam}` : `${a.naam} afwijzen`}</h2><Tekst naam={`Bericht aan ${a.email}`} waarde={t} zet={zetT} lang={9} uitleg="In deze proefversie wordt er niets verstuurd." /><div className="knoppen"><button className="knop" disabled={!t.trim()}>{soort === "vraag" ? "Zet vraag klaar" : "Wijs af"}</button><button type="button" className="knop leeg" onClick={sluit}>Toch niet</button></div></form></Venster>;
}

/** Het moment waar het om draait: een nieuw merk schuift het rek op. */
function Welkom({ merk, p, volgende, sluit }: { merk: Merk; p: Product; volgende?: Aanmelding; sluit: () => void }) {
  const vak = useRef<HTMLDivElement>(null); useSlinger(vak, merk.id);
  return <Venster soort="vol" titel={`${merk.naam} hangt op het rek`} sluit={sluit}><div className="welkom" ref={vak}><div className="stang" /><div className="reus"><Passend als="p" tekst={merk.naam} max={420} /></div><div className="welkomstuk"><span className="plek"><Hangt p={p} /></span></div>
    <div className="welkomvoet"><p className="intro">{merk.naam} hangt op het rek.{merk.drop && ` De Debut Drop is in ${maandLang(merk.drop)}.`}</p><div className="knoppen"><button type="button" className="knop licht" onClick={() => { sluit(); ga(`/merken/${merk.id}`); }}>Bekijk het merk</button><button type="button" className="knop rand" onClick={() => { sluit(); ga(volgende ? `/aanmeldingen/${volgende.id}` : "/aanmeldingen"); }}>{volgende ? `Volgende: ${volgende.naam}` : "Terug naar aanmeldingen"}</button></div></div></div></Venster>;
}
