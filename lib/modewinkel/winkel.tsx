"use client";
/**
 * De winkel onthoudt alles in de browser (IndexedDB): mandje, favorieten, bestellingen en wat merken toevoegen.
 * Er is dus geen server; andere tabbladen in dezelfde browser lopen live mee. In een echte winkel komt hier een database.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { COMMISSIE, GRATIS_VANAF, MERKEN, PRODUCTEN, VERZENDEN, type Merk, type Product } from "./data";

export type Regel = { slug: string; maat: string; aantal: number };
export type Status = "nieuw" | "ingepakt" | "verzonden" | "retour";
export type Deel = { merk: string; status: Status; regels: (Regel & { naam: string; prijs: number; foto: string })[]; code?: string };
export type Klant = { naam: string; email: string; postcode: string; nummer: string; straat: string; plaats: string };
export type Bestelling = { nr: string; tijd: number; klant: Klant; betaal: string; verzend: number; delen: Deel[] };
type Staat = { mand: Regel[]; hart: string[]; bestellingen: Bestelling[]; eigen: Product[]; merken: Merk[]; wijzig: Record<string, Partial<Product>>; actief: string };
const LEEG: Staat = { mand: [], hart: [], bestellingen: [], eigen: [], merken: [], wijzig: {}, actief: "kade-noord" };

function db(): Promise<IDBDatabase> {
  return new Promise((ja, nee) => { const r = indexedDB.open("nieuwe-garde-winkel", 1); r.onupgradeneeded = () => r.result.createObjectStore("s"); r.onsuccess = () => ja(r.result); r.onerror = () => nee(r.error); });
}
async function lees(): Promise<Staat | undefined> { const d = await db(); return new Promise((ja, nee) => { const r = d.transaction("s").objectStore("s").get("staat"); r.onsuccess = () => { d.close(); ja(r.result); }; r.onerror = () => { d.close(); nee(r.error); }; }); }
async function schrijf(s: Staat) { const d = await db(); return new Promise<void>((ja, nee) => { const t = d.transaction("s", "readwrite"); t.objectStore("s").put(s, "staat"); t.oncomplete = () => { d.close(); ja(); }; t.onerror = t.onabort = () => { d.close(); nee(t.error); }; }); }

export const uitbetaling = (d: Deel) => Math.round(d.regels.reduce((s, r) => s + r.prijs * r.aantal, 0) * (1 - COMMISSIE));

function maakWinkel(s: Staat, klaar: boolean, zet: (f: (s: Staat) => Staat) => void, open: boolean, zetOpen: (o: boolean) => void, melding: string, meld: (t: string) => void) {
  const alle = [...s.eigen, ...PRODUCTEN].map((p) => (s.wijzig[p.slug] ? { ...p, ...s.wijzig[p.slug] } : p));
  // Een nieuw merk zonder eigen beeld krijgt de foto van zijn eerste product, en staat pas in de lijst als er iets te koop is.
  const iedereen = [...s.merken.map((m) => ({ ...m, foto: m.foto || s.eigen.find((p) => p.merk === m.slug)?.fotos[0] || "" })), ...MERKEN], merken = iedereen.filter((m) => m.foto), merk = (slug: string) => iedereen.find((m) => m.slug === slug), product = (slug: string) => alle.find((p) => p.slug === slug);
  const regels = s.mand.flatMap((r) => { const p = product(r.slug); return p && !p.offline ? [{ ...r, p }] : []; });
  const som = regels.reduce((t, r) => t + r.p.prijs * r.aantal, 0), verzend = !som || som >= GRATIS_VANAF ? 0 : VERZENDEN;
  return {
    klaar, open, zetOpen, melding, meld, alle, producten: alle.filter((p) => !p.offline).sort((a, b) => b.sinds - a.sinds), merken, merk, product,
    hart: s.hart, bestellingen: s.bestellingen, actief: s.actief, regels, som, verzend, totaal: som + verzend, stuks: regels.reduce((t, r) => t + r.aantal, 0),
    kiesActief: (actief: string) => zet((s) => ({ ...s, actief })),
    wisselHart: (slug: string) => zet((s) => ({ ...s, hart: s.hart.includes(slug) ? s.hart.filter((h) => h !== slug) : [slug, ...s.hart] })),
    inMand: (slug: string, maat: string) => { const max = product(slug)?.maten[maat] ?? 0, nu = s.mand.find((r) => r.slug === slug && r.maat === maat)?.aantal ?? 0; if (nu >= max) { meld(`Je hebt alle ${max} al in je tas`); zetOpen(true); return; } zet((s) => { const er = s.mand.some((r) => r.slug === slug && r.maat === maat); return { ...s, mand: er ? s.mand.map((r) => (r.slug === slug && r.maat === maat ? { ...r, aantal: r.aantal + 1 } : r)) : [...s.mand, { slug, maat, aantal: 1 }] }; }); zetOpen(true); },
    lookInMand: (l: [string, string][]) => { zet((s) => { let mand = s.mand; for (const [slug, maat] of l) { const max = product(slug)?.maten[maat] ?? 0, er = mand.find((r) => r.slug === slug && r.maat === maat); if (er) mand = mand.map((r) => (r === er ? { ...r, aantal: Math.min(max, r.aantal + 1) } : r)); else if (max) mand = [...mand, { slug, maat, aantal: 1 }]; } return { ...s, mand }; }); zetOpen(true); },
    zetAantal: (slug: string, maat: string, n: number) => zet((s) => ({ ...s, mand: n < 1 ? s.mand.filter((r) => !(r.slug === slug && r.maat === maat)) : s.mand.map((r) => (r.slug === slug && r.maat === maat ? { ...r, aantal: Math.min(n, Math.max(1, product(slug)?.maten[maat] ?? 1)) } : r)) })),
    bestel: (klant: Klant, betaal: string) => {
      const nr = "DNG-" + String(Date.now()).slice(-6);
      const b: Bestelling = { nr, tijd: Date.now(), klant, betaal, verzend, delen: [...new Set(regels.map((r) => r.p.merk))].map((m) => ({ merk: m, status: "nieuw", regels: regels.filter((r) => r.p.merk === m).map((r) => ({ slug: r.slug, maat: r.maat, aantal: r.aantal, naam: r.p.naam, prijs: r.p.prijs, foto: r.p.fotos[0] })) })) };
      zet((s) => { const wijzig = { ...s.wijzig }; for (const r of regels) wijzig[r.slug] = { ...wijzig[r.slug], maten: { ...(wijzig[r.slug]?.maten ?? r.p.maten), [r.maat]: Math.max(0, (wijzig[r.slug]?.maten ?? r.p.maten)[r.maat] - r.aantal) } }; return { ...s, wijzig, mand: [], bestellingen: [b, ...s.bestellingen] }; });
      return nr;
    },
    zetStatus: (nr: string, mk: string, status: Status) => zet((s) => ({ ...s, bestellingen: s.bestellingen.map((b) => (b.nr !== nr ? b : { ...b, delen: b.delen.map((d) => (d.merk !== mk ? d : { ...d, status, code: status === "verzonden" ? d.code ?? "3S" + String(b.tijd).slice(-9) : d.code })) })) })),
    wijzig: (slug: string, w: Partial<Product>) => zet((s) => ({ ...s, wijzig: { ...s.wijzig, [slug]: { ...s.wijzig[slug], ...w } } })),
    voegToe: (p: Product) => zet((s) => ({ ...s, eigen: [p, ...s.eigen.filter((e) => e.slug !== p.slug)], wijzig: Object.fromEntries(Object.entries(s.wijzig).filter(([k]) => k !== p.slug)) })),
    haalWeg: (slug: string) => zet((s) => ({ ...s, eigen: s.eigen.filter((e) => e.slug !== slug), mand: s.mand.filter((r) => r.slug !== slug), hart: s.hart.filter((h) => h !== slug) })),
    beginMerk: (m: Merk) => zet((s) => ({ ...s, merken: [m, ...s.merken.filter((x) => x.slug !== m.slug)], actief: m.slug })),
    opnieuw: () => zet(() => LEEG),
  };
}
type Winkel = ReturnType<typeof maakWinkel>;
const Ctx = createContext<Winkel | null>(null);
export const useWinkel = () => useContext(Ctx)!;

export function WinkelRond({ children }: { children: React.ReactNode }) {
  const [s, zetS] = useState<Staat>(LEEG), [klaar, zetKlaar] = useState(false), [open, zetOpen] = useState(false), [melding, zetMelding] = useState("");
  const nu = useRef(s), kanaal = useRef<BroadcastChannel | null>(null), klok = useRef(0), geladen = useRef<Promise<void>>(Promise.resolve());
  const meld = useCallback((t: string) => { zetMelding(t); clearTimeout(klok.current); klok.current = window.setTimeout(() => zetMelding(""), 3200); }, []);
  useEffect(() => {
    const haal = () => lees().then((r) => { if (r) { nu.current = { ...LEEG, ...r }; zetS(nu.current); } }).catch(() => {}).finally(() => zetKlaar(true));
    geladen.current = haal(); const k = new BroadcastChannel("nieuwe-garde-winkel"); k.onmessage = haal; kanaal.current = k; return () => k.close();
  }, []);
  const zet = useCallback((f: (s: Staat) => Staat) => {
    // Eerst wachten tot het bewaarde mandje er is, anders overschrijft een snelle klik het.
    geladen.current.then(() => { nu.current = f(nu.current); zetS(nu.current); return schrijf(nu.current); }).then(() => kanaal.current?.postMessage(1)).catch(() => meld("Opslaan lukte niet. Is de opslag van je browser vol?"));
  }, [meld]);
  const w = useMemo(() => maakWinkel(s, klaar, zet, open, zetOpen, melding, meld), [s, klaar, zet, open, melding, meld]);
  return <Ctx.Provider value={w}>{children}</Ctx.Provider>;
}
