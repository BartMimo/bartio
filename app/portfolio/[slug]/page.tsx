import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { werk } from "@/data/portfolio";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => werk.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, w = werk.find((x) => x.slug === slug);
  return w ? { title: w.titel, description: w.kort, alternates: { canonical: `https://www.bartio.nl/portfolio/${slug}` } } : {};
}

export default async function Project({ params }: Props) {
  const { slug } = await params, w = werk.find((x) => x.slug === slug);
  if (!w) notFound();
  return (
    <article className="blad">
      <h1>{w.titel}</h1>
      <p className="inleiding">{w.kort}</p>
      <Image className="groot" src={w.beeld} alt={`Voorpagina van ${w.titel}`} width={2560} height={1600} sizes="100vw" priority />
      <div className="lees">
        <h2>{w.soort}</h2>
        {w.verhaal.map((v) => <p key={v}>{v}</p>)}
        <h2>Hoe het gemaakt is</h2>
        <p>{w.techniek}</p>
        {w.status && <p>{w.status}</p>}
        {w.link && <p><a className="knop" href={w.link}>Bekijk {w.titel}</a></p>}
        <p><Link className="link" href="/portfolio">Terug naar al het werk</Link></p>
      </div>
    </article>
  );
}
