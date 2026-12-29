"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { maakScroll } from "@/lib/scrol";

type Basis = { stop(): void };
type Meld<M> = (m: Partial<M> & { laden?: number }) => void;

/** Maakt het vaste 3D-doek van een voorpagina, met de stand die de knoppen nodig hebben. */
export function maakDoek<W extends Basis, M extends object>(laad: () => Promise<(c: HTMLCanvasElement, meld: Meld<M>) => Promise<W>>, begin: M) {
  const Ctx = createContext<{ wereld: React.RefObject<W | null>; stand: M } | null>(null);
  function Doek({ children }: { children: React.ReactNode }) {
    const doek = useRef<HTMLCanvasElement>(null), wereld = useRef<W | null>(null), [laden, zetLaden] = useState(0), [stand, zetStand] = useState(begin);
    useEffect(() => {
      const html = document.documentElement; if (html.classList.contains("stil")) return;
      let weg = false; const stopScroll = maakScroll();
      laad().then((maak) => (weg ? null : maak(doek.current!, ({ laden: l, ...rest }) => { if (weg) return; if (l !== undefined) zetLaden(l); if (Object.keys(rest).length) zetStand((o) => ({ ...o, ...rest })); })))
        .then((w) => { if (weg) w?.stop(); else wereld.current = w; }).catch((f) => { console.error(f); html.classList.add("stil"); });
      return () => { weg = true; stopScroll(); wereld.current?.stop(); wereld.current = null; };
    }, []);
    return (
      <Ctx value={{ wereld, stand }}>
        <canvas ref={doek} className="doek" aria-hidden="true" /><div className="mist" aria-hidden="true" />
        <div className={`laden${laden >= 1 ? " weg" : ""}`} aria-hidden="true"><i style={{ transform: `scaleX(${laden})` }} /></div>
        {children}
      </Ctx>
    );
  }
  return { Doek, useDoek: () => useContext(Ctx)! };
}
