/** Alles van het verzonnen merk prik: series, kleuren, teksten en prijzen. Kleuren komen van de baan: paaltjes, zand, water, gras en bier. */
export type Patroon = "fore" | "golven" | "hark" | "blok" | "streep" | "bier";
export type Serie = { id: string; naam: string; zin: string; verhaal: string; patroon: Patroon; a: string; b: string; kamer: string };

export const INKT = "#06301f", ROOM = "#fff6e6";
export const series: Serie[] = [
  { id: "fore", naam: "Fore!", zin: "Roep het hard. Of laat je tee het doen.", verhaal: "Rood met grote witte letters, voor afslagen die een waarschuwing verdienen. Leesbaar vanaf de tee ernaast, waar je bal straks ligt.", patroon: "fore", a: "#e8321f", b: "#fff6e6", kamer: "#ffb3c7" },
  { id: "waterbal", naam: "Waterbal", zin: "Er lag één vijver op de hele baan. Jij vond hem.", verhaal: "Blauw met golven, een eerbetoon aan alle ballen die er nog liggen. De tee blijft wel droog.", patroon: "golven", a: "#1c46dc", b: "#c4ebff", kamer: "#8fd0ff" },
  { id: "zandhap", naam: "Zandhap", zin: "Drie slagen in de bunker. Je schoenen zitten ook vol.", verhaal: "Zandgeel met harksporen. Netter aangeharkt dan jij hem ooit achterlaat.", patroon: "hark", a: "#ffd267", b: "#7a3410", kamer: "#ff9a4d" },
  { id: "mulligan", naam: "Mulligan", zin: "Die eerste telde niet. De tweede eigenlijk ook niet.", verhaal: "Roze en groen geblokt. Je krijgt er twaalf in een doosje, dus je kunt nog even door.", patroon: "blok", a: "#ff7db4", b: "#0b5a3a", kamer: "#6fdc9c" },
  { id: "buiten-de-baan", naam: "Buiten de baan", zin: "Witte paaltjes zijn ook maar een mening.", verhaal: "Wit met zwarte strepen, naar de paaltjes waar jij altijd net overheen gaat. Kost je een strafslag, maar wel in stijl.", patroon: "streep", a: "#ffffff", b: "#1a1a1a", kamer: "#ffd60a" },
  { id: "negentiende", naam: "Negentiende", zin: "De enige hole die iedereen haalt.", verhaal: "Goudgeel met bubbels en een kraag van schuim. Op tijd meenemen, want hierna begint het clubhuis.", patroon: "bier", a: "#f2a20c", b: "#fff9ec", kamer: "#c3adff" },
];

export const PRIJS = 995, MIXPRIJS = 1295;
export const euro = (c: number) => `€ ${(c / 100).toFixed(2).replace(".", ",")}`;
export const vindSerie = (id: string) => series.find((s) => s.id === id);

/** Wat er in het mandje ligt. Een eigen mix onthoudt de gekozen series en de naam op het doosje. */
export type Regel = { sleutel: string; id: string; aantal: number; keus?: number[]; naam?: string };
export const regelPrijs = (r: Regel) => (r.id === "mix" ? MIXPRIJS : PRIJS);
