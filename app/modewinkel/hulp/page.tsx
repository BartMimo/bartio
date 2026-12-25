import type { Metadata } from "next";
import { FOTOGRAFEN } from "@/lib/modewinkel/data";
export const metadata: Metadata = { title: "Verzenden en retour" };
export default function Pagina() {
  return (
    <div className="hulp">
      <h1>Verzenden en retour</h1>
      <section><h2>Verzenden</h2><p>Verzenden kost € 4,95 per bestelling. Vanaf € 75 is het gratis. Dat geldt voor je hele tas, ook als je bij meerdere merken bestelt. Komt je bestelling in meer dan één pakket, dan betaal je dat niet extra.</p></section>
      <section><h2>Retour</h2><p>Past het niet, stuur het dan binnen 30 dagen terug. Ga naar Mijn bestellingen en kies Retour aanmelden bij het pakket.</p></section>
      <section id="over"><h2>Over deze winkel</h2><p>De nieuwe garde is een voorbeeldwinkel van <a href="https://www.bartio.nl">Bartio</a>. De merken, producten, prijzen en voorwaarden zijn verzonnen. Je kunt alles uitproberen, maar niets kopen.</p></section>
      <section><h2>Je gegevens</h2><p>Je mandje, proefbestellingen en toegevoegde producten staan alleen in je eigen browser. Bij het afrekenen gaan je postcode en huisnummer naar PDOK, het adresregister van de overheid, om je straat op te zoeken.</p></section>
      <section><h2>Foto&apos;s</h2><p>De foto&apos;s komen van Unsplash. De fotografen hebben niets met deze winkel te maken.</p><ul>{FOTOGRAFEN.map(([n, l]) => <li key={l}><a href={l} rel="noreferrer" target="_blank">{n.split(" | ")[0]}</a></li>)}</ul></section>
    </div>
  );
}
