import Link from "next/link";
import Doek from "@/components/wals/Doek";
import { Doos, Kiezen, Walsen } from "@/components/wals/Spel";
import { wijnen } from "@/lib/wals/wijnen";

// eslint-disable-next-line @next/next/no-img-element
const Beeld = ({ naam, alt }: { naam: string; alt: string }) => <img className="stilbeeld" src={`/wijn/${naam}.webp`} alt={alt} loading="lazy" />;

export default function Wals() {
  return (
    <Doek>
      <main className="reis">
        <section data-fase="start"><div className="vast">
          <div className="paneel onder"><h1>Mag ik deze dans?</h1><div><p>Zes wijnen. Elke fles komt uit het land van zijn dans.</p><a className="knop" href="#flessen">Kies je danspartner</a></div></div>
          <Beeld naam="held" alt="Een glas rode wijn voor het woord Wals" /></div></section>
        <section data-fase="flessen" id="flessen" className="veegt"><div className="vast"><Kiezen />
          <div className="stilrij">{wijnen.map((w) => <Link key={w.id} href={`/wijn/winkel/${w.id}`}><Beeld naam={w.id} alt={`Fles ${w.naam}`} /><h2>{w.naam}</h2></Link>)}</div></div></section>
        <section data-fase="walsen"><div className="vast"><Walsen /></div></section>
        <section data-fase="doos" id="doos"><div className="vast"><Doos /><Beeld naam="doos" alt="Houten kist met zes flessen" /></div></section>
        <section data-fase="slot"><div className="vast"><div className="paneel onder"><h2>Nog één rondje.</h2><div><p>Vertel ons wat er op tafel staat. Wij kiezen de wijn.</p><Link className="knop" href="/wijn/winkel">Naar de winkel</Link></div></div></div></section>
      </main>
    </Doek>
  );
}
