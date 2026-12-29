"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { VELD, type Product, type Status } from "@/lib/rookie/data";

const BASIS = "/rookie";
export const rustig = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- Bladeren zonder te laden. Alles heeft een eigen adres, dus terug en delen werken gewoon. ---- */
export function ga(naar: string, vervang = false) {
  const nu = location.pathname;
  const doel = naar.startsWith("?") ? nu + naar : BASIS + (naar === "/" ? "" : naar);
  history[vervang ? "replaceState" : "pushState"](null, "", doel);
  if (doel.split("?")[0] !== nu) scrollTo(0, 0);
}
/** Opent of sluit een venster boven de pagina, zonder de filters in het adres kwijt te raken. */
export function venster(naam: "p" | "b" | null, waarde = "", extra: Record<string, string> = {}) {
  const v = new URLSearchParams(location.search);
  for (const k of ["p", "b", "bij"]) v.delete(k);
  if (naam) v.set(naam, waarde);
  for (const [k, w] of Object.entries(extra)) v.set(k, w);
  history.pushState(null, "", location.pathname + (v.size ? `?${v}` : ""));
}
export function usePad() { const p = usePathname() ?? BASIS; return p.replace(/^\/rookie\/?/, "").split("/").filter(Boolean).map(decodeURIComponent); }
export function useVraag() { return useSearchParams() ?? new URLSearchParams(); }

type LProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & { naar?: string; p?: string; b?: string };
export function L({ naar, p, b, onClick, ...rest }: LProps) {
  const href = p ? `?p=${p}` : b ? `?b=${b}` : naar!.startsWith("?") ? naar! : BASIS + (naar === "/" ? "" : naar);
  return <a href={href} {...rest} onClick={(e) => { onClick?.(e); if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); if (p) venster("p", p); else if (b) venster("b", b); else ga(naar!); }} />;
}

/* ---- Beeld ---- */
export const klein = (foto: string) => foto.replace("-960.webp", "-480.webp").replace(/^(\/modewinkel\/p\/.*?)(-k)?\.webp$/, "$1-k.webp");
export const isLang = (p: { soort: string }) => ["jumpsuit", "broek"].includes(p.soort);
export function Foto({ p, groot }: { p: Pick<Product, "foto" | "veld" | "naam">; groot?: boolean }) {
  return <span className="foto" style={{ background: VELD[p.veld] }}>{p.foto && <img src={groot ? p.foto : klein(p.foto)} alt="" loading="lazy" draggable={false} />}</span>;
}
/** Kleding aan de stang. Een merk dat alleen een gewone foto aanlevert, hangt met die foto aan twee klemmen. */
export function Hangt({ p, groot }: { p: Pick<Product, "los" | "foto" | "soort">; groot?: boolean }) {
  return p.los ? <img className={`hangt${isLang(p) ? " lang" : ""}`} src={groot ? p.los : klein(p.los)} alt="" draggable={false} />
    : <span className="hangt klemmen"><i /><i />{p.foto && <img src={klein(p.foto)} alt="" draggable={false} />}</span>;
}
/** Laat de kleding slingeren, zoals op de site zelf. De muis geeft een zetje, een nieuwe bestelling ook. */
export function useSlinger(vak: React.RefObject<HTMLElement | null>, sleutel: unknown) {
  useEffect(() => {
    const el = vak.current; if (!el || rustig()) return;
    const st = [...el.querySelectorAll<HTMLElement>(".hangt")].map((e, i) => ({ e, hoek: i % 2 ? -.1 : .1, draai: 0, fase: i * 1.9 }));
    let zicht = false, loopt = 0, laatst = 0;
    const teken = (nu: number) => {
      const dt = Math.min(.04, Math.max(.001, (nu - laatst) / 1000)); laatst = nu;
      for (const s of st) { s.draai += (-Math.sin(s.hoek) * 26 - s.draai * 1.5 + Math.sin(nu / 1300 + s.fase) * .12) * dt; s.hoek = Math.max(-.32, Math.min(.32, s.hoek + s.draai * dt)); s.e.style.transform = `rotate(${s.hoek.toFixed(4)}rad)`; }
      loopt = zicht && !document.hidden ? requestAnimationFrame(teken) : 0;
    };
    const start = () => { if (!loopt && zicht && !document.hidden) { laatst = performance.now(); loopt = requestAnimationFrame(teken); } };
    const kijk = new IntersectionObserver(([x]) => { zicht = x.isIntersecting; start(); }); kijk.observe(el);
    const muis = (x: PointerEvent) => { if (x.pointerType !== "mouse") return; const s = st.find((q) => { const r = q.e.parentElement!.getBoundingClientRect(); return x.clientX > r.left && x.clientX < r.right && x.clientY > r.top && x.clientY < r.bottom; }); if (s) s.draai = Math.max(-1.1, Math.min(1.1, s.draai - x.movementX * .006)); };
    const zet = () => st.forEach((s, i) => { s.draai += (i % 2 ? -1 : 1) * 1.5; });
    el.addEventListener("pointermove", muis); addEventListener("rr-zwaai", zet); document.addEventListener("visibilitychange", start);
    return () => { cancelAnimationFrame(loopt); kijk.disconnect(); el.removeEventListener("pointermove", muis); removeEventListener("rr-zwaai", zet); document.removeEventListener("visibilitychange", start); };
  }, [vak, sleutel]);
}

