import type { Metadata } from "next";

export const metadata: Metadata = { metadataBase: new URL("https://www.bartio.nl") };

/** Alleen het geraamte. De site van Bartio staat in (bartio), voorstellen voor klanten hebben hun eigen map en stijl. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" data-scroll-behavior="smooth" className="stil" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!/[?&]stil/.test(location.search)&&document.createElement("canvas").getContext("webgl2"))document.documentElement.classList.remove("stil")}catch(e){}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
