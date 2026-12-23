import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { werk } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Werk",
  description: "Apps, websites en webshops die Bart van Gemert heeft ontworpen en gebouwd, zoals Trico, Kortio en Social Steps.",
  alternates: { canonical: "https://www.bartio.nl/portfolio" },
};

export default function Portfolio() {
  return (
    <div className="blad">
      <h1>Dit heb ik gemaakt</h1>
      <p className="inleiding">Drie eigen apps die in de winkels staan, en websites en webshops.</p>
      <ul className="werk">
        {werk.map((w, i) => (
          <li key={w.slug}>
            <Link href={`/portfolio/${w.slug}`}>
              <Image src={w.beeld} alt={`Voorpagina van ${w.titel}`} width={2560} height={1600} sizes={i ? "(max-width:760px) 100vw, 50vw" : "100vw"} priority={!i} />
              <h2>{w.titel}</h2>
              <p>{w.kort}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
