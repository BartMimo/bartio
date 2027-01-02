import Link from "next/link";

const stappen = [
  ["Kennismaken", "We bellen of ik kom langs. Je vertelt waar het schuurt. Denk ik dat ik niet kan helpen, dan zeg ik dat meteen."],
  ["Een ochtend meekijken", "Ik zit een ochtend naast de mensen die het werk doen en schrijf op welke stappen ze zetten en hoe lang die duren."],
  ["Het rapport", "Binnen tien werkdagen heb je een lijst op volgorde: wat kost de meeste tijd, wat is op te lossen en wat kun je beter zo laten."],
  ["Jij kiest", "Per proces krijg je een vaste prijs voor de bouw. Je kunt ook stoppen en met het rapport zelf verdergaan."],
];
const regels = [
  ["Werkbonnen overtypen", "9 uur", "Als eerste. Monteur spreekt de bon in."],
  ["Offertes uitwerken", "12 uur", "Daarna. Eerst de prijslijst op orde."],
  ["Inkoopfacturen nakijken", "4 uur", "Kan mee met de eerste stap."],
  ["Planning maken", "6 uur", "Zo laten. Dit werkt goed."],
];

export default function Scan() {
  return (
    <section className="vlak" data-dekt="" id="scan" aria-labelledby="scan-kop">
      <div className="binnen">
        <h2 id="scan-kop">Voor € 500 weet je waar je tijd blijft</h2>
        <div className="scan">
          <ol className="stappen">{stappen.map(([k, t]) => <li key={k}><h3>{k}</h3><p>{t}</p></li>)}</ol>
          <figure>
            <div className="vel rapport">
              <p className="vel-kop">Scanrapport</p>
              <p>Installatiebedrijf, 18 medewerkers</p>
              <table>
                <thead><tr><th scope="col">Proces</th><th scope="col">Per week</th><th scope="col">Advies</th></tr></thead>
                <tbody>{regels.map(([a, b, c], i) => <tr key={a} className={i === 0 ? "eerst" : ""}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody>
              </table>
              <p>Ook in het rapport: welke gegevens nodig zijn, wat er mis kan gaan en wie het werk nakijkt.</p>
            </div>
            <figcaption>Zo ziet de samenvatting eruit. Bedrijf en cijfers zijn verzonnen.</figcaption>
          </figure>
        </div>
        <div className="prijs"><p><strong>€ 500 exclusief btw</strong> voor een ochtend meekijken, het rapport en het gesprek erover. Je zit daarna nergens aan vast. <Link href="/ai-scan">Alles over de AI-scan</Link></p><a className="knop" href="#contact">Plan een kennismaking</a></div>
      </div>
    </section>
  );
}
