import type { VampireAge, VampireClan, VampireDiscipline, VampirePredator, VampireSpread, VampireTrait } from "./types.ts";

/**
 * Le tutoriel « Crée ton vampire » de Martyna « Outstar » Zych, traduit par
 * Sébastien « Alceste » Mary (relecture Basile Petit et Jérôme Vivas-Burel).
 * Les pouvoirs, avantages et handicaps y sont des exemples : l'assistant
 * laisse toujours écrire autre chose. Les épitaphes sont de Joutes.
 */
export const VAMPIRE_CREDIT = "D'après « Crée ton vampire » de Martyna « Outstar » Zych, traduction Sébastien « Alceste » Mary.";

export const VAMPIRE_WANTS = [
  "Utiliser ta puissance physique pour affronter tes ennemis et protéger ce qui t'est important",
  "Faire profil bas, rôdant dans l'ombre de la société vampirique",
  "Rechercher, dénicher et étudier des savoirs cachés",
  "Gouverner, contrôler et commander autrui",
  "Séduire, captiver, tenter et tromper les autres",
];

export const THIN_BLOOD = "sang-clair";
export const CAITIFF = "caitiff";
export const BLOOD_SORCERY = "Sorcellerie du sang";

export const VAMPIRE_CLANS: VampireClan[] = [
  { id: "banu-haqim", name: "Banu Haqim", want: 0, text: "Juges capables de punir discrètement les péchés.", disciplines: ["Célérité", "Occultation", BLOOD_SORCERY], epitaph: "Tu rendais la justice en plein jour. Maintenant, les coupables t'entendent arriver trop tard." },
  { id: "brujah", name: "Brujah", want: 0, text: "Rebelles, s'opposant constamment au statu quo.", disciplines: ["Célérité", "Puissance", "Présence"], epitaph: "On t'a demandé de baisser la voix. Tu as gardé la colère, et l'éternité pour la dire." },
  { id: "gangrel", name: "Gangrel", want: 0, text: "Rôdeurs, « vivant » près de la nature et de leur Bête.", disciplines: ["Animalisme", "Force d'âme", "Protéisme"], epitaph: "La ville s'arrête là où tu commences. Même les chiens se taisent quand tu passes." },
  { id: "salubri", name: "Salubri", want: 1, text: "Guérisseurs à trois yeux et fugitifs parmi les immortels.", disciplines: ["Auspex", "Domination", "Force d'âme"], epitaph: "Tu soignes encore les autres. Personne n'a jamais demandé qui te poursuivait." },
  { id: THIN_BLOOD, name: "Sang Clair", want: 1, text: "Ni tout à fait vampire ni humain, enviés et méprisés par les autres vampires.", disciplines: [], epitaph: "Ton cœur bat parfois, par habitude. Les autres t'envient ce bruit et te le feront payer." },
  { id: "nosferatu", name: "Nosferatu", want: 1, text: "Fouineurs à l'apparence monstrueuse.", disciplines: ["Animalisme", "Occultation", "Puissance"], epitaph: "Tu ne te montres plus. Alors on parle devant toi, et tu retiens tout." },
  { id: CAITIFF, name: "Caitiff", want: 1, text: "Vampires sans clan.", disciplines: [], epitaph: "Aucun clan n'a voulu de ton nom. Il ne te reste qu'à le faire connaître." },
  { id: "hecata", name: "Hecata", want: 2, text: "Des nécromanciens fascinés par la mort et l'au-delà.", disciplines: ["Auspex", "Force d'âme", "Néant"], epitaph: "Les morts ont beaucoup à dire. Tu as fini par devenir la seule personne qui les écoute." },
  { id: "malkavien", name: "Malkavien", want: 2, text: "Oracles et prophètes, percevant plus que les autres.", disciplines: ["Auspex", "Domination", "Occultation"], epitaph: "Tu as vu cette nuit bien avant qu'elle n'arrive. Personne ne t'a cru, pas même toi." },
  { id: "tremere", name: "Tremere", want: 2, text: "Mages du sang, toujours en train d'étudier et de perfectionner leur art.", disciplines: ["Auspex", "Domination", BLOOD_SORCERY], epitaph: "Une vie n'aurait pas suffi pour tout lire. Tu en as payé une seconde avec la première." },
  { id: "lasombra", name: "Lasombra", want: 3, text: "Manipulateurs travaillant dans l'ombre.", disciplines: ["Domination", "Néant", "Puissance"], epitaph: "Les miroirs ne te rendent plus rien. Ton ombre, elle, obéit." },
  { id: "tzimisce", name: "Tzimisce", want: 3, text: "Propriétaires et hôtes, étroitement liés à leurs tanières.", disciplines: ["Animalisme", "Domination", "Protéisme"], epitaph: "Tu ne dors bien que dans ta terre. Ceux qui y entrent apprennent vite à qui elle appartient." },
  { id: "ventrue", name: "Ventrue", want: 3, text: "Souverains et sang bleu, qui visent toujours le trône.", disciplines: ["Domination", "Force d'âme", "Présence"], epitaph: "On t'a appris à diriger, puis à mourir. Tu n'as retenu que la première leçon." },
  { id: "sacerdoce", name: "Le Sacerdoce", want: 4, text: "Tentateurs et influenceurs, qui persuadent autrui d'enfreindre leurs propres règles.", disciplines: ["Occultation", "Présence", "Protéisme"], epitaph: "Tu n'as jamais forcé personne. Tu as seulement demandé ce qu'ils voulaient vraiment." },
  { id: "ravnos", name: "Ravnos", want: 4, text: "Nomades et escrocs, utilisant l'illusion et la tromperie.", disciplines: ["Animalisme", "Occultation", "Présence"], epitaph: "Tu ne dors jamais deux fois au même endroit. Le mensonge voyage mieux que toi." },
  { id: "toreador", name: "Toreador", want: 4, text: "Artistes obsédés par la beauté, ou séducteurs à la recherche d'un nouveau frisson.", disciplines: ["Auspex", "Célérité", "Présence"], epitaph: "Tu cherchais la beauté parfaite. Elle t'a trouvé, un soir, et elle avait soif." },
];