/** Reuzenletters die precies de breedte vullen, door de letter zelf breder of smaller te maken. */
export function Passend({ tekst, meet = tekst, max = 260, als: Als = "h1", className = "" }: { tekst: string; meet?: string; max?: number; als?: "h1" | "p" | "span"; className?: string }) {
  const el = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const e = el.current!, vak = e.parentElement!, proef = document.createElement("span");
    proef.className = "passend proef"; proef.textContent = meet || " "; proef.setAttribute("aria-hidden", "true");
    const pas = () => {
      const ruimte = vak.clientWidth - parseFloat(getComputedStyle(vak).paddingLeft) - parseFloat(getComputedStyle(vak).paddingRight);
      if (ruimte < 20) return;
      vak.append(proef);
      const breed = (rek: number, maat: number) => { proef.style.fontStretch = `${rek}%`; proef.style.fontSize = `${maat}px`; return proef.getBoundingClientRect().width; };
      let maat = max; const smal = breed(84, maat); if (smal > ruimte) maat *= ruimte / smal;
      let laag = 84, hoog = 125; for (let i = 0; i < 7; i++) { const r = (laag + hoog) / 2; if (breed(r, maat) > ruimte) hoog = r; else laag = r; }
      proef.remove(); e.style.fontStretch = `${laag}%`; e.style.fontSize = `${maat * .995}px`;
    };
    pas(); let leeft = true; document.fonts.ready.then(() => leeft && pas());
    const o = new ResizeObserver(pas); o.observe(vak);
    return () => { leeft = false; o.disconnect(); proef.remove(); };
  }, [meet, max]);
  return <Als ref={el as never} className={`passend ${className}`}>{tekst}</Als>;
}
/** Een getal dat doorrolt als het verandert. */
export function useTel(doel: number) {
  const [nu, zet] = useState(doel), van = useRef(doel);
  useEffect(() => {
    if (rustig() || van.current === doel) { van.current = doel; zet(doel); return; }
    const a = van.current, t0 = performance.now(); let id = 0;
    const stap = (t: number) => { const k = Math.min(1, (t - t0) / 650), w = a + (doel - a) * (1 - (1 - k) ** 4); van.current = w; zet(w); if (k < 1) id = requestAnimationFrame(stap); else { van.current = doel; zet(doel); } };
    id = requestAnimationFrame(stap); return () => cancelAnimationFrame(id);
  }, [doel]);
  return nu;
}

/* ---- Vensters ---- */
export function Venster({ sluit, titel, soort = "lade", children }: { sluit: () => void; titel: string; soort?: "lade" | "midden" | "vol"; children: React.ReactNode }) {
  const d = useRef<HTMLDialogElement>(null), dicht = useRef(sluit); dicht.current = sluit;
  useEffect(() => { const e = d.current!, was = document.activeElement as HTMLElement | null; if (!e.open) e.showModal(); return () => { e.close(); was?.focus?.({ preventScroll: true }); }; }, []);
  return <dialog ref={d} className={soort} aria-label={titel} onCancel={(e) => { if (e.target !== d.current) return; e.preventDefault(); dicht.current(); }} onMouseDown={(e) => { if (e.target === d.current) dicht.current(); }}>{children}</dialog>;
}
export function Zeker({ titel, children, knop, doe, sluit }: { titel: string; children: React.ReactNode; knop: string; doe: () => void; sluit: () => void }) {
  return <Venster soort="midden" titel={titel} sluit={sluit}><div className="zeker"><h2>{titel}</h2>{children}<div className="knoppen"><button className="knop gevaar" onClick={() => { sluit(); doe(); }}>{knop}</button><button className="knop leeg" autoFocus onClick={sluit}>Toch niet</button></div></div></Venster>;
}

