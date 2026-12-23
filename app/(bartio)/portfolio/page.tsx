import type { Metadata } from "next";
import Link from "next/link";
import { Begin, Contact, Reis, Scene, stap } from "@/components/Reis";
import { werk } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Werk",
  description: "Apps, websites en webshops die Bart van Gemert heeft ontworpen en gebouwd, zoals Trico, Kortio en Social Steps.",
  alternates: { canonical: "https://www.bartio.nl/portfolio" },
};

export default function Portfolio() {
  return (
    <Reis>
      <Begin woord="Werk" kop="Dit heb ik gemaakt">
        <p>Drie eigen apps die in de winkels staan, en websites en webshops. Sleep aan de apparaten om ze te draaien.</p>
      </Begin>
      {werk.map((w) => (
        <Scene key={w.slug} fase={w.fase} rechts={w.fase === "trico" || w.fase === "steps" || w.fase === "huis"} beeld={w.stil} alt={`${w.titel} in beeld`} breed={w.stil.startsWith("site")}>
          <div className="stap" {...stap()}>
            <h2>{w.titel}</h2>
            <p>{w.kort}</p>
            <div className="meer">
              <Link className="link" href={`/portfolio/${w.slug}`}>Meer over {w.titel}</Link>
              {w.link && <a className="link" href={w.link}>Naar de website</a>}
            </div>
          </div>
        </Scene>
      ))}
      <Contact kop="Staat jouw naam hier straks tussen?" />
    </Reis>
  );
}
