import type { Metadata } from "next";
import Link from "next/link";
import Naamveld from "@/components/Naamveld";
import { gids, type Blok } from "@/data/gids";

const BASIS = "https://www.bartio.nl", BIJGEWERKT = "2027-01-02";
const anker = (k: string) => k.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const namen: Record<string, string> = { "/over": "Over Bart van Gemert", "/portfolio/boekhouding": "Mijn eigen boekhouding met AI" };

export function gidsMeta(pad: string): Metadata {
  const g = gids(pad), url = BASIS + pad;
  return { title: g.titel, description: g.omschrijving, alternates: { canonical: url }, openGraph: { type: "article", locale: "nl_NL", siteName: "Bartio", url, title: g.titel, description: g.omschrijving, images: [{ url: `/gids/${g.beeld}.jpg`, width: 1200, height: 630, alt: g.h1 }] }, twitter: { card: "summary_large_image", title: g.titel, description: g.omschrijving, images: [`/gids/${g.beeld}.jpg`] } };
}

function Deel({ b }: { b: Blok }) {
  return (
    <section id={anker(b.kop)}>
      <h2>{b.kop}</h2>
      {b.tekst?.map((t) => <p key={t}>{t}</p>)}
      {b.lijst && <ul>{b.lijst.map((t) => <li key={t}>{t}</li>)}</ul>}
      {b.stappen && <ol className="stappen">{b.stappen.map(([k, t]) => <li key={k}><h3>{k}</h3><p>{t}</p></li>)}</ol>}
      {b.twee && <div className="twee">{[[b.twee[0], b.twee[1]], [b.twee[2], b.twee[3]]].map(([k, l]) => <div key={k as string}><h3>{k}</h3><ul>{(l as string[]).map((t) => <li key={t}>{t}</li>)}</ul></div>)}</div>}
      {b.tabel && <div className="tabel"><table><thead><tr>{b.tabel[0].map((k) => <th key={k} scope="col">{k}</th>)}</tr></thead><tbody>{b.tabel[1].map((r) => <tr key={r[0]}>{r.map((c, i) => i ? <td key={i} data-k={b.tabel![0][i]}>{c}</td> : <th key={i} scope="row">{c}</th>)}</tr>)}</tbody></table></div>}
    </section>
  );
}

export default function Gids({ pad }: { pad: string }) {
  const g = gids(pad), url = BASIS + pad, dienst = pad.startsWith("/diensten/");
  const wie = { "@id": `${BASIS}/#bart` }, zaak = { "@id": `${BASIS}/#bedrijf` };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [["Bartio", BASIS], ...(dienst ? [["Wat ik doe", `${BASIS}/diensten`]] : []), [g.kort, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
      g.soort === "artikel"
        ? { "@type": "Article", headline: g.h1, description: g.omschrijving, url, image: `${BASIS}/gids/${g.beeld}.jpg`, author: wie, publisher: zaak, datePublished: BIJGEWERKT, dateModified: BIJGEWERKT, inLanguage: "nl" }
        : { "@type": "Service", name: g.h1, description: g.omschrijving, url, provider: zaak, areaServed: g.soort === "plaats" ? ["Uden", "Oss", "Veghel", "Herpen", "Schaijk", "Grave"].map((name) => ({ "@type": "City", name })) : { "@type": "Country", name: "Nederland" }, ...(pad === "/ai-scan" ? { offers: { "@type": "Offer", price: "500", priceCurrency: "EUR", url, priceSpecification: { "@type": "PriceSpecification", price: "500", priceCurrency: "EUR", valueAddedTaxIncluded: false } } } : {}) },
      { "@type": "FAQPage", mainEntity: g.vragen.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
    ],
  };
  return (
    <article className="gids">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      <header className="gids-kop">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/gids/${g.beeld}.webp`} alt="" width={1600} height={1000} fetchPriority="high" />
        <div>
          <nav aria-label="Kruimelpad"><Link href="/">Bartio</Link>{dienst && <> / <Link href="/diensten">Wat ik doe</Link></>}</nav>
          <h1>{g.h1}</h1>
          <p>{g.intro}</p>
          <div className="meer"><a className="knop" href="#contact">Plan een kennismaking</a>{pad !== "/ai-scan" && <Link className="link" href="/ai-scan">Bekijk de scan</Link>}</div>
        </div>
      </header>
      <div className="gids-lijf">
        <nav className="inhoud" aria-label="Op deze pagina"><strong>Op deze pagina</strong>{g.blokken.map((b) => <a key={b.kop} href={`#${anker(b.kop)}`}>{b.kop}</a>)}<a href="#vragen">Veelgestelde vragen</a></nav>
        <div className="gids-tekst">
          {g.blokken.map((b) => <Deel key={b.kop} b={b} />)}
          <section id="vragen"><h2>Veelgestelde vragen</h2>{g.vragen.map(([v, a]) => <div key={v}><h3>{v}</h3><p>{a}</p></div>)}</section>
          <p className="door">Geschreven door <Link href="/over">Bart van Gemert</Link>, bijgewerkt op 2 januari 2027.</p>
          <nav className="ook" aria-label="Lees ook"><h2>Lees ook</h2>{g.ook.map((p) => <Link key={p} href={p}>{namen[p] ?? gids(p).kort}</Link>)}</nav>
        </div>
      </div>
      <section className="gids-contact" id="contact" aria-labelledby="gids-contact-kop"><h2 id="gids-contact-kop">Wat kost jullie te veel tijd?</h2><Naamveld los /></section>
    </article>
  );
}
