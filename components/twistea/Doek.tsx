"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import type { Kopje, Wereld } from "@/lib/twistea/wereld";

type Stand = { wereld: React.RefObject<Wereld | null>; kopje: Kopje; smaak: number; toon: number; keus: (number | null)[] };
const Ctx = createContext<Stand | null>(null);
export const useThee = () => useContext(Ctx)!;

/** Het vaste 3D-doek achter de pagina, met de stand die de knoppen op de pagina nodig hebben. */
export default function Doek({ children }: { children: React.ReactNode }) {
  const doek = useRef<HTMLCanvasElement>(null), wereld = useRef<Wereld | null>(null);
  const [laden, zetLaden] = useState(0), [kopje, zetKopje] = useState<Kopje>("klaar"), [smaak, zetSmaak] = useState(0), [toon, zetToon] = useState(0);
  const [keus, zetKeus] = useState<(number | null)[]>(Array(6).fill(null));

  useEffect(() => {
    const html = document.documentElement; if (html.classList.contains("stil")) return;
    let weg = false; const lenis = new Lenis({ lerp: 0.1, anchors: true });
    let raf = requestAnimationFrame(function lus(t) { lenis.raf(t); raf = requestAnimationFrame(lus); });
    import("@/lib/twistea/wereld").then((m) => m.maakWereld(doek.current!, (x) => {
      if (weg) return; if (x.laden !== undefined) zetLaden(x.laden); if (x.kopje) zetKopje(x.kopje); if (x.smaak !== undefined) zetSmaak(x.smaak); if (x.toon !== undefined) zetToon(x.toon); if (x.keus) zetKeus(x.keus);
    })).then((w) => { if (weg) w.stop(); else wereld.current = w; }).catch((f) => { console.error(f); html.classList.add("stil"); });
    return () => { weg = true; cancelAnimationFrame(raf); lenis.destroy(); wereld.current?.stop(); wereld.current = null; };
  }, []);

  return (
    <Ctx value={{ wereld, kopje, smaak, toon, keus }}>
      <canvas ref={doek} className="doek" aria-hidden="true" />
      <div className="mist" aria-hidden="true" />
      <div className={`laden${laden >= 1 ? " weg" : ""}`} aria-hidden="true"><i style={{ transform: `scaleX(${laden})` }} /></div>
      {children}
    </Ctx>
  );
}
