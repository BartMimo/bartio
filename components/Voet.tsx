import Link from "next/link";

export default function Voet() {
  return (
    <footer className="voet">
      <p>Bartio is de eenmanszaak van Bart van Gemert.<br />Vezelstraat 20, 5411 AP Zeeland. KvK 42025522.</p>
      <p><a href="mailto:info@bartio.nl">info@bartio.nl</a></p>
      <nav aria-label="Voettekst">
        <Link href="/portfolio">Werk</Link>
        <Link href="/diensten">Diensten</Link>
        <Link href="/over">Over mij</Link>
      </nav>
    </footer>
  );
}
