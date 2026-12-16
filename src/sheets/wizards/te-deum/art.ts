// Copie de joutes-app `lib/sheets/wizards/te-deum/art.ts` : les illustrations de l'assistant Te Deum.
// À garder identique à l'original.

// Illustrations de l'assistant Te Deum, dessinées en code (SVG) : aucune image de l'éditeur.
// Module pur, sans dépendance : copié tel quel dans l'app mobile (src/sheets/wizards/te-deum/art.ts).
// Chaque fonction rend une chaîne SVG complète, sans texte saisi par le joueur.

import { TE_DEUM_DATA } from "./data.ts";

type Pt = [number, number];

/** Petit générateur pseudo-aléatoire déterministe : la même scène se redessine à l'identique. */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

const n = (v: number) => (Math.round(v * 10) / 10).toString();

function hills(w: number, base: number, amp: number, color: string, seed: number, h = 900): string {
  const r = rng(seed);
  const waves = Array.from({ length: 5 }, () => [r() * 6.28, 0.6 + r() * 1.8]);
  const pts: Pt[] = [];
  for (let i = 0; i <= 24; i++) {
    const x = (w * i) / 24;
    let y = base;
    waves.forEach(([phase, freq], k) => (y += (amp / (k + 1)) * Math.sin((freq * x * 6.28) / w + phase)));
    pts.push([x, y]);
  }
  return `<path d="M0,${h} L${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(" L")} L${w},${h} Z" fill="${color}"/>`;
}

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${extra}/>`;
const poly = (pts: Pt[], fill: string) => `<polygon points="${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(" ")}" fill="${fill}"/>`;
const circle = (x: number, y: number, r: number, fill: string, extra = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${extra}/>`;
const ellipse = (x: number, y: number, rx: number, ry: number, fill: string) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"/>`;
const line = (x1: number, y1: number, x2: number, y2: number, color: string, width: number, extra = "") =>
  `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round"${extra}/>`;

const LIT = "#ffcf7a";

function house(x: number, y: number, w: number, h: number, roof: number, color: string, lit = true): string {
  return (
    rect(x, y - h, w, h, color) +
    poly([[x - 3, y - h], [x + w / 2, y - h - roof], [x + w + 3, y - h]], color) +
    (lit ? rect(x + w * 0.25, y - h * 0.65, Math.max(5, w * 0.12), Math.max(7, h * 0.16), LIT) : "")
  );
}

function church(x: number, y: number, s: number, color: string): string {
  return (
    rect(x, y - 60 * s, 70 * s, 60 * s, color) +
    poly([[x - 4 * s, y - 60 * s], [x + 35 * s, y - 95 * s], [x + 74 * s, y - 60 * s]], color) +
    rect(x + 48 * s, y - 120 * s, 22 * s, 120 * s, color) +
    poly([[x + 46 * s, y - 120 * s], [x + 59 * s, y - 190 * s], [x + 72 * s, y - 120 * s]], color) +
    rect(x + 57.5 * s, y - 205 * s, 3 * s, 18 * s, color) +
    rect(x + 53 * s, y - 200 * s, 12 * s, 3 * s, color) +
    circle(x + 35 * s, y - 70 * s, 6 * s, LIT, ' opacity=".85"')
  );
}

function castle(x: number, y: number, s: number, color: string, lit = LIT): string {
  let out = rect(x, y - 70 * s, 140 * s, 70 * s, color);
  for (const tx of [0, 110]) {
    out += rect(x + (tx - 6) * s, y - 120 * s, 42 * s, 120 * s, color);
    out += poly([[x + (tx - 10) * s, y - 120 * s], [x + (tx + 15) * s, y - 165 * s], [x + (tx + 40) * s, y - 120 * s]], color);
  }
  for (let i = 0; i < 7; i++) out += rect(x + (28 + i * 13) * s, y - 80 * s, 8 * s, 10 * s, color);
  out += rect(x + 60 * s, y - 150 * s, 22 * s, 80 * s, color);
  out += poly([[x + 56 * s, y - 150 * s], [x + 71 * s, y - 185 * s], [x + 86 * s, y - 150 * s]], color);
  out += rect(x + 70 * s, y - 205 * s, 2 * s, 22 * s, color);
  out += poly([[x + 72 * s, y - 205 * s], [x + 88 * s, y - 200 * s], [x + 72 * s, y - 195 * s]], color);
  out += rect(x + 12 * s, y - 100 * s, 6 * s, 10 * s, lit) + rect(x + 68 * s, y - 130 * s, 6 * s, 10 * s, lit);
  out += `<path d="M${n(x + 60 * s)},${n(y)} v${n(-28 * s)} a${n(10 * s)},${n(10 * s)} 0 0 1 ${n(20 * s)},0 v${n(28 * s)} z" fill="${lit}" opacity=".5"/>`;
  return out;
}

function tree(x: number, y: number, s: number, color: string): string {
  return rect(x - 3 * s, y - 40 * s, 6 * s, 40 * s, color) + ellipse(x, y - 55 * s, 24 * s, 26 * s, color) + ellipse(x - 14 * s, y - 44 * s, 14 * s, 12 * s, color) + ellipse(x + 15 * s, y - 46 * s, 14 * s, 12 * s, color);
}

function cypress(x: number, y: number, s: number, color: string): string {
  return `<path d="M${n(x)},${n(y - 90 * s)} C${n(x + 14 * s)},${n(y - 60 * s)} ${n(x + 12 * s)},${n(y - 10 * s)} ${n(x + 3 * s)},${n(y)} L${n(x - 3 * s)},${n(y)} C${n(x - 12 * s)},${n(y - 10 * s)} ${n(x - 14 * s)},${n(y - 60 * s)} ${n(x)},${n(y - 90 * s)} Z" fill="${color}"/>`;
}

function windmill(x: number, y: number, s: number, color: string, rot = 20): string {
  let blades = "";
  for (let i = 0; i < 4; i++) {
    blades += `<rect x="${n(-3 * s)}" y="${n(-62 * s)}" width="${n(6 * s)}" height="${n(62 * s)}" fill="${color}" transform="rotate(${rot + i * 90})"/>`;
    blades += `<rect x="${n(3 * s)}" y="${n(-60 * s)}" width="${n(12 * s)}" height="${n(40 * s)}" fill="none" stroke="${color}" stroke-width="${n(2 * s)}" transform="rotate(${rot + i * 90})"/>`;
  }
  return (
    poly([[x - 16 * s, y], [x - 10 * s, y - 70 * s], [x + 10 * s, y - 70 * s], [x + 16 * s, y]], color) +
    poly([[x - 14 * s, y - 70 * s], [x, y - 86 * s], [x + 14 * s, y - 70 * s]], color) +
    `<g transform="translate(${n(x)},${n(y - 74 * s)})">${blades}${circle(0, 0, 4 * s, color)}</g>`
  );
}

function birds(x: number, y: number, count: number, s: number, color: string, seed: number): string {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const bx = x + (r() * 160 - 80) * s;
    const by = y + (r() * 60 - 30) * s;
    const k = (0.6 + r() * 0.5) * s;
    out += `<path d="M${n(bx - 8 * k)},${n(by)} q${n(4 * k)},${n(-5 * k)} ${n(8 * k)},0 q${n(4 * k)},${n(-5 * k)} ${n(8 * k)},0" fill="none" stroke="${color}" stroke-width="${n(1.6 * k)}" stroke-linecap="round"/>`;
  }
  return out;
}

function stars(w: number, h: number, count: number, seed: number): string {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) out += circle(r() * w, r() * h, 0.6 + r() * 1.2, "#fff", ` opacity="${n(0.3 + r() * 0.6)}"`);
  return out;
}

function sky(id: string, stops: [number, string][], w = 1600, h = 900): string {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${id})"/>`;
}

