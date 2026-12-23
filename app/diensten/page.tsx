import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Website, webshop of app laten bouwen",
  description: "Bartio bouwt websites, webshops en apps voor iPhone, Apple Watch en Android. Lees per dienst wat je krijgt.",
  alternates: { canonical: "https://www.bartio.nl/diensten" },
};

const diensten = [
  ["websites", "Websites", "Een site die snel laadt, goed leest op een telefoon en gevonden wordt in Google.", "Je krijgt een ontwerp dat voor jou is gemaakt, teksten in een heldere opbouw en een site die je na oplevering kunt laten aanpassen door dezelfde persoon die hem bouwde."],
  ["webshops", "Webshops", "Verkopen zonder gedoe: duidelijke productpagina's en een korte weg naar betalen.", "Betalen gaat via Stripe of Mollie, met iDEAL. Klanten kunnen een product ook zelf aanpassen, bijvoorbeeld met een naam erop."],
  ["ios", "iPhone-apps", "Een app die voelt alsof hij bij je telefoon hoort.", "Gemaakt in SwiftUI, de techniek van Apple zelf. Ik regel ook de App Store: de teksten, de beelden en de keuring."],
  ["watch", "Apple Watch-apps", "Informatie op je pols die je in een paar seconden leest.", "Als aanvulling op een iPhone-app of juist zonder telefoon te gebruiken. Trico loopt bijvoorbeeld mee tijdens een training."],
  ["android", "Android-apps", "Dezelfde app voor mensen met een Android-telefoon.", "Gemaakt in Kotlin, de techniek die Google aanraadt. Inclusief plaatsing in Google Play."],
];

export default function Diensten() {
  return (
    <div className="blad">
      <h1>Wat ik voor je kan bouwen</h1>
      <p className="inleiding">Van een site met drie pagina&apos;s tot een app in twee winkels. Weet je nog niet wat je nodig hebt? Vertel wat je wilt bereiken, dan zeg ik eerlijk wat past.</p>
      <ul className="lijst">
        {diensten.map(([id, naam, kort, lang]) => (
          <li key={id} id={id}><h2>{naam}</h2><div><p><strong>{kort}</strong></p><p>{lang}</p></div></li>
        ))}
      </ul>
      <Link className="knop" href="/#contact">Bespreek je project</Link>
    </div>
  );
}
