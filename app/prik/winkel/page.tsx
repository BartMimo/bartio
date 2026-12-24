import type { Metadata } from "next";
import Link from "next/link";
import { InMandje } from "@/components/prik/Mandje";
import { PRIJS, euro, series } from "@/lib/prik/series";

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
      </ul>
    </main>
  );
}
