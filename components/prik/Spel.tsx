"use client";
import Link from "next/link";
import { PRIJS, euro, series } from "@/lib/prik/series";
import type { Uitslag } from "@/lib/prik/wereld";
import { usePrik } from "./Doek";
import { InMandje } from "./Mandje";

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