function glow(id: string, x: number, y: number, r: number, color: string, opacity = 0.9): string {
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>${circle(x, y, r, `url(#${id})`)}`;
}

type PersonOptions = {
  pose?: "stand" | "run" | "sit" | "hold" | "lunge" | "walk";
  hat?: "wide" | "hood" | "cap" | "coif";
  skirt?: boolean;
  cape?: boolean;
  staff?: boolean;
  sword?: boolean;
  book?: boolean;
  basket?: boolean;
  bundle?: boolean;
};

/** Silhouette à traits épais ; y = les pieds. */
function person(x: number, y: number, s: number, color: string, o: PersonOptions = {}): string {
  const sw = 7 * s;
  let hx = x;
  let hy = y - 92 * s;
  let legs: number[][];
  let arms: number[][];
  let torso = [x, y - 80 * s, x, y - 42 * s];
  switch (o.pose) {
    case "run":
      legs = [[x, y - 42 * s, x - 18 * s, y - 18 * s, x - 26 * s, y], [x, y - 42 * s, x + 16 * s, y - 22 * s, x + 30 * s, y - 14 * s]];
      arms = [[x + 2 * s, y - 74 * s, x + 18 * s, y - 62 * s, x + 26 * s, y - 74 * s], [x + 2 * s, y - 74 * s, x - 14 * s, y - 60 * s, x - 24 * s, y - 66 * s]];
      torso = [x + 6 * s, y - 80 * s, x, y - 42 * s];
      hx = x + 8 * s;
      break;
    case "walk":
      legs = [[x, y - 42 * s, x - 8 * s, y - 20 * s, x - 14 * s, y], [x, y - 42 * s, x + 8 * s, y - 22 * s, x + 12 * s, y]];
      arms = [[x, y - 74 * s, x + 10 * s, y - 58 * s, x + 16 * s, y - 46 * s], [x, y - 74 * s, x - 10 * s, y - 58 * s, x - 14 * s, y - 46 * s]];
      break;
    case "sit":
      legs = [[x, y - 30 * s, x + 22 * s, y - 30 * s, x + 24 * s, y - 6 * s], [x, y - 30 * s, x + 18 * s, y - 26 * s, x + 26 * s, y - 4 * s]];
      arms = [[x + s, y - 62 * s, x + 14 * s, y - 48 * s, x + 24 * s, y - 46 * s], [x + s, y - 62 * s, x - 8 * s, y - 46 * s, x - 4 * s, y - 34 * s]];
      torso = [x + 2 * s, y - 68 * s, x, y - 30 * s];
      hy = y - 80 * s;
      hx = x + 3 * s;
      break;
    case "hold":
      legs = [[x, y - 42 * s, x - 6 * s, y - 22 * s, x - 9 * s, y], [x, y - 42 * s, x + 6 * s, y - 22 * s, x + 9 * s, y]];
      arms = [[x, y - 74 * s, x + 16 * s, y - 64 * s, x + 26 * s, y - 70 * s], [x, y - 74 * s, x + 12 * s, y - 58 * s, x + 24 * s, y - 62 * s]];
      break;
    case "lunge":
      legs = [[x, y - 42 * s, x + 22 * s, y - 26 * s, x + 30 * s, y], [x, y - 42 * s, x - 20 * s, y - 20 * s, x - 34 * s, y]];
      arms = [[x + 2 * s, y - 74 * s, x + 22 * s, y - 70 * s, x + 40 * s, y - 70 * s], [x + 2 * s, y - 74 * s, x - 14 * s, y - 84 * s, x - 22 * s, y - 98 * s]];
      torso = [x + 4 * s, y - 80 * s, x, y - 42 * s];
      hx = x + 6 * s;
      break;
    default:
      legs = [[x, y - 42 * s, x - 6 * s, y - 22 * s, x - 9 * s, y], [x, y - 42 * s, x + 6 * s, y - 22 * s, x + 9 * s, y]];
      arms = [[x, y - 74 * s, x - 12 * s, y - 58 * s, x - 14 * s, y - 42 * s], [x, y - 74 * s, x + 12 * s, y - 58 * s, x + 14 * s, y - 42 * s]];
  }
  let out = "";
  for (const [a, b, c, d, e, f] of [...legs, ...arms])
    out += `<polyline points="${n(a)},${n(b)} ${n(c)},${n(d)} ${n(e)},${n(f)}" fill="none" stroke="${color}" stroke-width="${n(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  out += line(torso[0], torso[1], torso[2], torso[3], color, 14 * s);
  if (o.skirt) out += poly([[x - 6 * s, y - 56 * s], [x + 6 * s, y - 56 * s], [x + 20 * s, y - 4 * s], [x - 20 * s, y - 4 * s]], color);
  if (o.cape) out += `<path d="M${n(hx - 6 * s)},${n(hy + 16 * s)} C${n(hx - 26 * s)},${n(hy + 40 * s)} ${n(hx - 30 * s)},${n(y - 30 * s)} ${n(hx - 34 * s)},${n(y - 14 * s)} L${n(hx - 4 * s)},${n(y - 40 * s)} Z" fill="${color}"/>`;
  out += circle(hx, hy, 10 * s, color);
  if (o.hat === "wide")
    out +=
      ellipse(hx, hy - 6 * s, 20 * s, 4 * s, color) +
      `<rect x="${n(hx - 9 * s)}" y="${n(hy - 18 * s)}" width="${n(18 * s)}" height="${n(12 * s)}" rx="${n(3 * s)}" fill="${color}"/>` +
      `<path d="M${n(hx + 6 * s)},${n(hy - 16 * s)} q${n(14 * s)},${n(-16 * s)} ${n(26 * s)},${n(-8 * s)}" fill="none" stroke="${color}" stroke-width="${n(3 * s)}" stroke-linecap="round"/>`;
  else if (o.hat === "hood") out += `<path d="M${n(hx - 12 * s)},${n(hy + 4 * s)} q0,${n(-22 * s)} ${n(12 * s)},${n(-22 * s)} q${n(12 * s)},0 ${n(14 * s)},${n(20 * s)} z" fill="${color}"/>`;
  else if (o.hat === "cap") out += `<path d="M${n(hx - 11 * s)},${n(hy - 3 * s)} q${n(11 * s)},${n(-14 * s)} ${n(22 * s)},0 z" fill="${color}"/>`;
  else if (o.hat === "coif") out += `<path d="M${n(hx - 12 * s)},${n(hy + 6 * s)} q${n(-2 * s)},${n(-20 * s)} ${n(12 * s)},${n(-18 * s)} q${n(14 * s)},${n(-2 * s)} ${n(12 * s)},${n(18 * s)} z" fill="${color}"/>`;
  if (o.staff) out += line(x + 16 * s, y - 110 * s, x + 16 * s, y, color, 3 * s);
  if (o.sword) out += line(x + 24 * s, y - 66 * s, x + 70 * s, y - 72 * s, color, 3 * s);
  if (o.book) out += rect(x + 18 * s, y - 76 * s, 14 * s, 18 * s, color);
  if (o.basket) out += `<path d="M${n(x + 10 * s)},${n(y - 50 * s)} h${n(26 * s)} l${n(-4 * s)},${n(18 * s)} h${n(-18 * s)} z" fill="${color}"/>`;
  if (o.bundle) out += ellipse(x + 26 * s, y - 70 * s, 12 * s, 8 * s, color) + circle(x + 34 * s, y - 76 * s, 5 * s, color);
  return out;
}

function dog(x: number, y: number, s: number, color: string): string {
  let out = ellipse(x, y - 16 * s, 18 * s, 7 * s, color) + circle(x + 19 * s, y - 24 * s, 6 * s, color);
  out += poly([[x + 22 * s, y - 24 * s], [x + 32 * s, y - 20 * s], [x + 22 * s, y - 18 * s]], color);
  out += poly([[x + 16 * s, y - 30 * s], [x + 18 * s, y - 38 * s], [x + 22 * s, y - 29 * s]], color);
  for (const dx of [-14, -8, 8, 13]) out += rect(x + dx * s, y - 12 * s, 3 * s, 12 * s, color);
  return out + `<path d="M${n(x - 17 * s)},${n(y - 18 * s)} q${n(-10 * s)},${n(-4 * s)} ${n(-12 * s)},${n(-16 * s)}" fill="none" stroke="${color}" stroke-width="${n(3 * s)}" stroke-linecap="round"/>`;
}

function arches(x: number, y: number, count: number, w: number, h: number, color: string, inner: string): string {
  let out = rect(x, y - h - 30, count * w, 30, color);
  for (let i = 0; i < count; i++) {
    const ax = x + i * w;
    out += rect(ax, y - h, 10, h, color);
    out += `<path d="M${n(ax + 10)},${n(y - h * 0.55)} a${n((w - 10) / 2)},${n((w - 10) / 2)} 0 0 1 ${n(w - 10)},0 v${n(-h * 0.45)} h${n(-(w - 10))} z" fill="${color}"/>`;
    out += rect(ax + 10, y - h * 0.55, w - 10, h * 0.55, inner, ' opacity=".18"');
  }
  return out + rect(x + count * w, y - h, 10, h, color);
}

/**
 * Les illustrations sont décoratives (`aria-hidden`) : la page porte déjà le texte
 * qu'elles accompagnent, et une description ici se mêlerait au nom des boutons.
 * Une illustration seule (le portrait) reçoit sa description traduite de la page.
 */