/** Clés de la fiche officielle. */
export const VAMPIRE_ATTRIBUTE_GROUPS: { name: string; items: [key: string, label: string][] }[] = [
  { name: "Physique", items: [["force", "Force"], ["dexterite", "Dextérité"], ["vigueur", "Vigueur"]] },
  { name: "Social", items: [["charisme", "Charisme"], ["manipulation", "Manipulation"], ["sang_froid", "Sang-froid"]] },
  { name: "Mental", items: [["intelligence", "Intelligence"], ["astuce", "Astuce"], ["resolution", "Résolution"]] },
];
export const VAMPIRE_ATTRIBUTE_QUOTAS: Record<number, number> = { 4: 1, 3: 3, 2: 4, 1: 1 };

export const VAMPIRE_SKILL_GROUPS: { name: string; items: [key: string, label: string][] }[] = [
  {
    name: "Physiques",
    items: [["armes_a_feu", "Armes à feu"], ["artisanat", "Artisanat"], ["athletisme", "Athlétisme"], ["bagarre", "Bagarre"], ["conduite", "Conduite"], ["furtivite", "Furtivité"], ["larcin", "Larcin"], ["melee", "Mêlée"], ["survie", "Survie"]],
  },
  {
    name: "Sociales",
    items: [["animaux", "Animaux"], ["commandement", "Commandement"], ["empathie", "Empathie"], ["etiquette", "Étiquette"], ["experience_rue", "Expérience de la rue"], ["intimidation", "Intimidation"], ["persuasion", "Persuasion"], ["representation", "Représentation"], ["subterfuge", "Subterfuge"]],
  },
  {
    name: "Mentales",
    items: [["erudition", "Érudition"], ["finances", "Finances"], ["investigation", "Investigation"], ["medecine", "Médecine"], ["occultisme", "Occultisme"], ["politique", "Politique"], ["sciences", "Sciences"], ["technologie", "Technologie"], ["vigilance", "Vigilance"]],
  },
];
/** Compétences qui donnent chacune une spécialité dès qu'on y a un point. */
export const SPECIALTY_SKILLS = ["artisanat", "erudition", "representation", "sciences"];

