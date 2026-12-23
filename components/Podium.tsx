"use client";
import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import type { Wereld } from "@/lib/scene/wereld";

/** Het vaste 3D-doek achter de pagina. Zonder WebGL of met 'minder beweging' blijft de rustige versie met foto's staan. */
export default function Podium() {
  const doek = useRef<HTMLCanvasElement>(null);
  const [klaar, zetKlaar] = useState(0);

  useEffect(() => {
    const html = document.documentElement;
    if (html.classList.contains("stil")) return;
    let wereld: Wereld | undefined, weg = false;
    const lenis = new Lenis({ lerp: 0.11, anchors: true });
    let raf = requestAnimationFrame(function lus(t) { lenis.raf(t); raf = requestAnimationFrame(lus); });
    const naam = (e: Event) => wereld?.zetNaam((e as CustomEvent<string>).detail);
    addEventListener("bartio:naam", naam);
    import("@/lib/scene/wereld")
      .then((m) => m.maakWereld(doek.current!, (n) => !weg && zetKlaar(n)))
      .then((w) => { if (weg) w.stop(); else wereld = w; })
      .catch((fout) => { console.error(fout); html.classList.add("stil"); });
    return () => { weg = true; removeEventListener("bartio:naam", naam); cancelAnimationFrame(raf); lenis.destroy(); wereld?.stop(); delete html.dataset.toon; };
  }, []);

  return (
    <>
      <canvas ref={doek} className="doek" aria-hidden="true" />
      <div className={`laden${klaar >= 1 ? " weg" : ""}`} aria-hidden="true"><i style={{ transform: `scaleX(${klaar})` }} /></div>
    </>
  );
}