function svg(inner: string, w = 1600, h = 900, ratio = "xMidYMid slice"): string {
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${ratio}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%">${inner}</svg>`;
}

// ---------------------------------------------------------------- scènes

type Palette = { sky: [number, string][]; sun: [number, number, number, string]; far: string; mid: string; fg: string; stars?: number };

const PALETTES: Record<string, Palette> = {
  night: { sky: [[0, "#0f2236"], [0.5, "#3c5272"], [0.8, "#d48a64"], [1, "#f4c48a"]], sun: [420, 300, 34, "#fff4d6"], far: "#41506a", mid: "#222839", fg: "#0f121c", stars: 80 },
  dusk: { sky: [[0, "#1d1a3a"], [0.45, "#6b3a5c"], [0.72, "#e0805a"], [1, "#f6c27a"]], sun: [1080, 560, 46, "#ffe2a8"], far: "#7a4a63", mid: "#3c2340", fg: "#1a0f22", stars: 60 },
  gold: { sky: [[0, "#3b4f7a"], [0.5, "#c9866a"], [0.8, "#f3c07a"], [1, "#fbe3a6"]], sun: [1200, 520, 60, "#fff1c4"], far: "#8a6a5a", mid: "#4a3a3a", fg: "#1c1414", stars: 0 },
  storm: { sky: [[0, "#0b1018"], [0.6, "#25303e"], [1, "#4a5566"]], sun: [1250, 180, 26, "#cfd8e4"], far: "#2a3340", mid: "#161c25", fg: "#07090d", stars: 30 },
  green: { sky: [[0, "#18304a"], [0.5, "#4f7a7a"], [0.8, "#d8b070"], [1, "#f2d79a"]], sun: [360, 520, 52, "#fff0c0"], far: "#3e5a4a", mid: "#203328", fg: "#0c140f", stars: 20 },
  ember: { sky: [[0, "#1a0d0a"], [0.5, "#5a2418"], [0.8, "#c4582c"], [1, "#f29a4a"]], sun: [800, 600, 70, "#ffd08a"], far: "#5a2a1e", mid: "#2e1410", fg: "#120806", stars: 10 },
  violet: { sky: [[0, "#120c26"], [0.5, "#3a2a6a"], [0.85, "#9a6ab0"], [1, "#e0b0c8"]], sun: [300, 260, 30, "#f6e8ff"], far: "#3a2e5a", mid: "#1e1836", fg: "#0b0916", stars: 90 },
};

function base(key: string, p: Palette): string {
  const id = `td${hash(key).toString(36)}`;
  let out = sky(`${id}s`, p.sky);
  out += glow(`${id}g`, p.sun[0], p.sun[1], p.sun[2] * 5, p.sun[3], 0.7);
  out += circle(p.sun[0], p.sun[1], p.sun[2], p.sun[3]);
  if (p.stars) out += stars(1600, 360, p.stars, hash(key) % 997);
  out += hills(1600, 610, 45, p.far, hash(key) % 31);
  return out;
}

type SceneDef = { palette: string; label: string; draw: (p: Palette) => string };

const town = (x: number, y: number, c: string) => house(x, y, 50, 50, 26, c) + house(x + 60, y, 40, 64, 22, c) + house(x + 110, y, 46, 40, 20, c) + church(x + 170, y, 0.8, c) + house(x + 240, y, 56, 56, 28, c);