export const VAMPIRE_SPREADS: VampireSpread[] = [
  { id: "touche-a-tout", name: "Touche-à-tout", quotas: { 3: 1, 2: 8, 1: 10 } },
  { id: "equilibre", name: "Équilibré", quotas: { 3: 3, 2: 5, 1: 7 } },
  { id: "specialiste", name: "Spécialiste", quotas: { 4: 1, 3: 3, 2: 3, 1: 3 } },
];

export const VAMPIRE_AGES: VampireAge[] = [
  { id: "infant", name: "Infant", phrase: "C'est comme si c'était hier", generations: ["12e", "13e"], thinGenerations: ["14e", "15e", "16e"], bloodPotency: 1, xp: 0, merits: 0, flaws: 0, humanity: 0 },
  { id: "nouveau-ne", name: "Nouveau-né", phrase: "Ça fait quelque temps", generations: ["12e", "13e"], bloodPotency: 1, xp: 15, merits: 0, flaws: 0, humanity: 0 },
  { id: "ancillae", name: "Ancillae", phrase: "Je m'en souviens à peine", generations: ["10e", "11e"], bloodPotency: 2, xp: 35, merits: 2, flaws: 2, humanity: -1 },
];

export const VAMPIRE_PREDATOR_GROUPS = ["Brutalement et sans pitié", "Par des moyens sociaux", "En toute discrétion", "En évitant les mortels"];

const merit = (name: string, level: number, detail?: string) => ({ name, kind: "merit" as const, level, ...(detail ? { detail } : {}) });
const flaw = (name: string, level: number, detail?: string) => ({ name, kind: "flaw" as const, level, ...(detail ? { detail } : {}) });

