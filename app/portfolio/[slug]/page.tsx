import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Contact, Reis, Scene, stap } from "@/components/Reis";
import { werk } from "@/data/portfolio";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => werk.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, w = werk.find((x) => x.slug === slug);
  return w ? { title: w.titel, description: w.kort, alternates: { canonical: `https://www.bartio.nl/portfolio/${slug}` } } : {};
}

export default async function Project({ params }: Props) {
  const { slug } = await params, i = werk.findIndex((x) => x.slug === slug), w = werk[i];
  if (!w) notFound();
  const volgende = werk[(i + 1) % werk.length];
  return (
    <Reis>
      <Scene fase={w.fase} rechts={w.fase === "trico"} beeld={w.stil} alt={`${w.titel} in beeld`} breed={w.stil.startsWith("site")}>
        <div className="stap" {...stap()}>
          <h1>{w.titel}</h1>
          <p>{w.kort}</p>
          {w.link && <div className="meer"><a className="knop" href={w.link}>Bekijk {w.titel}</a></div>}
        </div>
      </Scene>
      <section data-fase="over" className="over">
        <div data-tekst className="lees">
          <h2>{w.soort}</h2>
          {w.verhaal.map((v) => <p key={v}>{v}</p>)}
          {w.status && <p>{w.status}</p>}
          <h2>Hoe het gemaakt is</h2>
          <p>{w.techniek}</p>
          <div className="meer">
            <Link className="link" href={`/portfolio/${volgende.slug}`}>Volgende: {volgende.titel}</Link>
            <Link className="link" href="/portfolio">Al het werk</Link>
          </div>
        </div>
      </section>
      <Contact kop="Zoiets voor jouw bedrijf?" />
    </Reis>
  );
}
