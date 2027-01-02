import Link from "next/link";

export default function Voet() {
  return (
    <footer className="voet">
      <p>Bartio is de eenmanszaak van Bart van Gemert.<br />Rogstraat 19, 5373 AP Herpen. KvK 42025522.</p>
      <p><a href="mailto:info@bartio.nl">info@bartio.nl</a></p>
      <nav aria-label="Voettekst">
        <Link href="/diensten">Wat ik doe</Link>
        <Link href="/ai-scan">AI-scan</Link>
        <Link href="/bedrijfsprocessen-optimaliseren-met-ai">Processen optimaliseren</Link>
        <Link href="/ai-consultant-uden">Uden en Oss</Link>
        <Link href="/portfolio">Werk</Link>
        <Link href="/bouwen">Websites en apps</Link>
        <Link href="/over">Over mij</Link>
      </nav>
    </footer>
  );
}
