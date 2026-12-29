/** Alle cijfers komen hieruit, zodat elke pagina hetzelfde bedrag laat zien. */
import { BEDENKTIJD, DAG, TE_LAAT, beginDag, centen, pakketCommissie, pakketSom, type Bestelling, type Pakket, type Staat } from "./data";

export type Periode = "7" | "30" | "90" | "alles";
export const PERIODES: [Periode, string][] = [["7", "7 dagen"], ["30", "30 dagen"], ["90", "90 dagen"], ["alles", "Alles"]];
export type Maat = "netto" | "omzet" | "commissie" | "bestellingen" | "bezoekers" | "conversie" | "gemiddeld";
export type Dagcijfer = { tijd: number; omzet: number; commissie: number; bestellingen: number; bezoekers: number; stuks: number };

export const euro = (n: number) => { const heel = Math.abs(n - Math.round(n)) < .005; return `€ ${n.toLocaleString("nl-NL", heel ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; };
export const euroRond = (n: number) => `€ ${Math.round(n).toLocaleString("nl-NL")}`;
export const getal = (n: number) => Math.round(n).toLocaleString("nl-NL");
export const procent = (n: number, c = 1) => `${n.toLocaleString("nl-NL", { minimumFractionDigits: c, maximumFractionDigits: c })}%`;
export const stuks = (n: number, een: string, meer: string) => `${getal(n)} ${n === 1 ? een : meer}`;
const datum = (o: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat("nl-NL", o); return (t: number) => f.format(t); };
export const dagKort = datum({ day: "numeric", month: "short" }), dagLang = datum({ weekday: "long", day: "numeric", month: "long" }), maandLang = datum({ month: "long", year: "numeric" }), maandNaam = datum({ month: "long" }), klok = datum({ hour: "2-digit", minute: "2-digit" });
export function geleden(t: number, nu = Date.now()) {
  const m = Math.round((nu - t) / 6e4);
  if (m < 1) return "zojuist"; if (m < 60) return `${m} min geleden`;
  if (beginDag(t) === beginDag(nu)) return `vandaag ${klok(t)}`; if (beginDag(t) === beginDag(nu - DAG)) return `gisteren ${klok(t)}`;
  return `${dagKort(t)}, ${klok(t)}`;
}

/** Telt per dag. Met een merk erbij tellen alleen de pakketten van dat merk en zijn 'bezoekers' de keren dat zijn kleding is bekeken. */
export function perDag(s: Staat, merk?: string): Dagcijfer[] {
  const van = s.producten.filter((p) => p.merk === merk).map((p) => p.id);
  const dagen: Dagcijfer[] = s.bezoek.map((b) => ({ tijd: b.tijd, omzet: 0, commissie: 0, bestellingen: 0, stuks: 0, bezoekers: merk ? van.reduce((t, id) => t + (b.kijk[id] ?? 0), 0) : b.bronnen.reduce((t, n) => t + n, 0) }));
  const plek = new Map(dagen.map((d, i) => [d.tijd, i]));
  for (const b of s.bestellingen) {
    const d = dagen[plek.get(beginDag(b.tijd)) ?? -1];
    if (!d) continue;
    const mee = merk ? b.pakketten.filter((p) => p.merk === merk) : b.pakketten;
    if (mee.length) d.bestellingen++;
    for (const p of mee) if (p.status !== "retour") { d.omzet += pakketSom(p); d.commissie += pakketCommissie(p); d.stuks += p.regels.reduce((t, r) => t + r.aantal, 0); }
  }
  return dagen;
}
export type Som = Record<Maat, number> & { stuks: number };
export function telOp(d: Dagcijfer[]): Som {
  const t = (k: keyof Dagcijfer) => d.reduce((s, x) => s + x[k], 0), best = t("bestellingen"), omzet = t("omzet"), bez = t("bezoekers");
  return { omzet, netto: centen(omzet - t("commissie")), commissie: centen(t("commissie")), bestellingen: best, bezoekers: bez, stuks: t("stuks"), conversie: bez ? (best / bez) * 100 : 0, gemiddeld: best ? omzet / best : 0 };
}
export const aantalDagen = (p: Periode, dagen: number) => (p === "alles" ? dagen : Math.min(+p, dagen));
export function vergelijk(dagen: Dagcijfer[], p: Periode) {
  const n = aantalDagen(p, dagen.length), nu = dagen.slice(-n), vorig = p !== "alles" && dagen.length >= n * 2 ? dagen.slice(-2 * n, -n) : null;
  return { nu, vorig, som: telOp(nu), vorige: vorig && telOp(vorig), n };
}
export const verschil = (nu: number, vorig?: number | null) => (vorig ? ((nu - vorig) / vorig) * 100 : null);
/** Bij lange periodes telt de grafiek per week, anders wordt de lijn onleesbaar. */
export function groepen(d: Dagcijfer[], maat: Maat) {
  const stap = d.length > 45 ? 7 : 1, uit: { tijd: number; tot: number; waarde: number }[] = [];
  for (let i = d.length % stap; i < d.length; i += stap) { const deel = d.slice(i, i + stap); uit.push({ tijd: deel[0].tijd, tot: deel[deel.length - 1].tijd, waarde: telOp(deel)[maat] }); }
  return uit;
}
export const toonMaat = (m: Maat, n: number) => (m === "conversie" ? procent(n, 2) : m === "bestellingen" || m === "bezoekers" ? getal(n) : euroRond(n));

export const binnen = (s: Staat, p: Periode) => { const n = aantalDagen(p, s.bezoek.length), van = s.bezoek[s.bezoek.length - n]?.tijd ?? 0; return s.bestellingen.filter((b) => b.tijd >= van); };
export function perProduct(lijst: Bestelling[]) {
  const t: Record<string, { stuks: number; omzet: number; retour: number }> = {};
  for (const b of lijst) for (const p of b.pakketten) for (const r of p.regels) { const x = (t[r.p] ??= { stuks: 0, omzet: 0, retour: 0 }); if (p.status === "retour") x.retour += r.aantal; else { x.stuks += r.aantal; x.omzet += r.prijs * r.aantal; } }
  return t;
}
export function perMerk(lijst: Bestelling[]) {
  const t: Record<string, { naam: string; omzet: number; commissie: number; stuks: number }> = {};
  for (const b of lijst) for (const p of b.pakketten) if (p.status !== "retour") { const x = (t[p.merk] ??= { naam: p.merknaam, omzet: 0, commissie: 0, stuks: 0 }); x.omzet += pakketSom(p); x.commissie += pakketCommissie(p); x.stuks += p.regels.reduce((s, r) => s + r.aantal, 0); }
  return t;
}
export const isLaat = (p: Pakket, nu = Date.now()) => p.status === "nieuw" && nu - p.sinds > TE_LAAT * DAG;
/** Geld gaat pas naar het merk als de klant zijn 14 dagen bedenktijd heeft gehad. */
export const magUit = (p: Pakket, nu = Date.now()) => p.status === "bezorgd" && !p.batch && nu - p.sinds > BEDENKTIJD * DAG;
export const wachtNog = (p: Pakket, nu = Date.now()) => !p.batch && p.status !== "retour" && !magUit(p, nu);
export const voorraadSom = (v: Record<string, number>) => Object.values(v).reduce((s, n) => s + n, 0);

export function csv(naam: string, rijen: (string | number)[][]) {
  const cel = (c: string | number) => (typeof c === "number" ? String(c).replace(".", ",") : `"${(/^[=+\-@]/.test(c) ? "'" + c : c).replace(/"/g, '""')}"`);
  const a = document.createElement("a"), url = URL.createObjectURL(new Blob(["\ufeff" + rijen.map((r) => r.map(cel).join(";")).join("\r\n")], { type: "text/csv" }));
  a.href = url; a.download = naam; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Per dag hoe vaak een product is bekeken en verkocht. */
export function productDagen(s: Staat, id: string) {
  const d = s.bezoek.filter((b) => b.kijk[id] !== undefined).map((b) => ({ tijd: b.tijd, tot: b.tijd, bekeken: b.kijk[id], verkocht: 0 })), plek = new Map(d.map((x, i) => [x.tijd, i]));
  for (const b of s.bestellingen) for (const p of b.pakketten) for (const r of p.regels) if (r.p === id && p.status !== "retour") { const x = d[plek.get(beginDag(b.tijd)) ?? -1]; if (x) x.verkocht += r.aantal; }
  return d;
}
export const bekeken = (s: Staat, id: string, n = 30) => s.bezoek.slice(-n).reduce((t, b) => t + (b.kijk[id] ?? 0), 0);
export function perMaat(lijst: Bestelling[], past: (r: { p: string }) => boolean) { const t: Record<string, number> = {}; for (const b of lijst) for (const p of b.pakketten) if (p.status !== "retour") for (const r of p.regels) if (past(r)) t[r.maat] = (t[r.maat] ?? 0) + r.aantal; return t; }
/** Dag waarop de bedenktijd voorbij is. Een pakket dat nog onderweg is, schatten we op drie dagen later. */
export const vrijOp = (p: Pakket) => p.sinds + (BEDENKTIJD + (p.status === "bezorgd" ? 0 : p.status === "verzonden" ? 2 : 4)) * DAG;
