"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { maakScroll } from "@/lib/scrol";
import type { Slag, Uitslag, Wereld } from "@/lib/prik/wereld";

type Stand = { wereld: React.RefObject<Wereld | null>; toon: number; slag: Slag; uitslag: Uitslag | null; keus: number[]; dicht: boolean };
const Ctx = createContext<Stand | null>(null);
export const usePrik = () => useContext(Ctx)!;

/** Het vaste 3D-doek achter de voorpagina, met de stand die de knoppen nodig hebben. */
export default function Doek({ children }: { children: React.ReactNode }) {
  const doek = useRef<HTMLCanvasElement>(null), wereld = useRef<Wereld | null>(null);
  const [laden, zetLaden] = useState(0), [toon, zetToon] = useState(0), [slag, zetSlag] = useState<Slag>("prikt"), [uitslag, zetUitslag] = useState<Uitslag | null>(null), [keus, zetKeus] = useState<number[]>([]), [dicht, zetDicht] = useState(false);
  useEffect(() => {
    const html = document.documentElement; if (html.classList.contains("stil")) return;
    let weg = false; const stopScroll = maakScroll();
    import("@/lib/prik/wereld").then((m) => (weg ? null : m.maakWereld(doek.current!, (x) => {
      if (weg) return; if (x.laden !== undefined) zetLaden(x.laden); if (x.toon !== undefined) zetToon(x.toon); if (x.slag) zetSlag(x.slag); if (x.uitslag) zetUitslag(x.uitslag); if (x.keus) zetKeus(x.keus); if (x.dicht !== undefined) zetDicht(x.dicht);
    }))).then((w) => { if (weg) w?.stop(); else wereld.current = w; }).catch((f) => { console.error(f); html.classList.add("stil"); });
    return () => { weg = true; stopScroll(); wereld.current?.stop(); wereld.current = null; };
  }, []);
  return (
    <Ctx value={{ wereld, toon, slag, uitslag, keus, dicht }}>
      <canvas ref={doek} className="doek" aria-hidden="true" /><div className="mist" aria-hidden="true" />
      <div className={`laden${laden >= 1 ? " weg" : ""}`} aria-hidden="true"><i style={{ transform: `scaleX(${laden})` }} /></div>
      {children}
    </Ctx>
  );
}
