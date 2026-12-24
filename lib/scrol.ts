import Lenis from "lenis";

/**
 * Scrollen van moment naar moment: één korte veeg brengt je vloeiend naar de volgende tekst of het volgende blok.
 * De momenten komen uit de teksten (data-van en data-tot) of uit data-stops="0,.5,1" op de sectie. Een blok zonder
 * stappen, zoals een lap tekst, scrol je vrij. De andere kant op scrollen breekt het glijden altijd af.
 * Op een telefoon scrolt de browser zelf (Lenis luistert daar mee op een manier die elke veeg vertraagt).
 */
export function maakScroll(kies = "section[data-fase]") {
  const html = document.documentElement, blokken = [...document.querySelectorAll<HTMLElement>(kies)];
  const tik = matchMedia("(hover: none) and (pointer: coarse)").matches;
  let rust: [number, number][] = [];
  const stops = blokken.map((b) => {
    if (b.dataset.speel) return [0]; // speelt zichzelf af, dus één moment
    if (b.dataset.stops) return b.dataset.stops.split(",").map(Number);
    const s = [...new Map([...b.querySelectorAll<HTMLElement>("[data-van]")].map((e) => [Math.max(0, +e.dataset.van!), Math.min(1, +e.dataset.tot!)]))].sort((x, y) => x[0] - y[0]);
    return s.map(([van, tot], i) => (i === 0 ? 0 : i === s.length - 1 ? 1 : (van + tot) / 2));
  });
  // Op een telefoon verandert innerHeight als de adresbalk in- en uitschuift. Reken daarom met de vaste hoogte (lvh).
  const lat = document.createElement("div"); lat.style.cssText = "position:absolute;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none"; if (tik) document.body.append(lat);
  const meet = () => {
    const hoog = tik ? lat.offsetHeight || innerHeight : innerHeight;
    rust = blokken.flatMap((b, i): [number, number][] => {
      const r = b.getBoundingClientRect(), t = r.top + scrollY, ruimte = Math.max(0, r.height - hoog);
      const inhoud = (b.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0;
      // Zonder stappen: past het op één scherm, dan is het één moment (tekst in het midden); anders lees je vrij door.
      if (!stops[i].length && inhoud <= hoog) { const m = t + (b.classList.contains("over") ? ruimte / 2 : 0); return [[m, m]]; }
      return stops[i].length ? stops[i].map((p) => [t + p * ruimte, t + p * ruimte]) : [[t, t + ruimte]];
    });
  };
  const oog = new ResizeObserver(meet); oog.observe(document.body); meet();

  /** Waar moet je heen als je hier in deze richting stopt? Niets als je gewoon in een blok staat. */
  const doel = (y: number, kant: number) => {
    for (let i = 0; i < rust.length - 1; i++) {
      const a = rust[i][1], b = rust[i + 1][0]; if (y <= a + 2 || y >= b - 2) continue;
      const speling = Math.min(tik ? 6 : 36, (b - a) * 0.05); return kant > 0 ? (y - a > speling ? b + 1 : null) : b - y > speling ? a - 1 : null;
    }
    return null;
  };
  /** Terug vanaf de voettekst: stop eerst bij het laatste blok, ook als de veeg verder doorschiet. */
  const terug = (vanaf: number, y: number, kant: number) => { const e = rust.at(-1)?.[1] ?? 0; return kant < 0 && vanaf > e + 5 && y < e - 2 && y > e - innerHeight * 0.5 ? e : null; };
  const uit = (t: number) => 1 - (1 - t) ** 2.4, duur = (ver: number) => Math.min(1, 0.5 + (Math.abs(ver) / innerHeight) * 0.35);
  let raf = 0, glijdt = 0;

  if (tik) {
    html.style.scrollBehavior = "smooth"; // voor de links binnen de pagina
    let vinger = false, bezig = false, kant = 0, oud = scrollY, toen = 0, van = 0, naar = 0, start = 0, lang = 0, stil = 0, begonnen = 0;
    // Een tik heeft nog geen richting; zonder dit schoot de pagina door in de richting van de vorige veeg.
    const neer = () => { vinger = true; bezig = true; glijdt = 0; kant = 0; oud = begonnen = scrollY; }, op = (e: TouchEvent) => { vinger = e.touches.length > 0; };
    const klik = (e: Event) => { if ((e.target as HTMLElement).closest("a[href*='#']")) bezig = false; };
    const lus = (t: number) => {
      raf = requestAnimationFrame(lus); const dt = Math.max(1, t - toen); toen = t;
      if (glijdt) { const f = Math.min(1, (t - start) / lang); scrollTo({ top: van + (naar - van) * uit(f), behavior: "instant" }); if (f >= 1) { glijdt = 0; bezig = false; } oud = scrollY; return; }
      const y = scrollY, v = (y - oud) / dt; oud = y; if (Math.abs(y - oud) || Math.abs(v) > 0.02) kant = Math.sign(v);
      if (!bezig || vinger || !kant) return;
      const laatste = terug(begonnen, y, kant); if (laatste === null && Math.abs(v) > 1.1) return;
      const d = laatste ?? doel(y, kant); // Pas klaar na 150 ms stilstand: Safari slaat bij het loslaten vaak een beeld over, dan is de veeg nog niet voorbij
      stil = Math.abs(v) < 0.005 ? stil + dt : 0; if (d === null) { if (stil > 150) { bezig = false; kant = 0; } return; }
      glijdt = kant; van = y; naar = d; start = t; lang = duur(d - y) * 1000;
    };
    raf = requestAnimationFrame(lus);
    addEventListener("touchstart", neer, { passive: true }); addEventListener("touchend", op, { passive: true }); addEventListener("touchcancel", op, { passive: true }); addEventListener("click", klik);
    return () => { lat.remove(); cancelAnimationFrame(raf); oog.disconnect(); html.style.scrollBehavior = ""; removeEventListener("touchstart", neer); removeEventListener("touchend", op); removeEventListener("touchcancel", op); removeEventListener("click", klik); };
  }

  let begin = 0, laatst = 0, kracht = 0;
  const lenis: Lenis = new Lenis({
    lerp: 0.17, anchors: true,
    virtualScroll: ({ deltaY, event }) => {
      if ((event.target as Element | null)?.closest?.("dialog")) return true; // het mandje scrolt zelf
      if (!event.type.includes("wheel") || event.ctrlKey || !deltaY) return true;
      const nu = performance.now(), kant = Math.sign(deltaY), pauze = nu - laatst, sterker = Math.abs(deltaY) > kracht * 1.3 + 3; laatst = nu; kracht = Math.abs(deltaY);
      // Tijdens het glijden telt de uitloop van dezelfde veeg niet mee, anders sla je een blok over.
      if (kant === glijdt && (lenis.isScrolling === "smooth" && nu - begin < 1150 ? true : nu - begin < 1500 && pauze < 120 && !sterker)) { if (event.cancelable) event.preventDefault(); return false; }
      glijdt = 0;
      const d = terug(scrollY, lenis.targetScroll + deltaY, kant) ?? doel(lenis.targetScroll + deltaY, kant); if (d === null) return true;
      if (event.cancelable) event.preventDefault();
      glijdt = kant; begin = nu; lenis.scrollTo(d, { duration: duur(d - scrollY), easing: uit }); return false;
    },
  });
  raf = requestAnimationFrame(function lus(t) { lenis.raf(t); raf = requestAnimationFrame(lus); });
  return () => { cancelAnimationFrame(raf); oog.disconnect(); lenis.destroy(); };
}
