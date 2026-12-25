import type { Metadata, Viewport } from "next";
import "./modewinkel.css";
import { Kop, Voet } from "@/components/modewinkel/Schil";
import { WinkelRond } from "@/lib/modewinkel/winkel";

const omschrijving = "Kleding van kleine Nederlandse makers, in één winkel. Een voorbeeldwinkel van Bartio.";
export const viewport: Viewport = { themeColor: "#ffffff" };
export const metadata: Metadata = {
  title: { default: "De nieuwe garde | Kleding van kleine makers", template: "%s | De nieuwe garde" }, description: omschrijving, robots: { index: false, follow: false },
  icons: { icon: "/modewinkel/icoon.png", apple: "/modewinkel/icoon.png" },
  openGraph: { type: "website", locale: "nl_NL", siteName: "De nieuwe garde", title: "De nieuwe garde", description: omschrijving, images: [{ url: "/modewinkel/deelbeeld.jpg", width: 1200, height: 630, alt: "Een rek met kleding van kleine makers" }] },
  twitter: { card: "summary_large_image", images: ["/modewinkel/deelbeeld.jpg"] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <WinkelRond><Kop /><main id="inhoud">{children}</main><Voet /></WinkelRond>;
}
