/** Begrijpt een gewone zin, zoals "zwarte jas voor heren onder 200 euro", en zet hem om in filters plus losse woorden. */
import { KLEUREN, MERKEN, type Merk, type Product } from "./data";

export type Vraag = { voor: string; soorten: string[]; kleuren: string[]; merken: string[]; tot: number; vanaf: number; sale: boolean; rest: string[] };
export const plat = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const SOORT: [RegExp, string[]][] = [
  [/^(jas|jassen|jasje|mantel|mantels|winterjas|puffer|parka|coat)$/, ["Jassen"]], [/^(blazers?|colberts?|jasjes)$/, ["Blazers"]], [/^(pak|pakken|kostuum|trouwpak)$/, ["Pakken"]],
  [/^(trui|truien|truitje|coltrui|sweaters?|knitwear)$/, ["Truien"]], [/^(overhemd|overhemden|hemd|blouses?|tops?|shirts?|longsleeves?|tuniek)$/, ["Overhemden en tops"]], [/^(broek|broeken|pantalons?|jeans|spijkerbroek)$/, ["Broeken"]],
  [/^(rok|rokken|rokje)$/, ["Rokken"]], [/^(jurk|jurken|jurkje|jumpsuits?|avondjurk)$/, ["Jurken en jumpsuits"]], [/^(set|sets|setje|twinset)$/, ["Sets"]],
];
const KLEUR: Record<string, string> = { witte: "Wit", creme: "Wit", ivoor: "Wit", camel: "Beige", zand: "Beige", zandkleur: "Beige", taupe: "Beige", grijze: "Grijs", zwarte: "Zwart", bruine: "Bruin", cognac: "Bruin", rode: "Rood", roestrood: "Oranje", gele: "Geel", oker: "Geel", groene: "Groen", olijf: "Groen", blauwe: "Blauw", donkerblauw: "Blauw", donkerblauwe: "Blauw", kobalt: "Blauw", paarse: "Paars", lila: "Paars", roze: "Roze", donkergroen: "Groen", donkergroene: "Groen" };
const STIL = new Set("een de het voor van in met en of om te die dat ik zoek wil mijn een mij bij naar op uit euro euros kleding iets leuke mooie nieuwe nieuw maat dan is".split(" "));

export function begrijp(tekst: string, merken: Merk[] = MERKEN): Vraag {
  const v: Vraag = { voor: "", soorten: [], kleuren: [], merken: [], tot: 0, vanaf: 0, sale: false, rest: [] };
  let t = " " + plat(tekst).replace(/[€,.!?]/g, " ").replace(/\s+/g, " ") + " ";
  for (const m of merken) if (t.includes(` ${plat(m.naam)} `)) { v.merken.push(m.slug); t = t.replace(` ${plat(m.naam)} `, " "); }
  t = t.replace(/ (onder|tot|max|maximaal|hoogstens|minder dan|goedkoper dan)( de)? (\d{2,4}) /, (_a, _b, _c, n) => { v.tot = +n; return " "; });
  t = t.replace(/ (boven|vanaf|minstens|meer dan|duurder dan)( de)? (\d{2,4}) /, (_a, _b, _c, n) => { v.vanaf = +n; return " "; });
  for (const d of t.trim().split(" ")) {
    if (!d) continue;
    if (/^(heren|man|mannen|hem|jongen|vriend)$/.test(d)) { v.voor = "Heren"; continue; }
    if (/^(dames|vrouw|vrouwen|haar|vriendin|dame)$/.test(d)) { v.voor = "Dames"; continue; }
    if (/^(sale|korting|afgeprijsd|afgeprijsde|aanbieding|goedkoop|goedkope)$/.test(d)) { v.sale = true; continue; }
    const k = KLEUR[d] ?? Object.keys(KLEUREN).find((x) => plat(x) === d), s = SOORT.find(([r]) => r.test(d));
    if (k) v.kleuren.push(k); else if (s) v.soorten.push(...s[1]); else if (!STIL.has(d)) v.rest.push(d);
  }
  return v;
}

const stam = (d: string) => (d.length > 4 ? d.replace(/(en|e|s)$/, "") : d);
const SYN: Record<string, string> = { wollen: "wol", leren: "le", leer: "le", linnen: "linnen", zijden: "zijde", satijnen: "satijn", denim: "denim", spijkerstof: "denim", warm: "warm", wijde: "wijd", bloemen: "bloem", print: "print" };
export function past(v: Vraag, p: Product, merknaam = "") {
  if (v.voor && p.voor !== v.voor) return false;
  if (v.soorten.length && !v.soorten.includes(p.soort)) return false;
  if (v.kleuren.length && !v.kleuren.includes(p.kleur)) return false;
  if (v.merken.length && !v.merken.includes(p.merk)) return false;
  if ((v.tot && p.prijs > v.tot * 100) || (v.vanaf && p.prijs < v.vanaf * 100) || (v.sale && !p.was)) return false;
  const veld = plat([p.naam, p.soort, p.kleur, p.stof, p.pasvorm, p.tekst, merknaam].join(" "));
  return v.rest.every((d) => (d === "leren" || d === "leer" ? /\bleer|\bleren|lamsleer/.test(veld) : veld.includes(SYN[d] ?? stam(d))));
}

/** Dezelfde vraag als adres van de winkelpagina, zodat je er verder kunt filteren. */
export function alsAdres(v: Vraag) {
  const q = new URLSearchParams(); if (v.voor) q.set("voor", v.voor); if (v.soorten[0]) q.set("soort", v.soorten.join(",")); if (v.kleuren[0]) q.set("kleur", v.kleuren.join(",")); if (v.merken[0]) q.set("merk", v.merken.join(","));
  if (v.tot) q.set("tot", String(v.tot)); if (v.sale) q.set("sale", "1"); if (v.vanaf) q.set("vanaf", String(v.vanaf)); if (v.rest[0]) q.set("q", v.rest.join(" "));
  return `/modewinkel/winkel?${q}`;
}
