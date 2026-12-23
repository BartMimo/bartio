import Link from "next/link";
import Podium from "@/components/Podium";
import { Contact, Keuze } from "@/components/Reis";

const stap = (van: number, tot: number) => ({ "data-van": van, "data-tot": tot });

function Beeld({ naam, alt, breed }: { naam: string; alt: string; breed?: boolean }) {
  // Alleen zichtbaar in de rustige versie zonder 3D.
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`stilbeeld${breed ? " breed" : ""}`} src={`/3d/${naam}.webp`} alt={alt} loading="lazy" />;
}

const lagen = [
  ["Wat je ziet", "Elke knop, kaart en kleur is voor deze app getekend. Jij krijgt ook geen sjabloon."],
  ["Wat het doet", "De regels onder de motorkap. Hier: 11.842 stappen, gedeeld door 200, is 59 minuten."],
  ["Wat het onthoudt", "Klanten, bestellingen of stappen. Veilig bewaard en alleen zichtbaar voor wie erbij mag."],
  ["Waar het op draait", "Ik regel ook de App Store en Google Play. Social Steps staat in allebei."],
];

const diensten = [
  ["Websites", "Snel, vindbaar in Google en goed leesbaar op elke telefoon."],
  ["Webshops", "Betalen met iDEAL, voorraad op orde en bestellingen in je mail."],
  ["iPhone-apps", "Gemaakt met de techniek van Apple zelf, tot en met de App Store."],
  ["Apple Watch-apps", "In één blik zien wat je nodig hebt, zonder je telefoon te pakken."],
  ["Android-apps", "Dezelfde app voor Android, zodat niemand buiten de boot valt."],
];

export default function Home() {
  return (
    <>
      <Podium />
      <div className="reis">
        <section data-fase="start" className="start">
          <div className="start-tekst">
            <h1>Ik bouw je website, webshop of app.</h1>
            <div className="start-rechts">
              <p>Eén persoon die het ontwerpt, bouwt en online zet. Je praat altijd met degene die het maakt.</p>
              <a href="#contact" className="knop">Bespreek je project</a>
            </div>
          </div>
        </section>

        <section data-fase="lagen" data-speel="0.2:1.5:2.2,0.42:1:3,0.6:1:3,1:2.2" className="scene" aria-label="Wat er in een app zit">
          <div className="vast">
            <Keuze kop="Dit is Social Steps, mijn app waarmee je schermtijd verdient door te lopen" items={lagen}>
              <a className="link" href="https://www.social-steps.com">Bekijk Social Steps</a>
            </Keuze>
            <Beeld naam="steps-dashboard" alt="Dashboard van Social Steps met 11.842 stappen en 59 verdiende minuten" />
          </div>
        </section>

        <section data-fase="trico" data-speel="0.42:2.4:0.8,1:3" className="scene rechts" aria-label="Trico">
          <div className="vast">
            <div className="stap" {...stap(-1, 2)}>
              <h2>Trico traint je voor een triatlon</h2>
              <p>De app maakt een plan rond je wedstrijd en je vrije dagen. Op je Apple Watch zie je of je op tempo ligt, dus je telefoon kan thuisblijven.</p>
              <a className="link" href="https://www.tricoathletes.com/nl">Bekijk Trico</a>
            </div>
            <Beeld naam="trico-home" alt="Startscherm van Trico met 140 dagen tot Triatlon Nijmegen" />
          </div>
        </section>

        <section data-fase="kortio" data-speel="1:7" className="scene" aria-label="Kortio">
          <div className="vast">
            <div className="stap" {...stap(-1, 2)}>
              <h2>Kortio vindt de kortingscode</h2>
              <p>Zoek een merk, kopieer de code en reken goedkoper af. Bijna 200 merken, zonder account. Op iPhone, Android en het web.</p>
              <a className="link" href="https://www.kortio.app">Bekijk Kortio</a>
            </div>
            <Beeld naam="kortio-merken" alt="Overzicht met merken in de Kortio-app" />
          </div>
        </section>

        <section data-fase="sites" data-speel="0.34:2.6:1.6,0.63:2.4:1.6,1:2.8" className="scene midden" aria-label="Websites">
          <div className="vast">
            <div className="stap" data-punt={0}>
              <h2>Een site die bezoekers krijgt</h2>
              <p>98% van de Google-klikken op <a href="https://www.kortio.app">kortio.app</a> komt binnen op een eigen pagina per merk.</p>
            </div>
            <div className="stap" data-punt={1}>
              <h2>Een site in vijf talen</h2>
              <p><a href="https://www.tricoathletes.com/nl">tricoathletes.com</a> legt de app uit in het Nederlands, Engels, Duits, Frans en Spaans.</p>
            </div>
            <div className="stap" data-punt={2}>
              <h2>Een site die één ding uitlegt</h2>
              <p>200 stappen is 1 minuut. Op <a href="https://www.social-steps.com">social-steps.com</a> snap je dat in één scherm.</p>
            </div>
            <div className="kiezers">
              {["kortio.app", "tricoathletes.com", "social-steps.com"].map((naam, i) => <button key={naam} type="button" data-naar={i}>{naam}</button>)}
            </div>
            <Beeld naam="site-julies" alt="Voorpagina van een webshop met houten kindercadeaus" breed />
          </div>
        </section>

        <section data-fase="diensten" data-speel="0.1:0.1:2.4,0.3:1.1:2.2,0.5:1.1:2.2,0.7:1.1:2.2,0.9:1.1" data-delen="5" className="scene" aria-label="Diensten">
          <div className="vast"><Keuze kop="Dit kan ik voor je maken" items={diensten} /></div>
        </section>

        <section data-fase="over" className="over" aria-label="Over Bart">
          <div data-tekst>
            <h2>Ik ben Bart van Gemert. Bartio, dat ben ik.</h2>
            <div className="kolommen">
              <p>Bij mij geen accountmanager die het doorgeeft aan een ontwerper die het doorgeeft aan een bouwer. Je belt of mailt met de persoon die de code schrijft.</p>
              <p>Ik bouw ook mijn eigen apps. Kortio, Trico en Social Steps heb ik zelf bedacht, gemaakt en in de winkels gezet. Ik weet dus wat er na de lancering nog komt.</p>
              <p>We beginnen klein. Je ziet snel een eerste versie die echt werkt, en stuurt bij voordat het af is.</p>
            </div>
            <Link className="link" href="/portfolio">Bekijk al mijn werk</Link>
          </div>
        </section>

        <Contact />
      </div>
    </>
  );
}
