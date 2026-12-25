"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { euro, GRATIS_VANAF, klein } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { alsAdres, begrijp, past } from "@/lib/modewinkel/zoek";
import { Icoon } from "./Beeldmerk";
import { Prijs } from "./Kaart";

export function Venster({ open, dicht, naam, soort, children }: { open: boolean; dicht: () => void; naam: string; soort: string; children: React.ReactNode }) {
  const d = useRef<HTMLDialogElement>(null);
  useEffect(() => { const v = d.current!; if (open && !v.open) v.showModal(); if (!open && v.open) v.close(); }, [open]);
  return <dialog ref={d} className={`venster ${soort}`} aria-label={naam} onClose={dicht} onClick={(e) => { if (e.target === d.current) dicht(); }}>{children}</dialog>;
}
export const Dicht = ({ klik }: { klik: () => void }) => <button type="button" className="rond" aria-label="Sluiten" onClick={klik}><Icoon naam="sluit" /></button>;

const LINKS = [["/modewinkel/winkel?voor=Dames", "Dames"], ["/modewinkel/winkel?voor=Heren", "Heren"], ["/modewinkel/merken", "Merken"], ["/modewinkel/winkel?sale=1", "Sale"]];
export function Kop() {
  const w = useWinkel(), pad = usePathname(), [zoek, zetZoek] = useState(false), [menu, zetMenu] = useState(false), [los, zetLos] = useState(false), thuis = pad === "/modewinkel";
  const oud = useRef(pad), { zetOpen } = w;
  useEffect(() => { if (oud.current !== pad) { oud.current = pad; zetZoek(false); zetMenu(false); zetOpen(false); } }, [pad, zetOpen]);
  // Op de voorpagina ligt de kop doorzichtig over de campagne, tot je eronder bent.
  useEffect(() => { if (!thuis) return; const f = () => { const h = document.querySelector(".held"); zetLos(!!h && h.getBoundingClientRect().bottom > 70); }; f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [thuis]);
  return (
    <>
      <a className="overslaan" href="#inhoud">Naar de inhoud</a>
      <header className={`kop${thuis ? " thuis" : ""}${thuis && los ? " los" : ""}`}>
        <button type="button" className="rond kop-menu" aria-label="Menu" onClick={() => zetMenu(true)}><Icoon naam="menu" /></button>
        <nav aria-label="Hoofdmenu">{LINKS.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</nav>
        <Link href="/modewinkel" className="merknaam" aria-label="De nieuwe garde, naar de voorpagina">De nieuwe garde</Link>
        <div className="kop-rechts">
          <button type="button" className="rond" aria-label="Zoeken" onClick={() => zetZoek(true)}><Icoon naam="zoek" /></button>
          <Link href="/modewinkel/bewaard" className="rond" aria-label={`Bewaard, ${w.hart.length}`}><Icoon naam="hart" />{w.hart.length > 0 && <b>{w.hart.length}</b>}</Link>
          <button type="button" className="rond" aria-label={`Je tas, ${w.stuks}`} onClick={() => w.zetOpen(true)}><Icoon naam="tas" />{w.stuks > 0 && <b key={w.stuks}>{w.stuks}</b>}</button>
        </div>
      </header>
      <Venster open={menu} dicht={() => zetMenu(false)} naam="Menu" soort="menu">
        <Dicht klik={() => zetMenu(false)} />
        <nav className="menu-groot">{[["/modewinkel/winkel", "Nieuw"], ...LINKS].map(([h, t]) => <Link key={h} href={h} onClick={() => zetMenu(false)}>{t}</Link>)}</nav>
        <nav className="menu-klein">{[["/modewinkel/bewaard", "Bewaard"], ["/modewinkel/bestelling", "Mijn bestellingen"], ["/modewinkel/hulp", "Verzenden en retour"]].map(([h, t]) => <Link key={h} href={h} onClick={() => zetMenu(false)}>{t}</Link>)}</nav>
      </Venster>
      <Venster open={zoek} dicht={() => zetZoek(false)} naam="Zoeken" soort="zoek">{zoek && <Zoek dicht={() => zetZoek(false)} />}</Venster>
      <Venster open={w.open} dicht={() => w.zetOpen(false)} naam="Je tas" soort="mand"><Tas /></Venster>
      <div className="melding" role="status">{w.melding && <p>{w.melding}</p>}</div>
    </>
  );
}

const VOORBEELD = ["Zwarte jas voor heren", "Blazer onder 200 euro", "Rode set van Maison Ovale", "Iets van linnen", "Blauwe broek voor haar"];
function Zoek({ dicht }: { dicht: () => void }) {
  const w = useWinkel(), r = useRouter(), [q, zetQ] = useState(""), s = useDeferredValue(q.trim()), v = useMemo(() => begrijp(s, w.merken), [s, w.merken]);
  const uit = s ? w.producten.filter((p) => past(v, p, w.merk(p.merk)?.naam)) : [], mk = v.merken.map((m) => w.merk(m)!), ga = (h: string) => { dicht(); r.push(h); };
  const begrepen = [v.voor, ...v.kleuren, ...v.soorten, ...mk.map((m) => m.naam), v.vanaf ? `Vanaf € ${v.vanaf}` : "", v.tot ? `Tot € ${v.tot}` : "", v.sale ? "Sale" : ""].filter(Boolean);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (s) ga(alsAdres(v)); }}>
      <div className="zoek-veld"><input type="search" autoFocus value={q} onChange={(e) => zetQ(e.target.value)} placeholder="Zeg wat je zoekt" aria-label="Zeg wat je zoekt, in gewone woorden" enterKeyHint="search" /><Dicht klik={dicht} /></div>
      {!s && <div className="zoek-tips"><p>Typ het zoals je het zou zeggen. Bijvoorbeeld:</p>{VOORBEELD.map((x) => <button type="button" key={x} onClick={() => zetQ(x)}>{x}</button>)}</div>}
      {s && <p className="zoek-stand" role="status">{uit.length === 0 ? "Niets gevonden. Laat een woord weg of probeer een andere kleur." : `${uit.length} ${uit.length === 1 ? "stuk" : "stuks"}`}{begrepen.length > 0 && <span>{begrepen.map((b) => <b key={b}>{b}</b>)}</span>}</p>}
      {uit.length > 0 && <ul className="zoek-lijst">{uit.slice(0, 10).map((p) => <li key={p.slug}><button type="button" onClick={() => ga(`/modewinkel/product/${p.slug}`)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={klein(p.fotos[0])} alt="" width={560} height={700} /><span>{w.merk(p.merk)?.naam}</span><strong>{p.naam}</strong><Prijs p={p} /></button></li>)}</ul>}
      {uit.length > 0 && <button className="knop">Bekijk en filter {uit.length === 1 ? "dit resultaat" : `alle ${uit.length}`}</button>}
    </form>
  );
}