const SCENES: Record<string, SceneDef> = {
  identity: {
    palette: "night",
    label: "Un berceau près d'une fenêtre éclairée, un soir d'hiver",
    draw: (p) =>
      windmill(1180, 600, 1.3, p.far, 25) + church(260, 640, 0.7, p.far) + hills(1600, 700, 30, p.mid, 13) + hills(1600, 800, 20, p.fg, 14) +
      house(820, 800, 150, 90, 70, p.fg, false) + rect(850, 740, 18, 22, LIT) + rect(915, 740, 18, 22, LIT) + glow("tdidw", 890, 750, 120, "#ffb456", 0.35) +
      tree(1360, 820, 2.1, p.fg) + tree(1480, 840, 1.6, p.fg) + cypress(120, 830, 2.2, p.fg),
  },
  origin: {
    palette: "violet",
    label: "Une ville fortifiée sous un ciel étoilé",
    draw: (p) => castle(620, 620, 1.6, p.far) + hills(1600, 720, 25, p.mid, 4) + town(80, 740, p.mid) + town(1180, 750, p.mid) + hills(1600, 840, 15, p.fg, 8),
  },
  "Mise en nourrice": {
    palette: "night",
    label: "Une ferme au crépuscule, une nourrice porte un enfant",
    draw: (p) =>
      windmill(1180, 600, 1.3, p.far, 25) + church(260, 640, 0.7, p.far) + hills(1600, 700, 30, p.mid, 13) + hills(1600, 800, 20, p.fg, 14) +
      house(820, 800, 150, 90, 70, p.fg, false) + rect(850, 740, 18, 22, LIT) + rect(915, 740, 18, 22, LIT) + glow("tdnw", 890, 750, 120, "#ffb456", 0.35) +
      person(640, 860, 1.4, p.fg, { skirt: true, hat: "coif", pose: "hold", bundle: true }) + tree(1360, 820, 2.1, p.fg) + cypress(120, 830, 2.2, p.fg),
  },
  "Jupes maternelles": {
    palette: "gold",
    label: "Une mère et son enfant devant leur maison, le linge sèche",
    draw: (p) =>
      town(500, 640, p.far) + hills(1600, 720, 20, p.mid, 22) + hills(1600, 820, 14, p.fg, 23) + house(980, 820, 220, 160, 90, p.fg) +
      line(200, 700, 760, 690, p.fg, 2) + [260, 340, 430, 520, 620].map((x, i) => rect(x, 694 + i, 34, 44 + (i % 2) * 12, p.fg)).join("") +
      line(200, 700, 200, 840, p.fg, 6) + line(760, 690, 760, 840, p.fg, 6) +
      person(560, 880, 1.6, p.fg, { skirt: true, hat: "coif" }) + person(620, 880, 0.9, p.fg, { hat: "cap" }) + birds(1100, 300, 6, 1.2, p.mid, 5),
  },
  "Liberté à la campagne": {
    palette: "green",
    label: "Un enfant court dans les champs avec son chien, un moulin au loin",
    draw: (p) =>
      windmill(1250, 620, 1.6, p.far, 10) + hills(1600, 700, 35, p.mid, 41) + tree(300, 720, 2.4, p.mid) + tree(420, 730, 1.8, p.mid) +
      Array.from({ length: 9 }, (_, i) => `<path d="M0,${780 + i * 18} Q800,${740 + i * 12} 1600,${770 + i * 18}" stroke="${p.fg}" stroke-width="3" fill="none" opacity=".35"/>`).join("") +
      hills(1600, 830, 12, p.fg, 42) + person(760, 860, 1.5, p.fg, { pose: "run", hat: "cap" }) + dog(900, 866, 1.6, p.fg) + birds(700, 300, 8, 1.4, p.far, 9),
  },
  "Les enfants trouvés": {
    palette: "storm",
    label: "Un panier au pied de la porte d'un couvent, une lanterne allumée",
    draw: (p) =>
      arches(420, 790, 6, 120, 260, p.mid, LIT) + rect(430, 380, 720, 160, p.mid) + poly([[400, 380], [790, 250], [1180, 380]], p.mid) +
      rect(760, 270, 60, 130, p.mid) + poly([[750, 270], [790, 190], [830, 270]], p.mid) +
      hills(1600, 820, 8, p.fg, 51) + `<path d="M730,820 v-120 a60,60 0 0 1 120,0 v120 z" fill="${LIT}" opacity=".45"/>` +
      `<path d="M760,822 h60 l-8,-24 h-44 z" fill="${p.fg}"/>` + ellipse(790, 798, 22, 6, p.fg) +
      line(870, 640, 870, 600, p.fg, 3) + rect(860, 640, 20, 26, LIT) + glow("tdetl", 870, 652, 90, "#ffcf7a", 0.5) +
      Array.from({ length: 50 }, (_, i) => line((i * 97) % 1600, (i * 53) % 700, ((i * 97) % 1600) - 10, ((i * 53) % 700) + 40, "#9fb3c8", 1, ' opacity=".35"')).join(""),
  },
  "La misère urbaine": {
    palette: "storm",
    label: "Une ruelle étroite entre de hautes maisons, un enfant seul sous la pluie",
    draw: (p) =>
      [0, 120, 260, 1180, 1320, 1460].map((x, i) => house(x, 900, 140, 520 + (i % 3) * 60, 70, i < 3 ? p.mid : p.mid)).join("") +
      [400, 520, 980, 1080].map((x, i) => house(x, 900, 110, 340 + i * 30, 50, p.far)).join("") +
      rect(0, 860, 1600, 40, p.fg) + person(800, 870, 1.1, p.fg, { hat: "hood" }) + glow("tdmu", 1060, 520, 100, "#ffcf7a", 0.4) +
      Array.from({ length: 70 }, (_, i) => line((i * 89) % 1600, (i * 47) % 800, ((i * 89) % 1600) - 12, ((i * 47) % 800) + 46, "#9fb3c8", 1, ' opacity=".4"')).join(""),
  },
  "Éducation d'un précepteur": {
    palette: "gold",
    label: "Un précepteur et son élève lisent sous un arbre devant le manoir",
    draw: (p) =>
      castle(980, 640, 1.4, p.far) + hills(1600, 720, 20, p.mid, 61) + hills(1600, 830, 12, p.fg, 62) +
      `<path d="M330,900 C340,780 320,680 340,600 L372,600 C362,680 382,780 392,900Z" fill="${p.fg}"/>` + ellipse(360, 520, 220, 130, p.fg) + ellipse(200, 580, 120, 70, p.fg) +
      person(560, 860, 1.5, p.fg, { hat: "wide", cape: true, book: true, pose: "hold" }) + person(680, 860, 0.95, p.fg, { pose: "sit" }) + birds(900, 280, 5, 1.2, p.far, 7),
  },
  "Éducation d'un maître d'armes": {
    palette: "ember",
    label: "Un maître d'armes et son élève croisent le fer dans une cour",
    draw: (p) =>
      arches(200, 760, 10, 120, 240, p.far, LIT) + hills(1600, 820, 6, p.fg, 71) +
      person(640, 860, 1.6, p.fg, { pose: "lunge", hat: "wide" }) + line(700, 748, 820, 740, "#e8d3b0", 3) +
      `<g transform="translate(1680,0) scale(-1,1)">${person(840, 860, 1.1, p.fg, { pose: "lunge", hat: "cap" })}${line(884, 783, 960, 778, "#e8d3b0", 2.4)}</g>`,
  },
  Collège: {
    palette: "storm",
    label: "La façade sévère d'un collège, un gibet en face, des élèves en rang",
    draw: (p) =>
      rect(380, 360, 840, 460, p.mid) + poly([[360, 360], [800, 230], [1240, 360]], p.mid) +
      Array.from({ length: 18 }, (_, i) => rect(420 + (i % 9) * 88, 420 + Math.floor(i / 9) * 130, 30, 60, i % 4 === 1 ? LIT : "#0b1018")).join("") +
      `<path d="M760,820 v-110 a40,40 0 0 1 80,0 v110 z" fill="#0b1018"/>` +
      line(170, 860, 170, 560, p.fg, 10) + line(170, 560, 290, 560, p.fg, 8) + line(270, 560, 270, 620, p.fg, 2) + line(170, 600, 210, 560, p.fg, 6) +
      rect(0, 820, 1600, 80, p.fg) + [900, 960, 1020, 1080, 1140].map((x) => person(x, 870, 0.75, p.fg, { pose: "walk", hat: "cap" })).join("") +
      person(1240, 870, 1.3, p.fg, { hat: "hood", staff: true, cape: true }),
  },
  "Travail familial": {
    palette: "ember",
    label: "Dans l'atelier familial, un enfant aide son père à la forge",
    draw: (p) =>
      town(100, 700, p.far) + town(1000, 700, p.far) + hills(1600, 820, 6, p.fg, 81) +
      `<path d="M640,860 v-30 h-50 v-26 h300 v26 h-50 v30z" fill="${p.fg}"/>` + glow("tdtf", 740, 780, 160, "#ff9b4a", 0.6) +
      person(560, 870, 1.5, p.fg, { pose: "lunge", hat: "cap" }) + person(900, 870, 0.95, p.fg, { basket: true, pose: "hold" }) +
      Array.from({ length: 18 }, (_, i) => circle(700 + ((i * 37) % 120), 760 - ((i * 23) % 140), 2.5, "#ffb060")).join(""),
  },
  "École buissonnière": {
    palette: "dusk",
    label: "Un enfant fait l'école buissonnière au bord de la rivière, la ville au loin",
    draw: (p) => {
      let out = rect(760, 520, 560, 70, p.far === "#7a4a63" ? "#4b2c4a" : p.far);
      const c = "#4b2c4a";
      for (let i = 0; i < 14; i++) out += rect(760 + i * 40, 508, 22, 14, c);
      for (const tx of [740, 1000, 1300]) out += rect(tx, 470, 44, 120, c) + poly([[tx - 6, 470], [tx + 22, 430], [tx + 50, 470]], c);
      out += church(860, 520, 0.9, c) + house(1120, 520, 50, 50, 26, c) + house(1180, 520, 40, 60, 22, c);
      out += hills(1600, 650, 30, p.mid, 7);
      out += `<path d="M0,760 C300,700 700,720 900,690 C1100,660 1400,690 1600,670 L1600,740 C1350,760 1050,740 860,770 C620,810 280,800 0,840 Z" fill="#f2b072" opacity=".55"/>`;
      out += hills(1600, 820, 18, p.fg, 9);
      out += `<path d="M250,900 C260,760 230,640 260,520 L300,520 C290,640 320,760 330,900Z" fill="${p.fg}"/><path d="M275,560 C340,520 420,500 520,470 L524,486 C430,512 350,540 290,590Z" fill="${p.fg}"/>`;
      for (const [cx, cy, rx, ry] of [[270, 420, 200, 140], [120, 470, 120, 80], [440, 430, 140, 90], [300, 320, 150, 90]]) out += ellipse(cx, cy, rx, ry, p.fg);
      out += person(560, 850, 1.5, p.fg, { pose: "sit", hat: "cap" }) + line(596, 778, 820, 690, p.fg, 4) + `<path d="M820,690 Q830,720 826,752" stroke="${p.fg}" stroke-width="1.5" fill="none"/>`;
      return out + dog(470, 852, 1.4, p.fg) + birds(1150, 330, 7, 1.3, "#2a1730", 4);
    },
  },
  "Écuyer / Demoiselle de compagnie": {
    palette: "dusk",
    label: "Un château sur la colline, un page porte la bannière de son seigneur",
    draw: (p) =>
      castle(860, 600, 1.9, p.far) + hills(1600, 720, 25, p.mid, 91) + hills(1600, 830, 12, p.fg, 92) +
      person(520, 870, 1.5, p.fg, { hat: "cap", staff: true }) + `<path d="M544,705 h70 l-12,22 l12,22 h-70z" fill="#a5455a"/>` +
      person(680, 870, 1.5, p.fg, { skirt: true, hat: "coif", cape: true }) + cypress(200, 860, 2.6, p.fg) + cypress(1400, 860, 2.2, p.fg),
  },
  Université: {
    palette: "gold",
    label: "Les tours d'une ville universitaire, des étudiants avec leurs livres",
    draw: (p) =>
      rect(620, 360, 110, 300, p.far) + rect(870, 360, 110, 300, p.far) + rect(730, 450, 140, 210, p.far) + poly([[720, 450], [800, 400], [880, 450]], p.far) +
      circle(800, 520, 40, "#f3c07a", ' opacity=".6"') + town(100, 680, p.far) + town(1100, 680, p.far) + hills(1600, 760, 12, p.mid, 101) +
      `<path d="M0,800 C400,780 1200,820 1600,790 L1600,830 C1200,850 400,820 0,840Z" fill="#fbe3a6" opacity=".4"/>` + hills(1600, 850, 6, p.fg, 102) +
      person(560, 880, 1.3, p.fg, { hat: "cap", book: true, pose: "walk", cape: true }) + person(680, 880, 1.3, p.fg, { hat: "wide", book: true, cape: true }) + birds(1200, 260, 6, 1.2, p.mid, 3),
  },
  Noviciat: {
    palette: "violet",
    label: "Le cloître d'une abbaye au clair de lune, une silhouette encapuchonnée",
    draw: (p) =>
      rect(700, 250, 200, 400, p.far) + poly([[690, 250], [800, 120], [910, 250]], p.far) + circle(800, 330, 40, "#e0b0c8", ' opacity=".4"') +
      arches(120, 820, 11, 125, 300, p.mid, "#e0b0c8") + rect(0, 820, 1600, 80, p.fg) +
      person(800, 860, 1.6, p.fg, { hat: "hood", cape: true }) + line(838, 740, 838, 690, "#e0b0c8", 3) + line(826, 704, 850, 704, "#e0b0c8", 3),
  },
  Apprentissage: {
    palette: "gold",
    label: "Une rue d'échoppes avec leurs enseignes, un apprenti porte ses outils",
    draw: (p) =>
      [0, 260, 520, 780, 1040, 1300].map((x, i) => house(x, 820, 240, 260 + (i % 2) * 60, 110, p.mid)).join("") +
      [130, 650, 1170].map((x) => line(x, 520, x + 70, 520, p.fg, 5) + circle(x + 70, 552, 22, "none", ` stroke="${p.fg}" stroke-width="5"`)).join("") +
      [360, 880, 1400].map((x) => rect(x, 690, 80, 130, LIT, ' opacity=".55"')).join("") + rect(0, 820, 1600, 80, p.fg) +
      person(760, 880, 1.4, p.fg, { hat: "cap", basket: true, pose: "walk" }) + person(1000, 880, 1.6, p.fg, { hat: "wide" }),
  },
  "Petite délinquance": {
    palette: "storm",
    label: "Une ruelle de nuit, une silhouette encapuchonnée guette, un couteau à la main",
    draw: (p) =>
      [0, 140, 1220, 1380].map((x, i) => house(x, 900, 170, 560 + (i % 2) * 80, 80, p.mid)).join("") +
      [380, 560, 860, 1040].map((x, i) => house(x, 900, 140, 300 + i * 20, 60, p.far)).join("") +
      rect(0, 860, 1600, 40, p.fg) + line(1180, 600, 1180, 570, p.fg, 3) + rect(1168, 600, 24, 30, LIT) + glow("tdpd", 1180, 615, 140, "#ffcf7a", 0.45) +
      person(1000, 870, 1.5, p.fg, { hat: "hood", cape: true, pose: "hold" }) + line(1036, 768, 1062, 760, "#cfd8e4", 3) + person(420, 870, 1.2, p.fg, { hat: "wide", cape: true, pose: "walk" }),
  },
  job: {
    palette: "gold",
    label: "Une croisée des chemins à l'aube, un panneau indique plusieurs villes",
    draw: (p) =>
      town(160, 650, p.far) + castle(1100, 650, 1.2, p.far) + hills(1600, 720, 25, p.mid, 111) +
      `<path d="M800,720 C760,780 600,840 420,900 L620,900 C700,840 790,790 820,720Z" fill="#fbe3a6" opacity=".35"/><path d="M820,720 C880,780 1060,840 1260,900 L1060,900 C960,840 860,790 820,720Z" fill="#fbe3a6" opacity=".35"/>` +
      hills(1600, 860, 6, p.fg, 112) + line(820, 880, 820, 640, p.fg, 10) + poly([[820, 660], [960, 660], [985, 680], [960, 700], [820, 700]], p.fg) + poly([[820, 720], [690, 720], [665, 740], [690, 760], [820, 760]], p.fg) +
      tree(1400, 870, 2.4, p.fg) + birds(500, 300, 8, 1.3, p.mid, 12),
  },
  epilogue: {
    palette: "ember",
    label: "Une chandelle et un livre ouvert sur une table",
    draw: () =>
      rect(0, 0, 1600, 900, "#120806", ' opacity=".6"') + rect(0, 760, 1600, 140, "#2a160e") + `<path d="M520,760 L800,700 L1080,760 L800,800Z" fill="#efe0bf"/><path d="M800,700 v100" stroke="#8a6a42" stroke-width="3"/>` +
      rect(1180, 600, 26, 160, "#efe0bf") + `<path d="M1193,600 q-12,-30 0,-52 q12,22 0,52z" fill="#ffcf7a"/>` + glow("tdep", 1193, 570, 260, "#ffb456", 0.55),
  },
};

