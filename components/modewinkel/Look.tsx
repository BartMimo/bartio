"use client";
import Link from "next/link";
import { useState } from "react";
import { euro, klein, LOOKS, opMaat, type Look, type Product } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { Prijs } from "./Kaart";

/** Shop de look: tik op een kledingstuk op de foto, kies je maten en doe alles in één keer in je tas. */
export function LookKiezer({ looks = LOOKS }: { looks?: Look[] }) {
  const w = useWinkel(), [n, zetN] = useState(0), l = looks[n], [aan, zetAan] = useState(l.delen[0].slug), [maten, zetMaten] = useState<Record<string, string>>({}), [fout, zetFout] = useState(false);
  const ps = l.delen.map((d) => ({ d, p: w.product(d.slug) })).filter((x): x is { d: (typeof l.delen)[number]; p: Product } => !!x.p && !x.p.offline), gekozen = ps.filter(({ p }) => maten[p.slug]), som = (gekozen.length ? gekozen : ps).reduce((s, { p }) => s + p.prijs, 0);
  return (
    <div className="look">
      <div className="look-foto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={l.foto} src={l.foto} alt={`Look ${l.naam}: ${ps.map(({ p }) => p.naam).join(" en ")}`} width={1300} height={1625} loading="lazy" />
        {ps.map(({ d, p }) => <button key={p.slug} type="button" className="stip" aria-pressed={aan === p.slug} style={{ left: `${d.x}%`, top: `${d.y}%` }} onClick={() => zetAan(p.slug)} onPointerEnter={(e) => { if (e.pointerType === "mouse") zetAan(p.slug); }}><i /><span>{p.naam}</span></button>)}
      </div>
      <div className="look-tekst">
        <h2>{l.naam}</h2>
        {ps.map(({ p }) => (
          <div key={p.slug} className={aan === p.slug ? "look-stuk aan" : "look-stuk"} onPointerEnter={() => zetAan(p.slug)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <Link href={`/modewinkel/product/${p.slug}`} tabIndex={-1} aria-hidden="true"><img src={klein(p.fotos[0])} alt="" width={120} height={150} loading="lazy" /></Link>
            <div><p>{w.merk(p.merk)?.naam}</p><h3><Link href={`/modewinkel/product/${p.slug}`}>{p.naam}</Link></h3><Prijs p={p} />
              <div className="maatrij" role="group" aria-label={`Maat van ${p.naam}`}>{Object.keys(p.maten).sort(opMaat).map((m) => <button key={m} type="button" disabled={!p.maten[m]} aria-pressed={maten[p.slug] === m} onClick={() => { zetFout(false); zetMaten((o) => ({ ...o, [p.slug]: o[p.slug] === m ? "" : m })); }}>{m}</button>)}</div></div>
          </div>))}
        <button type="button" className="knop" onClick={() => { if (!gekozen.length) { zetFout(true); return; } w.lookInMand(gekozen.map(({ p }) => [p.slug, maten[p.slug]])); zetMaten({}); }}>{gekozen.length === 1 ? "Eén stuk in je tas" : gekozen.length ? "De hele look in je tas" : "In je tas"}, {euro(som)}</button>
        <p className="fouttekst" role="alert">{fout && "Kies van minstens één stuk je maat."}</p>
        {looks.length > 1 && <div className="look-kies" role="group" aria-label="Kies een look">{looks.map((x, i) => <button key={x.foto} type="button" aria-pressed={i === n} aria-label={x.naam} onClick={() => { zetN(i); zetAan(x.delen[0].slug); zetMaten({}); zetFout(false); }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={x.foto} alt="" width={72} height={90} loading="lazy" /></button>)}</div>}
      </div>
    </div>
  );
}
