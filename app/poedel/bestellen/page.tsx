import type { Metadata } from "next";
import { Past, Product, Ventielen } from "@/components/poedel/Bestellen";
import { MAAT, bad, liters } from "@/lib/poedel/badjes";
export const metadata: Metadata = { title: `Opblaasbad ${MAAT}`, description: `Opblaasbad met zeedieren, ${MAAT}, drie lagen met elk een eigen ventiel. € 50,00.` };
export default function Pagina() {
  return (
    <main className="product los"><Product /><Past /><Ventielen />
      <section className="weet"><h2>Voor je de kraan opendraait</h2><ul>
        <li><h3>Blijf erbij</h3><p>Een kind kan al verdrinken in tien centimeter water, en dat gaat stil. Blijf dus naast het bad en laat het na afloop leeglopen.</p></li>
        <li><h3>Zet hem op de grond</h3><p>Vol weegt hij ongeveer {liters(bad)} kilo. Zet hem dus niet op een balkon of dakterras.</p></li>
        <li><h3>Veeg eerst</h3><p>Een steentje onder de bodem kan erdoorheen prikken zodra er iemand op staat. Leg er een oud kleed onder.</p></li></ul></section></main>
  );
}
