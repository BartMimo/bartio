import Link from "next/link";

export default function Kop() {
  return (
    <header className="kop">
      <Link href="/" className="merk" aria-label="Bartio, naar de voorpagina">&lt;Bartio&gt;</Link>
      <nav aria-label="Hoofdmenu">
        <Link href="/diensten">Wat ik doe</Link>
        <Link href="/portfolio">Werk</Link>
        <Link href="/over">Over mij</Link>
        <a href="#contact" className="knop klein">Contact</a>
      </nav>
    </header>
  );
}
