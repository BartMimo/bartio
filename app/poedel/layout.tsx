import type { Metadata, Viewport } from "next";
import "../schenk.css";
import "./poedel.css";
import { Kop, Merk } from "@/components/poedel/Kop";
import { MandjeRond } from "@/components/schenk/Mandje";
import { poedel } from "@/lib/schenk/winkel";

const titel = "Poedel | Opblaasbad van 245 × 145 × 60 cm", omschrijving = "Opblaasbad met zeedieren voor op je terras. Drie lagen, elk met een eigen ventiel. € 50,00.";
export const viewport: Viewport = { themeColor: "#f9c3cf" };
export const metadata: Metadata = {
  title: { default: titel, template: "%s | Poedel" }, description: omschrijving, robots: { index: false, follow: false }, icons: { icon: "/poedel/icoon.png", apple: "/poedel/icoon.png" },
  openGraph: { type: "website", locale: "nl_NL", siteName: "Poedel", title: titel, description: omschrijving, images: [{ url: "/poedel/deelbeeld.jpg", width: 1200, height: 630, alt: "Opgeblazen letters die het woord poedel vormen, drijvend in een opblaasbad" }] },
  twitter: { card: "summary_large_image", images: ["/poedel/deelbeeld.jpg"] },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <MandjeRond merk={poedel}><Kop />{children}
      <footer className="voet"><Merk /><div><p><strong>Deze winkel gaat nog open.</strong> Je kunt alles bekijken, maar nog niet bestellen.</p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="link" href="/">Gemaakt door Bartio</a></div></footer>
    </MandjeRond>
  );
}
