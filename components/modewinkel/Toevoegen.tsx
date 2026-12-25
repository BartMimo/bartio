"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { euro, KLEUREN, MATEN, SOORTEN, type Product } from "@/lib/modewinkel/data";
import { laad, maakKlaar, vak, zoekSnede, type Snede } from "@/lib/modewinkel/foto";
import { useWinkel } from "@/lib/modewinkel/winkel";

type Foto = { id: string; bron: HTMLCanvasElement | null; beeld: string; snede: Snede; tint: string; rand: string; kleur: string };
const slugVan = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "stuk";

/** Een product toevoegen of aanpassen. Verplicht: één foto, een naam, een prijs en minstens één maat. De rest vult de winkel zelf in. */
export function Toevoegen({ maker, begin, klaar, terug }: { maker: string; begin?: Product; klaar: (p: Product) => void; terug: () => void }) {
  const w = useWinkel(), m = w.maker(maker);
  const [fotos, zetFotos] = useState<Foto[]>(() => begin?.fotos.map((f, i) => ({ id: "b" + i, bron: null, beeld: f, snede: { x: 0.5, y: 0.5, zoom: 1 }, tint: begin.tint, rand: begin.rand, kleur: begin.kleur })) ?? []);
  const [nu, zetNu] = useState(0), [naam, zetNaam] = useState(begin?.naam ?? ""), [prijs, zetPrijs] = useState(begin ? String(begin.prijs / 100).replace(".", ",") : ""), [soort, zetSoort] = useState(begin?.soort ?? "Truien en vesten"), [kleur, zetKleur] = useState(begin?.kleur ?? ""), [stof, zetStof] = useState(begin?.stof ?? ""), [pas, zetPas] = useState(begin?.pasvorm ?? ""), [tekst, zetTekst] = useState(begin?.tekst ?? "");
  const [maten, zetMaten] = useState<Record<string, number>>(begin?.maten ?? {}), [bezig, zetBezig] = useState(false), [fout, zetFout] = useState(""), [boven, zetBoven] = useState(false), [toon, zetToon] = useState(false);
  const kies = useRef<HTMLInputElement>(null), teller = useRef(0);
  const lijst = maten["Eén maat"] !== undefined || soort === "Accessoires" ? MATEN.een : soort === "Broeken" ? MATEN.broek : MATEN.letters, f = fotos[Math.min(nu, fotos.length - 1)];
  const cent = Math.round(parseFloat(prijs.replace(/[€\s]/g, "").replace(",", ".")) * 100), gekozen = Object.keys(maten).filter((x) => lijst.includes(x));
  const mist = [!fotos.length && "een foto", naam.trim().length < 2 && "een naam", !(cent >= 100) && "een prijs", !gekozen.length && "een maat"].filter(Boolean) as string[];

  const erbij = async (bestanden: FileList | File[]) => {
    const b = [...bestanden].filter((x) => x.type.startsWith("image/") || /\.heic$/i.test(x.name)).slice(0, 4 - fotos.length); if (!b.length) { zetFout(fotos.length >= 4 ? "Vier foto's is genoeg. Haal er eerst een weg." : "Dit is geen foto. Kies een jpg, png of webp."); return; }
    zetBezig(true); zetFout("");
    for (const x of b) try { const bron = await laad(x), snede = zoekSnede(bron), k = maakKlaar(bron, snede); if (Math.min(bron.width, bron.height) < 700) zetFout("Deze foto is vrij klein. Hij werkt, maar een grotere foto wordt scherper."); zetFotos((o) => [...o, { id: "n" + teller.current++, bron, snede, ...k }]); } catch { zetFout(`${x.name} kan je browser niet openen. Sla hem op als jpg en probeer het opnieuw.`); }
    zetBezig(false);
  };
  const herken = kleur || fotos[0]?.kleur || "Grijs";
  const voorbeeld = useMemo(() => ({ naam: naam.trim() || "Naam van je product", prijs: cent >= 100 ? euro(cent) : "€ 0", tint: fotos[0]?.tint ?? "#c9b3d6" }), [naam, cent, fotos]);
  const sla = (e: React.FormEvent) => {
    e.preventDefault(); if (mist.length) { zetToon(true); return; }
    let slug = begin?.slug ?? slugVan(naam); if (!begin) while (w.product(slug)) slug += "-2";
    klaar({ slug, naam: naam.trim(), maker, prijs: cent, soort, kleur: herken, stof: stof.trim(), pasvorm: pas.trim(), tekst: tekst.trim(), maten: Object.fromEntries(gekozen.map((g) => [g, maten[g]])), fotos: fotos.map((x) => x.beeld), tint: fotos[0].tint, rand: fotos[0].rand, sinds: begin?.sinds ?? Date.now(), eigen: begin ? begin.eigen : true });
  };
  return (
    <form className="toevoegen" onSubmit={sla} style={{ "--stof": voorbeeld.tint } as React.CSSProperties}>
      <div className="toe-kop"><h2>{begin ? `${begin.naam} aanpassen` : "Nieuw product"}</h2><button type="button" className="link" onClick={terug}>Terug zonder opslaan</button></div>
      <div className="toe-foto">
        <input ref={kies} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) erbij(e.target.files); e.target.value = ""; }} />
        {f ? <Snijder key={f.id} foto={f} zet={(s) => zetFotos((o) => o.map((x) => (x.id === f.id ? { ...x, snede: s, ...maakKlaar(x.bron!, s) } : x)))} />
          : <button type="button" className={boven ? "sleep boven" : "sleep"} onClick={() => kies.current?.click()} onDragOver={(e) => { e.preventDefault(); zetBoven(true); }} onDragLeave={() => zetBoven(false)} onDrop={(e) => { e.preventDefault(); zetBoven(false); erbij(e.dataTransfer.files); }}><strong>{bezig ? "Foto wordt klaargezet" : "Kies een foto of sleep hem hierheen"}</strong><span>Een gewone foto van je telefoon is prima. Hang het kledingstuk voor een rustige muur, bij daglicht.</span></button>}
        {fotos.length > 0 && <div className="duimen">{fotos.map((x, i) => <span key={x.id}><button type="button" aria-label={`Foto ${i + 1}`} aria-pressed={x === f} onClick={() => zetNu(i)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={x.beeld} alt="" width={96} height={120} /></button><button type="button" className="link" onClick={() => { zetFotos(fotos.filter((y) => y !== x)); zetNu(0); }}>Weg</button></span>)}{fotos.length < 4 && <button type="button" className="nog" onClick={() => kies.current?.click()}>{bezig ? "Bezig" : "Nog een foto"}</button>}</div>}
        {fout && <p className="fouttekst" role="alert">{fout}</p>}
      </div>
      <div className="toe-velden">
        <label className="veld">Naam<input value={naam} onChange={(e) => zetNaam(e.target.value)} maxLength={48} placeholder="Trui Zeegras" /></label>
        <label className="veld">Verkoopprijs in euro<input value={prijs} onChange={(e) => zetPrijs(e.target.value)} inputMode="decimal" placeholder="89" />{cent >= 100 && <small>Jij krijgt {euro(Math.round(cent * 0.85))} per stuk</small>}</label>
        <label className="veld">Soort<select value={soort} onChange={(e) => { zetSoort(e.target.value); if ((e.target.value === "Broeken") !== (soort === "Broeken") || e.target.value === "Accessoires" || soort === "Accessoires") zetMaten({}); }}>{SOORTEN.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="veld">Kleur<select value={herken} onChange={(e) => zetKleur(e.target.value)}>{Object.keys(KLEUREN).map((k) => <option key={k}>{k}</option>)}</select>{!kleur && fotos.length > 0 && <small>Herkend uit je foto</small>}</label>
        <fieldset className="voorraadveld"><legend>Welke maten heb je, en hoeveel?</legend>{lijst.map((x) => { const er = maten[x] !== undefined; return <div key={x} className={er ? "er" : ""}><button type="button" aria-pressed={er} onClick={() => zetMaten((o) => { const k = { ...o }; if (er) delete k[x]; else k[x] = 1; return k; })}>{x}</button>{er && <input type="number" min={0} max={999} aria-label={`Aantal in maat ${x}`} value={maten[x]} onChange={(e) => zetMaten((o) => ({ ...o, [x]: Math.max(0, Math.min(999, Math.floor(+e.target.value) || 0)) }))} />}</div>; })}</fieldset>
        <details open={!!begin}><summary>Meer vertellen (mag, hoeft niet)</summary>
          <label className="veld">Beschrijving<textarea rows={3} value={tekst} onChange={(e) => zetTekst(e.target.value)} maxLength={400} placeholder="Wat maakt dit stuk bijzonder?" /></label>
          <label className="veld">Stof<input value={stof} onChange={(e) => zetStof(e.target.value)} placeholder="100% wol" /></label><label className="veld">Hoe valt het?<input value={pas} onChange={(e) => zetPas(e.target.value)} placeholder="Ruim, neem je eigen maat" /></label></details>
      </div>
      <aside className="toe-voor">
        <h3>Zo komt het in de winkel</h3>
        <div className="kaart"><div className="kaart-beeld">{/* eslint-disable-next-line @next/next/no-img-element */ fotos[0] ? <img src={fotos[0].beeld} alt="Voorbeeld" width={480} height={600} /> : <div className="geenfoto" />}</div><div className="kaart-tekst"><h3>{voorbeeld.naam}</h3><span>{voorbeeld.prijs}</span><p>{m?.naam}</p></div></div>
        <button className="knop vol">{begin ? "Wijzigingen opslaan" : "Zet in de winkel"}</button>
        {toon && mist.length > 0 && <p className="fouttekst" role="alert">Er mist nog {mist.length > 1 ? mist.slice(0, -1).join(", ") + " en " + mist.at(-1) : mist[0]}.</p>}
      </aside>
    </form>
  );
}