export const VAMPIRE_PREDATORS: VampirePredator[] = [
  {
    id: "chat-de-gouttiere", name: "Chat de gouttière", text: "Tendre une embuscade dans l'obscurité", group: 0,
    specialties: [{ skill: "intimidation", name: "Braquage" }, { skill: "bagarre", name: "Lutte" }],
    disciplines: ["Célérité", "Puissance"], gains: [merit("Contacts", 3, "monde du crime")], humanity: -1,
  },
  {
    id: "extorqueur", name: "Extorqueur", text: "Forcer les gens à donner leur sang", group: 0,
    specialties: [{ skill: "intimidation", name: "Coercition" }, { skill: "larcin", name: "Sécurité" }],
    disciplines: ["Domination", "Puissance"], gains: [], splits: [{ kind: "merit", points: 3, between: ["Contacts", "Ressources"] }],
    flaws: [flaw("Ennemi", 2, "police"), flaw("Ennemi", 2, "victime")],
  },
  {
    id: "tueur-de-la-route", name: "Tueur de la route", text: "S'attaquer aux conducteurs isolés et aux auto-stoppeurs", group: 0,
    specialties: [{ skill: "survie", name: "La Route" }, { skill: "investigation", name: "Argot vampirique" }],
    disciplines: ["Force d'âme", "Protéisme"], gains: [merit("Troupeau", 2, "migrant"), flaw("Proie taboue", 1, "locaux")],
  },
  {
    id: "parasite", name: "Parasite", text: "Se nourrir sur ses amis et sa famille", group: 1,
    specialties: [{ skill: "persuasion", name: "Manipulation émotionnelle" }, { skill: "subterfuge", name: "Mensonge de couverture" }],
    disciplines: ["Domination", "Animalisme"], gains: [merit("Troupeau", 2), flaw("Parasite domestique", 1)],
  },
  {
    id: "consensualiste", name: "Consensualiste", text: "Ne se nourrir qu'avec consentement", group: 1,
    specialties: [{ skill: "medecine", name: "Phlébotomie" }, { skill: "persuasion", name: "Victimes" }],
    disciplines: ["Auspex", "Force d'âme"], gains: [flaw("Brèche de Mascarade", 1), flaw("Proie taboue", 1, "non-consentante")], humanity: 1,
  },
  {
    id: "osiris", name: "Osiris", text: "Se nourrir sur ses fidèles", group: 1,
    specialties: [{ skill: "occultisme", name: "Tradition", ask: true }, { skill: "representation", name: "Au choix", ask: true }],
    disciplines: [BLOOD_SORCERY, "Présence"], gains: [],
    splits: [{ kind: "merit", points: 3, between: ["Renommée", "Troupeau"] }, { kind: "flaw", points: 2, between: ["Ennemi", "Mythes et légendes"] }],
  },
  {
    id: "reine-de-la-nuit", name: "Reine de la nuit", text: "Se nourrir au sein de ta « scène »", group: 1,
    specialties: [{ skill: "etiquette", name: "Scène", ask: true }, { skill: "commandement", name: "Scène", ask: true }, { skill: "experience_rue", name: "Scène", ask: true }],
    disciplines: ["Domination", "Puissance"], gains: [merit("Renommée", 1), merit("Contacts", 1)],
    flaws: [flaw("Mal-aimé", 1), flaw("Exclusion de proie", 1, "une autre scène")],
  },
  {
    id: "succube", name: "Succube", text: "Séduire et se nourrir", group: 1,
    specialties: [{ skill: "persuasion", name: "Séduction" }, { skill: "subterfuge", name: "Séduction" }],
    disciplines: ["Force d'âme", "Présence"], gains: [merit("Beau", 2)],
    flaws: [flaw("Ennemi", 1, "amant éconduit"), flaw("Ennemi", 1, "partenaire jaloux")],
  },
  {
    id: "marchand-de-sable", name: "Marchand de sable", text: "Se nourrir sur les dormeurs", group: 2,
    specialties: [{ skill: "medecine", name: "Anesthésiants" }, { skill: "furtivite", name: "Effraction" }],
    disciplines: ["Auspex", "Occultation"], gains: [merit("Ressources", 1)],
  },
  {
    id: "pilleur-de-tombe", name: "Pilleur de tombe", text: "Se nourrir sur des cadavres", group: 2,
    specialties: [{ skill: "occultisme", name: "Rituels funéraires" }, { skill: "medecine", name: "Cadavres" }],
    disciplines: ["Force d'âme", "Néant"], gains: [merit("Estomac de fer", 3), merit("Refuge", 1), flaw("Prédateur indéniable", 2)],
  },
  {
    id: "biberonneur", name: "Biberonneur", text: "Boire des poches de sang", group: 3,
    specialties: [{ skill: "larcin", name: "Crochetage" }, { skill: "experience_rue", name: "Marché noir" }],
    disciplines: ["Occultation", "Néant", BLOOD_SORCERY], gains: [merit("Estomac de fer", 3), flaw("Ennemi", 2)], bannedClans: ["ventrue"],
  },
  {
    id: "lamproie", name: "Lamproie", text: "Se nourrir sur d'autres vampires", group: 3,
    specialties: [{ skill: "bagarre", name: "Descendants" }, { skill: "furtivite", name: "Descendants" }],
    disciplines: ["Célérité", "Protéisme"], gains: [flaw("Exclusion de proie", 2, "mortels")],
    flaws: [flaw("Diableriste", 2), flaw("Haï", 2)], humanity: -1, bloodPotency: 1,
  },
  {
    id: "fermier", name: "Fermier", text: "Se nourrir sur des animaux", group: 3,
    specialties: [{ skill: "animaux", name: "Un animal", ask: true }, { skill: "survie", name: "Chasse" }],
    disciplines: ["Animalisme", "Protéisme"], gains: [flaw("Végane", 2)], humanity: 1, bannedClans: ["ventrue"],
  },
];
/** La prédation ne donne la Sorcellerie du sang qu'à ces clans. */
export const SORCERY_CLANS = ["banu-haqim", "tremere"];

