import type { Metadata, Viewport } from "next";
import "./rookie.css";

const omschrijving = "Voorstel voor het beheer van Rookie Rack: bezoekers, inkomsten, merken, producten en commissie op één plek. Met verzonnen cijfers.";
export const viewport: Viewport = { themeColor: "#1c1c1e" };
export const metadata: Metadata = {
  title: "Rookie Rack beheer", description: omschrijving, robots: { index: false, follow: false },
  icons: { icon: "/rookie/icoon.svg", apple: "/rookie/icoon-180.png" },
  openGraph: { type: "website", locale: "nl_NL", title: "Rookie Rack beheer", description: omschrijving, images: ["/rookie/deelbeeld.jpg"] },
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