export function Aantal({ slug, maat, aantal, max }: { slug: string; maat: string; aantal: number; max: number }) {
  const w = useWinkel();
  return <div className="aantal"><button type="button" aria-label="Eén minder" onClick={() => w.zetAantal(slug, maat, aantal - 1)}>−</button><span aria-live="polite">{aantal}</span><button type="button" aria-label="Eén meer" disabled={aantal >= max} onClick={() => w.zetAantal(slug, maat, aantal + 1)}>+</button></div>;
}

function Tas() {
  const w = useWinkel(), sluit = () => w.zetOpen(false), nog = GRATIS_VANAF - w.som;
  const kop = <div className="mand-kop"><h2>Je tas</h2><Dicht klik={sluit} /></div>;
  if (!w.regels.length) return <>{kop}<div className="mand-leeg"><p>Je tas is nog leeg.</p><Link className="knop" href="/modewinkel/winkel?voor=Dames" onClick={sluit}>Shop dames</Link><Link className="knop licht" href="/modewinkel/winkel?voor=Heren" onClick={sluit}>Shop heren</Link></div></>;
  return (
    <>
      {kop}
      <div className="mand-gratis"><p>{nog > 0 ? <>Nog {euro(nog)} en we verzenden gratis.</> : "We verzenden je bestelling gratis."}</p><i><b style={{ transform: `scaleX(${Math.min(1, w.som / GRATIS_VANAF)})` }} /></i></div>
      <ul className="mand-lijst">{w.regels.map((r) => (
        <li className="regel" key={r.slug + r.maat}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <Link href={`/modewinkel/product/${r.slug}`} onClick={sluit} aria-label={r.p.naam}><img src={klein(r.p.fotos[0])} alt="" width={120} height={150} /></Link>
          <div><small>{w.merk(r.p.merk)?.naam}</small><strong>{r.p.naam}</strong><small>Maat {r.maat}</small><Aantal slug={r.slug} maat={r.maat} aantal={r.aantal} max={r.p.maten[r.maat] ?? 1} /></div>
          <span>{euro(r.p.prijs * r.aantal)}</span>
        </li>))}</ul>
      <div className="mand-voet">
        <p><span>Verzending</span><span>{w.verzend ? euro(w.verzend) : "Gratis"}</span></p>
        <p className="groot"><span>Totaal</span><strong>{euro(w.totaal)}</strong></p>
        <Link className="knop vol" href="/modewinkel/afrekenen" onClick={sluit}>Afrekenen</Link>
      </div>
    </>
  );
}

export function Voet() {
  return (
    <footer className="voet">
      <div className="voet-links">
        <nav aria-label="Winkelen"><Link href="/modewinkel/winkel">Nieuw</Link><Link href="/modewinkel/winkel?voor=Dames">Dames</Link><Link href="/modewinkel/winkel?voor=Heren">Heren</Link><Link href="/modewinkel/winkel?sale=1">Sale</Link></nav>
        <nav aria-label="Klantenservice"><Link href="/modewinkel/bestelling">Mijn bestellingen</Link><Link href="/modewinkel/hulp">Verzenden en retour</Link><Link href="/modewinkel/bewaard">Bewaard</Link></nav>
        <nav aria-label="Bedrijf"><Link href="/modewinkel/merken">De merken</Link><Link href="/modewinkel/voor-merken">Voor merken</Link><Link href="/modewinkel/hulp#over">Over deze winkel</Link></nav>
        <p><strong>Dit is een voorbeeldwinkel.</strong> De merken en producten zijn verzonnen en je betaalt niets. Gemaakt door <a href="https://www.bartio.nl">Bartio</a>.</p>
      </div>
      <svg className="voet-naam" viewBox="0 0 1000 118" aria-hidden="true"><text x="500" y="98" textAnchor="middle" textLength="992" lengthAdjust="spacingAndGlyphs">De nieuwe garde</text></svg>
    </footer>
  );
}
