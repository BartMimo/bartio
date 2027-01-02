"use client";
import { useEffect, useRef, useState } from "react";

// Verzonnen leveranciers en bedragen. De drie fouten: omgedraaide cijfers, dubbele factuur, ander rekeningnummer.
const rijen: { wie: string; nr: string; besteld: string; factuur: string; rek: string; fout?: string }[] = [
  { wie: "Van Boven Techniek", nr: "2611", besteld: "1.240,00", factuur: "1.240,00", rek: "4417" },
  { wie: "Plank & Zoon", nr: "0873", besteld: "386,50", factuur: "386,50", rek: "2090" },
  { wie: "Poets en Co", nr: "5521", besteld: "640,00", factuur: "640,00", rek: "7738" },
  { wie: "Dozenhuis", nr: "1904", besteld: "1.172,80", factuur: "1.712,80", rek: "3356", fout: "Twee cijfers omgedraaid. Je betaalt € 540 te veel." },
  { wie: "Van Boven Techniek", nr: "2619", besteld: "890,00", factuur: "890,00", rek: "4417" },
  { wie: "Nietje Kantoor", nr: "3308", besteld: "214,95", factuur: "214,95", rek: "6102" },
  { wie: "Plank & Zoon", nr: "0873", besteld: "386,50", factuur: "386,50", rek: "2090", fout: "Factuur 0873 staat er al. Je betaalt hem dubbel." },
  { wie: "Drukkerij De Letter", nr: "7745", besteld: "455,00", factuur: "455,00", rek: "1284" },
  { wie: "Poets en Co", nr: "5534", besteld: "640,00", factuur: "640,00", rek: "7783", fout: "Ander rekeningnummer dan op factuur 5521. Eerst bellen." },
  { wie: "Dozenhuis", nr: "1911", besteld: "598,20", factuur: "598,20", rek: "3356" },
];
const totaal = rijen.filter((r) => r.fout).length;

export default function Zoekfout() {
  const [open, zetOpen] = useState<number[]>([]), [lijn, zetLijn] = useState(-1), [hulp, zetHulp] = useState(false);
  const klok = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(klok.current), []);
  const gevonden = open.filter((i) => rijen[i].fout).length, klaar = gevonden === totaal;
  const loop = () => {
    clearInterval(klok.current); zetHulp(true); zetOpen([]); let i = 0; zetLijn(0);
    klok.current = setInterval(() => {
      if (rijen[i].fout) { const k = i; zetOpen((o) => [...o, k]); }
      if (++i >= rijen.length) { clearInterval(klok.current); zetLijn(-1); } else zetLijn(i);
    }, 130);
  };
  const opnieuw = () => { clearInterval(klok.current); zetOpen([]); zetLijn(-1); zetHulp(false); };
  const tekst = lijn >= 0 ? "Bezig met nakijken…" : klaar ? (hulp ? "Alle drie gevonden. Nu beslis jij wat ermee gebeurt." : "Alle drie gevonden. Goed gezien!") : `${gevonden} van de ${totaal} gevonden`;
  return (
    <div className="zoek">
      <div className="vel facturen">
        <div className="frij fkop" aria-hidden="true"><span>Leverancier</span><span>Factuur</span><span>Besteld</span><span>Gefactureerd</span><span>Rekening</span></div>
        <ul>
          {rijen.map((r, i) => {
            const aan = open.includes(i);
            return (
              <li key={i} className={`${aan ? (r.fout ? "fout" : "goed") : ""}${lijn === i ? " kijkt" : ""}`}>
                <button type="button" className="frij" aria-pressed={aan} disabled={lijn >= 0} onClick={() => !aan && zetOpen([...open, i])}>
                  <span>{r.wie}</span><span data-k="Factuur">{r.nr}</span><span data-k="Besteld">€ {r.besteld}</span><span data-k="Gefactureerd">€ {r.factuur}</span><span data-k="Rekening">…{r.rek}</span>
                </button>
                <p className="uitslag">{aan && <span>{r.fout ?? "Deze klopt."}</span>}</p>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="zoek-zij">
        <p className="stand" role="status">{tekst}</p>
        {klaar && lijn < 0 ? <button type="button" className="knop" onClick={opnieuw}>Opnieuw proberen</button> : <button type="button" className="knop" onClick={loop} disabled={lijn >= 0}>Laat de computer zoeken</button>}
        <p>Tien facturen lukt nog wel. Bij driehonderd per maand kijkt bijna niemand meer elk rekeningnummer na.</p>
        <p className="klein">Dit is een nagebouwd voorbeeld met verzonnen bedrijven en vaste regels. In het echt leest AI ook de factuur zelf, en gaat elke afwijking naar een medewerker.</p>
      </div>
    </div>
  );
}
