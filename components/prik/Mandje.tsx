"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { euro, regelPrijs, series, vindSerie, type Regel } from "@/lib/prik/series";

type Stand = { regels: Regel[]; aantal: number; totaal: number; erbij(r: Omit<Regel, "sleutel">): void; zet(sleutel: string, aantal: number): void; toon(): void };
const Ctx = createContext<Stand | null>(null);
export const useMandje = () => useContext(Ctx)!;
const KAST = "prik-mandje";

/** Het mandje blijft op dit toestel bewaard en gaat open zodra er iets in komt. */
export function MandjeRond({ children }: { children: React.ReactNode }) {
  const [regels, zetRegels] = useState<Regel[]>([]), klaar = useRef(false), venster = useRef<HTMLDialogElement>(null);
  useEffect(() => { try { const r = JSON.parse(localStorage.getItem(KAST) ?? "[]"); if (Array.isArray(r)) zetRegels(r.filter((x) => x && (x.id === "mix" || vindSerie(x.id)) && x.aantal > 0)); } catch {} klaar.current = true; }, []);
  useEffect(() => { if (klaar.current) try { localStorage.setItem(KAST, JSON.stringify(regels)); } catch {} }, [regels]);
  const aantal = regels.reduce((n, r) => n + r.aantal, 0), totaal = regels.reduce((n, r) => n + r.aantal * regelPrijs(r), 0);
  const toon = () => { if (!venster.current?.open) venster.current?.showModal(); }, dicht = () => venster.current?.close();
  const zet = (sleutel: string, n: number) => zetRegels((o) => (n < 1 ? o.filter((r) => r.sleutel !== sleutel) : o.map((r) => (r.sleutel === sleutel ? { ...r, aantal: Math.min(20, n) } : r))));
  const erbij = (r: Omit<Regel, "sleutel">) => {
    const sleutel = [r.id, ...(r.keus ?? []), r.naam ?? ""].join("|");
    zetRegels((o) => (o.some((x) => x.sleutel === sleutel) ? o.map((x) => (x.sleutel === sleutel ? { ...x, aantal: Math.min(20, x.aantal + r.aantal) } : x)) : [...o, { ...r, sleutel }])); toon();
  };
  return (
    <Ctx value={{ regels, aantal, totaal, erbij, zet, toon }}>
      {children}
      <dialog ref={venster} className="mandje" aria-label="Je mandje" onClick={(e) => { if (e.target === e.currentTarget) dicht(); }}>
        <div className="mandje-in">
          <div className="mandje-kop"><h2>Je mandje</h2><button className="link" onClick={dicht}>Sluiten</button></div>
          {!regels.length ? <div className="mandje-leeg"><p>Nog leeg. Je slaat nu dus af vanaf een molshoop.</p><Link className="knop" href="/prik/winkel" onClick={dicht}>Kies je tees</Link></div> : <>
            <Regels />
            <div className="mandje-voet"><p><span>Totaal</span><strong>{euro(totaal)}</strong></p><Link className="knop" href="/prik/afrekenen" onClick={dicht}>Naar afrekenen</Link></div>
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
      {regels.map((r) => { const s = vindSerie(r.id), naam = s ? s.naam : r.naam ? `Doosje van ${r.naam}` : "Eigen mix"; return (
        <li key={r.sleutel}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/prik/${r.id}.webp`} alt="" width={96} height={96} />
          <div><h3>{naam}</h3><p>{r.keus ? r.keus.map((k) => series[k].naam).join(", ") : "12 tees"}</p>
            <div className="stuks"><button aria-label={`Eén ${naam} minder`} onClick={() => zet(r.sleutel, r.aantal - 1)}>−</button><span aria-live="polite">{r.aantal}</span><button aria-label={`Eén ${naam} meer`} onClick={() => zet(r.sleutel, r.aantal + 1)}>+</button></div></div>
          <strong>{euro(r.aantal * regelPrijs(r))}</strong>
        </li>); })}
    </ul>
  );
}

export const Merk = () => <span className="merk" aria-label="prik" role="img"><span aria-hidden="true">pr<i>ı</i>k</span></span>;

export function Kop() {
  const { aantal, toon } = useMandje();
  return (
    <header className="kop"><Link href="/prik" className="kop-merk"><Merk /></Link>
      <nav aria-label="Hoofdmenu"><Link href="/prik/winkel">Winkel</Link><button onClick={toon} aria-label={`Mandje, ${aantal} ${aantal === 1 ? "doosje" : "doosjes"}`}>Mandje{aantal > 0 && <b key={aantal}>{aantal}</b>}</button></nav>
    </header>
  );
}

export function InMandje({ id, klein }: { id: string; klein?: boolean }) {
  const { erbij } = useMandje(), [n, zetN] = useState(1);
  if (klein) return <button className="knop klein" onClick={() => erbij({ id, aantal: 1 })}>In mandje</button>;
  return (
    <div className="koop"><div className="stuks"><button aria-label="Eén minder" disabled={n < 2} onClick={() => zetN(n - 1)}>−</button><span aria-live="polite">{n}</span><button aria-label="Eén meer" disabled={n > 19} onClick={() => zetN(n + 1)}>+</button></div>
      <button className="knop" onClick={() => erbij({ id, aantal: n })}>In mijn mandje</button></div>
  );
}
