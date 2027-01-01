"use client";
import { Erbij } from "@/components/schenk/Mandje";
import { PRIJS, TEGELS, bad, liters, regel, vultijd } from "@/lib/poedel/badjes";
import { euro } from "@/lib/schenk/winkel";
import { usePoedel } from "./Doek";

export const InMandje = () => <Erbij regel={regel}>In mandje, {euro(PRIJS)}</Erbij>;

/** Een knop die je vasthoudt, met muis, vinger of spatiebalk. */
function Houd({ aan, uit, children }: { aan(): void; uit(): void; children: React.ReactNode }) {
  return <button className="knop houd" onContextMenu={(e) => e.preventDefault()} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); aan(); }} onPointerUp={uit} onPointerCancel={uit} onBlur={uit}
    onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); aan(); } }} onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") uit(); }}>{children}</button>;
}

export function Pompen() {
  const { wereld, stand } = usePoedel(), d = stand.druk;
  const [kop, tekst] = d < 3 ? ["Drie lagen. Drie ventielen.", "Tien uur, het gras is nog nat. Houd de knop vast en pomp hem op, van onder naar boven."] : d < 40 ? ["De onderste laag staat.", "Elke laag heeft een eigen ventiel, dus je doet ze één voor één."] : d < 75 ? ["Halverwege.", "Nu niet stoppen, er kijken kinderen."] : d < 99 ? ["Nog een paar keer.", "De blauwe rand is het laatst aan de beurt."] : ["Strak.", "Dopjes dicht. Nu mag er water in."];
  return (
    <div className="paneel zij links meet alleen3d">
      <div className="zegt" aria-live="polite"><h2>{kop}</h2><p>{tekst}</p></div>
      <p className="stand"><strong>{d}</strong> % lucht</p>
      <div className="knoppen">{d < 99 ? <Houd aan={() => wereld.current?.pomp(true)} uit={() => wereld.current?.pomp(false)}>Pomp</Houd> : <a className="knop" href="#maat">Bekijk de maat</a>}<button className="link" disabled={d < 5} onClick={() => wereld.current?.leeg()}>Laat leeglopen</button></div>
    </div>
  );
}

const MATEN: [string, number, string, string][] = [
  ["Lang", bad.b, `${bad.b} cm lang`, `Buiten gemeten. Dat zijn ruim ${Math.floor(bad.b / 30)} terrastegels van 30 cm.`],
  ["Breed", bad.d, `${bad.d} cm breed`, `Bijna ${TEGELS[1]} tegels. Houd rondom een stukje vrij om in te stappen.`],
  ["Hoog", bad.hoog, `${bad.hoog} cm hoog`, "Drie lagen op elkaar. Een volwassene stapt eroverheen, een peuter heeft hulp nodig."],
];
export function Maten() {
  const { wereld, stand } = usePoedel(), m = MATEN[stand.toon];
  return (
    <div className="paneel zij alleen3d">
      <div className="wissel" key={m[0]} aria-live="polite"><h2>{m[2]}</h2><p>{m[3]}</p></div>
      <div className="namen" role="group" aria-label="Bekijk een maat">{MATEN.map((x, i) => <button key={x[0]} aria-pressed={i === stand.toon} onClick={() => wereld.current?.toon(i)}><b>{x[0]}</b><span>{x[1]} cm</span></button>)}</div>
      <div className="knoppen"><InMandje /><a className="link" href="/poedel/bestellen#past">Past hij bij jou?</a></div>
    </div>
  );
}

const VOL = liters(bad);
export function Vullen() {
  const { wereld, stand } = usePoedel(), l = stand.liter, vol = l >= VOL;
  const [kop, tekst] = vol ? ["Vol.", `Bij 15 liter per minuut duurt dit ongeveer ${vultijd(VOL)}. Hier iets korter.`] : l < 100 ? ["Kraan open.", "De eend ligt nog op de bodem. Help hem even."] : l < 620 ? ["Hij drijft.", "Nu komt het koude stuk. Wie gaat er eerst?"] : ["Nog een klein beetje.", "Laat een randje over, dan golft er minder op je terras."];
  return (
    <div className="paneel zij links meet alleen3d">
      <div className="zegt" aria-live="polite"><h2>{kop}</h2><p>{tekst}</p></div>
      <p className="stand"><strong>{l}</strong> van ongeveer {VOL} liter</p>
      <div className="knoppen"><button className="knop houd" disabled={vol} aria-pressed={stand.stroomt} onClick={() => wereld.current?.kraan(!stand.stroomt)}>{stand.stroomt ? "Kraan dicht" : "Kraan open"}</button><button className="link" disabled={l < 5} onClick={() => wereld.current?.leegWater()}>Laat leeglopen</button></div>
    </div>
  );
}
export const Lampjes = () => { const { wereld, stand } = usePoedel(); return <button className="link alleen3d" aria-pressed={stand.lamp} onClick={() => wereld.current?.lampjes()}>{stand.lamp ? "Lampjes uit" : "Lampjes aan"}</button>; };
export const Nogeens = () => { const { wereld } = usePoedel(); return <button className="link alleen3d" onClick={() => wereld.current?.bommetje()}>Nog een bommetje</button>; };
