"use client";
import { useState } from "react";

const soorten: [string, [string, string][]][] = [
  ["Bouw en installatie", [
    ["Elke offerte wordt opnieuw uitgetikt.", "AI zet een eerste offerte klaar met jullie eigen prijslijst."],
    ["Meerwerk staat in appjes en komt niet op de factuur.", "Appjes worden per project verzameld en klaargezet als meerwerk."],
    ["Werkbonnen blijven tot vrijdag in de bus liggen.", "De monteur spreekt de bon in. Kantoor ziet hem dezelfde dag."],
    ["Een fout in een tekening valt pas op de bouwplaats op.", "AI legt de tekening naast de eisenlijst en meldt wat ontbreekt."],
  ]],
  ["Groothandel en webshop", [
    ["Bestellingen uit de mail worden overgetypt.", "AI leest de mail en zet de order klaar. Jij keurt hem goed."],
    ["Productteksten schrijf je één voor één.", "Uit het bestand van de leverancier komt een eerste versie."],
    ["“Waar blijft mijn pakket?” komt elke dag binnen.", "Het antwoord staat klaar, met de status van de zending erbij."],
    ["Een prijsverhoging valt niemand op.", "De nieuwe prijslijst wordt naast de oude gelegd. Je ziet elk verschil."],
  ]],
  ["Zakelijke diensten", [
    ["Na elk overleg moet iemand het verslag nog maken.", "De opname wordt een verslag met een actielijst per persoon."],
    ["Halverwege een dossier blijkt een stuk te missen.", "AI controleert bij binnenkomst wat er ontbreekt en zet een herinnering klaar."],
    ["Je weet dat je dit al eens hebt uitgezocht.", "Je stelt een vraag en krijgt het oude stuk erbij, met de bladzijde."],
    ["Contracten worden stilletjes verlengd.", "Alle opzegdata staan in één lijst, met een seintje op tijd."],
  ]],
  ["Productie en techniek", [
    ["Controlelijsten gaan op papier de kast in.", "Ze worden ingelezen. Een waarde die afwijkt valt meteen op."],
    ["Kennis over storingen zit bij één monteur.", "Oude meldingen zijn doorzoekbaar: wat was het de vorige keer?"],
    ["Certificaten zoek je pas als de klant erom vraagt.", "Ze hangen aan de juiste order en de vervaldatum is bekend."],
    ["De planning wordt elke ochtend opnieuw gepuzzeld.", "Er ligt een voorstel. De planner schuift en beslist."],
  ]],
  ["Zorg en praktijk", [
    ["Dezelfde vragen houden de telefoon bezet.", "Veelgestelde vragen krijgen een antwoord dat jullie hebben goedgekeurd."],
    ["Formulieren van nieuwe cliënten worden overgetypt.", "De gegevens staan klaar. Een medewerker controleert ze."],
    ["Protocollen staan in een map die niemand kan vinden.", "Je stelt een vraag en ziet het juiste protocol, met de versie."],
    ["Het rooster kost elke maand een avond.", "Er komt een voorstel dat rekening houdt met ieders afspraken."],
  ]],
  ["Winkel en horeca", [
    ["Inkopen gaat op gevoel.", "Je ziet een verwachting op basis van je eigen kassacijfers."],
    ["Reviews blijven weken zonder reactie staan.", "Er ligt een reactie klaar in jullie toon. Jij plaatst hem."],
    ["Leveranciersfacturen gaan ongezien naar de boekhouder.", "Elke factuur wordt vergeleken met de pakbon."],
    ["Nieuwe mensen vragen steeds hetzelfde.", "Ze stellen hun vraag aan het eigen handboek, ook op zaterdag."],
  ]],
];

export default function Soorten() {
  const [nu, zet] = useState(0);
  return (
    <div className="soorten">
      <div className="soort-knoppen" role="group" aria-label="Soort bedrijf">
        {soorten.map(([naam], i) => <button key={naam} type="button" aria-pressed={i === nu} onClick={() => zet(i)}>{naam}</button>)}
      </div>
      <div className="soort-panelen">
        {soorten.map(([naam, rijen], i) => (
          <table key={naam} className={i === nu ? "aan" : ""} aria-hidden={i !== nu}>
            <caption>{naam}</caption>
            <thead><tr><th scope="col">Zo gaat het vaak</th><th scope="col">Zo kan het ook</th></tr></thead>
            <tbody>{rijen.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
          </table>
        ))}
      </div>
    </div>
  );
}
