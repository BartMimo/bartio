import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./vlak.css";
import Kop from "@/components/Kop";
import Voet from "@/components/Voet";

export const viewport: Viewport = { themeColor: "#1a7cf5" };

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bartio.nl"),
  title: {
    default: "Bartio | Minder handwerk in je bedrijf met AI",
    template: "%s | Bartio",
  },
  description:
    "Bart van Gemert kijkt mee hoe je bedrijf werkt, wijst aan waar tijd weglekt en bouwt met AI de oplossing. Voor mkb-bedrijven in de regio Uden en daarbuiten.",
  keywords: ["AI voor mkb", "processen automatiseren", "procesoptimalisatie", "AI-advies Uden", "AI-scan bedrijf", "administratie automatiseren", "website laten bouwen", "Bartio"],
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
    title: "Bartio | Minder handwerk in je bedrijf met AI",
    description:
      "Bart van Gemert kijkt mee hoe je bedrijf werkt, wijst aan waar tijd weglekt en bouwt met AI de oplossing. Voor mkb-bedrijven in de regio Uden en daarbuiten.",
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
    title: "Bartio | Minder handwerk in je bedrijf met AI",
    description:
      "Bart van Gemert kijkt mee hoe je bedrijf werkt, wijst aan waar tijd weglekt en bouwt met AI de oplossing. Voor mkb-bedrijven in de regio Uden en daarbuiten.",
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
  "@type": "Organization",
  name: "Bartio",
  url: "https://www.bartio.nl",
  logo: "https://www.bartio.nl/logobartio2.png",
  description:
    "Bart van Gemert kijkt mee hoe je bedrijf werkt, wijst aan waar tijd weglekt en bouwt met AI de oplossing. Voor mkb-bedrijven in de regio Uden en daarbuiten.",
  email: "info@bartio.nl",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rogstraat 19",
    postalCode: "5373 AP",
    addressLocality: "Herpen",
    addressCountry: "NL",
  },
  founder: { "@type": "Person", name: "Bart van Gemert" },
  areaServed: "NL",
  serviceType: ["Procesoptimalisatie met AI", "Automatisering van bedrijfsprocessen", "AI-advies", "Website ontwikkeling", "Webshop ontwikkeling", "App ontwikkeling"],
  sameAs: [],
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
