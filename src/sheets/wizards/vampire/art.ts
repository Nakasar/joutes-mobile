/**
 * Les décors de l'assistant Vampire, dessinés par le code : seize emblèmes de
 * clan originaux, la ville de nuit, la ruelle, le salon et les portraits.
 * Aucun logo ni dessin de l'éditeur. Chaînes SVG sans texte du joueur.
 */
export const VAMPIRE_EMBLEMS: Record<string, string> = {
  "banu-haqim": "<path d='M32 8v46M22 56h20M12 20h40'/><path d='M12 20l-7 16h14zM52 20l-7 16h14z'/><path d='M5 36a7 6 0 0 0 14 0M45 36a7 6 0 0 0 14 0'/><path d='M32 26l4 8-4 18-4-18z' fill='currentColor'/>",
  "brujah": "<rect x='6' y='26' width='20' height='12' rx='6'/><rect x='38' y='26' width='20' height='12' rx='6'/><path d='M22 32h6M36 32h6M30 14l2 9M42 13l-5 9M20 15l6 8M34 50l-2-9M22 51l5-9M44 49l-6-8'/>",
  "gangrel": "<ellipse cx='32' cy='43' rx='13' ry='11' fill='currentColor'/><ellipse cx='13' cy='30' rx='5' ry='7' transform='rotate(-20 13 30)'/><ellipse cx='25' cy='19' rx='5' ry='8'/><ellipse cx='39' cy='19' rx='5' ry='8'/><ellipse cx='51' cy='30' rx='5' ry='7' transform='rotate(20 51 30)'/><path d='M11 20l-2-7M25 8V3M39 8V3M53 20l2-7'/>",
  "salubri": "<path d='M6 34c12-18 40-18 52 0-12 16-40 16-52 0z'/><circle cx='32' cy='33' r='8'/><circle cx='32' cy='33' r='3' fill='currentColor'/><path d='M32 14V5M18 17l-5-8M46 17l5-8M32 52v7'/>",
  "sang-clair": "<path d='M32 6c10 16 17 24 17 34a17 17 0 0 1-34 0c0-10 7-18 17-34z'/><path d='M15 40c6-4 11 4 17 0s11 4 17 0a17 17 0 0 1-34 0z' fill='currentColor'/>",
  "nosferatu": "<circle cx='32' cy='32' r='25'/><circle cx='32' cy='32' r='19'/><path d='M20 18v28M28 14v36M36 14v36M44 18v28'/><path d='M19 31l9 3-8 3zM45 31l-9 3 8 3z' fill='currentColor'/>",
  "caitiff": "<circle cx='32' cy='32' r='25' stroke-dasharray='9 7'/><path d='M22 22l20 20M42 22L22 42'/>",
  "hecata": "<path d='M17 30a15 15 0 1 1 30 0c0 6-3 8-5 10v7H22v-7c-2-2-5-4-5-10z'/><circle cx='26' cy='30' r='4' fill='currentColor'/><circle cx='38' cy='30' r='4' fill='currentColor'/><path d='M32 36l-2 4h4zM28 47v-4M32 47v-4M36 47v-4M14 56h36'/>",
  "malkavien": "<path d='M32 5l19 11v26L32 59 13 42V16z'/><path d='M34 28L32 5M34 28l17-12M34 28l17 14M34 28l-2 31M34 28L13 42M34 28L13 16M42 22l3 13M22 21l1 14 10 9'/>",
  "tremere": "<circle cx='32' cy='32' r='26'/><path d='M32 6l22 39H10z'/><path d='M32 24c5 7 8 10 8 15a8 8 0 0 1-16 0c0-5 3-8 8-15z' fill='currentColor'/>",
  "lasombra": "<circle cx='32' cy='30' r='15' fill='currentColor'/><path d='M32 3v7M51 11l-5 5M59 30h-7M13 11l5 5M5 30h7M6 48c5-5 9-5 13 0s9 5 13 0 9-5 13 0 9 5 13 0M12 57c4-4 7-4 10 0s7 4 10 0 7-4 10 0 7 4 10 0'/>",
  "tzimisce": "<path d='M12 57V25h-3V13h6v5h5v-5h6v12h-2v8h16v-8h-2V13h6v5h5v-5h6v12h-3v32z'/><path d='M26 57V46a6 6 0 0 1 12 0v11z' fill='currentColor'/><path d='M18 32v7M46 32v7'/>",
  "ventrue": "<path d='M9 46L5 19l15 12L32 9l12 22 15-12-4 27z'/><path d='M9 54h46'/><path d='M32 28l5 7-5 7-5-7z' fill='currentColor'/>",
  "sacerdoce": "<path d='M44 14c-4-7-18-8-23 0-5 9 4 14 12 17s14 7 10 15c-5 9-21 8-26 0'/><path d='M44 14c5 0 10 2 12 6-5 3-11 1-12-6z' fill='currentColor'/><path d='M56 20l5 3M56 20l4 6'/>",
  "ravnos": "<path d='M10 15l22-5 9 40-22 5z'/><path d='M35 12l19 7-13 39-9-3'/><path d='M26 24c5 5 7 7 6 11-1 3-5 4-8 1-1 4-6 4-8 1s0-7 4-10z' transform='translate(3 1)' fill='currentColor'/>",
  "toreador": "<path d='M32 36c-11 0-17-7-16-18 5 1 8 3 10 6 0-6 2-11 6-15 4 4 6 9 6 15 2-3 5-5 10-6 1 11-5 18-16 18z'/><path d='M26 24c0 6 3 9 6 12 3-3 6-6 6-12' /><path d='M32 36v23M32 50c-6 0-10-3-12-8 7-1 11 2 12 8zM32 54c5 0 9-2 11-7-6-1-10 2-11 7z'/><circle cx='32' cy='20' r='3' fill='currentColor'/>",
};

