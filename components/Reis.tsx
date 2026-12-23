import type { ReactNode } from "react";
import Podium from "@/components/Podium";
import Naamveld from "@/components/Naamveld";

/** Vanaf en tot welk deel van de scroll een tekst zichtbaar is (0 tot 1). */
export const stap = (van = -1, tot = 2) => ({ "data-van": van, "data-tot": tot });

export function Reis({ children }: { children: ReactNode }) {
  return <><Podium /><div className="reis">{children}</div></>;
}

export function Begin({ woord, kop, children }: { woord: string; kop: string; children: ReactNode }) {
  return (
    <section data-fase="start" data-woord={woord} className="start">
      <div className="start-tekst"><h1>{kop}</h1><div className="start-rechts">{children}</div></div>
    </section>
  );
}

type SceneProps = { fase: string; id?: string; rechts?: boolean; lang?: boolean; beeld?: string; alt?: string; breed?: boolean; children: ReactNode; "data-samen"?: string };
export function Scene({ fase, id, rechts, lang, beeld, alt, breed, children, ...rest }: SceneProps) {
  return (
    <section data-fase={fase} id={id} className={`scene${rechts ? " rechts" : ""}${lang ? "" : " kort"}`} {...rest}>
      <div className="vast">
        {children}
        {/* Alleen zichtbaar in de rustige versie zonder 3D. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {beeld && <img className={`stilbeeld${breed ? " breed" : ""}`} src={`/3d/${beeld}.webp`} alt={alt ?? ""} loading="lazy" />}
      </div>
    </section>
  );
}

export function Contact({ kop = "Wat zetten we ertussen?" }: { kop?: string }) {
  return (
    <section data-fase="contact" id="contact" className="contact" aria-labelledby="contact-kop">
      <div><h2 id="contact-kop">{kop}</h2><Naamveld /></div>
    </section>
  );
}
