import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./vlak.css";
import Kop from "@/components/Kop";
import Voet from "@/components/Voet";

export const viewport: Viewport = { themeColor: "#1a7cf5" };

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bartio.nl"),
  title: {
    default: "AI-consultant voor het mkb | Bartio",
    template: "%s | Bartio",
  },
  description:
    "Bedrijfsprocessen optimaliseren met AI. Bart kijkt mee in je bedrijf, zoekt uit waar tijd weglekt en bouwt de oplossing. Scan voor € 500, regio Uden en Oss.",
  authors: [{ name: "Bartio", url: "https://www.bartio.nl" }],
  creator: "Bartio",
  alternates: {
    canonical: "https://www.bartio.nl",
  },
  openGraph: {
    type: "website",
    locale: "nl_NL",
    url: "https://www.bartio.nl",
    siteName: "Bartio",
    title: "AI-consultant voor het mkb | Bartio",
    description:
      "Bedrijfsprocessen optimaliseren met AI. Bart kijkt mee in je bedrijf, zoekt uit waar tijd weglekt en bouwt de oplossing. Scan voor € 500, regio Uden en Oss.",
    images: [
      {
        url: "/deelbeeld.jpg",
        width: 1200,
        height: 630,
        alt: "Bartio in blauwe 3D-letters",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI-consultant voor het mkb | Bartio",
    description:
      "Bedrijfsprocessen optimaliseren met AI. Bart kijkt mee in je bedrijf, zoekt uit waar tijd weglekt en bouwt de oplossing. Scan voor € 500, regio Uden en Oss.",
    images: ["/deelbeeld.jpg"],
  },
  icons: {
    icon: "/icoon.png",
    apple: "/icoon.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": "https://www.bartio.nl/#bedrijf",
      name: "Bartio",
      url: "https://www.bartio.nl",
      logo: "https://www.bartio.nl/logobartio2.png",
      image: "https://www.bartio.nl/deelbeeld.jpg",
      description: "Bartio helpt mkb-bedrijven hun bedrijfsprocessen te optimaliseren en automatiseren met AI.",
      email: "info@bartio.nl",
      address: { "@type": "PostalAddress", streetAddress: "Rogstraat 19", postalCode: "5373 AP", addressLocality: "Herpen", addressRegion: "Noord-Brabant", addressCountry: "NL" },
      identifier: { "@type": "PropertyValue", propertyID: "KvK", value: "42025522" },
      founder: { "@id": "https://www.bartio.nl/#bart" },
      areaServed: { "@type": "Country", name: "Nederland" },
      knowsAbout: ["Procesoptimalisatie", "AI-implementatie", "Automatisering van bedrijfsprocessen", "Factuurcontrole", "Contractbeoordeling", "Webontwikkeling"],
    },
    { "@type": "Person", "@id": "https://www.bartio.nl/#bart", name: "Bart van Gemert", url: "https://www.bartio.nl/over", jobTitle: "AI-consultant", worksFor: { "@id": "https://www.bartio.nl/#bedrijf" }, alumniOf: { "@type": "CollegeOrUniversity", name: "Avans Hogeschool" } },
    { "@type": "WebSite", "@id": "https://www.bartio.nl/#site", name: "Bartio", url: "https://www.bartio.nl", inLanguage: "nl", publisher: { "@id": "https://www.bartio.nl/#bedrijf" } },
  ],
};

export default function BartioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="preload" href="/fonts/commissioner.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Kop />
      <main>{children}</main>
      <Voet />
    </>
  );
}