/* ---- Formulier ---- */
export function Veld({ naam, uitleg, fout, children }: { naam: string; uitleg?: string; fout?: string; children: (id: string) => React.ReactNode }) {
  const id = useId();
  return <div className={`veld${fout ? " fout" : ""}`}><label htmlFor={id}>{naam}</label>{children(id)}{(fout || uitleg) && <small>{fout || uitleg}</small>}</div>;
}
export function Tekst({ naam, waarde, zet, uitleg, fout, lang, type = "text", max }: { naam: string; waarde: string; zet: (t: string) => void; uitleg?: string; fout?: string; lang?: number; type?: string; max?: number }) {
  return <Veld naam={naam} uitleg={uitleg} fout={fout}>{(id) => lang ? <textarea id={id} rows={lang} value={waarde} maxLength={max} onChange={(e) => zet(e.target.value)} /> : <input id={id} type={type} value={waarde} maxLength={max} onChange={(e) => zet(e.target.value)} />}</Veld>;
}
/** Een getal intypen, ook met een komma. Wordt bewaard bij Enter of als je het veld verlaat. */
export function Getal({ waarde, zet, label, voor, na, min = 0, max = 99999, id }: { waarde: number; zet: (n: number) => void; label?: string; voor?: string; na?: string; min?: number; max?: number; id?: string }) {
  const toon = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ",")), [t, zetT] = useState(toon(waarde));
  useEffect(() => zetT(toon(waarde)), [waarde]);
  const klaar = () => { const n = Math.round(parseFloat(t.replace(",", ".")) * 100) / 100; if (!Number.isFinite(n) || n < min || n > max) return zetT(toon(waarde)); zetT(toon(n)); if (n !== waarde) zet(n); };
  return <span className="getal">{voor && <i>{voor}</i>}<input id={id} aria-label={label} inputMode="decimal" value={t} size={Math.max(2, t.length)} onFocus={(e) => e.target.select()} onChange={(e) => zetT(e.target.value.replace(/[^\d,.]/g, ""))} onBlur={klaar} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); zetT(toon(waarde)); } }} />{na && <i>{na}</i>}</span>;
}
export function Keuze<T extends string>({ opties, waarde, zet, label }: { opties: [T, string, number?][]; waarde: T; zet: (t: T) => void; label: string }) {
  return <div className="keuze" role="group" aria-label={label}>{opties.map(([w, t, n]) => <button key={w} type="button" aria-pressed={w === waarde} onClick={() => zet(w)}>{t}{n !== undefined && <small>{n}</small>}</button>)}</div>;
}
export function Schakel({ aan, zet, children }: { aan: boolean; zet: (a: boolean) => void; children: React.ReactNode }) {
  return <button type="button" className="schakel" role="switch" aria-checked={aan} onClick={() => zet(!aan)}><i />{children}</button>;
}
export function Leeg({ titel, children }: { titel: string; children?: React.ReactNode }) { return <div className="leegte"><div className="stang" /><h3>{titel}</h3>{children}</div>; }

export const STATUS: Record<Status, string> = { nieuw: "Te versturen", verzonden: "Onderweg", bezorgd: "Bezorgd", retour: "Retour" };
export function Etiket({ soort, children }: { soort: string; children: React.ReactNode }) { return <span className={`etiket ${soort}`}>{children}</span>; }

/** Verkleint een gekozen foto in de browser, zodat bewaren snel blijft. */
export async function leesFoto(b: File): Promise<string> {
  const f = await createImageBitmap(b), k = Math.min(1, 1100 / Math.max(f.width, f.height)), c = document.createElement("canvas");
  c.width = Math.round(f.width * k); c.height = Math.round(f.height * k); c.getContext("2d")!.drawImage(f, 0, 0, c.width, c.height);
  return c.toDataURL("image/webp", .85);
}
