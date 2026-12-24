import Link from "next/link";
import Doek from "@/components/prik/Doek";
import { EigenDoos, Series, Slaan } from "@/components/prik/Spel";
import { series } from "@/lib/prik/series";

// eslint-disable-next-line @next/next/no-img-element
const Beeld = ({ naam, alt }: { naam: string; alt: string }) => <img className="stilbeeld" src={`/prik/${naam}.webp`} alt={alt} loading="lazy" />;

export default function Prik() {
  return (
    <Doek>
      <main className="reis">
        <section data-fase="start" className="start"><div className="vast">
          <div className="onder"><h1>Prik ’m erin.</h1><div><p>Houten golftees met een grote mond. Twaalf in een schuifdoosje, zes series om uit te kiezen.</p><a className="knop" href="#series">Kies je tees</a></div></div>
          <Beeld naam="held" alt="Het woord prik in dikke rode letters op gras, met een golftee en bal als i" />
        </div></section>

        <section data-fase="series" id="series" className="scene series"><div className="vast"><Series />
          <div className="stilrij">{series.map((s) => <Link key={s.id} href={`/prik/winkel/${s.id}`} style={{ background: s.kamer }}><Beeld naam={s.id} alt={`Schuifdoosje ${s.naam} met losse tees`} /><h2>{s.naam}</h2></Link>)}</div>
        </div></section>

        <section data-fase="slag" data-stops="0,.5,1" id="slag" className="scene slag"><div className="vast">
          <div className="stap" data-van="0" data-tot="0.33"><h2>Eerst prikken.</h2><p>70 millimeter berkenhout. Duwen tot hij stevig staat, niet tot China.</p></div>
          <div className="stap" data-van="0.33" data-tot="0.66"><h2>Balletje erop.</h2><p>Blijft hij liggen? Mooi. Vanaf hier kan het alleen maar misgaan.</p></div>
          <Slaan />
        </div></section>

        <section data-fase="doos" id="doos" className="scene doos"><div className="vast"><EigenDoos /><div className="stap stiltekst"><h2>Maak je eigen doosje.</h2><p>Meng vier series en zet je naam erop. Dit onderdeel werkt alleen in de versie met beweging.</p></div><Beeld naam="mix" alt="Schuifdoosje met een eigen mix van tees" /></div></section>

        <section data-fase="slot" className="scene slot"><div className="vast">
          <div className="onder"><h2>Zes doosjes. Nul excuses.</h2><div><p>Aan je swing kunnen we niets doen. Aan je tees wel.</p><Link className="knop" href="/prik/winkel">Naar de winkel</Link></div></div>
        </div></section>
      </main>
    </Doek>
  );
}
