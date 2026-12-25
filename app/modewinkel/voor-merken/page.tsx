import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Voor merken", description: "Verkoop je collectie via De nieuwe garde. Je betaalt 15% per verkoop, zonder vaste kosten." };
export default function Pagina() {
  return (
    <div className="hulp partnerpagina">
      <h1>Verkoop je collectie via De nieuwe garde</h1>
      <p className="intro">Zet je collectie online met de productfoto&apos;s die je al hebt. Je betaalt 15% over wat je verkoopt en verder niets.</p>
      <p><Link className="knop" href="/modewinkel/partner?start=begin">Merk aanmelden</Link> <Link className="knop licht" href="/modewinkel/partner">Naar het portaal</Link></p>
      <section><h2>Collectie plaatsen</h2><p>Kies een productfoto en vul naam, prijs en voorraad per maat in. De uitsnede en de kleur worden vanzelf herkend. Het product staat daarna direct in de winkel, in de zoekfunctie en op je merkpagina.</p></section>
      <section><h2>Bestellingen</h2><p>Nieuwe bestellingen komen binnen in het portaal, met adres en maat. Markeer ze als ingepakt en verzonden, dan kan de klant meekijken. De voorraad loopt vanzelf mee.</p></section>
      <section><h2>Uitbetaling</h2><p>Van elke € 100 aan verkopen krijg je € 85. Het bedrag komt vrij zodra je de bestelling hebt verzonden. Je bepaalt zelf je prijzen.</p></section>
      <section><h2>Klantenservice en retour</h2><p>Klanten hebben 30 dagen bedenktijd. Een aangemelde retour zie je meteen bij de bestelling staan.</p></section>
    </div>
  );
}
