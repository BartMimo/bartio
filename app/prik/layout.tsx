import type { Metadata, Viewport } from "next";
import "./prik.css";
import { Kop, MandjeRond, Merk } from "@/components/prik/Mandje";

const omschrijving = "Houten golftees met een grote mond. Sla een bal, stel je eigen doosje samen en kijk rond. Een conceptwinkel van Bartio.";
export const viewport: Viewport = { themeColor: "#ffb3c7" };
export const metadata: Metadata = {
  title: { default: "prik | Golftees met een grote mond", template: "%s | prik" }, description: omschrijving, robots: { index: false, follow: false },
  icons: { icon: "/prik/icoon.png", apple: "/prik/icoon.png" },
  openGraph: { type: "website", locale: "nl_NL", siteName: "prik", title: "prik | Golftees met een grote mond", description: omschrijving, images: [{ url: "/prik/deelbeeld.jpg", width: 1200, height: 630, alt: "Het woord prik in 3D, met een golftee als i" }] },
  twitter: { card: "summary_large_image", images: ["/prik/deelbeeld.jpg"] },
};

export default function PrikLayout({ children }: { children: React.ReactNode }) {
  return (
    <MandjeRond>
      <Kop />
      {children}
      <footer className="voet">
        <Merk />
        <p><strong>prik is een bedacht merk.</strong> Bartio maakte deze winkel om te laten zien wat er kan. Je kunt alles aanklikken, maar niets kopen.</p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="link" href="/">Bekijk ander werk van Bartio</a>
      </footer>
    </MandjeRond>
  );
}
