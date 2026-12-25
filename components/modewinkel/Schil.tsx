"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { euro, klein, SOORTEN } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";

export const Merk = () => <Link href="/modewinkel" className="merk" aria-label="De nieuwe garde, naar de voorpagina">de nieuwe garde</Link>;

function Venster({ open, dicht, naam, soort, children }: { open: boolean; dicht: () => void; naam: string; soort: string; children: React.ReactNode }) {
  const d = useRef<HTMLDialogElement>(null);
  useEffect(() => { const v = d.current!; if (open && !v.open) v.showModal(); if (!open && v.open) v.close(); }, [open]);
  return <dialog ref={d} className={`venster ${soort}`} aria-label={naam} onClose={dicht} onClick={(e) => { if (e.target === d.current) dicht(); }}>{children}</dialog>;
}

export function Kop() {
  const w = useWinkel(), pad = usePathname(), [zoek, zetZoek] = useState(false), [menu, zetMenu] = useState(false);
  const oud = useRef(pad), { zetOpen } = w;
  useEffect(() => { if (oud.current !== pad) { oud.current = pad; zetZoek(false); zetMenu(false); zetOpen(false); } }, [pad, zetOpen]);
  const links = [["/modewinkel/winkel", "Winkel"], ["/modewinkel/makers", "Makers"], ["/modewinkel/verkopen", "Verkoop je merk"]];
  return (
    <>
      <a className="overslaan" href="#inhoud">Naar de inhoud</a>
      <header className="kop">
        <Merk />
        <nav aria-label="Hoofdmenu">{links.map(([h, t]) => <Link key={h} href={h} aria-current={pad.startsWith(h) ? "page" : undefined}>{t}</Link>)}</nav>
        <div className="kop-rechts">
          <button type="button" onClick={() => zetZoek(true)}>Zoek</button>
          <Link href="/modewinkel/bewaard" className="kop-hart">Bewaard{w.hart.length > 0 && <b>{w.hart.length}</b>}</Link>
          <button type="button" onClick={() => w.zetOpen(true)}>Mandje{w.stuks > 0 && <b key={w.stuks}>{w.stuks}</b>}</button>
          <button type="button" className="kop-menu" onClick={() => zetMenu(true)}>Menu</button>
        </div>
      </header>
      <Venster open={menu} dicht={() => zetMenu(false)} naam="Menu" soort="menu">
        <button type="button" className="dicht" onClick={() => zetMenu(false)}>Sluiten</button>
        <nav>{[...links, ["/modewinkel/bewaard", "Bewaard"], ["/modewinkel/bestelling", "Mijn bestellingen"], ["/modewinkel/hulp", "Verzenden en ruilen"]].map(([h, t]) => <Link key={h} href={h} onClick={() => zetMenu(false)}>{t}</Link>)}</nav>
      </Venster>
      <Venster open={zoek} dicht={() => zetZoek(false)} naam="Zoeken" soort="zoek">{zoek && <Zoek dicht={() => zetZoek(false)} />}</Venster>
      <Venster open={w.open} dicht={() => w.zetOpen(false)} naam="Mandje" soort="mand"><Mandje /></Venster>
      <div className="melding" role="status">{w.melding && <p>{w.melding}</p>}</div>
    </>
  );
}

const plat = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** Zoekt ook op verbogen woorden: groene, witte, truien, hemden, jasje. */
const VORM: Record<string, string> = { witte: "wit", gele: "geel", rode: "rood", grijze: "grijs", broek: "broeken", jas: "jas", shirt: "shirt", tshirt: "t-shirt" };
const stam = (d: string) => VORM[d] ?? (d.length > 4 ? d.replace(/(jes|je|en|e|s)$/, "") : d);
export function zoekt(q: string, velden: (string | undefined)[]) { const t = plat(velden.join(" ")); return plat(q).split(/\s+/).filter((d) => d && !["en", "van", "de", "het", "een", "in", "met", "uit"].includes(d)).every((d) => t.includes(d) || t.includes(stam(d))); }