/** Le décor plein écran d'une étape (`identity`, `origin`, `job`, `epilogue`) ou d'un parcours du livre. */
export function sceneSvg(key: string): string {
  const def = SCENES[key] ?? SCENES.origin;
  const p = PALETTES[def.palette];
  return svg(base(key, p) + def.draw(p), 1600, 900, "xMidYMid slice");
}

/** Les parcours qui ont leur propre scène. */
export const SCENE_KEYS = Object.keys(SCENES);

// ---------------------------------------------------------------- cartes des origines

const ORIGIN_THEMES: Record<string, [string, string, string, string]> = {
  "noblesse-d-epee": ["#2a1a3d", "#a5455a", "#f2b46a", "castle"],
  "noblesse-de-cloche": ["#1b2540", "#4f6aa0", "#e9c27c", "belfry"],
  "haute-noblesse-enfant-illegitime": ["#160f2a", "#5a2f6e", "#c993d6", "bastard"],
  "haute-bourgeoisie": ["#1c2a2c", "#3f7a72", "#f0d28c", "hotel"],
  "petite-bourgeoisie-marchands": ["#2b1d17", "#a3673c", "#f6cd86", "market"],
  artisans: ["#26160f", "#8c3e22", "#ff9b4a", "forge"],
  laboureurs: ["#1d2a1a", "#6f8a3c", "#f3d27a", "plough"],
  domesticite: ["#1d1d2b", "#5b5b7d", "#f0c98a", "door"],
  paysannerie: ["#20220f", "#8a7a2c", "#f7dd8a", "hut"],
  gueux: ["#121820", "#3b4a5c", "#9fb3c8", "bridge"],
};

/** Le motif d'une origine, d'après son identifiant ou, à défaut, son rang dans la liste du livre. */
function originTheme(originId: string): [string, string, string, string] {
  if (ORIGIN_THEMES[originId]) return ORIGIN_THEMES[originId];
  const index = TE_DEUM_DATA.origins.findIndex((origin) => origin.id === originId);
  return Object.values(ORIGIN_THEMES)[Math.max(0, index) % 10];
}

