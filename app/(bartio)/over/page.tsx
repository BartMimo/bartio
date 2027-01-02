import type { Metadata } from "next";
import Link from "next/link";
import { Begin, Contact, Reis, Scene, stap } from "@/components/Reis";

export const metadata: Metadata = {
  title: "Over Bart van Gemert",
  description: "Bart van Gemert studeerde accountancy, werkte als financieel controller en bouwt zelf software. Met Bartio helpt hij bedrijven slimmer werken met AI.",
  alternates: { canonical: "https://www.bartio.nl/over" },
};

export default function Over() {
  return (
    <Reis>
      <Begin woord="Bart" kop="Bartio, dat ben ik">
        <p>Ik ben Bart van Gemert. Ik kijk mee hoe je bedrijf werkt, bouw de oplossing en beantwoord ook je mail.</p>
      </Begin>
      <section data-fase="over" className="over">
        <div data-tekst className="lees">
          <h2>Ik wil weten waarom iets zo gaat</h2>
          <p>Ik studeerde accountancy aan Avans. Daarna werkte ik bij twee accountantskantoren en als financieel controller. Mijn afstudeerstage ging al over het verbeteren van processen.</p>
          <p>Controleren is vooral doorvragen. Wie doet deze stap, waarom twee keer, en wat gebeurt er als het misgaat? Met die vragen begin ik ook bij jou.</p>
          <h2>Ik gebruik het zelf ook</h2>
          <p>AI boekt mee in mijn administratie, sorteert mijn mail, ordent mijn mappen en kijkt 3D-tekeningen na. Zo weet ik waar het goed gaat en waar je moet opletten.</p>
        </div>
      </section>
      <Scene fase="papier" data-vormen="klantvragen,documenten" speel="0:0.1:3.4,1:0.1" beeld="papier" alt="Nette stapels papier per soort">
        <div className="stap" {...stap()}>
          <h2>Ik loop eerst een stuk mee</h2>
          <p>Op papier gaat een proces vaak anders dan in het echt. Daarom kom ik langs en praat ik met de mensen die het werk doen. Zij weten meestal precies wat er beter kan.</p>
        </div>
      </Scene>
      <Scene fase="apps" beeld="kortio-merken" alt="De Kortio-app">
        <div className="stap boven" {...stap()}>
          <h2>En ik bouw zelf</h2>
          <p>Trico, Kortio en Social Steps heb ik bedacht, gemaakt en in de winkels gezet. Ik weet dus ook wat er na de start nog komt. <Link href="/portfolio">Bekijk al mijn werk</Link></p>
        </div>
      </Scene>
      <Contact />
    </Reis>
  );
}
