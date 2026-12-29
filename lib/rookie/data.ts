/** Soorten gegevens in het beheer en de verzonnen cijfers waarmee de proefversie start. */
import { BRON_MERKEN, BRON_PRODUCTEN } from "./bron";

export const DAG = 864e5, UUR = 36e5, BEDENKTIJD = 14, TE_LAAT = 2;
export const VELD: Record<string, string> = { antraciet: "#1c1c1e", linnen: "#e3d5be", beton: "#b9b6af", zand: "#cfc3ae" };
export const CATEGORIEEN: Record<Voor, string[]> = { mannen: ["Streetwear", "Knitwear"], vrouwen: ["Jumpsuits", "Blazers", "Daily wear"] };
export const BRONNEN = ["Instagram", "Google", "Rechtstreeks", "TikTok", "Sites van merken"];

export type Voor = "mannen" | "vrouwen";
export type Merk = { id: string; naam: string; plaats: string; specialiteit: string; kort: string; verhaal: string; uitgelicht: string; contact: string; email: string; telefoon: string; instagram: string; levertijd: string; commissie: number; status: "live" | "pauze"; sinds: number; drop: number | null };
export type Product = { id: string; merk: string; naam: string; beschrijving: string; voor: Voor; cat: string; prijs: number; soort: string; veld: string; kleur: string; kleurnaam: string; stof: string; pasvorm: string; foto: string; los: string | null; voorraad: Record<string, number>; live: boolean; commissie: number | null; keuring?: boolean };
export type Status = "nieuw" | "verzonden" | "bezorgd" | "retour";
export type Regel = { p: string; naam: string; maat: string; prijs: number; aantal: number; pct: number };
export type Pakket = { merk: string; merknaam: string; status: Status; sinds: number; track: string; regels: Regel[]; batch: string | null };
export type Bestelling = { nr: string; tijd: number; klant: { naam: string; plaats: string; email: string }; bron: string; mobiel: boolean; pakketten: Pakket[]; notitie: string };
export type Aanbod = { naam: string; prijs: number; foto: string; voor: Voor; cat: string; kleurnaam: string; kleur: string; stof: string };
export type Aanmelding = { id: string; naam: string; plaats: string; contact: string; email: string; instagram: string; specialiteit: string; kort: string; verhaal: string; tijd: number; kvk: boolean; wens: number; levertijd: string; dagen: number; retour: string; aanbod: Aanbod[]; status: "nieuw" | "vraag" | "aangenomen" | "afgewezen"; bericht?: string };
export type Bezoekdag = { tijd: number; bronnen: number[]; mobiel: number; product: number; maat: number; rek: number; kijk: Record<string, number> };
export type Uitbetaling = { id: string; merk: string; merknaam: string; tijd: number; pakketten: number; omzet: number; commissie: number; bedrag: number };
export type Logregel = { tijd: number; tekst: string; naar?: string };
export type Instellingen = { commissie: number; naam: string; email: string; kvk: string; btw: string; meldBestelling: boolean; meldAanmelding: boolean; laagBij: number; keuren?: boolean };
export type Staat = { gemaakt: number; merken: Merk[]; producten: Product[]; bestellingen: Bestelling[]; aanmeldingen: Aanmelding[]; bezoek: Bezoekdag[]; uitbetalingen: Uitbetaling[]; log: Logregel[]; instellingen: Instellingen };

export const maten = (voor: Voor) => (voor === "vrouwen" ? ["XS", "S", "M", "L", "XL"] : ["S", "M", "L", "XL", "XXL"]);
export const beginDag = (t: number) => new Date(t).setHours(0, 0, 0, 0);
/** De vijftiende van een maand: zo ligt een Debut Drop altijd duidelijk in één maand. */
export const maandMidden = (t: number, stap = 0) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth() + stap, 15, 12).getTime(); };
export const zelfdeMaand = (a: number, b: number) => maandMidden(a) === maandMidden(b);
export const centen = (n: number) => Math.round(n * 100) / 100;

