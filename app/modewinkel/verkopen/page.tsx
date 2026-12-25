import type { Metadata } from "next";
import Link from "next/link";
import { Rekenhulp } from "@/components/modewinkel/Thuis";
export const metadata: Metadata = { title: "Verkoop je merk", description: "Hang je kleding in de winkel. Je betaalt pas als je iets verkoopt." };
export default function Pagina() {
  return (
    <div className="verkopen">
      <section className="verkoop-kop"><h1>Jij maakt de kleding, wij vullen de winkel</h1><p>Je eigen pagina, tussen andere makers, bij mensen die iets anders zoeken dan de grote ketens. Je betaalt pas als je verkoopt.</p><Link className="knop" href="/modewinkel/verkoper?start=begin">Begin je winkel</Link></section>
      <section className="stappen"><h2>In drie stappen in de winkel</h2>
        <ol>
          <li><h3>Maak een foto</h3><p>Je telefoon is goed genoeg. Hang het kledingstuk voor een rustige muur. De winkel zoekt zelf de juiste uitsnede en neemt de kleur van de stof over op je productpagina.</p></li>
          <li><h3>Vul naam, prijs en maten in</h3><p>Meer hoeft niet. Je ziet meteen hoe het in de winkel komt te hangen. Een tekst of extra foto kun je later toevoegen.</p></li>
          <li><h3>Verkocht? Inpakken en versturen</h3><p>Je krijgt het adres, stuurt het pakket op en zet de bestelling op verzonden. De klant kan meekijken. Daarna komt je geld vrij.</p></li>
        </ol></section>
      <section className="verdien"><div><h2>Van elke 100 euro is 85 voor jou</h2><p>De winkel houdt 15% per verkocht stuk. Verkoop je niets, dan betaal je niets. Er zijn geen maandelijkse kosten en je zit nergens aan vast.</p></div><Rekenhulp /></section>
      <section className="vragen"><h2>Goed om te weten</h2>
        <details><summary>Wie bepaalt mijn prijs?</summary><p>Jij. Je kunt hem altijd aanpassen, net als je voorraad.</p></details>
        <details><summary>Mag ik ook ergens anders verkopen?</summary><p>Ja, op je eigen site, op markten en in andere winkels. Houd wel je voorraad hier bij.</p></details>
        <details><summary>Wie regelt retouren?</summary><p>De klant stuurt het pakket naar jou terug, binnen 14 dagen. Je ziet het in je bestellingen zodra iemand een retour aanmeldt.</p></details>
        <details><summary>Mijn foto&apos;s zijn niet zo mooi als die van een groot merk</summary><p>Dat hoeft ook niet. Alle foto&apos;s krijgen dezelfde vorm en de pagina past zich aan jouw foto aan. Daardoor staat een foto van je keukenmuur netjes naast een studiofoto.</p></details>
      </section>
      <section className="uitleg"><h2>Probeer het met een eigen foto</h2><p>Het hele verkopersscherm werkt in dit voorbeeld. Wat je toevoegt is alleen in jouw browser te zien.</p><Link className="knop" href="/modewinkel/verkoper?start=begin">Begin je winkel</Link></section>
    </div>
  );
}
