"use client";
import Link from "next/link";
import { Erbij, useMandje } from "@/components/schenk/Mandje";
import { euro } from "@/lib/schenk/winkel";
import { doosPrijs, vindWijn, wijnen, type Wijn } from "@/lib/wals/wijnen";
import { useWals } from "./Doek";

export const flesRegel = (w: Wijn) => ({ id: w.id, naam: w.naam, sub: `${w.soort}, 75 cl`, prijs: w.prijs, foto: `/wijn/${w.id}.webp` });

export function Kiezen() {
  const { wereld, stand } = useWals(), w = wijnen[stand.toon];
  return (
    <div className="paneel zij alleen3d">
      <div className="wissel" key={w.id} aria-live="polite"><h2>{w.naam}</h2><p className="herkomst">{w.soort} uit {w.streek}, {w.land}</p><p>{w.zin}</p></div>
      <div className="knoppen"><Erbij regel={flesRegel(w)}>In mandje, {euro(w.prijs)}</Erbij><Link className="link" href={`/wijn/winkel/${w.id}`}>Meer over {w.naam}</Link></div>
      <div className="namen" role="group" aria-label="Kies een wijn">{wijnen.map((x, i) => <button key={x.id} aria-pressed={i === stand.toon} onClick={() => wereld.current?.toon(i)}>{x.naam}</button>)}</div>
    </div>
  );
}

export function Walsen() {
  const { wereld, stand } = useWals(), w = wijnen[stand.toon], aan = () => wereld.current?.wals(true), uit = () => wereld.current?.wals(false), n = stand.geuren;
  const [kop, tekst] = n >= 3 ? ["Ruik je het?", `Dit is ${w.naam}: ${w.geuren[0]}, ${w.geuren[1]} en ${w.geuren[2]}.`] : n ? ["Nog een rondje.", "Bij elke draai komt er meer geur los."] : ["Laat hem walsen.", "Draai je glas en de wijn geeft zijn geuren vrij."];
  return (
    <div className="paneel zij links walsen alleen3d">
      <div aria-live="polite" className="vastblok"><h2>{kop}</h2><p>{tekst}</p></div>
      <div className="meter" aria-hidden="true"><i style={{ transform: `scaleX(${stand.vaart})` }} /></div>
      <div className="knoppen"><button className="knop houd" onContextMenu={(e) => e.preventDefault()} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); aan(); }} onPointerUp={uit} onPointerCancel={uit} onBlur={uit}
        onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); aan(); } }} onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") uit(); }}>{stand.walst ? "En draaien" : "Houd vast en wals"}</button>
        <button className="link" onClick={() => wereld.current?.toon(stand.toon + 1)}>Andere wijn</button></div>
    </div>
  );
}

const telwoord = ["Vul je doos.", "Nog vijf.", "Nog vier.", "Halverwege.", "Nog twee.", "Nog één.", "Doos vol!"];
export function Doos() {
  const { wereld, stand } = useWals(), { erbij } = useMandje(), d = stand.doos, vol = d.length === 6, los = d.reduce((n, i) => n + vindWijn(i)!.prijs, 0);
  const vul = () => { const nog = wijnen.filter((w) => !d.includes(w.id)); for (let i = d.length, k = 0; i < 6; i++, k++) setTimeout(() => wereld.current?.bij((nog[k] ?? wijnen[k % 6]).id), k * 130); };
  const inMandje = () => { const soort = [...new Set(d)].map((i) => `${d.filter((x) => x === i).length}× ${vindWijn(i)!.naam}`).join(", "); erbij({ id: `doos-${[...d].sort().join("-")}`, naam: "Doos van zes", sub: soort, prijs: doosPrijs(d), foto: "/wijn/doos.webp", aantal: 1 }); };
  return (
    <div className="paneel zij doosvak alleen3d">
      <div aria-live="polite" className="vastblok"><h2>{telwoord[d.length]}</h2><p>{vol ? <>Samen {euro(doosPrijs(d))} in plaats van {euro(los)}.</> : <>Zes flessen, door elkaar als je wilt. Een volle doos is 10% goedkoper.</>}</p></div>
      <div className="flessen" role="group" aria-label="Zet een fles in de doos">{wijnen.map((w) => { const n = d.filter((x) => x === w.id).length; return <button key={w.id} disabled={vol} onClick={() => wereld.current?.bij(w.id)} aria-label={`${w.naam} erbij, ${n} in de doos`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/wijn/${w.id}.webp`} alt="" width={800} height={1000} /><span>{w.naam}</span>{n > 0 && <b key={n}>{n}</b>}</button>; })}</div>
      <div className="knoppen">{vol ? <button className="knop" onClick={inMandje}>In mandje, {euro(doosPrijs(d))}</button> : <button className="knop" onClick={vul}>{d.length ? "Vul de rest voor mij" : "Van elke wijn één"}</button>}<button className="link" disabled={!d.length} onClick={() => wereld.current?.uit()}>Leegmaken</button></div>
    </div>
  );
}