/** La carte illustrée d'une origine sociale (300 × 420). */
export function originCardSvg(originId: string): string {
  const [top, mid, light, motif] = originTheme(originId);
  const w = 300;
  const h = 420;
  const id = `tdo${hash(originId).toString(36)}`;
  const fg = "#0b0a12";
  const b = h * 0.8;
  let s = sky(`${id}s`, [[0, top], [0.6, mid], [1, light]], w, h) + glow(`${id}g`, w / 2, h * 0.62, w * 0.5, light, 0.7) + hills(w, h * 0.74, 10, "#00000055", hash(originId) % 17, h);
  switch (motif) {
    case "castle":
      s += castle(w * 0.27, b, 0.95, fg) + `<g stroke="${fg}" stroke-width="5" stroke-linecap="round"><line x1="${w * 0.3}" y1="${h * 0.2}" x2="${w * 0.7}" y2="${h * 0.42}"/><line x1="${w * 0.7}" y1="${h * 0.2}" x2="${w * 0.3}" y2="${h * 0.42}"/></g>`;
      break;
    case "belfry":
      s += rect(w * 0.42, b - 200, w * 0.16, 200, fg) + poly([[w * 0.39, b - 200], [w * 0.5, b - 250], [w * 0.61, b - 200]], fg) + circle(w * 0.5, b - 160, 16, light) + house(w * 0.1, b, 70, 70, 30, fg, false) + house(w * 0.66, b, 80, 60, 30, fg, false);
      break;
    case "bastard":
      s += castle(w * 0.27, b, 0.95, fg, "#ffd9ff") + `<path transform="translate(${w * 0.5},${h * 0.25})" fill="${light}" d="M-34,10 L-34,-14 L-17,0 L0,-22 L17,0 L34,-14 L34,10 Z"/>` + line(w * 0.5 - 40, h * 0.25 + 30, w * 0.5 + 40, h * 0.25 - 30, fg, 6);
      break;
    case "hotel":
      s += rect(w * 0.16, b - 150, w * 0.68, 150, fg) + poly([[w * 0.12, b - 150], [w * 0.5, b - 200], [w * 0.88, b - 150]], fg);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s += rect(w * 0.22 + i * w * 0.16, b - 130 + j * 55, 16, 30, LIT);
      break;
    case "market":
      ["#c9553b", light, "#c9553b"].forEach((color, i) => {
        const x0 = w * 0.08 + i * w * 0.29;
        s += rect(x0, b - 70, w * 0.26, 70, fg) + `<path d="M${n(x0 - 6)},${b - 70} h${n(w * 0.26 + 12)} l-10,-26 h${n(-w * 0.26 + 8)}z" fill="${color}" opacity=".9"/>`;
      });
      s += line(w * 0.5, h * 0.18, w * 0.5, h * 0.34, fg, 3) + circle(w * 0.5, h * 0.37, 18, "none", ` stroke="${fg}" stroke-width="4"`);
      break;
    case "forge": {
      s += `<path d="M${w * 0.3},${b} v-24 h-30 v-20 h${w * 0.4 + 60} v20 h-30 v24z" fill="${fg}"/>` + line(w * 0.62, b - 90, w * 0.46, b - 150, fg, 9);
      s += `<rect x="${w * 0.36}" y="${b - 170}" width="44" height="26" rx="3" fill="${fg}" transform="rotate(-20 ${w * 0.42} ${b - 157})"/>`;
      const r = rng(4);
      for (let i = 0; i < 16; i++) s += circle(w * 0.5 + r() * 140 - 70, b - 60 - r() * 90, 1.5 + r() * 1.5, light);
      break;
    }
    case "plough":
      for (let i = 0; i < 7; i++) s += `<path d="M0,${b + i * 14} Q${w / 2},${b - 20 + i * 10} ${w},${b + i * 14}" stroke="${fg}" stroke-width="4" fill="none" opacity=".7"/>`;
      s += person(w * 0.62, b, 0.95, fg, { hat: "wide" }) + `<path d="M${w * 0.3},${b - 30} h${w * 0.25} l-16,30 M${w * 0.36},${b - 30} v30" stroke="${fg}" stroke-width="6" fill="none"/>`;
      s += ellipse(w * 0.2, b - 36, 36, 20, fg) + rect(w * 0.2 - 28, b - 24, 6, 24, fg) + rect(w * 0.2 + 20, b - 24, 6, 24, fg) + circle(w * 0.2 - 38, b - 46, 12, fg);
      break;
    case "door":
      s += rect(w * 0.2, b - 220, w * 0.6, 220, fg) + `<path d="M${w * 0.38},${b} v-100 a${w * 0.12},${w * 0.12} 0 0 1 ${w * 0.24},0 v100z" fill="${light}" opacity=".85"/>`;
      s += person(w * 0.5, b, 0.8, fg, { skirt: true, hat: "coif" }) + line(w * 0.72, b - 150, w * 0.72, b - 118, fg, 3) + rect(w * 0.72 - 9, b - 120, 18, 24, light, ` stroke="${fg}" stroke-width="3"`);
      break;
    case "hut":
      s += rect(w * 0.25, b - 70, w * 0.4, 70, fg) + `<path d="M${w * 0.18},${b - 66} Q${w * 0.45},${b - 170} ${w * 0.72},${b - 66}z" fill="${fg}"/>` + rect(w * 0.33, b - 46, 14, 16, LIT);
      for (let i = 0; i < 9; i++) s += line(w * 0.68 + i * 10, b, w * 0.68 + i * 10 + 4, b - 60, fg, 3) + ellipse(w * 0.68 + i * 10 + 4, b - 64, 3, 8, fg);
      break;
    default:
      s += `<path d="M0,${b - 120} h${w} v40 Q${w * 0.5},${b - 150} 0,${b - 80}z" fill="${fg}"/>` + rect(w * 0.08, b - 120, 18, 140, fg) + rect(w * 0.86, b - 120, 18, 140, fg);
      s += person(w * 0.42, b, 0.85, fg, { pose: "sit", hat: "hood" }) + ellipse(w * 0.62, b - 4, 14, 5, fg) + glow(`${id}f`, w * 0.62, b - 14, 40, "#ff9b4a", 0.8);
  }
  s += rect(0, b, w, h - b, fg);
  return svg(s, w, h, "xMidYMid slice");
}

// ---------------------------------------------------------------- portrait

export type PortraitLook = { skin?: number; hair?: number; mark?: number };

export const PORTRAIT_SKINS = ["#f1c9a5", "#e5b48e", "#c98e66", "#8d5a3b"];
export const PORTRAIT_HAIRS = ["#1d1510", "#4a2b1a", "#8a5a2a", "#c9c1b0"];
/** Aucun, balafre, grain de beauté, bandeau sur l'œil. */
export const PORTRAIT_MARKS = 4;

type Outfit = "noble" | "bourgeois" | "worker" | "gueux";

function outfitOf(originId?: string): Outfit {
  if (!originId) return "worker";
  if (originId.startsWith("noblesse") || originId.startsWith("haute-noblesse")) return "noble";
  if (originId.includes("bourgeoisie")) return "bourgeois";
  if (originId === "gueux") return "gueux";
  return "worker";
}

type Attribute = "sword" | "bow" | "book" | "flask" | "cross" | "lute" | "mask" | "hammer" | "brush" | "compass" | "staff" | "oar" | "purse" | "dagger" | "star" | "fan" | "bomb" | "cage" | "scissors" | "feather";

/** L'objet que tient le portrait, par métier. */
export const JOB_ATTRIBUTES: Record<string, Attribute> = {
  Apothicaire: "flask", Archer: "bow", Architecte: "compass", Astrologue: "star", Avocat: "book", Barbier: "scissors", Batelier: "oar", Berger: "staff",
  Boutiquier: "purse", Chevalier: "sword", Compagnon: "hammer", Comédien: "mask", Courtisan: "fan", Dame: "fan", Drôlesse: "dagger", Gentilhomme: "sword",
  Greffier: "feather", Guérisseuse: "flask", Journalier: "hammer", Larron: "dagger", Libraire: "book", Magistrat: "book", Manouvrier: "hammer", Mendiant: "staff",
  Ministre: "book", Moine: "cross", Musicien: "lute", Médecin: "flask", Nonne: "cross", Parfumeur: "flask", Peintre: "brush", Philosophe: "book",
  Poète: "feather", Précepteur: "book", Prêtre: "cross", Pétardier: "bomb", Ratier: "cage", Rebouteux: "flask", "Sage-femme": "flask", Servante: "purse",
  Soudard: "sword", Spadassin: "sword", Théologien: "book", Typographe: "book", Valet: "purse", Veneur: "bow", "Écrivain public": "feather",
};

const FEATHERED = new Set(["Spadassin", "Gentilhomme", "Chevalier", "Courtisan", "Soudard"]);
const CLERGY = new Set(["Moine", "Nonne", "Prêtre"]);

