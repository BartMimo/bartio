import type { Metadata } from "next";
import Link from "next/link";
import Antwoorden from "@/components/bedrijf/Antwoorden";
import Scan from "@/components/bedrijf/Scan";
import Soorten from "@/components/bedrijf/Soorten";
import { Begin, Contact, Reis, Scene, stap } from "@/components/Reis";

export const metadata: Metadata = {
  title: "Bedrijfsprocessen automatiseren met AI",
  description: "Documenten ordenen, contracten beoordelen, facturen controleren, klantvragen beantwoorden en dashboards maken. Lees wat Bartio met AI voor je bedrijf kan doen.",
  alternates: { canonical: "https://www.bartio.nl/diensten" },
};

const diensten = [
  ["documenten", "Documenten en mappen", "Iedereen bewaart bestanden op zijn eigen manier.", "We spreken een indeling af. AI hernoemt en verplaatst wat er al staat, en sorteert wat erbij komt. Hetzelfde kan met een volle mailbox."],
  ["contracten", "Contracten beoordelen", "Een opzegtermijn mis je makkelijk op pagina 14.", "AI leest elk contract langs jullie eigen lijst met eisen en markeert wat opvalt. Je ziet ook in welke zin het staat, zodat je het zelf kunt nakijken."],
  ["controles", "Controles", "Met de hand lukt vaak alleen een steekproef.", "AI vergelijkt bijvoorbeeld elke factuur met de bestelling en de afspraak. Klopt er iets niet, dan zie je welke factuur het is en waarom."],
  ["klantvragen", "Klantcontact", "Dezelfde vraag komt elke week terug.", "AI sorteert de vragen en zet een antwoord klaar op basis van jullie eigen informatie. Een medewerker leest het na en drukt op verzenden."],
  ["cijfers", "Cijfers en dashboards", "De cijfers staan in vijf bestanden.", "Ik breng ze bij elkaar in één overzicht dat zichzelf bijwerkt. Je kunt er ook een vraag aan stellen, zoals: welke klant betaalt steeds later?"],
];

const paden = ["documenten-ordenen", "contracten-beoordelen", "facturen-controleren", "klantenservice", "dashboard"].map((p) => `/diensten/${p}-met-ai`);
const links = ["Zo orden je documenten met AI", "Zo beoordeelt AI een contract", "Zo controleert AI je facturen", "Zo werkt AI in je klantenservice", "Zo werkt een dashboard met AI"];
const extra = [
  ["Bestandsnamen die overal hetzelfde zijn opgebouwd", "Een mailbox die zichzelf sorteert", "Zoeken met een gewone vraag"],
  ["Huur, lease, leveranciers en algemene voorwaarden", "Twee versies naast elkaar leggen", "Een lijst met alle opzegdata"],
  ["Facturen, declaraties en urenstaten", "Dubbele betalingen en gewijzigde rekeningnummers", "Ontbrekende stukken in een dossier"],
  ["Mail, webformulier en chat", "Offerteaanvragen die compleet binnenkomen", "Klachten die voorrang krijgen"],
  ["Omzet, kosten en openstaande facturen", "Een prognose voor de komende maanden", "Elke maandag een korte samenvatting"],
];

export default function Diensten() {
  return (
    <Reis>
      <Begin woord="Slimmer" kop="Bedrijfsprocessen automatiseren met AI">
        <p>Dit zijn voorbeelden, want elk proces met vaste stappen komt in aanmerking. Staat dat van jou er niet bij? Vertel hoe het nu gaat.</p>
      </Begin>
      {diensten.map(([vorm, naam, kort, lang], i) => (
        <Scene key={vorm} fase="papier" id={vorm} data-vormen={vorm} rechts={i % 2 === 1} beeld={i === 0 ? "papier" : undefined} alt="Nette stapels papier per soort">
          <div className="stap" {...stap()}>
            <h2>{naam}</h2>
            <p><strong>{kort}</strong></p>
            <p>{lang}</p>
            <ul className="bijv">{extra[i].map((x) => <li key={x}>{x}</li>)}</ul>
            <Link className="link" href={paden[i]}>{links[i]}</Link>
          </div>
        </Scene>
      ))}
      <section className="vlak" data-dekt="">
        <div className="binnen">
          <h2>En dit doe ik ook</h2>
          <p className="intro">Ik schrijf werkprocessen uit en zoek de dubbele stappen. Ik maak websites beter vindbaar in Google, laat 3D-tekeningen nakijken en richt webshops in. <Link href="/bouwen">Websites en apps</Link> bouw ik zelf. Kies hieronder een soort bedrijf voor meer voorbeelden.</p>
          <Soorten />
        </div>
      </section>
      <Scan />
      <section className="vlak licht" data-dekt=""><div className="binnen"><Antwoorden /></div></section>
      <Contact />
    </Reis>
  );
}
