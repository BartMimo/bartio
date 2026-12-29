"use client";
import { useState } from "react";
import Kijker from "@/components/schenk/Kijker";
import { maten, pitten, vindOlie } from "@/lib/scheut/olien";
import { Kopen } from "./Winkel";

export default function Product({ id }: { id: string }) {
  const o = vindOlie(id)!, [maat, zetMaat] = useState("500");
  return (
    <div className="product-in" style={{ background: o.muur }}>
      <Kijker soort="blik" id={id} inhoud={maten.find((m) => m.id === maat)!.naam} foto={`/olijfolie/${id}.webp`} alt={`Blik ${o.naam}`} />
      <div className="product-tekst"><h1>{o.naam}</h1><p className="groot">{o.zin}</p><p>{o.verhaal}</p>
        <div className="pit"><span>Zacht</span><div role="img" aria-label={`Pittigheid ${o.pit} van 5: ${pitten[o.pit]}`}><i style={{ left: `${((o.pit - 1) / 4) * 100}%`, background: o.a }} /></div><span>Prikt</span></div>
        <Kopen o={o} maat={maat} zetMaat={zetMaat} />
        <dl><div><dt>Olijf</dt><dd>{o.olijf}</dd></div><div><dt>Streek</dt><dd>{o.streek}</dd></div><div><dt>Geoogst</dt><dd>{o.geoogst}</dd></div><div><dt>Lekker op</dt><dd>{o.lekker.join(", ")}</dd></div></dl></div>
    </div>
  );
}
