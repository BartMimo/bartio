import type { Metadata, Viewport } from "next";
import "../schenk.css";
import "./scheut.css";
import { MandjeRond } from "@/components/schenk/Mandje";
import { Kop, Merk } from "@/components/scheut/Kop";
import { scheut } from "@/lib/schenk/winkel";

const titel = "Scheut | Olijfolie om royaal mee te zijn", omschrijving = "Vier olijfoliën die heten naar wat je ermee doet: Dip, Bak, Sla en Toe. Schenk zelf een scheut. Een conceptwinkel van Bartio.";
export const viewport: Viewport = { themeColor: "#c2cde0" };
export const metadata: Metadata = {
  title: { default: titel, template: "%s | Scheut" }, description: omschrijving, robots: { index: false, follow: false }, icons: { icon: "/olijfolie/icoon.png", apple: "/olijfolie/icoon.png" },
  openGraph: { type: "website", locale: "nl_NL", siteName: "Scheut", title: titel, description: omschrijving, images: [{ url: "/olijfolie/deelbeeld.jpg", width: 1200, height: 630, alt: "Een rood blik schenkt olijfolie voor het woord scheut" }] },
  twitter: { card: "summary_large_image", images: ["/olijfolie/deelbeeld.jpg"] },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <MandjeRond merk={scheut}><Kop />{children}
      <footer className="voet"><Merk /><div><p><strong>Scheut is een bedacht merk.</strong> Bartio maakte deze winkel om te laten zien wat er kan voor een olijfoliemerk. Je kunt alles aanklikken, maar niets kopen.</p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="link" href="/">Bekijk ander werk van Bartio</a></div></footer>
    </MandjeRond>
  );
}
