import type { Metadata, Viewport } from "next";
import "../schenk.css";
import "./wals.css";
import { MandjeRond } from "@/components/schenk/Mandje";
import { Deur, Kop, Merk } from "@/components/wals/Kop";
import { wals } from "@/lib/schenk/winkel";

const titel = "Wals | Wijn uit het land van zijn dans", omschrijving = "Zes wijnen, zes dansen. Wals je glas, kies je fles en vul zelf een doos. Een conceptwinkel van Bartio.";
export const viewport: Viewport = { themeColor: "#47040f" };
export const metadata: Metadata = {
  title: { default: titel, template: "%s | Wals" }, description: omschrijving, robots: { index: false, follow: false }, icons: { icon: "/wijn/icoon.png", apple: "/wijn/icoon.png" },
  openGraph: { type: "website", locale: "nl_NL", siteName: "Wals", title: titel, description: omschrijving, images: [{ url: "/wijn/deelbeeld.jpg", width: 1200, height: 630, alt: "Een glas rode wijn voor het woord Wals" }] },
  twitter: { card: "summary_large_image", images: ["/wijn/deelbeeld.jpg"] },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <MandjeRond merk={wals}><Kop />{children}
      <footer className="voet"><Merk /><div><p><strong>Wals is een bedacht merk.</strong> Bartio maakte deze winkel om te laten zien wat er kan voor een wijnmerk. Je kunt alles aanklikken, maar niets kopen.</p><p>Geen 18, geen alcohol.</p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="link" href="/">Bekijk ander werk van Bartio</a></div></footer><Deur />
    </MandjeRond>
  );
}