export function toeval(zaad: number) {
  return () => { zaad = (zaad + 0x6d2b79f5) | 0; let t = Math.imul(zaad ^ (zaad >>> 15), 1 | zaad); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function kiesUit<T>(r: () => number, lijst: T[], gewicht: (x: T) => number): T {
  let n = r() * lijst.reduce((s, x) => s + gewicht(x), 0);
  for (const x of lijst) if ((n -= gewicht(x)) <= 0) return x;
  return lijst[lijst.length - 1];
}

const EXTRA: Record<string, { contact: string; telefoon: string; commissie: number; open: number; drop: number; levertijd: string }> = {
  dinsdagmiddag: { contact: "Lotte Verhagen", telefoon: "06 00000001", commissie: 15, open: 148, drop: -4, levertijd: "1 tot 2 werkdagen" },
  overslag: { contact: "Ruben Smits", telefoon: "06 00000002", commissie: 18, open: 112, drop: -3, levertijd: "1 tot 2 werkdagen" },
  "kade-zuid": { contact: "Dewi Bakker", telefoon: "06 00000003", commissie: 18, open: 83, drop: -2, levertijd: "2 tot 3 werkdagen" },
  heelstuk: { contact: "Jorn Dijkstra", telefoon: "06 00000004", commissie: 20, open: 52, drop: -1, levertijd: "3 tot 5 werkdagen" },
  nachtbus: { contact: "Sem en Noor Peeters", telefoon: "06 00000005", commissie: 20, open: 24, drop: 0, levertijd: "2 tot 3 werkdagen" },
};
const TREK: Record<string, number> = { "nb-trui": 10, "nb-streeptrui": 8, "nb-hoodie": 7, "nb-vest": 4, "nb-blazer": 4, "nb-jumpsuit": 3, "hs-monteur": 9, "hs-pauze": 5, "hs-avond": 4, "kz-hoodie": 9, "kz-shirt": 8, "kz-broek": 5, "kz-trui": 6, "os-zaterdag": 8, "os-koffie": 4, "os-lunch": 5, "dm-shirt": 9, "dm-overhemd": 7, "dm-trui": 6, "dm-broek": 5 };
const VOORNAMEN = ["Sanne", "Daan", "Fleur", "Mees", "Yara", "Thijs", "Isa", "Bram", "Noa", "Luuk", "Eva", "Milan", "Roos", "Sem", "Jill", "Koen", "Amira", "Tess", "Joris", "Lieke", "Stijn", "Maud", "Finn", "Nadia"];
const ACHTERNAMEN = ["de Vries", "Jansen", "Willems", "van Dam", "Hendriks", "Bos", "Mulder", "Kuipers", "van Leeuwen", "Peters", "Vermeer", "Post", "El Amrani", "Schouten", "van den Berg", "Visser", "Koster", "Yilmaz"];
const PLAATSEN: [string, number][] = [["Amsterdam", 17], ["Rotterdam", 13], ["Utrecht", 11], ["Eindhoven", 9], ["Groningen", 7], ["Tilburg", 6], ["Den Haag", 7], ["Nijmegen", 5], ["Breda", 4], ["Arnhem", 4], ["Haarlem", 4], ["Zwolle", 3], ["Maastricht", 3], ["Leeuwarden", 2]];
const BRONTREK = [46, 21, 17, 11, 5];
const URENTREK = [1, .5, .2, .2, .2, .3, 1, 2, 3, 4, 5, 5, 6, 5, 4, 4, 5, 6, 8, 11, 13, 13, 9, 4];

export function nieuweKlant(r: () => number) {
  const voor = VOORNAMEN[Math.floor(r() * VOORNAMEN.length)], achter = ACHTERNAMEN[Math.floor(r() * ACHTERNAMEN.length)];
  return { naam: `${voor} ${achter}`, plaats: kiesUit(r, PLAATSEN, (p) => p[1])[0], email: `${voor}.${achter.replace(/ /g, "")}@klant.example`.toLowerCase() };
}
/** Eén bestelling met een of meer pakketten; elk merk verstuurt zelf. */
export function maakBestelling(r: () => number, nr: string, tijd: number, merken: Merk[], producten: Product[]): Bestelling | null {
  const open = merken.filter((m) => m.sinds <= tijd), keus = producten.filter((p) => open.some((m) => m.id === p.merk));
  if (!keus.length) return null;
  const trek = (p: Product) => { const m = open.find((x) => x.id === p.merk)!, oud = (tijd - m.sinds) / DAG; return (TREK[p.id] ?? 5) * (oud < 30 ? 2.4 - oud / 25 : 1); };
  const aantal = r() < .7 ? 1 : r() < .8 ? 2 : 3, gekozen = new Set<Product>();
  while (gekozen.size < Math.min(aantal, keus.length)) gekozen.add(kiesUit(r, keus, trek));
  const pakketten: Pakket[] = [];
  for (const p of gekozen) {
    const m = open.find((x) => x.id === p.merk)!, maat = maten(p.voor)[Math.min(4, Math.floor((r() + r()) * 2.5))];
    const regel = { p: p.id, naam: p.naam, maat, prijs: p.prijs, aantal: 1, pct: p.commissie ?? m.commissie }, er = pakketten.find((x) => x.merk === p.merk);
    if (er) er.regels.push(regel); else pakketten.push({ merk: m.id, merknaam: m.naam, status: "nieuw", sinds: tijd, track: "", regels: [regel], batch: null });
  }
  return { nr, tijd, klant: nieuweKlant(r), bron: BRONNEN[BRONTREK.indexOf(kiesUit(r, BRONTREK, (x) => x))], mobiel: r() < .74, pakketten, notitie: "" };
}

const f = (naam: string) => `/modewinkel/p/${naam}.webp`;
function aanmeldingen(nu: number): Aanmelding[] {
  return [
    { id: "zonzij", naam: "Zonzij", plaats: "Nijmegen", contact: "Marisol Janssen", email: "hallo@zonzij.example", instagram: "@zonzij.voorbeeld", specialiteit: "Bedrukte sets", kort: "Losse sets en jumpsuits met prints die je van ver ziet aankomen.", verhaal: "Ik teken de prints zelf, in mijn atelier boven een fietsenmaker. Elke stof wordt in kleine oplage gedrukt, dus van elk stuk zijn er hoogstens tachtig.\n\nTot nu toe verkocht ik op markten. Ik zoek een plek waar mensen mijn werk ook in de winter vinden.", tijd: nu - 5 * UUR, kvk: true, wens: 15, levertijd: "Alles ligt op voorraad, ik verstuur binnen 2 werkdagen.", dagen: 2, retour: "Klanten betalen de retour zelf. Ik betaal binnen een week terug.", status: "nieuw", aanbod: [
      { naam: "Jumpsuit Paisley", prijs: 129, foto: f("jumpsuit-paisley-1"), voor: "vrouwen", cat: "Jumpsuits", kleurnaam: "Zwart met roze", kleur: "#4a3634", stof: "Viscose" },
      { naam: "Jumpsuit Robijn", prijs: 135, foto: f("jumpsuit-robijn-1"), voor: "vrouwen", cat: "Jumpsuits", kleurnaam: "Robijnrood", kleur: "#8e2430", stof: "Viscose" },
      { naam: "Set Lagune", prijs: 119, foto: f("set-lagune-1"), voor: "vrouwen", cat: "Daily wear", kleurnaam: "Zeegroen", kleur: "#1f7f7c", stof: "Katoen" },
      { naam: "Set Koraal", prijs: 119, foto: f("set-koraal-1"), voor: "vrouwen", cat: "Daily wear", kleurnaam: "Koraalrood", kleur: "#b24a55", stof: "Katoen" }] },
    { id: "stille-week", naam: "Stille Week", plaats: "Zwolle", contact: "Teun Aalbers", email: "teun@stilleweek.example", instagram: "@stilleweek.voorbeeld", specialiteit: "Donker breiwerk", kort: "Donkere truien voor mannen, gebreid in Zwolle.", verhaal: "Stille Week maakt vier truien per winter. Meer niet. We breien ze op één machine en stoppen als het garen op is.\n\nOnze eigen webshop loopt, maar we bereiken vooral mensen die ons al kennen.", tijd: nu - 29 * UUR, kvk: true, wens: 20, levertijd: "Binnen 3 werkdagen.", dagen: 3, retour: "Gratis retour binnen 14 dagen. Wij betalen het label.", status: "nieuw", aanbod: [
      { naam: "Kabeltrui Nacht", prijs: 115, foto: f("kabeltrui-nacht-1"), voor: "mannen", cat: "Knitwear", kleurnaam: "Nachtblauw", kleur: "#1d2333", stof: "Wol" },
      { naam: "Trui met rits", prijs: 98, foto: f("halfzip-zwart-1"), voor: "mannen", cat: "Knitwear", kleurnaam: "Zwart", kleur: "#17171a", stof: "Merinowol" },
      { naam: "Ribtrui Dennen", prijs: 109, foto: f("ribtrui-dennen-1"), voor: "mannen", cat: "Knitwear", kleurnaam: "Dennengroen", kleur: "#1f2d25", stof: "Wol met katoen" },
      { naam: "Trui Krijtstreep", prijs: 125, foto: f("trui-krijtstreep-1"), voor: "mannen", cat: "Knitwear", kleurnaam: "Zwart met wit", kleur: "#15161f", stof: "Fijn gebreid katoen" }] },
    { id: "bovenkamer", naam: "Bovenkamer", plaats: "Den Haag", contact: "Iris van Houten", email: "iris@bovenkamer.example", instagram: "@bovenkamer.voorbeeld", specialiteit: "Lichte blazers", kort: "Blazers van reststof, genaaid op een zolder in Den Haag.", verhaal: "Bovenkamer koopt stof op die grote ateliers overhouden. Daar maken we blazers van, telkens dertig tot vijftig stuks.\n\nWe willen groeien zonder eerst een grote voorraad te kopen. Betalen per verkoop past daar goed bij.", tijd: nu - 3 * DAG, kvk: true, wens: 12, levertijd: "Binnen 2 werkdagen, reststof op is op.", dagen: 2, retour: "Klant betaalt € 4,95. Terugbetaling binnen 5 dagen.", status: "nieuw", aanbod: [
      { naam: "Blazer Linnen", prijs: 159, foto: f("blazer-linnen-1"), voor: "vrouwen", cat: "Blazers", kleurnaam: "Wit", kleur: "#e6e5e2", stof: "Linnen" },
      { naam: "Blazer Zand", prijs: 149, foto: f("blazer-zand-1"), voor: "vrouwen", cat: "Blazers", kleurnaam: "Zand", kleur: "#d9c4b2", stof: "Wol met viscose" },
      { naam: "Blazer Honing", prijs: 169, foto: f("blazer-honing-1"), voor: "vrouwen", cat: "Blazers", kleurnaam: "Honing", kleur: "#c9a582", stof: "Wol" }] },
    { id: "grofweg", naam: "Grofweg", plaats: "Enschede", contact: "Kyan ter Horst", email: "kyan@grofweg.example", instagram: "@grofweg.voorbeeld", specialiteit: "Denim", kort: "Nieuwe spijkerkleding uit oude spijkerbroeken.", verhaal: "Ik haal afgekeurde spijkerbroeken bij een sorteerbedrijf en maak er iets nieuws van. Elk stuk is anders.\n\nIk ben net begonnen en maak alles nog zelf.", tijd: nu - 6 * DAG, kvk: false, wens: 15, levertijd: "Ik maak op bestelling, reken op 3 weken.", dagen: 15, retour: "Daar heb ik nog niet over nagedacht.", status: "nieuw", aanbod: [
      { naam: "Set Denim", prijs: 189, foto: f("set-denim-1"), voor: "mannen", cat: "Streetwear", kleurnaam: "Spijkerblauw", kleur: "#52677f", stof: "Gebruikt denim" },
      { naam: "Jeans met borduursel", prijs: 145, foto: f("jeans-borduur-2"), voor: "vrouwen", cat: "Daily wear", kleurnaam: "Middenblauw", kleur: "#4e6a80", stof: "Gebruikt denim" },
      { naam: "Rok Lapwerk", prijs: 99, foto: f("rok-denim-2"), voor: "vrouwen", cat: "Daily wear", kleurnaam: "Blauw", kleur: "#5b7ca0", stof: "Gebruikt denim" }] },
  ];
}

export function begin(nu = Date.now()): Staat {
  const r = toeval(1912), vandaag = beginDag(nu);
  const merken: Merk[] = BRON_MERKEN.map((m) => { const x = EXTRA[m.id]; return { ...m, contact: x.contact, telefoon: x.telefoon, email: `info@${m.id.replace("-", "")}.example`, instagram: `@${m.id.replace("-", "")}.voorbeeld`, levertijd: x.levertijd, commissie: x.commissie, status: "live", sinds: vandaag - x.open * DAG, drop: maandMidden(nu, x.drop) }; });
  const producten: Product[] = BRON_PRODUCTEN.map((p) => { const voor = p.voor as Voor; return { ...p, voor, foto: `/rookie/foto/${p.id}-960.webp`, los: `/rookie/los/${p.id}-960.webp`, live: true, commissie: null, voorraad: Object.fromEntries(maten(voor).map((m) => [m, r() < .03 ? 0 : r() < .04 ? 1 + Math.floor(r() * 3) : 5 + Math.floor(r() * 26)])) }; });
  const bestellingen: Bestelling[] = [], bezoek: Bezoekdag[] = [];
  let nummer = 1000;
  for (let d = 148; d >= 0; d--) {
    const dag = vandaag - d * DAG, week = new Date(dag).getDay(), groei = 2 + 6.6 * ((148 - d) / 148) ** 1.25, nieuw = merken.some((m) => dag - m.sinds >= 0 && dag - m.sinds < 5 * DAG) ? 1.45 : 1;
    const verwacht = groei * nieuw * (week === 0 ? 1.35 : week === 6 ? 1.12 : week === 5 ? .8 : 1), wie = Math.round(verwacht * (52 + r() * 20)), n = Math.max(1, Math.round(verwacht + (r() + r() - 1) * 3.2));
    const vol = d ? 1 : (nu - vandaag) / DAG, tijden = Array.from({ length: n }, () => dag + (kiesUit(r, URENTREK.map((g, u) => ({ g, u })), (x) => x.g).u + r()) * UUR).filter((t) => t < nu).sort((a, b) => a - b);
    const maat = Math.round(wie * vol * (.2 + r() * .04)), open = producten.filter((p) => merken.find((m) => m.id === p.merk)!.sinds <= dag), som = open.reduce((s, p) => s + TREK[p.id], 0), zicht = Math.round(wie * vol * (.6 + r() * .06));
    bezoek.push({ tijd: dag, bronnen: BRONTREK.map((b) => Math.round(wie * vol * (b / 100) * (.85 + r() * .3))), mobiel: .7 + r() * .09, product: zicht, maat, rek: Math.round(maat * (.42 + r() * .08)), kijk: Object.fromEntries(open.map((p) => [p.id, Math.round(zicht * 2.1 * (TREK[p.id] / som) * (.75 + r() * .5))])) });
    for (const t of tijden) { const b = maakBestelling(r, `RR-${++nummer}`, t, merken, producten); if (b) bestellingen.push(b); }
  }
  for (const b of bestellingen) for (const p of b.pakketten) {
    const oud = (nu - b.tijd) / DAG, weg = .5 + r() * 1.3 + (r() < .07 ? 2.5 : 0), thuis = weg + 1 + r() * 1.4;
    if (oud > weg) { p.status = "verzonden"; p.sinds = b.tijd + weg * DAG; p.track = `3S${100000000 + Math.floor(r() * 899999999)}`; }
    if (oud > thuis) { p.status = "bezorgd"; p.sinds = b.tijd + thuis * DAG; if (r() < .09 && oud > thuis + 5) { p.status = "retour"; p.sinds += 5 * DAG; } }
  }
  const uitbetalingen: Uitbetaling[] = [];
  let nota = 0;
  for (let d = 126; d >= 10; d -= 14) {
    const op = vandaag - d * DAG + 10 * UUR;
    for (const m of merken) {
      const klaar = bestellingen.flatMap((b) => b.pakketten).filter((p) => p.merk === m.id && p.status === "bezorgd" && !p.batch && op - p.sinds > BEDENKTIJD * DAG);
      if (!klaar.length) continue;
      const u = maakUitbetaling(`U-${String(++nota).padStart(3, "0")}`, m.id, m.naam, op, klaar);
      klaar.forEach((p) => { p.batch = u.id; }); uitbetalingen.unshift(u);
    }
  }
  const nb = merken.find((m) => m.id === "nachtbus")!;
  return {
    gemaakt: nu, merken, producten, bestellingen: bestellingen.reverse(), aanmeldingen: aanmeldingen(nu), bezoek, uitbetalingen,
    log: [{ tijd: nu - 5 * UUR, tekst: "Zonzij heeft zich aangemeld", naar: "/aanmeldingen/zonzij" }, { tijd: nu - 29 * UUR, tekst: "Stille Week heeft zich aangemeld", naar: "/aanmeldingen/stille-week" }, { tijd: nb.sinds + 10 * UUR, tekst: "Nachtbus hangt op het rek", naar: "/merken/nachtbus" }],
    instellingen: { commissie: 18, naam: "Rookie Rack", email: "info@rookierack.nl", kvk: "", btw: "", meldBestelling: true, meldAanmelding: true, laagBij: 3 },
  };
}

export const pakketSom = (p: Pakket) => p.regels.reduce((s, r) => s + r.prijs * r.aantal, 0);
export const pakketCommissie = (p: Pakket) => centen(p.regels.reduce((s, r) => s + (r.prijs * r.aantal * r.pct) / 100, 0));
export function maakUitbetaling(id: string, merk: string, merknaam: string, tijd: number, lijst: Pakket[]): Uitbetaling {
  const omzet = centen(lijst.reduce((s, p) => s + pakketSom(p), 0)), commissie = centen(lijst.reduce((s, p) => s + pakketCommissie(p), 0));
  return { id, merk, merknaam, tijd, pakketten: lijst.length, omzet, commissie, bedrag: centen(omzet - commissie) };
}
