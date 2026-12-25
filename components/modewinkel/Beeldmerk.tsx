/** Iconen uit Lucide (ISC-licentie). */
const PAD = {
  zoek: ["m21 21-4.34-4.34", "M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"], hart: ["M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"],
  tas: ["M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z", "M3 6h18", "M16 10a4 4 0 0 1-8 0"], menu: ["M4 8h16", "M4 16h16"], sluit: ["M18 6 6 18", "m6 6 12 12"], links: ["m15 18-6-6 6-6"], rechts: ["m9 18 6-6-6-6"], pauze: ["M9 5v14", "M15 5v14"], speel: ["m7 4 13 8-13 8Z"], plus: ["M5 12h14", "M12 5v14"],
};
export const Icoon = ({ naam, vol = false }: { naam: keyof typeof PAD; vol?: boolean }) => <svg className="icoon" viewBox="0 0 24 24" width={22} height={22} fill={vol ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PAD[naam].map((d) => <path key={d} d={d} />)}</svg>;
