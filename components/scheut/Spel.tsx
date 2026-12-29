"use client";
import Link from "next/link";
import { Erbij } from "@/components/schenk/Mandje";
import { euro } from "@/lib/schenk/winkel";
import { olien, prijsVan, type Olie } from "@/lib/scheut/olien";
import { useScheut } from "./Doek";

export const regelVan = (o: Olie, maat = "500", naam = "500 ml") => ({ id: `${o.id}-${maat}`, naam: o.naam, sub: naam, prijs: prijsVan(o, maat), foto: `/olijfolie/${o.id}.webp` });

export function Kiezen() {
  const { wereld, stand } = useScheut(), o = olien[stand.toon];
  return (
    <div className="paneel zij alleen3d">
      <div className="wissel" key={o.id} aria-live="polite"><h2>{o.naam}</h2><p>{o.zin}</p></div>
      <div className="knoppen"><Erbij regel={regelVan(o)}>In mandje, {euro(o.prijs)}</Erbij><Link className="link" href={`/olijfolie/winkel/${o.id}`}>Meer over {o.naam}</Link></div>
      <div className="namen" role="group" aria-label="Kies een olie">{olien.map((x, i) => <button key={x.id} aria-pressed={i === stand.toon} style={{ "--a": x.a, "--b": x.b } as React.CSSProperties} onClick={() => wereld.current?.toon(i)}>{x.naam}</button>)}</div>
    </div>
  );
}

const oordeel = (ml: number): [string, string] =>
  ml < 1 ? ["Zeg maar ho.", "Houd de knop vast en laat los als het genoeg is."]
  : ml < 8 ? ["Een drup.", "Ben je op dieet, of was dit per ongeluk?"]
  : ml < 20 ? ["Een scheutje.", "Netjes. Zo doen ze het in kookboeken."]
  : ml < 45 ? ["Een scheut!", "Precies goed. Daar zijn we naar genoemd."]
  : ml < 90 ? ["Een plens.", "Jij snapt het. Haal er brood bij."]
  : ["Oké. Soep.", "Pak een lepel, dan zeggen wij niks."];
export function Schenken() {
  const { wereld, stand } = useScheut(), [kop, tekst] = stand.schenkt ? ["En ho?", "Laat los als het genoeg is."] : oordeel(stand.ml), aan = () => wereld.current?.schenk(true), uit = () => wereld.current?.schenk(false);
  return (
    <div className="paneel zij schenken alleen3d">
      <div aria-live="polite"><h2>{kop}</h2><p>{tekst}</p></div>
      <p className="ml"><strong>{stand.ml}</strong> ml <span>{stand.ml < 4 ? "" : `ongeveer ${Math.max(0.5, Math.round((stand.ml / 15) * 2) / 2).toString().replace(".", ",")} eetlepel${stand.ml > 18 ? "s" : ""}`}</span></p>
      <div className="knoppen"><button className="knop houd" onContextMenu={(e) => e.preventDefault()} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); aan(); }} onPointerUp={uit} onPointerCancel={uit} onBlur={uit}
        onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); aan(); } }} onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") uit(); }}>{stand.schenkt ? "Ho!" : "Schenk"}</button>
        <button className="link" disabled={stand.ml < 1} onClick={() => wereld.current?.schoon()}>Schoon bord</button></div>
    </div>
  );
}
