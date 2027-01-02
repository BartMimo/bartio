import type { Metadata } from "next";
import Link from "next/link";
import { Begin, Contact, Reis, Scene, stap } from "@/components/Reis";

export const metadata: Metadata = {
  title: "Bedrijfsprocessen verbeteren met AI",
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

export default function Diensten() {
  return (
    <Reis>
      <Begin woord="Slimmer" kop="Elk bedrijf heeft werk dat sneller kan">
        <p>Hieronder staan vijf voorbeelden. Staat jouw proces er niet bij? Vertel hoe het nu gaat, dan kijk ik of AI kan helpen.</p>
      </Begin>
      {diensten.map(([vorm, naam, kort, lang], i) => (
        <Scene key={vorm} fase="papier" id={vorm} data-vormen={vorm} rechts={i % 2 === 1} beeld={i === 0 ? "papier" : undefined} alt="Nette stapels papier per soort">
          <div className="stap" {...stap()}>
            <h2>{naam}</h2>
            <p><strong>{kort}</strong></p>
            <p>{lang}</p>
          </div>
        </Scene>
      ))}
      <section data-fase="over" className="over">
        <div data-tekst className="lees">
          <h2>Wat ik nog meer doe</h2>
          <p>Ik schrijf werkprocessen uit en laat ze door AI nalopen op dubbele stappen. Ik maak websites beter vindbaar in Google, laat 3D-tekeningen nakijken en richt webshops in. Ook <Link href="/bouwen">websites en apps</Link> bouw ik zelf.</p>
          <h2>Wat gebeurt er met onze gegevens?</h2>
          <p>Voordat we beginnen, spreken we af welke gegevens AI mag zien en bij welke leverancier ze terechtkomen. Werken we met persoonsgegevens, dan leggen we dat vast in een verwerkersovereenkomst.</p>
          <h2>Maakt AI geen fouten?</h2>
          <p>Jawel. Daarom beslist bij belangrijke stappen altijd een mens. We testen eerst op werk waarvan je de uitkomst al kent, zodat je ziet hoe vaak het goed gaat.</p>
          <h2>Wat kost het?</h2>
          <p>De scan heeft een vaste prijs, die je vooraf hoort. Daarna krijg je per proces een voorstel met de kosten en de tijd die het naar verwachting scheelt. Je kiest zelf of je verdergaat.</p>
        </div>
      </section>
      <Contact />
    </Reis>
  );
}
