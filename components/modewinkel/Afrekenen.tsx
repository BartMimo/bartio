"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { euro, klein } from "@/lib/modewinkel/data";
import { useWinkel, type Klant } from "@/lib/modewinkel/winkel";

const LEEG: Klant = { naam: "", email: "", postcode: "", nummer: "", straat: "", plaats: "" };
const fouten = (k: Klant) => ({
  naam: k.naam.trim().length < 2 && "Vul je naam in", email: !/^\S+@\S+\.\S{2,}$/.test(k.email.trim()) && "Vul een e-mailadres in, zoals naam@voorbeeld.nl", postcode: !/^[1-9]\d{3}\s?[a-z]{2}$/i.test(k.postcode.trim()) && "Vul een postcode in, zoals 5211 AB",
  nummer: !/^\d+/.test(k.nummer.trim()) && "Vul je huisnummer in", straat: k.straat.trim().length < 2 && "Vul je straat in", plaats: k.plaats.trim().length < 2 && "Vul je woonplaats in",
}) as Record<keyof Klant, string | false>;

export function Afrekenen() {
  const w = useWinkel(), r = useRouter(), [k, zetK] = useState<Klant>(LEEG), [aan, zetAan] = useState<Partial<Record<keyof Klant, boolean>>>({}), [betaal, zetBetaal] = useState("iDEAL | Wero"), [weg, zetWeg] = useState(false), vorm = useRef<HTMLFormElement>(null);
  const f = fouten(k), pc = k.postcode.replace(/\s/g, "").toUpperCase(), nr = k.nummer.trim().match(/^\d+/)?.[0];
  // Straat en plaats opzoeken in het adresregister van de overheid (PDOK). Lukt dat niet, dan vul je ze zelf in.
  useEffect(() => {
    if (!/^[1-9]\d{3}[A-Z]{2}$/.test(pc) || !nr) return; const stop = new AbortController();
    const t = setTimeout(() => fetch(`https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=postcode:${pc}%20and%20huisnummer:${nr}&fq=type:adres&rows=1&fl=straatnaam,woonplaatsnaam`, { signal: stop.signal }).then((a) => a.json()).then((d) => { const a = d?.response?.docs?.[0]; if (a?.straatnaam) zetK((o) => ({ ...o, straat: a.straatnaam, plaats: a.woonplaatsnaam })); }).catch(() => {}), 350);
    return () => { clearTimeout(t); stop.abort(); };
  }, [pc, nr]);
  if (weg) return <div className="leeg hoog" role="status"><h1>Je bestelling wordt geplaatst</h1></div>;
  if (!w.groepen.length) return <div className="leeg hoog">{w.klaar && <><h1>Je mandje is leeg</h1><p>Kies eerst iets uit, dan kun je hier afrekenen.</p><Link className="knop" href="/modewinkel/winkel">Bekijk de winkel</Link></>}</div>;
  const veld = (n: keyof Klant, label: string, auto: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className={`veld v-${n}`}>{label}<input name={n} value={k[n]} autoComplete={auto} aria-invalid={!!(aan[n] && f[n])} aria-describedby={aan[n] && f[n] ? `f-${n}` : undefined} onChange={(e) => zetK({ ...k, [n]: e.target.value })} onBlur={() => { if (k[n]) zetAan((a) => ({ ...a, [n]: true })); }} {...extra} />{aan[n] && f[n] && <em id={`f-${n}`}>{f[n]}</em>}</label>);
  return (
    <form ref={vorm} className="afrekenen" noValidate onSubmit={(e) => {
      e.preventDefault(); const eerste = (Object.keys(f) as (keyof Klant)[]).find((n) => f[n]);
      if (eerste) { zetAan({ naam: true, email: true, postcode: true, nummer: true, straat: true, plaats: true }); vorm.current?.querySelector<HTMLInputElement>(`[name=${eerste}]`)?.focus(); return; }
      zetWeg(true); const nr = w.bestel({ ...k, postcode: pc.slice(0, 4) + " " + pc.slice(4) }, betaal); r.push(`/modewinkel/bestelling?nr=${nr}`);
    }}>
      <div>
        <h1>Afrekenen</h1>
        <p className="proef"><strong>Voorbeeldwinkel.</strong> Je betaalt niets en krijgt niets thuis. Wat je invult blijft in deze browser; alleen je postcode en huisnummer gaan naar PDOK om je straat op te zoeken. <button type="button" className="link" onClick={() => { zetK({ naam: "Sanne de Wit", email: "sanne@voorbeeld.nl", postcode: "5211 JX", nummer: "1", straat: "Markt", plaats: "'s-Hertogenbosch" }); zetAan({}); }}>Vul voorbeeldgegevens in</button></p>
        <fieldset className="velden"><legend>Waar mag het heen?</legend>
          {veld("naam", "Naam", "name")}{veld("email", "E-mailadres", "email", { type: "email", inputMode: "email" })}
          {veld("postcode", "Postcode", "postal-code")}{veld("nummer", "Huisnummer", "address-line2")}{veld("straat", "Straat", "address-line1")}{veld("plaats", "Plaats", "address-level2")}
        </fieldset>
        <fieldset className="betaal"><legend>Hoe wil je betalen?</legend>{["iDEAL | Wero", "Creditcard", "Achteraf betalen"].map((b) => <label key={b}><input type="radio" name="betaal" checked={betaal === b} onChange={() => zetBetaal(b)} />{b}</label>)}</fieldset>
      </div>
      <aside>
        <h2>Je bestelling</h2>
        {w.groepen.map((g) => <section key={g.slug}><h3>{g.m?.naam}</h3>{g.regels.map((r) => <p key={r.slug + r.maat} className="bon">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={klein(r.p.fotos[0])} alt="" width={48} height={60} /><span>{r.p.naam}<small>Maat {r.maat}, {r.aantal} {r.aantal === 1 ? "stuk" : "stuks"}</small></span><b>{euro(r.p.prijs * r.aantal)}</b></p>)}<p className="bon-verzend"><span>Verzending</span><b>{g.verzend ? euro(g.verzend) : "Gratis"}</b></p></section>)}
        <p className="totaal"><span>Totaal, inclusief btw</span><strong>{euro(w.totaal)}</strong></p>
        <button className="knop vol">Bestelling plaatsen</button><small>Proefbestelling, er wordt niets afgeschreven.</small>
      </aside>
    </form>
  );
}
