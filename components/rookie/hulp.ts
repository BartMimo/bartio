import { DAG, maandMidden, type Merk, type Staat } from "@/lib/rookie/data";
import { maandNaam } from "@/lib/rookie/reken";
export { DAG, maandMidden };
export const maandNaamVan = maandNaam;
export const slug = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
export const uniek = (basis: string, bezet: string[]) => { let id = basis || "nieuw", n = 2; while (bezet.includes(id)) id = `${basis || "nieuw"}-${n++}`; return id; };
export const wijzigMerk = (id: string, w: Partial<Merk>) => (s: Staat): Staat => ({ ...s, merken: s.merken.map((m) => (m.id === id ? { ...m, ...w } : m)) });
export const mailGeldig = (t: string) => /^\S+@\S+\.\S+$/.test(t);
