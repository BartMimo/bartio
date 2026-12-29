"use client";
import { useEffect, useRef, useState } from "react";

/** Het product in 3D om rond te draaien. Tot het er is (of zonder 3D) staat de foto er. */
export default function Kijker({ soort, id, foto, alt, inhoud }: { soort: "blik" | "fles"; id: string; foto: string; alt: string; inhoud?: string }) {
  const doek = useRef<HTMLCanvasElement>(null), [aan, zetAan] = useState(false);
  useEffect(() => {
    if (document.documentElement.classList.contains("stil")) return; let stop: (() => void) | undefined, weg = false;
    const maak = soort === "blik" ? import("@/lib/scheut/kijker").then((m) => m.kijkBlik(doek.current!, id, inhoud)) : import("@/lib/wals/kijker").then((m) => m.kijkFles(doek.current!, id));
    maak.then((s) => { if (weg) s(); else { stop = s; zetAan(true); } }).catch((f) => console.error(f));
    return () => { weg = true; stop?.(); };
  }, [soort, id, inhoud]);
  return (
    <div className={`kijker${aan ? " aan" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={foto} alt={alt} width={800} height={1000} /><canvas ref={doek} aria-hidden="true" />{aan && <p>Draai hem rond</p>}
    </div>
  );
}
