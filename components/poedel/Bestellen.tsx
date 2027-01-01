"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Regels, useMandje } from "@/components/schenk/Mandje";
import { FOTO, KRAAN, MAAT, NAAM, PRIJS, TEGELS, bad, liters, regel, vultijd } from "@/lib/poedel/badjes";
import { euro } from "@/lib/schenk/winkel";

export function Product() {
  const [n, zetN] = useState(1), { erbij } = useMandje(), l = liters(bad);
  return (
    <div className="product-in foto-gras">
      <Kijker />
      <div className="product-tekst"><h1>Opblaasbad met zeedieren</h1><p className="groot">{bad.b} bij {bad.d} bij {bad.hoog} cm. Ruimte voor meer dan één kind, en hij past op een gewoon terras.</p>
        <p className="prijs"><strong>{euro(PRIJS)}</strong> inclusief btw</p>
        <div className="koop"><div className="stuks"><button aria-label="Eén minder" disabled={n < 2} onClick={() => zetN(n - 1)}>−</button><span aria-live="polite">{n}</span><button aria-label="Eén meer" disabled={n > 9} onClick={() => zetN(n + 1)}>+</button></div><button className="knop" onClick={() => erbij({ ...regel, aantal: n })}>In mandje{n > 1 ? `, ${euro(PRIJS * n)}` : ""}</button></div>
        <dl><div><dt>Buitenmaat</dt><dd>{MAAT}</dd></div><div><dt>Op je terras</dt><dd>{TEGELS[0]} bij {TEGELS[1]} tegels van 30 cm</dd></div><div><dt>Lagen</dt><dd>3, elk met een eigen ventiel</dd></div><div><dt>Water</dt><dd>ongeveer {l} liter, bij {bad.water} cm diep</dd></div><div><dt>Vullen</dt><dd>ongeveer {vultijd(l)}, bij {KRAAN} liter per minuut</dd></div><div><dt>Gewicht met water</dt><dd>ongeveer {l} kilo</dd></div></dl></div>
    </div>
  );
}

function Kijker() {
  const doek = useRef<HTMLCanvasElement>(null), [aan, zetAan] = useState(false);
  useEffect(() => {
    if (document.documentElement.classList.contains("stil")) return; const c = doek.current!; let stop: (() => void) | undefined, weg = false;
    import("@/lib/poedel/kijker").then((m) => (weg ? undefined : m.kijkBad(c))).then((s) => { if (!s) return; if (weg) s(); else { stop = s; zetAan(true); } }).catch((f) => console.error(f));
    return () => { weg = true; stop?.(); };
  }, []);
  return (
    <div className={`kijker${aan ? " aan" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={FOTO} alt="Blauw opblaasbad met zeedieren, gevuld met water" width={1400} height={1064} /><canvas ref={doek} aria-hidden="true" />{aan && <p>Draai hem rond</p>}
    </div>
  );
}

/** Iedereen kan tegels tellen. Het terras is op schaal. */
export function Past() {
  const [b, zetB] = useState(11), [d, zetD] = useState(7), [p, q] = TEGELS, recht = p <= b && q <= d, dwars = !recht && q <= b && p <= d;
  const schuif = (naam: string, w: number, zet: (n: number) => void, max: number) => <label><span>{naam}</span><output>{w} tegels</output><input type="range" min={3} max={max} value={w} onChange={(e) => zet(+e.target.value)} /></label>;
  return (
    <section className="past foto-gras" id="past">
      <div><h2>Past hij? Tel je tegels.</h2><p>Een gewone terrastegel is 30 bij 30 cm. Loop naar buiten, tel, en schuif.</p>
        <div className="schuiven">{schuif("Breed", b, zetB, 14)}{schuif("Diep", d, zetD, 10)}</div>
        <p className="antwoord" aria-live="polite">{recht || dwars ? <><strong>Hij past{dwars ? ", een kwartslag gedraaid" : ""}.</strong> Hij neemt {p} bij {q} tegels in.</> : <><strong>Dit wordt krap.</strong> Je hebt {p} bij {q} tegels nodig. Op het gras kan ook.</>}</p></div>
      <div className="terras"><div className="vloer" style={{ width: `${(b / 14) * 100}%`, height: `${(d / 10) * 100}%`, backgroundSize: `${100 / b}% ${100 / d}%` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={recht || dwars ? "" : "krap"} src="/poedel/boven.webp" alt="Het bad van boven, op schaal op je terras" width={900} height={533} style={{ width: `${(bad.b / 30 / b) * 100}%`, rotate: dwars || (!recht && d > b) ? "90deg" : "0deg" }} /></div></div>
    </section>
  );
}

const STAPPEN = [["Open het eerste ventiel", "Hier gaat de lucht in. Begin bij de onderste laag."], ["Druk het dicht", "Doe dit per laag, voordat je aan de volgende begint."], ["Open het tweede ventiel", "Klaar met zwemmen? Dan loopt de laag hierdoor snel leeg."]];
export const Ventielen = () => (
  <section className="ventielen"><div className="echt">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/poedel/echt.webp" alt={`${NAAM}: lichtblauw met een donkerblauwe rand en zeedieren rondom`} width={1716} height={1010} loading="lazy" /></div>
    <div><h2>Zo werkt het ventiel</h2><ol>{STAPPEN.map(([k, t], i) => <li key={k}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/poedel/ventiel-${i + 1}.webp`} alt="" width={512} height={512} loading="lazy" /><div><h3>{k}</h3><p>{t}</p></div></li>)}</ol></div></section>
);

/** Betalen is nog niet aangesloten. Deze pagina zegt dat eerlijk en vraagt daarom geen gegevens. */
export function Afrekenen() {
  const { merk, regels, totaal } = useMandje();
  if (!regels.length) return <main className="afrekenen klaar"><div><h1>{merk.leeg}</h1><div className="knoppen"><Link className="knop" href={merk.winkel!}>{merk.kies}</Link></div></div></main>;
  return <main className="afrekenen"><div><h1>De winkel is nog niet open</h1><p className="groot">Je kunt nog niet betalen. Je mandje blijft op dit toestel bewaard.</p></div>
    <aside className="bon"><h2>Je mandje</h2><Regels /><p className="som"><span>Totaal, zonder bezorging</span><strong>{euro(totaal)}</strong></p></aside></main>;
}
