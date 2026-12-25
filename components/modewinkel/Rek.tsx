"use client";
/// <reference types="react/canary" />
import Link from "next/link";
import { ViewTransition, useCallback, useEffect, useRef, useState } from "react";
import { euro, type Product } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";

/**
 * Het rek: gewone productfoto's hangen als smalle stroken naast elkaar. Waar je bent, gaat er een open.
 * De breedtes tellen altijd op tot de volle breedte, dus er verspringt niets. Het nieuwste product hangt vooraan.
 */
export function Rek({ producten }: { producten: Product[] }) {
  const w = useWinkel(), rek = useRef<HTMLDivElement>(null), [aan, zetAan] = useState(3), n = producten.length, vers = !!producten[0]?.eigen;
  const doel = useRef(3), plek = useRef(3), snel = useRef(0), raf = useRef(0), sleep = useRef<{ x: number; van: number; ver: boolean } | null>(null);
  const maat = useCallback(() => { const r = rek.current!, W = r.clientWidth, zicht = [...r.children].filter((c) => getComputedStyle(c).display !== "none").length, op = Math.min(r.clientHeight * 0.8, W * 0.74); return { W, zicht, op, dicht: (W - op) / Math.max(1, zicht - 1) }; }, []);
  const teken = useCallback(() => {
    const r = rek.current; if (!r) return; const { op, dicht } = maat();
    [...r.children].forEach((c, i) => { (c as HTMLElement).style.flexGrow = String(dicht + (op - dicht) * Math.max(0, 1 - Math.abs(i - plek.current))); });
  }, [maat]);
  const loop = useCallback(() => {
    cancelAnimationFrame(raf.current); let oud = performance.now(); const rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lus = (t: number) => {
      const dt = Math.min(0.032, (t - oud) / 1000 || 0.016); oud = t;
      snel.current += ((doel.current - plek.current) * 190 - snel.current * 26) * dt; plek.current += snel.current * dt;
      const klaar = rustig || (Math.abs(doel.current - plek.current) < 0.001 && Math.abs(snel.current) < 0.01); if (klaar) { plek.current = doel.current; snel.current = 0; }
      teken(); if (!klaar) raf.current = requestAnimationFrame(lus);
    };
    raf.current = requestAnimationFrame(lus);
  }, [teken]);
  const naar = useCallback((f: number) => { const m = maat().zicht - 1; doel.current = Math.min(m, Math.max(0, f)); zetAan(Math.round(doel.current)); loop(); }, [loop, maat]);

  useEffect(() => {
    // Eén keer bij binnenkomst: het rek schuift open.
    plek.current = Math.min(maat().zicht - 1, 9); naar(vers ? 0 : matchMedia("(max-width: 760px)").matches ? 2 : 3); // een eigen product hangt vooraan en gaat meteen open
    const o = new ResizeObserver(teken); o.observe(rek.current!); return () => { o.disconnect(); cancelAnimationFrame(raf.current); };
  }, [maat, naar, teken, n, vers]);

  const strook = (x: number) => { const { op, dicht, zicht } = maat(), t = Math.round(doel.current), l = t * dicht; return Math.min(zicht - 1, x < l ? Math.floor(x / dicht) : x < l + op ? t : t + 1 + Math.floor((x - l - op) / dicht)); };
  const nu = producten[Math.min(aan, n - 1)];
  return (
    <section className="held" style={{ "--stof": nu.tint } as React.CSSProperties}>
      <div className="held-kop">
        <h1>Kleding van makers die je nog niet kent</h1>
        <div className="held-nu">
          <Link href={`/modewinkel/product/${nu.slug}`}><strong>{nu.naam}</strong><span>{euro(nu.prijs)}</span></Link>
          <p>{w.maker(nu.maker)?.naam} uit {w.maker(nu.maker)?.plaats}</p>
          <div><button type="button" onClick={() => naar(aan - 1)} disabled={aan === 0}>Vorige</button><button type="button" onClick={() => naar(aan + 1)} disabled={aan >= n - 1}>Volgende</button></div>
        </div>
      </div>
      <div ref={rek} className="rek" role="group" aria-label="Nieuw binnen, blader met de pijltjes"
        onPointerMove={(e) => {
          const b = rek.current!.getBoundingClientRect();
          if (e.pointerType === "mouse") { const s = strook(e.clientX - b.left); if (s !== doel.current) naar(s); return; }
          const s = sleep.current; if (!s) return; const d = e.clientX - s.x; if (Math.abs(d) > 6) s.ver = true; if (s.ver) naar(s.van - d / (b.width * 0.13));
        }}
        onPointerDown={(e) => { if (e.pointerType !== "mouse") sleep.current = { x: e.clientX, van: doel.current, ver: false }; }}
        onPointerUp={() => { if (sleep.current?.ver) naar(Math.round(doel.current)); }}
        onPointerCancel={() => { sleep.current = null; naar(Math.round(doel.current)); }}
        onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); naar(aan + d); (rek.current!.children[Math.min(n - 1, Math.max(0, aan + d))] as HTMLElement).focus({ preventScroll: true }); }}>
        {producten.map((p, i) => (
          <Link key={p.slug} href={`/modewinkel/product/${p.slug}`} draggable={false} tabIndex={i === aan ? 0 : -1} aria-label={`${p.naam}, ${euro(p.prijs)}`} style={{ flexGrow: i === 3 ? 460 : 66 }}
            onFocus={(e) => { if (e.target.matches(":focus-visible") && i !== aan) naar(i); }}
            onClick={(e) => { const s = sleep.current; sleep.current = null; if (s?.ver) { e.preventDefault(); return; } if (i !== Math.round(doel.current)) { e.preventDefault(); naar(i); } }}>
            <ViewTransition name={`foto-${p.slug}`} share="morph" default="none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.fotos[0]} alt="" width={960} height={1200} draggable={false} fetchPriority={i < 5 ? "high" : "auto"} />
            </ViewTransition>
          </Link>
        ))}
      </div>
    </section>
  );
}
