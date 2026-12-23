"use client";
import { useState } from "react";

export default function Naamveld() {
  const [naam, zet] = useState("");
  const schoon = naam.trim();
  const href = `mailto:info@bartio.nl?subject=${encodeURIComponent(schoon ? `Project voor ${schoon}` : "Ik heb een idee")}&body=${encodeURIComponent("Hoi Bart,\n\nIk wil graag een website / webshop / app laten maken.\n\nWat het moet doen:\n\nWanneer het klaar moet zijn:\n\nGroet,\n")}`;
  return (
    <div className="naamveld">
      <label htmlFor="naam">Typ je bedrijfsnaam en kijk omhoog</label>
      <div className="veld">
        <input id="naam" value={naam} maxLength={16} autoComplete="organization" spellCheck={false} placeholder="jouw idee"
          onChange={(e) => { zet(e.target.value); dispatchEvent(new CustomEvent("bartio:naam", { detail: e.target.value.trim() })); }} />
        <a className="knop" href={href}>Mail Bart</a>
      </div>
      <p>Je mailprogramma opent met een korte opzet. Liever zelf beginnen? Mail naar <a href="mailto:info@bartio.nl">info@bartio.nl</a>.</p>
    </div>
  );
}
