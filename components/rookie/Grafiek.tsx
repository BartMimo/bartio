"use client";
import { useEffect, useRef, useState } from "react";
import { dagKort, dagLang } from "@/lib/rookie/reken";

type Punt = { tijd: number; tot: number; waarde: number };
const top = (n: number) => { if (n <= 0) return 1; const m = 10 ** Math.floor(Math.log10(n)); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((k) => k * m).find((k) => k >= n)!; };

/** Lijn van nu, met de periode ervoor als dunne lijn erachter. Beweeg erover voor de cijfers, klik door naar de dag. */
export function Lijn({ nu, vorig, toon, naam, kies }: { nu: Punt[]; vorig?: Punt[] | null; toon: (n: number) => string; naam: string; kies?: (p: Punt) => void }) {
  const vak = useRef<HTMLDivElement>(null), [b, zetB] = useState(0), [i, zetI] = useState<number | null>(null), [tabel, zetTabel] = useState(false);
  useEffect(() => { const o = new ResizeObserver(([e]) => zetB(e.contentRect.width)); o.observe(vak.current!); return () => o.disconnect(); }, []);
  useEffect(() => zetI(null), [nu]);
  const H = b < 560 ? 230 : 300, L = 58, R = 14, T = 16, O = 32, hoog = top(Math.max(...nu.map((p) => p.waarde), ...(vorig ?? []).map((p) => p.waarde)));
  const x = (k: number, n = nu.length) => L + (n < 2 ? .5 : k / (n - 1)) * (b - L - R), y = (w: number) => T + (1 - w / hoog) * (H - T - O);
  const pad = (l: Punt[]) => l.map((p, k) => `${k ? "L" : "M"}${x(k, l.length).toFixed(1)} ${y(p.waarde).toFixed(1)}`).join("");
  const wanneer = (p: Punt) => (p.tijd === p.tot ? dagLang(p.tijd) : `${dagKort(p.tijd)} t/m ${dagKort(p.tot)}`);
  const zoek = (e: React.PointerEvent) => { const r = vak.current!.getBoundingClientRect(); zetI(Math.max(0, Math.min(nu.length - 1, Math.round(((e.clientX - r.left - L) / (b - L - R)) * (nu.length - 1))))); };
  const stap = Math.max(1, Math.ceil(nu.length / Math.max(2, Math.floor(b / 110)))), p = i !== null ? nu[i] : null, v = i !== null ? vorig?.[i] : null;
  return <figure className="grafiek">
    <div className="legenda"><span><i className="dik" />Deze periode</span>{vorig && <span><i className="dun" />Periode ervoor</span>}<button type="button" className="tekstknop" onClick={() => zetTabel(!tabel)}>{tabel ? "Toon als grafiek" : "Toon als tabel"}</button></div>
    <div ref={vak} className="lijnvak" hidden={tabel} tabIndex={0} role="group" aria-label={`Grafiek van ${naam}. Gebruik de pijltjes om per punt te kijken.`}
      onPointerMove={zoek} onPointerDown={zoek} onPointerLeave={() => zetI(null)} onClick={() => p && kies?.(p)}
      onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); zetI((k) => Math.max(0, Math.min(nu.length - 1, k === null ? nu.length - 1 : k + (e.key === "ArrowRight" ? 1 : -1)))); } if (e.key === "Enter" && p) kies?.(p); }} style={{ height: H, cursor: kies ? "pointer" : undefined }}>
      {b > 0 && <svg width={b} height={H} aria-hidden="true">
        {[0, .5, 1].map((k) => <g key={k}><line className="raster" x1={L} x2={b - R} y1={y(hoog * k)} y2={y(hoog * k)} /><text x={L - 10} y={y(hoog * k) + 4} textAnchor="end">{toon(hoog * k)}</text></g>)}
        {nu.map((q, k) => k % stap === 0 && x(k) < b - 34 && <text key={k} x={x(k)} y={H - 8} textAnchor={k ? "middle" : "start"}>{dagKort(q.tijd)}</text>)}
        <path className="vlak" d={`${pad(nu)}L${x(nu.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`} />
        {vorig && <path className="vorig" d={pad(vorig)} />}
        <path className="nu" d={pad(nu)} />
        {p && i !== null && <g><line className="kruis" x1={x(i)} x2={x(i)} y1={T} y2={H - O} />{v && <circle className="stipvorig" cx={x(i)} cy={y(v.waarde)} r="4" />}<circle className="stip" cx={x(i)} cy={y(p.waarde)} r="6" /></g>}
      </svg>}
      {p && i !== null && <div className="tip" role="status" style={{ left: Math.max(96, Math.min(b - 96, x(i))), top: Math.max(0, y(p.waarde) - 14) }}><small>{wanneer(p)}</small><b>{toon(p.waarde)}</b>{v && <span>{toon(v.waarde)} in de periode ervoor</span>}{kies && <span>Klik voor de bestellingen</span>}</div>}
    </div>
    {tabel && <div className="tabelvak"><table><thead><tr><th>Wanneer</th><th>{naam}</th>{vorig && <th>Periode ervoor</th>}</tr></thead><tbody>{nu.map((q, k) => <tr key={q.tijd}><td>{wanneer(q)}</td><td>{toon(q.waarde)}</td>{vorig && <td>{vorig[k] ? toon(vorig[k].waarde) : ""}</td>}</tr>)}</tbody></table></div>}
  </figure>;
}

/** Liggende staven met naam en bedrag erbij. */
export function Staven({ rijen }: { rijen: { sleutel: string; naam: React.ReactNode; waarde: number; toon: string; bij?: string; doe?: () => void }[] }) {
  const max = Math.max(1, ...rijen.map((r) => r.waarde));
  return <ul className="staven">{rijen.map((r) => { const in_ = <><span className="staafnaam">{r.naam}</span><b>{r.toon}</b><i className="staaf"><i style={{ width: `${Math.max(.6, (r.waarde / max) * 100)}%` }} /></i>{r.bij && <small>{r.bij}</small>}</>; return <li key={r.sleutel}>{r.doe ? <button type="button" onClick={r.doe}>{in_}</button> : <div>{in_}</div>}</li>; })}</ul>;
}
