import type { Metadata, Viewport } from "next";
import "./globals.css";
import Kop from "@/components/Kop";
import Voet from "@/components/Voet";

export const viewport: Viewport = { themeColor: "#1a7cf5" };

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bartio.nl"),
  title: {
    default: "Bartio | Website, webshop of app laten bouwen",
    template: "%s | Bartio",
  },
  description:
    "Bart van Gemert ontwerpt en bouwt websites, webshops en apps voor iPhone, Apple Watch en Android. Je praat altijd met degene die het maakt.",
  keywords: [
    "website laten bouwen",
    "webshop laten bouwen",
    "app laten bouwen",
    "iOS app ontwikkeling",
    "Android app ontwikkeling",
    "Next.js developer Nederland",
    "SwiftUI developer",
    "digitaal bureau Nederland",
    "freelance webdeveloper",
    "website bouwen Nederland",
    "Bartio",
  ],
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
    title: "Bartio | Website, webshop of app laten bouwen",
    description:
      "Bart van Gemert ontwerpt en bouwt websites, webshops en apps voor iPhone, Apple Watch en Android. Je praat altijd met degene die het maakt.",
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
    title: "Bartio | Website, webshop of app laten bouwen",
    description:
      "Bart van Gemert ontwerpt en bouwt websites, webshops en apps voor iPhone, Apple Watch en Android. Je praat altijd met degene die het maakt.",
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
    "Bart van Gemert ontwerpt en bouwt websites, webshops en apps voor iPhone, Apple Watch en Android. Je praat altijd met degene die het maakt.",
  email: "info@bartio.nl",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Vezelstraat 20",
    postalCode: "5411 AP",
    addressLocality: "Zeeland",
    addressCountry: "NL",
  },
  founder: { "@type": "Person", name: "Bart van Gemert" },
  areaServed: "NL",
  serviceType: [
    "Website ontwikkeling",
    "Webshop ontwikkeling",
    "iOS app ontwikkeling",
    "Android app ontwikkeling",
    "Apple Watch app ontwikkeling",
  ],
  sameAs: [],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl" className="stil" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/commissioner.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!/[?&]stil/.test(location.search)&&document.createElement("canvas").getContext("webgl2"))document.documentElement.classList.remove("stil")}catch(e){}` }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <Kop />
        <main>{children}</main>
        <Voet />
      </body>
    </html>
  );
}
