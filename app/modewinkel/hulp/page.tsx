import type { Metadata } from "next";
import { FOTOGRAFEN } from "@/lib/modewinkel/data";
export const metadata: Metadata = { title: "Verzenden en ruilen" };
export default function Pagina() {
  return (
    <div className="hulp">
      <h1>Verzenden en ruilen</h1>
      <section><h2>Verzenden</h2><p>Elke maker verstuurt zelf. Koop je bij twee makers, dan krijg je dus twee pakketten. De verzendkosten staan per maker in je mandje, voordat je afrekent. Boven een bepaald bedrag is verzenden gratis.</p></section>
      <section><h2>Ruilen en terugsturen</h2><p>Past het niet, dan stuur je het binnen 14 dagen terug naar de maker. Ga naar Mijn bestellingen en kies Retour aanmelden bij het pakket.</p></section>
      <section id="over"><h2>Over deze winkel</h2><p>De nieuwe garde is een voorbeeldwinkel van <a href="https://www.bartio.nl">Bartio</a>. De makers, producten, prijzen en voorwaarden zijn verzonnen. Je kunt alles uitproberen, maar niets kopen.</p></section>
      <section><h2>Je gegevens</h2><p>Je mandje, proefbestellingen en toegevoegde producten staan alleen in je eigen browser. Bij het afrekenen gaan je postcode en huisnummer naar PDOK, het adresregister van de overheid, om je straat op te zoeken.</p></section>
      <section><h2>Foto&apos;s</h2><p>De foto&apos;s komen van Unsplash. De fotografen hebben niets met deze winkel te maken.</p><ul>{FOTOGRAFEN.map(([n, l]) => <li key={l}><a href={l} rel="noreferrer" target="_blank">{n.split(" | ")[0]}</a></li>)}</ul></section>
    </div>
  );
}
