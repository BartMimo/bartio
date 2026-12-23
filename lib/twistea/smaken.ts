/** De zes smaken van het startpakket. Alle gegevens komen van de verpakking zelf (foto op twistea.nl, 23 december 2026). */
export type Smaak = {
  id: string; naam: [string, string]; label: string[]; zin: string; soort: string; band: string;
  minuten: number; graden: number; herkomst: string; cafeine: string;
  /** Kleur van de koker, van de kamer eromheen en van de thee in het glas. */
  koker: string; kamer: string; thee: string;
  /** Losse thee: kleur, aandeel en vorm van elk stukje. */
  mix: [string, number, "naald" | "blad" | "stuk"][];
  url: string; knop: string;
};

const winkel = "https://www.twistea.nl/products/";

export const smaken: Smaak[] = [
  {
    id: "orange", naam: ["Orange", "Sunset"], soort: "Black tea",
    label: ["Zwarte en groene thee met de smaak van", "amandel, sinaasappel, goudsbloem", "en geurende rozenblaadjes."],
    zin: "Zwarte en groene thee met de smaak van amandel, sinaasappel, goudsbloem en geurende rozenblaadjes.",
    band: "3 MIN  |  80°C  |  CHINA  |  HIGH CAFFEINE", minuten: 3, graden: 80, herkomst: "China", cafeine: "veel cafeïne",
    koker: "#44484d", kamer: "#ee9143", thee: "#c4490c",
    mix: [["#2a211b", 5, "naald"], ["#454429", 3, "blad"], ["#e08a22", 1.6, "blad"], ["#c9566a", 0.7, "blad"], ["#c79a62", 0.6, "stuk"]],
    url: winkel + "orange-sunset", knop: "Bekijk Orange Sunset",
  },
  {
    id: "champaign", naam: ["Champaign", "All Day"], soort: "Green tea",
    label: ["Een elegante mix van", "witte en groene thee met het zoet", "van framboos, kers en braam."],
    zin: "Een elegante mix van witte en groene thee met het zoet van framboos, kers en braam.",
    band: "4 MIN  |  80°C  |  CHINA  |  MEDIUM CAFFEINE", minuten: 4, graden: 80, herkomst: "China", cafeine: "gemiddeld cafeïne",
    koker: "#75835a", kamer: "#f0a1a9", thee: "#d9a83a",
    mix: [["#47512f", 5, "blad"], ["#7c8450", 3, "blad"], ["#a9aa7a", 1.2, "blad"], ["#c22a4d", 1.3, "blad"], ["#5b1f35", 0.6, "stuk"]],
    url: winkel + "champaign-all-day", knop: "Bekijk Champaign All Day",
  },
  {
    id: "blueberry", naam: ["Blueberry", "Yogurt"], soort: "Rooibos Tea",
    label: ["Rooibos met frisse yoghurt,", "blauwe bes, cranberry en", "hemelsblauwe korenbloem."],
    zin: "Rooibos met frisse yoghurt, blauwe bes, cranberry en hemelsblauwe korenbloem.",
    band: "4 MIN  |  100°C  |  ZUID-AFRIKA  |  NO CAFFEINE", minuten: 4, graden: 100, herkomst: "Zuid-Afrika", cafeine: "zonder cafeïne",
    koker: "#822a35", kamer: "#9db2ea", thee: "#ad2c14",
    mix: [["#8d3a1b", 6, "naald"], ["#b45a2b", 3, "naald"], ["#3b63c4", 1, "blad"], ["#2b2b52", 0.7, "stuk"], ["#f1e5d3", 0.9, "stuk"], ["#b01f35", 0.6, "stuk"]],
    url: winkel + "startpakket-smaken", knop: "Bekijk het Startpakket",
  },
  {
    id: "pistachio", naam: ["White Chocolate", "Pistachio"], soort: "Rooibos Tea",
    label: ["Groene rooibos met romige", "witte chocolade, krokante kokos", "en geroosterde pistache."],
    zin: "Groene rooibos met romige witte chocolade, krokante kokos en geroosterde pistache.",
    band: "4 MIN  |  100°C  |  ZUID-AFRIKA  |  NO CAFFEINE", minuten: 4, graden: 100, herkomst: "Zuid-Afrika", cafeine: "zonder cafeïne",
    koker: "#682834", kamer: "#c0cd86", thee: "#c98a2c",
    mix: [["#8f5a33", 5, "naald"], ["#b98a55", 3, "naald"], ["#f2e8d2", 2, "blad"], ["#7f9a3c", 1.1, "stuk"], ["#e6d3ab", 0.8, "stuk"]],
    url: winkel + "white-chocolate-pistachio", knop: "Bekijk White Chocolate Pistachio",
  },
  {
    id: "womans", naam: ["Woman's", "Dream"], soort: "Herbal tea",
    label: ["Kruidenthee met zoethout,", "kaneel, gember, sinaasappel,", "paardenbloem en kardemom."],
    zin: "Kruidenthee met zoethout, kaneel, gember, sinaasappel, paardenbloem en kardemom.",
    band: "4 MIN  |  100°C  |  INDIA  |  NO CAFFEINE", minuten: 4, graden: 100, herkomst: "India", cafeine: "zonder cafeïne",
    koker: "#643a2e", kamer: "#eabb58", thee: "#d08a1c",
    mix: [["#d3b57e", 4, "stuk"], ["#a87b45", 3, "stuk"], ["#8a9a55", 1.5, "stuk"], ["#7a4a25", 1.5, "naald"], ["#d97a24", 0.8, "stuk"], ["#34303c", 0.4, "stuk"]],
    url: winkel + "woman-s-dream-1", knop: "Bekijk Woman's Dream",
  },
  {
    id: "blossoms", naam: ["Sea of", "Blossoms"], soort: "Herbal tea",
    label: ["Heerlijke zachte kruidenthee", "met appel en bloesem van heide,", "linde, goudsbloem en saffloer."],
    zin: "Heerlijke zachte kruidenthee met appel en bloesem van heide, linde, goudsbloem en saffloer.",
    band: "4 MIN  |  100°C  |  JAPAN  |  NO CAFFEINE", minuten: 4, graden: 100, herkomst: "Japan", cafeine: "zonder cafeïne",
    koker: "#55302b", kamer: "#ccb0e2", thee: "#e2a02a",
    mix: [["#d9a53f", 4, "stuk"], ["#b8813c", 2.5, "stuk"], ["#d98a24", 1.6, "blad"], ["#8d5fb0", 1.3, "blad"], ["#c94a70", 1, "blad"], ["#a5a35f", 1.2, "blad"]],
    url: winkel + "sea-of-blossoms", knop: "Bekijk Sea of Blossoms",
  },
];

export const heleNaam = (s: Smaak) => s.naam.join(" ");