function attribute(kind: Attribute, cx: number, h: number): string {
  const ink = "#2d2416";
  const x = cx + 150;
  const y = h * 0.78;
  switch (kind) {
    case "sword":
      return line(cx + 40, h, cx + 205, h * 0.3, "#cfd6dc", 9) + line(cx + 170, h * 0.33, cx + 232, h * 0.4, "#b08a3a", 10) + line(cx + 201, h * 0.36, cx + 216, h * 0.24, "#4a2b1a", 12) + circle(cx + 219, h * 0.21, 10, "#b08a3a");
    case "dagger":
      return line(x - 10, y + 70, x + 30, y - 20, "#cfd6dc", 7) + line(x - 22, y + 50, x + 8, y + 64, "#b08a3a", 7) + line(x - 16, y + 62, x - 26, y + 86, "#4a2b1a", 9);
    case "bow":
      return `<path d="M${cx + 150},${h * 0.32} Q${cx + 250},${h * 0.62} ${cx + 150},${h * 0.95}" fill="none" stroke="#7a4a22" stroke-width="9"/>` + line(cx + 150, h * 0.32, cx + 150, h * 0.95, "#e8dcc0", 2);
    case "book":
      return `<g transform="rotate(-10 ${x} ${y})">${rect(x - 40, y - 10, 80, 100, "#6b2a22", ` stroke="${ink}" stroke-width="3"`)}${rect(x - 34, y - 4, 4, 88, "#d7b46a")}</g>`;
    case "feather":
      return `<path d="M${x + 30},${y - 120} C${x - 20},${y - 60} ${x - 30},${y} ${x - 20},${y + 60} C${x},${y} ${x + 20},${y - 60} ${x + 30},${y - 120}Z" fill="#f4efe2" stroke="${ink}" stroke-width="2"/>` + rect(x - 40, y + 50, 40, 46, "#2a2a3a");
    case "flask":
      return `<path d="M${x - 20},${y} h40 v30 l20,40 a12,12 0 0 1 -10,18 h-60 a12,12 0 0 1 -10,-18 l20,-40z" fill="#9fd7c8" opacity=".9" stroke="${ink}" stroke-width="3"/>`;
    case "cross":
      return rect(x - 6, y - 40, 12, 110, "#d7b46a") + rect(x - 30, y - 14, 60, 12, "#d7b46a");
    case "lute":
      return `<g transform="rotate(-30 ${x} ${y})">${ellipse(x, y + 40, 46, 56, "#a0622a")}${circle(x, y + 30, 12, "#3a2414")}${rect(x - 7, y - 110, 14, 120, "#6a3a1a")}</g>`;
    case "mask":
      return `<path d="M${x - 50},${y - 10} q50,-30 100,0 q-6,60 -50,64 q-44,-4 -50,-64z" fill="#f4efe2" stroke="${ink}" stroke-width="3"/>` + ellipse(x - 20, y + 10, 10, 6, ink) + ellipse(x + 20, y + 10, 10, 6, ink);
    case "hammer":
      return `<g transform="rotate(-25 ${x} ${y})">${rect(x - 6, y - 40, 12, 140, "#7a4a22")}${rect(x - 34, y - 60, 68, 30, "#6c7480")}</g>`;
    case "brush":
      return line(x - 30, y + 80, x + 30, y - 60, "#7a4a22", 8) + ellipse(x + 34, y - 70, 8, 16, "#b8423a") + `<ellipse cx="${x - 60}" cy="${y + 50}" rx="50" ry="34" fill="#c9b88a" stroke="${ink}" stroke-width="3"/>` + circle(x - 76, y + 42, 7, "#b8423a") + circle(x - 54, y + 34, 7, "#3a6aa0") + circle(x - 40, y + 54, 7, "#d7b46a");
    case "compass":
      return line(x, y - 60, x - 36, y + 80, "#b08a3a", 7) + line(x, y - 60, x + 36, y + 80, "#b08a3a", 7) + circle(x, y - 60, 10, "#b08a3a");
    case "staff":
      return line(x + 10, h * 0.25, x + 10, h, "#7a4a22", 10) + `<path d="M${x + 10},${h * 0.25} q-30,-10 -26,24" fill="none" stroke="#7a4a22" stroke-width="10"/>`;
    case "oar":
      return line(x - 30, h, x + 40, h * 0.3, "#7a4a22", 10) + `<path d="M${x + 40},${h * 0.3} l-14,-70 a18,18 0 0 1 34,6z" fill="#7a4a22"/>`;
    case "purse":
      return `<path d="M${x - 30},${y + 20} q30,-36 60,0 q16,60 -30,64 q-46,-4 -30,-64z" fill="#7a4a22" stroke="${ink}" stroke-width="3"/>` + circle(x, y + 10, 6, "#d7b46a") + circle(x + 30, y + 80, 12, "#d7b46a") + circle(x + 50, y + 70, 12, "#e6c873");
    case "star":
      return `<path d="M${x},${y - 60} l14,40 42,2 -34,26 12,40 -34,-24 -34,24 12,-40 -34,-26 42,-2z" fill="#e6c873"/>` + circle(x - 50, y + 60, 6, "#e6c873") + circle(x + 40, y + 70, 4, "#e6c873");
    case "fan":
      return `<path d="M${x},${y + 80} L${x - 70},${y - 10} A110,110 0 0 1 ${x + 60},${y - 30} Z" fill="#e8c9d6" stroke="${ink}" stroke-width="3"/>` + [0, 1, 2, 3, 4].map((i) => line(x, y + 80, x - 70 + i * 32, y - 20 - (i % 2) * 8, ink, 2)).join("");
    case "bomb":
      return circle(x, y + 30, 46, "#2a2a30") + rect(x - 10, y - 26, 20, 16, "#4a4a50") + `<path d="M${x},${y - 26} q14,-30 34,-26" stroke="#7a4a22" stroke-width="4" fill="none"/>` + circle(x + 36, y - 54, 9, "#ffb060");
    case "cage":
      return rect(x - 40, y - 20, 80, 100, "none", ` stroke="#6c7480" stroke-width="4"`) + [1, 2, 3].map((i) => line(x - 40 + i * 20, y - 20, x - 40 + i * 20, y + 80, "#6c7480", 3)).join("") + ellipse(x, y + 66, 18, 10, "#5a4a42");
    case "scissors":
      return line(x - 30, y + 70, x + 30, y - 50, "#cfd6dc", 7) + line(x + 30, y + 70, x - 30, y - 50, "#cfd6dc", 7) + circle(x - 34, y + 80, 14, "none", ` stroke="#b08a3a" stroke-width="6"`) + circle(x + 34, y + 80, 14, "none", ` stroke="#b08a3a" stroke-width="6"`);
  }
}

/**
 * Le portrait peint du personnage : tenue selon l'origine, attribut et chapeau
 * selon le métier, finitions choisies par le joueur. Cadre ovale doré (520 × 640).
 */