const HOT = "#ff6b7d";

export function emblemSvg(clan: string): string {
  return `<svg aria-hidden="true" viewBox="0 0 64 64" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${VAMPIRE_EMBLEMS[clan] ?? ""}</svg>`;
}

/** Générateur reproductible : la même ville à chaque affichage. */
function seeded(seed: number) {
  let state = seed * 7919 + 17;
  const next = () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
  return { next, int: (min: number, max: number) => Math.floor(min + next() * (max - min + 1)), between: (min: number, max: number) => min + next() * (max - min) };
}

const W = 1440;
const H = 900;

/** Trois rangs d'immeubles, de clochers et de cheminées, avec leurs fenêtres allumées. */
function skyline(seed: number): string {
  const random = seeded(seed);
  const rows: [color: string, height: number, lit: number][] = [["#2b0a15", 0.52, 0], ["#1a070e", 0.4, 0.1], ["#0c0407", 0.27, 0.16]];
  return rows
    .map(([color, height, lit]) => {
      let walls = "";
      let windows = "";
      for (let x = -20; x < W + 20; ) {
        const w = random.int(44, 110);
        const top = Math.round(H - H * height * random.between(0.55, 1));
        const shape = random.next();
        if (shape < 0.22) walls += `M${x} ${H}V${top}l${w / 2} -${Math.round(w * 0.9)}l${w / 2} ${Math.round(w * 0.9)}V${H}z`;
        else if (shape < 0.4) walls += `M${x} ${H}V${top}h${Math.round(w * 0.3)}v-26h${Math.round(w * 0.4)}v26H${x + w}V${H}zM${x + w / 2} ${top - 26}v-34h2v34z`;
        else walls += `M${x} ${H}V${top}h${w}V${H}z`;
        if (lit) for (let y = top + 14; y < H - 10; y += 20) for (let wx = x + 9; wx < x + w - 10; wx += 14) if (random.next() < lit) windows += `M${wx} ${y}h5v8h-5z`;
        x += w + random.int(-6, 5);
      }
      return `<path d="${walls}" fill="${color}"/>${windows ? `<path d="${windows}" fill="#e9a24f" opacity=".6"/>` : ""}`;
    })
    .join("");
}

