"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { euro, klein, type Product } from "@/lib/modewinkel/data";
import { useWinkel } from "@/lib/modewinkel/winkel";
import { Icoon } from "./Beeldmerk";

const R = 3.6; // straal van de boog
/**
 * De catwalk: productfoto's op een gebogen baan die je kunt slepen. De baan buigt mee met je snelheid.
 * Werkt met elke gewone foto die een merk uploadt; er is geen bewerking of uitsnede voor nodig.
 */
export function Loper({ stukken }: { stukken: Product[] }) {
  const w = useWinkel(), r = useRouter(), doek = useRef<HTMLCanvasElement>(null), [mid, zetMid] = useState(0), [uit, zetUit] = useState(false), stuur = useRef<(n: number) => void>(() => {}), sleutel = stukken.map((s) => s.slug).join();
  const lijst = useRef(stukken); lijst.current = stukken; const ga = useRef(r.push); ga.current = r.push;
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { zetUit(true); return; }
    const c = doek.current!, vak = c.parentElement!; let weg = false, stop = () => {};
    const start = async () => {
      const T = await import("three"); if (weg) return; let gl: InstanceType<typeof T.WebGLRenderer>;
      try { gl = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); } catch { zetUit(true); return; }
      const L = lijst.current, N = L.length, toneel = new T.Scene(), oog = new T.PerspectiveCamera(30, 1, 0.1, 100), vorm = new T.PlaneGeometry(1, 1.25, 28, 12), lader = new T.TextureLoader(); 
      const U = { v: { value: 0 }, straal: { value: R } };
      const vakken = L.map((p) => {
        const m = new T.ShaderMaterial({ uniforms: { ...U, x: { value: 0 }, beeld: { value: null }, er: { value: 0 }, rand: { value: new T.Color(p.rand) } }, transparent: true, side: T.DoubleSide,
          vertexShader: `uniform float x,v,straal; varying vec2 u; varying float d;
            void main(){ u=uv; float wx=position.x+x, a=wx/straal; float y=position.y; vec3 q=vec3(sin(a)*straal, y, (1.-cos(a))*straal);
              q.z+= v*sin(uv.x*3.14159)*.16; q.x+= -v*(uv.y-.5)*(uv.y-.5)*.9; d=abs(a); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`,
          fragmentShader: `uniform sampler2D beeld; uniform vec3 rand; uniform float er,v; varying vec2 u; varying float d;
            void main(){ vec2 c=(u-.5)*(.94-.05*min(1.,abs(v)))+.5; vec3 k=mix(rand, texture2D(beeld,c).rgb, er); gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
            }` });
        const b = new T.Mesh(vorm, m); b.frustumCulled = false; toneel.add(b);
        lader.load(klein(p.fotos[0]), (t) => { t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 8; m.uniforms.beeld.value = t; const t0 = performance.now(), op = () => { const f = Math.min(1, (performance.now() - t0) / 500); m.uniforms.er.value = f; if (f < 1 && !weg) requestAnimationFrame(op); }; op(); });
        return b;
      });
      const stap = 1.07, om = N * stap; let plek = 0, doel = 0, snel = 0, sleep = false, px = 0, x0 = 0, ver = 0,  vast = 0, zicht = false, laatst = performance.now(), beeld = 0, over = false;
      const maat = () => { const b = vak.clientWidth, h = vak.clientHeight; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(b, h, false); oog.aspect = b / h; oog.position.z = b < 760 ? 3.15 : 3.45; oog.updateProjectionMatrix(); px = (2 * Math.tan((15 * Math.PI) / 180) * (oog.position.z)) / h; };
      const teken = (t: number) => {
        beeld = zicht ? requestAnimationFrame(teken) : 0; const dt = Math.min(0.05, (t - laatst) / 1000); laatst = t;
        if (!sleep && !over && t > vast) doel += dt * 0.16;
        const oud = plek; plek += (doel - plek) * (1 - Math.exp(-dt * 7)); const s = (plek - oud) / Math.max(dt, 0.004); snel += (s * 0.32 - snel) * (1 - Math.exp(-dt * 9)); U.v.value = Math.max(-1.4, Math.min(1.4, snel));
        let best = 0, min = 99; vakken.forEach((b, i) => { let x = (((i * stap - plek) % om) + om) % om; if (x > om / 2) x -= om; (b.material as InstanceType<typeof T.ShaderMaterial>).uniforms.x.value = x; b.visible = Math.abs(x) < 4.4; if (Math.abs(x) < min) { min = Math.abs(x); best = i; } });
        zetMid(best); gl.render(toneel, oog);
      };
      stuur.current = (n) => { doel = Math.round(doel / stap) * stap + n * stap; vast = performance.now() + 5000; };
      const neer = (e: PointerEvent) => { sleep = true; x0 = e.clientX; ver = 0; if (e.pointerType === "mouse") c.setPointerCapture(e.pointerId); }, schuif = (e: PointerEvent) => { if (!sleep) return; const d = e.clientX - x0; x0 = e.clientX; ver += Math.abs(d); doel -= (d * px); };
      const los = (e: PointerEvent) => {
        if (!sleep) return; sleep = false; vast = performance.now() + 2500; if (ver > 6) { doel = Math.round((doel + snel * 0.5) / stap) * stap; return; }
        // Een klik: welke foto ligt er onder de muis? De baan is een cirkelboog, dus de hoek volgt uit de kijkrichting.
        const k = c.getBoundingClientRect(), nx = ((e.clientX - k.left) / k.width) * 2 - 1, tanx = Math.tan((15 * Math.PI) / 180) * oog.aspect * nx; let bx = 0, bd = 9; for (let a = -1.2; a <= 1.2; a += 0.004) { const X = Math.sin(a) * R, Z = (1 - Math.cos(a)) * R, d = Math.abs(X / (oog.position.z - Z) - tanx); if (d < bd) { bd = d; bx = a * R; } }
        const i = vakken.findIndex((b) => Math.abs((b.material as InstanceType<typeof T.ShaderMaterial>).uniforms.x.value - bx) < 0.52); if (i >= 0) ga.current(`/modewinkel/product/${L[i].slug}`);
      };
      const wiel = (e: WheelEvent) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); doel += e.deltaX * px * 1.2; vast = performance.now() + 2500; };
      const binnen = (e: PointerEvent) => { if (e.pointerType === "mouse") over = true; }, buiten = () => { over = false; }, breek = () => { sleep = false; };
      c.addEventListener("pointerdown", neer); c.addEventListener("pointermove", schuif); c.addEventListener("pointerup", los); c.addEventListener("pointercancel", breek); c.addEventListener("wheel", wiel, { passive: false }); c.addEventListener("pointerenter", binnen); c.addEventListener("pointerleave", buiten);
      const o = new ResizeObserver(maat); o.observe(vak); maat(); const z = new IntersectionObserver(([e]) => { zicht = e.isIntersecting; if (zicht && !beeld) { laatst = performance.now(); beeld = requestAnimationFrame(teken); } }); z.observe(vak);
      stop = () => { cancelAnimationFrame(beeld); zicht = false; o.disconnect(); z.disconnect(); c.removeEventListener("pointerdown", neer); c.removeEventListener("pointermove", schuif); c.removeEventListener("pointerup", los); c.removeEventListener("pointercancel", breek); c.removeEventListener("wheel", wiel); c.removeEventListener("pointerenter", binnen); c.removeEventListener("pointerleave", buiten); vakken.forEach((b) => { const m = b.material as InstanceType<typeof T.ShaderMaterial>; m.uniforms.beeld.value?.dispose(); m.dispose(); }); vorm.dispose(); gl.dispose(); };
    };
    // Pas laden als je er bijna bent.
    const dichtbij = new IntersectionObserver(([e]) => { if (e.isIntersecting) { dichtbij.disconnect(); start(); } }, { rootMargin: "600px" }); dichtbij.observe(vak);
    return () => { weg = true; dichtbij.disconnect(); stop(); };
  }, [sleutel]);
  const p = stukken[mid] ?? stukken[0];
  if (uit) return <div className="loper-plat">{stukken.map((s) => <Link key={s.slug} href={`/modewinkel/product/${s.slug}`}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={klein(s.fotos[0])} alt={s.naam} width={560} height={700} loading="lazy" /></Link>)}</div>;
  return (
    <div className="loper">
      <div className="loper-doek"><canvas ref={doek} aria-hidden="true" /></div>
      <div className="loper-voet">
        <button type="button" aria-label="Vorige" onClick={() => stuur.current(-1)}><Icoon naam="links" /></button>
        <Link href={`/modewinkel/product/${p.slug}`}><strong>{p.naam}</strong><span>{w.merk(p.merk)?.naam}, {euro(p.prijs)}</span></Link>
        <button type="button" aria-label="Volgende" onClick={() => stuur.current(1)}><Icoon naam="rechts" /></button>
      </div>
    </div>
  );
}