const p = (name: string, level: number, text: string, needs?: { discipline: string; level: number }) => ({ name, level, text, ...(needs ? { needs } : {}) });
export const VAMPIRE_DISCIPLINES: VampireDiscipline[] = [
  { name: "Animalisme", powers: [p("Lier le famulus", 1, "Se lier à un compagnon animal"), p("Sentir la Bête", 1, "Sentir l'hostilité et des traits surnaturels"), p("Murmures sauvages", 2, "Communiquer avec les animaux")] },
  { name: "Auspex", powers: [p("Sens accrus", 1, "Ajoute l'Auspex aux jets de perception"), p("Sentir l'invisible", 1, "Sentir les activités surnaturelles"), p("Prémonition", 2, "Recevoir des visions de l'avenir")] },
  { name: "Célérité", powers: [p("Grâce féline", 1, "Réussite automatique aux jets pour garder l'équilibre"), p("Réflexes rapides", 1, "Réactions plus rapides et action mineure gratuite"), p("Rapidité", 2, "Ajoute la Célérité aux jets de défense et de Dextérité")] },
  { name: "Domination", powers: [p("Brouillage mémoriel", 1, "Faire oublier les dernières minutes à quelqu'un"), p("Contrainte", 1, "Donner un ordre court avec un effet immédiat"), p("Hypnose", 2, "Imposer des ordres plus complexes")] },
  { name: "Force d'âme", powers: [p("Résilience", 1, "Ajoute la Force d'âme au maximum de Santé"), p("Esprit résolu", 1, "Se défendre contre la manipulation mentale"), p("Résistance", 2, "Réduit les dégâts physiques superficiels subis")] },
  { name: "Néant", powers: [p("Vision du Néant", 1, "Voir dans le noir et voir les spectres proches"), p("Cape de ténèbres", 1, "Bonus à la furtivité et à l'intimidation contre les mortels"), p("Bras d'Ahriman", 2, "Crée des bras d'ombre", { discipline: "Puissance", level: 2 })] },
  { name: "Occultation", powers: [p("Manteau d'ombre", 1, "Se rendre invisible en restant immobile"), p("Silence de la mort", 1, "Annule les sons produits par l'utilisateur"), p("Passage invisible", 2, "Se déplacer en étant invisible")] },
  { name: "Présence", powers: [p("Révérence", 1, "Attirer l'attention et éblouir les gens autour"), p("Intimider", 1, "Ajoute Présence aux jets d'intimidation"), p("Baiser persistant", 2, "Bonus social contre une victime de baiser")] },
  { name: "Protéisme", powers: [p("Yeux de la Bête", 1, "Voir parfaitement dans le noir"), p("Poids plume", 1, "Annule le poids de l'utilisateur"), p("Armes bestiales", 2, "Allonge les ongles en serres mortelles")] },
  { name: "Puissance", powers: [p("Corps létal", 1, "Dégâts aggravés aux mortels à mains nues"), p("Bond surhumain", 1, "Sauter plus loin et plus haut que la normale"), p("Prouesse", 2, "Ajoute Puissance aux dégâts et aux tours de force")] },
  { name: BLOOD_SORCERY, powers: [p("Vitae corrosive", 1, "Rend le sang extrêmement corrosif"), p("Goût du sang", 1, "Obtenir des informations en goûtant du sang"), p("Éteindre la vitae", 2, "Augmenter la Soif d'un autre Descendant")] },
];
/** Un rituel gratuit pour qui pratique la Sorcellerie du sang. */
export const VAMPIRE_RITUALS: { name: string; text: string }[] = [
  { name: "Chemin du sang", text: "Donne des informations sur la génération, le nom et le sire" },
  { name: "Pierre de sang", text: "Crée des pierres de sang que l'on peut suivre à la trace" },
  { name: "Réveil avec la fraîcheur du soir", text: "Réveille l'utilisateur en cas de danger durant le jour" },
];