type Moon = [x: number, y: number, r: number];

function moonSvg([x, y, r]: Moon): string {
  return `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="url(#vw-glow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#vw-moon)"/><g fill="#a83a3c" opacity=".35"><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.2}"/><circle cx="${x + r * 0.35}" cy="${y + r * 0.3}" r="${r * 0.14}"/><circle cx="${x + r * 0.1}" cy="${y - r * 0.5}" r="${r * 0.1}"/></g>`;
}

const frame = (body: string) => `<svg aria-hidden="true" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

function city(moon: Moon, seed: number, extra = "", sky = ["#12060c", "#3a0a18", "#6d1226"]): string {
  return frame(
    `<defs><linearGradient id="vw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient><radialGradient id="vw-moon"><stop offset="0" stop-color="#f6c9b4"/><stop offset=".75" stop-color="#d9705f"/><stop offset="1" stop-color="#b93a3f"/></radialGradient><radialGradient id="vw-glow"><stop offset="0" stop-color="#e2505a" stop-opacity=".5"/><stop offset="1" stop-color="#e2505a" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vw-sky)"/>${moonSvg(moon)}${skyline(seed)}${extra}`,
  );
}

/** Une ruelle sous la pluie, un réverbère, une proie. */
function alley(): string {
  const random = seeded(5);
  let rain = "";
  for (let i = 0; i < 150; i++) rain += `M${random.int(0, W)} ${random.int(0, H)}l-4 ${random.int(18, 34)}`;
  let bricks = "";
  for (let y = 20; y < H; y += 26) bricks += `M${random.int(0, 260)} ${y}h${random.int(20, 60)}M${random.int(1180, W)} ${y}h${random.int(20, 60)}`;
  return frame(
    `<defs><linearGradient id="vw-alley" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b0a15"/><stop offset="1" stop-color="#8c2a2c"/></linearGradient><radialGradient id="vw-lamp"><stop offset="0" stop-color="#ffcf87" stop-opacity=".9"/><stop offset="1" stop-color="#ffcf87" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vw-alley)"/><path d="M0 0H470L600 560 380 ${H}H0zM${W} 0H980L850 560 1060 ${H}H${W}z" fill="#14070c"/><path d="M380 ${H}L600 560H850L1060 ${H}z" fill="#260c14"/><path d="${bricks}" stroke="#2c101a" stroke-width="3"/><path d="M900 250h60v70h-60z" fill="none" stroke="#e9a24f" stroke-width="4"/><circle cx="800" cy="300" r="190" fill="url(#vw-lamp)"/><path d="M796 300V610h8V300zM782 280h36l-8 34h-20z" fill="#0a0305"/><path d="M700 470q20-26 40 0l10 60-6 100h-14l-10-60-10 60h-14l-6-100z" fill="#080204"/><circle cx="720" cy="452" r="15" fill="#080204"/><path d="M690 640L560 ${H}H740L744 640z" fill="#050102" opacity=".7"/><path d="${rain}" stroke="#ffb9a8" stroke-width="1.2" opacity=".28"/>`,
  );
}

const VEINS =
  '<g fill="none" stroke="#c71f3b" stroke-linecap="round" opacity=".55"><path d="M720 900C700 700 560 640 420 560S180 420 60 200" stroke-width="16"/><path d="M720 900C740 640 700 520 720 60" stroke-width="16"/><path d="M720 900C760 700 900 640 1040 560S1290 400 1400 180" stroke-width="16"/><path d="M420 560C300 580 180 600 20 560M560 640C480 700 380 740 200 760M1040 560C1160 590 1300 610 1430 560M900 640C980 710 1100 750 1260 770M712 360C640 320 600 240 590 120M714 300C790 260 830 200 850 90" stroke-width="7"/></g>';

