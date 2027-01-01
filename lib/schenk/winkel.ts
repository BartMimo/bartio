/** Wat de winkels van Scheut en Wals delen: het mandje en de afspraken per merk. */
export type Regel = { id: string; naam: string; sub: string; prijs: number; foto: string; aantal: number; pad?: string };
export type Merk = {
  id: string; naam: string; pad: string; mandje: string; leeg: string; kies: string;
  verzend: number; gratis: number; kaart: string; eind: string; uitleg: string;
  /** Waar je producten kiest, als dat niet /winkel is */ winkel?: string; /** Zolang de bezorgkosten niet vaststaan: deze tekst in plaats van een bedrag */ bezorg?: string;
};
export const euro = (c: number) => `€ ${(c / 100).toFixed(2).replace(".", ",")}`;
export const scheut: Merk = {
  id: "scheut", naam: "Scheut", pad: "/olijfolie", mandje: "Mandje", leeg: "Je mandje staat nog droog.", kies: "Kies je olie", verzend: 495, gratis: 4500,
  kaart: "Voor bij je volgende tomaat.", eind: "Tot hier, en geen druppel verder.",
  uitleg: "Scheut is een bedacht merk, dus je kunt hier niet betalen. In een echte winkel van Bartio vul je nu je adres in en betaal je met iDEAL, creditcard of achteraf.",
};
export const wals: Merk = {
  id: "wals", naam: "Wals", pad: "/wijn", mandje: "Mandje", leeg: "Nog geen danspartner gevonden.", kies: "Kies je wijn", verzend: 695, gratis: 6000,
  kaart: "Mag ik deze fles van je?", eind: "Hier stopt de muziek.",
  uitleg: "Wals is een bedacht merk, dus je kunt hier niet betalen. In een echte wijnwinkel van Bartio controleert een erkende dienst nu je leeftijd, en de bezorger doet dat aan de deur nog een keer. Daarna betaal je met iDEAL of creditcard.",
};
export const poedel: Merk = {
  id: "poedel", naam: "Poedel", pad: "/poedel", mandje: "Mandje", leeg: "Je mandje staat nog droog.", kies: "Bekijk het bad", verzend: 0, gratis: 0, winkel: "/poedel/bestellen", bezorg: "Bezorgkosten volgen bij het afrekenen.",
  kaart: "Jij neemt de hapjes mee.", eind: "Hier houdt het water op.",
  uitleg: "Deze winkel is nog niet open. Je bestelling is niet geplaatst en je hoeft niets te betalen.",
};
