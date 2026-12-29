"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MandjeKnop } from "@/components/schenk/Mandje";
export const Merk = () => <span className="merk">Wals</span>;
export const Kop = () => <header className="kop"><Link href="/wijn" className="kop-merk"><Merk /></Link><nav aria-label="Hoofdmenu"><Link href="/wijn/winkel">Winkel</Link><Link href="/wijn#doos" className="extra">Vul je doos</Link><MandjeKnop /></nav></header>;

/** Eén vraag bij de deur. In een echte winkel volgt bij het bestellen nog een officiële leeftijdscontrole. */
export function Deur() {
  const d = useRef<HTMLDialogElement>(null), [nee, zetNee] = useState(false);
  useEffect(() => { try { if (localStorage.getItem("wals-18") === "ja") return; } catch {} d.current?.showModal(); }, []);
  const ja = () => { try { localStorage.setItem("wals-18", "ja"); } catch {} d.current?.close(); };
  return (
    <dialog ref={d} className="deur" aria-labelledby="deur-kop" onCancel={(e) => e.preventDefault()}>
      {nee ? <><h2 id="deur-kop">Dan dansen we later.</h2><p>Deze winkel is er vanaf 18 jaar. Olijfolie mag gelukkig altijd.</p><div className="knoppen"><a className="knop" href="/olijfolie">Naar de olijfolie</a><button className="link" onClick={() => zetNee(false)}>Terug</button></div></>
        : <><h2 id="deur-kop">Ben je 18 of ouder?</h2><p>Wij verkopen wijn. Geen 18, geen alcohol.</p><div className="knoppen"><button className="knop" onClick={ja}>Ja, ik ben 18 of ouder</button><button className="link" onClick={() => zetNee(true)}>Nee</button></div></>}
    </dialog>
  );
}
