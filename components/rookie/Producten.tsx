"use client";
import { useMemo, useState } from "react";
import { useWinkel } from "@/lib/rookie/winkel";
import { CATEGORIEEN, VELD, centen, maten, type Product, type Staat, type Voor } from "@/lib/rookie/data";
import { binnen, euro, getal, perProduct, procent, stuks, voorraadSom } from "@/lib/rookie/reken";
import { Etiket, Foto, Getal, Keuze, L, Leeg, Schakel, Tekst, Veld, Venster, Zeker, leesFoto, useVraag, venster } from "./Basis";
import { slug, uniek } from "./hulp";

const wijzig = (ids: string[], f: (p: Product) => Partial<Product>) => (s: Staat): Staat => ({ ...s, producten: s.producten.map((p) => (ids.includes(p.id) ? { ...p, ...f(p) } : p)) });
function Voorraad({ p, laag }: { p: Product; laag: number }) {
  const n = voorraadSom(p.voorraad), op = Object.entries(p.voorraad).filter(([, x]) => x === 0).map(([m]) => m), bijna = Object.entries(p.voorraad).filter(([, x]) => x > 0 && x <= laag).map(([m]) => m);
  return <>{getal(n)} op voorraad{(op.length > 0 || bijna.length > 0) && <small className="letop">{[op.length && `${op.join(", ")} op`, bijna.length && `${bijna.join(", ")} bijna op`].filter(Boolean).join(", ")}</small>}</>;
}
export function ProductRaster({ lijst, gekozen, kies }: { lijst: Product[]; gekozen?: string[]; kies?: (id: string) => void }) {
  const { s } = useWinkel();
  return <ul className="raster">{lijst.map((p) => <li key={p.id} className={`tegel${gekozen?.includes(p.id) ? " gekozen" : ""}`}>{kies && <label className="vink"><input type="checkbox" checked={gekozen!.includes(p.id)} onChange={() => kies(p.id)} /><span className="verborgen">Kies {p.naam}</span></label>}
    <L p={p.id}><Foto p={p} />{!p.live && <Etiket soort="vol">{p.keuring ? "Wacht op goedkeuring" : "Niet in de winkel"}</Etiket>}<small>{s.merken.find((m) => m.id === p.merk)?.naam}</small><b>{p.naam}</b><span>{euro(p.prijs)}</span><span className="grijs"><Voorraad p={p} laag={s.instellingen.laagBij} /></span></L></li>)}</ul>;
}