export function portraitSvg({ origin, job, sex = "H", look = {} }: { origin?: string; job?: string; sex?: "H" | "F"; look?: PortraitLook }): string {
  const w = 520;
  const h = 640;
  const cx = w / 2;
  const skin = PORTRAIT_SKINS[look.skin ?? 1] ?? PORTRAIT_SKINS[1];
  const hair = PORTRAIT_HAIRS[look.hair ?? 1] ?? PORTRAIT_HAIRS[1];
  const outfit = outfitOf(origin);
  const female = sex === "F";
  const id = `tdp${hash(`${origin}${job}${sex}`).toString(36)}`;
  const kind = job ? JOB_ATTRIBUTES[job] : undefined;
  let s = `<defs><radialGradient id="${id}" cx=".5" cy=".38" r=".7"><stop offset="0" stop-color="#4a5a3a"/><stop offset="1" stop-color="#1f2b22"/></radialGradient><clipPath id="${id}c"><ellipse cx="${cx}" cy="${h / 2}" rx="${w / 2 - 30}" ry="${h / 2 - 30}"/></clipPath></defs>`;
  s += `<g clip-path="url(#${id}c)">${rect(0, 0, w, h, `url(#${id})`)}`;
  s += rect(w * 0.06, h * 0.2, w * 0.26, h * 0.3, "#c9b88a") + `<path d="M${w * 0.06},${h * 0.42} q${w * 0.08},-30 ${w * 0.14},-10 t${w * 0.12},-6 v${h * 0.08} h${-w * 0.26}z" fill="#6c7a4a"/>` + rect(w * 0.06, h * 0.2, w * 0.26, h * 0.3, "none", ' stroke="#2d2416" stroke-width="6"');
  if (kind === "sword" || kind === "bow" || kind === "staff" || kind === "oar") s += attribute(kind, cx, h);
  // Cheveux longs derrière les épaules.
  if (female) s += `<path d="M${cx - 92},${h * 0.62} C${cx - 110},${h * 0.4} ${cx - 90},${h * 0.2} ${cx},${h * 0.2} C${cx + 90},${h * 0.2} ${cx + 110},${h * 0.4} ${cx + 92},${h * 0.62}Z" fill="${hair}"/>`;
  const clergy = job && CLERGY.has(job);
  const coat = clergy ? "#2a2420" : { noble: "#5a1f2a", bourgeois: "#1f2a3a", worker: "#6b5a3a", gueux: "#4a4238" }[outfit];
  s += `<path d="M${cx - 190},${h} C${cx - 180},${h * 0.74} ${cx - 110},${h * 0.66} ${cx},${h * 0.66} C${cx + 110},${h * 0.66} ${cx + 180},${h * 0.74} ${cx + 190},${h}Z" fill="${coat}"/>`;
  if (!clergy && outfit !== "gueux") for (let i = 0; i < 5; i++) s += circle(cx, h * 0.74 + i * 24, 5, outfit === "worker" ? "#8a7a5a" : "#d7b46a");
  if (outfit === "gueux") s += `<rect x="${cx - 120}" y="${h * 0.84}" width="38" height="30" fill="#6b5a3a" transform="rotate(-12 ${cx - 100} ${h * 0.86})"/><rect x="${cx + 70}" y="${h * 0.9}" width="30" height="26" fill="#3a3a2a" transform="rotate(8 ${cx + 85} ${h * 0.92})"/>`;
  s += rect(cx - 22, h * 0.56, 44, h * 0.12, skin);
  if (outfit === "noble" && !clergy) for (let k = 0; k < 18; k++) {
    const a = Math.PI * (k / 17);
    s += `<ellipse cx="${n(cx + 86 * Math.cos(a))}" cy="${n(h * 0.665 + 18 * Math.sin(a) - 6)}" rx="16" ry="14" fill="#f4efe2" stroke="#cfc6b0" stroke-width="2"/>`;
  }
  else if (clergy) s += `<path d="M${cx - 40},${h * 0.66} h80 v14 h-80z" fill="#f4efe2"/>`;
  else s += `<path d="M${cx - 60},${h * 0.66} L${cx},${h * 0.72} L${cx + 60},${h * 0.66} L${cx + 46},${h * 0.64} L${cx},${h * 0.68} L${cx - 46},${h * 0.64}Z" fill="#efe6d2"/>`;
  // Visage.
  s += ellipse(cx, h * 0.42, female ? 72 : 78, female ? 92 : 98, skin) + ellipse(cx - (female ? 72 : 80), h * 0.44, 12, 20, skin) + ellipse(cx + (female ? 72 : 80), h * 0.44, 12, 20, skin);
  s += `<path d="M${cx - 80},${h * 0.4} C${cx - 90},${h * 0.24} ${cx - 30},${h * 0.22} ${cx},${h * 0.24} C${cx + 40},${h * 0.2} ${cx + 92},${h * 0.26} ${cx + 80},${h * 0.4} C${cx + 70},${h * 0.33} ${cx + 30},${h * 0.3} ${cx},${h * 0.31} C${cx - 30},${h * 0.3} ${cx - 68},${h * 0.33} ${cx - 80},${h * 0.4}Z" fill="${hair}"/>`;
  for (const dx of [-30, 30]) {
    s += ellipse(cx + dx, h * 0.42, 11, 6, "#fff8ec") + circle(cx + dx + 2, h * 0.42, 5, "#3a2a1a");
    s += `<path d="M${cx + dx - 14},${h * 0.395} q14,-10 28,0" stroke="${hair}" stroke-width="${female ? 3 : 5}" fill="none" stroke-linecap="round"/>`;
    if (female) s += `<path d="M${cx + dx - 11},${h * 0.415} l-5,-4" stroke="#3a2a1a" stroke-width="2"/>`;
  }
  s += `<path d="M${cx - 4},${h * 0.43} q-10,34 2,40 q10,2 14,-4" stroke="#b5815e" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  if (!female) {
    s += `<path d="M${cx - 58},${h * 0.5} C${cx - 50},${h * 0.62} ${cx + 50},${h * 0.62} ${cx + 58},${h * 0.5} C${cx + 40},${h * 0.56} ${cx - 40},${h * 0.56} ${cx - 58},${h * 0.5}Z" fill="${hair}" opacity=".9"/>`;
    s += `<path d="M${cx - 34},${h * 0.505} q34,-14 68,0" stroke="${hair}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  } else s += ellipse(cx - 40, h * 0.48, 14, 8, "#e8907a") + ellipse(cx + 40, h * 0.48, 14, 8, "#e8907a");
  s += `<path d="M${cx - 22},${h * 0.52} q22,10 44,0" stroke="#8a4a3a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const mark = look.mark ?? 0;
  if (mark === 1) s += `<path d="M${cx + 38},${h * 0.36} l26,40" stroke="#a05a48" stroke-width="3" stroke-linecap="round"/>`;
  if (mark === 2) s += circle(cx - 36, h * 0.47, 3.5, "#3a2a1a");
  if (mark === 3) s += ellipse(cx + 30, h * 0.42, 16, 12, "#1d1a22") + line(cx - 70, h * 0.36, cx + 80, h * 0.44, "#1d1a22", 3);
  // Coiffe ou chapeau.
  if (clergy) s += `<path d="M${cx - 100},${h * 0.62} C${cx - 110},${h * 0.2} ${cx - 40},${h * 0.12} ${cx},${h * 0.12} C${cx + 40},${h * 0.12} ${cx + 110},${h * 0.2} ${cx + 100},${h * 0.62} L${cx + 82},${h * 0.62} C${cx + 90},${h * 0.32} ${cx + 50},${h * 0.24} ${cx},${h * 0.24} C${cx - 50},${h * 0.24} ${cx - 90},${h * 0.32} ${cx - 82},${h * 0.62}Z" fill="#2a2420"/>`;
  else if (job && FEATHERED.has(job)) s += `<path d="M${cx - 96},${h * 0.26} C${cx - 80},${h * 0.16} ${cx + 80},${h * 0.14} ${cx + 100},${h * 0.24} L${cx + 60},${h * 0.27} L${cx - 60},${h * 0.27}Z" fill="#1d1a22"/><path d="M${cx + 40},${h * 0.19} C${cx + 120},${h * 0.06} ${cx + 170},${h * 0.14} ${cx + 150},${h * 0.22} C${cx + 120},${h * 0.16} ${cx + 90},${h * 0.17} ${cx + 50},${h * 0.21}Z" fill="${outfit === "noble" ? "#f4efe2" : "#b8423a"}"/>`;
  else if (female && outfit !== "noble") s += `<path d="M${cx - 86},${h * 0.36} C${cx - 90},${h * 0.16} ${cx + 90},${h * 0.16} ${cx + 86},${h * 0.36} C${cx + 60},${h * 0.26} ${cx - 60},${h * 0.26} ${cx - 86},${h * 0.36}Z" fill="#efe6d2"/>`;
  else if (female) s += circle(cx - 60, h * 0.3, 6, "#f4efe2") + circle(cx - 30, h * 0.26, 6, "#f4efe2") + circle(cx, h * 0.25, 6, "#f4efe2") + circle(cx + 30, h * 0.26, 6, "#f4efe2") + circle(cx + 60, h * 0.3, 6, "#f4efe2");
  else if (outfit === "worker") s += ellipse(cx, h * 0.25, 130, 22, "#3b2f1e") + `<path d="M${cx - 70},${h * 0.25} C${cx - 70},${h * 0.12} ${cx + 70},${h * 0.12} ${cx + 70},${h * 0.25}Z" fill="#3b2f1e"/>` + rect(cx - 70, h * 0.22, 140, 10, "#7a3a2a");
  else if (outfit === "bourgeois") s += `<path d="M${cx - 90},${h * 0.26} C${cx - 90},${h * 0.14} ${cx + 90},${h * 0.14} ${cx + 90},${h * 0.26}Z" fill="#1d1a22"/>`;
  if (kind && kind !== "sword" && kind !== "bow" && kind !== "staff" && kind !== "oar") s += attribute(kind, cx, h);
  s += "</g>";
  s += `<ellipse cx="${cx}" cy="${h / 2}" rx="${w / 2 - 30}" ry="${h / 2 - 30}" fill="none" stroke="#b8913f" stroke-width="18"/>`;
  s += `<ellipse cx="${cx}" cy="${h / 2}" rx="${w / 2 - 20}" ry="${h / 2 - 20}" fill="none" stroke="#e6c873" stroke-width="3"/><ellipse cx="${cx}" cy="${h / 2}" rx="${w / 2 - 41}" ry="${h / 2 - 41}" fill="none" stroke="#6e5420" stroke-width="3"/>`;
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    s += circle(cx + (w / 2 - 30) * Math.cos(a), h / 2 + (h / 2 - 30) * Math.sin(a), 7, "#e6c873");
  }
  return svg(s, w, h, "xMidYMid meet");
}

// ---------------------------------------------------------------- vignettes gravées (épilogue)

/** Une petite gravure par âge : 0 berceau, 1 école, 2 rose, 3 épée (métier). */
export function vignetteSvg(age: number): string {
  const ink = "#2a1d12";
  let s = rect(3, 3, 114, 114, "#efe2c4", ` stroke="${ink}" stroke-width="2"`);
  for (let i = 0; i < 10; i++) s += line(8, 12 + i * 5, 112, 12 + i * 5, ink, 0.8);
  if (age === 0) s += `<path d="M30,70 q30,30 60,0 z" fill="${ink}"/><path d="M28,92 q32,-14 64,0" stroke="${ink}" stroke-width="3" fill="none"/>` + circle(46, 64, 8, "#efe2c4", ` stroke="${ink}" stroke-width="2"`);
  else if (age === 1) s += rect(30, 50, 60, 44, "#efe2c4", ` stroke="${ink}" stroke-width="2.5"`) + poly([[26, 50], [60, 26], [94, 50]], ink) + rect(54, 70, 12, 24, ink);
  else if (age === 2) {
    for (let k = 0; k < 5; k++) {
      const a = (k * 2 * Math.PI) / 5;
      s += circle(60 + 12 * Math.cos(a), 58 + 12 * Math.sin(a), 11, "#efe2c4", ` stroke="${ink}" stroke-width="2"`);
    }
    s += circle(60, 58, 7, ink) + `<path d="M60,74 v30 M60,90 q-12,-8 -18,0" stroke="${ink}" stroke-width="2.5" fill="none"/>`;
  } else s += line(36, 96, 88, 30, ink, 5) + line(36, 66, 64, 92, ink, 5) + circle(34, 98, 5, ink);
  return svg(s, 120, 120, "xMidYMid meet");
}
