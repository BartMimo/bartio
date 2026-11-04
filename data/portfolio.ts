export type PortfolioCategory =
  | "Website"
  | "Webshop"
  | "iOS App"
  | "Apple Watch App"
  | "Android App";

export interface PortfolioItem {
  id: string;
  slug: string;
  title: string;
  category: PortfolioCategory;
  client?: string;
  year: number;
  shortDescription: string;
  fullDescription: string;
  challenge?: string;
  solution?: string;
  result?: string;
  techStack: string[];
  externalLink?: string;
  image?: string;
  gradient: string;
  gradientDark: string;
  accentColor: string;
  featured?: boolean;
  tags: string[];
}

export const portfolioItems: PortfolioItem[] = [
  {
    id: "1",
    slug: "julies-art",
    title: "Julies Art",
    category: "Webshop",
    client: "Julies Art",
    year: 2026,
    shortDescription:
      "Een warme webshop voor gepersonaliseerde houten kindercadeaus, met een soepele bestelflow en een speelse, betrouwbare uitstraling.",
    fullDescription: `Julies Art maakt gepersonaliseerde houten cadeaus voor kinderen — op naam, met liefde gemaakt in Nederland. Ze zochten een webshop die hun warmte en kwaliteit uitstraalt én die bezoekers moeiteloos naar een bestelling leidt.

Ik bouwde een volledige webshop met productpagina's waar klanten direct hun personalisatie kunnen invullen, een overzichtelijke checkout en integratie met het orderbeheer van de klant. De huisstijl ademt gezelligheid en vertrouwen — precies wat ouders en grootouders zoeken bij een cadeau.`,
    challenge:
      "Gepersonaliseerde producten vragen om een heldere bestelflow. De klant moet direct begrijpen hoe het werkt: wat kan ik invullen, hoe ziet het eindresultaat eruit, en wanneer ontvang ik het?",
    solution:
      "Met een stapsgewijze productconfigurator, previews van de personalisatie en duidelijke levertijden maakte ik het bestelproces overzichtelijk. Reviews van klanten staan zichtbaar bij de producten.",
    result:
      "De webshop staat live op juliesart.nl en verwerkt bestellingen inclusief de personalisatie die klanten zelf invullen.",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Stripe", "Vercel"],
    externalLink: "https://juliesart.nl",
    image: "/portfolio/julies-art.png",
    gradient: "from-amber-200 via-orange-100 to-yellow-50",
    gradientDark: "from-amber-800 via-orange-700 to-yellow-900",
    accentColor: "#92400E",
    featured: true,
    tags: ["E-commerce", "Personalisatie", "Webshop", "Stripe"],
  },
  {
    id: "2",
    slug: "kortio",
    title: "Kortio",
    category: "iOS App",
    client: "Kortio",
    year: 2026,
    shortDescription:
      "Een iOS & Android app om kortingscodes van allerlei merken snel te vinden, bewaren en gebruiken — zonder account, zonder reclame.",
    fullDescription: `Kortio is een app om kortingscodes te vinden en te gebruiken. De app bundelt actuele codes van allerlei merken en laat gebruikers ze in één tik kopiëren. Geen account nodig, geen advertenties — gewoon direct besparen.

Ik bouwde zowel de iOS- als de Android-app, samen met een bijbehorende marketingwebsite. De app is ontworpen voor snelheid: merken bladeren, een code vinden en kopiëren gaat in seconden. Een favorieten-systeem en eigen codebeheer maken Kortio ook handig voor vaste gebruikers.`,
    challenge:
      "De kortingscode-markt is vol met rommelige, advertentie-gedreven sites. Kortio moest het tegenovergestelde zijn: snel, overzichtelijk en eerlijk.",
    solution:
      "Een strakke, merkgerichte interface waarbij de code altijd centraal staat. Haptic feedback bij het kopiëren en een directe link naar de webshop maken de ervaring vloeiend en bevredigend.",
    result:
      "Kortio staat in de App Store en in Google Play, met een eigen website op kortio.app.",
    techStack: ["Swift", "SwiftUI", "Kotlin", "Jetpack Compose", "Next.js", "Tailwind CSS"],
    externalLink: "https://kortio.app",
    image: "/portfolio/kortio.png",
    gradient: "from-blue-200 via-indigo-100 to-violet-50",
    gradientDark: "from-blue-800 via-indigo-700 to-violet-900",
    accentColor: "#4F46E5",
    featured: true,
    tags: ["iOS", "Android", "Cross-platform", "Marketingsite"],
  },
  {
    id: "3",
    slug: "huisaanhuisdirect",
    title: "Huis-aan-huis Direct",
    category: "Website",
    client: "Huis-aan-huis Direct",
    year: 2026,
    shortDescription:
      "Een heldere marketingsite voor een lokaal advertentieplatform dat flyers bezorgt bij huishoudens in meer dan 10 gemeentes.",
    fullDescription: `Huis-aan-huis Direct biedt bedrijven de mogelijkheid om lokaal te adverteren via fysieke flyers — bezorgd bij alle huishoudens die reclame ontvangen, voor slechts €0,03 per huishouden. Ze zochten een website die dit concept snel en overtuigend uitlegt aan potentiële adverteerders.

Ik bouwde een strakke marketingsite met een duidelijke propositie, prijsoverzicht, FAQ en een eenvoudig aanmeldformulier. De site is ingericht op lokale vindbaarheid in Google.`,
    challenge:
      "Het concept — fysieke flyers in een digitale wereld — vraagt om een sterk verhaal. De site moet twijfel wegnemen en direct het voordeel duidelijk maken.",
    solution:
      "Met concrete cijfers (€0,03 per huishouden, 12 advertenties per flyer, 10+ gemeentes) en een heldere 'hoe het werkt'-sectie maakte ik het aanbod direct begrijpelijk.",
    result:
      "De site staat live op huisaanhuisdirect.nl, met prijsoverzicht, FAQ en een aanmeldformulier voor adverteerders.",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
    externalLink: "https://huisaanhuisdirect.nl",
    image: "/portfolio/huisaanhuisdirect.png",
    gradient: "from-blue-200 via-sky-100 to-cyan-50",
    gradientDark: "from-blue-800 via-sky-700 to-cyan-900",
    accentColor: "#2563EB",
    featured: true,
    tags: ["Marketing", "SEO", "Lokaal", "Conversie"],
  },
  {
    id: "4",
    slug: "trico",
    title: "Trico",
    category: "iOS App",
    client: "Trico (eigen product)",
    year: 2026,
    shortDescription:
      "Een triatlon-trainingsapp voor iPhone en Apple Watch die een persoonlijk plan voor zwemmen, fietsen en lopen maakt tot aan de startlijn.",
    fullDescription: `Trico is een eigen product van Bartio. Je kiest je wedstrijd en de dagen waarop je kunt trainen, en de app bouwt een schema voor zwemmen, fietsen en lopen dat meebeweegt met je week. Mis je een training of word je ziek, dan past het plan zich aan.

Tijdens het trainen begeleidt Trico je stap voor stap op de iPhone of via de Workout-app op de Apple Watch, met tempo-, watt- en hartslagdoelen. Gegevens uit Apple Gezondheid laten zien of je fitter wordt en hoe je herstelt. App, Watch-app en website zijn beschikbaar in vijf talen.`,
    challenge:
      "Triatlontraining combineert drie sporten, wisselende weken en veel data. De app moet dat terugbrengen tot één duidelijke vraag: wat doe ik vandaag?",
    solution:
      "Een eigen planmotor met een bibliotheek van 54 trainingen, een rustig Vandaag-scherm, WorkoutKit voor de Apple Watch en een Live Activity op het vergrendelscherm. Alles in native SwiftUI, met een Android-versie ernaast.",
    result:
      "Trico is gebouwd voor iPhone, Apple Watch en Android, met een meertalige marketingsite op tricoathletes.com.",
    techStack: ["Swift", "SwiftUI", "WorkoutKit", "HealthKit", "Kotlin", "Next.js"],
    externalLink: "https://www.tricoathletes.com",
    image: "/portfolio/trico.webp",
    gradient: "from-zinc-800 via-zinc-900 to-black",
    gradientDark: "from-zinc-800 via-zinc-900 to-black",
    accentColor: "#8BE07A",
    featured: true,
    tags: ["iOS", "Apple Watch", "Sport", "HealthKit"],
  },
  {
    id: "5",
    slug: "social-steps",
    title: "Social Steps",
    category: "iOS App",
    client: "Social Steps (eigen product)",
    year: 2026,
    shortDescription:
      "Een app die je dagelijkse stappen omzet in schermtijd: wie meer loopt, verdient tijd voor de apps die normaal afleiden.",
    fullDescription: `Social Steps is een eigen product van Bartio. Je kiest de apps die je afleiden en bepaalt hoeveel stappen een minuut schermtijd waard is. Loop je, dan verdien je tijd; is die op, dan gaan de apps automatisch op slot.

De app gebruikt de schermtijd-functies van iOS, zodat het blokkeren echt werkt en niet te omzeilen is met één tik. Naast de app bouwde ik een marketingsite in meerdere talen.`,
    challenge:
      "Schermtijd beperken voelt al snel als straf. Social Steps moest het omdraaien naar iets wat je verdient, zonder dat de app zelf een nieuwe bron van gedoe wordt.",
    solution:
      "Een overzichtelijk dashboard met verdiende minuten, een historie van je stappen en een automatische blokkade via de Screen Time API van Apple. Privacy staat voorop: geen advertenties en geen tracking.",
    result:
      "Social Steps staat in de App Store, met een Android-versie in voorbereiding.",
    techStack: ["Swift", "SwiftUI", "Screen Time API", "HealthKit", "WidgetKit", "Next.js"],
    externalLink: "https://www.social-steps.com",
    image: "/portfolio/socialsteps.webp",
    gradient: "from-blue-200 via-indigo-100 to-violet-50",
    gradientDark: "from-blue-800 via-indigo-700 to-violet-900",
    accentColor: "#4F7CF6",
    featured: true,
    tags: ["iOS", "Gezondheid", "Schermtijd", "Privacy"],
  },
];

export const allCategories: PortfolioCategory[] = [
  "Website",
  "Webshop",
  "iOS App",
  "Apple Watch App",
  "Android App",
];
