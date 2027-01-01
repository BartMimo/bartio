import Doek from "@/components/poedel/Doek";
import Link from "next/link";
import { InMandje, Lampjes, Maten, Nogeens, Pompen, Vullen } from "@/components/poedel/Spel";

// eslint-disable-next-line @next/next/no-img-element
const Beeld = ({ naam, alt, b = 1800, h = 1000 }: { naam: string; alt: string; b?: number; h?: number }) => <img className="stilbeeld" src={`/poedel/${naam}.webp`} width={b} height={h} alt={alt} loading="lazy" />;

export default function Poedel() {
  return (
    <Doek>
      <main className="reis">
        <section data-fase="start"><div className="vast">
          <div className="paneel onder"><h1>Lekker poedelen.</h1><div><p>Opblaasbad met zeedieren. 245 bij 145 bij 60 cm, voor € 50.</p><InMandje /></div></div>
          <Beeld naam="held" alt="Opgeblazen letters die het woord poedel vormen, drijvend in het opblaasbad" />
        </div></section>
        <section data-fase="pompen"><div className="vast"><Pompen /></div></section>
        <section data-fase="maat" id="maat" className="veegt"><div className="vast"><Maten /></div></section>
        <section data-fase="vullen"><div className="vast"><Vullen /></div></section>
        <section data-fase="bommetje"><div className="vast"><div className="paneel onder"><h2>Bommetje!</h2><div><p>Zet hem niet te dicht bij de was.</p><div className="knoppen"><Nogeens /></div></div></div><Beeld naam="plons" b={1600} alt="Het opblaasbad in de achtertuin, met de was aan de lijn" /></div></section>
        <section data-fase="avond"><div className="vast"><div className="paneel onder"><h2>Nog één keer dan.</h2><div><p>Het water heeft de hele dag in de zon gestaan. Wie gaat er nog even liggen?</p><div className="knoppen"><Link className="knop" href="/poedel/bestellen">Bekijk en bestel</Link><Lampjes /></div></div></div><Beeld naam="avond" b={1600} alt="Het opblaasbad in de avond, onder een snoer met lampjes" /></div></section>
      </main>
    </Doek>
  );
}
