"use client";
import Link from "next/link";
import { euro } from "@/lib/prik/series";
import { Regels, useMandje } from "./Mandje";

/** Bewust geen nagemaakte kassa: hier staat eerlijk dat prik niet bestaat. */
export default function Afrekenen() {
  const { regels, totaal } = useMandje();
  return (
    <>
      <div className="einde"><h1>Verder dan dit komt je bal niet.</h1>
        <p className="groot">prik is een bedacht merk, dus je kunt hier niet betalen. Je krijgt geen tees en wij geen geld. In een echte winkel van Bartio kies je op deze plek je bank.</p>
        <div className="knoppen"><a className="knop" href="/#contact">Ook zo’n winkel?</a><Link className="link" href="/prik/winkel">Terug naar de winkel</Link></div></div>
      {regels.length > 0 && <div className="bon"><h2>Dit had je gekozen</h2><Regels /><p className="som"><span>Totaal</span><strong>{euro(totaal)}</strong></p></div>}
    </>
  );
}
