const vragen = [
  ["Wat gebeurt er met onze gegevens?", "Vooraf spreken we af welke gegevens AI mag zien en bij welke leverancier ze terechtkomen. Gaat het om persoonsgegevens, dan leggen we dat vast in een verwerkersovereenkomst. Wat niet nodig is, blijft buiten beeld."],
  ["Maakt AI geen fouten?", "Jawel. Daarom testen we eerst met werk waarvan je de uitkomst al kent. Dan zie je hoe vaak het goed gaat. Bij geld, contracten en klanten beslist altijd een mens."],
  ["Moeten we nieuwe software kopen?", "Meestal niet als eerste. Ik kijk wat er kan met de programma's die jullie al hebben, zoals je mail, je mappen en je boekhoudpakket."],
  ["Wat vindt ons personeel ervan?", "Daarom begin ik bij hen. Zij weten welk werk vervelend is en waar het misgaat. Ze proberen de eerste versie zelf uit en zeggen wat er anders moet."],
  ["Wat kost het na de scan?", "Dat hangt af van het proces. Je krijgt per onderdeel een vaste prijs, met de verwachte tijdwinst ernaast. Zo kun je zelf uitrekenen of het de moeite waard is."],
  ["En als jij er even niet bent?", "Je krijgt een beschrijving van wat ik heb gebouwd en hoe het werkt. De toegang en de gegevens staan op naam van jouw bedrijf."],
];

export default function Antwoorden() {
  return (
    <div className="antwoorden">
      <h2>Wat ik ook zou vragen</h2>
      <div>{vragen.map(([v, a], i) => <details key={v} name="vragen" open={i === 0}><summary>{v}</summary><p>{a}</p></details>)}</div>
    </div>
  );
}