/** Un salon ancien : hautes fenêtres, lustre. */
function salon(): string {
  const panes = [80, 390, 900, 1210]
    .map((x) => `<path d="M${x} 640V210a80 80 0 0 1 160 0V640z" fill="#5b1022"/><path d="M${x + 80} 130V640M${x} 330H${x + 160}M${x} 480H${x + 160}" stroke="#1a080f" stroke-width="7"/>`)
    .join("");
  return frame(
    `<path d="M0 0H1440V900H0z" fill="#1a080f"/><path d="M0 640H1440V900H0z" fill="#0d0407"/>${panes}<circle cx="720" cy="190" r="260" fill="#ffcf87" opacity=".09"/><path d="M720 0V120M620 170q100 60 200 0M650 150v24M720 158v30M790 150v24" stroke="#d6a55a" stroke-width="5" fill="none"/><g fill="#ffdf9e"><circle cx="620" cy="160" r="6"/><circle cx="820" cy="160" r="6"/><circle cx="650" cy="142" r="6"/><circle cx="790" cy="142" r="6"/></g>`,
  );
}

function person(x: number, y: number, scale: number, clan?: string): string {
  const emblem = clan && VAMPIRE_EMBLEMS[clan] ? `<g transform="translate(-22 118) scale(.7)" fill="none" stroke="${HOT}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="color:${HOT}">${VAMPIRE_EMBLEMS[clan]}</g>` : "";
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-22 78C-60 92-104 96-116 150-126 210-128 300-134 380H134C128 300 126 210 116 150 104 96 60 92 22 78L48 40 34 96 0 118-34 96-48 40z" fill="#070204"/><path d="M-19 58V88L0 112 19 88V58z" fill="#b8958a"/><path d="M-19 64Q0 84 19 64V76Q0 94-19 76z" fill="#8d6a62"/><path d="M-34 96L-48 40-22 78M34 96L48 40 22 78" stroke="#8c1730" stroke-width="3" fill="none"/><path d="M-33 20C-36-24-20-44 2-44 28-44 38-20 34 20 31 48 14 70 0 70S-30 50-33 20z" fill="#d8b9ab"/><path d="M-38 22C-46-34-20-62 6-60 36-58 46-22 38 26 34 6 28-10 14-20-6-8-28-8-34 0z" fill="#120609"/><path d="M-20 18l12 2M8 20l12-2" stroke="#3a0d16" stroke-width="3" stroke-linecap="round"/><circle cx="-13" cy="23" r="2.6" fill="#b3122d"/><circle cx="14" cy="23" r="2.6" fill="#b3122d"/><path d="M-8 49q8 5 17 0" stroke="#7a1526" stroke-width="3" fill="none"/><path d="M-4 51l1.6 6 1.8-5M6 52l1.6 5 1.6-6" fill="#fff"/>${emblem}</g>`;
}

const cache = new Map<string, string>();

/** Le décor d'une étape de l'assistant ; le clan ne sert qu'à l'épilogue. */
export function vampireSceneSvg(step: string, clan?: string): string {
  const key = step === "sheet" ? `${step}:${clan ?? ""}` : step;
  const known = cache.get(key);
  if (known) return known;
  const svg =
    step === "predation" ? alley()
    : step === "traits" ? salon()
    : step === "disciplines" ? city([1190, 190, 120], 4, VEINS, ["#0b0407", "#24070f", "#4d0d1d"])
    : step === "attributes" ? city([1240, 220, 120], 8, person(1235, 250, 1.75))
    : step === "skills" ? city([1300, 170, 90], 12)
    : step === "embrace" ? city([720, 250, 190], 17, "", ["#0b0407", "#3a0a18", "#8c2a2c"])
    : step === "identity" ? city([260, 230, 130], 9)
    : step === "touchstones" ? city([1120, 330, 210], 14, "", ["#1a0a14", "#6b1f24", "#d0703a"])
    : step === "sheet" ? city([330, 270, 190], 21, person(330, 300, 2.1, clan), ["#12060c", "#4d0f1f", "#c2512f"])
    : city([1130, 250, 170], 3);
  cache.set(key, svg);
  return svg;
}
