"use client";
import { useState } from "react";

const WEKEN = 46, getal = (n: number) => Math.round(n).toLocaleString("nl-NL");
type Schuif = { naam: string; waarde: number; zet: (n: number) => void; min: number; max: number; stap?: number; toon: string };

function Schuif({ naam, waarde, zet, min, max, stap = 1, toon }: Schuif) {
  return (
    <label className="schuif"><span>{naam}</span><output>{toon}</output>
      <input type="range" min={min} max={max} step={stap} value={waarde} aria-valuetext={toon} style={{ "--vol": `${((waarde - min) / (max - min)) * 100}%` } as React.CSSProperties} onChange={(e) => zet(+e.target.value)} />
    </label>
  );
}

export default function Rekenen() {
  const [mensen, zetMensen] = useState(4), [uren, zetUren] = useState(3), [loon, zetLoon] = useState(40), [deel, zetDeel] = useState(50);
  const jaarUren = mensen * uren * WEKEN, kosten = jaarUren * loon;
  return (
    <div className="reken">
      <div className="schuiven">
        <Schuif naam="Mensen die dit werk doen" waarde={mensen} zet={zetMensen} min={1} max={25} toon={String(mensen)} />
        <Schuif naam="Uren per persoon per week" waarde={uren} zet={zetUren} min={1} max={20} toon={`${uren} uur`} />
        <Schuif naam="Kosten per uur" waarde={loon} zet={zetLoon} min={25} max={90} stap={5} toon={`€ ${loon}`} />
        <Schuif naam="Stel dat dit deel wegvalt" waarde={deel} zet={zetDeel} min={10} max={80} stap={10} toon={`${deel}%`} />
      </div>
      <div className="uitkomst" aria-live="polite">
        <p>Dit werk kost je nu per jaar</p>
        <strong>€ {getal(kosten)}</strong>
        <p className="som">{mensen} × {uren} uur × {WEKEN} weken × € {loon}</p>
        <p>Valt {deel}% weg, dan komt er <b>{getal((jaarUren * deel) / 100)} uur</b> vrij. Dat is <b>€ {getal((kosten * deel) / 100)}</b> per jaar.</p>
        <p className="klein">Een rekensom met jouw getallen. Wat er bij jullie echt kan wegvallen, zoek ik uit in de scan. De kosten van de oplossing gaan er nog vanaf.</p>
      </div>
    </div>
  );
}
