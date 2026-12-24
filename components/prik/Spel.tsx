"use client";
import Link from "next/link";
import { useState } from "react";
import { MIXPRIJS, PRIJS, euro, series } from "@/lib/prik/series";
import type { Uitslag } from "@/lib/prik/wereld";
import { usePrik } from "./Doek";
import { InMandje, useMandje } from "./Mandje";

/** Een serie als knop: een klein teetje van echt beeld, met de naam erbij voor wie niet kan zien. */
const Teeknop = ({ i, ...rest }: { i: number } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  // eslint-disable-next-line @next/next/no-img-element
  <button className="teeknop" {...rest}><img src={`/prik/${series[i].id}-los.webp`} alt="" width={80} height={160} /></button>
);

export function Series() {
  const { wereld, toon } = usePrik(), s = series[toon];
  return (
    <div className="stap series-stap" data-van="0" data-tot="1.01">
      <div className="serie" aria-live="polite" key={s.id}><h2>{s.naam}</h2><p>{s.zin}</p></div>
      <div className="knoppen"><InMandje id={s.id} klein /><span className="prijs">{euro(PRIJS)}</span><Link className="link" href={`/prik/winkel/${s.id}`}>Bekijk het doosje</Link></div>
      <div className="teeknoppen" role="group" aria-label="Kies een serie">{series.map((x, i) => <Teeknop key={x.id} i={i} aria-label={x.naam} aria-pressed={i === toon} onClick={() => wereld.current?.toon(i)} />)}</div>
    </div>
  );
}

const uitslagen: Record<Uitslag["soort"], [string, string]> = {
  rol: ["Een rollertje.", "Telt gewoon als slag. Je tee vloog verder."],
  water: ["Plons.", "Je bal is voor de eenden. Je tee ligt hier gewoon nog."],
  kort: ["Net te kort.", "Noem het een lay-up, dan was het de bedoeling."],
  green: ["Op de green!", "In één klap op een par 4. Jammer dat niemand keek."],
  albatros: ["Albatros!", "In één keer erin op een par 4. Rondje voor de hele baan."],
  ver: ["Veel te ver.", "Die bal zie je nooit meer terug. De tee wel."],
};
export function Slaan() {
  const { wereld, slag, uitslag } = usePrik(), w = () => wereld.current, uit = slag === "uit" && uitslag;
  const neer = () => w()?.laad(), op = () => w()?.los();
  return (
    <div className="stap slaan" data-van="0.66" data-tot="1">
      <div aria-live="polite">{uit ? <div key={uitslag.meters + uitslag.soort}><h2>{uitslagen[uitslag.soort][0]}</h2><p><strong>{uitslag.meters} meter.</strong> {uitslagen[uitslag.soort][1]}</p></div> : <div><h2>{slag === "vliegt" ? "Fore!" : "En rammen."}</h2><p>Par 4, 240 meter tot de vlag. Houd de knop vast en laat los in het rode vak.</p></div>}</div>
      <div className="meter" aria-hidden="true"><i /><b /></div>
      <div className="knoppen">
        {uit ? <><button className="knop" key="weer" onClick={() => w()?.opnieuw()}>Sla nog een keer</button></>
          : <button className="knop houd" key="houd" disabled={slag !== "klaar" && slag !== "laadt"} onContextMenu={(e) => e.preventDefault()}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); neer(); }} onPointerUp={op} onPointerCancel={op} onBlur={op}
              onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); neer(); } }} onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") op(); }}>{slag === "laadt" ? "Laat los!" : slag === "vliegt" ? "Daar gaat hij" : "Houd vast"}</button>}
      </div>
    </div>
  );
}

export function EigenDoos() {
  const { wereld, keus, dicht } = usePrik(), { erbij } = useMandje(), [naam, zetNaam] = useState(""), w = () => wereld.current, n = keus.length, vol = n === 4;
  return (
    <div className="stap eigen" data-van="0" data-tot="1">
      <h2>{vol && dicht ? "Dicht. Klaar. Van jou." : "Maak je eigen doosje."}</h2>
      <p aria-live="polite">{n === 0 ? "Kies vier keer drie tees. Dezelfde serie mag vaker." : vol ? "Je doosje is vol. Zet je naam erop." : `Nog ${4 - n} keer kiezen.`}</p>
      <div className="teeknoppen" role="group" aria-label="Kies tees voor je doosje">{series.map((x, i) => { const hier = keus.filter((k) => k === i).length; return <span key={x.id} className="telt"><Teeknop i={i} disabled={vol && !hier} aria-label={vol ? `${x.naam} eruit halen` : `Drie keer ${x.naam} erbij`} onClick={() => (vol ? w()?.haal(keus.lastIndexOf(i)) : w()?.leg(i))} />{hier > 0 && <b key={hier}>{hier * 3}</b>}</span>; })}</div>
      <label className="naam"><span>Naam op het doosje</span><input value={naam} maxLength={14} placeholder="Bijvoorbeeld Joost" autoComplete="off" spellCheck={false} onChange={(e) => { zetNaam(e.target.value); w()?.naam(e.target.value.trim()); }} /></label>
      <div className="knoppen">
        {vol ? <button className="knop" onClick={() => erbij({ id: "mix", aantal: 1, keus: [...keus], naam: naam.trim() || undefined })}>In mandje, {euro(MIXPRIJS)}</button> : <button className="knop" onClick={() => w()?.verras()}>Verras me</button>}
        {n > 0 && <button className="link" onClick={() => w()?.leeg()}>Begin opnieuw</button>}
      </div>
    </div>
  );
}
