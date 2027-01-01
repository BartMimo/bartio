/** Het opblaasbad dat Poedel verkoopt. Maten in centimeters. Buitenmaat, lagen en ventielen komen van de leverancier. */
export type Bad = { b: number; d: number; hoog: number; /** straal van de hoek */ hoek: number; ringen: number; ring: number; water: number };
/** hoek, ring (breedte van een laag) en water zijn geschat van de productfoto: nameten zodra het bad er is. */
export const bad: Bad = { b: 245, d: 145, hoog: 60, hoek: 36, ringen: 3, ring: 18, water: 40 };
export const NAAM = "Poedel opblaasbad", MAAT = "245 × 145 × 60 cm", PRIJS = 5000, FOTO = "/poedel/bad.webp";
export const regel = { id: "bad", naam: NAAM, sub: MAAT, prijs: PRIJS, foto: FOTO, pad: "/poedel/bestellen" };
/** Binnenmaat ter hoogte van het water: de lagen bollen naar binnen. */
export const binnen = (b: Bad) => { const r = b.ring * 0.85; return { b: b.b - 2 * r, d: b.d - 2 * r, hoek: b.hoek - r }; };
export const liters = (b: Bad) => { const i = binnen(b); return Math.round((((i.b * i.d - (4 - Math.PI) * i.hoek ** 2) / 1e4) * b.water) / 5) * 50; };
/** Aanname: 15 liter per minuut uit de tuinslang. Staat er op de site altijd bij. */
export const KRAAN = 15;
export const vultijd = (l: number) => { const m = Math.round(l / KRAAN / 5) * 5, r = m % 60, u = Math.floor(m / 60); return u ? `${u} uur${r ? ` en ${r} minuten` : ""}` : `${r} minuten`; };
export const TEGELS = [Math.ceil(bad.b / 30), Math.ceil(bad.d / 30)];
/** Kleuren gemeten van de productfoto. */
export const KLEUR = { rand: "#2b5cf0", wand: "#a5dcf8", bodem: "#2f66f2", grond: "#f9c3cf", rood: "#d3202a", geel: "#ffd83a", roze: "#f59be8" };
