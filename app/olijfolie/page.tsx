import Link from "next/link";
import Doek from "@/components/scheut/Doek";
import { Kiezen, Schenken } from "@/components/scheut/Spel";
import { olien } from "@/lib/scheut/olien";

// eslint-disable-next-line @next/next/no-img-element
const Beeld = ({ naam, alt }: { naam: string; alt: string }) => <img className="stilbeeld" src={`/olijfolie/${naam}.webp`} alt={alt} loading="lazy" />;

export default function Scheut() {
  return (
    <Doek>
      <main className="reis">
        <section data-fase="start"><div className="vast">
          <div className="paneel onder"><h1>Doe maar een scheut.</h1><div><p>Vier olijfoliën in blik. Ze heten naar wat je ermee doet.</p><a className="knop" href="#olien">Kies je olie</a></div></div>
          <Beeld naam="held" alt="Een rood blik schenkt olijfolie voor het woord scheut" />
        </div></section>
        <section data-fase="olien" id="olien" className="veegt"><div className="vast"><Kiezen />
          <div className="stilrij">{olien.map((o) => <Link key={o.id} href={`/olijfolie/winkel/${o.id}`} style={{ background: o.muur }}><Beeld naam={o.id} alt={`Blik ${o.naam}`} /><h2>{o.naam}</h2></Link>)}</div></div></section>
        <section data-fase="olijven"><div className="vast"><div className="paneel zij links"><h2>Ruim twee kilo olijven. Eén blik.</h2><p>Zoveel gaat er in een halve liter. We plukken ze in de herfst en persen ze dezelfde dag of de dag erna.</p><p className="alleen3d">Roer er gerust even doorheen.</p></div></div></section>
        <section data-fase="schenken"><div className="vast"><Schenken /></div></section>
        <section data-fase="slot"><div className="vast"><div className="paneel onder"><h2>Eén voor elke pan.</h2><div><p>Neem ze alle vier, in kleine blikjes van 250 ml.</p><Link className="knop" href="/olijfolie/winkel">Naar de winkel</Link></div></div><Beeld naam="set" alt="De vier blikken naast elkaar" /></div></section>
      </main>
    </Doek>
  );
}