export const VAMPIRE_TOUCHSTONES = [
  "Mon conjoint ou ma conjointe, toujours en vie",
  "Quelqu'un qui ressemble à une personne que je connaissais",
  "Un proche de l'une de mes victimes",
  "Une amitié ou une inimitié d'une vie antérieure",
  "Quelqu'un que je considère comme vertueux",
  "Quelqu'un qui incarne les qualités que je recherche",
  "Quelqu'un qui garde ce à quoi je tiens",
  "Quelqu'un qui me rappelle le mortel que j'étais",
  "Quelqu'un qui fait partie de ma routine nocturne",
  "Un chasseur sur mes traces (mode difficile)",
];
export const VAMPIRE_CONVICTIONS = [
  "Tuer est acceptable en combat équitable",
  "Tuer est acceptable en cas de légitime défense",
  "Protéger les innocents du mal par tous les moyens",
  "Les menteurs méritent d'être punis",
  "Personne ne peut me contrôler",
  "La recherche du pouvoir justifie tout",
  "Œil pour œil",
  "La quête de la connaissance justifie tous les moyens",
  "Ne jamais refuser un nouveau frisson",
  "Personne n'aime les balances",
  "Toujours tenir ses promesses",
  "Toujours obéir à l'autorité",
  "Rien ne doit se mettre en travers du véritable amour",
];

export const VAMPIRE_TRAIT_CATEGORIES = ["Apparence", "Refuge", "Ressources", "Se nourrir", "Descendants", "Vivre avec son temps", "Mythique", "Masque", "Linguistique", "Mortels"];
/** Points à placer avant ce que l'âge ajoute, et prix d'un point d'avantage en expérience. */
export const MERIT_POINTS = 7;
export const FLAW_POINTS = 2;

