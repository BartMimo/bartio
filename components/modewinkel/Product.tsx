"use client";
/// <reference types="react/canary" />
import Link from "next/link";
import { useRef, useState, ViewTransition } from "react";
import { euro, GRATIS_VANAF, klein, LOOKS, MAATTABEL, opMaat, VERZENDEN, voorraad, type Product } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { Icoon } from "./Beeldmerk";
import { Kaart, Prijs } from "./Kaart";
import { LookKiezer } from "./Look";
import { Dicht, Venster } from "./Schil";

export function ProductPagina({ slug }: { slug: string }) {
  const w = useWinkel(), p = w.product(slug), [maat, zetMaat] = useState(""), [groot, zetGroot] = useState(-1), [vraag, zetVraag] = useState(false), [plek, zetPlek] = useState(0), rij = useRef<HTMLDivElement>(null);
  if (!p || p.offline) return <div className="leeg hoog">{w.klaar && <><h1>Dit stuk is er niet meer</h1><p>Het is uit de collectie gehaald.</p><Link className="knop" href="/modewinkel/winkel">Bekijk wat nieuw is</Link></>}</div>;
  const m = w.merk(p.merk), maten = Object.keys(p.maten).sort(opMaat), op = voorraad(p) === 0, over = p.maten[maat], bewaard = w.hart.includes(slug), look = LOOKS.filter((l) => l.delen.some((d) => d.slug === slug));
  const gezien = new Set(p.fotos), meer = [...w.producten.filter((x) => x.merk === p.merk && x.voor === p.voor), ...w.producten.filter((x) => x.soort === p.soort && x.voor === p.voor)].filter((x) => x.slug !== slug && !gezien.has(x.slug) && gezien.add(x.slug)).slice(0, 4);
  return (
    <>
      <div className="product">
        <div className={`product-beeld n${Math.min(4, p.fotos.length)}`} ref={rij} onScroll={(e) => zetPlek(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {p.fotos.map((f, i) => {
            // eslint-disable-next-line @next/next/no-img-element
            const beeld = <img src={f} alt={i ? `${p.naam}, foto ${i + 1}` : `${p.naam} van ${m?.naam}`} width={1200} height={1500} loading={i > 1 ? "lazy" : "eager"} fetchPriority={i ? "auto" : "high"} />;
            return <button key={f.slice(-60) + i} type="button" style={{ background: p.rand }} aria-label={`Foto ${i + 1} groot bekijken`} onClick={() => zetGroot(i)}>{i ? beeld : <ViewTransition name={`foto-${p.slug}`} share="morph" default="none">{beeld}</ViewTransition>}</button>;
          })}
        </div>
        {p.fotos.length > 1 && <div className="product-stippen" aria-hidden="true">{p.fotos.map((_, i) => <i key={i} className={i === plek ? "aan" : ""} />)}</div>}
        <div className="product-tekst"><div>
          <Link className="product-merk" href={`/modewinkel/merken/${p.merk}`}>{m?.naam}</Link>
          <h1>{p.naam}</h1><p className="product-prijs"><Prijs p={p} /></p>
          <form onSubmit={(e) => { e.preventDefault(); if (!maat) { zetVraag(true); return; } w.inMand(p.slug, maat); }}>
            <fieldset className={vraag && !maat ? "maten fout" : "maten"}><legend>{vraag && !maat ? "Kies eerst je maat" : "Maat"}</legend>
              <div>{maten.map((x) => <label key={x}><input type="radio" name="maat" value={x} disabled={!p.maten[x]} checked={maat === x} onChange={() => zetMaat(x)} /><span>{x}</span></label>)}</div></fieldset>
            <Maathulp maten={maten} kies={zetMaat} />
            <div className="koop"><button className="knop vol" disabled={op}>{op ? "Uitverkocht" : "In je tas"}</button><button type="button" className="rond rand" aria-pressed={bewaard} aria-label={bewaard ? "Niet meer bewaren" : "Bewaren"} onClick={() => w.wisselHart(slug)}><Icoon naam="hart" vol={bewaard} /></button></div>
            <p className="voorraad" role="status">{op ? "Bewaar dit stuk om het later terug te vinden." : maat ? (over <= 2 ? `Nog ${over} op voorraad in maat ${maat}` : `Maat ${maat} is op voorraad`) : ""}</p>
          </form>
          {p.tekst && <p className="intro">{p.tekst}</p>}
          <details open><summary>Stof en pasvorm</summary><dl>{p.stof && <div><dt>Stof</dt><dd>{p.stof}</dd></div>}{p.pasvorm && <div><dt>Pasvorm</dt><dd>{p.pasvorm}</dd></div>}<div><dt>Kleur</dt><dd>{p.kleur}</dd></div></dl></details>
          <details><summary>Verzenden en retour</summary><p>Verzenden kost {euro(VERZENDEN)}. Vanaf {euro(GRATIS_VANAF)} is het gratis, ook als je bij meerdere merken bestelt. Terugsturen kan binnen 30 dagen.</p></details>
          <details><summary>Over {m?.naam}</summary><p>{m?.verhaal || m?.kort} <Link className="link" href={`/modewinkel/merken/${p.merk}`}>Bekijk de collectie</Link></p></details>
        </div></div>
      </div>
      {look.length > 0 && <section className="deel"><LookKiezer looks={look} /></section>}
      {meer.length > 0 && <section className="deel"><div className="deel-kop"><h2>Past hierbij</h2></div><div className="raster">{meer.map((x) => <Kaart key={x.slug} p={x} />)}</div></section>}
      <Venster open={groot >= 0} dicht={() => zetGroot(-1)} naam={`${p.naam}, groot`} soort="vergroot">{groot >= 0 && <Vergroot p={p} begin={groot} dicht={() => zetGroot(-1)} />}</Venster>
    </>
  );
}

/** Foto schermvullend; beweeg of sleep om de stof van dichtbij te zien. */
function Vergroot({ p, begin, dicht }: { p: Product; begin: number; dicht: () => void }) {
  const [i, zetI] = useState(begin), [in_, zetIn] = useState(false), [punt, zetPunt] = useState("50% 50%");
  const richt = (e: React.PointerEvent | React.MouseEvent) => { const r = e.currentTarget.getBoundingClientRect(); zetPunt(`${Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100))}% ${Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100))}%`); };
  return (
    <>
      <Dicht klik={dicht} />
      <button type="button" className={in_ ? "vergroot-foto in" : "vergroot-foto"} aria-label={in_ ? "Uitzoomen" : "Inzoomen op de stof"} onPointerMove={(e) => { if (in_) richt(e); }} onClick={(e) => { richt(e); zetIn(!in_); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.fotos[i]} alt={`${p.naam}, foto ${i + 1}`} style={{ transformOrigin: punt }} width={1200} height={1500} /></button>
      {p.fotos.length > 1 && <div className="vergroot-rij">{p.fotos.map((f, j) => <button key={j} type="button" aria-label={`Foto ${j + 1}`} aria-pressed={i === j} onClick={() => { zetI(j); zetIn(false); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={klein(f)} alt="" width={64} height={80} /></button>)}</div>}
    </>
  );
}

function Maathulp({ maten, kies }: { maten: string[]; kies: (m: string) => void }) {
  const [open, zetOpen] = useState(false), [cm, zetCm] = useState(""), [ruim, zetRuim] = useState(false), broek = /^\d/.test(maten[0]);
  const tabel = maten.filter((m) => MAATTABEL[m]), n = +cm, geldig = n >= 60 && n <= 140, i = tabel.findIndex((m) => n <= MAATTABEL[m]), advies = !geldig || i < 0 ? "" : tabel[Math.min(tabel.length - 1, i + (ruim ? 1 : 0))];
  if (tabel.length < 2) return null;
  return (
    <div className="maathulp">
      <button type="button" className="link" aria-expanded={open} onClick={() => zetOpen(!open)}>Welke maat heb ik?</button>
      {open && <div>
        <label>{broek ? "Je taille in centimeters" : "Je borstomvang in centimeters"}<input type="number" inputMode="numeric" min={60} max={140} value={cm} onChange={(e) => zetCm(e.target.value)} placeholder={broek ? "82" : "98"} /></label>
        <label className="vink"><input type="checkbox" checked={ruim} onChange={(e) => zetRuim(e.target.checked)} />Ik draag het graag ruim</label>
        {geldig && (advies ? <p role="status">Jouw maat is <strong>{advies}</strong>. <button type="button" className="link" onClick={() => { kies(advies); zetOpen(false); }}>Kies deze maat</button></p> : <p role="status">Dit model wordt niet in jouw maat gemaakt.</p>)}
        <p className="klein">{broek ? "Meet op de plek waar je broek zit." : "Meet rond het breedste deel van je borst."}</p>
      </div>}
    </div>
  );
}
