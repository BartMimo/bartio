import Link from "next/link";
import { MandjeKnop } from "@/components/schenk/Mandje";
export const Merk = () => <span className="merk">scheut</span>;
export const Kop = () => <header className="kop"><Link href="/olijfolie" className="kop-merk"><Merk /></Link><nav aria-label="Hoofdmenu"><Link href="/olijfolie/winkel">Winkel</Link><Link href="/olijfolie/volg-je-blik" className="extra">Volg je blik</Link><MandjeKnop /></nav></header>;
