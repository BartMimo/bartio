"use client";
import { useEffect, useState } from "react";
import { heleNaam, smaken } from "@/lib/twistea/smaken";
import { useThee } from "./Doek";

function Teller({ minuten }: { minuten: number }) {
  // De drie of vier minuten gaan versneld, gelijk met de kleur in het glas.
  const [s, zet] = useState(minuten * 60);
  useEffect(() => { const t0 = performance.now(); const h = setInterval(() => zet(Math.max(0, Math.round(minuten * 60 * (1 - (performance.now() - t0) / 3300)))), 50); return () => clearInterval(h); }, [minuten]);
  return <span className="teller">{Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}</span>;
}

/** Zes smaken op één scherm: tik een kleur aan of veeg de Display rond. */
export function Kiezer() {
  const { wereld, toon } = useThee();
  return (
    <div className="stap kiezer" data-van="0" data-tot="1.01">
      <div className="stalen" role="group" aria-label="Kies een smaak">
        {smaken.map((x, i) => <button key={x.id} aria-pressed={i === toon} aria-label={heleNaam(x)} title={heleNaam(x)} style={{ background: x.koker }} onClick={() => wereld.current?.toon(i)}><i style={{ background: x.kamer }} /></button>)}
      </div>
      <p>Tik een smaak aan of draai de Display rond.</p>
    </div>
  );
}

export function Kopje() {
  const { wereld, kopje, smaak } = useThee(), s = smaken[smaak], w = () => wereld.current;
  const tekst: Record<typeof kopje, [string, React.ReactNode]> = {
    klaar: ["Zet een kopje", "Kies een smaak en draai aan de knop. Dat kan ook op de Display zelf."],
    draait: ["Daar komt de thee", "Eén hele draai, en het bakje vangt alles op."],
    dosis: ["Genoeg voor één kop", "De thee ligt in het bakje. Nu nog heet water."],
    schenkt: [`Water van ${s.graden} °C`, "Het bakje gaat leeg in het zeefje en het water kan erbij."],
    trekt: [`${s.minuten} minuten laten trekken`, <>Hier gaat het wat sneller: <Teller minuten={s.minuten} /></>],
    drink: ["Je thee is klaar", `${heleNaam(s)}, ${s.minuten} minuten getrokken op ${s.graden} °C.`],
  };
  const [kop, uitleg] = tekst[kopje];
  return (
    <div className="stap proef" data-van="0" data-tot="1">
      <div aria-live="polite"><h2 key={kop}>{kop}</h2><p>{uitleg}</p></div>
      <div className="knoppen">
        {(kopje === "klaar" || kopje === "draait") && <button className="knop" disabled={kopje === "draait"} onClick={() => w()?.draai()}>Draai aan de knop</button>}
        {(kopje === "dosis" || kopje === "schenkt" || kopje === "trekt") && <button className="knop" disabled={kopje !== "dosis"} onClick={() => w()?.water()}>Schenk water op</button>}
        {kopje === "drink" && <><button className="knop" onClick={() => w()?.opnieuw()}>Nog een kopje</button><a className="link" href={s.url}>{s.knop}</a></>}
      </div>
      <div className="stalen" role="group" aria-label="Kies een smaak">
        {smaken.map((x, i) => <button key={x.id} aria-pressed={i === smaak} aria-label={heleNaam(x)} style={{ background: x.koker }} onClick={() => w()?.kies(i)}><i style={{ background: x.kamer }} /></button>)}
        <span>{heleNaam(s)}</span>
      </div>
    </div>
  );
}

export function Samenstellen() {
  const { wereld, keus } = useThee(), w = () => wereld.current, n = keus.filter((k) => k !== null).length;
  return (
    <div className="stap stel" data-van="0" data-tot="1">
      <h2>{n === 6 ? "Zo staat hij straks bij jou" : "Stel je eigen Display samen"}</h2>
      <p aria-live="polite">{n === 0 ? "Kies zes smaken. Dezelfde smaak mag vaker." : n < 6 ? `Nog ${6 - n} ${6 - n === 1 ? "plek" : "plekken"} vrij.` : "Je Display is vol. Tik een smaak weg om te ruilen."}</p>
      <div className="smaakknoppen">
        {smaken.map((x, i) => { const hier = keus.filter((k) => k === i).length;
          return <button key={x.id} disabled={n === 6 && !hier} onClick={() => (n === 6 ? w()?.haal(keus.lastIndexOf(i)) : w()?.leg(i))} aria-label={`${heleNaam(x)}, ${hier} keer gekozen`}>
            <i style={{ background: x.koker }}>{hier > 0 && <b key={hier}>{hier}</b>}</i>{heleNaam(x)}
          </button>; })}
      </div>
      <div className="knoppen">
        {n === 6 ? <a className="knop" href="https://www.twistea.nl/products/twistea-display">Bekijk de Display</a> : <button className="knop" onClick={() => w()?.verras()}>Verras me</button>}
        {n > 0 && <button className="link" onClick={() => w()?.leeg()}>Begin opnieuw</button>}
      </div>
    </div>
  );
}