/** Foto goed zetten: slepen en inzoomen. Het vak heeft altijd dezelfde vorm, daardoor blijft de winkel netjes. */
function Snijder({ foto, zet }: { foto: Foto; zet: (s: Snede) => void }) {
  const d = useRef<HTMLCanvasElement>(null), [s, zetS] = useState(foto.snede), pak = useRef<{ x: number; y: number; s: Snede } | null>(null), b = foto.bron;
  useEffect(() => { const c = d.current; if (!c || !b) return; const v = vak(b, s), x = c.getContext("2d")!; x.imageSmoothingQuality = "high"; x.drawImage(b, v.l, v.t, v.w, v.h, 0, 0, c.width, c.height); }, [b, s]);
  // eslint-disable-next-line @next/next/no-img-element
  if (!b) return <div className="snijder"><img src={foto.beeld} alt="" /></div>;
  const vast = (n: Snede): Snede => { const v = vak(b, n); return { zoom: n.zoom, x: (v.l + v.w / 2) / b.width, y: (v.t + v.h / 2) / b.height }; };
  const schuif = (dx: number, dy: number) => { const n = vast({ ...s, x: s.x + dx, y: s.y + dy }); zetS(n); zet(n); };
  return (
    <div className="snijder">
      <canvas ref={d} width={800} height={1000} tabIndex={0} role="img" aria-label="Uitsnede van je foto. Sleep of gebruik de pijltjes om te schuiven."
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pak.current = { x: e.clientX, y: e.clientY, s }; }}
        onPointerMove={(e) => { const p = pak.current; if (!p) return; const r = e.currentTarget.getBoundingClientRect(), v = vak(b, p.s); zetS(vast({ ...p.s, x: p.s.x - ((e.clientX - p.x) / r.width) * (v.w / b.width), y: p.s.y - ((e.clientY - p.y) / r.height) * (v.h / b.height) })); }}
        onPointerUp={() => { pak.current = null; zet(s); }} onPointerCancel={() => { pak.current = null; }}
        onKeyDown={(e) => { const k = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key]; if (k) { e.preventDefault(); schuif(k[0], k[1]); } }} />
      <label>Inzoomen<input type="range" min={1} max={3} step={0.02} value={s.zoom} onChange={(e) => zetS(vast({ ...s, zoom: +e.target.value }))} onPointerUp={() => zet(s)} onKeyUp={() => zet(s)} /></label>
    </div>
  );
}