type Sorteer = "verkocht" | "prijs" | "voorraad" | "naam";
export function Producten() {
  const { s, doe } = useWinkel(), v = useVraag(), [q, zetQ] = useState(""), [merk, zetMerk] = useState(v.get("merk") ?? ""), [cat, zetCat] = useState(""), [stand, zetStand] = useState<"alles" | "live" | "uit" | "laag" | "keur">(v.get("keuring") ? "keur" : v.get("voorraad") === "laag" ? "laag" : "alles"), [sorteer, zetSorteer] = useState<Sorteer>("verkocht"), [zicht, zetZicht] = useState<"rek" | "lijst">("rek"), [kies, zetKies] = useState<string[]>([]), [weg, zetWeg] = useState(false), [erbij, zetErbij] = useState(-10);
  const t = useMemo(() => perProduct(binnen(s, "30")), [s]), laag = (p: Product) => Object.values(p.voorraad).some((n) => n <= s.instellingen.laagBij);
  const past: Record<typeof stand, (p: Product) => boolean> = { alles: () => true, live: (p) => p.live, uit: (p) => !p.live, laag, keur: (p) => !!p.keuring };
  const lijst = useMemo(() => s.producten.filter((p) => past[stand](p) && (!merk || p.merk === merk) && (!cat || p.cat === cat) && `${p.naam} ${p.kleurnaam} ${p.stof}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => sorteer === "naam" ? a.naam.localeCompare(b.naam) : sorteer === "prijs" ? b.prijs - a.prijs : sorteer === "voorraad" ? voorraadSom(a.voorraad) - voorraadSom(b.voorraad) : (t[b.id]?.stuks ?? 0) - (t[a.id]?.stuks ?? 0)), [s, stand, merk, cat, q, sorteer, t]); // eslint-disable-line react-hooks/exhaustive-deps
  const wissel = (id: string) => zetKies((k) => (k.includes(id) ? k.filter((x) => x !== id) : [...k, id])), gekozen = kies.filter((id) => s.producten.some((p) => p.id === id)), n = stuks(gekozen.length, "product", "producten");
  return <div className="blok ruim">
    <div className="titelregel"><h1>Producten</h1><button type="button" className="knop" onClick={() => venster("p", "nieuw", merk ? { bij: merk } : {})}>Product toevoegen</button></div>
    <div className="filters"><input type="search" placeholder="Zoek op naam, kleur of stof" aria-label="Zoek een product" value={q} onChange={(e) => zetQ(e.target.value)} />
      <select aria-label="Merk" value={merk} onChange={(e) => zetMerk(e.target.value)}><option value="">Alle merken</option>{s.merken.map((m) => <option key={m.id} value={m.id}>{m.naam}</option>)}</select>
      <select aria-label="Categorie" value={cat} onChange={(e) => zetCat(e.target.value)}><option value="">Alle categorieën</option>{Object.values(CATEGORIEEN).flat().map((c) => <option key={c}>{c}</option>)}</select>
      <select aria-label="Volgorde" value={sorteer} onChange={(e) => zetSorteer(e.target.value as Sorteer)}><option value="verkocht">Meest verkocht</option><option value="prijs">Hoogste prijs</option><option value="voorraad">Minste voorraad</option><option value="naam">Naam</option></select>
      <Keuze label="Weergave" waarde={zicht} zet={zetZicht} opties={[["rek", "Foto’s"], ["lijst", "Lijst"]]} /></div>
    <Keuze label="Welke producten" waarde={stand} zet={zetStand} opties={[["alles", "Alles", s.producten.length], ["live", "In de winkel", s.producten.filter(past.live).length], ["uit", "Niet in de winkel", s.producten.filter(past.uit).length], ["laag", "Bijna op", s.producten.filter(laag).length], ...(s.producten.some((p) => p.keuring) || stand === "keur" ? [["keur", "Goedkeuren", s.producten.filter(past.keur).length] as [typeof stand, string, number]] : [])]} />
    <div className="lijstvak">
      {!lijst.length ? <Leeg titel="Hier hangt niets"><p>Geen product past bij deze keuze.</p><button type="button" className="knop" onClick={() => { zetQ(""); zetMerk(""); zetCat(""); zetStand("alles"); }}>Toon alle producten</button></Leeg>
        : zicht === "rek" ? <ProductRaster lijst={lijst} gekozen={gekozen} kies={wissel} />
          : <ul className="lijst prod"><li className="lijstkop" aria-hidden="true"><span /><span /><span>Product</span><span>Prijs</span><span>Verkocht, 30 dagen</span><span>Voorraad</span><span>Commissie</span><span>In de winkel</span></li>{lijst.map((p) => { const m = s.merken.find((x) => x.id === p.merk); return <li key={p.id}><div className={gekozen.includes(p.id) ? "gekozen" : ""}><label className="vink"><input type="checkbox" checked={gekozen.includes(p.id)} onChange={() => wissel(p.id)} /><span className="verborgen">Kies {p.naam}</span></label><L p={p.id} tabIndex={-1} aria-hidden="true"><Foto p={p} /></L><L p={p.id}><b>{p.naam}</b><small>{m?.naam}</small></L><Getal label={`Prijs van ${p.naam}`} voor="€" min={1} waarde={p.prijs} zet={(x) => doe(`${p.naam} kost nu ${euro(x)}`, wijzig([p.id], () => ({ prijs: x })), `/producten?p=${p.id}`)} /><span>{getal(t[p.id]?.stuks ?? 0)}</span><span><Voorraad p={p} laag={s.instellingen.laagBij} /></span><span>{procent(p.commissie ?? m?.commissie ?? 0, 0)}</span><Schakel aan={p.live} zet={(a) => doe(a ? `${p.naam} hangt in de winkel` : `${p.naam} is uit de winkel`, wijzig([p.id], () => ({ live: a, keuring: false })), `/producten?p=${p.id}`)}><span className="verborgen">{p.naam} in de winkel</span></Schakel></div></li>; })}</ul>}
    </div>
    {gekozen.length > 0 && <div className="bulk" role="region" aria-label="Gekozen producten"><b>{n}</b>
      <span className="prijsactie"><Getal label="Prijs aanpassen met" waarde={Math.abs(erbij)} max={80} na="%" zet={(x) => zetErbij(Math.sign(erbij) * x)} /><button type="button" onClick={() => doe(`${n} ${procent(Math.abs(erbij), 0)} goedkoper`, wijzig(gekozen, (p) => ({ prijs: centen(p.prijs * (1 - Math.abs(erbij) / 100)) })), "/producten")}>goedkoper</button><button type="button" onClick={() => doe(`${n} ${procent(Math.abs(erbij), 0)} duurder`, wijzig(gekozen, (p) => ({ prijs: centen(p.prijs * (1 + Math.abs(erbij) / 100)) })), "/producten")}>duurder</button></span>
      <button type="button" onClick={() => doe(`${n} in de winkel gehangen`, wijzig(gekozen, (p) => ({ live: !!p.foto, keuring: false })), "/producten")}>In de winkel</button><button type="button" onClick={() => doe(`${n} uit de winkel gehaald`, wijzig(gekozen, () => ({ live: false })), "/producten")}>Uit de winkel</button><button type="button" onClick={() => zetWeg(true)}>Verwijder</button><button type="button" onClick={() => zetKies(gekozen.length === lijst.length ? [] : lijst.map((p) => p.id))}>{gekozen.length === lijst.length ? "Kies niets" : "Kies alles"}</button><button type="button" onClick={() => zetKies([])}>Sluit</button></div>}
    {weg && <Zeker titel={`${n} verwijderen?`} knop="Verwijder" sluit={() => zetWeg(false)} doe={() => { doe(`${n} verwijderd`, (x) => ({ ...x, producten: x.producten.filter((p) => !gekozen.includes(p.id)) }), "/producten"); zetKies([]); }}><p>Ze verdwijnen uit de winkel. Oude bestellingen blijven bewaard.</p></Zeker>}
  </div>;
}

const KLEUREN: [string, string][] = [["antraciet", "Antraciet"], ["linnen", "Linnen"], ["beton", "Beton"], ["zand", "Zand"]];
export function ProductLade({ id, bij }: { id: string; bij?: string }) {
  const { s, doe, meld } = useWinkel(), nieuw = id === "nieuw", echt = s.producten.find((p) => p.id === id), merk0 = bij ?? s.merken[0]?.id ?? "";
  const leeg = useMemo<Product>(() => ({ id: "nieuw", merk: merk0, naam: "", beschrijving: "", voor: "vrouwen", cat: "Daily wear", prijs: 0, soort: "stuk", veld: "linnen", kleur: "#b9b6af", kleurnaam: "", stof: "", pasvorm: "", foto: "", los: null, voorraad: Object.fromEntries(maten("vrouwen").map((m) => [m, 0])), live: false, commissie: null }), [merk0]);
  const bron = echt ?? leeg, [c, zetC] = useState(bron), [fout, zetFout] = useState<Record<string, string>>({}), [weg, zetWeg] = useState(false), [blijf, zetBlijf] = useState(false);
  const zet = (w: Partial<Product>) => { zetC((x) => ({ ...x, ...w })); zetFout((f) => Object.fromEntries(Object.entries(f).filter(([k]) => !(k in w)))); zetBlijf(false); };
  const anders = JSON.stringify(c) !== JSON.stringify(bron), dicht = () => venster(null), sluit = () => (anders ? zetBlijf(true) : dicht()), m = s.merken.find((x) => x.id === c.merk), t = perProduct(binnen(s, "30"))[id], kijk = s.bezoek.slice(-30).reduce((n, b) => n + (b.kijk[id] ?? 0), 0);
  if (!nieuw && !echt) return <Venster titel="Product" sluit={dicht}><div className="ladekop"><h2>Dit product is verwijderd</h2><button type="button" className="sluit" onClick={dicht}>Sluit</button></div><p>Oude bestellingen met dit product blijven bewaard.</p></Venster>;
  const pct = c.commissie ?? m?.commissie ?? 0;
  const bewaar = () => {
    const f: Record<string, string> = {}; if (!c.naam.trim()) f.naam = "Geef het product een naam."; if (!(c.prijs > 0)) f.prijs = "Vul een prijs in."; if (!m) f.merk = "Kies een merk."; if (c.live && !c.foto) f.foto = "Voeg een foto toe voordat je het in de winkel hangt.";
    zetFout(f); if (Object.keys(f).length) return meld(Object.values(f)[0]);
    const p = { ...c, naam: c.naam.trim(), id: nieuw ? uniek(slug(c.naam), [...s.producten.map((x) => x.id), "nieuw"]) : id };
    doe(nieuw ? `${p.naam} toegevoegd aan ${m!.naam}` : `${p.naam} bewaard`, (x) => ({ ...x, producten: nieuw ? [p, ...x.producten] : x.producten.map((q) => (q.id === id ? p : q)), merken: nieuw ? x.merken.map((q) => (q.id === p.merk && !q.uitgelicht ? { ...q, uitgelicht: p.id } : q)) : x.merken }), `/producten?p=${p.id}`);
    dicht();
  };
  const kiesFoto = async (b?: File) => { if (!b) return; try { zet({ foto: await leesFoto(b), los: null }); } catch { meld("Deze foto kan niet worden gelezen. Kies een JPG, PNG of WebP."); } };
  return <Venster titel={nieuw ? "Product toevoegen" : c.naam} sluit={sluit}>
    <div className="ladekop"><h2>{nieuw ? "Product toevoegen" : bron.naam}</h2><button type="button" className="sluit" onClick={sluit}>Sluit</button></div>
    <div className="ladelijf productlade">
      <div className="voorbeeld"><p className="grijs">Zo ziet de klant het</p>
        <label className={`fotokies${fout.foto ? " fout" : ""}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); kiesFoto(e.dataTransfer.files[0]); }}><Foto p={c} groot /><span>{c.foto ? "Andere foto kiezen" : "Kies een foto of sleep hem hierheen"}</span><input type="file" accept="image/*" onChange={(e) => kiesFoto(e.target.files?.[0])} /></label>
        <div className="bijschrift"><small>{m?.naam}</small><b>{c.naam || "Naam van het product"}</b><span>{euro(c.prijs)}</span></div>
        {!nieuw && <dl className="kenmerken"><dt>Bekeken, 30 dagen</dt><dd>{getal(kijk)} keer</dd><dt>Verkocht</dt><dd>{getal(t?.stuks ?? 0)}</dd><dt>Omzet</dt><dd>{euro(t?.omzet ?? 0)}</dd><dt>Retour</dt><dd>{getal(t?.retour ?? 0)}</dd></dl>}</div>
      <form id="productform" className="velden" onSubmit={(e) => { e.preventDefault(); bewaar(); }}>
        {bron.keuring && <div className="breed keurvak"><p><b>{m?.naam} wil dit product online zetten.</b> Kijk het na en keur het goed.</p><button type="button" className="knop" onClick={() => { doe(`${bron.naam} goedgekeurd en online`, wijzig([id], () => ({ live: true, keuring: false })), `/producten?p=${id}`); dicht(); }}>Keur goed</button></div>}
        <div className="breed"><Schakel aan={c.live} zet={(live) => zet({ live, keuring: false })}>{c.live ? "Hangt in de winkel" : "Hangt niet in de winkel"}</Schakel></div>
        <div className="breed"><Tekst naam="Naam" waarde={c.naam} zet={(naam) => zet({ naam })} fout={fout.naam} max={60} /></div>
        <Veld naam="Prijs, inclusief btw" fout={fout.prijs} uitleg={c.prijs > 0 ? `Jij krijgt ${euro(centen((c.prijs * pct) / 100))}, ${m?.naam ?? "het merk"} ${euro(centen(c.prijs - (c.prijs * pct) / 100))}.` : undefined}>{(i) => <Getal id={i} voor="€" waarde={c.prijs} zet={(prijs) => zet({ prijs })} />}</Veld>
        <Veld naam="Commissie" uitleg={c.commissie === null ? `Volgt ${m?.naam ?? "het merk"}.` : "Eigen afspraak voor dit product."}>{(i) => <Getal id={i} na="%" max={90} waarde={pct} zet={(n) => zet({ commissie: n === m?.commissie ? null : n })} />}</Veld>
        <Veld naam="Merk" fout={fout.merk}>{(i) => <select id={i} value={c.merk} onChange={(e) => zet({ merk: e.target.value })}>{s.merken.map((x) => <option key={x.id} value={x.id}>{x.naam}</option>)}</select>}</Veld>
        <Veld naam="Afdeling en categorie">{(i) => <select id={i} value={`${c.voor}|${c.cat}`} onChange={(e) => { const [voor, cat] = e.target.value.split("|") as [Voor, string]; zet({ voor, cat, voorraad: voor === c.voor ? c.voorraad : Object.fromEntries(maten(voor).map((x) => [x, c.voorraad[x] ?? 0])) }); }}>{(Object.keys(CATEGORIEEN) as Voor[]).map((voor) => <optgroup key={voor} label={voor === "mannen" ? "Mannen" : "Vrouwen"}>{CATEGORIEEN[voor].map((x) => <option key={x} value={`${voor}|${x}`}>{x}</option>)}</optgroup>)}</select>}</Veld>
        <fieldset className="breed"><legend>Voorraad per maat</legend><div className="maten">{Object.entries(c.voorraad).map(([mt, n]) => <div key={mt} className={n === 0 ? "op" : n <= s.instellingen.laagBij ? "bijna" : ""}><b>{mt}</b><button type="button" aria-label={`Eén ${mt} minder`} onClick={() => zet({ voorraad: { ...c.voorraad, [mt]: Math.max(0, n - 1) } })}>−</button><Getal label={`Voorraad maat ${mt}`} waarde={n} zet={(x) => zet({ voorraad: { ...c.voorraad, [mt]: Math.round(x) } })} /><button type="button" aria-label={`Eén ${mt} meer`} onClick={() => zet({ voorraad: { ...c.voorraad, [mt]: n + 1 } })}>+</button></div>)}</div></fieldset>
        <div className="breed"><Tekst naam="Beschrijving" waarde={c.beschrijving} zet={(beschrijving) => zet({ beschrijving })} lang={4} /></div>
        <Tekst naam="Kleur" waarde={c.kleurnaam} zet={(kleurnaam) => zet({ kleurnaam })} /><Tekst naam="Stof" waarde={c.stof} zet={(stof) => zet({ stof })} /><Tekst naam="Pasvorm" waarde={c.pasvorm} zet={(pasvorm) => zet({ pasvorm })} />
        <fieldset><legend>Achtergrond</legend><div className="stalen">{KLEUREN.map(([w, n]) => <button key={w} type="button" aria-pressed={c.veld === w} aria-label={n} title={n} style={{ background: VELD[w] }} onClick={() => zet({ veld: w })} />)}</div></fieldset>
        {!nieuw && <div className="breed knoppen"><button type="button" className="tekstknop" onClick={() => { const n = uniek(slug(bron.naam), s.producten.map((x) => x.id)); doe(`Kopie van ${bron.naam} gemaakt`, (x) => ({ ...x, producten: [{ ...c, id: n, naam: `${bron.naam} (kopie)`, live: false }, ...x.producten] }), `/producten?p=${n}`); venster("p", n); }}>Maak een kopie</button><button type="button" className="tekstknop" onClick={() => zetWeg(true)}>Verwijder product</button></div>}
      </form></div>
    <div className={`ladevoet${blijf ? " blijf" : ""}`}>{blijf ? <><p>Je wijzigingen zijn nog niet bewaard.</p><button type="button" className="knop" onClick={bewaar}>Bewaar</button><button type="button" className="knop leeg" onClick={dicht}>Gooi weg</button></> : <><button form="productform" className="knop" disabled={!anders}>{nieuw ? "Voeg product toe" : "Bewaar wijzigingen"}</button><p className="grijs">{anders ? "Nog niet bewaard" : nieuw ? "Vul de gegevens in" : "Alles is bewaard"}</p></>}</div>
    {weg && <Zeker titel={`${bron.naam} verwijderen?`} knop="Verwijder" sluit={() => zetWeg(false)} doe={() => { dicht(); doe(`${bron.naam} verwijderd`, (x) => ({ ...x, producten: x.producten.filter((p) => p.id !== id) }), "/producten"); }}><p>Het product verdwijnt uit de winkel. Oude bestellingen blijven bewaard.</p></Zeker>}
  </Venster>;
}
