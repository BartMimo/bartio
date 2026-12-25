"use client";
/// <reference types="react/canary" />
import Link from "next/link";
import { ViewTransition } from "react";
import { euro, klein, opMaat, voorraad, type Product } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";

export const stofStijl = (p: { tint: string }) => ({ "--stof": p.tint }) as React.CSSProperties;

/** Alles op deze kaart komt uit wat een maker zelf invult: één foto, een naam, een prijs en maten. */
export function Kaart({ p, groot = false, eerst = false }: { p: Product; groot?: boolean; eerst?: boolean }) {
  const w = useWinkel(), op = voorraad(p) === 0, bewaard = w.hart.includes(p.slug), laatste = voorraad(p) === 1;
  return (
    <article className={groot ? "kaart groot" : "kaart"} style={stofStijl(p)}>
      <div className="kaart-beeld">
        <Link href={`/modewinkel/product/${p.slug}`} aria-label={`${p.naam} bekijken`}>
          <ViewTransition name={`foto-${p.slug}`} share="morph" default="none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={groot ? p.fotos[0] : klein(p.fotos[0])} alt={p.naam} width={480} height={600} loading={eerst ? "eager" : "lazy"} decoding="async" />
          </ViewTransition>
        </Link>
        {(op || laatste) && <span className="strookje">{op ? "Uitverkocht" : "Laatste stuk"}</span>}
        {!op && <div className="snel"><span>In je mandje</span>{Object.keys(p.maten).sort(opMaat).map((m) => <button key={m} type="button" disabled={!p.maten[m]} aria-label={`${p.naam} in maat ${m} in je mandje`} onClick={() => w.inMand(p.slug, m)}>{m}</button>)}</div>}
      </div>
      <div className="kaart-tekst">
        <h3><Link href={`/modewinkel/product/${p.slug}`}>{p.naam}</Link></h3><span>{euro(p.prijs)}</span>
        <p><Link href={`/modewinkel/makers/${p.maker}`}>{w.maker(p.maker)?.naam}</Link></p>
        <button type="button" className="bewaar" aria-pressed={bewaard} onClick={() => w.wisselHart(p.slug)}>{bewaard ? "Bewaard" : "Bewaar"}</button>
      </div>
    </article>
  );
}
