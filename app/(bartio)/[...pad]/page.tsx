import { notFound } from "next/navigation";

/** Vangt elk onbekend adres op, zodat de nette pagina 'bestaat niet' in de stijl van Bartio verschijnt. */
export default function Onbekend() { notFound(); }
