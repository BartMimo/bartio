import * as THREE from "three";
import gsap from "gsap";
import { beeld, geladen, geladenBeelden, lak, ruit, studio } from "./materials";
import { horloge, laptop, schermStuk, telefoon, tekstPaneel, type Scherm } from "./apparaten";
import { laadFont, Woord } from "./woord";
import { papieren, type Vorm } from "./papier";

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const tussen = (p: number, a: number, b: number) => smoothstep(p, a, b);
const HELLING = 84 / 75; // hoek van de haken in het logo
const FONT = "Commissioner, sans-serif";

type Fase = {
  id: string;
  mid: [number, number]; // midden van de haken, in wereldmaat
  haak: number; // hoogte van de haken
  gat: number; // halve afstand tussen de punten
  diep: number; // hoe ver de haken achter het product staan
  vloer: number;
  kleur: [string, string]; // midden en rand van de achtergrond
  licht: boolean; // lichte tekst
  woord?: Woord; // 3D-letters tussen de haken
  rust?: boolean; // tekstvlak: haken aan de zijkant, geen product
  wortel?: THREE.Group;
  tik?: (p: number, t: number, open: number) => void;
};

export type Wereld = { zetNaam: (s: string) => void; stop: () => void };

export async function maakWereld(canvas: HTMLCanvasElement, meld: (n: number) => void): Promise<Wereld> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  let dpr = Math.min(devicePixelRatio, 1.75);

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  scene.environmentIntensity = 0.62;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);

  // Achtergrond: één vlak met een zachte lichtplek, zoals een fotostudio met een rol papier.
  const lucht = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, m: { value: new THREE.Vector2(0.5, 0.5) }, v: { value: 1 } },
      vertexShader: "varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}",
      fragmentShader: `uniform vec3 a,b; uniform vec2 m; uniform float v; varying vec2 u;
        float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
        void main(){vec2 d=(u-m)*vec2(v,1.); float k=smoothstep(.0,1.05,length(d)); gl_FragColor=vec4(mix(a,b,k)+(r(gl_FragCoord.xy)-.5)/200.,1.);}`,
    }),
  );
  lucht.frustumCulled = false; lucht.renderOrder = -10; scene.add(lucht);

  const zon = new THREE.DirectionalLight(0xffffff, 2.1);
  zon.castShadow = true; zon.shadow.mapSize.set(2048, 2048); zon.shadow.radius = 7; zon.shadow.bias = -0.0006; zon.shadow.normalBias = 0.03;
  Object.assign(zon.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
  scene.add(zon, zon.target);
  const vloer = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ opacity: 0.2, color: 0x001a4d }));
  vloer.rotation.x = -Math.PI / 2; vloer.receiveShadow = true; scene.add(vloer);

  // De haken, nagemaakt van het logo: buitenkant recht, binnenkant gebogen, van lichtblauw naar diepblauw.
  const vorm = new THREE.Shape();
  vorm.moveTo(0, 0); vorm.lineTo(0.56, 0.5); vorm.lineTo(0.735, 0.5); vorm.quadraticCurveTo(0.6, 0.265, 0.26, 0); vorm.quadraticCurveTo(0.6, -0.265, 0.735, -0.5); vorm.lineTo(0.56, -0.5); vorm.closePath();
  const haakGeo = new THREE.ExtrudeGeometry(vorm, { depth: 0.2, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.022, bevelSegments: 6, curveSegments: 28 });
  haakGeo.translate(0, 0, -0.1);
  {
    const p = haakGeo.attributes.position, k = new Float32Array(p.count * 3), a = new THREE.Color("#12b0ff"), b = new THREE.Color("#0048b4"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { c.lerpColors(b, a, clamp(p.getY(i) + 0.5, 0, 1)); c.toArray(k, i * 3); }
    haakGeo.setAttribute("color", new THREE.BufferAttribute(k, 3));
  }
  const haakMat = lak(0xffffff, { vertexColors: true, roughness: 0.2, clippingPlanes: [] });
  const links = new THREE.Mesh(haakGeo, haakMat), rechts = new THREE.Mesh(haakGeo, haakMat);
  links.castShadow = rechts.castShadow = true; rechts.rotation.z = Math.PI;
  scene.add(links, rechts);
  // Gespiegeld verloop voor de rechterhaak: gedraaid, dus eigen kleuren.
  { const g = haakGeo.clone(), k = g.attributes.color as THREE.BufferAttribute, p = g.attributes.position, a = new THREE.Color("#12b0ff"), b = new THREE.Color("#0048b4"), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { c.lerpColors(a, b, clamp(p.getY(i) + 0.5, 0, 1)); k.setXYZ(i, c.r, c.g, c.b); } rechts.geometry = g; }

  await document.fonts.load(`700 40px ${FONT}`).catch(() => {});
  const font = await laadFont();
  meld(0.3);

  const wortel = () => { const g = new THREE.Group(); scene.add(g); return g; };
  const wissel = (s: Scherm, namen: string[], p: number) => {
    // p loopt van 0 tot namen.length - 1; rond elke halve stap schuift het volgende beeld erin
    const i = clamp(Math.floor(p), 0, namen.length - 1), j = Math.min(i + 1, namen.length - 1);
    s.material.uniforms.a.value = beeld(namen[i]); s.material.uniforms.b.value = beeld(namen[j]);
    s.material.uniforms.wissel.value = i === j ? 0 : tussen(p - i, 0.36, 0.64);
  };

  meld(0.45);

  const blauw: [string, string] = ["#2590ff", "#0049b0"];
  const jouw = new Woord(font, 1.45), sh = 3.1, sw = sh * (1320 / 2868);
  const product = (el: HTMLElement, kleur: [string, string], licht: boolean) => ({
    id: el.dataset.fase!, mid: [el.classList.contains("rechts") ? -2.1 : 2.1, 0] as [number, number], haak: 2.5, gat: 2.1, diep: 2.4, vloer: -2.2, kleur, licht,
  });
  const laptopFase = (el: HTMLElement, naam: string, venster: number, kleur: [string, string], licht: boolean): Fase => {
    const g = wortel(), l = laptop(naam, venster); g.add(l.groep);
    const kant = el.classList.contains("rechts") ? 1 : -1;
    return { ...product(el, kleur, licht), gat: 2.45, wortel: g, tik: (p, t, open) => {
      l.groep.scale.setScalar(smal ? 0.72 : 0.8); l.groep.position.set(0, -1.05, 0); l.groep.rotation.set(0.14, kant * lerp(0.65, 0.18, p) + kijk.sleep + Math.sin(t * 0.5) * 0.015, 0);
      l.klep.rotation.x = lerp(Math.PI / 2 - 0.03, -0.2, tussen(open * 0.5 + p * 3, 0.3, 1)); l.scherm.material.uniforms.scrollA.value = tussen(p, 0.2, 1) * 0.6;
    } };
  };
  const wit: [string, string] = ["#ffffff", "#d3e2fb"];
  let dienst = 0, dienstPuls = 1; // dienstPuls: 0 op de wissel tussen twee diensten, dan zijn de haken dicht
  const kijk = { wx: 0, wy: 0, x: 0, y: 0, dx: 0, dy: 0, sleep: 0, sleepSnel: 0, binnen: false };
  const wind = () => (kijk.binnen ? { x: kijk.wx, y: kijk.wy } : undefined);
  const drijf = (t: number, k = 1) => Math.sin(t * 0.9) * 0.05 * k;

  /** Elk onderdeel van een pagina (data-fase) bouwt hier zijn eigen stukje wereld. Alleen wat op de pagina staat wordt gemaakt. */
  const bouw: Record<string, (el: HTMLElement) => Fase> = {
    start: (el) => {
      const start = wortel(), naam = new Woord(font, 1.45); start.add(naam.groep); naam.zet(el.dataset.woord ?? "Bartio", false);
      const wolk = el.dataset.papier !== undefined ? papieren(["wolk"]) : null; if (wolk) start.add(wolk.groep);
      return { tik: wolk ? (p, t, open) => wolk.tik(p, t, open, wind()) : undefined, id: "start", mid: [0, 0.62], haak: 1.8, gat: 0, diep: 0, vloer: -0.72, kleur: blauw, licht: true, wortel: start, woord: naam };
    },
    contact: () => {
      const slot = wortel(); slot.add(jouw.groep); jouw.zet("jouw zaak", false);
      return { id: "contact", mid: [0, 0.75], haak: 1.8, gat: 0, diep: 0, vloer: -0.5, kleur: blauw, licht: true, wortel: slot, woord: jouw };
    },
    over: () => ({ id: "over", mid: [0, 0], haak: 1.5, gat: 4.6, diep: 0, vloer: -2.2, kleur: wit, licht: false, rust: true }),
    /* Papieren die vorm krijgen; data-vormen="documenten,contracten,..." bepaalt welke en in welke volgorde */
    papier: (el) => {
      const g = wortel(), pap = papieren((el.dataset.vormen ?? "documenten").split(",") as Vorm[]); g.add(pap.groep);
      const kant = el.classList.contains("rechts") ? 1 : -1;
      return { ...product(el, ["#eef5ff", "#b4cffa"], false), vloer: -1.9, wortel: g, tik: (p, t, open) => {
        pap.tik(p, t, open, wind()); pap.groep.scale.setScalar(smal ? 0.8 : 1); pap.groep.position.y = drijf(t, 0.6);
        pap.groep.rotation.set(0.04, kant * 0.2 + kijk.sleep + Math.sin(t * 0.45) * 0.04, 0);
      } };
    },
    /* Vragen aan de eigen boekhouding: drie kaarten, om de beurt naar voren */
    vragen: (el) => {
      const g = wortel(), kaarten = ([[["Wat heb ik dit", "kwartaal verdiend?"], "#ffffff", "#06245a"], [["Boek deze bon", "van vandaag"], "#9fd6ff", "#06245a"], [["Hoeveel btw moet", "ik opzijzetten?"], "#06245a", "#ffffff"]] as [string[], string, string][]).map(([regels, vlak, inkt]) => {
        const k = tekstPaneel(2.9, 1.16, 0.26, (c, b, h) => {
          c.fillStyle = vlak; c.fillRect(0, 0, b, h); c.fillStyle = inkt; c.textBaseline = "middle"; c.font = `760 76px ${FONT}`;
          regels.forEach((r, i) => c.fillText(r, 56, h / 2 + (i - 0.5) * 88));
        }); g.add(k); return k;
      });
      const voor = [1, 0, 0];
      return { ...product(el, ["#1a7cf5", "#003a94"], true), gat: 2.3, vloer: -1.9, wortel: g, tik: (p, t) => {
        const actief = Math.round(p * 2);
        g.rotation.set(0.03, (el.classList.contains("rechts") ? 1 : -1) * 0.28 + kijk.sleep, 0);
        kaarten.forEach((k, i) => {
          voor[i] += ((i === actief ? 1 : 0) - voor[i]) * 0.075; const v = voor[i];
          k.position.set((i - 1) * 0.28, (1 - i) * 1.3 + drijf(t + i * 1.4), v * 1.3); k.rotation.set(0, 0, (i - 1) * -0.03 * (1 - v)); k.scale.setScalar(lerp(0.86, 1.02, v) * (smal ? 0.85 : 1));
        });
      } };
    },
    lagen: (el) => {
      ["steps-leeg", "steps-dashboard"].forEach(beeld);
      const eigen = { samen: el.dataset.samen !== undefined };
    const lagen = wortel(), sh = 3.1, sw = sh * (1320 / 2868);
    const uit = telefoon("steps-dashboard", 0x2a63e8); lagen.add(uit.groep);
    const stukken = [
      schermStuk("ss-ring", [49, 206, 451, 608], sw, sh, 0.07, 0.6),
      schermStuk("ss-stats", [23, 653, 477, 760], sw, sh, 0.07, 0.08),
      schermStuk("ss-world", [23, 788, 477, 879], sw, sh, 0.07, 0.08),
      schermStuk("ss-nav", [24, 992, 476, 1062], sw, sh, 0.07, 0.11),
    ];
    uit.groep.add(...stukken);
    const code = tekstPaneel(sw, sh, 0.2, (c, b, h) => {
      c.fillStyle = "#0b2a5e"; c.fillRect(0, 0, b, h); c.textBaseline = "top";
      const r = (t: string, y: number, kl: string, x = 56, m = 46) => { c.font = `650 ${m}px ${FONT}`; c.fillStyle = kl; c.fillText(t, x, y); };
      const W = "#fff", G = "#7cc4ff", D = "#6f93c9";
      r("Hoeveel tijd heb je", 150, D); r("verdiend?", 206, D);
      r("let stappen", 340, G); r("= 11842", 400, W, 104);
      r("let perMinuut", 510, G); r("= 200", 570, W, 104);
      r("let minuten", 680, G); r("= stappen", 740, W, 104); r("/ perMinuut", 800, W, 104);
      r("if minuten", 950, G); r("<= gebruikt {", 1010, W, 104); r("sluitApps()", 1070, "#9be8ff", 104); r("}", 1130, W);
      r("Uitkomst", 1330, D); r("59 minuten", 1390, W, 56, 92);
    });
    const data = tekstPaneel(sw, sh, 0.2, (c, b, h) => {
      c.fillStyle = "#1f6bff"; c.fillRect(0, 0, b, h); c.textBaseline = "top";
      const r = (t: string, x: number, y: number, m: number, al: CanvasTextAlign = "left", o = 1) => { c.globalAlpha = o; c.textAlign = al; c.font = `700 ${m}px ${FONT}`; c.fillStyle = "#fff"; c.fillText(t, x, y); c.globalAlpha = 1; };
      r("Bewaard", 56, 150, 84);
      r("dag", 56, 330, 40, "left", 0.75); r("verdiend", 450, 330, 40, "right", 0.75); r("gebruikt", b - 56, 330, 40, "right", 0.75);
      [["Vandaag", "59", "35"], ["Gisteren", "56", "34"]].forEach(([d, v, g], i) => {
        const y = 410 + i * 150; c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(56, y, b - 112, 3);
        r(d, 56, y + 44, 56); r(v, 450, y + 44, 56, "right"); r(g, b - 56, y + 44, 56, "right");
      });
      c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(56, 710, b - 112, 3);
      r("Deze week", 56, 860, 44, "left", 0.75); r("78.962", 56, 920, 130); r("stappen", 56, 1064, 56);
    });
    uit.groep.add(code, data);
      return {
        id: "lagen", mid: [2.05, 0], haak: 2.5, gat: 2.15, diep: 2.6, vloer: -2.25, kleur: wit, licht: false, wortel: lagen,
        tik: (p0, t) => {
          const p = eigen.samen ? 0.1 + p0 * 0.9 : p0;
          const open = tussen(p, 0.05, 0.15) * (1 - tussen(p, 0.9, 0.99));
          const focus = (van: number, tot: number) => tussen(p, van, van + 0.07) * (1 - tussen(p, tot - 0.05, tot + 0.02));
          const fCode = focus(0.29, 0.5), fData = focus(0.49, 0.7), achter = tussen(p, 0.69, 0.79), rond = tussen(p, 0.87, 1);
          const draai = lerp(-0.3, -0.92, open) * (1 - rond) - achter * 1.75 * (1 - rond) + rond * (-Math.PI * 2 - 0.25) + kijk.sleep + Math.sin(t * 0.4) * 0.03;
          const schaal = lerp(0.97, 0.8, open);
          uit.groep.rotation.set(0.14 * open * (1 - achter) + 0.03, draai, 0.02 * (1 - achter));
          uit.groep.scale.setScalar(schaal); uit.groep.position.set(0, drijf(t), 0);
          const los = open > 0.002;
          uit.scherm.material.uniforms.a.value = uit.scherm.material.uniforms.b.value = beeld(los ? "steps-leeg" : "steps-dashboard");
          uit.voor.position.set(0, 0, open * 0.75);
          const rust = 1 - Math.max(fCode, fData) * 0.45;
          stukken.forEach((s, i) => {
            s.visible = los; s.userData.rug.visible = open > 0.03;
            s.position.z = 0.1 + open * (0.75 + [0.75, 1.35, 0.95, 1.5][i] * rust);
            s.position.y = (s.userData.y ??= s.position.y) + Math.sin(t * 0.9 + i) * 0.035 * open;
          });
          // De laag waar het over gaat komt naar voren en draait naar de kijker toe.
          const naarVoren = (g: THREE.Group, f: number, z: number) => {
            g.visible = open > 0.04;
            const c = Math.cos(draai), sn = Math.sin(draai), wx = 0.15, wz = 3.1;
            g.position.set(lerp(0, wx * c - wz * sn, f), Math.sin(f * Math.PI) * 0.25, lerp(z * open, wx * sn + wz * c, f));
            g.rotation.set(-0.15 * f, -draai * f, 0); g.scale.setScalar(lerp(1, 0.86, f));
          };
          naarVoren(code, fCode, -0.35); naarVoren(data, fData, -1.2);
          uit.kast.position.set(0, 0, open * -2.1);
        },
      };
    },
    trico: (el) => {
      ["trico-home", "trico-plan", "trico-live", "watch-vandaag", "watch-live"].forEach(beeld);
    const trico = wortel(), triTel = telefoon("trico-home", 0x3b4048), triKlok = horloge("watch-vandaag");
    trico.add(triTel.groep, triKlok.groep);
      return {
        id: "trico", mid: [el.classList.contains("rechts") ? -2.05 : 2.05, 0], haak: 2.6, gat: 2.1, diep: 1.6, vloer: -2.25, kleur: ["#1f5a35", "#07130c"], licht: true, wortel: trico,
        tik: (p, t) => {
          const k = tussen(p, 0.5, 0.68);
          wissel(triTel.scherm, ["trico-home", "trico-plan", "trico-live"], clamp(p * 3.3, 0, 2));
          triTel.groep.position.set(lerp(-0.25, -0.85, k), drijf(t), lerp(0.2, -0.9, k)); triTel.groep.rotation.set(0.03, lerp(0.32, 0.62, k) + kijk.sleep, -0.03);
          triKlok.groep.position.set(lerp(1.35, 0.62, k), lerp(-1.1, -0.1, k) + drijf(t + 1.5), lerp(0.1, 1.0, k));
          triKlok.groep.scale.setScalar(lerp(0.52, 1.0, k)); triKlok.groep.rotation.set(0.08, lerp(-0.75, -0.3, k) + Math.sin(t * 0.5) * 0.1 + kijk.sleep * 1.2, 0.05);
          wissel(triKlok.scherm, ["watch-vandaag", "watch-live"], clamp((p - 0.62) * 5, 0, 1));
        },
      };
    },
    kortio: (el) => {
    const kortio = wortel(), schijf = new THREE.Group(); kortio.add(schijf);
    const ring = ["kortio-merken", "kortio-detail", "kortio-gekopieerd", "kortio-favorieten", "kortio-mijn-codes"].map((n, i, l) => {
      const f = telefoon(n, [0x2160f0, 0xf4f6fb, 0x2160f0, 0xf4f6fb, 0x8fb7ff][i]);
      const h = (i / l.length) * Math.PI * 2; f.groep.position.set(Math.sin(h) * 2.15, 0, Math.cos(h) * 2.15); f.groep.rotation.y = h; schijf.add(f.groep);
      return f;
    });
      return {
        id: "kortio", mid: [el.classList.contains("rechts") ? -1.95 : 1.95, 0], haak: 2.7, gat: 2.45, diep: 3.8, vloer: -1.95, kleur: ["#cfe1ff", "#8db6fb"], licht: false, wortel: kortio,
        tik: (p, t) => {
          // De schijf stopt even bij elk scherm.
          const s = p * 4.2, stil = Math.floor(s) + smoothstep(s - Math.floor(s), 0.3, 0.9);
          schijf.rotation.set(0.17, -Math.min(4, stil) * ((Math.PI * 2) / 5) + kijk.sleep, 0); schijf.scale.setScalar(0.76); schijf.position.set(0, drijf(t, 0.7) + 0.1, -1.1);
          void ring;
        },
      };
    },
    sites: () => {
      ["site-kortio", "site-trico", "site-steps"].forEach(beeld);
    const sites = wortel(), lap = laptop("site-kortio", 0.25); sites.add(lap.groep);
    const siteLijst: [string, number][] = [["site-kortio", 900 / 3600], ["site-trico", 900 / 4096], ["site-steps", 900 / 2500]];
      return {
        id: "sites", mid: [0, -0.62], haak: 3.1, gat: 3.55, diep: 3.3, vloer: -1.78, kleur: ["#1a7cf5", "#003a94"], licht: true, wortel: sites,
        tik: (p, t, open) => {
          lap.groep.position.set(0, -1.05, 0.1); lap.groep.scale.setScalar(lerp(0.9, 1.0, tussen(p, 0, 0.2)));
          lap.groep.rotation.set(0.1, lerp(-0.5, 0, tussen(p, 0, 0.16)) + kijk.sleep + Math.sin(t * 0.5) * 0.015, 0);
          lap.klep.rotation.x = lerp(Math.PI / 2 - 0.03, -0.2, tussen(open * 0.35 + p * 5, 0.2, 1));
          const q = clamp((p - 0.12) / 0.86, 0, 0.9999) * 3, i = Math.floor(q), f = q - i, u = lap.scherm.material.uniforms, j = Math.min(2, i + 1);
          u.a.value = beeld(siteLijst[i][0]); u.b.value = beeld(siteLijst[j][0]); u.vensterA.value = siteLijst[i][1]; u.vensterB.value = siteLijst[j][1];
          u.scrollA.value = tussen(f, 0.12, 0.8); u.scrollB.value = 0; u.wissel.value = i === j ? 0 : tussen(f, 0.84, 1);
        },
      };
    },
    diensten: () => {
    const diensten = wortel();
    const dLap = laptop("site-trico", 900 / 4096), dShop = laptop("site-julies", 1), dTel = telefoon("trico-trends", 0xd9dee6), dKlok = horloge("watch-live"), dAnd = telefoon("android-plan", 0x4b7f5a, true);
    const rij = [dLap.groep, dShop.groep, dTel.groep, dKlok.groep, dAnd.groep]; diensten.add(...rij);
    dLap.klep.rotation.x = dShop.klep.rotation.x = -0.22;
      return {
        id: "diensten", mid: [2.2, 0], haak: 2.5, gat: 2.1, diep: 2.4, vloer: -2.2, kleur: wit, licht: false, wortel: diensten,
        tik: (p, t) => {
          const q = clamp(p, 0, 0.9999) * 5; dienst = Math.floor(q); const f = q - dienst;
          dienstPuls = tussen(f, 0, 0.2) * (1 - tussen(f, 0.8, 1));
          rij.forEach((g, i) => (g.visible = i === dienst));
          const g = rij[dienst], plat = dienst < 2;
          g.scale.setScalar((plat ? (smal ? 0.6 : 0.68) : dienst === 3 ? (smal ? 1.12 : 1.35) : 0.95) * lerp(0.75, 1, dienstPuls)); g.position.set(0, (plat ? -0.95 : 0) + drijf(t, plat ? 0 : 1), 0);
          g.rotation.set(plat ? 0.14 : 0.04, (dienst % 2 ? 0.42 : -0.42) + (f - 0.5) * 0.5 + kijk.sleep, 0);
          dLap.scherm.material.uniforms.scrollA.value = f * 0.5;
        },
      };
    },
    /* Losse producten voor de pagina's Werk, Diensten en de projectpagina's */
    steps: (el) => {
      const g = wortel(), namen = ["steps-dashboard", "steps-historie", "steps-slot"], tel = telefoon(namen[0], 0x2a63e8); namen.forEach(beeld); g.add(tel.groep);
      return { ...product(el, wit, false), wortel: g, tik: (p, t) => {
        wissel(tel.scherm, namen, clamp(p * 2.9, 0, 2)); tel.groep.position.set(0, drijf(t), 0);
        tel.groep.rotation.set(0.03, lerp(-0.55, 0.45, p) + kijk.sleep, -0.02);
      } };
    },
    shop: (el) => laptopFase(el, "site-julies", 1, ["#fdf6ec", "#e4c9a2"], false),
    prik: (el) => laptopFase(el, "site-prik", 900 / 2400, ["#ffd9e3", "#ff9fba"], false),
    huis: (el) => laptopFase(el, "site-huis", 1, ["#eaf4ff", "#a9ccf7"], false),
    web: (el) => laptopFase(el, "site-kortio", 0.25, ["#1a7cf5", "#003a94"], true),
    ios: (el) => {
      const g = wortel(), a = telefoon("trico-trends", 0xd9dee6), b = telefoon("kortio-merken", 0x2160f0); g.add(a.groep, b.groep);
      return { ...product(el, wit, false), wortel: g, tik: (p, t) => {
        const k = tussen(p, 0.25, 0.75);
        a.groep.position.set(lerp(0.25, -0.75, k), drijf(t), lerp(0.7, -0.5, k)); b.groep.position.set(lerp(-0.35, 0.65, k), drijf(t + 2), lerp(-0.7, 0.6, k));
        a.groep.rotation.set(0.03, lerp(-0.35, 0.4, k) + kijk.sleep, 0); b.groep.rotation.set(0.03, lerp(-0.4, -0.3, k) + kijk.sleep, 0);
        a.groep.scale.setScalar(0.9); b.groep.scale.setScalar(0.9);
      } };
    },
    watch: (el) => {
      const g = wortel(), k = horloge("watch-vandaag"); beeld("watch-live"); g.add(k.groep);
      return { ...product(el, ["#1f5a35", "#07130c"], true), wortel: g, tik: (p, t) => {
        wissel(k.scherm, ["watch-vandaag", "watch-live"], clamp(p * 2.4 - 0.4, 0, 1)); k.groep.scale.setScalar(1.4);
        k.groep.position.set(0, drijf(t), 0); k.groep.rotation.set(0.06, lerp(-0.85, 0.5, p) + kijk.sleep, 0.04);
      } };
    },
    android: (el) => {
      const g = wortel(), a = telefoon("android-plan", 0x4b7f5a, true); g.add(a.groep);
      return { ...product(el, ["#f1faee", "#a8d99c"], false), wortel: g, tik: (p, t) => {
        a.groep.position.set(0, drijf(t), 0); a.groep.rotation.set(0.03, lerp(-2.7, 0.35, tussen(p, 0, 0.5)) + kijk.sleep, 0.02);
      } };
    },
    /* Drie eigen apps naast elkaar */
    apps: () => {
      const g = wortel(), t3 = [telefoon("trico-home", 0x3b4048), telefoon("kortio-merken", 0x2160f0), telefoon("steps-dashboard", 0xe9eefb)]; t3.forEach((x) => g.add(x.groep));
      return { id: "apps", mid: [0, -0.62], haak: 2.6, gat: 3.7, diep: 2.6, vloer: -2.35, kleur: ["#cfe1ff", "#8db6fb"], licht: false, wortel: g, tik: (p, t) => {
        t3.forEach((x, i) => { const o = i - 1; x.groep.scale.setScalar(0.8); x.groep.position.set(o * (smal ? 1.12 : 1.75), drijf(t + i * 1.3), o ? -0.6 : 0.4); x.groep.rotation.set(0.03, -o * 0.35 + (p - 0.5) * 0.7 + kijk.sleep, 0); });
      } };
    },
  };

  const elementen = [...document.querySelectorAll<HTMLElement>("[data-fase]")];
  const fases: Fase[] = elementen.map((el) => bouw[el.dataset.fase!](el));
  const secties = elementen;
  const teksten = secties.map((s) => [...s.querySelectorAll<HTMLElement>("[data-van]")].map((el) => ({ el, van: +el.dataset.van!, tot: +el.dataset.tot! })));

  /**
   * Een blok met data-speel="punt:duur:wacht,..." speelt zichzelf af zodra het in beeld staat (tijden in seconden).
   * Tikt de bezoeker op een knop met data-naar, dan stopt het vanzelf doorlopen en gaat het naar dat punt.
   */
  const spelers = secties.map((s) => {
    if (!s.dataset.speel) return null;
    const punten = s.dataset.speel.split(",").map((x) => x.split(":").map(Number)), delen = +(s.dataset.delen ?? 0), begin = delen ? punten[0][0] : 0;
    const stand = { p: begin }, bij = [...s.querySelectorAll<HTMLElement>("[data-punt]")], knoppen = [...s.querySelectorAll<HTMLElement>("[data-naar]")];
    let bezig = false, reeks: gsap.core.Timeline | undefined;
    const toonPunt = (k: number) => {
      bij.forEach((el) => el.classList.toggle("aan", +el.dataset.punt! === k));
      knoppen.forEach((el) => (+el.dataset.naar! === k ? el.setAttribute("aria-current", "true") : el.removeAttribute("aria-current")));
    };
    const naar = (k: number, door: boolean) => {
      reeks?.kill(); toonPunt(k); reeks = gsap.timeline();
      const [doel, lang, wacht = 0] = punten[k], duur = door ? lang : Math.min(lang, 1.1);
      const nu = Math.floor(stand.p * delen), straks = Math.floor(doel * delen);
      if (delen && nu !== straks) {
        // Losse producten: eerst de haken dicht, dan meteen het gekozen product, zonder langs de andere te gaan.
        const vooruit = straks > nu, rand = 1e-4;
        reeks.to(stand, { p: vooruit ? (nu + 1) / delen - rand : nu / delen + rand, duration: duur * 0.4, ease: "power1.in" })
          .set(stand, { p: vooruit ? straks / delen + rand : (straks + 1) / delen - rand }).to(stand, { p: doel, duration: duur * 0.6, ease: "power2.out" });
      } else reeks.to(stand, { p: doel, duration: duur, ease: "sine.inOut" });
      if (door && k < punten.length - 1) reeks.call(() => naar(k + 1, true), [], `+=${wacht}`);
    };
    const klik = (ev: Event) => { const k = (ev.target as HTMLElement).closest<HTMLElement>("[data-naar]"); if (k) { bezig = true; naar(+k.dataset.naar!, false); } };
    s.addEventListener("click", klik); toonPunt(0);
    return {
      stand,
      speel: () => { if (!bezig) { bezig = true; naar(0, true); } },
      terug: () => { if (bezig) { bezig = false; reeks?.kill(); stand.p = begin; toonPunt(0); } },
      stop: () => { reeks?.kill(); s.removeEventListener("click", klik); },
    };
  });

  // Dichte vlakken (data-dekt) schuiven over het doek heen. Na zo'n vlak begint een onderdeel vers, zonder overgang vanaf het vorige.
  const doof = secties.map(() => 1), zetDoof = (n: number, v: number) => { const o = Math.round(v * 50) / 50, k = secties[n]?.firstElementChild as HTMLElement | null | undefined; if (k && doof[n] !== o) { doof[n] = o; k.style.opacity = o === 1 ? "" : String(o); } };
  const dekkers = [...document.querySelectorAll<HTMLElement>("[data-dekt]")], vers = elementen.map((el) => el.previousElementSibling?.hasAttribute("data-dekt") ?? false);
  let B = 1, H = 1, smal = false, boven: number[] = [], hoog: number[] = [], dek: { van: number; tot: number; kop: string; grond: string }[] = [];
  const meet = () => {
    B = innerWidth; H = canvas.clientHeight || innerHeight; smal = B / H < 0.85;
    renderer.setPixelRatio(dpr); renderer.setSize(B, H, false); camera.aspect = B / H;
    // Op een breed scherm telt de hoogte, op een smal scherm de breedte.
    boven = secties.map((s) => s.getBoundingClientRect().top + scrollY); hoog = secties.map((s) => s.offsetHeight);
    dek = dekkers.map((d) => { const r = d.getBoundingClientRect(); return { van: r.top + scrollY, tot: r.bottom + scrollY, kop: d.classList.contains("blauw") ? "licht" : "donker", grond: d.classList.contains("blauw") ? "#0a5fe0" : d.classList.contains("licht") ? "#e4eeff" : "#fff" }; });
  };
  const kijker = new ResizeObserver(meet); kijker.observe(document.body); meet();

  /** Past een fase aan het scherm aan: op een telefoon staat alles in het midden, boven de tekst. */
  const plaats = (f: Fase, i: number) => {
    let [x, y] = f.mid, s = 1, gat = f.gat;
    const woord = f.woord;
    const zicht = 2 * 11 * Math.tan((15 * Math.PI) / 180) * (B / H); // breedte van het beeld in wereldmaat
    if (woord) {
      gat = woord.breedte / 2 + f.haak * 0.79;
      s = Math.min(1.12, (zicht * (smal ? 0.95 : 0.88)) / (gat * 2));
      if (smal) y = f.id === "start" ? 0.9 : 1.35;
    } else if (f.rust) { gat = zicht * (smal ? 1.1 : 0.492); }
    else if (smal) { x = 0; y = 0.95; s = f.id === "sites" ? (zicht * 0.95) / 4.5 : f.id === "apps" ? 0.72 : f.id === "lagen" ? 0.72 : 0.78; if (f.id === "sites") y = 0.55; gat = Math.min(f.gat, (zicht * 0.55) / s); }
    else { const k = zicht / 9.6; x *= Math.min(1.22, k); s = clamp(k, 0.72, 1.06); }
    return { x, y, s, gat, diep: f.diep, haak: f.haak, vloer: woord ? y - 0.725 * s - 0.01 : y + (f.vloer - f.mid[1]) * s, i };
  };

  const kA = new THREE.Color(), kB = new THREE.Color(), t1 = new THREE.Color(), t2 = new THREE.Color();
  // Rauwe sRGB-waarden, want de achtergrond gaat ongewijzigd naar het scherm.
  const rauw = (c: THREE.Color, h: string) => c.setStyle(h, THREE.LinearSRGBColorSpace);
  const intro = { d: 0 };
  const straal = new THREE.Raycaster(), vlak = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), raak = new THREE.Vector3(), muisW = new THREE.Vector3(), cam = { x: 0, y: 0 };
  const p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), bin = new THREE.Vector3();
  let vorige = performance.now(), tijd = 0, toon = "", loopt = true, traag = 0, frames = 0, som = 0, laatste = -1, vorigeY = scrollY, kopToon = "", kopGrond = "", richting = 1, stilSinds = 0, vinger = false;
  const wijs = new THREE.Vector2(), tast = (ev: TouchEvent) => { vinger = ev.touches.length > 0; };
  addEventListener("touchstart", tast, { passive: true }); addEventListener("touchend", tast, { passive: true }); addEventListener("touchcancel", tast, { passive: true });

  const teken = (nu: number) => {
    const dt = Math.min(0.05, (nu - vorige) / 1000); 
    som += nu - vorige; frames++; vorige = nu; tijd += dt;
    if (frames === 50) { // Te traag? Dan minder pixels tekenen.
      if (som / frames > 22) traag++; else traag = 0;
      if (traag >= 2 && dpr > 0.9) { dpr = Math.max(0.85, dpr * 0.8); traag = 0; meet(); }
      frames = som = 0;
    }
    const y = scrollY;
    // Het menu gaat weg bij omlaag scrollen en komt terug bij omhoog.
    if (Math.abs(y - vorigeY) > 3) { richting = Math.sign(y - vorigeY); document.documentElement.classList.toggle("kop-weg", y > vorigeY && y > H * 0.35); vorigeY = y; stilSinds = nu; }
    const ligt = dek.find((d) => d.van <= y + 40 && d.tot > y + 40), onderKop = ligt?.kop ?? toon; if (onderKop !== kopToon) document.documentElement.dataset.kop = kopToon = onderKop;
    const grond = ligt?.grond ?? "transparent"; if (grond !== kopGrond) document.documentElement.style.setProperty("--kopgrond", (kopGrond = grond));
    if (dek.some((d) => d.van <= y && d.tot >= y + H)) { spelers.forEach((s) => s?.terug()); laatste = -1; return; }
    let i = 0; while (i < fases.length - 1 && y >= boven[i + 1] - H) i++;
    // i = laatste fase die (deels) in beeld is; e = hoe ver die is binnengekomen
    const in0 = i === 0 ? 1 : clamp((y - boven[i] + H) / H, 0, 1), e = vers[i] ? 1 : in0;
    // Wie tussen twee 3D-onderdelen blijft hangen, glijdt rustig door in de richting waarin hij scrolde.
    if (e > 0.2 && e < 0.85 && !vinger && nu - stilSinds > 170 && stilSinds) { stilSinds = 0; scrollTo({ top: richting > 0 ? boven[i] + 1 : boven[i] - H, behavior: "smooth" }); }
    const half = e < 0.5, actief = half ? i - 1 : i;
    const van = plaats(fases[Math.max(0, i - 1)], i - 1), naar = plaats(fases[i], i), m = tussen(e, 0.02, 0.92);
    const L = (a: number, b: number) => lerp(a, b, m);
    const plek = { x: L(van.x, naar.x), y: L(van.y, naar.y), s: L(van.s, naar.s), haak: L(van.haak, naar.haak), diep: L(van.diep, naar.diep), vloer: L(van.vloer, naar.vloer) };
    const f = fases[actief], hier = half ? van : naar;
    // De oude tekst is weg voordat de nieuwe komt, zodat ze nooit door elkaar staan.
    secties.forEach((_, n) => zetDoof(n, n === i && !vers[i] && i > 0 ? tussen(e, 0.5, 0.85) : n === i - 1 && !vers[i] ? 1 - tussen(e, 0.15, 0.5) : 1));
    spelers.forEach((s, n) => { if (n !== actief) s?.terug(); else if (half ? e < 0.2 : Math.min(e, in0) > 0.7) s?.speel(); });
    const p = spelers[actief]?.stand.p ?? clamp((y - boven[actief]) / Math.max(1, hoog[actief] - H), 0, 1);
    let deur = i === 0 ? 1 : half ? 1 - tussen(e, 0, 0.46) : tussen(e, 0.5, 0.9);
    if (vers[i]) deur = tussen(in0, 0.3, 0.8);
    if (actief === 0) deur *= intro.d;
    // Naar en vanaf 'over' blijven de haken wijd, daar is niets te verbergen.
    straal.setFromCamera(wijs.set(kijk.x, kijk.y), camera); straal.ray.intersectPlane(vlak, raak); kijk.wx = (raak.x - plek.x) / plek.s; kijk.wy = (raak.y - plek.y) / plek.s;
    f.tik?.(p, tijd, deur);
    if (f.id === "diensten") deur *= dienstPuls;

    const S = plek.haak * plek.s, dicht = 0.745 * S, tip = lerp(dicht, Math.max(dicht, hier.gat * plek.s), deur);
    const wieg = Math.sin(tijd * 0.7) * 0.02;
    
    links.rotation.y = wieg + (1 - deur) * 0.0 + cam.x * 0.12; rechts.rotation.y = wieg + cam.x * 0.12;

    // De ruit: vier vlakken vanuit de camera langs de binnenkant van de haken.
    camera.position.set(cam.x * 0.55, 0.25 + cam.y * 0.3, 11); camera.lookAt(cam.x * 0.1, 0, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    // De haken staan achter het product, maar op dezelfde plek in beeld als de ruit waarlangs het wordt afgesneden.
    const v0 = camera.position, ver = (v0.z + plek.diep) / v0.z;
    for (const [h, kant] of [[links, -1], [rechts, 1]] as const) { h.scale.setScalar(S * ver); h.position.set(v0.x + (plek.x + kant * tip - v0.x) * ver, v0.y + (plek.y - v0.y) * ver, -plek.diep); }
    const speling = deur > 0.985 ? 1e3 : Math.pow(deur, 3) * 6;
    const R = lerp(0, tip - 0.26 * S, smoothstep(deur, 0, 0.3)) + speling;
    ruit.forEach((v, n) => {
      const zx = n < 2 ? -1 : 1, zy = n % 2 ? -1 : 1;
      p1.set(plek.x + zx * R, plek.y, 0); p2.set(p1.x - zx * HELLING, plek.y + zy, 0); bin.set(plek.x - zx * 50, plek.y, 0);
      v.setFromCoplanarPoints(camera.position, p1, p2); if (v.distanceToPoint(bin) < 0) v.negate();
    });

    fases.forEach((g, n) => { if (g.wortel) { g.wortel.visible = n === actief && deur > 0.004; g.wortel.position.set(plek.x, plek.y, 0); g.wortel.scale.setScalar(plek.s * lerp(0.86, 1, deur)); } });
    vloer.visible = !(smal && f.rust); vloer.position.y = plek.vloer; zon.position.set(plek.x - 3.2, plek.vloer + 9, 6.5); zon.target.position.set(plek.x, plek.vloer + 1, 0);

    const A = fases[Math.max(0, i - 1)], Z = fases[i], km = tussen(e, 0.3, 0.7);
    kA.lerpColors(rauw(t1, A.kleur[0]), rauw(t2, Z.kleur[0]), km); kB.lerpColors(rauw(t1, A.kleur[1]), rauw(t2, Z.kleur[1]), km);
    const u = lucht.material.uniforms; u.a.value.copy(kA); u.b.value.copy(kB); u.v.value = Math.min(1.5, B / H); u.m.value.set(0.5 + (plek.x / 9.4) * 0.8, 0.5 + plek.y * 0.12);
    const nt = fases[actief].licht ? "licht" : "donker"; if (nt !== toon) document.documentElement.dataset.toon = toon = nt;

    // Letters
    cam.x += (kijk.x - cam.x) * Math.min(1, dt * 4); cam.y += (kijk.y - cam.y) * Math.min(1, dt * 4);
    kijk.sleepSnel *= Math.exp(-dt * 4); if (!sleept) { kijk.sleep += kijk.sleepSnel * dt; kijk.sleep *= Math.exp(-dt * 1.6); }
    if (f.woord) {
      const w = f.woord;
      straal.setFromCamera(new THREE.Vector2(kijk.x, kijk.y), camera); straal.ray.intersectPlane(vlak, raak);
      muisW.copy(raak).sub(w.groep.parent!.position).divideScalar(plek.s);
      w.stap(dt, kijk.binnen ? muisW : null, new THREE.Vector2(kijk.dx, kijk.dy)); kijk.dx *= 0.86; kijk.dy *= 0.86;
      if (laatste !== actief && f.id === "contact") w.val();
    }
    laatste = actief;
    teksten[actief].forEach(({ el, van: v, tot }) => el.classList.toggle("aan", p >= v && p < tot));
    renderer.render(scene, camera);
  };

  let sleept = false, vx = 0;
  const beweeg = (ev: PointerEvent) => {
    const nx = (ev.clientX / B) * 2 - 1, ny = 1 - (ev.clientY / H) * 2;
    if (ev.pointerType === "mouse" || sleept) { kijk.dx += (nx - kijk.x) * 6; kijk.dy += (ny - kijk.y) * 6; kijk.x = nx; kijk.y = ny; kijk.binnen = ev.pointerType === "mouse"; }
    if (sleept) { const d = (ev.clientX - vx) * 0.008; kijk.sleep = clamp(kijk.sleep + d, -7, 7); kijk.sleepSnel = d * 30; vx = ev.clientX; }
  };
  const neer = (ev: PointerEvent) => {
    if ((ev.target as HTMLElement).closest("a,button,input,label,form,header,footer,[data-tekst]")) return;
    sleept = true; vx = ev.clientX; kijk.x = (ev.clientX / B) * 2 - 1; kijk.y = 1 - (ev.clientY / H) * 2;
    document.documentElement.classList.add("sleept");
    const w = fases[laatste]?.woord;
    if (w) {
      straal.setFromCamera(new THREE.Vector2(kijk.x, kijk.y), camera); straal.ray.intersectPlane(vlak, raak);
      raak.sub(w.groep.parent!.position).divideScalar(w.groep.parent!.scale.x); if (Math.abs(raak.y) < 1.6) w.knal(raak);
    }
  };
  const los = () => { sleept = false; document.documentElement.classList.remove("sleept"); };
  const uitBeeld = () => { kijk.binnen = false; kijk.x = kijk.y = 0; };
  addEventListener("pointermove", beweeg, { passive: true }); addEventListener("pointerdown", neer); addEventListener("pointerup", los); addEventListener("pointercancel", los);
  document.documentElement.addEventListener("pointerleave", uitBeeld);

  let gedaan = 0; geladen.forEach((g) => g.then(() => meld(0.45 + (++gedaan / geladen.length) * 0.5)));
  await Promise.all(geladen);
  // Alles één keer tekenen, zodat niets hapert als het later in beeld komt.
  const verborgen: THREE.Object3D[] = [];
  scene.traverse((o) => { if (!o.visible) { o.visible = true; verborgen.push(o); } });
  geladenBeelden().forEach((t) => renderer.initTexture(t));
  renderer.setSize(64, 64, false); renderer.render(scene, camera); verborgen.forEach((o) => (o.visible = false));
  meet(); meld(1);

  const eerste = fases[0].woord;
  if (scrollY < H * 0.5) { eerste?.val(); eerste?.letters.forEach((l) => (l.wacht += 0.55)); gsap.to(intro, { d: 1, duration: 1.5, ease: "power4.inOut", delay: 0.1 }); } else intro.d = 1;
  const lus = (nu: number) => { if (loopt) teken(nu); };
  vorige = performance.now(); renderer.setAnimationLoop(lus);
  const zichtbaar = () => { loopt = !document.hidden; vorige = performance.now(); }; document.addEventListener("visibilitychange", zichtbaar);

  return {
    zetNaam: (s) => jouw.zet(s || "jouw zaak"),
    stop: () => {
      document.documentElement.classList.remove("kop-weg"); renderer.setAnimationLoop(null); spelers.forEach((s) => s?.stop()); kijker.disconnect(); delete document.documentElement.dataset.kop; document.documentElement.style.removeProperty("--kopgrond"); removeEventListener("touchstart", tast); removeEventListener("touchend", tast); removeEventListener("touchcancel", tast); removeEventListener("pointermove", beweeg); removeEventListener("pointerdown", neer); removeEventListener("pointerup", los); removeEventListener("pointercancel", los);
      document.removeEventListener("visibilitychange", zichtbaar); document.documentElement.removeEventListener("pointerleave", uitBeeld);
      scene.traverse((o) => { const x = o as THREE.Mesh; x.geometry?.dispose(); }); renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
