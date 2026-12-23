import Link from "next/link";
import Podium from "@/components/Podium";
import Naamveld from "@/components/Naamveld";

const stap = (van: number, tot: number) => ({ "data-van": van, "data-tot": tot });

function Beeld({ naam, alt, breed }: { naam: string; alt: string; breed?: boolean }) {
  // Alleen zichtbaar in de rustige versie zonder 3D.
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`stilbeeld${breed ? " breed" : ""}`} src={`/3d/${naam}.webp`} alt={alt} loading="lazy" />;
}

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

        <section data-fase="lagen" className="scene lang" aria-label="Wat er in een app zit">
          <div className="vast">
            <div className="stap" {...stap(-1, 0.1)}>
              <h2>Dit is Social Steps. We halen hem uit elkaar.</h2>
              <p>Een app van mezelf: je verdient schermtijd door te lopen. Scroll om te zien wat er achter het scherm zit.</p>
            </div>
            <div className="stap" {...stap(0.1, 0.3)}>
              <h2>Wat je ziet</h2>
              <p>Elke knop, kaart en kleur is voor deze app getekend. Jij krijgt ook geen sjabloon.</p>
            </div>
            <div className="stap" {...stap(0.3, 0.5)}>
              <h2>Wat het doet</h2>
              <p>De regels onder de motorkap. Hier: 11.842 stappen, gedeeld door 200, is 59 minuten.</p>
            </div>
            <div className="stap" {...stap(0.5, 0.7)}>
              <h2>Wat het onthoudt</h2>
              <p>Klanten, bestellingen of stappen. Veilig bewaard en alleen zichtbaar voor wie erbij mag.</p>
            </div>
            <div className="stap" {...stap(0.7, 2)}>
              <h2>Waar het op draait</h2>
              <p>Ik regel ook de App Store en Google Play. Social Steps staat in allebei.</p>
              <a className="link" href="https://www.social-steps.com">Bekijk Social Steps</a>
            </div>
            <Beeld naam="steps-dashboard" alt="Dashboard van Social Steps met 11.842 stappen en 59 verdiende minuten" />
          </div>
        </section>

        <section data-fase="trico" className="scene rechts" aria-label="Trico">
          <div className="vast">
            <div className="stap" {...stap(-1, 0.54)}>
              <h2>Trico traint je voor een triatlon</h2>
              <p>Je kiest je wedstrijd en je vrije dagen. De app maakt een plan voor zwemmen, fietsen en lopen, en past het aan als je week anders loopt.</p>
            </div>
            <div className="stap" {...stap(0.54, 2)}>
              <h2>En loopt mee op je pols</h2>
              <p>De Apple Watch laat zien of je op tempo ligt. Je telefoon kan thuisblijven.</p>
              <a className="link" href="https://www.tricoathletes.com/nl">Bekijk Trico</a>
            </div>
            <Beeld naam="trico-home" alt="Startscherm van Trico met 140 dagen tot Triatlon Nijmegen" />
          </div>
        </section>

        <section data-fase="kortio" className="scene" aria-label="Kortio">
          <div className="vast">
            <div className="stap" {...stap(-1, 2)}>
              <h2>Kortio vindt de kortingscode</h2>
              <p>Zoek een merk, kopieer de code en reken goedkoper af. Bijna 200 merken, zonder account. Op iPhone, Android en het web.</p>
              <a className="link" href="https://www.kortio.app">Bekijk Kortio</a>
            </div>
            <Beeld naam="kortio-merken" alt="Overzicht met merken in de Kortio-app" />
          </div>
        </section>

        <section data-fase="sites" className="scene lang midden" aria-label="Websites">
          <div className="vast">
            <div className="stap" {...stap(-1, 0.4)}>
              <h2>Een site die bezoekers krijgt</h2>
              <p>98% van de Google-klikken op <a href="https://www.kortio.app">kortio.app</a> komt binnen op een eigen pagina per merk.</p>
            </div>
            <div className="stap" {...stap(0.4, 0.68)}>
              <h2>Een site in vijf talen</h2>
              <p><a href="https://www.tricoathletes.com/nl">tricoathletes.com</a> legt de app uit in het Nederlands, Engels, Duits, Frans en Spaans.</p>
            </div>
            <div className="stap" {...stap(0.68, 2)}>
              <h2>Een site die één ding uitlegt</h2>
              <p>200 stappen is 1 minuut. Op <a href="https://www.social-steps.com">social-steps.com</a> snap je dat in één scherm.</p>
            </div>
            <Beeld naam="site-julies" alt="Voorpagina van een webshop met houten kindercadeaus" breed />
          </div>
        </section>

        <section data-fase="diensten" className="scene lang" aria-labelledby="diensten-kop">
          <div className="vast">
            <h2 id="diensten-kop" className="klein-kop">Dit kan ik voor je maken</h2>
            <ul className="diensten">
              {diensten.map(([naam, uitleg], i) => (
                <li key={naam} {...stap(i ? i / 5 : -1, i === 4 ? 2 : (i + 1) / 5)}>
                  <h3>{naam}</h3>
                  <p>{uitleg}</p>
                </li>
              ))}
            </ul>
          </div>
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

        <section data-fase="contact" id="contact" className="contact" aria-labelledby="contact-kop">
          <div>
            <h2 id="contact-kop">Wat zetten we ertussen?</h2>
            <Naamveld />
          </div>
        </section>
      </div>
    </>
  );
}
