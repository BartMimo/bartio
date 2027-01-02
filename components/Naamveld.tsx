"use client";
import { useState } from "react";

export default function Naamveld({ los }: { los?: boolean }) {
  const [naam, zet] = useState("");
  const schoon = naam.trim(), [gekopieerd, zetGekopieerd] = useState(false);
  const href = `mailto:info@bartio.nl?subject=${encodeURIComponent(schoon ? `Kennismaken met ${schoon}` : "Kennismaken")}&body=${encodeURIComponent("Hoi Bart,\n\nIk wil graag kennismaken.\n\nWat ons bedrijf doet:\n\nWat ons nu te veel tijd kost:\n\nWanneer ik bereikbaar ben:\n\nGroet,\n")}`;
  return (
    <div className="naamveld">
      <label htmlFor="naam">{los ? "Hoe heet je bedrijf?" : "Typ je bedrijfsnaam en kijk omhoog"}</label>
      <div className="veld">
        <input id="naam" value={naam} maxLength={16} autoComplete="organization" spellCheck={false} placeholder="jouw zaak"
          onChange={(e) => { zet(e.target.value); dispatchEvent(new CustomEvent("bartio:naam", { detail: e.target.value.trim() })); }} />
        <a className="knop" href={href}>Mail Bart</a>
      </div>
      <p>Je mailprogramma opent met drie korte vragen. Liever zelf schrijven? <a href="mailto:info@bartio.nl">info@bartio.nl</a> <button type="button" className="kopieer" onClick={() => navigator.clipboard.writeText("info@bartio.nl").then(() => zetGekopieerd(true), () => {})}>{gekopieerd ? "Gekopieerd" : "Kopieer adres"}</button></p>
    </div>
  );
}
