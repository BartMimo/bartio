import Link from "next/link";
import Antwoorden from "@/components/bedrijf/Antwoorden";
import Rekenen from "@/components/bedrijf/Rekenen";
import Scan from "@/components/bedrijf/Scan";
import Soorten from "@/components/bedrijf/Soorten";
import Zoekfout from "@/components/bedrijf/Zoekfout";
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
      <Begin woord="Bartio" kop="Ik haal het dubbele werk uit je bedrijf." papier>
        <p>Ik ben AI-consultant voor het mkb. Ik zoek uit waar overtypen, zoeken en nakijken jullie tijd kost en laat AI het voorwerk doen. Jij beslist.</p>
        <div className="meer"><a href="#contact" className="knop">Plan een kennismaking</a><a href="#scan" className="link">Wat de scan oplevert</a></div>
      </Begin>

      <Scene fase="papier" data-vormen="documenten,contracten,controles,klantvragen,cijfers" speel="0:0.1:5,0.25:0.1:4.6,0.5:0.1:4.2,0.75:0.1:4.6,1:0.1" beeld="papier" alt="Vier nette stapels papier: facturen, contracten, mails en offertes">
        <Keuze kop="Vijf voorbeelden van werk dat AI kan overnemen" items={processen}>
          <a className="link" href="#bedrijven">Er kan veel meer. Kijk bij jouw soort bedrijf</a>
        </Keuze>
      </Scene>

      <section className="vlak" data-dekt="" id="bedrijven" aria-labelledby="bedrijven-kop">
        <div className="binnen">
          <h2 id="bedrijven-kop">Wat voor bedrijf heb je?</h2>
          <p className="intro">Elk proces met vaste stappen kan ik onder de loep nemen. Dit kom je bijvoorbeeld tegen. Wil je zelf beginnen? Lees hoe je <Link href="/bedrijfsprocessen-optimaliseren-met-ai">bedrijfsprocessen optimaliseert met AI</Link>.</p>
          <Soorten />
        </div>
      </section>

      <section className="vlak licht" data-dekt="" aria-labelledby="zoek-kop">
        <div className="binnen">
          <h2 id="zoek-kop">Vind jij de drie fouten?</h2>
          <p className="intro">Tien facturen die klaarstaan om betaald te worden. Tik op een regel die volgens jou niet klopt.</p>
          <Zoekfout />
        </div>
      </section>

      <Scene fase="vragen" rechts speel="0:0.1:2.6,0.5:0.1:2.6,1:0.1" beeld="vragen" alt="Drie vragen aan de boekhouding">
        <div className="stap" {...stap()}>
          <h2>Ik stel mijn boekhouding gewoon een vraag</h2>
          <p>Mijn eigen administratie is gekoppeld aan AI. Ik vraag mijn winst op, laat een bon boeken en zie wat ik aan btw moet opzijzetten. Wat AI boekt, kan ik altijd terugdraaien.</p>
          <Link className="link" href="/portfolio/boekhouding">Zo werkt mijn boekhouding</Link>
        </div>
      </Scene>

      <Scan />

      <section className="vlak blauw" data-dekt="" aria-labelledby="reken-kop">
        <div className="binnen">
          <h2 id="reken-kop">Reken uit wat het handwerk je nu kost</h2>
          <Rekenen />
        </div>
      </section>

      <Scene fase="apps" beeld="kortio-merken" alt="De Kortio-app">
        <div className="stap boven" {...stap()}>
          <h2>Wat ik adviseer, kan ik ook bouwen</h2>
          <p>Trico, Kortio en Social Steps heb ik zelf bedacht, gemaakt en in de winkels gezet. <Link href="/portfolio">Bekijk mijn werk</Link> of <Link href="/bouwen">lees wat ik bouw</Link>.</p>
        </div>
      </Scene>

      <section className="vlak" data-dekt="" aria-label="Over Bart en veelgestelde vragen">
        <div className="binnen">
          <div className="wie">
            <h2>Ik ben Bart van Gemert. Je werkt rechtstreeks met mij.</h2>
            <div>
              <p>Ik studeerde accountancy en werkte bij twee accountantskantoren en als financieel controller. Daar leerde ik hoe je een proces stap voor stap nagaat.</p>
              <p>Levert AI bij jullie te weinig op, dan hoor je dat van mij. Soms is een betere afspraak of een opgeruimde map genoeg.</p>
              <Link className="link" href="/over">Meer over mij</Link>
            </div>
          </div>
          <Antwoorden />
        </div>
      </section>

      <Contact />
    </Reis>
  );
}
