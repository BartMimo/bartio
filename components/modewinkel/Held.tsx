"use client";
import gsap from "gsap";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CAMPAGNES, euro } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { Icoon } from "./Beeldmerk";

const DUUR = 7;
/**
 * Schermvullende campagnes in drie lagen: studiowand, woord, model. Het woord staat dus echt achter het model.
 * De letters vullen altijd de volle breedte en rekken bij een wissel uit van smal naar breed (variabel lettertype).
 */
export function Held() {
  const w = useWinkel(), vak = useRef<HTMLElement>(null), [nu, zetNu] = useState(0), [stil, zetStil] = useState(false), bezig = useRef(false), stand = useRef(0), klok = useRef<gsap.core.Tween | null>(null), [mee, zetMee] = useState(1);
  const c = CAMPAGNES[nu], p = w.product(c.product);

  // Lettergrootte uitrekenen: op een breed scherm brede letters, op een telefoon smalle en dus hogere.
  useLayoutEffect(() => {
    const el = vak.current!, meet = () => { const smal = el.clientWidth < 760, as = smal ? 75 : 125; el.style.setProperty("--as", String(as)); for (const r of el.querySelectorAll<HTMLElement>(".held-woord")) { r.style.fontSize = "100px"; const b = (r.firstChild as HTMLElement).getBoundingClientRect().width; r.style.fontSize = `${Math.min(((el.clientWidth * (smal ? 0.93 : 0.955)) / b) * 100, el.clientHeight * 0.62)}px`; } };
    meet(); document.fonts.ready.then(meet); const o = new ResizeObserver(meet); o.observe(el); return () => o.disconnect();
  }, []);

  const ga = useCallback((naar: number, kant = 1) => {
    const el = vak.current, n = (naar + CAMPAGNES.length) % CAMPAGNES.length; if (!el || bezig.current || n === stand.current) return;
    const L = el.querySelectorAll<HTMLElement>(".held-laag"), oud = L[stand.current], nieuw = L[n], q = (e: HTMLElement, s: string) => e.querySelectorAll(s);
    const klaar = () => { oud.classList.remove("aan"); gsap.set([oud, nieuw, ...q(oud, ".schuif,.held-woord span"), ...q(nieuw, ".schuif,.held-woord span,.held-woord i")], { clearProps: "transform,clipPath,zIndex,opacity,fontVariationSettings" }); bezig.current = false; };
    bezig.current = true; stand.current = n; zetMee(n + 1); zetNu(n); nieuw.classList.add("aan");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { gsap.fromTo(nieuw, { opacity: 0, zIndex: 3 }, { opacity: 1, duration: 0.3, onComplete: klaar }); return; }
    const as = +el.style.getPropertyValue("--as") || 125, smal = as === 125 ? 78 : 75, dik = as === 125 ? 720 : 300;
    gsap.set(nieuw, { zIndex: 3 }); gsap.set(oud, { zIndex: 1 });
    gsap.timeline({ defaults: { ease: "expo.inOut", duration: 1.35 }, onComplete: klaar })
      .fromTo(nieuw, { clipPath: kant > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0%)" }, 0)
      .fromTo(q(nieuw, ".schuif"), { xPercent: 30 * kant }, { xPercent: 0 }, 0)
      .fromTo(q(nieuw, ".held-woord span"), { xPercent: 45 * kant }, { xPercent: 0, duration: 1.7 }, 0)
      .to(q(oud, ".schuif"), { xPercent: -22 * kant }, 0).to(q(oud, ".held-woord span"), { xPercent: -50 * kant }, 0)
      .fromTo(q(nieuw, ".held-woord i"), { fontVariationSettings: `"wdth" ${smal}, "wght" ${dik}` }, { fontVariationSettings: `"wdth" ${as}, "wght" 760`, ease: "expo.out", duration: 1.5, stagger: { each: 0.05, from: kant > 0 ? "start" : "end" } }, 0.55);
  }, []);

  // Vanzelf verder, behalve als je pauzeert, met de muis op de knoppen staat of het beeld uit zicht is.
  useEffect(() => {
    if (stil || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = vak.current!, t = gsap.fromTo(el, { "--loop": 0 }, { "--loop": 1, duration: DUUR, ease: "none", onComplete: () => ga(stand.current + 1) }); klok.current = t;
    const o = new IntersectionObserver(([e]) => (e.isIntersecting ? t.play() : t.pause()), { threshold: 0.35 }); o.observe(el);
    return () => { o.disconnect(); t.kill(); };
  }, [nu, stil, ga]);

  // Diepte: het woord beweegt anders mee dan het model met de muis en met scrollen.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = vak.current!, x = gsap.quickTo(el, "--px", { duration: 0.9, ease: "power3" }), y = gsap.quickTo(el, "--py", { duration: 0.9, ease: "power3" });
    const muis = (e: PointerEvent) => { if (e.pointerType === "mouse") { x(e.clientX / innerWidth - 0.5); y(e.clientY / innerHeight - 0.5); } }, rol = () => el.style.setProperty("--rol", String(Math.min(1, scrollY / el.clientHeight)));
    el.addEventListener("pointermove", muis); addEventListener("scroll", rol, { passive: true }); return () => { el.removeEventListener("pointermove", muis); removeEventListener("scroll", rol); };
  }, []);

  const veeg = useRef(0);
  return (
    <section ref={vak} className="held" aria-roledescription="carrousel" aria-label="Campagnes" style={{ "--inkt": c.inkt, "--vlak": c.vlak } as React.CSSProperties} data-licht={c.inkt === "#ffffff" ? undefined : ""}
      onPointerDown={(e) => { veeg.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - veeg.current; if (e.pointerType !== "mouse" && Math.abs(d) > 45) ga(stand.current + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); }}>
      <div className="held-beeld" aria-hidden="true">
        {CAMPAGNES.map((k, i) => (
          <div key={k.id} className={i === 0 ? "held-laag aan" : "held-laag"} style={{ background: k.vlak }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="held-wand"><img className="schuif" src={i < Math.max(2, mee + 1) ? `/modewinkel/c/${k.id}.webp` : undefined} alt="" style={{ objectPosition: `${k.plek} 50%` }} fetchPriority={i ? "low" : "high"} /></div>
            <div className="held-woord" style={{ color: k.letters }}><span>{[...k.woord].map((l, j) => <i key={j}>{l}</i>)}</span></div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <div className="held-model"><img className="schuif" src={i < Math.max(2, mee + 1) ? `/modewinkel/c/${k.id}-m.webp` : undefined} alt="" style={{ objectPosition: `${k.plek} 50%` }} fetchPriority={i ? "low" : "high"} /></div>
          </div>))}
      </div>
      <div className="held-tekst">
        <h1 className="weg">De nieuwe garde, kleding van zeven merken in één winkel</h1>
        <div key={c.id} className="held-uitleg">{p && <p><Link href={`/modewinkel/product/${p.slug}`}>{p.naam}</Link><span>{w.merk(p.merk)?.naam}, {euro(p.prijs)}</span></p>}<Link className="knop wit" href={c.naar}>{c.knop}</Link></div>
        <div className="held-knoppen">
          {CAMPAGNES.map((k, i) => <button key={k.id} type="button" aria-label={`Campagne ${k.woord}`} aria-current={i === nu || undefined} onClick={() => ga(i, i > nu ? 1 : -1)}><span><i /></span></button>)}
          <button type="button" className="held-pauze" aria-label={stil ? "Campagnes afspelen" : "Campagnes stilzetten"} onClick={() => zetStil(!stil)}><Icoon naam={stil ? "speel" : "pauze"} /></button>
        </div>
      </div>
    </section>
  );
}