function Zoek({ dicht }: { dicht: () => void }) {
  const w = useWinkel(), r = useRouter(), [q, zetQ] = useState(""), s = useDeferredValue(q.trim());
  const gevonden = s ? w.producten.filter((p) => zoekt(s, [p.naam, p.soort, p.kleur, p.stof, w.maker(p.maker)?.naam, w.maker(p.maker)?.vak])) : [], mk = s ? w.makers.filter((m) => zoekt(s, [m.naam, m.vak, m.plaats])) : [];
  const ga = (h: string) => { dicht(); r.push(h); };
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (s) ga(`/modewinkel/winkel?q=${encodeURIComponent(s)}`); }}>
      <div className="zoek-veld"><input type="search" autoFocus value={q} onChange={(e) => zetQ(e.target.value)} placeholder="Groene trui, linnen, Rotterdam" aria-label="Waar ben je naar op zoek?" /><button type="button" className="dicht" onClick={dicht}>Sluiten</button></div>
      {!s && <div className="zoek-tips">{SOORTEN.filter((x) => w.producten.some((p) => p.soort === x)).map((x) => <button type="button" key={x} onClick={() => ga(`/modewinkel/winkel?soort=${encodeURIComponent(x)}`)}>{x}</button>)}</div>}
      {s && !gevonden.length && !mk.length && <p className="leeg-regel">Niets gevonden voor “{s}”. Probeer een kleur, een stof of een soort kleding.</p>}
      {mk.length > 0 && <ul className="zoek-makers">{mk.map((m) => <li key={m.slug}><button type="button" onClick={() => ga(`/modewinkel/makers/${m.slug}`)}><strong>{m.naam}</strong> {m.vak} uit {m.plaats}</button></li>)}</ul>}
      {gevonden.length > 0 && <ul className="zoek-lijst">{gevonden.slice(0, 8).map((p) => <li key={p.slug}><button type="button" onClick={() => ga(`/modewinkel/product/${p.slug}`)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={klein(p.fotos[0])} alt="" width={96} height={120} /><strong>{p.naam}</strong><span>{euro(p.prijs)}</span></button></li>)}</ul>}
      {gevonden.length > 8 && <button className="knop" type="submit">Alle {gevonden.length} resultaten</button>}
    </form>
  );
}

export function Aantal({ slug, maat, aantal, max }: { slug: string; maat: string; aantal: number; max: number }) {
  const w = useWinkel();
  return <div className="aantal"><button type="button" aria-label="Eén minder" onClick={() => w.zetAantal(slug, maat, aantal - 1)}>−</button><span aria-live="polite">{aantal}</span><button type="button" aria-label="Eén meer" disabled={aantal >= max} onClick={() => w.zetAantal(slug, maat, aantal + 1)}>+</button></div>;
}

function Mandje() {
  const w = useWinkel(), sluit = () => w.zetOpen(false);
  if (!w.groepen.length) return <><div className="mand-kop"><h2>Je mandje</h2><button type="button" className="dicht" onClick={sluit}>Sluiten</button></div><div className="mand-leeg"><p>Er hangt nog niets aan je haakje.</p><Link className="knop" href="/modewinkel/winkel" onClick={sluit}>Bekijk de winkel</Link></div></>;
  return (
    <>
      <div className="mand-kop"><h2>Je mandje</h2><button type="button" className="dicht" onClick={sluit}>Sluiten</button></div>
      <div className="mand-lijst">
        {w.groepen.map((g) => (
          <section key={g.slug}>
            <h3>{g.m?.naam}</h3>
            {g.regels.map((r) => (
              <div className="regel" key={r.slug + r.maat}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <Link href={`/modewinkel/product/${r.slug}`} onClick={sluit} aria-label={r.p.naam}><img src={klein(r.p.fotos[0])} alt="" width={96} height={120} /></Link>
                <div><strong>{r.p.naam}</strong><p>Maat {r.maat}</p><Aantal slug={r.slug} maat={r.maat} aantal={r.aantal} max={r.p.maten[r.maat] ?? 1} /></div>
                <span>{euro(r.p.prijs * r.aantal)}</span>
              </div>
            ))}
            <p className="mand-verzend">{g.verzend === 0 ? "Gratis verzending" : <>Verzending {euro(g.verzend)}. Nog {euro((g.m?.gratisVanaf ?? 0) - g.som)} en het is gratis.</>}</p>
            {g.verzend > 0 && <div className="meter"><i style={{ transform: `scaleX(${Math.min(1, g.som / (g.m?.gratisVanaf || 1))})` }} /></div>}
          </section>
        ))}
      </div>
      <div className="mand-voet">
        <p><span>Totaal, inclusief verzending</span><strong>{euro(w.totaal)}</strong></p>
        {w.groepen.length > 1 && <small>Je krijgt {w.groepen.length} pakketten, van elke maker een.</small>}
        <Link className="knop vol" href="/modewinkel/afrekenen" onClick={sluit}>Afrekenen</Link>
      </div>
    </>
  );
}

export function Voet() {
  return (
    <footer className="voet">
      <div className="voet-merk">de nieuwe garde</div>
      <div className="voet-links">
        <nav aria-label="Winkelen"><Link href="/modewinkel/winkel">Winkel</Link><Link href="/modewinkel/makers">Makers</Link><Link href="/modewinkel/bewaard">Bewaard</Link></nav>
        <nav aria-label="Hulp"><Link href="/modewinkel/bestelling">Mijn bestellingen</Link><Link href="/modewinkel/hulp">Verzenden en ruilen</Link><Link href="/modewinkel/hulp#over">Over deze winkel</Link></nav>
        <nav aria-label="Voor makers"><Link href="/modewinkel/verkopen">Verkoop je merk</Link><Link href="/modewinkel/verkoper">Mijn winkel beheren</Link></nav>
        <p><strong>Dit is een voorbeeldwinkel.</strong> De makers en producten zijn verzonnen en je betaalt niets. Gemaakt door <a href="https://www.bartio.nl">Bartio</a>.</p>
      </div>
    </footer>
  );
}
