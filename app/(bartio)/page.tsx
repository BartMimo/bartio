import Link from "next/link";
import { Begin, Contact, Keuze, Reis, Scene, stap } from "@/components/Reis";

const processen = [
  ["Documenten", "Elk bestand krijgt een duidelijke naam en een vaste plek. Zo vindt ook een nieuwe collega het terug."],
  ["Contracten", "AI leest het hele contract en markeert opzegtermijnen, prijsstijgingen en risico's. Jij beoordeelt ze."],
  ["Controles", "AI loopt alle facturen na, ook de kleine bedragen. Wat afwijkt, leg je zelf nog even langs de afspraak."],
  ["Klantvragen", "Mails worden gesorteerd en er ligt een antwoord klaar. Een collega leest het na en verstuurt het."],
  ["Cijfers", "Omzet, kosten en prognose in één dashboard. Je stelt je vraag in gewone taal."],
];

export default function Home() {
  return (
    <Reis>
      <Begin woord="Bartio" kop="Ik haal het dubbele werk uit je bedrijf.">
        <p>Overtypen, zoeken, nakijken. Ik zoek uit waar dat bij jullie tijd kost en laat AI het voorwerk doen. Jij beslist.</p>
        <a href="#contact" className="knop">Plan een kennismaking</a>
      </Begin>

      <Scene fase="papier" data-vormen="documenten,contracten,controles,klantvragen,cijfers" speel="0:0.1:5,0.25:0.1:4.6,0.5:0.1:4.2,0.75:0.1:4.6,1:0.1" beeld="papier" alt="Vier nette stapels papier: facturen, contracten, mails en offertes">
        <Keuze kop="Hier neemt AI werk uit handen" items={processen}>
          <Link className="link" href="/diensten">Bekijk wat ik doe</Link>
        </Keuze>
      </Scene>

      <Scene fase="vragen" rechts speel="0:0.1:2.6,0.5:0.1:2.6,1:0.1" beeld="vragen" alt="Drie vragen aan de boekhouding">
        <div className="stap" {...stap()}>
          <h2>Ik stel mijn boekhouding gewoon een vraag</h2>
          <p>Mijn eigen administratie is gekoppeld aan AI. Ik vraag mijn winst op, laat een bon boeken en zie wat ik aan btw moet opzijzetten. Wat AI boekt, kan ik altijd terugdraaien.</p>
          <Link className="link" href="/portfolio/boekhouding">Zo werkt mijn boekhouding</Link>
        </div>
      </Scene>

      <section data-fase="over" className="over" aria-label="Werkwijze">
        <div data-tekst>
          <h2>Eerst kijken, dan pas bouwen</h2>
          <div className="kolommen">
            <div><h3>De scan</h3><p>Ik kom langs en kijk mee met het werk. Je krijgt een lijst van processen, met de tijd die erin zit en wat ik als eerste zou aanpakken. De prijs staat vooraf vast.</p></div>
            <div><h3>De bouw</h3><p>We beginnen met één proces. Je team probeert het uit met echt werk en zegt wat er anders moet. Daarna meten we hoeveel tijd het scheelt.</p></div>
            <div><h3>Het onderhoud</h3><p>Je werk verandert en AI ook. Als je wilt houd ik het elke maand bij. Je belt dan met dezelfde persoon die het gebouwd heeft.</p></div>
          </div>
        </div>
      </section>

      <Scene fase="apps" beeld="kortio-merken" alt="De Kortio-app">
        <div className="stap boven" {...stap()}>
          <h2>Ik bouw het ook zelf</h2>
          <p>Soms is een website, webshop of app de beste oplossing. Trico, Kortio en Social Steps heb ik zelf bedacht en gemaakt. <Link href="/portfolio">Bekijk mijn werk</Link> of <Link href="/bouwen">lees wat ik bouw</Link>.</p>
        </div>
      </Scene>

      <section data-fase="over" className="over" aria-label="Over Bart">
        <div data-tekst>
          <h2>Ik ben Bart van Gemert. Ik ken de cijfers en de code.</h2>
          <div className="kolommen">
            <p>Ik studeerde accountancy en werkte bij twee accountantskantoren en als financieel controller. Daar leerde ik hoe je een proces stap voor stap nagaat.</p>
            <p>Ik bouw ook zelf. Het advies komt dus van iemand die weet wat er technisch kan, en wat het kost om het te maken.</p>
            <p>Levert AI bij jullie te weinig op, dan hoor je dat van mij. Soms is een betere afspraak of een opgeruimde map genoeg.</p>
          </div>
          <Link className="link" href="/over">Meer over mij</Link>
        </div>
      </section>

      <Contact />
    </Reis>
  );
}
