"use client";
/// <reference types="react/canary" />
import Link from "next/link";
import { ViewTransition } from "react";
import { euro, klein, opMaat, voorraad, type Product } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { Icoon } from "./Beeldmerk";

export const Prijs = ({ p }: { p: Pick<Product, "prijs" | "was"> }) => (p.was ? <span className="prijs"><ins><span className="weg">Nu </span>{euro(p.prijs)}</ins> <del><span className="weg">Was </span>{euro(p.was)}</del></span> : <span className="prijs">{euro(p.prijs)}</span>);

/** Alles op deze kaart komt uit wat een merk zelf aanlevert: foto's, een naam, een prijs en maten. */
export function Kaart({ p, groot = false, eerst = false }: { p: Product; groot?: boolean; eerst?: boolean }) {
  const w = useWinkel(), op = voorraad(p) === 0, bewaard = w.hart.includes(p.slug), adres = `/modewinkel/product/${p.slug}`;
  return (
    <article className={groot ? "kaart groot" : "kaart"}>
      <div className="kaart-beeld" style={{ background: p.rand }}>
        <Link href={adres} tabIndex={-1} aria-hidden="true">
          <ViewTransition name={`foto-${p.slug}`} share="morph" default="none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={groot ? p.fotos[0] : klein(p.fotos[0])} alt="" width={560} height={700} loading={eerst ? "eager" : "lazy"} decoding="async" />
          </ViewTransition>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {p.fotos[1] && <img className="tweede" src={groot ? p.fotos[1] : klein(p.fotos[1])} alt="" width={560} height={700} loading="lazy" decoding="async" />}
        </Link>
        {op ? <span className="strook">Uitverkocht</span> : p.was && <span className="strook sale">-{Math.round((1 - p.prijs / p.was) * 100)}%</span>}
        <button type="button" className="bewaar" aria-pressed={bewaard} aria-label={`${p.naam} ${bewaard ? "niet meer bewaren" : "bewaren"}`} onClick={() => w.wisselHart(p.slug)}><Icoon naam="hart" vol={bewaard} /></button>
        {!op && <div className="snel" role="group" aria-label={`${p.naam} direct in je tas`}>{Object.keys(p.maten).sort(opMaat).map((m) => <button key={m} type="button" disabled={!p.maten[m]} aria-label={`Maat ${m} in je tas`} onClick={() => w.inMand(p.slug, m)}>{m}</button>)}</div>}
      </div>
      <div className="kaart-tekst"><p>{w.merk(p.merk)?.naam}</p><h3><Link href={adres}>{p.naam}</Link></h3><Prijs p={p} /></div>
    </article>
  );
}
