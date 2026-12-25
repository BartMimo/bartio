"use client";
/// <reference types="react/canary" />
import Link from "next/link";
import { useState, ViewTransition } from "react";
import { euro, MAATTABEL, opMaat, voorraad } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { Kaart, stofStijl } from "./Kaart";

const BREED: Record<string, number> = { XS: 62, S: 80, M: 100, L: 122, XL: 146 };

export function ProductPagina({ slug }: { slug: string }) {
  const w = useWinkel(), p = w.product(slug), [maat, zetMaat] = useState(""), [foto, zetFoto] = useState(0), [zoom, zetZoom] = useState(false), [punt, zetPunt] = useState("50% 50%"), [vraag, zetVraag] = useState(false);
  if (!p || p.offline) return <div className="leeg hoog">{w.klaar && <><h1>Dit stuk hangt er niet meer</h1><p>Het is verkocht of de maker heeft het weggehaald.</p><Link className="knop" href="/modewinkel/winkel">Naar de winkel</Link></>}</div>;
  const m = w.maker(p.maker), maten = Object.keys(p.maten).sort(opMaat), keuze = maat || (maten.length === 1 ? maten[0] : ""), op = voorraad(p) === 0, over = p.maten[keuze], bewaard = w.hart.includes(slug);
  const ander = w.producten.filter((x) => x.slug !== slug && x.maker === p.maker), meer = [...ander, ...w.producten.filter((x) => x.maker !== p.maker && x.soort === p.soort)].slice(0, 4);
  const richt = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); zetPunt(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); };
  return (
    <div style={stofStijl(p)}>
      <div className="product">
        <div className="product-beeld">
          <button type="button" className={zoom ? "loep in" : "loep"} aria-pressed={zoom} aria-label={zoom ? "Uitzoomen" : "Inzoomen op de stof"} onPointerMove={(e) => { if (zoom) richt(e); }} onClick={(e) => { if (!zoom && e.clientX) richt(e as unknown as React.PointerEvent); zetZoom(!zoom); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") zetZoom(false); }}>
            <ViewTransition name={`foto-${p.slug}`} share="morph" default="none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.fotos[foto] ?? p.fotos[0]} alt={`${p.naam} van ${m?.naam}`} width={960} height={1200} style={{ transformOrigin: punt }} fetchPriority="high" />
            </ViewTransition>
          </button>
          {p.fotos.length > 1 && <div className="duimen">{p.fotos.map((f, i) => <button type="button" key={i} aria-label={`Foto ${i + 1}`} aria-pressed={i === foto} onClick={() => { zetFoto(i); zetZoom(false); }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f} alt="" width={96} height={120} /></button>)}</div>}
        </div>
        <div className="product-tekst">
          <Link className="product-maker" href={`/modewinkel/makers/${p.maker}`}>{m?.naam}</Link>
          <h1>{p.naam}</h1><p className="prijs">{euro(p.prijs)}</p>
          {p.tekst && <p className="intro">{p.tekst}</p>}
          <form onSubmit={(e) => { e.preventDefault(); if (!keuze) { zetVraag(true); return; } w.inMand(p.slug, keuze); }}>
            {maten.length > 1 && <fieldset className={vraag && !keuze ? "maten fout" : "maten"}><legend>{vraag && !keuze ? "Kies eerst je maat" : "Maat"}</legend>
              <div>{maten.map((x) => <label key={x}><input type="radio" name="maat" value={x} disabled={!p.maten[x]} checked={keuze === x} onChange={() => zetMaat(x)} /><span style={{ fontVariationSettings: `"wdth" ${BREED[x] ?? 90}, "wght" 700` }}>{x}</span></label>)}</div></fieldset>}
            {maten.length > 1 && <Maathulp maten={maten} kies={zetMaat} />}
            <div className="koop"><button className="knop vol" disabled={op}>{op ? "Uitverkocht" : keuze ? `In je mandje, maat ${keuze}` : "In je mandje"}</button><button type="button" className="knop licht" aria-pressed={bewaard} onClick={() => w.wisselHart(slug)}>{bewaard ? "Bewaard" : "Bewaar"}</button></div>
            <p className="voorraad" role="status">{op ? "Bewaar dit stuk om het later terug te vinden." : keuze ? (over <= 2 ? `Nog ${over} in maat ${keuze}` : `Maat ${keuze} is op voorraad`) : ""}</p>
          </form>
          <dl className="weetjes">
            {p.stof && <div><dt>Stof</dt><dd>{p.stof}</dd></div>}
            {p.pasvorm && <div><dt>Pasvorm</dt><dd>{p.pasvorm}</dd></div>}
            <div><dt>Verzending</dt><dd>{m && m.verzend ? <>{euro(m.verzend)}, gratis vanaf {euro(m.gratisVanaf)}. {m.naam} verstuurt zelf vanuit {m.plaats}.</> : <>Gratis. {m?.naam} verstuurt zelf vanuit {m?.plaats}.</>}</dd></div>
            <div><dt>Ruilen</dt><dd>Binnen 14 dagen terugsturen naar de maker.</dd></div>
          </dl>
        </div>
      </div>
      {m && <section className="product-over"><div>{m.foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.foto} alt={`Bij ${m.naam}`} loading="lazy" />}</div><div><h2>{m.naam}</h2><p>{m.verhaal || m.kort}</p><Link className="knop licht" href={`/modewinkel/makers/${m.slug}`}>Alles van {m.naam}</Link></div></section>}
      {meer.length > 0 && <section className="deel"><div className="deel-kop"><h2>{ander.length >= 2 ? "Hangt ernaast" : "Lijkt hierop"}</h2></div><div className="raster">{meer.map((x) => <Kaart key={x.slug} p={x} />)}</div></section>}
    </div>
  );
}

function Maathulp({ maten, kies }: { maten: string[]; kies: (m: string) => void }) {
  const [open, zetOpen] = useState(false), [cm, zetCm] = useState(""), [ruim, zetRuim] = useState(false), broek = /^\d/.test(maten[0]);
  const tabel = maten.filter((m) => MAATTABEL[m]), n = +cm, geldig = n >= 60 && n <= 140, i = tabel.findIndex((m) => n <= MAATTABEL[m]), advies = !geldig || i < 0 ? "" : tabel[Math.min(tabel.length - 1, i + (ruim ? 1 : 0))];
  if (!tabel.length) return null;
  return (
    <div className="maathulp">
      <button type="button" className="link" aria-expanded={open} onClick={() => zetOpen(!open)}>Welke maat heb ik?</button>
      {open && <div>
        <label>{broek ? "Je taille in centimeters" : "Je borstomvang in centimeters"}<input type="number" inputMode="numeric" min={60} max={140} value={cm} onChange={(e) => zetCm(e.target.value)} placeholder={broek ? "82" : "98"} /></label>
        <label className="vink"><input type="checkbox" checked={ruim} onChange={(e) => zetRuim(e.target.checked)} />Ik draag het graag ruim</label>
        {geldig && (advies ? <p role="status">Neem maat <strong>{advies}</strong>. <button type="button" className="link" onClick={() => { kies(advies); zetOpen(false); }}>Kies deze maat</button></p> : <p role="status">Dit model wordt niet in jouw maat gemaakt.</p>)}
        <p className="klein">{broek ? "Meet op de plek waar je broek zit." : "Meet rond het breedste deel van je borst."}</p>
      </div>}
    </div>
  );
}
