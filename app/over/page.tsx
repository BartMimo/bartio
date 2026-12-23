import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Over Bart van Gemert",
  description: "Bartio is de eenmanszaak van Bart van Gemert. Je werkt rechtstreeks met degene die je website, webshop of app ontwerpt en bouwt.",
  alternates: { canonical: "https://www.bartio.nl/over" },
};

export default function Over() {
  return (
    <div className="blad">
      <h1>Bartio, dat ben ik</h1>
      <p className="inleiding">Ik ben Bart van Gemert. Ik ontwerp en bouw websites, webshops en apps, en ik ben ook degene die je mail beantwoordt.</p>
      <div className="lees">
        <h2>Waarom ik dit doe</h2>
        <p>Veel sites en apps zien er goed uit maar werken onhandig, of ze werken prima en niemand wil ernaar kijken. Ik wil dat allebei klopt. Daarom doe ik het ontwerp en de techniek zelf.</p>
        <h2>Hoe we samenwerken</h2>
        <p>We beginnen met een gesprek: wat wil je bereiken, voor wie is het en wanneer moet het klaar zijn? Daarna zie je snel een eerste versie. Die gebruik je zelf, je zegt wat er anders moet en ik pas het aan.</p>
        <p>Na de lancering blijf ik bereikbaar. Je hoeft je verhaal niet opnieuw te vertellen aan iemand anders.</p>
        <h2>Mijn eigen apps</h2>
        <p>Kortio, Trico en Social Steps heb ik zelf bedacht en gebouwd. Zo ervaar ik elke dag wat er komt kijken bij een product dat echt gebruikt wordt: updates, vragen van gebruikers en de regels van de winkels.</p>
        <p><Link className="knop" href="/#contact">Vertel over je project</Link></p>
      </div>
    </div>
  );
}
