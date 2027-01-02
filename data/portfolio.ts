export interface Werk {
  slug: string; titel: string; soort: string; kort: string; verhaal: string[]; techniek: string; link?: string; status?: string; beeld: string;
  /** Naam van het 3D-onderdeel in lib/scene/wereld.ts */
  fase: string;
  /** Beeld voor de rustige versie */
  stil: string;
}

export const werk: Werk[] = [
  {
    slug: "boekhouding", titel: "Boekhouding met AI", soort: "Eigen boekhoudprogramma, gekoppeld aan AI",
    kort: "Mijn eigen administratie. Ik vraag mijn winst op in gewone taal en laat AI een bon verwerken.",
    verhaal: [
      "Dit programma heb ik voor mijn eigen bedrijf gemaakt. Het doet facturen, bonnen, bankafschriften en de btw per kwartaal. Via een koppeling kan AI meelezen en boeken.",
      "Ik vraag bijvoorbeeld wat ik dit kwartaal verdiend heb, of geef een bon door die geboekt moet worden. Bij elke boeking van AI staat dat AI hem heeft gemaakt, en ik kan alles terugdraaien.",
      "Voor de btw-aangifte laat het programma zien welke bedragen erin horen en welke boekingen nog iets missen.",
    ],
    techniek: "React en een database met een eigen koppeling voor Claude, de AI van Anthropic.", status: "Alleen voor eigen gebruik. Ik laat graag zien hoe het werkt.",
    beeld: "/3d/vragen.webp", fase: "vragen", stil: "vragen",
  },
  {
    slug: "trico", titel: "Trico", soort: "App voor iPhone, Apple Watch en Android",
    kort: "Een trainingsapp die een plan voor zwemmen, fietsen en lopen maakt, tot aan de startlijn van je triatlon.",
    verhaal: [
      "Trico is een eigen product van Bartio. Je kiest je wedstrijd en de dagen waarop je kunt trainen. De app bouwt een schema dat meebeweegt met je week: mis je een training of word je ziek, dan past het plan zich aan.",
      "Tijdens het trainen begeleidt Trico je stap voor stap, op je telefoon of op je Apple Watch. Je ziet of je op tempo ligt en wat er daarna komt.",
      "De app en de website zijn er in vijf talen.",
    ],
    techniek: "Swift en SwiftUI voor iPhone en Watch, Kotlin voor Android, React voor de website.",
    link: "https://www.tricoathletes.com/nl", beeld: "/portfolio/trico.webp", fase: "trico", stil: "trico-home",
  },
  {
    slug: "kortio", titel: "Kortio", soort: "App en website",
    kort: "Zoek een merk, kopieer de kortingscode en reken goedkoper af. Zonder account.",
    verhaal: [
      "Kortio is een eigen product van Bartio. Bijna 200 merken staan bij elkaar, met een code die je met één tik kopieert. Je favorieten en je eigen codes bewaar je in de app.",
      "De website heeft voor elk merk een eigen pagina. Daar komt vrijwel al het bezoek uit Google binnen.",
    ],
    techniek: "Swift voor iPhone, Kotlin voor Android en een snelle website.",
    link: "https://www.kortio.app", beeld: "/portfolio/kortio.png", fase: "kortio", stil: "kortio-merken",
  },
  {
    slug: "social-steps", titel: "Social Steps", soort: "App voor iPhone en Android",
    kort: "Je verdient schermtijd door te lopen. Zijn je minuten op, dan gaan de gekozen apps op slot.",
    verhaal: [
      "Social Steps is een eigen product van Bartio. Je kiest de apps die je afleiden en bepaalt hoeveel stappen een minuut waard is. Standaard is dat 200 stappen voor 1 minuut.",
      "Zijn de minuten op, dan sluit de app de gekozen apps vanzelf af. Ga je lopen, dan gaan ze weer open.",
    ],
    techniek: "Swift met de schermtijdfuncties van Apple, Kotlin voor Android en een website in zeven talen.",
    link: "https://www.social-steps.com", beeld: "/portfolio/socialsteps.webp", fase: "steps", stil: "steps-dashboard",
  },
  {
    slug: "prik", titel: "prik", soort: "Conceptwebshop in 3D",
    kort: "Een webshop voor een bedacht merk golftees. Je slaat er zelf een bal en kiest daarna je doosje.",
    verhaal: [
      "prik is een merk dat Bartio zelf heeft bedacht, om te laten zien hoe een webshop ook kan zijn. De naam, het logo, de zes series en de verpakking horen bij het ontwerp.",
      "Op de voorpagina prik je een tee in het gras, leg je de bal erop en sla je af op een par 4. De winkel daarachter is gewoon snel: doosje kiezen, in je mandje, klaar.",
      "Ook de productfoto's komen uit de 3D-modellen. Daar kwam geen camera aan te pas.",
    ],
    techniek: "Next.js en three.js, met alle tees, doosjes en gras als 3D-model.", status: "Omdat het een concept is, kun je er niets kopen.",
    link: "https://www.bartio.nl/prik", beeld: "/prik/deelbeeld.jpg", fase: "prik", stil: "site-prik",
  },
  {
    slug: "julies-art", titel: "Julies Art", soort: "Webshop",
    kort: "Een webshop voor houten kindercadeaus met naam, van productpagina tot betaling.",
    verhaal: [
      "Klanten vulden op de productpagina zelf de naam in die op het cadeau moest komen. Die naam liep mee tot in de bestelling, zodat er niets overgetypt hoefde te worden.",
    ],
    techniek: "Next.js met betalingen via Stripe.", status: "Deze webshop is niet meer online.", beeld: "/portfolio/julies-art.png", fase: "shop", stil: "site-julies",
  },
  {
    slug: "huisaanhuisdirect", titel: "Huis-aan-huis Direct", soort: "Website",
    kort: "Een website voor een dienst die flyers van lokale bedrijven bezorgt.",
    verhaal: ["De site legt in gewone taal uit wat het kost, waar er bezorgd wordt en hoe je je aanmeldt als adverteerder."],
    techniek: "Next.js.", status: "Deze website is op dit moment niet online.", beeld: "/portfolio/huisaanhuisdirect.png", fase: "huis", stil: "site-huis",
  },
];
