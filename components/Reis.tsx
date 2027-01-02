import type { ReactNode } from "react";
import Podium from "@/components/Podium";
import Naamveld from "@/components/Naamveld";

/** Vanaf en tot welk deel van de scroll een tekst zichtbaar is (0 tot 1). */
export const stap = (van = -1, tot = 2) => ({ "data-van": van, "data-tot": tot });

export function Reis({ children }: { children: ReactNode }) {
  return <><Podium /><div className="reis">{children}</div></>;
}

export function Begin({ woord, kop, papier, children }: { woord: string; kop: string; papier?: boolean; children: ReactNode }) {
  return (
    <section data-fase="start" data-woord={woord} data-papier={papier ? "" : undefined} className="start">
      <div className="start-tekst"><h1>{kop}</h1><div className="start-rechts">{children}</div></div>
    </section>
  );
}

type SceneProps = { fase: string; id?: string; rechts?: boolean; speel?: string; beeld?: string; alt?: string; breed?: boolean; children: ReactNode; "data-samen"?: string; "data-vormen"?: string };
export function Scene({ fase, id, rechts, speel = "1:4", beeld, alt, breed, children, ...rest }: SceneProps) {
  return (
    <section data-fase={fase} data-speel={speel} id={id} className={`scene${rechts ? " rechts" : ""}`} {...rest}>
      <div className="vast">
        {children}
        {/* Alleen zichtbaar in de rustige versie zonder 3D. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {beeld && <img className={`stilbeeld${breed ? " breed" : ""}`} src={`/3d/${beeld}.webp`} alt={alt ?? ""} loading="lazy" />}
      </div>
    </section>
  );
}

/** Een lijst die vanzelf doorloopt, of waar je zelf iets uit kiest. De volgorde hoort bij de punten in data-speel. */
export function Keuze({ kop, items, children }: { kop: string; items: string[][]; children?: ReactNode }) {
  return (
    <div className="keuze">
      <h2 className="klein-kop">{kop}</h2>
      <ul className="diensten">
        {items.map(([naam, uitleg], i) => (
          <li key={naam} data-punt={i}><h3><button type="button" data-naar={i}>{naam}</button></h3><p><span>{uitleg}</span></p></li>
        ))}
      </ul>
      {children}
    </div>
  );
}

export function Contact({ kop = "Wat kost jullie te veel tijd?" }: { kop?: string }) {
  return (
    <section data-fase="contact" id="contact" className="contact" aria-labelledby="contact-kop">
      <div><h2 id="contact-kop">{kop}</h2><Naamveld /></div>
    </section>
  );
}
