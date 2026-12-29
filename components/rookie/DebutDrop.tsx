"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useWinkel } from "@/lib/rookie/winkel";
import { maandMidden, type Merk } from "@/lib/rookie/data";
import { maandLang, maandNaam } from "@/lib/rookie/reken";
import { Hangt, L, useSlinger } from "./Basis";

/** Elke maand één merk bovenaan de homepage. Sleep een merk naar een andere maand, of kies het in de lijst. */
export default function DebutDrop() {
  const { s, doe } = useWinkel(), vak = useRef<HTMLDivElement>(null), [sleep, zetSleep] = useState<string | null>(null), [boven, zetBoven] = useState<number | null>(null);
  const maanden = useMemo(() => Array.from({ length: 12 }, (_, i) => maandMidden(Date.now(), i - 3)), []), nu = maanden[3];
  const van = (t: number) => s.merken.find((m) => m.drop && maandMidden(m.drop) === t), stuk = (m: Merk) => s.producten.find((p) => p.id === m.uitgelicht) ?? s.producten.find((p) => p.merk === m.id);
  const zet = (id: string, t: number) => {
    const m = s.merken.find((x) => x.id === id), er = van(t); if (!m || er?.id === id || t <= nu) return;
    const oud = m.drop && maandMidden(m.drop) > nu ? m.drop : null;
    doe(er ? `${m.naam} en ${er.naam} zijn gewisseld` : `${m.naam} heeft de Debut Drop van ${maandLang(t)}`, (x) => ({ ...x, merken: x.merken.map((q) => (q.id === id ? { ...q, drop: t } : er && q.id === er.id ? { ...q, drop: oud } : q)) }), "/debut-drop");
  };
  const vrij = s.merken.filter((m) => !m.drop);
  useSlinger(vak, s.merken.map((m) => `${m.id}${m.drop}`).join());
  useEffect(() => { const v = vak.current!; if (innerWidth < 1100) v.scrollLeft = v.querySelector<HTMLElement>("li.nu")!.offsetLeft - 90; }, []);
  return <div className="ruim"><div className="blok titelregel"><div><h1>Debut Drop</h1><p className="intro">Elke maand krijgt één merk de beste plek van de homepage. Sleep een merk naar een andere maand of kies het in de lijst.</p></div></div>
    <div className="droprek" ref={vak}><div className="stang" /><ol>{maanden.map((t) => { const m = van(t), p = m && stuk(m), vast = t <= nu; return <li key={t} className={`${t === nu ? "nu" : ""}${boven === t && !vast ? " boven" : ""}${vast ? " vast" : ""}`} onDragOver={(e) => { if (!vast && sleep) { e.preventDefault(); zetBoven(t); } }} onDragLeave={() => zetBoven(null)} onDrop={(e) => { e.preventDefault(); if (sleep) zet(sleep, t); zetSleep(null); zetBoven(null); }}>
      <div className="dropplek" draggable={!!m && !vast} onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", m!.id); zetSleep(m!.id); }} onDragEnd={() => { zetSleep(null); zetBoven(null); }}>{p ? <span className="plek"><Hangt p={p} /></span> : <span className="vrij">{m ? "Nog geen kleding" : "Vrij"}</span>}</div>
      <h3>{maandNaam(t)}</h3><small>{t === nu ? "Nu op de homepage" : new Date(t).getFullYear()}</small>
      {vast ? (m ? <L naar={`/merken/${m.id}`}>{m.naam}</L> : <span>Geen merk</span>) : <><select aria-label={`Merk voor ${maandLang(t)}`} value={m?.id ?? ""} onChange={(e) => (e.target.value ? zet(e.target.value, t) : m && doe(`De Debut Drop van ${maandLang(t)} is weer vrij`, (x) => ({ ...x, merken: x.merken.map((q) => (q.id === m.id ? { ...q, drop: null } : q)) }), "/debut-drop"))}><option value="">Nog vrij</option>{s.merken.filter((x) => !x.drop || maandMidden(x.drop) > nu).map((x) => <option key={x.id} value={x.id}>{x.naam}</option>)}</select></>}</li>; })}</ol></div>
    <div className="blok"><h2 className="tussen">Nog geen maand</h2>{vrij.length ? <ul className="wachtrij">{vrij.map((m) => { const p = stuk(m); return <li key={m.id} draggable onDragStart={(e) => { e.dataTransfer.setData("text/plain", m.id); zetSleep(m.id); }} onDragEnd={() => zetSleep(null)}>{p && <img src={p.los ?? p.foto} alt="" draggable={false} />}<b>{m.naam}</b><span className="grijs">Sleep naar een maand</span></li>; })}</ul>
      : <p className="intro">Alle merken op je rek hebben hun Debut Drop al gehad of gepland. {s.aanmeldingen.some((a) => a.status === "nieuw") && <L naar="/aanmeldingen">Bekijk wie er mee wil doen</L>}</p>}</div></div>;
}
