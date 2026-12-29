"use client";
/**
 * Het geheugen van het beheer. In deze proefversie staat alles in de browser van de bezoeker (IndexedDB), er is geen server.
 * Voor de echte versie komen hier de aanroepen naar de database van Rookie Rack; de schermen hoeven dan niet te veranderen.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DAG, begin, maakBestelling, type Bestelling, type Staat } from "./data";

function db(): Promise<IDBDatabase> {
  return new Promise((ja, nee) => { const r = indexedDB.open("rookie-beheer", 1); r.onupgradeneeded = () => r.result.createObjectStore("s"); r.onsuccess = () => ja(r.result); r.onerror = () => nee(r.error); });
}
async function lees(): Promise<Staat | undefined> { const d = await db(); return new Promise((ja, nee) => { const r = d.transaction("s").objectStore("s").get("staat"); r.onsuccess = () => { d.close(); ja(r.result); }; r.onerror = () => { d.close(); nee(r.error); }; }); }
async function schrijf(s: Staat) { const d = await db(); return new Promise<void>((ja, nee) => { const t = d.transaction("s", "readwrite"); t.objectStore("s").put(s, "staat"); t.oncomplete = () => { d.close(); ja(); }; t.onerror = t.onabort = () => { d.close(); nee(t.error); }; }); }

/** Kom je later terug, dan schuiven alle datums mee. Zo blijft 'de laatste 30 dagen' altijd gevuld. */
function schuif(s: Staat, nu: number): Staat {
  const d = Math.floor((nu - s.gemaakt) / DAG) * DAG;
  if (d < DAG) return s;
  const middag = (t: number) => new Date(t + d + 2 * 36e5).setHours(0, 0, 0, 0);
  return {
    ...s, gemaakt: s.gemaakt + d, merken: s.merken.map((m) => ({ ...m, sinds: m.sinds + d })), bezoek: s.bezoek.map((b) => ({ ...b, tijd: middag(b.tijd) })), log: s.log.map((l) => ({ ...l, tijd: l.tijd + d })),
    bestellingen: s.bestellingen.map((b) => ({ ...b, tijd: b.tijd + d, pakketten: b.pakketten.map((p) => ({ ...p, sinds: p.sinds + d })) })), aanmeldingen: s.aanmeldingen.map((a) => ({ ...a, tijd: a.tijd + d })), uitbetalingen: s.uitbetalingen.map((u) => ({ ...u, tijd: u.tijd + d })),
  };
}

export type Melding = { id: number; tekst: string; terug: boolean };
type Winkel = {
  s: Staat; melding: Melding | null; meld: (t: string) => void; sluitMelding: () => void; terug: () => void;
  /** Voert een wijziging uit, zet hem in het logboek en biedt 'Ongedaan maken' aan. */
  doe: (tekst: string, f: (s: Staat) => Staat, naar?: string) => void;
  proef: (merk?: string) => void; opnieuw: () => void;
};
const Ctx = createContext<Winkel | null>(null);
export const useWinkel = () => useContext(Ctx)!;

export function WinkelRond({ children, laden }: { children: React.ReactNode; laden: React.ReactNode }) {
  const [s, zet] = useState<Staat | null>(null), [melding, zetMelding] = useState<Melding | null>(null);
  const vorige = useRef<Staat | null>(null), nu = useRef<Staat | null>(null), klok = useRef(0), teller = useRef(0);
  nu.current = s;
  useEffect(() => { lees().catch(() => undefined).then((oud) => { const t = Date.now(); zet(oud?.bestellingen ? schuif(oud, t) : begin(t)); }); }, []);
  useEffect(() => { if (!s) return; const t = setTimeout(() => { schrijf(s).catch(() => {}); }, 250); return () => clearTimeout(t); }, [s]);
  const toon = useCallback((tekst: string, terug: boolean) => { zetMelding({ id: ++teller.current, tekst, terug }); clearTimeout(klok.current); klok.current = window.setTimeout(() => zetMelding(null), terug ? 8000 : 4500); }, []);
  const doe = useCallback((tekst: string, f: (s: Staat) => Staat, naar?: string) => {
    const oud = nu.current; if (!oud) return;
    vorige.current = oud;
    const nieuw = f(oud); nu.current = { ...nieuw, log: [{ tijd: Date.now(), tekst, naar }, ...nieuw.log].slice(0, 200) };
    zet(nu.current); toon(tekst, true);
  }, [toon]);
  const waarde = useMemo<Winkel | null>(() => s && {
    s, melding, doe, meld: (t) => toon(t, false), sluitMelding: () => zetMelding(null),
    terug: () => { if (vorige.current) { zet(vorige.current); vorige.current = null; toon("Ongedaan gemaakt", false); } },
    proef: (merk) => {
      const oud = nu.current!, tijd = Date.now(), live = oud.merken.filter((m) => m.status === "live"), op = Math.max(...oud.bestellingen.map((b) => +b.nr.slice(3))) + 1;
      const b: Bestelling | null = maakBestelling(Math.random, `RR-${op}`, tijd, live, oud.producten.filter((p) => p.live && (!merk || p.merk === merk) && Object.values(p.voorraad).some((n) => n > 0)));
      if (!b) return toon("Er hangt nu niets in de winkel, dus er kan niets worden besteld", false);
      const mijn = b.pakketten.reduce((t, p) => t + p.regels.reduce((x, r) => x + (r.prijs * r.pct) / 100, 0), 0);
      doe(`Nieuwe bestelling ${b.nr}: ${b.pakketten.flatMap((p) => p.regels.map((r) => r.naam)).join(" en ")}. Jij verdient € ${(merk ? b.pakketten.reduce((t, p) => t + p.regels.reduce((x, r) => x + r.prijs * r.aantal, 0), 0) - mijn : mijn).toFixed(2).replace(".", ",")}`, (x) => ({
        ...x, bestellingen: [b, ...x.bestellingen],
        producten: x.producten.map((p) => { const r = b.pakketten.flatMap((k) => k.regels).find((q) => q.p === p.id); return r ? { ...p, voorraad: { ...p.voorraad, [r.maat]: Math.max(0, (p.voorraad[r.maat] ?? 0) - 1) } } : p; }),
      }), `?b=${b.nr}`);
      window.dispatchEvent(new Event("rr-zwaai"));
    },
    opnieuw: () => { vorige.current = nu.current; zet(begin()); toon("Alle voorbeeldgegevens staan weer zoals in het begin", true); },
  }, [s, melding, doe, toon]);
  return waarde ? <Ctx.Provider value={waarde}>{children}</Ctx.Provider> : <>{laden}</>;
}