const up = (id: string, category: number, name: string, range: [number, number], text: string, more: Partial<VampireTrait> = {}): VampireTrait => ({ id, category, name, kind: "merit", range, text, ...more });
const down = (id: string, category: number, name: string, range: [number, number], text: string, more: Partial<VampireTrait> = {}): VampireTrait => ({ id, category, name, kind: "flaw", range, text, ...more });
const LOOKS = ["beau", "splendide", "laid", "repoussant"];
export const VAMPIRE_TRAITS: VampireTrait[] = [
  up("beau", 0, "Beau", [2, 2], "+1 dé aux jets Sociaux", { excludes: LOOKS }),
  up("splendide", 0, "Splendide", [4, 4], "+2 dés aux jets Sociaux", { excludes: LOOKS }),
  down("laid", 0, "Laid", [1, 1], "−1 dé aux jets Sociaux", { excludes: LOOKS }),
  down("repoussant", 0, "Repoussant", [2, 2], "−2 dés aux jets Sociaux", { excludes: LOOKS }),
  up("refuge", 1, "Refuge", [1, 3], "Lieu sûr", { excludes: ["pas-de-refuge"] }),
  up("armurerie", 1, "Armurerie dissimulée", [1, 1], "Armes en plus", { needs: "refuge" }),
  up("veilleurs", 1, "Veilleurs", [1, 1], "Vigiles mortels", { needs: "refuge" }),
  up("luxueux", 1, "Luxueux", [1, 1], "+2 dés aux jets sociaux à l'intérieur", { needs: "refuge" }),
  down("pas-de-refuge", 1, "Pas de Refuge", [1, 1], "Pas de lieu sûr où se reposer", { excludes: ["refuge", "armurerie", "veilleurs", "luxueux", "hante", "compromis"] }),
  down("hante", 1, "Hanté", [1, 1], "Présence fantomatique", { needs: "refuge" }),
  down("compromis", 1, "Compromis", [2, 2], "Sur une liste de surveillance", { needs: "refuge" }),
  up("ressources", 2, "Ressources", [1, 5], "Revenus financiers", { excludes: ["indigent"] }),
  down("indigent", 2, "Indigent", [1, 1], "Pas d'argent, pas de travail", { excludes: ["ressources"] }),
  up("traqueur-sanguin", 3, "Traqueur sanguin", [1, 1], "Capable de renifler les Résonances dans le sang des mortels"),
  up("estomac-de-fer", 3, "Estomac de fer", [3, 3], "Capable de consommer du sang rance ou en poche"),
  down("proie-taboue", 3, "Proie taboue", [1, 1], "Incapable de se nourrir sur un certain type de proies", { ask: true }),
  down("soif-du-mathusalem", 3, "Soif du mathusalem", [1, 1], "Incapable d'étancher pleinement sa Soif sur des mortels"),
  down("fermier", 3, "Fermier", [2, 2], "Dépenser 2 points de Volonté pour se nourrir de sang non animal"),
  down("organophage", 3, "Organophage", [2, 2], "La Soif ne peut être assouvie qu'en consommant de la chair et des organes humains"),
  up("mawla", 4, "Mawla", [1, 5], "Un mentor vampire", { ask: true }),
  up("statut", 4, "Statut", [1, 5], "Réputation dans une Faction", { ask: true }),
  down("adversaire", 4, "Adversaire", [1, 5], "Un ennemi vampire", { ask: true }),
  down("suspect", 4, "Suspect", [1, 1], "Mauvaise réputation, −2 dés aux tests sociaux avec la Faction offensée", { ask: true }),
  down("hai", 4, "Haï", [2, 2], "Méprisé par une Faction", { ask: true }),
  down("vestige", 5, "Vestige du passé", [1, 1], "Opinions dépassées"),
  down("archaique", 5, "Archaïque", [2, 2], "Compétence Technologie à 0"),
  up("manducation", 6, "Manducation", [2, 2], "Peut manger de la nourriture"),
  down("fleau-mythique", 6, "Fléau mythique", [1, 1], "Subir des dégâts en touchant un objet spécifique (argent, croix, ail…)", { ask: true }),
  down("obstacle-mythique", 6, "Obstacle mythique", [1, 1], "Dépenser de la Volonté pour passer devant une chose spécifique", { ask: true }),
  down("stigmates", 6, "Stigmates", [1, 1], "Saigne des mains, des pieds et du front quand sa Soif est à 4"),
  down("empalement-fatal", 6, "Empalement fatal", [2, 2], "Rencontrer la mort finale lors d'un empalement"),
  up("masque", 7, "Masque", [1, 2], "Une fausse identité", { ask: true }),
  down("repute-mort", 7, "Réputé mort", [1, 1], "Connu pour être mort"),
  down("connu-des-services", 7, "Connu des services", [2, 2], "Connu pour être un vampire dans des bases gouvernementales ou d'organisations"),
  up("linguistique", 8, "Linguistique", [1, 5], "Chaque point : une langue autre que la maternelle et celle du domaine", { ask: true, excludes: ["illettre"] }),
  down("illettre", 8, "Illettré", [1, 1], "Ne sait ni lire ni écrire", { excludes: ["linguistique"] }),
  up("servants", 9, "Servants", [1, 3], "Serviteur mortel loyal", { ask: true }),
  up("allies", 9, "Alliés", [1, 6], "Groupe de soutien mortel ; chaque point : Efficacité ou Fiabilité", { ask: true }),
  up("contacts", 9, "Contacts", [1, 3], "Des mortels qui fournissent des informations, des objets ou d'autres choses de valeur", { ask: true }),
  up("troupeau", 9, "Troupeau", [1, 5], "Un groupe de mortels sur lequel se nourrir sans inquiétude, moins loyaux que les Servants", { excludes: ["predateur-indeniable"] }),
  down("harceleur", 9, "Harceleur", [1, 1], "Adepte mortel indésirable"),
  down("ennemi", 9, "Ennemi", [1, 5], "L'opposé des Alliés", { ask: true }),
  down("predateur-indeniable", 9, "Prédateur indéniable", [2, 2], "Effraie les mortels autour de lui, ne peut pas maintenir un Troupeau", { excludes: ["troupeau"] }),
];
