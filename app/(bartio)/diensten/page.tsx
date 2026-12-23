import type { Metadata } from "next";
import { Begin, Contact, Reis, Scene, stap } from "@/components/Reis";

export const metadata: Metadata = {
  title: "Website, webshop of app laten bouwen",
  description: "Bartio bouwt websites, webshops en apps voor iPhone, Apple Watch en Android. Lees per dienst wat je krijgt.",
  alternates: { canonical: "https://www.bartio.nl/diensten" },
};

const diensten = [
  ["web", "site-kortio", "websites", "Websites", "Een site die snel laadt, goed leest op een telefoon en gevonden wordt in Google.", "Je krijgt een ontwerp dat voor jou is gemaakt, teksten in een heldere opbouw en een site die je na oplevering kunt laten aanpassen door dezelfde persoon die hem bouwde."],
  ["shop", "site-julies", "webshops", "Webshops", "Verkopen zonder gedoe: duidelijke productpagina's en een korte weg naar betalen.", "Betalen gaat via Stripe of Mollie, met iDEAL. Klanten kunnen een product ook zelf aanpassen, bijvoorbeeld met een naam erop."],
  ["ios", "trico-trends", "ios", "iPhone-apps", "Een app die voelt alsof hij bij je telefoon hoort.", "Gemaakt in SwiftUI, de techniek van Apple zelf. Ik regel ook de App Store: de teksten, de beelden en de keuring."],
  ["watch", "watch-live", "watch", "Apple Watch-apps", "Informatie op je pols die je in een paar seconden leest.", "Als aanvulling op een iPhone-app of juist zonder telefoon te gebruiken. Trico loopt bijvoorbeeld mee tijdens een training."],
  ["android", "android-plan", "android", "Android-apps", "Dezelfde app voor mensen met een Android-telefoon.", "Gemaakt in Kotlin, de techniek die Google aanraadt. Inclusief plaatsing in Google Play."],
];

export default function Diensten() {
  return (
    <Reis>
      <Begin woord="Maken" kop="Wat ik voor je kan bouwen">
        <p>Van een site met drie pagina&apos;s tot een app in twee winkels. Weet je nog niet wat je nodig hebt? Vertel wat je wilt bereiken, dan zeg ik eerlijk wat past.</p>
      </Begin>
      {diensten.map(([fase, beeld, id, naam, kort, lang], i) => (
        <Scene key={id} fase={fase} id={id} rechts={i % 2 === 1} beeld={beeld} alt={`Voorbeeld: ${naam}`} breed={beeld.startsWith("site")}>
          <div className="stap" {...stap()}>
            <h2>{naam}</h2>
            <p><strong>{kort}</strong></p>
            <p>{lang}</p>
          </div>
        </Scene>
      ))}
      <Contact kop="Wat ga jij laten bouwen?" />
    </Reis>
  );
}
