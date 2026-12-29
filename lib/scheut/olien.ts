/** Alles van het verzonnen olijfoliemerk Scheut: namen, teksten, kleuren en prijzen. */
export type Olie = {
  id: string; naam: string; zin: string; verhaal: string; lekker: string[]; olijf: string; streek: string; geoogst: string;
  /** 1 = zacht, 5 = prikt in je keel */ pit: number;
  /** Lak en opdruk van het blik */ a: string; b: string;
  /** Muur, voor en na het licht */ muur: string; kamer: string; olie: string; prijs: number;
};
export const olien: Olie[] = [
  { id: "dip", naam: "Dip", zin: "Voor brood. En voor wat er daarna nog op je bord ligt.", verhaal: "Een volle, ronde olie met een beetje peper aan het eind. Schenk een plasje op een bord, strooi er zout over en scheur het brood met je handen.", lekker: ["brood", "burrata", "pasta"], olijf: "Hojiblanca", streek: "Córdoba, Spanje", geoogst: "november 2026", pit: 3, a: "#e2432a", b: "#ffdfc2", muur: "#f3a48b", kamer: "#eeb09b", olie: "#d99200", prijs: 1595 },
  { id: "bak", naam: "Bak", zin: "Zacht genoeg voor je ei, sterk genoeg voor de pan.", verhaal: "Mild en boterzacht, omdat de olijven rijp zijn geplukt. Fijn om in te bakken, ook als je kinderen aan tafel hebt die elk groen spikkeltje zien.", lekker: ["ei", "vis", "cake"], olijf: "Arbequina", streek: "Lleida, Spanje", geoogst: "november 2026", pit: 1, a: "#5b1d4a", b: "#ffb63d", muur: "#d3a3c4", kamer: "#d4adc7", olie: "#d9a006", prijs: 1295 },
  { id: "sla", naam: "Sla", zin: "Smaakt naar gras dat net is gemaaid. Dat bedoelen we goed.", verhaal: "Vroeg geplukt, als de olijven nog groen zijn. Dat geeft minder olie en veel meer smaak: gras, tomatenblad en een kriebel in je keel.", lekker: ["salade", "tomaat", "soep"], olijf: "Picual", streek: "Jaén, Spanje", geoogst: "oktober 2026", pit: 5, a: "#1f6b39", b: "#d3f06a", muur: "#a9cc8c", kamer: "#b2ce9b", olie: "#a8a000", prijs: 1695 },
  { id: "toe", naam: "Toe", zin: "Olie met citroen, voor over je ijs. Ja, echt.", verhaal: "De citroenen gaan samen met de olijven de pers in, met schil en al. Doe een scheutje over vanille-ijs met een snuf zout en vertel het aan iedereen.", lekker: ["ijs", "yoghurt", "vis"], olijf: "Koroneiki met citroen", streek: "Kreta, Griekenland", geoogst: "december 2026", pit: 2, a: "#ffd92e", b: "#5a3fd0", muur: "#b9b0ee", kamer: "#bdb6ea", olie: "#e6b800", prijs: 1495 },
];
export type Maat = { id: string; naam: string; factor: number; info: string };
export const maten: Maat[] = [
  { id: "250", naam: "250 ml", factor: 0.6, info: "Om te proeven" }, { id: "500", naam: "500 ml", factor: 1, info: "Voor op het aanrecht" }, { id: "3000", naam: "3 liter", factor: 4.6, info: "Om bij te vullen" },
];
export const prijsVan = (o: Olie, maat = "500") => Math.round((o.prijs * (maten.find((m) => m.id === maat)?.factor ?? 1)) / 5) * 5;
export const vindOlie = (id: string) => olien.find((o) => o.id === id);
export const SET = 3495; // vier blikjes van 250 ml
export const pitten = ["", "zacht", "bijna zacht", "een beetje peper", "pittig", "prikt in je keel"];

/** Voorbeeldgegevens voor 'Volg je blik'. */
export const partijen: Record<string, { olie: string; boer: string; pluk: string; pers: string; uren: number; zuur: string; blik: string }> = {
  "D-2611": { olie: "dip", boer: "Boomgaard 7, Córdoba", pluk: "12 november 2026", pers: "12 november 2026", uren: 5, zuur: "0,2%", blik: "24 november 2026" },
  "B-2614": { olie: "bak", boer: "Boomgaard 3, Lleida", pluk: "19 november 2026", pers: "20 november 2026", uren: 9, zuur: "0,2%", blik: "1 december 2026" },
  "S-2602": { olie: "sla", boer: "Boomgaard 1, Jaén", pluk: "14 oktober 2026", pers: "14 oktober 2026", uren: 4, zuur: "0,1%", blik: "28 oktober 2026" },
  "T-2620": { olie: "toe", boer: "Boomgaard 11, Kreta", pluk: "2 december 2026", pers: "2 december 2026", uren: 6, zuur: "0,3%", blik: "11 december 2026" },
};
