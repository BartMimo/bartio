"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { euro, type Merk, type Regel } from "@/lib/schenk/winkel";

type Stand = { merk: Merk; regels: Regel[]; aantal: number; totaal: number; erbij(r: Regel): void; zet(id: string, n: number): void; toon(): void; dicht(): void };
const Ctx = createContext<Stand | null>(null);
export const useMandje = () => useContext(Ctx)!;

/** Het mandje van Scheut en Wals. Blijft op dit toestel bewaard en gaat open zodra er iets in komt. */
export function MandjeRond({ merk, children }: { merk: Merk; children: React.ReactNode }) {
  const [regels, zetRegels] = useState<Regel[]>([]), klaar = useRef(false), venster = useRef<HTMLDialogElement>(null), kast = `${merk.id}-mandje`;
  useEffect(() => { try { const r = JSON.parse(localStorage.getItem(kast) ?? "[]"); if (Array.isArray(r)) zetRegels(r.filter((x) => x && typeof x.id === "string" && typeof x.naam === "string" && typeof x.prijs === "number" && x.aantal > 0)); } catch {} klaar.current = true; }, [kast]);
  useEffect(() => { if (klaar.current) try { localStorage.setItem(kast, JSON.stringify(regels)); } catch {} }, [regels, kast]);
  const aantal = regels.reduce((n, r) => n + r.aantal, 0), totaal = regels.reduce((n, r) => n + r.aantal * r.prijs, 0);
  const toon = () => { if (!venster.current?.open) venster.current?.showModal(); }, dicht = () => venster.current?.close();
  const zet = (id: string, n: number) => zetRegels((o) => (n < 1 ? o.filter((r) => r.id !== id) : o.map((r) => (r.id === id ? { ...r, aantal: Math.min(24, n) } : r))));
  const erbij = (r: Regel) => { zetRegels((o) => (o.some((x) => x.id === r.id) ? o.map((x) => (x.id === r.id ? { ...x, aantal: Math.min(24, x.aantal + r.aantal) } : x)) : [...o, r])); toon(); };
  const rest = merk.gratis - totaal;
  return (
    <Ctx value={{ merk, regels, aantal, totaal, erbij, zet, toon, dicht }}>
      {children}
      <dialog ref={venster} className="mandje" data-lenis-prevent aria-label="Je mandje" onClick={(e) => { if (e.target === e.currentTarget) dicht(); }}>
        <div className="mandje-in">
          <div className="mandje-kop"><h2>{merk.mandje}</h2><button className="link" onClick={dicht}>Sluiten</button></div>
          {!regels.length ? <div className="mandje-leeg"><p>{merk.leeg}</p><Link className="knop" href={merk.winkel ?? `${merk.pad}/winkel`} onClick={dicht}>{merk.kies}</Link></div> : <>
            <Regels />
            <div className="mandje-voet">
              {merk.bezorg ? <p>{merk.bezorg}</p> : <div className="gratis"><p>{rest > 0 ? <>Nog {euro(rest)} en de bezorging is gratis.</> : <>De bezorging is gratis.</>}</p><div aria-hidden="true"><i style={{ transform: `scaleX(${Math.min(1, totaal / merk.gratis)})` }} /></div></div>}
              <p className="som"><span>Totaal</span><strong>{euro(totaal)}</strong></p><Link className="knop" href={`${merk.pad}/afrekenen`} onClick={dicht}>Naar afrekenen</Link></div>
          </>}
        </div>
      </dialog>
    </Ctx>
  );
}

export function Regels() {
  const { regels, zet } = useMandje();
  return (
    <ul className="regels">
      {regels.map((r) => (
        <li key={r.id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={r.foto} alt="" width={88} height={110} />
          <div><h3>{r.naam}</h3><p>{r.sub}</p>
            <div className="stuks"><button aria-label={`Eén ${r.naam} minder`} onClick={() => zet(r.id, r.aantal - 1)}>−</button><span aria-live="polite">{r.aantal}</span><button aria-label={`Eén ${r.naam} meer`} onClick={() => zet(r.id, r.aantal + 1)}>+</button></div></div>
          <strong>{euro(r.aantal * r.prijs)}</strong>
        </li>))}
    </ul>
  );
}
export function MandjeKnop() { const { aantal, toon } = useMandje(); return <button className="mandjeknop" onClick={toon} aria-label={`Mandje, ${aantal} ${aantal === 1 ? "artikel" : "artikelen"}`}>Mandje{aantal > 0 && <b key={aantal}>{aantal}</b>}</button>; }
export function Erbij({ regel, children, className = "knop" }: { regel: Omit<Regel, "aantal">; children: React.ReactNode; className?: string }) { const { erbij } = useMandje(); return <button className={className} onClick={() => erbij({ ...regel, aantal: 1 })}>{children}</button>; }
