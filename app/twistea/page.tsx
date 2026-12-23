import type { Metadata, Viewport } from "next";
import "./twistea.css";
import Doek from "@/components/twistea/Doek";
import { Kiezer, Kopje, Samenstellen } from "@/components/twistea/Proef";
import { heleNaam, smaken } from "@/lib/twistea/smaken";

const omschrijving = "Draai de Display, vul een smaak bij en zet je eigen kopje thee. Een ontwerpvoorstel van Bartio voor TwisTea.";
export const viewport: Viewport = { themeColor: "#ee9143" };
export const metadata: Metadata = {
  title: { absolute: "TwisTea in 3D | Concept van Bartio" },
  description: omschrijving,
  robots: { index: false, follow: false },
  alternates: { canonical: "https://www.bartio.nl/twistea" },
  icons: { icon: "/twistea/logo.png", apple: "/twistea/logo.png" },
  openGraph: { type: "website", locale: "nl_NL", url: "https://www.bartio.nl/twistea", title: "TwisTea in 3D", description: omschrijving, images: [{ url: "/twistea/deelbeeld.jpg", width: 1200, height: 630, alt: "De TwisTea Display in 3D" }] },
  twitter: { card: "summary_large_image", title: "TwisTea in 3D", description: omschrijving, images: ["/twistea/deelbeeld.jpg"] },
};

const vullen: [string, string][] = [
  ["Een smaak op?", "Zo zet je een volle koker op de Display."],
  ["1. Haal de bovenkant van de koker", "De thee zit in de onderste helft."],
  ["2. Giet de thee in de houder", "Door de doorzichtige wand zie je hoeveel erin zit."],
  ["3. Schuif de koker eroverheen", "Zo zie je meteen welke smaak waar zit."],
  ["Klaar om te draaien", "De volgende kop is weer één draai."],
];
const vulTijd = [0, 0.08, 0.32, 0.62, 0.87, 1.01];
// eslint-disable-next-line @next/next/no-img-element
const Beeld = ({ naam, alt }: { naam: string; alt: string }) => <img className="stilbeeld" src={`/twistea/${naam}.webp`} alt={alt} loading="lazy" />;

export default function Twistea() {
  return (
    <Doek>
      <header className="kop">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <a href="#top" className="logo"><img src="/twistea/logo.png" alt="TwisTea" width={64} height={64} /></a>
        <nav aria-label="Pagina"><a href="#smaken">Smaken</a><a href="#kopje">Zet een kopje</a><a href="#samenstellen">Stel samen</a></nav>
        <a className="knop klein" href="https://www.twistea.nl">Naar de winkel</a>
      </header>
      <main className="reis" id="top">
        <section data-fase="start" className="start"><div className="vast">
          <div className="start-tekst">
            <h1>Losse thee, in één draai in je kopje.</h1>
            <div><p>Zes smaken op één standaard. Draai aan de knop en er valt precies genoeg uit voor één kop.</p><a className="knop" href="#smaken">Bekijk de smaken</a></div>
          </div>
          <Beeld naam="display" alt="De TwisTea Display met zes kokers" />
        </div></section>

        <section data-fase="smaken" id="smaken" className="scene smaken rechts"><div className="vast">
          {smaken.map((s, i) => (
            <article key={s.id} className="stap" data-van="0" data-tot="1.01" data-smaak={i}>
              <h2>{heleNaam(s)}</h2>
              <p>{s.zin}</p>
              <dl><div><dt>Trekken</dt><dd>{s.minuten} minuten</dd></div><div><dt>Water</dt><dd>{s.graden} °C</dd></div><div><dt>Herkomst</dt><dd>{s.herkomst}</dd></div><div><dt>Cafeïne</dt><dd>{{ "veel cafeïne": "veel", "gemiddeld cafeïne": "gemiddeld", "zonder cafeïne": "geen" }[s.cafeine]}</dd></div></dl>
              <a className="link" href={s.url}>{s.knop}</a>
            </article>
          ))}
          <Kiezer />
          <Beeld naam="kokers" alt="De zes kokers van het startpakket" />
        </div></section>

        <section data-fase="vullen" className="scene vullen"><div className="vast">
          {vullen.map(([k, t], i) => <div key={k} className="stap" data-van={vulTijd[i]} data-tot={vulTijd[i + 1]}><h2>{k}</h2><p>{t}</p></div>)}
          <Beeld naam="boven" alt="De Display van boven gezien, met losse thee in de houders" />
        </div></section>

        <section data-fase="kopje" data-stops="0,1" id="kopje" className="scene kopje"><div className="vast"><Kopje /><Beeld naam="draaien" alt="Een hand draait aan de knop en de thee valt in het bakje" /></div></section>

        <section data-fase="fotos" data-stops="0,.5,1" className="scene fotos"><div className="vast">
          <div className="stap" data-van="0" data-tot="1.01"><h2>Altijd zes smaken bij de hand</h2><p>Op tafel, in de kast of mee naar buiten. Iedereen draait zijn eigen kopje.</p></div>
          <Beeld naam="bank" alt="De Display op een poef in de woonkamer" />
        </div></section>

        <section data-fase="stel" id="samenstellen" className="scene stelkeuze"><div className="vast"><Samenstellen /></div></section>

        <section data-fase="slot" className="scene slot"><div className="vast">
          <div className="start-tekst"><h2>Zin in thee gekregen?</h2><div><p>De Display, alle smaken en het zeefje vind je in de winkel van TwisTea.</p><a className="knop" href="https://www.twistea.nl">Naar twistea.nl</a></div></div>
        </div></section>
      </main>
      <footer className="voet">
        <p><strong>Dit is een ontwerpvoorstel van Bartio voor TwisTea.</strong> Het is niet de officiële webshop. Bestellen doe je op <a href="https://www.twistea.nl">twistea.nl</a>. Logo, foto&apos;s en productnamen zijn van TwisTea.</p>
        <a href="https://www.bartio.nl">Bekijk ander werk van Bartio</a>
      </footer>
    </Doek>
  );
}
