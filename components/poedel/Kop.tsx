import Link from "next/link";
import { MandjeKnop } from "@/components/schenk/Mandje";
export const Merk = () => <span className="merk">poedel</span>;
export const Kop = () => <header className="kop"><Link href="/poedel" className="kop-merk"><Merk /></Link><nav aria-label="Hoofdmenu"><Link href="/poedel/bestellen#past" className="extra">Past hij?</Link><Link href="/poedel/bestellen">Bestellen</Link><MandjeKnop /></nav></header>;
