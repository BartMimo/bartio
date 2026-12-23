import type { Metadata } from "next";
import Link from "next/link";
import { Begin, Contact, Keuze, Reis, Scene, stap } from "@/components/Reis";

export const metadata: Metadata = {
  title: "Over Bart van Gemert",
  description: "Bartio is de eenmanszaak van Bart van Gemert. Je werkt rechtstreeks met degene die je website, webshop of app ontwerpt en bouwt.",
  alternates: { canonical: "https://www.bartio.nl/over" },
};

export default function Over() {
  return (
    <Reis>
      <Begin woord="Bart" kop="Bartio, dat ben ik">
        <p>Ik ben Bart van Gemert. Ik ontwerp en bouw websites, webshops en apps, en ik ben ook degene die je mail beantwoordt.</p>
      </Begin>
      <section data-fase="over" className="over">
        <div data-tekst className="lees">
          <h2>Mooi en handig, allebei</h2>
          <p>Veel sites en apps zien er goed uit maar werken onhandig. Of ze werken prima en niemand wil ernaar kijken. Ik wil dat allebei klopt. Daarom doe ik het ontwerp en de techniek zelf.</p>
        </div>
      </section>
      <Scene fase="lagen" data-samen="" speel="0.1:1.5:2.6,0.36:1:3,1:2.4" beeld="steps-dashboard" alt="Dashboard van Social Steps">
        <Keuze kop="Zo werken we samen" items={[
          ["We beginnen met losse stukken", "Eerst een gesprek: wat wil je bereiken, voor wie is het en wanneer moet het klaar zijn?"],
          ["Je ziet snel iets dat werkt", "Je gebruikt de eerste versie zelf. Jij zegt wat er anders moet en ik pas het aan."],
          ["En dan klopt het geheel", "Ik zet het online en blijf daarna bereikbaar. Je hoeft je verhaal niet opnieuw te vertellen aan iemand anders."],
        ]} />
      </Scene>
      <Scene fase="apps" beeld="kortio-merken" alt="De Kortio-app">
        <div className="stap boven" {...stap()}>
          <h2>Ik maak ook mijn eigen apps</h2>
          <p>Trico, Kortio en Social Steps heb ik zelf bedacht en gebouwd. Zo weet ik wat er na de lancering komt: updates, vragen van gebruikers en de regels van de winkels. <Link href="/portfolio">Bekijk al mijn werk</Link></p>
        </div>
      </Scene>
      <Contact />
    </Reis>
  );
}
