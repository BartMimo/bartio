import type { Metadata } from "next";
import Link from "next/link";
import { InMandje } from "@/components/prik/Mandje";
import { MIXPRIJS, PRIJS, euro, series } from "@/lib/prik/series";

export const metadata: Metadata = { title: "Winkel" };

export default function Winkel() {
  return (
    <main className="winkel">
      <h1>Kies je doosje.</h1>
      <ul className="vakken">
        {series.map((s) => (
          <li key={s.id} style={{ background: s.kamer }}>
            <Link href={`/prik/winkel/${s.id}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/prik/${s.id}.webp`} alt={`Schuifdoosje ${s.naam} met losse tees`} width={1000} height={1000} /><h2>{s.naam}</h2>
            </Link>
            <div><span className="prijs">{euro(PRIJS)}</span><InMandje id={s.id} klein /></div>
          </li>
        ))}
        <li className="breed" style={{ background: "#ffe3b8" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <a href="/prik#doos"><img src="/prik/mix.webp" alt="Schuifdoosje met een eigen mix van tees" width={1000} height={1000} /></a>
          <div><h2>Kun je niet kiezen?</h2><p>Meng vier series in één doosje en zet je naam erop. {euro(MIXPRIJS)}.</p><a className="knop" href="/prik#doos">Maak je eigen doosje</a></div>
        </li>
      </ul>
    </main>
  );
}
