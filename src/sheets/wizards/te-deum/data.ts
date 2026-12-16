// Copie de joutes-app `lib/sheets/wizards/te-deum/data.ts` : l'assistant de création Te Deum, pour
// le dérouler sans le serveur. À garder identique à l'original.

import type { TeDeumData } from "./types.ts";

/**
 * Les données de création de Te Deum pour un massacre : origines, questionnaires
 * des trois âges, métiers, compétences avec leur description et leur trousseau.
 * Reprises des scripts de Theo Lognoz (2021), avec les erreurs corrigées
 * (descriptions décalées, métier mal écrit, Astrologue sans Astrologie) :
 * `engine.test.ts` revérifie la cohérence à chaque test.
 */
export const TE_DEUM_DATA: TeDeumData = {
 "source": "Scripts de création de Theo Lognoz (2021), corrigés pour Joutes",
 "stats": [
  "Savoir",
  "Sensibilité",
  "Entregent",
  "Complexion",
  "Puissance",
  "Adresse"
 ],
 "statLevels": {
  "Savoir": [
   "Sot",
   "Limité",
   "Mêlé",
   "Lettré",
   "Docte",
   "Humaniste"
  ],
  "Sensibilité": [
   "Obtus",
   "Etriqué",
   "Ouvert",
   "Fin",
   "Subtil",
   "Spirituel"
  ],
  "Entregent": [
   "Rustaud",
   "Fruste",
   "Badin",
   "Discret",
   "Galant",
   "Sémillant"
  ],
  "Puissance": [
   "Menu",
   "Délicat",
   "Membru",
   "Vigoureux",
   "Musculeux",
   "Hercule"
  ],
  "Complexion": [
   "Anémique",
   "Languide",
   "Dispos",
   "Gaillard",
   "Sanguin",
   "Aguerri"
  ],
  "Adresse": [
   "Empesé",
   "Gauche",
   "Ingambe",
   "Leste",
   "Preste",
   "Alerte"
  ]
 },
 "dice": [
  [
   "1D4",
   "1D20"
  ],
  [
   "1D6",
   "1D12"
  ],
  [
   "1D8",
   "1D10"
  ],
  [
   "1D10",
   "1D8"
  ],
  [
   "1D12",
   "1D6"
  ],
  [
   "1D20",
   "1D4"
  ]
 ],
 "commonSkills": [
  "Cuisine",
  "Évaluation",
  "Orientation",
  "Perspicacité",
  "Pistage",
  "Baratin",
  "Chant",
  "Comédie",
  "Commander",
  "Criée",
  "Danse",
  "Discrétion",
  "Dressage",
  "Éloquence",
  "Enseigner",
  "Marchandage",
  "Canotage",
  "Dive bouteille",
  "Armes d'hast",
  "Bagarre",
  "Forcer",
  "Lutte",
  "Saut",
  "Couture",
  "Détrousser",
  "Équitation",
  "Escalade",
  "Escrime",
  "Esquive",
  "Jeu de paume",
  "Jeux de dés",
  "Lancer",
  "Se cacher"
 ],
 "skills": {
  "Acrobatie": {
   "stat": "Adresse",
   "description": "Sens de l'équilibre et capacité à réaliser des actions acrobatiques : courir sur la pente d'un toit, bondir sur un chariot en pleine course, se rattraper à une branche dans une chute... sont autant d'exemples d'actions qui nécessitent un test d'Acrobatie.",
   "trousseau": ""
  },
  "Alchimie": {
   "stat": "Savoir",
   "description": "L'Alchimie est d'une part la connaissance de la théorie hermétique et de ses symboles. C'est la compétence à utiliser pour décrypter des textes hermétiques. D'autre part, l'alchimie est une philosophie de la transmutation de la matière et de l'esprit. Elle permet d’avoir des bases en physique/chimie, de fabriquer certaines substances élaborées (poudre noire), voire, pour les initiés, de se lancer dans le « Grand Oeuvre ».",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Alchimie possède un exemplaire manuscrit du XVe siècle du Livre d'Abraham le Juif."
  },
  "Allemand": {
   "stat": "Savoir",
   "description": "Permet de pratiquer l'allemand littéraire des ouvrages écrits par les érudits germains. Le personnage ne peut lire et écrire l'allemand littéraire qu'à un niveau équivalent à sa compétence la plus basse parmi les deux suivantes : Allemand ou Lire/Écrire ; augmenter d'un niveau le seuil de difficulté s'il s'agit de comprendre l'allemand parlé avant le XVe siècle.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Allemand possède un glossaire manuscrit de la langue allemande ainsi qu’un exemplaire d’un ouvrage classique allemand de l’époque."
  },
  "Anatomie": {
   "stat": "Savoir",
   "description": "C'est la connaissance du corps humain, science neuve au XVIe siècle qui s'est développée grâce à la multiplication plus ou moins autorisée des dissections dans les universités. La réussite d'un test d'Anatomie (seuil par défaut) permet de diminuer d'un niveau le seuil de difficulté du prochain test de Médecine ou Chirurgie.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Anatomie possède un livre de planches d'anatomie, le traité De humani corporis fabrica d'André Vésale, publié à Bâle par l'imprimeur Oporinus en 1543."
  },
  "Angéologie": {
   "stat": "Savoir",
   "description": "C'est la connaissance des anges. Un test réussi permet d'identifier un ange et ses fonctions (d'après son nom, sur une peinture...). Un test réussi (seuil par défaut) permet également de diminuer d'un niveau le seuil de difficulté du prochain test de Cabale.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Angéologie possède un exemplaire du troisième livre de La Philosophie occulte d'Agrippa de Nettesheim, imprimé anonymement à Lyon en 1535."
  },
  "Arabe": {
   "stat": "Savoir",
   "description": "Permet de pratiquer l'arabe. Le personnage ne peut lire et écrire l'arabe qu'à un niveau équivalent à sa compétence la plus basse parmi les deux suivantes : Arabe ou Lire/Écrire.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Arabe possède un glossaire manuscrit de la langue arabe."
  },
  "Archerie": {
   "stat": "Adresse",
   "description": "Compétence permettant de tirer à l'arc et à l'arbalète.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Archerie possède un arc long ou une arbalète ainsi qu'un carquois contenant dix flèches ou carreaux."
  },
  "Architecture": {
   "stat": "Savoir",
   "description": "Permet de concevoir les plans d'un bâtiment et de les suivre sur un chantier. Dans le siège d'une place forte, un test d'Architecture réussi permet de donner des conseils qui diminueront d'un niveau le seuil de difficulté du prochain test de Tactique d'un officier et majorent d'un niveau de dé le test d'Artillerie des soldats qui mettent en batterie des canons. La compétence Architecture permet également de localiser pièces et passages secrets dans un bâtiment.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Architecture possède un lot de compas, de règles et d'équerres."
  },
  "Arithmétique": {
   "stat": "Savoir",
   "description": "Compétence permettant d'estimer la trajectoire d'un boulet : un test réussi d'Arithmétique majore d'un niveau le dé du prochain test d'Artillerie. Compétence favorisant le calcul des comptes : un test réussi d'Arithmétique diminue d'un niveau le seuil de difficulté du prochain test de Comptabilité. Compétence favorisant le calcul d'un thème astral : un test réussi d'Arithmétique divise par 2 le temps de calcul du thème astral, par 3 si un test d'Astronomie a aussi été réussi. Compétence permettant d'évaluer les forces qui s'exercent dans la structure d'un bâtiment : un test réussi d'Arithmétique diminue d'un niveau le seuil de difficulté du prochain test d'Architecture.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Arithmétique possède un boulier."
  },
  "Armes d'hast": {
   "stat": "Puissance",
   "description": "Combat avec des armes blanches lourdes, héritées pour la plupart de l'armement médiéval (piques, hallebardes, espadons, lances d'arçon...).",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Armes d'hast dispose d'une arme d'hast de son choix."
  },
  "Armurerie": {
   "stat": "Savoir",
   "description": "Compétence à utiliser pour l'entretien et la réparation des arcs, arbalètes et armes à feu. Un test avec cette compétence doit être réussi pour remettre en état un pistolet ou une arquebuse enrayés (ressort du rouet cassé, roue moletée encrassée par la pyrite ou usée par le silex, autres problèmes d'ignition...).",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Armurerie possède un lot de tenailles et de pinces, une fiole d'huile pour graisser ses armes ainsi que cinq mèches"
  },
  "Arquebusade": {
   "stat": "Adresse",
   "description": "Compétence permettant de recharger un pistolet ou une arquebuse et de faire feu.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Arquebusade possède une pistole à rouet ou une arquebuse à mèche avec sa fourquine et deux mèches, plus trois plombs et trois poires (charges) de poudre."
  },
  "Artillerie": {
   "stat": "Savoir",
   "description": "Compétence permettant de mettre en batterie un canon et de tirer. Un personnage seul ne peut mettre en batterie un canon ; il faut au moins deux personnes pour servir une pièce. Mais suffit qu'une d'entre elles ait la compétence Artillerie pour pouvoir ouvrir le feu efficacement. Une pièce d'artillerie peut tirer toutes les dix minutes, moins le score d'Artillerie de l'artilleur le plus doué. (Par exemple, un canon servi par deux soldats disposant d'un score d'Artillerie de une fois toutes les (10 - 3 =) 7 minutes.)",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Artillerie possède un tonnelet de 5 livres de poudre. (De quoi tirer un coup de canon ou cinquante coups d'arquebuse)."
  },
  "Astrologie": {
   "stat": "Savoir",
   "description": "Pour faire usage de cette compétence, il faut disposer du jour et de l'heure de naissance d'une personne. Il faut ensuite céder à des calculs pendant 10 heures auxquelles on soustrait le score d’Astrologie de l'astrologue. Le temps de calcul peut être divisé par deux si l'astrologue réussit un test d'Arithmétique ou un test d'Astronomie, et il peut être divisé par trois si l'astrologue réussit un test d'Arithmétique et un test d'Astronomie. Un test d'Astrologie réussi permet d'avoir un portrait psychologique et une estimation précise des caractéristiques du personnage dont on dresse le thème astral.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Astrologie possède un exemplaire du Tractatus astrologiae de Luc Gauric, publié par un imprimeur anonyme de Venise en 1522."
  },
  "Astronomie": {
   "stat": "Savoir",
   "description": "C'est la connaissance des astres et des constellations. Compétence favorisant le calcul d'un thème astral : un test réussi d'Astronomie divise par 2 le temps de calcul du thème astral, par 3 si un test d'Arithmétique a aussi été réussi. Compétence favorisant également l'orientation nocturne ; de nuit, par temps clair, un test réussi sous Astronomie permet de diminuer d'un niveau le seuil de difficulté du prochain test d'Orientation.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Astronomie possède un astrolabe."
  },
  "Bagarre": {
   "stat": "Puissance",
   "description": "Combat à coups de pied et coups de poing, avec des armes de choc (masse d'armes, marteau d'armes) ou improvisées. Les armes d'escrime peuvent être utilisées avec la compétence Bagarre ; toutefois, elles ne peuvent alors servir qu'à attaquer ou à parer, et non les deux simultanément. Les armes d'hast peuvent également être utilisées avec la compétence Bagarre, mais elles infligent alors des dégâts divisés par 2, et elles ne peuvent être employées pour porter des coups spéciaux.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Bagarre possède un gourdin ou un coutelas."
  },
  "Baratin": {
   "stat": "Entregent",
   "description": "Cette compétence sert généralement à gagner du temps en racontant n'importe quoi, quelques minutes après la discussion, le personnage ainsi entretenu se rend compte qu'on l'a plus ou moins dupé. Le Baratin peut aussi servir à flatter son interlocuteur ; si le score de Baratin est supérieur à la Perspicacité du personnage flatté (et si le jet est réussi), le flatté croit le flatteur sincère.",
   "trousseau": ""
  },
  "Braconnage": {
   "stat": "Adresse",
   "description": "Compétence permettant de fabriquer et de poser des pièges. Certains pièges (comme les fosses creusées pour servir de pièges à ours) peuvent aussi permettre de capturer des hommes. Lorsqu'un personnage pose des pièges pour chasser, il lui faut faire un test de Braconnage par piège. Ce n'est que sur la réussite d'un test malaisé que le piège capture du gibier. Dans tous les cas, le chasseur doit attendre au moins une demi-journée avant de relever ses pièges.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Braconnage possède un piège à loup et dix lacets de cuir pour poser des collets."
  },
  "Cabale": {
   "stat": "Savoir",
   "description": "Connaissance des nombres sacrés qui régissent l'ordre universel. Cette compétence permet de crypter/décrypter un texte composé à l'aide d'une symbolique cabalistique. Cette compétence serait également utilisée par des cabalistes et des sorciers initiés pour convoquer anges et démons...",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Cabale possède un exemplaire du premier tome d'Artis cabalisticae... de Joannes Pistorius, imprimé anonymement à Bâle."
  },
  "Calligraphie": {
   "stat": "Adresse",
   "description": "Compétence permettant d'adopter des écritures particulièrement esthétiques et de faire des paraphes savants. Peut aussi servir à rédiger des faux.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Calligraphie possède un lot d'une dizaine de plumes, stylets et calames, ainsi que trois encriers."
  },
  "Canotage": {
   "stat": "Complexion",
   "description": "Capacité à manœuvrer une embarcation à rames. Lorsque la manœuvre requiert plusieurs personnes, un test de Commander réussi est aussi requis pour manoeuvrer correctement l'embarcation.",
   "trousseau": ""
  },
  "Cartographie": {
   "stat": "Savoir",
   "description": "Capacité à tracer la carte d'une ville, d'une région ou d'un pays, et capacité à lire une carte. Le fait de disposer d'une carte précise du champ des opérations diminue d'un niveau le seuil de difficulté du prochain test de Stratégie pour un capitaine en campagne. (Les cartes sont très rares au XVIe siècle, et le déplacement des troupes souvent très empirique.) Le fait de lire une carte diminue d'un niveau le seuil de difficulté du prochain test d'Orientation.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Cartographie possède un exemplaire de la version abrégée du Projet & calcul faict par le commandement du Roy de la grandeur, longueur & largeur de son Royaume, pays, terres & seigneuries, publiée à Lyon en 1535."
  },
  "Chaldéen": {
   "stat": "Savoir",
   "description": "Permet de pratiquer le chaldéen. Le personnage ne peut lire et écrire le chaldéen qu'à un niveau équivalent à sa compétence la plus basse parmi les deux suivantes : Chaldéen ou Lire/Écrire.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Chaldéen possède un exemplaire manuscrit de fragments de L'Épopée de Gilgamesh."
  },
  "Chant": {
   "stat": "Entregent",
   "description": "Maîtrise du « bel canto ».",
   "trousseau": ""
  },
  "Chirurgie": {
   "stat": "Adresse",
   "description": "Compétence des médecins et des barbiers, le plus souvent utilisée pour réduire une plaie ou une fracture. C'est la compétence médicale indispensable pour soigner des traumatismes graves comme les plaies béantes et les plaies atroces. Elle est aussi utilisée pour procéder aux amputations (en cas de gangrène, par exemple).",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Chirurgie possède une trousse contenant un jeu de lancettes, des aiguilles courbes de chirurgie et une scie de chirurgien."
  },
  "Commander": {
   "stat": "Entregent",
   "description": "En situation d'activité ou de combat, un test réussi de Commander permet à un chef quelconque de décider des actions des PNJ qui sont sous ses ordres. Sur le champ de bataille, couplée avec un test réussi de Tactique, cette compétence permet d'accorder une action/ tour supplémentaire à tous ses compagnons d'armes. (Bonus non cumulable, et sans effet sur le personnage qui utilise la compétence.)",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Commander possède un signe distinctif dans son costume (manteau, plumet ou écharpe de couleur vive)."
  },
  "Composition musicale": {
   "stat": "Sensibilité",
   "description": "Capacité à créer une mélodie ou une harmonie.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Composition musicale possède des partitions recopiées des ballets de Guillaume Costelet et Claude Le Jeune."
  },
  "Comptabilité": {
   "stat": "Savoir",
   "description": "Permet de tenir des comptes, ou de vérifier des malversations éventuelles. Un test réussi de Comptabilité diminue d'un niveau le seuil de difficulté du prochain test de Marchandage.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Comptabilité possède une cassette renforcée de fer pouvant fermer à clef."
  },
  "Comédie": {
   "stat": "Entregent",
   "description": "Capacité à simuler attitudes et sentiments.",
   "trousseau": ""
  },
  "Connaissance des simples": {
   "stat": "Savoir",
   "description": "Permet de reconnaître les simples et leurs vertus. Permet également d'appliquer des simples pour soigner un malade ou un blessé.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Connaissance des simples possède deux absinthes, deux aigremoines et deux myrtes."
  },
  "Cosmographie": {
   "stat": "Savoir",
   "description": "Connaissances en histoire-géographie. Un test réussi peut diminuer d'un niveau le seuil de difficulté du prochain test de Droit.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Cosmographie possède trois éditions récentes d'ouvrages d'historiens antiques ou modernes (par exemple, Les Annales de Tacite, La Guerre des Gaules de Jules César, La Guerre du Péloponnèse de Thucydide, L'Anabase ou La Cyropédie de Xénophon, etc.)."
  },
  "Couture": {
   "stat": "Adresse",
   "description": "Compétence de couturière et de drapier. Elle permet de repriser des vêtements, de broder ou encore de tailler et de coudre des vêtements.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Couture possède des ciseaux de tailleur, des aiguilles et du fil à coudre."
  },
  "Criée": {
   "stat": "Entregent",
   "description": "Compétence à utiliser dans une foule pour essayer d'attirer le maximum de spectateurs ou de clients potentiels. Dans le cadre d'une foire ou d'un marché, un commerçant ou un bateleur réussissant son jet de Criée diminue d'un niveau le seuil de difficulté des prochains tests d'Éloquence, de Baratin et de Marchandage. (Ce bonus n'est bien sûr attribuable que dans le cadre d'une activité artistique ou commerciale de rue.)",
   "trousseau": ""
  },
  "Crochetage": {
   "stat": "Adresse",
   "description": "Compétence de truand, permettant de forcer en douceur les serrures à l'aide d'outils appropriés. (Une dague est un instrument trop gros pour être efficace.)",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Crochetage possède un jeu de passes."
  },
  "Cuisine": {
   "stat": "Sensibilité",
   "description": "Capacité à mitonner de bons petits plats...",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Cuisine possède une batterie de cuisine complète (marmites, casseroles, poêles, couteaux à viande, broches, etc...)."
  },
  "Céramique": {
   "stat": "Adresse",
   "description": "Compétence des potiers et des céramistes. Utile pour réaliser de la vaisselle, des bibelots, des carreaux ouvragés de sol ou de poêle.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Céramique possède un tour de potier."
  },
  "Danse": {
   "stat": "Entregent",
   "description": "Capacité à pratiquer les différentes danses (gaillarde, pavane, allemande, branle, courante, volte, fiscaigne, etc.).",
   "trousseau": "Un personnage féminin qui possède un score initial de 4 ou plus en Danse possède un caleçon de dentelles (apparu au XVIe siècle pour sauvegarder la pudeur des dames au cours des danses un peu lestes...)."
  },
  "Dessin": {
   "stat": "Sensibilité",
   "description": "Capacité à esquisser, portraiturer, caricaturer...",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Dessin possède une dizaine de feuilles de papier et trois mines de plomb."
  },
  "Discrétion": {
   "stat": "Entregent",
   "description": "Cette compétence permet d'adopter une attitude insignifiante pour détourner l'attention de soi sans pour autant chercher à se cacher.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Discrétion possède un chapeau à larges bords et/ou un manteau au col susceptible d'être rabattu sur le visage."
  },
  "Dive bouteille": {
   "stat": "Complexion",
   "description": "Cette compétence permet de mieux résister à l'alcool.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Dive bouteille possède une large flasque remplie de vin clairet."
  },
  "Dressage": {
   "stat": "Entregent",
   "description": "Capacité à dresser un animal de compagnie (principalement chiens et chevaux). Le dressage d'un animal prend de plusieurs semaines à plusieurs mois en fonction de la complexité de l'apprentissage. Cette compétence recouvre également la capacité à se faire obéir par un animal déjà dressé.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Dressage possède un chien de garde."
  },
  "Droit": {
   "stat": "Savoir",
   "description": "Connaissance du droit canon (religieux) et du droit civil. Au cours d'un procès ou d'une négociation diplomatique, la réussite d'un test de Droit permet de diminuer d'un niveau le seuil de difficulté du prochain test de Baratin et d'Éloquence.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Droit possède un exemplaire des Commentaires de Charles Dumoulin, en deux tomes publiés à Paris avec Privilège du Roy en 1539 et 1554."
  },
  "Détrousser": {
   "stat": "Adresse",
   "description": "Compétence permettant le chapardage. Il existe deux variantes du détroussage : le vol à l'arraché et le détroussage proprement dit. Le vol à l'arraché est facile mais le voleur est aussitôt repéré. Le détroussage est malaisé, voire difficile, mais le voleur, s'il réussit, opère sans se faire voir.",
   "trousseau": ""
  },
  "Enluminure": {
   "stat": "Sensibilité",
   "description": "Capacité à fabriquer et utiliser les encres et les dorures pour tracer les lettrines et les ornements de livres précieux.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Enluminure possède de la gomme arabique, trois feuilles d'argent et trois feuilles d'or, divers pigments."
  },
  "Enseigner": {
   "stat": "Entregent",
   "description": "Capacité à transmettre des connaissances. C'est cette compétence qu'il faut utiliser pour tenter d'enseigner une compétence maîtrisée à un autre personnage.",
   "trousseau": ""
  },
  "Escalade": {
   "stat": "Adresse",
   "description": "Compétence permettant de grimper les obstacles verticaux offrant un minimum de prises.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Escalade possède un rouleau de corde de trente pieds."
  },
  "Escrime": {
   "stat": "Adresse",
   "description": "Compétence permettant de se battre avec les armes d'escrime. À la différence des autres compétences de corps à corps, où un test ne peut servir que d'attaque ou de parade, le test d'Escrime sert simultanément d'attaque et de parade.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Escrime possède une forte-épée ou un fauchon."
  },
  "Esquive": {
   "stat": "Adresse",
   "description": "Compétence permettant de se soustraire à une attaque à distance ou de décrocher d'un combat au corps à corps Dans une mêlée, un test d'Esquive réussi permet de se dégager du combat sans être touché. Face à des armes de tir, l'esquive est moins efficace ; elle permet juste de limiter les dégâts en tentant de bondir hors de la ligne de mire. Le test est alors de niveau difficile. Un échec simple ajoute un degré de difficulté au tir (l'ennemi reste gêné par le mouvement de sa cible), une réussite simple ajoute deux degrés de difficulté au tir, une réussite critique permet de se soustraire automatiquement au tir.",
   "trousseau": ""
  },
  "Fauconnerie": {
   "stat": "Savoir",
   "description": "Connaissance des oiseaux et plus spécifiquement des rapaces. Capacité à se faire obéir par un rapace apprivoisé.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Fauconnerie possède un faucon pèlerin apprivoisé."
  },
  "Filage": {
   "stat": "Adresse",
   "description": "Transformation des fibres textiles, végétales ou animales, en fil.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Filage possède un rouet à filer."
  },
  "Forcer": {
   "stat": "Puissance",
   "description": "Capacité à enfoncer une porte, à tordre des barreaux ou à briser une serrure.",
   "trousseau": ""
  },
  "Forge": {
   "stat": "Puissance",
   "description": "Capacité à travailler les métaux pour fabriquer ou réparer armes et outils, ou faire divers travaux de ferronnerie.",
   "trousseau": "Un personnage qui dispose d'un score initial de 4 ou plus en Forge possède soufflets, marteaux et tenailles de forgeron."
  },
  "Grec ancien": {
   "stat": "Savoir",
   "description": "Permet de pratiquer le grec ancien. Le personnage ne peut lire et écrire le grec ancien qu'à un niveau équivalent à sa compétence la plus basse parmi les deux suivantes : Grec ancien ou Lire/Écrire. Augmenter d'un niveau le seuil de difficulté s'il s'agit de comprendre le grec parlé au XVI° siècle.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Grec ancien possède trois éditions récentes d'ouvrages d'auteurs grecs (par exemple, La Guerre du Péloponnèse de Thucydide, L'Anabase ou La Cyropédie de Xénophon, Le Banquet de Platon, Les Nuées d'Aristophane, L'Orestie d'Eschyle, L'Iliade ou L'Odyssée d'Homère, etc.)."
  },
  "Hébreu": {
   "stat": "Savoir",
   "description": "Permet de pratiquer l'hébreu. Le personnage ne peut lire et écrire l'hébreu qu'à un niveau équivalent à sa compétence la plus basse parmi les deux suivantes : Hébreu ou Lire/ Écrire.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Hébreu possède une édition récente du Zohar."
  },
  "Héraldique": {
   "stat": "Savoir",
   "description": "Permet de reconnaître une famille ou un personnage nobles à leurs armoiries.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Héraldique possède un exemplaire du traité Le Parfait Courtisan de Baldassare Castiglione, publié en 1537 dans la traduction française de Jacques Colin d'Auxerre."
  },
  "Imprimerie": {
   "stat": "Savoir",
   "description": "Capacité à composer un livre avec textes typographiés, gravures et reliure, et à le mettre sous presse.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Imprimerie possède un jeu complet de fontes typographiques en métal pour la composition de textes imprimés."
  },
  "Instrument de musique 1": {
   "stat": "Sensibilité",
   "description": "Maîtrise d'un instrument de musique. (Il faut développer cette compétence individuellement pour chaque instrument de musique maîtrisé par le personnage.)",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Instrument de musique possède l'instrument dont il joue."
  },
  "Instrument de musique 2": {
   "stat": "Sensibilité",
   "description": "Maîtrise d'un instrument de musique. (Il faut développer cette compétence individuellement pour chaque instrument de musique maîtrisé par le personnage.)",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Instrument de musique possède l'instrument dont il joue."
  },
  "Intendance": {
   "stat": "Savoir",
   "description": "Compétence à utiliser pour gérer convenablement une maisonnée ou une troupe. Elle permet d'organiser rationnellement les tâches et de ne pas perdre de temps ou d'argent inutilement.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus Intendance possède un gros registre de comptes relié."
  },
  "Intimidation": {
   "stat": "Entregent",
   "description": "En situation de combat, un test réussi permet d'intimider autant d'adversaires que le personnage possède de points de Charme. Dans l'hypothèse où le nombre d'adversaires est supérieur au score de Charme, ce sont toujours les adversaires les plus faibles qui sont impressionnés. Chaque adversaire intimidé est privé d'une action/ tour tant qu'il affronte l'adversaire qui l'a impressionné, pour l'ensemble du combat.",
   "trousseau": ""
  },
  "Italien": {
   "stat": "Savoir",
   "description": "Permet de pratiquer l'italien. Le personnage ne peut lire et écrire l'italien qu'à un niveau équivalent à sa compétence la plus basse parmi les deux suivantes : Italien ou Lire/Écrire.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Italien possède un glossaire manuscrit de la langue italienne."
  },
  "Jeu de paume": {
   "stat": "Adresse",
   "description": "Adresse au jeu de paume (ancêtre du tennis, joué en salle avec des raquettes en bois).",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Jeu de paume possède une paire de raquettes et un esteuf (une balle dure)."
  },
  "Jeux de cartes": {
   "stat": "Adresse",
   "description": "Capacité à jouer, voire à tricher, aux jeux de cartes. (Au XVIe siècle, on joue au flux, au brelan, au mariage, à la prime et déjà au tarot.)",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Jeux de cartes possède un jeu de cartes."
  },
  "Jeux de dés": {
   "stat": "Adresse",
   "description": "Capacité à jouer, voire à tricher, aux jeux de dés. (Au XVIe siècle, on joue beaucoup à « la passe à dix », pari fait sur un lancer de trois dés qui doivent impérativement donner un résultat supérieur à dix. On joue aussi au tric-trac, mélange de jeu de dames et de jeu de dés.)",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Jeux de dés possède trois dés en os."
  },
  "Jeux de table": {
   "stat": "Savoir",
   "description": "Permet de jouer aux dames et aux échecs.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Jeux de table possède un damier et ses pièces (dames ou échecs)."
  },
  "Jongler": {
   "stat": "Adresse",
   "description": "Capacité à jongler avec plusieurs objets à la fois. Peut aussi permettre de rattraper au vol une arme de jet comme un couteau ou une pierre.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Jongler possède trois balles de couleur."
  },
  "Lancer": {
   "stat": "Adresse",
   "description": "Compétence qui permet de lancer des armes de jet ou de tirer à la fronde.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Lancer possède une fronde ou un couteau de jet."
  },
  "Langue étrangère": {
   "stat": "Savoir",
   "description": "Permet de pratiquer une langue étrangère. Le personnage ne peut lire et écrire cette langue qu'à un niveau équivalent à sa compétence la plus basse parmi les deux suivantes : Langue étrangère ou Lire/Écrire.",
   "trousseau": ""
  },
  "Latin": {
   "stat": "Savoir",
   "description": "Permet de pratiquer le latin. Le personnage ne peut lire et écrire le latin qu'à un niveau équivalent à sa compétence la plus basse parmi les deux suivantes : Latin ou Lire/Écrire.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Latin possède trois éditions récentes d'ouvrages d'auteurs latins (par exemple, L'Énéide de Virgile, De senectute de Cicéron, Les Annales de Tacite, La Guerre des Gaules de Jules César, Les Odes d'Ovide, etc.)."
  },
  "Lire/Écrire": {
   "stat": "Savoir",
   "description": "Permet de lire et écrire les langues connues par le personnage. En ce qui concerne les langues étrangères, la compétence Lire/Écrire ne peut jamais être supérieure à la compétence de langue. Par exemple, un prêtre qui possède une compétence Lire/ Écrire de 4 et une compétence Latin de 2 doit considérer qu'il possède une compétence de Lire/Écrire le français de 4 et une compétence de Lire/Écrire le latin de 2.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Lire/Écrire possède une plume, un encrier et une dizaine de feuilles de papier de chiffon."
  },
  "Littérature": {
   "stat": "Sensibilité",
   "description": "Connaissance des courants, des œuvres et des auteurs à la mode au XVIe siècle. (Ce qui comprend des auteurs contemporains, mais aussi bon nombre d'auteurs de l'Antiquité et quelques auteurs médiévaux, comme Pétrarque.) Capacité à composer de la poésie ou des textes littéraires.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Littérature possède trois éditions récentes d'œuvres littéraires françaises Délie de Maurice Scève, (Oeuvres de Clément Marot, L'Olive et La Défense et Illustration de la langue française de Joachim du Bellay, les Odes et les Amours de Pierre de Ronsard, les romans comiques de François Rabelais (Pantagruel, Gargantua, Le Tiers Livre, Le Quart Livre), L'Heptameron de Marguerite de Navarre, etc.)."
  },
  "Lutherie": {
   "stat": "Sensibilité",
   "description": "Fabrication et réparation d'instruments de musique.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Lutherie possède des outils de luthier."
  },
  "Lutte": {
   "stat": "Puissance",
   "description": "Combat à mains nues dont le but n'est pas de blesser mais d'immobiliser son adversaire.",
   "trousseau": ""
  },
  "Main gauche": {
   "stat": "Adresse",
   "description": "Cette compétence permet d'utiliser la main gauche pour se battre avec une dague ou pour tirer au pistolet. Elle permet donc de bénéficier du double des actions. Toutefois, lorsqu'un personnage se bat avec la main gauche, il doit toujours utiliser la compétence la plus basse entre Main gauche et celle qu'il devrait logiquement employer avec l'arme utilisée (Bagarre ou Escrime avec une dague. Arquebusade avec un pistolet).\nPar exemple, François de Viemme possède les compétences suivantes : Escrime 3, Main gauche 2, Arquebusade 1. S'il utilise une dague avec la main gauche, il doit utiliser la plus mauvaise compétence entre Escrime et Main gauche, soit Main gauche. S'il utilise un pistolet avec la main gauche, il doit employer la plus mauvaise compétence entre Arquebusade et Main gauche, soit Arquebusade.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Main gauche possède une dague de main gauche."
  },
  "Maquillage": {
   "stat": "Sensibilité",
   "description": "Capacité à fabriquer et à appliquer des produits cosmétiques (poudres, rouges, usage de fers à friser, etc.). Un test sous Maquillage peut aussi permettre de grimer un personnage pour le rendre méconnaissable.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Maquillage possède des produits cosmétiques (fards rouges, poudres, mouches) ainsi qu'un masque de velours."
  },
  "Marchandage": {
   "stat": "Entregent",
   "description": "Capacité à négocier les prix et les services.",
   "trousseau": ""
  },
  "Mendier": {
   "stat": "Entregent",
   "description": "Cette compétence sert à solliciter avec insistance une faveur en négligeant tout amour-propre ; cela peut être une piécette ou un quignon de pain pour un miséreux, tout comme cela peut être une pension, une charge ou un titre pour un courtisan. Une simple réussite au test de Mendier ne permet de gagner (dans la limite des moyens de la personne sollicitée) qu'une petite partie de la somme ou de la faveur réclamée. Seule une réussite critique peut permettre d'obtenir ce qui est réclamé.",
   "trousseau": ""
  },
  "Menuiserie": {
   "stat": "Complexion",
   "description": "Capacité à réaliser des gros œuvres en bois (charpentes, meubles, embarcations, échafaudages, etc.).",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Menuiserie possède un lot d'outils de charpentier."
  },
  "Médecine": {
   "stat": "Savoir",
   "description": "Cette compétence permet d'établir un diagnostic, de délivrer les premiers soins (panser une blessure) et de fabriquer quelques remèdes (contrepoisons).",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Médecine possède un masque à bec de médecin, de la charpie et des bandages."
  },
  "Natation": {
   "stat": "Complexion",
   "description": "Sans commentaire...",
   "trousseau": ""
  },
  "Navigation": {
   "stat": "Sensibilité",
   "description": "Capacité à manœuvrer une embarcation à voile. Lorsque la manœuvre requiert plusieurs personnes, un test sous Commander réussi est aussi requis pour manoeuvrer correctement le bâtiment.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Navigation possède une boussole."
  },
  "Orfèvrerie": {
   "stat": "Adresse",
   "description": "Compétence qui permet de ciseler et sertir des métaux précieux. Elle permet également de fabriquer de la fausse monnaie.",
   "trousseau": "Un personnage qui a un score initial de 4 ou plus en Orfèvrerie possède des outils d'orfèvre."
  },
  "Orientation": {
   "stat": "Sensibilité",
   "description": "Capacité à repérer les points cardinaux et à se situer géographiquement.",
   "trousseau": ""
  },
  "Parfumerie": {
   "stat": "Savoir",
   "description": "Cette compétence permet d'identifier les composantes d'un parfum. Elle permet également de fabriquer des parfums ou des poisons.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Parfumerie possède un assortiment de cinq fioles de parfums différents."
  },
  "Peinture": {
   "stat": "Sensibilité",
   "description": "Connaissance des pigments et des liants permettant de fabriquer des couleurs. Capacité à peindre.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Peinture possède un chevalet, une palette et des pinceaux."
  },
  "Perspicacité": {
   "stat": "Sensibilité",
   "description": "Capacité permettant d'évaluer approximativement le degré de sincérité ou d'hypocrisie d'un interlocuteur.",
   "trousseau": ""
  },
  "Philosophie": {
   "stat": "Savoir",
   "description": "Capacité à raisonner et connaissance des courants de pensée de l'Antiquité au XVIe siècle. Un test réussi en Philosophie permet de diminuer d'un niveau le seuil de difficulté du prochain test de Droit, Cosmographie, Arithmétique ou Théologie.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Philosophie possède trois éditions récentes d'ouvrages de philosophes (par exemple, Le Banquet de Platon, La Poétique d'Aristote, L'Éloge de la folie d'Érasme, Utopia de Thomas More, Le Discours de la servitude volontaire d'Etienne de La Boétie, etc.)."
  },
  "Pistage": {
   "stat": "Sensibilité",
   "description": "Capacité à suivre une piste.",
   "trousseau": ""
  },
  "Pose": {
   "stat": "Entregent",
   "description": "Cette compétence permet d'attirer l'attention sur soi en adoptant des attitudes maniérées ou en affichant toujours l'allure à la pointe de la mode.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Pose possède un somptueux costume de cour, avec arme d'apparat pour un gentilhomme ou bijoux pour une dame ou un membre du clergé."
  },
  "Pêche": {
   "stat": "Adresse",
   "description": "Capacité à pêcher à la ligne et au filet.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Pêche possède une ligne et trois hameçons."
  },
  "Saut": {
   "stat": "Puissance",
   "description": "Capacité à sauter haut ou loin. Capacité à retomber sans trop de mal après une grande chute.",
   "trousseau": ""
  },
  "Sculpture": {
   "stat": "Sensibilité",
   "description": "Capacité à sculpter l'argile, la pierre ou le bois. La réalisation d'une statue en métal ou en alliage nécessite également l'usage de la compétence Forge ou Orfèvrerie",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Sculpture possède un lot de maillets et de ciseaux de sculpteur."
  },
  "Se cacher": {
   "stat": "Adresse",
   "description": "Capacité à se dissimuler et à progresser furtivement.",
   "trousseau": ""
  },
  "Stratégie": {
   "stat": "Savoir",
   "description": "Compétence permettant d'organiser une campagne militaire sur un grand théâtre d'opération (au minimum à l'échelle d'un canton), ou d'anticiper sur l'ennemi. Un test de Stratégie réussi peut permettre d'obtenir un indice sur les actions diplomatiques ou militaires possibles d'un adversaire. La question posée au préalable au MJ doit cependant être très précise, et le jet est fait derrière le paravent afin que le joueur ne sache jamais si l'intuition du personnage est correcte ou fausse.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Stratégie possède une édition récente de l'essai Le Prince de Nicolas Machiavel."
  },
  "Tactique": {
   "stat": "Savoir",
   "description": "Compétence permettant de comprendre les mouvements d'ensemble d'une bataille et de donner des ordres adaptés. Au cours d'un combat rassemblant au moins 10 belligérants, un personnage qui réussit un test de Tactique et un test de Commander accorde une action supplémentaire par tour à tous ses compagnons (Bonus non cumulable, et sans effet sur le personnage qui utilise la compétence.)",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Tactique possède un exemplaire de La Guerre des Gaules de Jules César."
  },
  "Théologie": {
   "stat": "Savoir",
   "description": "Connaissance des textes sacrés et connaissance du droit canon (pour un catholique) ou du droit réformé (pour un ministre). Lors d'un débat religieux, un test de Théologie réussi diminue d'un niveau le seuil de difficulté du prochain test d'Éloquence ou de Baratin. Un test réussi diminue aussi d'un niveau le seuil de difficulté du prochain test d'Angéologie.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Théologie possède trois éditions récentes d'ouvrages théologiques (par exemple, La Cité de Dieu de saint Augustin, La Somme théologique de saint Thomas d'Aquin, Les Quatre-vingt-quinze Thèses de Martin Luther, Les Exercices spirituels d'Ignace de Loyola, etc...)."
  },
  "Travail du cuir": {
   "stat": "Complexion",
   "description": "Travaux de tannerie et de cordonnerie. Également très utile pour réparer un harnais ou recoudre un pourpoint de buffle.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Travail du cuir possède un lot d'outils de tannerie."
  },
  "Verrerie": {
   "stat": "Complexion",
   "description": "Capacité à souffler et travailler le verre. Couplée avec la compétence Dessin, cette compétence peut aussi permettre de réaliser des vitraux.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus Verrerie possède un lot d'outils de souffleur et de verrier."
  },
  "Vénerie": {
   "stat": "Sensibilité",
   "description": "Connaissance des chiens et des mœurs du gibier (en particulier des loups, ours, cervidés et sangliers). Un jet réussi de Vénerie permet souvent de lever une piste et de déterminer l'animal (ou l'homme) qui a laissé des traces. Un test réussi sous Vénerie diminue d'un niveau le seuil de difficulté du prochain test de Dressage ou de Fauconnerie. Le personnage qui dispose de cette compétence diminue automatiquement d'un niveau le seuil de difficulté de ses tests de Pistage s'il est secondé par des chiens de chasse.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Vénerie possède un chien de chasse."
  },
  "Ébénisterie": {
   "stat": "Adresse",
   "description": "Menuiserie de luxe utilisant les techniques du placage et de la marqueterie.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Ébénisterie possède des outils de menuiserie d'art."
  },
  "Éloquence": {
   "stat": "Entregent",
   "description": "Capacité à captiver et à convaincre un auditoire par la parole.",
   "trousseau": ""
  },
  "Équitation": {
   "stat": "Adresse",
   "description": "Compétence permettant de monter à cheval.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Equitation possède un cheval et son harnachement."
  },
  "Étiquette": {
   "stat": "Entregent",
   "description": "Connaissance et respect des usages. À la cour, dans les milieux aristocratiques ou au sein du haut clergé, un test réussi sous Étiquette permet d'éviter de commettre des impairs ainsi que de diminuer d'un niveau le seuil de difficulté du prochain test de Baratin, Discrétion, Éloquence, Mendier et Pose.",
   "trousseau": "Un personnage qui possède un score initial de 4 ou plus en Étiquette possède un exemplaire du Galateo ou Traité des manières de Giovannelli della Casa, archevêque du Bénévent, publié en 1555."
  },
  "Évaluation": {
   "stat": "Sensibilité",
   "description": "Capacité à estimer le coût exact d'un produit ou d'un service.",
   "trousseau": ""
  }
 },
 "origins": [
  {
   "id": "noblesse-d-epee",
   "name": "Noblesse d'épée",
   "stats": [
    "Entregent",
    "Puissance"
   ],
   "purse": 2400,
   "purseLabel": "10 livres",
   "paths": [
    [
     "Mise en nourrice",
     "Jupes maternelles",
     "Liberté à la campagne"
    ],
    [
     "Éducation d'un précepteur",
     "Éducation d'un maître d'armes",
     "Collège",
     "École buissonnière"
    ],
    [
     "Écuyer / Demoiselle de compagnie",
     "Noviciat",
     "Petite délinquance"
    ]
   ]
  },
  {
   "id": "noblesse-de-cloche",
   "name": "Noblesse de cloche",
   "stats": [
    "Entregent",
    "Savoir"
   ],
   "purse": 12000,
   "purseLabel": "50 livres",
   "paths": [
    [
     "Mise en nourrice",
     "Jupes maternelles"
    ],
    [
     "Éducation d'un précepteur",
     "Collège"
    ],
    [
     "Écuyer / Demoiselle de compagnie",
     "Université",
     "Noviciat"
    ]
   ]
  },
  {
   "id": "haute-noblesse-enfant-illegitime",
   "name": "Haute noblesse (enfant illégitime)",
   "stats": [
    "Puissance",
    "Complexion"
   ],
   "purse": 4800,
   "purseLabel": "20 livres",
   "paths": [
    [
     "Mise en nourrice",
     "Liberté à la campagne",
     "Les enfants trouvés"
    ],
    [
     "Éducation d'un précepteur",
     "Éducation d'un maître d'armes",
     "École buissonnière"
    ],
    [
     "Écuyer / Demoiselle de compagnie",
     "Université",
     "Petite délinquance"
    ]
   ]
  },
  {
   "id": "haute-bourgeoisie",
   "name": "Haute bourgeoisie",
   "stats": [
    "Savoir",
    "Sensibilité"
   ],
   "purse": 14400,
   "purseLabel": "60 livres",
   "paths": [
    [
     "Mise en nourrice",
     "Jupes maternelles"
    ],
    [
     "Éducation d'un précepteur",
     "Collège"
    ],
    [
     "Écuyer / Demoiselle de compagnie",
     "Université",
     "Noviciat"
    ]
   ]
  },
  {
   "id": "petite-bourgeoisie-marchands",
   "name": "Petite bourgeoisie (marchands)",
   "stats": [
    "Entregent",
    "Sensibilité"
   ],
   "purse": 4800,
   "purseLabel": "20 livres",
   "paths": [
    [
     "Jupes maternelles"
    ],
    [
     "Collège",
     "Travail familial",
     "École buissonnière"
    ],
    [
     "Université",
     "Noviciat",
     "Apprentissage"
    ]
   ]
  },
  {
   "id": "artisans",
   "name": "Artisans",
   "stats": [
    "Adresse",
    "Sensibilité"
   ],
   "purse": 2400,
   "purseLabel": "10 livres",
   "paths": [
    [
     "Jupes maternelles"
    ],
    [
     "Travail familial"
    ],
    [
     "Noviciat",
     "Apprentissage",
     "Petite délinquance"
    ]
   ]
  },
  {
   "id": "laboureurs",
   "name": "Laboureurs",
   "stats": [
    "Entregent",
    "Complexion"
   ],
   "purse": 2400,
   "purseLabel": "10 livres",
   "paths": [
    [
     "Jupes maternelles",
     "Liberté à la campagne"
    ],
    [
     "Collège",
     "Travail familial"
    ],
    [
     "Noviciat",
     "Apprentissage"
    ]
   ]
  },
  {
   "id": "domesticite",
   "name": "Domesticité",
   "stats": [
    "Entregent",
    "Adresse"
   ],
   "purse": 24,
   "purseLabel": "2 sols",
   "paths": [
    [
     "Mise en nourrice",
     "Les enfants trouvés",
     "La misère urbaine"
    ],
    [
     "Travail familial",
     "École buissonnière"
    ],
    [
     "Noviciat",
     "Apprentissage",
     "Petite délinquance"
    ]
   ]
  },
  {
   "id": "paysannerie",
   "name": "Paysannerie",
   "stats": [
    "Puissance",
    "Complexion"
   ],
   "purse": 12,
   "purseLabel": "1 sol",
   "paths": [
    [
     "Jupes maternelles",
     "Liberté à la campagne"
    ],
    [
     "Travail familial"
    ],
    [
     "Noviciat",
     "Apprentissage",
     "Petite délinquance"
    ]
   ]
  },
  {
   "id": "gueux",
   "name": "Gueux",
   "stats": [
    "Adresse",
    "Complexion"
   ],
   "purse": 4,
   "purseLabel": "4 deniers",
   "paths": [
    [
     "Jupes maternelles",
     "Liberté à la campagne",
     "Les enfants trouvés",
     "La misère urbaine"
    ],
    [
     "Travail familial",
     "École buissonnière"
    ],
    [
     "Apprentissage",
     "Petite délinquance"
    ]
   ]
  }
 ],
 "stages": [
  {
   "key": "pouponniere",
   "title": "La pouponnière",
   "ages": "0 à 6 ans",
   "intro": "Au XVIème siècle, la prime enfance est souvent une période négligée de l'existence. L'enfant n'a pas encore de rentabilité économique, ni suffisamment d'éducation pour être considéré comme un membre de la société à part entière. En outre, la mortalité infantile très forte induit chez les adultes une certaine indifférence vis-à-vis de leur progéniture. Par exemple, sur les dix enfants de la reine Catherine de Médicis, seuls six atteignirent l'âge adulte, et seule l'une d'entre eux (la fameuse « reine Margot ») devait survivre longtemps à sa mère. Si Catherine de Médicis reste toutefois une exception, car elle aimait profondément ses enfants, la plupart des parents se bornaient souvent à compenser la mort d'un bébé en se dépêchant d'en concevoir un autre.\nToutefois, la petite enfance n'est pas forcément une période difficile. Les marmots qui échappent aux maladies et aux accidents bénéficient souvent d'une grande liberté, et il n'est pas rare qu'on ait pour eux les tendresses que l'on adresse à de charmants animaux de compagnie.",
   "cap": null,
   "next": {
    "Mise en nourrice": [
     "Éducation d'un précepteur",
     "Éducation d'un maître d'armes",
     "Collège",
     "Travail familial",
     "École buissonnière"
    ],
    "Jupes maternelles": [
     "Éducation d'un précepteur",
     "Éducation d'un maître d'armes",
     "Collège",
     "Travail familial",
     "École buissonnière"
    ],
    "Liberté à la campagne": [
     "Éducation d'un précepteur",
     "Éducation d'un maître d'armes",
     "Collège",
     "Travail familial",
     "École buissonnière"
    ],
    "Les enfants trouvés": [
     "Collège",
     "École buissonnière"
    ],
    "La misère urbaine": [
     "Travail familial",
     "École buissonnière"
    ]
   }
  },
  {
   "key": "grimauds",
   "title": "La classe des petits grimauds",
   "ages": "7 à 12 ans",
   "intro": "C'est ainsi que Rabelais appelle les petites classes dans Pantagruel. Lorsque le petit garçon ou la petite fille commencent à grandir, ils trouvent souvent beaucoup d'affection, et leur entourage espère désormais qu'ils atteindront l'âge adulte. On s'émerveille de leurs progrès, et Montaigne lui-même considère que les enfants français montrent de belles dispositions - qu'ils gâtent souvent par la suite, faute d'une bonne éducation. Car, et c'est là le paradoxe de l'époque, la société se montre également très dure avec les enfants.\nÀ partir de 7 ans, dans les milieux laborieux, l'enfant peut travailler et rapporter de l'argent. Dans les milieux aisés, on commence à se soucier de son avenir et de la position qu'il occupera dans la société, aussi on entreprend de lui assurer une éducation plus soutenue. La pédagogie fait des progrès extraordinaires. Divers ordres enseignants réforment et multiplient les collèges, organisent les programmes scolaires, créent les classes de niveau. On découvre les bienfaits de l'immersion linguistique pour l'apprentissage des langues anciennes, on met en place un enseignement qui met autant l'accent sur l'exercice que sur l'apprentissage, on multiplie les bourses pour les écoliers pauvres, et bourgeois ou laboureurs réalisent que fournir une éducation solide à leurs enfants peut leur permettre une ascension sociale spectaculaire. Malheureusement, ces avancées ont aussi leur part d'ombre. Les enfants placés en apprentissage ou dans la domesticité de la noblesse s'encanaillent très tôt ; la discipline des collèges se prête à l'institutionnalisation des maltraitances... Au collège parisien de Montaigu (dont la façade donnait sur un gibet !), le maître des études Pierre Tempête était redouté pour une cruauté sans limite : il fit gaver un élève indiscipliné d'excréments humains, puis le fit pendre sous les aisselles, nu et en public, et fouetter jusqu'à l'inconscience...",
   "cap": 4,
   "next": {
    "Éducation d'un précepteur": [
     "Écuyer / Demoiselle de compagnie",
     "Université",
     "Noviciat"
    ],
    "Éducation d'un maître d'armes": [
     "Écuyer / Demoiselle de compagnie",
     "Petite délinquance"
    ],
    "Collège": [
     "Écuyer / Demoiselle de compagnie",
     "Université",
     "Noviciat",
     "Apprentissage",
     "Petite délinquance"
    ],
    "Travail familial": [
     "Noviciat",
     "Apprentissage",
     "Petite délinquance"
    ],
    "École buissonnière": [
     "Écuyer / Demoiselle de compagnie",
     "Noviciat",
     "Apprentissage",
     "Petite délinquance"
    ]
   }
  },
  {
   "key": "roses",
   "title": "Les roses de la vie",
   "ages": "13 à 16 ans",
   "intro": "C'est l'expression utilisée par Ronsard pour inviter ses inspiratrices à profiter de leur jeunesse. Or les inspiratrices de Ronsard étaient souvent très jeunes : Cassandre Salviati a treize ans lorsque Ronsard, âgé de dix-sept ans, la croise dans un bal royal ; Hélène de Surgères a quinze ans, alors que son vieux soupirant a passé les cinquante ans…\nLe XVIe siècle ignore presque toute notion de l'adolescence. Le damoiseau ou la damoiselle de 13 ans sont considérés comme de jeunes adultes qui doivent trouver leur place dans la société. Les aristocrates de vieille noblesse commencent à servir en tant qu'écuyers ou en tant que demoiselles de compagnie, les jeunes gens issus de la noblesse de cloche ou de la haute bourgeoisie suivent des études pour se préparer aux lourdes charges qui seront bientôt les leurs, les jeunes gens destinés à la religion prennent l'habit, et les adolescents des classes moins favorisées sont désormais considérés comme des travailleurs à part entière.",
   "cap": 4
  }
 ],
 "questionnaires": {
  "Q1_Nourrice": {
   "id": "Q1_Nourrice",
   "description": "Parce que votre mère avait fort à faire à la cour (si vous êtes noble), dans le commerce familial (si vous êtes bourgeois) ou encore au service de ses maîtres (s'il s'agissait d'une servante), on a confié l'éducation de vos premières années à une nourrice, logée à demeure si vous êtes noble, ou dans un village si vous êtes d'origine roturière.",
   "stats": [
    "Puissance",
    "Complexion",
    "Sensibilité"
   ],
   "skills": [
    "Chant",
    "Commander"
   ],
   "questions": [
    {
     "text": "Votre nourrice était",
     "options": [
      {
       "text": "Une brave femme de la campagne",
       "skill": "Vénerie"
      },
      {
       "text": "Une vieille nounou pleine de tendresse",
       "skill": "Pose"
      },
      {
       "text": "Une jeune fille-mère abandonnée",
       "skill": "Perspicacité"
      },
      {
       "text": "Une vieille fille confite en dévotion",
       "skill": "Latin"
      },
      {
       "text": "Une grosse paysanne indolente",
       "skill": "Baratin"
      },
      {
       "text": "Une gaillarde dévoreuse d'hommes",
       "skill": "Danse"
      }
     ]
    },
    {
     "text": "Votre compagnon ou compagne préféré(e) était",
     "options": [
      {
       "text": "Votre nourrice",
       "skill": "Cuisine"
      },
      {
       "text": "Un petit frère",
       "skill": "Saut"
      },
      {
       "text": "Une petite soeur",
       "skill": "Baratin"
      },
      {
       "text": "Un grand frère",
       "skill": "Lutte"
      },
      {
       "text": "Une grande soeur",
       "skill": "Danse"
      },
      {
       "text": "Un animal familier",
       "skill": "Dressage"
      }
     ]
    },
    {
     "text": "Votre endroit favori était",
     "options": [
      {
       "text": "Le coin de l'âtre",
       "skill": "Cuisine"
      },
      {
       "text": "La mare aux canards",
       "skill": "Natation"
      },
      {
       "text": "Le colombier",
       "skill": "Fauconnerie"
      },
      {
       "text": "Les écuries",
       "skill": "Équitation"
      },
      {
       "text": "Une niche au fond du grenier",
       "skill": "Se cacher"
      },
      {
       "text": "Une cabane dans un arbre",
       "skill": "Escalade"
      }
     ]
    },
    {
     "text": "Votre jeu préféré était",
     "options": [
      {
       "text": "Tirer la queue du chat",
       "skill": "Esquive"
      },
      {
       "text": "Faire des couronnes de fleurs",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Jouer à chat perché",
       "skill": "Escalade"
      },
      {
       "text": "Jouer à la cachette",
       "skill": "Se cacher"
      },
      {
       "text": "Jouer aux quilles",
       "skill": "Lancer"
      },
      {
       "text": "Jouer à la guerre",
       "skill": "Lutte"
      }
     ]
    }
   ]
  },
  "Q1_Jupes": {
   "id": "Q1_Jupes",
   "description": "",
   "stats": [
    "Sensibilité",
    "Complexion",
    "Savoir"
   ],
   "skills": [
    "Perspicacité",
    "Chant"
   ],
   "questions": [
    {
     "text": "Votre mère était",
     "options": [
      {
       "text": "Une brave femme de la campagne",
       "skill": "Vénerie"
      },
      {
       "text": "Une vieille nounou pleine de tendresse",
       "skill": "Pose"
      },
      {
       "text": "Une jeune fille-mère abandonnée",
       "skill": "Perspicacité"
      },
      {
       "text": "Une vieille fille confite en dévotion",
       "skill": "Latin"
      },
      {
       "text": "Une grosse paysanne indolente",
       "skill": "Baratin"
      },
      {
       "text": "Une gaillarde dévoreuse d'hommes",
       "skill": "Danse"
      }
     ]
    },
    {
     "text": "Votre compagnon ou compagne préféré(e) était",
     "options": [
      {
       "text": "Votre maman",
       "skill": "Pose"
      },
      {
       "text": "Un petit frère",
       "skill": "Saut"
      },
      {
       "text": "Une petite soeur",
       "skill": "Baratin"
      },
      {
       "text": "Un grand frère",
       "skill": "Lutte"
      },
      {
       "text": "Une grande soeur",
       "skill": "Danse"
      },
      {
       "text": "Un animal familier",
       "skill": "Dressage"
      }
     ]
    },
    {
     "text": "Votre endroit favori était",
     "options": [
      {
       "text": "Le coin de l'âtre",
       "skill": "Cuisine"
      },
      {
       "text": "La mare aux canards",
       "skill": "Natation"
      },
      {
       "text": "Le colombier",
       "skill": "Fauconnerie"
      },
      {
       "text": "Les écuries",
       "skill": "Équitation"
      },
      {
       "text": "Une niche au fond du grenier",
       "skill": "Se cacher"
      },
      {
       "text": "Une cabane dans un arbre",
       "skill": "Escalade"
      }
     ]
    },
    {
     "text": "Votre jeu préféré était",
     "options": [
      {
       "text": "Tirer la queue du chat",
       "skill": "Esquive"
      },
      {
       "text": "Faire des couronnes de fleurs",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Galoper sur un cheval de bois",
       "skill": "Équitation"
      },
      {
       "text": "Jouer à la cachette",
       "skill": "Se cacher"
      },
      {
       "text": "Jouer aux quilles",
       "skill": "Lancer"
      },
      {
       "text": "Faire des bulles de savon",
       "skill": "Jongler"
      }
     ]
    }
   ]
  },
  "Q1_Campagne": {
   "id": "Q1_Campagne",
   "description": "",
   "stats": [
    "Adresse",
    "Complexion",
    "Puissance"
   ],
   "skills": [
    "Connaissance des simples",
    "Vénerie"
   ],
   "questions": [
    {
     "text": "La personne chargée de votre éducation était",
     "options": [
      {
       "text": "Un grand-père",
       "skill": "Éloquence"
      },
      {
       "text": "Une grand-mère",
       "skill": "Cuisine"
      },
      {
       "text": "Un vieux serviteur",
       "skill": "Commander"
      },
      {
       "text": "Un prêtre ou un ministre",
       "skill": "Latin"
      },
      {
       "text": "Une vieille tante acariâtre",
       "skill": "Esquive"
      },
      {
       "text": "Une méchante belle-mère",
       "skill": "Discrétion"
      }
     ]
    },
    {
     "text": "Votre compagnon ou compagne préféré(e) était",
     "options": [
      {
       "text": "Un petit gueux de votre hameau et du même âge",
       "skill": "Bagarre"
      },
      {
       "text": "Un petit frère",
       "skill": "Saut"
      },
      {
       "text": "Une petite soeur",
       "skill": "Baratin"
      },
      {
       "text": "Un grand frère",
       "skill": "Lutte"
      },
      {
       "text": "Une grande soeur",
       "skill": "Danse"
      },
      {
       "text": "Un animal familier",
       "skill": "Dressage"
      }
     ]
    },
    {
     "text": "Votre endroit favori était",
     "options": [
      {
       "text": "La soue du cochon",
       "skill": "Saut"
      },
      {
       "text": "Les berges de la rivière",
       "skill": "Natation"
      },
      {
       "text": "Le four à pain",
       "skill": "Cuisine"
      },
      {
       "text": "Le verger du curé/ministre",
       "skill": "Détrousser"
      },
      {
       "text": "Les meules de foin mises à sécher",
       "skill": "Se cacher"
      },
      {
       "text": "Une clairière tranquille",
       "skill": "Escalade"
      }
     ]
    },
    {
     "text": "Votre jeu préféré était",
     "options": [
      {
       "text": "Pêcher la grenouille",
       "skill": "Pêche"
      },
      {
       "text": "Faire des galipettes dans le foin",
       "skill": "Acrobatie"
      },
      {
       "text": "Epouvanter les poules dans la basse-cour",
       "skill": "Intimidation"
      },
      {
       "text": "Jouer à la cachette",
       "skill": "Se cacher"
      },
      {
       "text": "Faire des batailles de boules de neige",
       "skill": "Lancer"
      },
      {
       "text": "Vous bousculer dans le purin avec vos petits camarades",
       "skill": "Lutte"
      }
     ]
    }
   ]
  },
  "Q1_Enfants": {
   "id": "Q1_Enfants",
   "description": "",
   "stats": [
    "Adresse",
    "Complexion",
    "Puissance"
   ],
   "skills": [
    "Bagarre",
    "Discrétion"
   ],
   "questions": [
    {
     "text": "Après votre abandon, vous avez été recueilli par",
     "options": [
      {
       "text": "Les moines du monastère",
       "skill": "Lire/Écrire"
      },
      {
       "text": "Les religieuses d'un couvent",
       "skill": "Cuisine"
      },
      {
       "text": "Les religieuses d'un hôpital",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Un orphelinat dirigé par un ministre",
       "skill": "Chant"
      },
      {
       "text": "Une troupe de mendiants",
       "skill": "Braconnage"
      },
      {
       "text": "Un orphelinat géré par les bourgeois de la ville",
       "skill": "Criée"
      }
     ]
    },
    {
     "text": "Votre compagnon ou compagne préféré(e) était",
     "options": [
      {
       "text": "Un(e) ainé(e) qui vous protégeait",
       "skill": "Discrétion"
      },
      {
       "text": "Le souffre-douleur des petits orphelins",
       "skill": "Bagarre"
      },
      {
       "text": "Un(e) petit(e) que vous traitiez comme un(e) frère/soeur",
       "skill": "Enseigner"
      },
      {
       "text": "Un(e) religieux(se) qui s'occupait de l'orphelinat",
       "skill": "Perspicacité"
      },
      {
       "text": "Un(e) gamin(e) effronté(e)",
       "skill": "Baratin"
      },
      {
       "text": "Le portier de l'orphelinat",
       "skill": "Crochetage"
      }
     ]
    },
    {
     "text": "Votre endroit favori était",
     "options": [
      {
       "text": "Le dortoir",
       "skill": "Se cacher"
      },
      {
       "text": "Le réfectoire",
       "skill": "Cuisine"
      },
      {
       "text": "La cour",
       "skill": "Lutte"
      },
      {
       "text": "La chapelle/le temple",
       "skill": "Chant"
      },
      {
       "text": "Le trajet de la promenade dominicale",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Les arbres du verger",
       "skill": "Escalade"
      }
     ]
    },
    {
     "text": "Votre jeu préféré était",
     "options": [
      {
       "text": "Jouer au loup",
       "skill": "Esquive"
      },
      {
       "text": "Jouer à chat perché",
       "skill": "Escalade"
      },
      {
       "text": "Jouer à la balle",
       "skill": "Jeu de paume"
      },
      {
       "text": "Jouer à la cachette",
       "skill": "Se cacher"
      },
      {
       "text": "Faire des batailles de boules de neige",
       "skill": "Lancer"
      },
      {
       "text": "Provoquer des mêlées générales",
       "skill": "Lutte"
      }
     ]
    }
   ]
  },
  "Q1_Misere": {
   "id": "Q1_Misere",
   "description": "",
   "stats": [
    "Adresse",
    "Complexion",
    "Puissance"
   ],
   "skills": [
    "Se cacher",
    "Détrousser"
   ],
   "questions": [
    {
     "text": "Vous avez été élevé tant bien que mal par",
     "options": [
      {
       "text": "Votre mère, une fille de joie vérolée qui vous oubliait parfois pendant une semaine entière",
       "skill": "Marchandage"
      },
      {
       "text": "Votre père, un pilier de taverne qui vous battait comme plâtre",
       "skill": "Esquive"
      },
      {
       "text": "Une grand-mère maquerelle qui vous prostituait au tout venant",
       "skill": "Pose"
      },
      {
       "text": "Un vieillard aveugle qui se servait de vous pour le guider",
       "skill": "Orientation"
      },
      {
       "text": "Un oncle plus ou moins truand qui vous forçait à voler pour lui",
       "skill": "Détrousser"
      },
      {
       "text": "Un maître mendiant qui vous tailladait et infectait vos plaies pour apitoyer les passants",
       "skill": "Mendier"
      }
     ]
    },
    {
     "text": "Votre compagnon ou compagne préféré(e) était",
     "options": [
      {
       "text": "Un moine/ministre charitable qui s'occupait des pauvres",
       "skill": "Perspicacité"
      },
      {
       "text": "Un vieux rat borgne que vous aviez apprivoisé",
       "skill": "Dressage"
      },
      {
       "text": "Un petit gueux de votre espèce avec qui vous faisiez mille sottises",
       "skill": "Acrobatie"
      },
      {
       "text": "Une vieille sage-femme que l'on disait sorcière et qui vous aimait bien",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Le chef de bande de tous les petits miséreux du quartier",
       "skill": "Bagarre"
      },
      {
       "text": "Un artisan du quartier qui vous donnait parfois une poignée de noix",
       "skill": "Menuiserie"
      }
     ]
    },
    {
     "text": "Votre endroit favori était",
     "options": [
      {
       "text": "La place du marché",
       "skill": "Criée"
      },
      {
       "text": "Les pontons du port",
       "skill": "Natation"
      },
      {
       "text": "Le proche de l'église/du temple",
       "skill": "Mendier"
      },
      {
       "text": "La place d'armes",
       "skill": "Armurerie"
      },
      {
       "text": "L'hospice",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Une ruelle mal famée",
       "skill": "Se cacher"
      }
     ]
    },
    {
     "text": "Votre jeu préféré était",
     "options": [
      {
       "text": "Compisser les bourgeois du haut des arbres ou des toits",
       "skill": "Escalade"
      },
      {
       "text": "Emmêler les cordes à linge tendues par les commères en travers des rues",
       "skill": "Acrobatie"
      },
      {
       "text": "Egarer les files d'aveugles dans les douves ou dans les bacs des tanneurs",
       "skill": "Baratin"
      },
      {
       "text": "Mitrailler les condamnés au pilori avec des mottes de terre et des fruits pourris",
       "skill": "Lancer"
      },
      {
       "text": "Echanger les enseignes de divers boutiques",
       "skill": "Crochetage"
      },
      {
       "text": "Infliger à dix contre un des raclées aux galopins du quartier voisin",
       "skill": "Bagarre"
      }
     ]
    }
   ]
  },
  "Q2_Precepteur": {
   "id": "Q2_Precepteur",
   "description": "Parce que vous êtes issu de l'élite bourgeoise ou aristocratique, vos parents ont décidé de vous attacher à demeure un maître qui vous accompagnera, des années durant, chaque jour de votre vie. Il s'agit sans doute d'un érudit, payé à prix d'or, qui met en œuvre un projet d'éducation humaniste. Cette éducation est le plus souvent réservée aux fils de bonne famille qui ne sont pas envoyés au collège, ainsi qu'aux filles dont on veut orner la beauté des grâces de l'esprit.",
   "stats": [
    "Sensibilité",
    "Entregent",
    "Savoir"
   ],
   "skills": [
    "Latin",
    "Lire/Écrire"
   ],
   "questions": [
    {
     "text": "Quel type d'enfant étiez-vous ?",
     "options": [
      {
       "text": "Mou & paresseux",
       "skill": "Discrétion"
      },
      {
       "text": "Capricieux & insolent",
       "skill": "Éloquence"
      },
      {
       "text": "Docile & assidu",
       "skill": "Calligraphie"
      },
      {
       "text": "Rêveur & étourdi",
       "skill": "Littérature"
      },
      {
       "text": "Renfermé & maladif",
       "skill": "Dessin"
      },
      {
       "text": "Brillant & travailleur",
       "skill": "Grec ancien"
      }
     ]
    },
    {
     "text": "Evoquez une expérience éducative qui vous a marquée",
     "options": [
      {
       "text": "Votre précepteur vous faisait souvent réveiller le matin par des musiciens",
       "skill": "Composition musicale"
      },
      {
       "text": "Votre précepteur vous fit faire divers voyages pour vous familiariser avec le royaume & son histoire",
       "skill": "Cosmographie"
      },
      {
       "text": "Votre précepteur était un érudit allemand ou italien qui ne vous adressait la parole qu'en latin",
       "skill": "Latin"
      },
      {
       "text": "Votre précepteur utilisait des fruits subtilisés en cuisine pour vous entraîner au calcul",
       "skill": "Arithmétique"
      },
      {
       "text": "Votre précepteur vous emmenait souvent de nuit en haut d'une tour ou d'un clocher pour vous apprendre les constellations",
       "skill": "Astronomie"
      },
      {
       "text": "Votre précepteur vous emmenait souvent herborister",
       "skill": "Connaissance des simples"
      }
     ]
    },
    {
     "text": "Quel était votre loisir favori ?",
     "options": [
      {
       "text": "Dévorer romans de chevalerie & romans satiriques",
       "skill": "Littérature"
      },
      {
       "text": "Affronter votre précepteur aux échecs",
       "skill": "Jeux de table"
      },
      {
       "text": "Fréquenter la salle de jeu de paume",
       "skill": "Jeu de paume"
      },
      {
       "text": "Jouer au luth ou à l'épinette la dernière chanson à la mode à la cour",
       "skill": "Instrument de musique 1"
      },
      {
       "text": "Fréquenter les salles d'armes",
       "skill": "Escrime"
      },
      {
       "text": "Suivre les cours d'un maître de danse",
       "skill": "Danse"
      }
     ]
    },
    {
     "text": "Nul n'est parfait... Evoquez une grosse bêtise que vous avez commise à l'époque",
     "options": [
      {
       "text": "Votre précepteur avait des sympathies pour la religion adverse de celle dans laquelle vous étiez élevé, et vous en avez parlé étourdiment à votre père",
       "skill": "Théologie"
      },
      {
       "text": "Au cours d'une partie (jeu de paume, passe d'armes, jeu de société...), vous avez eu l'inconscience de battre à plate couture un petit prince de sang et de vous en vanter",
       "skill": "Pose"
      },
      {
       "text": "En paradant sur un cheval de l'écurie familiale, vous avez perdu le contrôle de l'animal et renversé votre petite soeur, blessée gravement par les sabots de votre monture",
       "skill": "Équitation"
      },
      {
       "text": "Vous avez griffonné de fort méchantes caricatures de l'évêque ou du ministre de votre ville, crayons qui sont tombés entre les mains des autorités et que votre père a dû racheter à prix d'or pour étouffer l'affaire",
       "skill": "Dessin"
      },
      {
       "text": "Au cours d'une algarade très violente avec votre frère, vous l'avez marqué au visage d'un méchant coup de couteau",
       "skill": "Bagarre"
      },
      {
       "text": "Au cours d'un banquet organisé par votre père où était invité un grand personnage de la province, vous avez ricané des citations plus qu'approximatives de ce dernier dans la langue de Platon",
       "skill": "Grec ancien"
      }
     ]
    },
    {
     "text": "Et la punition qui s'en suivit",
     "options": [
      {
       "text": "Vous avez été aussitôt enfermé dans un couvent, pour de long mois",
       "skill": "Théologie"
      },
      {
       "text": "Vous avez reçu le fouet",
       "skill": "Esquive"
      },
      {
       "text": "On vous a interdit d'adresser la parole à un membre de votre famille pendant plusieurs semaines",
       "skill": "Discrétion"
      },
      {
       "text": "On vous a gardé prisonnier dans vos appartements pendant plusieurs mois",
       "skill": "Littérature"
      },
      {
       "text": "On vous a forcé à faire des excuses publiques",
       "skill": "Éloquence"
      },
      {
       "text": "On vous a envoyé à l'étranger",
       "skill": "Langue étrangère"
      }
     ]
    },
    {
     "text": "Evoquez une mésaventure de jeunesse",
     "options": [
      {
       "text": "Vous avez subi les avances insistates d'un vieux courtisan amateur de charmes juvéniles...",
       "skill": "Perspicacité"
      },
      {
       "text": "Avec votre famille, vous avez échappé de peu à une émeute sanglante provoquée par des agitateurs huguenots/papistes",
       "skill": "Esquive"
      },
      {
       "text": "Vous êtes tombé gravement malade, et vous êtes resté plusieurs semaines entre la vie et la mort",
       "skill": "Médecine"
      },
      {
       "text": "Vous avez surpris, de nuit, une réunion secrète entre votre père et plusieurs conjurés réformés/papistes",
       "skill": "Stratégie"
      },
      {
       "text": "Au cours d'une cérémonie organisée par la ville pour honorer l'entrée d'un grand personnage du royaume, vous deviez remettre une corbeille de fleurs au dignitaire en publique - et vous vous êtes trompé de personne",
       "skill": "Étiquette"
      },
      {
       "text": "La demeure paternelle a été ravagée dans un incendie, et vous n'avez eu la vie sauve qu'en vous jetant du haut d'une fenêtre",
       "skill": "Saut"
      }
     ]
    }
   ]
  },
  "Q2_Maitre": {
   "id": "Q2_Maitre",
   "description": "Les cadets de famille des lignées de vieille noblesse sont généralement destinés à la carrière militaire. Il s'agit de les former très tôt au maniement des armes et au commandement. Pour cette raison, leur éducation est souvent confiée aux soins de vieux soldats qui les préparent à la rude vie des camps.",
   "stats": [
    "Puissance",
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Tactique",
    "Escrime"
   ],
   "questions": [
    {
     "text": "Quel type d'enfant étiez-vous ?",
     "options": [
      {
       "text": "Maladroit & couard",
       "skill": "Se cacher"
      },
      {
       "text": "Impétueux & irréfléchi",
       "skill": "Lutte"
      },
      {
       "text": "Colérique et & querelleur",
       "skill": "Intimidation"
      },
      {
       "text": "Rusé & fourbe",
       "skill": "Stratégie"
      },
      {
       "text": "Brutal & autoritaire",
       "skill": "Commander"
      },
      {
       "text": "Grossier & lent",
       "skill": "Forcer"
      }
     ]
    },
    {
     "text": "Evoquez une expérience éducative qui vous a marquée",
     "options": [
      {
       "text": "Votre maître d'armes exigeait toujours que votre équipement soit brillant comme un sou neuf",
       "skill": "Armurerie"
      },
      {
       "text": "Votre maître d'armes vous battait au sang à la moindre insolence",
       "skill": "Étiquette"
      },
      {
       "text": "Votre maître d'armes vous faisait régulièrement charger la quintaine",
       "skill": "Équitation"
      },
      {
       "text": "Votre maître d'armes vous imposait une lame plus courte que celle de vos adversaires",
       "skill": "Esquive"
      },
      {
       "text": "Votre maître d'armes vous entraînait avec un lourd bâton",
       "skill": "Armes d'hast"
      },
      {
       "text": "Votre maître d'armes exigeait que vous ne formuliez jamais une plainte",
       "skill": "Commander"
      }
     ]
    },
    {
     "text": "Quel était votre loisir favori ?",
     "options": [
      {
       "text": "La chasse à court",
       "skill": "Vénerie"
      },
      {
       "text": "Débourrer de jeunes chevaux",
       "skill": "Équitation"
      },
      {
       "text": "Fréquenter les salles de jeu de paume",
       "skill": "Jeu de paume"
      },
      {
       "text": "Paresser au calme sur les toits de la demeure familiale",
       "skill": "Escalade"
      },
      {
       "text": "Pratiquer le jeu d'échecs",
       "skill": "Jeux de table"
      },
      {
       "text": "Suivre les cours d'un maître de danse",
       "skill": "Danse"
      }
     ]
    },
    {
     "text": "Nul n'est parfait... Evoquez une grosse bêtise que vous avez commise à l'époque",
     "options": [
      {
       "text": "En gesticulant avec un pistolet chargé, le coup est parti tout seul et vous avez grièvement blessé un valet",
       "skill": "Arquebusade"
      },
      {
       "text": "Au cours d'une partie (jeu de paume, passe d'armes, jeu de société...), vous avez eu l'inconscience de battre à plate couture un petit prince de sang et de vous en vanter",
       "skill": "Pose"
      },
      {
       "text": "En paradant sur un cheval de l'écurie familiale, vous avez perdu le contrôle de l'animal et renversé votre petite soeur, blessée gravement par les sabots de votre monture",
       "skill": "Équitation"
      },
      {
       "text": "Vous avez renversé une lampe sur le coffre contenant la réserve de poudre à canon de votre maître et n'avez eu que le temps de prendre la fuite avant le feu d'artifice. La moitié d'un bâtiment a été endommagé dans l'explosion",
       "skill": "Artillerie"
      },
      {
       "text": "En voulant faire une farce à l'un de vos camarades, vous avez chargé son mousquet avec trois fois trop de poudre. Le pistolet lui a explosé au visage et lui a arraché deux doigts",
       "skill": "Armurerie"
      },
      {
       "text": "Au cours d'une bataille de boule de neige acharnée, vous avez accidentellement démoli le plus beau vitrail de la collégiale voisine",
       "skill": "Lancer"
      }
     ]
    },
    {
     "text": "Et la punition qui s'en suivit",
     "options": [
      {
       "text": "Vous avez été incorporé en tant que simple tambour dans une compagnie en garnison dans le marquisat de Saluces (sur le versan italien des Alpes)",
       "skill": "Instrument de musique 1"
      },
      {
       "text": "Vous avez été embarqué comme mousse sur un navire de gueux de mer (pirates franco-flamands attaquant les flottes espagnoles en atlantique)",
       "skill": "Navigation"
      },
      {
       "text": "On vous a jeté au cachot pendant de longues semaines",
       "skill": "Crochetage"
      },
      {
       "text": "On vous a confié les besognes d'un simple palefrenier pendant plusieurs mois",
       "skill": "Équitation"
      },
      {
       "text": "Votre maître d'armes vous a battu comme platre - vous avez perdu quelques dents et gagné une ou deux cicatrices dans l'affaire",
       "skill": "Esquive"
      },
      {
       "text": "On vous a menacé de vous tonsurer et de vous enfermer dans un cloître",
       "skill": "Discrétion"
      }
     ]
    },
    {
     "text": "Evoquez une mésaventure de jeunesse",
     "options": [
      {
       "text": "Au cours d'une partie de chasse, vous avez sauvé in-extremis votre père tombé en travers de la charge d'un vieux sanglier solitaire",
       "skill": "Armes d'hast"
      },
      {
       "text": "Vous avez assisté à un soulèvement de la paysannerie contre les impots, réprimée dans le sang par un détachement de l'armée royale",
       "skill": "Tactique"
      },
      {
       "text": "Au cours d'une passe d'armes, vous avez été accidentellement navré d'un fort méchant coup d'épée, et votre vie n'a tenue qu'à un fil pendant plusieurs semaines",
       "skill": "Médecine"
      },
      {
       "text": "Alors que vous accompagniez votre mère dans un voyage, vous avez été attaqué par une troupe de malandrin, vous avez su donner plusieurs ordres à votre escorte qui lui ont permis de se dégager du traquenard",
       "skill": "Commander"
      },
      {
       "text": "Au cours d'une cérémonie officielle à laquelle assistait un grand personnage du royaume, vous avez servi de page au dignitaire",
       "skill": "Étiquette"
      },
      {
       "text": "Acculé au fond d'une ruelle par deux gueux assez inquiétants, vous avez réussi à vous dégager en les menançant de votre dague",
       "skill": "Intimidation"
      }
     ]
    }
   ]
  },
  "Q2_College": {
   "id": "Q2_College",
   "description": "Les fils de familles aisées sont souvent envoyés dans des collèges pour parfaire leur éducation. Il s'agit d'établissements assez coûteux et uniquement réservés aux garçons (c'est seulement en Lorraine à la fin du XVIe siècle qu'ouvriront les premières écoles de filles).\nCes collèges n'ouvrent guère que dans les plus grandes villes du royaume, et ne possèdent généralement pas de pensionnat. Pour étudier, l'écolier doit donc s'expatrier et trouver à loger chez l'habitant. En général, les écoliers s'installent chez un pédagogue, une sorte de tuteur scolaire, payé fort cher, qui surveille de près les études de ses pensionnaires et veille également à les nourrir et à les habiller. Il arrive souvent que les écoliers restent chez leur pédagogue durant toute la durée de leurs études et ne voient donc point leur famille pendant plusieurs années.\nA l'intérieur même du collège, la discipline est rude - le fouet est une punition courante - et la cohabitation entre les écoliers est parfois houleuse - bagarres et règlements de compte sont fréquents.\nLa qualité de l'enseignement varie d'un établissement à l'autre. Montaigne s'est plaint de l'absurdité des méthodes pédagogiques du collège de Bordeaux, et prétend y avoir perdu en trois ans tout son latin et tout son grec. En revanche, le collège de Coqueret, où enseignait un grand humaniste comme Dorat, fut par exemple le berceau de la Pléiade.",
   "stats": [
    "Sensibilité",
    "Entregent",
    "Savoir"
   ],
   "skills": [
    "Latin",
    "Lire/Écrire"
   ],
   "questions": [
    {
     "text": "Quel type d'enfant étiez-vous ?",
     "options": [
      {
       "text": "Sage & besogneux",
       "skill": "Calligraphie"
      },
      {
       "text": "Brillant & insolent",
       "skill": "Éloquence"
      },
      {
       "text": "Turbulent & brutal",
       "skill": "Bagarre"
      },
      {
       "text": "Intelligent & travailleur",
       "skill": "Grec ancien"
      },
      {
       "text": "Malin & tire-au-flanc",
       "skill": "Baratin"
      },
      {
       "text": "Timoré & bègue",
       "skill": "Discrétion"
      }
     ]
    },
    {
     "text": "Evoquez une expérience éducative qui vous a marquée",
     "options": [
      {
       "text": "Vous avez passé des nuits blanches à recopier des livres que vous deviez étudier en classe, car les acheter était bien au dessus de vos moyens",
       "skill": "Lire/Écrire"
      },
      {
       "text": "Votre maîtrise de latin exigeait que vous improvisassiez des discours en classe sur le mode cicéronnien",
       "skill": "Latin"
      },
      {
       "text": "Votre maître de grec vous faisait écrire de la poésie en exigeant que vous imitiez le style anacréontique",
       "skill": "Grec ancien"
      },
      {
       "text": "Votre maître de mathématique se livra avec votre classe à une expérience pédagogique qui fut fort critiquée par ses confrères et par l'évêché : il vous imposa d'utiliser des chiffres arabes et non romains",
       "skill": "Arithmétique"
      },
      {
       "text": "Un de vos maître vous fit lire tous les grands historiens de l'antiquité (Thucydide, Tacite, Pline, etc...)",
       "skill": "Cosmographie"
      },
      {
       "text": "Votre maître de chant fit travailler votre classe pour en faire la chorale de l'églie/du temple",
       "skill": "Chant"
      }
     ]
    },
    {
     "text": "Quel était votre loisir favori ?",
     "options": [
      {
       "text": "Dévorer les oeuvres des poètes de cour, oeuvres rigoureusement interdites au collège",
       "skill": "Littérature"
      },
      {
       "text": "Faire des parties de jeu de paume dans la cour du collège",
       "skill": "Jeu de paume"
      },
      {
       "text": "Faire le mur pour aller flâner en ville",
       "skill": "Escalade"
      },
      {
       "text": "Dormir au fond de la salle de cours",
       "skill": "Se cacher"
      },
      {
       "text": "Participer à la préparation des pièces de théâtre édifiantes que les élèves et les maîtres du collèges donnaient annuellement en l'honneur des dignitaires locaux",
       "skill": "Comédie"
      },
      {
       "text": "Suivre les cours d'un maître de musique",
       "skill": "Instrument de musique 1"
      }
     ]
    },
    {
     "text": "Nul n'est parfait... Evoquez une grosse bêtise que vous avez commise à l'époque",
     "options": [
      {
       "text": "Vous avez fait une caricature fort drôle du recteur du collège, que vous avez malheureusement égarée, et qui s'est retrouvée entre les mains du recteur susnommé",
       "skill": "Dessin"
      },
      {
       "text": "Au cours d'une rixe avec un autre élève, vous avez tiré le couteau. La bagarre a dégénéré en bataille rangée de collégiens, mais au cours de laquelle une dizaine de jeunes gens furent plus ou moins grièvement blessés",
       "skill": "Bagarre"
      },
      {
       "text": "Pendant un cours de réthorique, vous avez soutenu crânement un point de vue épicurien ; une telle impiété a rendue votre professeur livide de rage et a généré une cascade de problèmes",
       "skill": "Philosophie"
      },
      {
       "text": "Un de vos camarades vous a dénoncé pour avoir pastiché de façon satirique quelques psaumes. Le scandale a ébranlé tout le collège et aurait même été répercuté auprès de l'évêque ou du ministre local",
       "skill": "Théologie"
      },
      {
       "text": "Vous avez fait traitreusement un croc-en-jambe a un maître haï pendant l'un de ses cours. Malheureusement, le pauvre homme s'est cassé un bras dans sa chute",
       "skill": "Lutte"
      },
      {
       "text": "Au cours d'une bataille de boule de neige acharnée, vous avez accidentellement démoli le plus beau vitrail de la collégiale voisine",
       "skill": "Lancer"
      }
     ]
    },
    {
     "text": "Et la punition qui s'en suivit",
     "options": [
      {
       "text": "Vous avez été aussitôt enfermé dans un couvent, pour de longs mois",
       "skill": "Théologie"
      },
      {
       "text": "Vous avez été fouetté d'importance",
       "skill": "Esquive"
      },
      {
       "text": "Vous avez dû vous arranger avec votre pédagogue et votre famille pour verser un lourd dédommagement",
       "skill": "Marchandage"
      },
      {
       "text": "Vous êtes devenu la tête de turc de tout le collège",
       "skill": "Discrétion"
      },
      {
       "text": "On vous a forcé à faire des excuses publiques",
       "skill": "Éloquence"
      },
      {
       "text": "Votre famille et votre pédagogue ont suspendu vos frais courants",
       "skill": "Mendier"
      }
     ]
    },
    {
     "text": "Evoquez une mésaventure de jeunesse",
     "options": [
      {
       "text": "Votre pédagogue appartenait à la religion opposée à la vôtre et fit pression sur vous pour vous faire abjurer",
       "skill": "Théologie"
      },
      {
       "text": "Un de vos maîtres fut accusé d'hérésie et se défendit brillamment dans le procès qui lui fut intenté",
       "skill": "Droit"
      },
      {
       "text": "Un de vos maîtres était un adepte du grand art et vous initia secrètement à l'art de Lulle",
       "skill": "Alchimie"
      },
      {
       "text": "La peste ravagea la ville et le collège où vous poursuiviez vos études. Pour vous protéger, vous vous êtes inondé de parfum et vous portiez des vêtements imprégnés de fumées aromatiques",
       "skill": "Parfumerie"
      },
      {
       "text": "Une émeute populaire souleva la ville où vous étudiiez contre les collecteurs d'impôts. Le gouverneur militaire local la réprima dans le sang",
       "skill": "Stratégie"
      },
      {
       "text": "Vous avez eu de graves problèmes d'argent à force de jouer dans les tripots où vous vous esquiviez après les cours",
       "skill": "Jeux de dés"
      }
     ]
    }
   ]
  },
  "Q2_Famillial": {
   "id": "Q2_Famillial",
   "description": "Dans les familles modestes, l'enfant est mis à contribution dès qu'il est en âge de travailler. Il doit aider ses parents, rapporter de quoi subvenir aux besoins des siens et s'occupe fréquemment des petits frères et des petites sœurs qui ne sont pas encore en âge de se prendre en charge. La journée de travail d'un enfant est souvent aussi longue et pénible que celle d'un adulte.",
   "stats": [
    "Adresse",
    "Complexion",
    "Entregent"
   ],
   "skills": [
    "Discrétion",
    {
     "pick": 1,
     "from": [
      "Cuisine",
      "Criée",
      "Menuiserie",
      "Travail du cuir",
      "Verrerie",
      "Braconnage",
      "Céramique",
      "Couture",
      "Filage"
     ]
    }
   ],
   "questions": [
    {
     "text": "Quel type d'enfant étiez-vous ?",
     "options": [
      {
       "text": "Sage & besogneux",
       "skill": {
        "pick": 1,
        "from": [
         "Cuisine",
         "Criée",
         "Menuiserie",
         "Travail du cuir",
         "Verrerie",
         "Braconnage",
         "Céramique",
         "Couture",
         "Filage"
        ]
       }
      },
      {
       "text": "Mou & paresseux",
       "skill": "Se cacher"
      },
      {
       "text": "Turbulent & brutal",
       "skill": "Bagarre"
      },
      {
       "text": "Intelligent & travailleur",
       "skill": {
        "pick": 1,
        "from": [
         "Comptabilité",
         "Connaissance des simples",
         "Parfumerie",
         "Évaluation",
         "Marchandage"
        ]
       }
      },
      {
       "text": "Malin & tire-au-flanc",
       "skill": "Baratin"
      },
      {
       "text": "Naïf & maladroit",
       "skill": "Forcer"
      }
     ]
    },
    {
     "text": "Evoquez une expérience éducative qui vous a marquée",
     "options": [
      {
       "text": "Vos parents vous ont martelé pendant des années que : Un sou est un sou",
       "skill": "Évaluation"
      },
      {
       "text": "Vos parents étaient intransigeants sur le chapitre de l'ordre : chaque chose a sa place",
       "skill": "Intendance"
      },
      {
       "text": "Votre père vous a enseigné qu'un bon artisan se reconnaît à ses bons outils",
       "skill": "Menuiserie"
      },
      {
       "text": "Un pourpoint ou des chausses, selon votre famille, c'est fait pour durer au moins vingt ans. La preuve : votre mère portait les chemises de votre défunte grand-mère",
       "skill": "Couture"
      },
      {
       "text": "Vos parents ont passé leur temps à vous répéter que : Un tien vaut mieux que deux tu l'auras",
       "skill": "Comptabilité"
      },
      {
       "text": "Votre père vous répétait continuellement qu'il faut battre le fer tant qu'il est chaud",
       "skill": "Forge"
      }
     ]
    },
    {
     "text": "Quel était votre loisir favori ?",
     "options": [
      {
       "text": "Dévorer un pain tout chaud à peine sorti du four communal",
       "skill": "Cuisine"
      },
      {
       "text": "Sculpter au couteau des morceaux de bois",
       "skill": "Sculpture"
      },
      {
       "text": "Écouter les vieux conteurs à la veillée",
       "skill": "Éloquence"
      },
      {
       "text": "Entreprendre des jacasseries interminables au lavoir",
       "skill": "Baratin"
      },
      {
       "text": "Aller faire un somme au bord d'un point d'eau en taquinant le poisson",
       "skill": "Pêche"
      },
      {
       "text": "Prendre part aux farandoles des fêtes et des jours chômés",
       "skill": "Danse"
      }
     ]
    },
    {
     "text": "Nul n'est parfait... Evoquez une grosse bêtise que vous avez commise à l'époque",
     "options": [
      {
       "text": "Vous avez indiqué le chemin du bourg voisin à une bande de soldats dépenaillés qui cherchaient leur route. Vous avez appris le lendemain que les soudards avaient mis la localité à sac, violé quelques filles et tué plusieurs personnes",
       "skill": "Perspicacité"
      },
      {
       "text": "Vous avez mal éteint l'âtre un soir d'hiver ; la demeure familiale a été embrasée au cours de la nuit par un feu de cheminée. Vous n'avez dû la vie sauve qu'à un bond périlleux par la fenêtre du premier étage",
       "skill": "Saut"
      },
      {
       "text": "Vous avez calomnié une vieille voisine qui vous avait surpris en train de voler des poires dans son jardin. Vous l'avez accusée à tort de sorcellerie ; les conséquences de votre mensonge furent terribles, puisque la malheureuse fut traduite devant un tribunal religieux et brûlée en place publique",
       "skill": "Éloquence"
      },
      {
       "text": "Un jour que vous n'aviez pas envie de vous lever, vous avez joué un bon tour à vos parents : vous leur avez fait croire que vous souffriez des premières atteintes de la peste. La farce alla plus loin que prévu, puisque la maison familiale fut condamnée sur édit municipal et que vous avez bien failli crever de faim avec votre famille pendant le mois de quarantaine que vous avez passé murés vifs",
       "skill": "Médecine"
      },
      {
       "text": "Vous vous êtes un jour glissé dans le clocher de l'église/du temple local, et vous avez décidé un peu bêtement de sonner les cloches. Malheureusement, la population crut qu'on sonnait le tocsin et un vent de panique souffla sur la localité pendant que de toutes parts, la bourgeoisie sous les armes accourait vers les remparts ou la maison de ville",
       "skill": "Se cacher"
      },
      {
       "text": "En vous bousculant avec vos camarades au cours d'une procession, vous avez trébuché et vous vous êtes étalé au milieu des porteurs de la statue de la Sainte Vierge, provoquant la dégringolade générale des porteurs et de la Madone",
       "skill": "Lutte"
      }
     ]
    },
    {
     "text": "Et la punition qui s'en suivit",
     "options": [
      {
       "text": "Vous avez été jeté au fond d'un cachot pendant plusieurs semaines",
       "skill": "Crochetage"
      },
      {
       "text": "Votre père vous a presque tué à coups de poing",
       "skill": "Esquive"
      },
      {
       "text": "Vous avez passé deux jours au pilori, cible idéale des quolibets, des jets de pierres et de fruits pourris",
       "skill": "Mendier"
      },
      {
       "text": "Vous avez été jeté dehors par vos parents et vous avez désormais logé dans l'enclos des poules et des cochons",
       "skill": "Dressage"
      },
      {
       "text": "Vous avez dû faire un petit métier pendant des années dans la rue pour rembourser les dégâts que vous aviez commis",
       "skill": "Criée"
      },
      {
       "text": "Vous êtes devenu le paria de toute la bourgade",
       "skill": "Discrétion"
      }
     ]
    },
    {
     "text": "Evoquez une mésaventure de jeunesse",
     "options": [
      {
       "text": "Vous avez sauvé votre petit frère, sauvagement attaqué par une bande de chiens errants",
       "skill": "Vénerie"
      },
      {
       "text": "Une crue de printemps a inondé votre quartier, et vous avez dû subsister pendant deux semaines dans une demeure envahie par une eau aux courants traîtres",
       "skill": "Natation"
      },
      {
       "text": "Par un hiver de grande disette, vous êtes allé régulièrement dans les bois poser des collets pour nourrir votre famille",
       "skill": "Braconnage"
      },
      {
       "text": "En allant tirer de l'eau un matin aux aurores, votre pied a glissé et vous avez chuté la tête la première au fond du puits. Seul et sans secours, vous avez dû vous hisser par vos propres moyens jusqu'à la surface",
       "skill": "Escalade"
      },
      {
       "text": "Une émeute populaire souleva votre bourgade contre les collecteurs d'impôts. Le gouverneur militaire local la réprima dans le sang",
       "skill": "Bagarre"
      },
      {
       "text": "Vous avez été le témoin involontaire de l'assassinat d'un gentilhomme par plusieurs spadassins dans une ruelle. Les magistrats du parlement local firent appel à votre témoignage pour démasquer les meurtriers",
       "skill": "Droit"
      }
     ]
    }
   ]
  },
  "Q2_EcoleBuiss": {
   "id": "Q2_EcoleBuiss",
   "description": "Très souvent, l'éducation de l'enfant est négligée. Livré à lui-même, l'enfant devient un petit sauvageon épris de liberté, toujours prêt à toutes les polissonneries. Il apprend la vie sur le tas, et, paradoxalement, mûrit souvent plus vite que ses camarades bénéficiant d'une meilleure éducation. Certains grands hommes du XVIe siècle eurent ainsi une jeunesse libre et vagabonde : Pierre de Ronsard ou Joachim du Bellay, par exemple, qui n'apprirent leurs « humanités » que fort tard...",
   "stats": [
    "Adresse",
    "Complexion",
    "Puissance"
   ],
   "skills": [
    "Bagarre",
    "Saut"
   ],
   "questions": [
    {
     "text": "Quel type d'enfant étiez-vous ?",
     "options": [
      {
       "text": "Gaillard & effronté",
       "skill": "Intimidation"
      },
      {
       "text": "Rêveur & vagabond",
       "skill": "Orientation"
      },
      {
       "text": "Vif & espiègle",
       "skill": "Détrousser"
      },
      {
       "text": "Furtif & solitaire",
       "skill": "Se cacher"
      },
      {
       "text": "Sociable & fort en gueule",
       "skill": "Lutte"
      },
      {
       "text": "Curieux & intrépide",
       "skill": "Escalade"
      }
     ]
    },
    {
     "text": "Evoquez une expérience éducative qui vous a marquée",
     "options": [
      {
       "text": "En servant de coursier pour transmettre des messages ou de menus objets, il y avait toujours moyen de gagner un fruit, une piécette un quignon de pain",
       "skill": "Mendier"
      },
      {
       "text": "C'est en jouant à l'empoté ou au balourd qu'on esquive corvées et jours d'école",
       "skill": "Comédie"
      },
      {
       "text": "À force de traîner vos guêtres dans les écuries de l'auberge voisine. vous avez fini par développer une grande affinité avec les chevaux",
       "skill": "Équitation"
      },
      {
       "text": "Le meilleur moyen de se glisser au premier rang d'une foule pour assister à un spectacle ou à une exécution, c'est encore de jouer des coudes et d'écraser quelques orteils",
       "skill": "Lutte"
      },
      {
       "text": "Le meilleur moyen de faire oublier une impertinence ou une sottise, c'est de faire rire en faisant le pitre",
       "skill": "Acrobatie"
      },
      {
       "text": "Pour filer à l'anglaise, rien de plus efficace que de passer l'air innocent comme si de rien n'était",
       "skill": "Discrétion"
      }
     ]
    },
    {
     "text": "Quel était votre loisir favori ?",
     "options": [
      {
       "text": "Lapider à coups de trognons de chou les condamnés au pilori",
       "skill": "Lancer"
      },
      {
       "text": "Vous glisser subrepticement sous les tables des tavernes pour vider tous les fonds de pichet laissés sans surveillance",
       "skill": "Dive bouteille"
      },
      {
       "text": "Assister aux farces représentées sur la grand place les jours de marché",
       "skill": "Comédie"
      },
      {
       "text": "Participer aux mômeries et farandoles des jours de fête",
       "skill": "Danse"
      },
      {
       "text": "Vous goinfrer à vous en faire crever la panse",
       "skill": "Cuisine"
      },
      {
       "text": "Surprendre les lavandières les plus grasses en plein travail et les pousser à l'eau",
       "skill": "Natation"
      }
     ]
    },
    {
     "text": "Nul n'est parfait... Evoquez une grosse bêtise que vous avez commise à l'époque",
     "options": [
      {
       "text": "Vous avez tenté de subtiliser une miche de pain appétissante de l'étal d'un boulanger et vous avez été pris la main dans le sac",
       "skill": "Détrousser"
      },
      {
       "text": "Sans tenir compte des mises en garde, vous avez emmené vos petits frères et sœurs dans une rivière réputée dangereuse. Un de vos petits frères s'est noyé dans un trou d'eau",
       "skill": "Natation"
      },
      {
       "text": "Dans un embarras de chariots à la croisée de deux rues, vous avez eu la riche idée de percer un tonneau du chargement d'un des attelages arrêtés - juste une mauvaise farce, histoire de rire un bon coup en voyant tous les gueux courir derrière le chariot pour boire à la régalade. Malheureusement, le vin était destiné à la table du prévột royal...",
       "skill": "Dive bouteille"
      },
      {
       "text": "Trois gaillards vous payèrent un soir pour monter la garde au coin d'une ruelle et les avertir si le guet venait à passer. Ils prétendaient vouloir enlever la maîtresse de l'un d'entre eux. En fait, ils montèrent un guet-apens et assassinèrent un gentilhomme presque sous vos yeux - et vous vous êtes retrouvé impliqué bien malgré vous dans une sale histoire dont vous ne saviez pas grand-chose",
       "skill": "Perspicacité"
      },
      {
       "text": "Vous vous êtes un jour glissé dans le clocher de l'église/du temple local, et vous avez décidé un peu bêtement de sonner les cloches. Malheureusement, la population crut qu'on sonnait le tocsin et un vent de panique souffla sur la localité pendant que de toutes parts, la bourgeoisie sous les armes accourait vers les remparts ou la maison de ville",
       "skill": "Se cacher"
      },
      {
       "text": "En vous bousculant avec vos camarades au cours d'une procession vous avez trébuché et vous vous êtes étalé au milieu des porteurs de la statue de la Sainte Vierge, provoquant la dégringolade générale des porteurs et de la Madone",
       "skill": "Lutte"
      }
     ]
    },
    {
     "text": "Et la punition qui s'en suivit",
     "options": [
      {
       "text": "Vous avez été jeté au fond d'un cachot pendant plusieurs semaines",
       "skill": "Crochetage"
      },
      {
       "text": "Votre père vous a presque tué à coups de poing",
       "skill": "Esquive"
      },
      {
       "text": "Vous avez passé deux jours au pilori, cible idéale des quolibets, des jets de pierres et de fruits pourris",
       "skill": "Mendier"
      },
      {
       "text": "Vous avez été jeté dehors par vos parents et vous avez désormais logé dans l'enclos des poules et des cochons",
       "skill": "Dressage"
      },
      {
       "text": "Vous avez dû faire un petit métier pendant des années dans la rue pour rembourser les dégâts que vous aviez commis",
       "skill": "Criée"
      },
      {
       "text": "Vous êtes devenu le paria de toute la bourgade",
       "skill": "Discrétion"
      }
     ]
    },
    {
     "text": "Evoquez une mésaventure de jeunesse",
     "options": [
      {
       "text": "Vous avez sauvé votre petit frère, sauvagement attaqué par une bande de chiens errants",
       "skill": "Vénerie"
      },
      {
       "text": "Une crue de printemps a inondé votre quartier, et vous avez dû subsister pendant deux semaines dans une demeure envahie par une eau aux courants traîtres",
       "skill": "Natation"
      },
      {
       "text": "Par un hiver de grande disette, vous êtes allé régulièrement dans les bois poser des collets pour nourrir votre famille",
       "skill": "Braconnage"
      },
      {
       "text": "Une bande de mendiants a tenté de vous enlever et de vous mutiler pour apitoyer les passants et faire de vous une nouvelle source de revenus",
       "skill": "Esquive"
      },
      {
       "text": "Une émeute populaire souleva votre bourgade contre les collecteurs d'impôts. Le gouverneur militaire local la réprima dans le sang",
       "skill": "Bagarre"
      },
      {
       "text": "Un moine dominicain prit une tache de naissance dont vous êtes affublé pour la marque du diable et tenta de vous faire traduire devant un tribunal religieux",
       "skill": "Droit"
      }
     ]
    }
   ]
  },
  "Q3_Ecuyer": {
   "id": "Q3_Ecuyer",
   "description": "Vous êtes entré au service d'un grand personnage de la province ou du royaume à la fois pour le servir et pour apprendre les armes et la politique. La situation de l'écuyer varie beaucoup en fonction de la fortune et du tempérament de son seigneur ; certains ne sont guère mieux traités que des valets, d'autres sont honorés comme de véritables secrétaires d'Etat. La position d'écuyer reste cependant souvent la première étape d'une carrière politique ou militaire au sein de la noblesse.",
   "stats": [
    "Complexion",
    "Adresse",
    "Puissance"
   ],
   "skills": [
    "Bagarre",
    "Saut"
   ],
   "questions": [
    {
     "text": "Quel fut le type de milieu dans lequel vous avez offert vos services d'écuyer ?",
     "options": [
      {
       "text": "Vous êtes entré au service d'un obscur hobereau de province",
       "skill": "Équitation"
      },
      {
       "text": "Vous êtes entré au service d'un vieil aristocrate rompu à toutes les courtisaneries",
       "skill": "Pose"
      },
      {
       "text": "Vous êtes entré au service d'un capitaine d'armes fanatiquement va-t-en-guerre",
       "skill": "Tactique"
      },
      {
       "text": "Vous êtes entré au service d'un baron récemment converti au calvinisme",
       "skill": "Théologie"
      },
      {
       "text": "Vous êtes entré au service d'un gentilhomme mêlé et érudit",
       "skill": "Philosophie"
      },
      {
       "text": "Vous êtes entré au service d'un gentilhomme pathologiquement comploteur",
       "skill": "Stratégie"
      }
     ]
    },
    {
     "text": "Quelle était votre fonction auprès de votre maître ?",
     "options": [
      {
       "text": "Messager secret",
       "skill": "Discrétion"
      },
      {
       "text": "Compagnon de débauche",
       "skill": "Dive bouteille"
      },
      {
       "text": "Compagnon d'armes",
       "skill": "Main gauche"
      },
      {
       "text": "Confident",
       "skill": "Perspicacité"
      },
      {
       "text": "Serviteur corvéable à volonté",
       "skill": "Intendance"
      },
      {
       "text": "Secrétaire",
       "skill": "Lire/Écrire"
      }
     ]
    },
    {
     "text": "Quels étaient vos loisirs ?",
     "options": [
      {
       "text": "Vous fréquentiez régulièrement les salles de jeu de paume",
       "skill": "Jeu de paume"
      },
      {
       "text": "Vous fréquentiez assidûment tavernes et tripots",
       "skill": "Jeux de dés"
      },
      {
       "text": "Vous appréciiez tout particulièrement les parties de chasse en compagnie des filles de votre maître",
       "skill": "Fauconnerie"
      },
      {
       "text": "Vous étiez un spectateur passionné de joutes",
       "skill": "Armes d'hast"
      },
      {
       "text": "Vous couriez drapiers, tailleurs, orfèvres et parfumeurs pour vous vêtir avec une élégance ostentatoire et scandaleuse",
       "skill": "Pose"
      },
      {
       "text": "Vous passiez tous vos moments de liberté dans les écuries les plus illustres par passion pour les chevaux",
       "skill": "Équitation"
      }
     ]
    },
    {
     "text": "Qui était votre meilleur ami ?",
     "options": [
      {
       "text": "Votre maître",
       "skill": "Étiquette"
      },
      {
       "text": "Un valet que vous eûtes quelque temps à votre service",
       "skill": "Commander"
      },
      {
       "text": "Un vieux sergent débonnaire",
       "skill": "Arquebusade"
      },
      {
       "text": "Un jeune courtisan insolent et plein d'esprit",
       "skill": "Baratin"
      },
      {
       "text": "L'homme de main de votre maître",
       "skill": "Main gauche"
      },
      {
       "text": "Le fils de votre maître",
       "skill": "Stratégie"
      }
     ]
    },
    {
     "text": "Comment viviez-vous votre religion ?",
     "options": [
      {
       "text": "Vous étiez catholique/protestant par éducation et conformisme, mais sans ferveur particulière",
       "skill": "Baratin"
      },
      {
       "text": "La religion était le dernier de vos soucis",
       "skill": "Jeux de dés"
      },
      {
       "text": "Vous étiez un zélateur fanatique de votre religion",
       "skill": "Bagarre"
      },
      {
       "text": "Vous donniez tous les signes extérieurs de la dévotion par pur opportunisme",
       "skill": "Chant"
      },
      {
       "text": "Vous étiez pieux mais tolérant",
       "skill": "Stratégie"
      },
      {
       "text": "Vous étiez tourmenté par le doute et hésitiez sans cesse entre Catholicisme et Réforme",
       "skill": "Philosophie"
      }
     ]
    },
    {
     "text": "Quelles étaient vos ambitions ?",
     "options": [
      {
       "text": "Devenir un grand capitaine",
       "skill": "Tactique"
      },
      {
       "text": "Devenir une éminence grise du pouvoir royal",
       "skill": "Stratégie"
      },
      {
       "text": "Gagner de nouveaux quartiers de noblesse",
       "skill": "Héraldique"
      },
      {
       "text": "Faire un riche mariage qui vous apporterait une alliance puissante et renflouerait la fortune familiale",
       "skill": "Baratin"
      },
      {
       "text": "Devenir la plus fine lame du royaume",
       "skill": "Escrime"
      },
      {
       "text": "Transmettre à vos futurs enfants votre nom, vos terres et votre honneur vierges de toute tache",
       "skill": "Étiquette"
      }
     ]
    },
    {
     "text": "Une mésaventure qui vous est arrivée à l'époque",
     "options": [
      {
       "text": "Vous avez servi de second à votre maître dans une affaire d'honneur qui s'est réglée au pied d'un rempart, l'épée à la main",
       "skill": "Escrime"
      },
      {
       "text": "Au cours d'un accrochage sur la frontière, vous avez échangé une fusillade nourrie avec un détachement d'arquebusiers impériaux",
       "skill": "Arquebusade"
      },
      {
       "text": "Vous avez abattu une distance de cinquante lieues en trois jours pour porter un message urgent à votre maître",
       "skill": "Équitation"
      },
      {
       "text": "Vous avez servi de garde du corps à votre maître lors de ses nombreuses visites nocturnes à une maîtresse de haut rang",
       "skill": "Instrument de musique 1"
      },
      {
       "text": "Vous avez dû apporter les premiers secours à votre maître, grièvement blessé au cours d'une partie de chasse par une chute de cheval",
       "skill": "Chirurgie"
      },
      {
       "text": "Vous avez accompagné votre maître au cours d'une mission diplomatique à la cour pontificale",
       "skill": "Italien"
      }
     ]
    },
    {
     "text": "Quel fut votre premier amour ?",
     "options": [
      {
       "text": "Une comtesse mariée, plus âgée que vous, qui n'eut pour vous qu'une toquade mais qui vous fit souffrir",
       "skill": "Éloquence"
      },
      {
       "text": "Une jeune demoiselle de compagnie, pleine de grâce et de fraîcheur, quelque peu coquette",
       "skill": "Danse"
      },
      {
       "text": "Une petite servante gaie et mutine",
       "skill": "Baratin"
      },
      {
       "text": "La jeune femme de votre vieux maître, avec laquelle vous avez eu une relation tacite, platonique et désespérée",
       "skill": "Littérature"
      },
      {
       "text": "Une fille de joie des bas quartiers, plus intéressée par votre bourse que par votre personne",
       "skill": "Marchandage"
      },
      {
       "text": "Un jeune gentilhomme gracieux et inverti, qui vous initia à des pratiques interdites",
       "skill": "Lutte"
      }
     ]
    }
   ]
  },
  "Q3_Demoiselle": {
   "id": "Q3_Demoiselle",
   "description": "Vous êtes entrée au service d'une grande dame de la province ou du royaume à la fois pour la servir et pour être introduite auprès de la bonne société. Une demoiselle de compagnie, en raison de sa jeunesse, est fréquemment courtisée et occupe une place idéale pour avoir des amants (si elle n'est guère sérieuse) ou pour trouver un mari. Le but généralement poursuivi par ces jeunes filles est la recherche d'un riche parti qui leur donnera une position au sein de la noblesse. Mais la vie de cour à laquelle participe une demoiselle de compagnie est également riche d'enseignements artistiques, politiques et humains.",
   "stats": [
    "Sensibilité",
    "Entregent",
    "Adresse"
   ],
   "skills": [
    "Couture",
    "Étiquette"
   ],
   "questions": [
    {
     "text": "Quel fut le type de milieu dans lequel vous avez offert vos services de demoiselle de compagnie ?",
     "options": [
      {
       "text": "Vous êtes entrée au service d'une dame quelconque de petite noblesse",
       "skill": "Filage"
      },
      {
       "text": "Vous êtes entrée au service d'une vieille aristocrate rompue à toutes les courtisaneries",
       "skill": "Perspicacité"
      },
      {
       "text": "Vous êtes entrée au service d'une dame renommée pour sa finesse et son érudition",
       "skill": "Littérature"
      },
      {
       "text": "Vous êtes entrée au service d'une dame récemment convertie au calvinisme",
       "skill": "Chant"
      },
      {
       "text": "Vous êtes entrée au service d'une dame volage aux nombreux amants",
       "skill": "Comédie"
      },
      {
       "text": "Vous êtes entrée au service d'une intrigante impliquée dans nombreux complots",
       "skill": "Droit"
      }
     ]
    },
    {
     "text": "Quelle était votre fonction auprès de votre maîtresse ?",
     "options": [
      {
       "text": "Messagère",
       "skill": "Discrétion"
      },
      {
       "text": "Vous faisiez office de chaperon lors de ses rendez-vous galants",
       "skill": "Se cacher"
      },
      {
       "text": "Lectrice",
       "skill": "Lire/Écrire"
      },
      {
       "text": "Confidente",
       "skill": "Perspicacité"
      },
      {
       "text": "Musicienne",
       "skill": "Instrument de musique 1"
      },
      {
       "text": "Habilleuse",
       "skill": "Maquillage"
      }
     ]
    },
    {
     "text": "Quels étaient vos loisirs ?",
     "options": [
      {
       "text": "Vous adoriez les bals",
       "skill": "Danse"
      },
      {
       "text": "Vous dévoriez les poèmes & romans à la mode",
       "skill": "Lire/Écrire"
      },
      {
       "text": "Vous aimiez l'excitation de la chasse à l'autour",
       "skill": "Fauconnerie"
      },
      {
       "text": "Vous goûtiez le joyeux chahut des chasses à courre",
       "skill": "Équitation"
      },
      {
       "text": "Vous couriez drapiers, tailleurs, orfèvres et parfumeurs pour vous vêtir avec une élégance ostentatoire et scandaleuse",
       "skill": "Pose"
      },
      {
       "text": "Vous adoriez cancaner et échanger les derniers ragots de la vie de cour",
       "skill": "Baratin"
      }
     ]
    },
    {
     "text": "Qui était votre meilleure amie ?",
     "options": [
      {
       "text": "Votre maîtresse",
       "skill": "Étiquette"
      },
      {
       "text": "Une servante que vous eûtes quelque temps à votre service",
       "skill": "Commander"
      },
      {
       "text": "Une vieille gouvernante au solide bon sens",
       "skill": "Intendance"
      },
      {
       "text": "Une jeune patricienne spirituelle et vipérine",
       "skill": "Baratin"
      },
      {
       "text": "Une de vos jeunes compagnes, sans charme et sans esprit, dont vous vous serviez comme repoussoir",
       "skill": "Pose"
      },
      {
       "text": "Une grande dame de la cour, qui vous prenait sous son aile",
       "skill": "Stratégie"
      }
     ]
    },
    {
     "text": "Comment viviez-vous votre religion ?",
     "options": [
      {
       "text": "Vous étiez catholique/protestante par éducation et conformisme, mais sans ferveur particulière",
       "skill": "Baratin"
      },
      {
       "text": "La religion était le dernier de vos soucis",
       "skill": "Danse"
      },
      {
       "text": "Vous étiez une zélatrice fanatique de votre religion",
       "skill": "Éloquence"
      },
      {
       "text": "Vous donniez tous les signes extérieurs de la dévotion par pur opportunisme",
       "skill": "Chant"
      },
      {
       "text": "Vous étiez pieux mais tolérante",
       "skill": "Stratégie"
      },
      {
       "text": "Vous étiez tourmentée par le doute et hésitiez sans cesse entre Catholicisme et Réforme",
       "skill": "Philosophie"
      }
     ]
    },
    {
     "text": "Quelles étaient vos ambitions ?",
     "options": [
      {
       "text": "Devenir une musicienne renommée",
       "skill": "Composition musicale"
      },
      {
       "text": "Influencer les débats politiques dans l'ombre",
       "skill": "Stratégie"
      },
      {
       "text": "Devenir une grande lettrée",
       "skill": "Littérature"
      },
      {
       "text": "Faire un riche mariage qui vous assurerait une position privilégiée dans le monde",
       "skill": "Pose"
      },
      {
       "text": "Profiter de la vie tant qu'il en est temps et multiplier les amants",
       "skill": "Baratin"
      },
      {
       "text": "Acquérir votre autonomie par tous les moyens",
       "skill": "Commander"
      }
     ]
    },
    {
     "text": "Une mésaventure qui vous est arrivée à l'époque",
     "options": [
      {
       "text": "Vous avez entretenu simultanément les espoirs de trois soupirants",
       "skill": "Baratin"
      },
      {
       "text": "Vous avez inspiré à un poète un amour à la sincérité incertaine et un recueil de sonnets de belle qualité littéraire",
       "skill": "Littérature"
      },
      {
       "text": "Vous êtes tombée enceinte et vous avez dû vous résoudre à faire passer l'enfant en recourant aux soins d'une rebouteuse",
       "skill": "Médecine"
      },
      {
       "text": "Vous avez surpris un complot ourdi par votre maîtresse contre un prince de sang",
       "skill": "Stratégie"
      },
      {
       "text": "Un des fils de votre maîtresse s'est amusé à vous apprendre à manier une lame",
       "skill": "Escrime"
      },
      {
       "text": "Vous avez dû fuir précipitamment avec votre maîtresse la colère de son époux, qui s'apprêtait à la tuer car il venait d'apprendre ses adultères",
       "skill": "Équitation"
      }
     ]
    },
    {
     "text": "Quel fut votre premier amour ?",
     "options": [
      {
       "text": "Un écuyer peu dégourdi, que vous n'aviez séduit que pour nuire à une rivale",
       "skill": "Stratégie"
      },
      {
       "text": "Un peintre à qui vous serviez de modèle",
       "skill": "Dessin"
      },
      {
       "text": "Un abbé érudit et élégant aux manières délicates",
       "skill": "Latin"
      },
      {
       "text": "L'époux de votre maîtresse, qui sut profiter de vos faiblesses",
       "skill": "Se cacher"
      },
      {
       "text": "Un gentilhomme séduisant et volage, qui vous abandonna sitôt conquise",
       "skill": "Perspicacité"
      },
      {
       "text": "Un jeune gentilhomme promis à une autre, avec lequel vous avez eu une liaison passionnée et douloureuse",
       "skill": "Discrétion"
      }
     ]
    }
   ]
  },
  "Q3_Universite": {
   "id": "Q3_Universite",
   "description": "Pour vous préparer aux hautes responsabilités civiles auxquelles votre naissance ou votre ambition vous destinent, vous avez poursuivi des études approfondies dans une des universités les plus prestigieuses du royaume. En fonction de leurs ambitions, les étudiants entrent dans différentes universités. La Sorbonne, à Paris, excelle en théologie et en droit canon ; l'université de Poitiers formait de brillants juristes, et celle de Montpellier les meilleurs médecins de l'époque. Enfin, les étudiants les moins assidus fréquentaient l'université d'Orléans, où l'on étudiait fort mal mais où l'on s'amusait beaucoup.\nCar l'existence estudiantine est souvent une vie de jeux et de plaisirs, fort onéreuse, parfois aux limites de la délinquance. On joue de l'argent, on fréquente tripots et filles faciles, on boit plus que de raison et, accessoirement, on suit quelques cours pour devenir bachelier ou maître ès arts...",
   "stats": [
    "Sensibilité",
    "Entregent",
    "Savoir"
   ],
   "skills": [
    "Latin",
    "Lire/Écrire"
   ],
   "questions": [
    {
     "text": "Où avez-vous logé pendant vos années d'études ?",
     "options": [
      {
       "text": "Dans divers bouges et auberges",
       "skill": "Dive bouteille"
      },
      {
       "text": "Dans un logement de fortune loué à la semaine",
       "skill": "Comptabilité"
      },
      {
       "text": "Chez un vague parent par alliance",
       "skill": "Baratin"
      },
      {
       "text": "Dans un cloître où vous étiez soumis à une rigueur toute monastique",
       "skill": "Théologie"
      },
      {
       "text": "Chez une vieille veuve au lit accueillant",
       "skill": "Comédie"
      },
      {
       "text": "Chez un libraire dont vous corrigiez les épreuves",
       "skill": "Littérature"
      }
     ]
    },
    {
     "text": "Quels cours suiviez-vous ?",
     "options": [
      {
       "text": "Des dissections",
       "skill": "Anatomie"
      },
      {
       "text": "Des commentaires de textes juridiques",
       "skill": "Droit"
      },
      {
       "text": "Des exégèses des saintes Ecritures",
       "skill": "Théologie"
      },
      {
       "text": "Des commentaires de textes antiques",
       "skill": "Grec ancien"
      },
      {
       "text": "Des disputes sur l'orthodoxie des penseurs pré-chrétiens",
       "skill": "Philosophie"
      },
      {
       "text": "Des disputes sur la scandaleuse hypothèse de la circulation sanguine",
       "skill": "Médecine"
      }
     ]
    },
    {
     "text": "Quels étaient vos loisirs ?",
     "options": [
      {
       "text": "Vous fréquentiez régulièrement les salles de jeu de paume",
       "skill": "Jeu de paume"
      },
      {
       "text": "Vous fréquentiez assidûment tavernes et tripots",
       "skill": "Jeux de cartes"
      },
      {
       "text": "Vous couriez donner des sérénades sous le balcon de vos belles",
       "skill": "Chant"
      },
      {
       "text": "Vous vous défouliez chez un maître d'armes",
       "skill": "Escrime"
      },
      {
       "text": "Vous couriez drapiers, tailleurs, orfèvres et parfumeurs pour vous vêtir avec une élégance ostentatoire et scandaleuse",
       "skill": "Pose"
      },
      {
       "text": "Vous composiez de la poésie",
       "skill": "Littérature"
      }
     ]
    },
    {
     "text": "Qui était votre meilleur ami ?",
     "options": [
      {
       "text": "Un peintre italien intarissablement bavard",
       "skill": "Peinture"
      },
      {
       "text": "Un valet que vous eûtes quelque temps à votre service",
       "skill": "Commander"
      },
      {
       "text": "Un vieux barbier dont vous fréquentiez régulièrement l'échoppe",
       "skill": "Chirurgie"
      },
      {
       "text": "Un jeune courtisan insolent et plein d'esprit",
       "skill": "Baratin"
      },
      {
       "text": "Un étudiant brillant promis à un bel avenir",
       "skill": "Stratégie"
      },
      {
       "text": "Un vieux professeur féru de sciences occultes",
       "skill": "Cabale"
      }
     ]
    },
    {
     "text": "Comment viviez-vous votre religion ?",
     "options": [
      {
       "text": "Vous étiez catholique/protestant par éducation et conformisme, mais sans ferveur particulière",
       "skill": "Baratin"
      },
      {
       "text": "La religion était le dernier de vos soucis",
       "skill": "Jeux de dés"
      },
      {
       "text": "Vous étiez un zélateur fanatique de votre religion",
       "skill": "Éloquence"
      },
      {
       "text": "Vous donniez tous les signes extérieurs de la dévotion par pur opportunisme",
       "skill": "Chant"
      },
      {
       "text": "Vous étiez pieux mais tolérant",
       "skill": "Stratégie"
      },
      {
       "text": "Vous étiez tourmenté par le doute et hésitiez sans cesse entre Catholicisme et Réforme",
       "skill": "Philosophie"
      }
     ]
    },
    {
     "text": "Quelles étaient vos ambitions ?",
     "options": [
      {
       "text": "Devenir un grand avocat",
       "skill": "Éloquence"
      },
      {
       "text": "Devenir un grand médecin",
       "skill": "Médecine"
      },
      {
       "text": "Devenir un fermier général",
       "skill": "Comptabilité"
      },
      {
       "text": "Devenir un grand magicien",
       "skill": "Astrologie"
      },
      {
       "text": "Devenir un grand explorateur",
       "skill": "Cosmographie"
      },
      {
       "text": "Devenir un grand poète",
       "skill": "Littérature"
      }
     ]
    },
    {
     "text": "Une mésaventure qui vous est arrivée à l'époque",
     "options": [
      {
       "text": "À force de cultiver de mauvaises fréquentations dans les bas quartiers, la justice a soupçonné votre implication dans une affaire de vol et vous avez eu fort à faire pour échapper à l'échafaud",
       "skill": "Droit"
      },
      {
       "text": "Vous faisiez partie d'un réseau de trafiquants de cadavres pour fournir l'amphithéâtre d'anatomie de l'université",
       "skill": "Anatomie"
      },
      {
       "text": "Un gros bourgeois dont vous aviez lutiné l'accorte épouse a dépêché trois hommes de main pour expédier votre affaire",
       "skill": "Esquive"
      },
      {
       "text": "Vous avez rédigé (anonymement) un pamphlet fort violent contre la religion catholique/protestante qui fit beaucoup de bruit dans la ville et ses alentours",
       "skill": "Littérature"
      },
      {
       "text": "Pour gagner quelque argent, vous avez rédigé une fausse lettre d'anoblissement que vous avez revendue sous le manteau à un commerçant parvenu",
       "skill": "Calligraphie"
      },
      {
       "text": "Vous avez mis au point une martingale qui devait - théoriquen - permettre de gagner trois fois sur quatre aux jeux de dés",
       "skill": "Arithmétique"
      }
     ]
    },
    {
     "text": "Quel fut votre premier amour ?",
     "options": [
      {
       "text": "Une comédienne rencontrée sur les tréteaux d'une foire",
       "skill": "Comédie"
      },
      {
       "text": "Une jeune demoiselle de compagnie, pleine de grâce et de fraîcheur, quelque peu coquette",
       "skill": "Danse"
      },
      {
       "text": "Une petite servante gaie et mutine",
       "skill": "Baratin"
      },
      {
       "text": "Une bourgeoise mariée, encore gaillarde malgré son âge",
       "skill": "Discrétion"
      },
      {
       "text": "Une fille de joie des bas quartiers, plus intéressée par votre bourse que par votre personne",
       "skill": "Marchandage"
      },
      {
       "text": "Un jeune gentilhomme gracieux et inverti, qui vous initia à des pratiques interdites",
       "skill": "Lutte"
      }
     ]
    }
   ]
  },
  "Q3_Moine": {
   "id": "Q3_Moine",
   "description": "Il existe de multiples raisons pour faire entrer des jeunes gens dans les ordres. Les jeunes issus de milieux modestes peuvent espérer échapper à la précarité, voire s'élever dans la société en faisant une carrière ecclésiastique ; les jeunes gens issus de bonnes familles ambitionnent souvent les plus hautes charges religieuses pour gagner ainsi des revenus importants et une grande influence politique. Suivre un noviciat n'est pas incompatible avec une sensibilité réformée : Martin Luther était un moine, et certains grands évêques du XVI° siècle prirent parti pour la Cause. Enfin, le noviciat n'est pas une porte définitivement fermée sur le siècle ; aucun veu n'est encore prononcé, et un novice qui ne se découvre guère de goût pour la vie religieuse peut toujours revenir à la vie laïque après avoir bénéficié d'une éducation assez solide.",
   "stats": [
    "Sensibilité",
    "Complexion",
    "Savoir"
   ],
   "skills": [
    "Latin",
    "Lire/Écrire"
   ],
   "questions": [
    {
     "text": "Où avez-vous accompli votre noviciat ?",
     "options": [
      {
       "text": "Dans le cloître d'un chapitre cathédral",
       "skill": "Stratégie"
      },
      {
       "text": "Dans une riche abbaye bénédictine",
       "skill": "Enluminure"
      },
      {
       "text": "Dans un monastère de jacobins (dominicains)",
       "skill": "Éloquence"
      },
      {
       "text": "Dans un monastère franciscain",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Dans une maison de l'oratoire d'Italie",
       "skill": "Enseigner"
      },
      {
       "text": "Dans une maison de l'ordre de Jésus",
       "skill": "Grec ancien"
      }
     ]
    },
    {
     "text": "Quels cours suiviez-vous ?",
     "options": [
      {
       "text": "Des études de droit canon pour défendre la vraie foi",
       "skill": "Droit"
      },
      {
       "text": "Des études de rhétorique pour vous préparer à lutter contre l'hérésie",
       "skill": "Éloquence"
      },
      {
       "text": "Des exégèses des saintes Écritures",
       "skill": "Théologie"
      },
      {
       "text": "Des commentaires de textes antiques",
       "skill": "Grec ancien"
      },
      {
       "text": "Des disputes sur l'orthodoxie des penseurs pré-chrétiens",
       "skill": "Philosophie"
      },
      {
       "text": "Des cours de chant pour célébrer la gloire du Seigneur",
       "skill": "Chant"
      }
     ]
    },
    {
     "text": "Quels étaient vos loisirs ?",
     "options": [
      {
       "text": "Recopier des ouvrages saints",
       "skill": "Calligraphie"
      },
      {
       "text": "Restaurer les fresques de l'abbatiale",
       "skill": "Peinture"
      },
      {
       "text": "Cultiver le jardin du monastère",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Faire la conversation avec les hôtes de l'hostellerie de l'abbaye",
       "skill": "Cuisine"
      },
      {
       "text": "Méditer sur des ouvrages pieux en parcourant le cloître",
       "skill": "Théologie"
      },
      {
       "text": "Vous réfugier dans un coin discret pour faire un bon somme",
       "skill": "Se cacher"
      }
     ]
    },
    {
     "text": "Qui était votre meilleur ami ?",
     "options": [
      {
       "text": "Un frère lai très bavard originaire de Toscane",
       "skill": "Italien"
      },
      {
       "text": "Le frère cuisinier",
       "skill": "Cuisine"
      },
      {
       "text": "Le frère apothicaire",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Un vieux moine plein de sagesse",
       "skill": "Perspicacité"
      },
      {
       "text": "Un novice brillant, de haute naissance, promis à un bel avenir",
       "skill": "Stratégie"
      },
      {
       "text": "L'aide bibliothécaire",
       "skill": "Littérature"
      }
     ]
    },
    {
     "text": "Comment viviez-vous votre religion ?",
     "options": [
      {
       "text": "Vous étiez catholique/protestant par éducation et conformisme, mais sans ferveur particulière",
       "skill": "Baratin"
      },
      {
       "text": "La religion était le dernier de vos soucis",
       "skill": "Baratin"
      },
      {
       "text": "Vous étiez un zélateur fanatique de votre religion",
       "skill": "Éloquence"
      },
      {
       "text": "Vous donniez tous les signes extérieurs de la dévotion par pur opportunisme",
       "skill": "Comédie"
      },
      {
       "text": "Vous étiez pieux mais tolérant",
       "skill": "Stratégie"
      },
      {
       "text": "Vous étiez tourmenté par le doute et hésitiez sans cesse entre Catholicisme et Réforme",
       "skill": "Philosophie"
      }
     ]
    },
    {
     "text": "Quelles étaient vos ambitions ?",
     "options": [
      {
       "text": "Devenir père abbé",
       "skill": "Intendance"
      },
      {
       "text": "Devenir docteur en théologie",
       "skill": "Théologie"
      },
      {
       "text": "Devenir évêque",
       "skill": "Commander"
      },
      {
       "text": "Devenir un grand prédicateur",
       "skill": "Éloquence"
      },
      {
       "text": "Infiltrer l'Eglise catholique pour y diffuser la Réforme",
       "skill": "Stratégie"
      },
      {
       "text": "Devenir un grand mystique de la Contre-Réforme",
       "skill": "Littérature"
      }
     ]
    },
    {
     "text": "Une mésaventure qui vous est arrivée à l'époque",
     "options": [
      {
       "text": "Le maître des novices a découvert sous votre paillasse un recueil de psaumes traduits en français par Clément Marot. L'affaire fit scandale au monastère, et vous avez failli comparaître devant une juridiction religieuse pour hérésie",
       "skill": "Droit"
      },
      {
       "text": "Votre monastère a été pris d'assaut et saccagé par une bande de huguenots fanatiques. Vous n'avez dû la vie sauve qu'à la fuite",
       "skill": "Esquive"
      },
      {
       "text": "Au cours d'une distribution de pain aux pauvres du bourg, une véritable émeute a submergé les moines et ce n'est qu'en jouant des pieds et des poings que vous n'avez pas péri piétiné et étouffé",
       "skill": "Bagarre"
      },
      {
       "text": "Vous avez rédigé (anonymement) un pamphlet fort violent contre la religion catholique/protestante qui fit beaucoup de bruit dans la ville et ses alentours",
       "skill": "Littérature"
      },
      {
       "text": "Les moines ont voulu s'opposer à la confiscation d'un vignoble de l'abbaye par l'autorité royale. Vous avez fait partie de la délégation venue se plaindre au parlement de la ville voisine",
       "skill": "Droit"
      },
      {
       "text": "À la suite d'un incendie qui détruisit une partie du cloître, vous avez fait partie des manoeuvres qui ont procédé à la reconstruction",
       "skill": "Architecture"
      }
     ]
    },
    {
     "text": "Quel fut votre premier amour ?",
     "options": [
      {
       "text": "Vous n'avez d'autre amour que celui de Dieu",
       "skill": "Théologie"
      },
      {
       "text": "Un jeune moinillon frais et espiègle",
       "skill": "Lutte"
      },
      {
       "text": "Une jeune patricienne très pieuse, qui venait faire ses dévotions à la chapelle et ne vous remarqua jamais",
       "skill": "Discrétion"
      },
      {
       "text": "Une petite paysanne fort gaillarde, qui venait parfois apporter des fruits au monastère, et se laissait lutiner dans les coins",
       "skill": "Se cacher"
      },
      {
       "text": "Une fille de joie des bas quartiers, plus intéressée par votre bourse que par votre personne",
       "skill": "Marchandage"
      },
      {
       "text": "Une dame de la haute noblesse, qui avait l'abbé pour confesseur, et se montrait aussi tourmentée par la question religieuse que par la séduction des jeunes novices...",
       "skill": "Étiquette"
      }
     ]
    }
   ]
  },
  "Q3_Nonne": {
   "id": "Q3_Nonne",
   "description": "Il existe de multiples raisons pour faire entrer des jeunes gens dans les ordres. Les jeunes issus de milieux modestes peuvent espérer échapper à la précarité, voire s'élever dans la société en faisant une carrière ecclésiastique ; les jeunes gens issus de bonnes familles ambitionnent souvent les plus hautes charges religieuses pour gagner ainsi des revenus importants et une grande influence politique. Suivre un noviciat n'est pas incompatible avec une sensibilité réformée : Martin Luther était un moine, et certains grands évêques du XVI° siècle prirent parti pour la Cause. Enfin, le noviciat n'est pas une porte définitivement fermée sur le siècle ; aucun veu n'est encore prononcé, et un novice qui ne se découvre guère de goût pour la vie religieuse peut toujours revenir à la vie laïque après avoir bénéficié d'une éducation assez solide.",
   "stats": [
    "Sensibilité",
    "Complexion",
    "Savoir"
   ],
   "skills": [
    "Latin",
    "Lire/Écrire"
   ],
   "questions": [
    {
     "text": "Où avez-vous accompli votre noviciat ?",
     "options": [
      {
       "text": "Dans le cloître d'un monastère augustinien où de vieilles dom pieuses venaient se retirer",
       "skill": "Étiquette"
      },
      {
       "text": "Dans un riche couvent de bénédictines",
       "skill": "Enluminure"
      },
      {
       "text": "Dans un hospice urbain entretenu par l'évêché",
       "skill": "Médecine"
      },
      {
       "text": "Dans un couvent de clarisses",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Dans un couvent des sœurs prêcheresses",
       "skill": "Éloquence"
      },
      {
       "text": "Dans un couvent d'ursulines",
       "skill": "Enseigner"
      }
     ]
    },
    {
     "text": "Quelle fonction aviez-vous ?",
     "options": [
      {
       "text": "Vous étiez chargée de l'accueil des pauvres et des indigents",
       "skill": "Cuisine"
      },
      {
       "text": "Vous étiez chargée de préparer le trousseau offert aux pauvres et aux petits orphelins",
       "skill": "Couture"
      },
      {
       "text": "Vous faisiez office de secrétaire auprès de la mère supérieure",
       "skill": "Lire/Écrire"
      },
      {
       "text": "Vous serviez d'assistante à la soeur trésorière",
       "skill": "Comptabilité"
      },
      {
       "text": "Vous étiez chargée de l'entretien du potager",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Vous étiez chargée des quêtes faites à l'extérieur pour pauvres du couvent",
       "skill": "Mendier"
      }
     ]
    },
    {
     "text": "Quels étaient vos loisirs ?",
     "options": [
      {
       "text": "Recopier des ouvrages saints",
       "skill": "Calligraphie"
      },
      {
       "text": "Restaurer les fresques de l'abbatiale",
       "skill": "Peinture"
      },
      {
       "text": "Soigner les rosiers du cloître",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Faire la conversation avec les hôtes de l'hostellerie de l'abbaye",
       "skill": "Cuisine"
      },
      {
       "text": "Méditer sur des ouvrages pieux en parcourant le cloître",
       "skill": "Théologie"
      },
      {
       "text": "Bavarder secrètement avec les autres novices",
       "skill": "Baratin"
      }
     ]
    },
    {
     "text": "Qui était votre meilleure amie ?",
     "options": [
      {
       "text": "Une religieuse très bavarde originaire de Toscane",
       "skill": "Italien"
      },
      {
       "text": "La soeur tourière",
       "skill": "Intendance"
      },
      {
       "text": "La soeur apothicaire",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Une vieille religieuse pleine de sagesse",
       "skill": "Perspicacité"
      },
      {
       "text": "Une novice brillante, de haute naissance, promise à un bel avenir",
       "skill": "Stratégie"
      },
      {
       "text": "L'aide-bibliothécaire",
       "skill": "Littérature"
      }
     ]
    },
    {
     "text": "Comment viviez-vous votre religion ?",
     "options": [
      {
       "text": "Vous étiez catholique/protestante par éducation et conformisme, mais sans ferveur particulière",
       "skill": "Chant"
      },
      {
       "text": "La religion était le dernier de vos soucis",
       "skill": "Baratin"
      },
      {
       "text": "Vous étiez une zélatrice fanatique de votre religion",
       "skill": "Éloquence"
      },
      {
       "text": "Vous donniez tous les signes extérieurs de la dévotion par pur opportunisme",
       "skill": "Comédie"
      },
      {
       "text": "Vous étiez pieux mais tolérante",
       "skill": "Stratégie"
      },
      {
       "text": "Vous étiez tourmentée par le doute et hésitiez sans cesse entre Catholicisme et Réforme",
       "skill": "Philosophie"
      }
     ]
    },
    {
     "text": "Quelles étaient vos ambitions ?",
     "options": [
      {
       "text": "Devenir mère intendante",
       "skill": "Intendance"
      },
      {
       "text": "Devenir une érudite",
       "skill": "Théologie"
      },
      {
       "text": "Devenir mère abbesse",
       "skill": "Commander"
      },
      {
       "text": "Devenir une martyre de la Foi",
       "skill": "Éloquence"
      },
      {
       "text": "Infiltrer l'Église catholique pour y diffuser la Réforme",
       "skill": "Stratégie"
      },
      {
       "text": "Devenir une grande mystique de la Contre-Réforme",
       "skill": "Littérature"
      }
     ]
    },
    {
     "text": "Une mésaventure qui vous est arrivée à l'époque",
     "options": [
      {
       "text": "La mère supérieure vous a surprise alors que vous lisiez un recueil de poèmes licencieux. Vous avez passé deux semaines au cachot",
       "skill": "Littérature"
      },
      {
       "text": "Votre monastère a été pris d'assaut et saccagé par une bande de huguenots fanatiques. Vous n'avez pu sauver votre vertu et votre vie qu'en prenant la fuite",
       "skill": "Esquive"
      },
      {
       "text": "Au cours d'une distribution de pain aux pauvres du bourg, une véritable émeute a submergé les religieuses et ce n'est qu'en jouant des pieds et des poings que vous n'avez pas péri piétinée et étouffée",
       "skill": "Bagarre"
      },
      {
       "text": "Vous avez aidé une jeune pensionnaire du couvent à voir son soupirant dans l'enceinte du couvent",
       "skill": "Se cacher"
      },
      {
       "text": "Vous avez aidé les religieuses à soigner les mourants d'une épidémie de peste",
       "skill": "Médecine"
      },
      {
       "text": "Vous avez sauvé un jeune huguenot poursuivi par une bande de papistes en armes en le dissimulant dans votre propre cellule",
       "skill": "Comédie"
      }
     ]
    },
    {
     "text": "Quel fut votre premier amour ?",
     "options": [
      {
       "text": "Vous n'avez d'autre amour que celui de Dieu",
       "skill": "Théologie"
      },
      {
       "text": "Une petite nonne aux moeurs dévoyées",
       "skill": "Maquillage"
      },
      {
       "text": "Un jeune gentilhomme pieux, qui venait faire ses dévotions à la chapelle et ne vous remarqua jamais",
       "skill": "Discrétion"
      },
      {
       "text": "Un petit paysan fort gaillard, qui venait parfois apporter des fruits au monastère, et vous lutinait dans les coins",
       "skill": "Se cacher"
      },
      {
       "text": "Un mauvais garçon qui vous accula sous un porche un jour que vous aviez à faire en ville, et qui vous viola à demi",
       "skill": "Lutte"
      },
      {
       "text": "Un seigneur de haute noblesse, séduit par votre voix dans le choeur des vierges au cours d'un office, qui fit des pieds et des mains pour vous enlever",
       "skill": "Chant"
      }
     ]
    }
   ]
  },
  "Q3_Apprentissage_H": {
   "id": "Q3_Apprentissage_H",
   "description": "Les jeunes roturiers issus de milieux modestes ont tout à gagner en entreprenant un apprentissage. L'apprentissage est quasi obligatoire et très codifié chez les artisans, plus informel dans les milieux du commerce, de l'agriculture ou de la domesticité, mais il représente toujours une étape formatrice où les jeunes gens apprennent sur le tas les compétences pratiques dont ils auront besoin pour s'intégrer au corps social.\nL'apprenti n'est généralement pas ou peu payé. Il est logé, nourri, formé, et ses employeurs considèrent qu'il s'agit là d'un salaire amplement suffisant. L'apprentissage est souvent une période assez dure de l'existence, où l'apprenti n'a guère de droits sinon ceux de se taire et de travailler autant, sinon plus, que ses aînés.",
   "stats": [
    "Entregent",
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Évaluation",
    "Marchandage"
   ],
   "questions": [
    {
     "text": "Dans quel milieu avez-vous accompli votre apprentissage ?",
     "options": [
      {
       "text": "Chez un artisan",
       "skill": {
        "pick": 1,
        "from": [
         "Imprimerie",
         "Parfumerie",
         "Dessin",
         "Lutherie",
         "Peinture",
         "Sculpture",
         "Forge",
         "Ébénisterie",
         "Menuiserie",
         "Travail du cuir",
         "Verrerie",
         "Céramique",
         "Couture",
         "Filage",
         "Orfèvrerie"
        ]
       }
      },
      {
       "text": "Chez un boutiquier",
       "skill": "Marchandage"
      },
      {
       "text": "Dans une taverne",
       "skill": "Cuisine"
      },
      {
       "text": "Dans la domesticité d'une grande maison",
       "skill": "Étiquette"
      },
      {
       "text": "Dans une maison de change",
       "skill": "Comptabilité"
      },
      {
       "text": "Dans une confrérie de bateliers",
       "skill": "Navigation"
      }
     ]
    },
    {
     "text": "Quelle était votre tâche principale ?",
     "options": [
      {
       "text": "Le ménage",
       "skill": "Intendance"
      },
      {
       "text": "Approvisionner la maisonnée en bois de chauffe",
       "skill": "Menuiserie"
      },
      {
       "text": "Les travaux de force",
       "skill": "Forcer"
      },
      {
       "text": "Faire les marchés pour acheter la provende du jour",
       "skill": "Marchandage"
      },
      {
       "text": "Anticiper les moindres désirs de vos maîtres",
       "skill": "Perspicacité"
      },
      {
       "text": "Soigner les bêtes",
       "skill": "Dressage"
      }
     ]
    },
    {
     "text": "Quels étaient vos loisirs ?",
     "options": [
      {
       "text": "Participer aux grandes mômeries des jours fériés",
       "skill": "Danse"
      },
      {
       "text": "Rire des farces jouées par les troupes de comédiens ambulants les jours de marché",
       "skill": "Comédie"
      },
      {
       "text": "Faire du patinage sur la rivière en hiver",
       "skill": "Acrobatie"
      },
      {
       "text": "Participer aux parties de soule organisées contre le bourg",
       "skill": "Lutte"
      },
      {
       "text": "Boire un pichet à la taverne",
       "skill": "Dive bouteille"
      },
      {
       "text": "Vous réfugier dans un coin discret pour faire un bon somme",
       "skill": "Se cacher"
      }
     ]
    },
    {
     "text": "Qui était votre meilleur ami ?",
     "options": [
      {
       "text": "Un autre apprenti très dégourdi qui vous encourageait à la resquille",
       "skill": "Détrousser"
      },
      {
       "text": "Un cuistot à la panse rebondie",
       "skill": "Cuisine"
      },
      {
       "text": "Un mauvais garçon que vous rencontriez à la taverne",
       "skill": "Intimidation"
      },
      {
       "text": "Un vieux colporteur qui avait beaucoup bourlingué",
       "skill": "Cartographie"
      },
      {
       "text": "Un jeune musicien crotté et désargenté",
       "skill": "Instrument de musique 1"
      },
      {
       "text": "Un graveur spécialiste des pages de garde d'ouvrage d'imprimerie",
       "skill": "Dessin"
      }
     ]
    },
    {
     "text": "Comment viviez-vous votre religion ?",
     "options": [
      {
       "text": "Vous étiez catholique/protestant par éducation et conformisme, mais sans ferveur particulière",
       "skill": "Chant"
      },
      {
       "text": "La religion était le dernier de vos soucis",
       "skill": "Jeux de dés"
      },
      {
       "text": "Vous étiez un zélateur fanatique de votre religion",
       "skill": "Bagarre"
      },
      {
       "text": "Vous donniez tous les signes extérieurs de la dévotion par pur opportunisme",
       "skill": "Mendier"
      },
      {
       "text": "Vous étiez pieux mais tolérant",
       "skill": "Perspicacité"
      },
      {
       "text": "Vous étiez toujours prêt à embrasser la religion du plus fort - question de survie",
       "skill": "Discrétion"
      }
     ]
    },
    {
     "text": "Quelles étaient vos ambitions ?",
     "options": [
      {
       "text": "Devenir colporteur",
       "skill": "Orientation"
      },
      {
       "text": "Devenir boutiquier",
       "skill": "Comptabilité"
      },
      {
       "text": "Devenir armateur",
       "skill": "Navigation"
      },
      {
       "text": "Devenir maître architecte",
       "skill": "Architecture"
      },
      {
       "text": "Devenir un grand peintre",
       "skill": "Peinture"
      },
      {
       "text": "Devenir un musicien de cour",
       "skill": {
        "pick": 1,
        "from": [
         "Instrument de musique 1",
         "Instrument de musique 2"
        ]
       }
      }
     ]
    },
    {
     "text": "Une mésaventure qui vous est arrivée à l'époque",
     "options": [
      {
       "text": "Vous avez été impliqué avec votre maître dans une affaire de fausse monnaie",
       "skill": "Orfèvrerie"
      },
      {
       "text": "En voyage avec votre maître, vous avez été attaqué par des caïmans (brigands), et vous avez héroïquement pris la fuite",
       "skill": "Esquive"
      },
      {
       "text": "Une grève a éclaté contre l'impôt, qui a dégénéré en violentes émeutes, très vite réprimées dans le sang par les troupes royales. Vous vous êtes trouvé mêlé aux agitateurs pendant la période initiale de l'émeute, mais vous avez su disparaître quand les premiers tambours ont retenti dans les faubourgs...",
       "skill": "Bagarre"
      },
      {
       "text": "Vous avez vu une bande de calvinistes fanatiques mettre à sac une église ; au péril de votre vie, vous avez réussi à sauver une petite statue de la Vierge à l'enfant",
       "skill": "Sculpture"
      },
      {
       "text": "Au cours d'une émeute, les marchands juifs de la ville ont été chassés, et, comme les autres, vous y avez été de votre pierre",
       "skill": "Lancer"
      },
      {
       "text": "En transportant les coffres de la revêche épouse de votre maître, avez trébuché dans un escalier et vous avez fait des prodiges pour éviter de pulvériser les fioles de parfum que vous transportiez alors... Vous avez réussi à sauver les précieux flacons, mais a vous êtes fait un tour de rein qui vous a immobilisé trois semaines",
       "skill": "Jongler"
      }
     ]
    },
    {
     "text": "Quel fut votre premier amour ?",
     "options": [
      {
       "text": "Une comédienne rencontrée sur les tréteaux d'une foire",
       "skill": "Comédie"
      },
      {
       "text": "Une jeune lavandière, gaie et vive comme un pinson",
       "skill": "Danse"
      },
      {
       "text": "Une petite servante cancanière et mutine",
       "skill": "Baratin"
      },
      {
       "text": "Une bourgeoise mariée, encore gaillarde malgré son âge",
       "skill": "Discrétion"
      },
      {
       "text": "Une fille de joie des bas quartiers, plus intéressée par votre bourse que par votre personne",
       "skill": "Marchandage"
      },
      {
       "text": "Un jeune novice gracieux et inverti, qui vous initia à des pratique interdites",
       "skill": "Lutte"
      }
     ]
    }
   ]
  },
  "Q3_Apprentissage_F": {
   "id": "Q3_Apprentissage_F",
   "description": "Les jeunes roturiers issus de milieux modestes ont tout à gagner en entreprenant un apprentissage. L'apprentissage est quasi obligatoire et très codifié chez les artisans, plus informel dans les milieux du commerce, de l'agriculture ou de la domesticité, mais il représente toujours une étape formatrice où les jeunes gens apprennent sur le tas les compétences pratiques dont ils auront besoin pour s'intégrer au corps social.\nL'apprenti n'est généralement pas ou peu payé. Il est logé, nourri, formé, et ses employeurs considèrent qu'il s'agit là d'un salaire amplement suffisant. L'apprentissage est souvent une période assez dure de l'existence, où l'apprenti n'a guère de droits sinon ceux de se taire et de travailler autant, sinon plus, que ses aînés.",
   "stats": [
    "Entregent",
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Évaluation",
    "Marchandage"
   ],
   "questions": [
    {
     "text": "Dans quel milieu avez-vous accompli votre apprentissage ?",
     "options": [
      {
       "text": "Chez un artisan",
       "skill": {
        "pick": 1,
        "from": [
         "Parfumerie",
         "Dessin",
         "Travail du cuir",
         "Céramique",
         "Couture",
         "Filage"
        ]
       }
      },
      {
       "text": "Chez un boutiquier",
       "skill": "Marchandage"
      },
      {
       "text": "Dans une taverne",
       "skill": "Cuisine"
      },
      {
       "text": "Dans la domesticité d'une grande maison",
       "skill": "Étiquette"
      },
      {
       "text": "Dans une maison de change",
       "skill": "Comptabilité"
      },
      {
       "text": "Dans une confrérie de lavandières",
       "skill": "Natation"
      }
     ]
    },
    {
     "text": "Quelle était votre tâche principale ?",
     "options": [
      {
       "text": "Le ménage",
       "skill": "Intendance"
      },
      {
       "text": "La cuisine",
       "skill": "Cuisine"
      },
      {
       "text": "Les travaux de petites mains",
       "skill": "Couture"
      },
      {
       "text": "Faire les marchés pour acheter la provende du jour",
       "skill": "Marchandage"
      },
      {
       "text": "Anticiper les moindres désirs de vos maîtres",
       "skill": "Perspicacité"
      },
      {
       "text": "Soigner les bêtes",
       "skill": "Dressage"
      }
     ]
    },
    {
     "text": "Quels étaient vos loisirs ?",
     "options": [
      {
       "text": "Participer aux grandes mômeries des jours fériés",
       "skill": "Danse"
      },
      {
       "text": "Rire des farces jouées par les troupes de comédiens ambulante jours de marché",
       "skill": "Comédie"
      },
      {
       "text": "Faire du patinage sur la rivière en hiver",
       "skill": "Acrobatie"
      },
      {
       "text": "Faire la conversation avec les commères du quartier",
       "skill": "Baratin"
      },
      {
       "text": "Aller à l'église/au temple faire vos dévotions",
       "skill": "Lire/Écrire"
      },
      {
       "text": "Vous gaver en douce des confitures de votre maîtresse",
       "skill": "Se cacher"
      }
     ]
    },
    {
     "text": "Qui était votre meilleure amie ?",
     "options": [
      {
       "text": "Une autre servante très dégourdie qui vous encourageait à la resquille",
       "skill": "Détrousser"
      },
      {
       "text": "Une grasse cuisinière au rire sonore",
       "skill": "Cuisine"
      },
      {
       "text": "Une fille légère qui vous rapportait les pires potins sur ses amants - dont votre maître et quelques personnages notables de votre quartier",
       "skill": "Intimidation"
      },
      {
       "text": "Un vieux colporteur qui avait beaucoup bourlingué",
       "skill": "Cartographie"
      },
      {
       "text": "Un jeune musicien crotté et désargenté",
       "skill": {
        "pick": 1,
        "from": [
         "Instrument de musique 1",
         "Instrument de musique 2"
        ]
       }
      },
      {
       "text": "Un graveur spécialiste des pages de garde d'ouvrage d'imprimerie",
       "skill": "Dessin"
      }
     ]
    },
    {
     "text": "Comment viviez-vous votre religion ?",
     "options": [
      {
       "text": "Vous étiez catholique/protestante par éducation et conformisme, mais sans ferveur particulière",
       "skill": "Chant"
      },
      {
       "text": "La religion était le dernier de vos soucis",
       "skill": "Danse"
      },
      {
       "text": "Vous étiez une zélatrice fanatique de votre religion",
       "skill": "Bagarre"
      },
      {
       "text": "Vous donniez tous les signes extérieurs de la dévotion par pur opportunisme",
       "skill": "Mendier"
      },
      {
       "text": "Vous étiez pieux mais tolérante",
       "skill": "Perspicacité"
      },
      {
       "text": "Vous étiez toujours prête à embrasser la religion du plus fort - question de survie",
       "skill": "Discrétion"
      }
     ]
    },
    {
     "text": "Quelles étaient vos ambitions ?",
     "options": [
      {
       "text": "Devenir maraîchère",
       "skill": "Criée"
      },
      {
       "text": "Devenir boutiquière",
       "skill": "Comptabilité"
      },
      {
       "text": "Devenir vendeuse d'oeillets",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Epouser un bourgeois bien établi pour assurer votre avenir",
       "skill": "Stratégie"
      },
      {
       "text": "Devenir une comédienne pour vivre sur les routes et vous amuser",
       "skill": "Comédie"
      },
      {
       "text": "Devenir une musicienne de cour",
       "skill": {
        "pick": 1,
        "from": [
         "Instrument de musique 1",
         "Instrument de musique 2"
        ]
       }
      }
     ]
    },
    {
     "text": "Une mésaventure qui vous est arrivée à l'époque",
     "options": [
      {
       "text": "Vous avez été impliquée dans une affaire d'avortement qui a failli dégénérer en procès en sorcellerie. Fort heureusement, vous avez su apitoyer vos juges",
       "skill": "Mendier"
      },
      {
       "text": "En faisant une course pour vos maîtres, vous avez failli être coincée dans une impasse par des malotrus qui en voulaient à votre vertu",
       "skill": "Esquive"
      },
      {
       "text": "Une grève a éclaté contre l'impôt, qui a dégénéré en violentes émeutes, très vite réprimées dans le sang par les troupes royales. Vous vous êtes trouvée mêlée aux agitateurs pendant la période initiale de l'émeute, mais vous avez su disparaître quand les premiers tambours ont retenti dans les faubourgs...",
       "skill": "Bagarre"
      },
      {
       "text": "Vous avez veillé des semaines durant le dernier-né de votre maîtresse, un charmant bambin tombé gravement malade. Grâce à Dieu et à vos soins, l'enfant a guéri",
       "skill": "Médecine"
      },
      {
       "text": "Au cours d'une émeute, les marchands juifs de la ville ont été chassés, et, comme les autres, vous y avez été de votre pierre",
       "skill": "Lancer"
      },
      {
       "text": "En transportant les coffres de la revêche épouse de votre maître, vous avez trébuché dans un escalier et vous avez fait des prodiges acrobatiques pour éviter de pulvériser les fioles de parfum que vous transportiez alors... Vous avez réussi à sauver les précieux flacons, mais vous vous êtes fait un tour de rein qui vous a immobilisée semaines",
       "skill": "Jongler"
      }
     ]
    },
    {
     "text": "Quel fut votre premier amour ?",
     "options": [
      {
       "text": "Un comédien rencontré sur les tréteaux d'une foire",
       "skill": "Comédie"
      },
      {
       "text": "Un joyeux étudiant, plus épris de fêtes et de musique que de science",
       "skill": "Danse"
      },
      {
       "text": "Vous avez eu deux amoureux à la fois, et fort à faire pour que les deux soupirants ne soupçonnent jamais l'existence d'un rival",
       "skill": "Baratin"
      },
      {
       "text": "Vous avez eu une liaison avec votre maître, dans le dos de son épouse",
       "skill": "Discrétion"
      },
      {
       "text": "Vous êtes tombée amoureuse d'un mauvais garçon, qui se servait de son empire sur vous pour vous extorquer le peu d'argent que vous pouviez mettre de côté",
       "skill": "Marchandage"
      },
      {
       "text": "La fille de vos maîtres, une jeune demoiselle très comme il faut, qui vous initia en secret à des pratiques interdites",
       "skill": "Lutte"
      }
     ]
    }
   ]
  },
  "Q3_Delinquance_H": {
   "id": "Q3_Delinquance_H",
   "description": "Période de faiblesse du pouvoir royal et de crise économique, le yote siècle connut une explosion de la petite et grande délinquance. Outre les factions religieuses et politiques, outre les bandes de mercenaires suisses et allemands qui vivaient sur le pays quand ils n'étaient pas payés. Le menu peuple, quand il était réduit à la misère par la dévaluation de la monnaie, la guerre et les épidémies, se muait souvent en bandes de caïmans qui écumaient les routes et les bas quartiers des grandes villes. Toute une population de soldats de fortune, de mendiants, de moines défroqués, d'étudiants ratés, de paysans dépossédés de leurs terres donnait dans le brigandage et les trafics les plus divers. Votre personnage, parce que miséreux ou marginal, a donc fréquenté ces franges louches de la société...",
   "stats": [
    "Adresse",
    "Complexion",
    "Entregent"
   ],
   "skills": [
    "Crochetage",
    "Détrousser"
   ],
   "questions": [
    {
     "text": "Dans quelle bande de truands avez-vous sévi ?",
     "options": [
      {
       "text": "Dans une bande de mendiants aux mutilations épouvantables base d'emplâtres et de sang de boeuf",
       "skill": "Maquillage"
      },
      {
       "text": "Dans une bande de coupeurs de bourse",
       "skill": "Détrousser"
      },
      {
       "text": "Dans une bande de faux pèlerins",
       "skill": "Comédie"
      },
      {
       "text": "Dans une bande de faux-monnayeurs",
       "skill": "Orfèvrerie"
      },
      {
       "text": "Dans une bande de brigands de grand chemin",
       "skill": "Arquebusade"
      },
      {
       "text": "Dans une bande de chauffeurs",
       "skill": "Intimidation"
      }
     ]
    },
    {
     "text": "Quelle était votre fonction ?",
     "options": [
      {
       "text": "Faire le guet",
       "skill": "Se cacher"
      },
      {
       "text": "La cambriole",
       "skill": "Crochetage"
      },
      {
       "text": "Les interventions musclées",
       "skill": "Bagarre"
      },
      {
       "text": "L'espionnage & les reconnaissances",
       "skill": "Discrétion"
      },
      {
       "text": "Le prélèvement des « contributions » des petits commerçants sous la « protection » de la bande",
       "skill": "Intimidation"
      },
      {
       "text": "L'attaque en embuscade",
       "skill": "Arquebusade"
      }
     ]
    },
    {
     "text": "Quels étaient vos loisirs ?",
     "options": [
      {
       "text": "Festoyer à s'en faire crever la panse",
       "skill": "Dive bouteille"
      },
      {
       "text": "Trousser de jolies garces aux charmes tarifés",
       "skill": "Marchandage"
      },
      {
       "text": "Jouer votre butin aux dés",
       "skill": "Jeux de dés"
      },
      {
       "text": "Organiser des combats de coqs",
       "skill": "Dressage"
      },
      {
       "text": "Investir des tavernes et les saccager de fond en comble",
       "skill": "Forcer"
      },
      {
       "text": "Tricher aux cartes pour escroquer de naïfs bourgeois",
       "skill": "Jeux de cartes"
      }
     ]
    },
    {
     "text": "Qui était votre meilleur ami ?",
     "options": [
      {
       "text": "Un ancien lansquenet allemand reconverti dans les « affaires » qui n'hésitait pas à fendre le crâne du premier venu pour s'approprier bourse",
       "skill": "Armes d'hast"
      },
      {
       "text": "Un ancien comédien reconverti dans le commerce des pommades miraculeuses pour faire repousser cheveux et dents",
       "skill": "Baratin"
      },
      {
       "text": "Un docte étudiant maître ès ivrognerie et spécialiste de la multiplication des certificats d'anoblissement",
       "skill": "Lire/Écrire"
      },
      {
       "text": "Un chevalier de fortune tenant sa cour au fond d'un tripot et percevant ses taxes sur diverses routes le pistolet au poing",
       "skill": "Escrime"
      },
      {
       "text": "Un moine plus ou moins défroqué mais toujours habile à obtenir de multiples aumônes pour les pauvres de son abbaye",
       "skill": "Mendier"
      },
      {
       "text": "Le chef tyrannique d'une bande crasseuse d'enfants mendiants",
       "skill": "Commander"
      }
     ]
    },
    {
     "text": "Comment viviez-vous votre religion ?",
     "options": [
      {
       "text": "Vous étiez catholique/protestant par éducation et conformisme, mais sans ferveur particulière",
       "skill": "Chant"
      },
      {
       "text": "La religion était le dernier de vos soucis",
       "skill": "Jeux de dés"
      },
      {
       "text": "Vous étiez un zélateur fanatique de votre religion",
       "skill": "Bagarre"
      },
      {
       "text": "Vous donniez tous les signes extérieurs de la dévotion par pur opportunisme",
       "skill": "Mendier"
      },
      {
       "text": "Vous étiez pieux mais tolérant",
       "skill": "Perspicacité"
      },
      {
       "text": "Vous étiez toujours prêt à embrasser la religion du plus fort - question de survie",
       "skill": "Discrétion"
      }
     ]
    },
    {
     "text": "Quelles étaient vos ambitions ?",
     "options": [
      {
       "text": "Devenir tueur à gages",
       "skill": "Main gauche"
      },
      {
       "text": "Devenir « gueux de mer » (pirate)",
       "skill": "Navigation"
      },
      {
       "text": "Devenir chef de bande",
       "skill": "Stratégie"
      },
      {
       "text": "Devenir mercenaire",
       "skill": "Armes d'hast"
      },
      {
       "text": "Devenir un charlatan",
       "skill": "Marchandage"
      },
      {
       "text": "Devenir un espion",
       "skill": "Se cacher"
      }
     ]
    },
    {
     "text": "Une mésaventure qui vous est arrivée à l'époque",
     "options": [
      {
       "text": "Vous avez été repéré alors que vous délestiez un bourgeois de sa bourse, et la foule a tenté de vous arrêter. Vous ne vous en êtes sorti (avec quelques bosses) qu'en jouant du couteau et des poings",
       "skill": "Bagarre"
      },
      {
       "text": "Un onguent miraculeux que vous aviez vendu à un artisan trop crédule l'a gravement intoxiqué. Recherché par le guet, vous avez préféré partir à la découverte de la ville voisine",
       "skill": "Parfumerie"
      },
      {
       "text": "Vous avez profité du désordre provoqué par une grève des artisans contre l'impôt et des émeutes qui ont suivi pour mettre à sac une ou deux demeures",
       "skill": "Forcer"
      },
      {
       "text": "En tendant une embuscade à une petite troupe de marchands sur une route, vous êtes vous-même tombé dans un guet-apens avec les membres de votre bande. Derrière les costumes se cachaient un enseigne et une dizaine d'archers du roi pacifier les routes. Vous ne vous êtes tiré de cette terrible affaire qu'après un combat désespéré",
       "skill": "Main gauche"
      },
      {
       "text": "Au cours d'une émeute, les marchands juifs de la ville ont été sés, et, comme les autres, vous y avez été de votre pierre",
       "skill": "Lancer"
      },
      {
       "text": "Alors que vous aviez bon nombre de petits délits à votre actif, vous avez été poursuivi pour un vol que vous n'aviez pas commis. Votre sens de la justice en a été profondément choqué",
       "skill": "Droit"
      }
     ]
    },
    {
     "text": "Quel fut votre premier amour ?",
     "options": [
      {
       "text": "Une comédienne rencontrée sur les tréteaux d'une foire",
       "skill": "Comédie"
      },
      {
       "text": "Une jeune lavandière, gaie et vive comme un pinson",
       "skill": "Danse"
      },
      {
       "text": "Une petite servante cancanière et mutine",
       "skill": "Baratin"
      },
      {
       "text": "Une bourgeoise mariée, encore gaillarde malgré son âge",
       "skill": "Discrétion"
      },
      {
       "text": "Une fille de joie des bas quartiers, plus intéressée par votre bourse que par votre personne",
       "skill": "Marchandage"
      },
      {
       "text": "Un jeune novice gracieux et inverti, qui vous initia à des pratiques interdites",
       "skill": "Lutte"
      }
     ]
    }
   ]
  },
  "Q3_Delinquance_F": {
   "id": "Q3_Delinquance_F",
   "description": "Période de faiblesse du pouvoir royal et de crise économique, le yote siècle connut une explosion de la petite et grande délinquance. Outre les factions religieuses et politiques, outre les bandes de mercenaires suisses et allemands qui vivaient sur le pays quand ils n'étaient pas payés. Le menu peuple, quand il était réduit à la misère par la dévaluation de la monnaie, la guerre et les épidémies, se muait souvent en bandes de caïmans qui écumaient les routes et les bas quartiers des grandes villes. Toute une population de soldats de fortune, de mendiants, de moines défroqués, d'étudiants ratés, de paysans dépossédés de leurs terres donnait dans le brigandage et les trafics les plus divers. Votre personnage, parce que miséreux ou marginal, a donc fréquenté ces franges louches de la société...",
   "stats": [
    "Adresse",
    "Complexion",
    "Entregent"
   ],
   "skills": [
    "Crochetage",
    "Détrousser"
   ],
   "questions": [
    {
     "text": "Dans quelle bande de truands avez-vous sévi ?",
     "options": [
      {
       "text": "Dans une bande de baladins spécialisés dans le vol du badaud ébaubi devant le spectacle",
       "skill": "Comédie"
      },
      {
       "text": "Dans une bande de coupeurs de bourse des bas quartiers",
       "skill": "Détrousser"
      },
      {
       "text": "Dans le personnel d'une maison de tolérance",
       "skill": "Maquillage"
      },
      {
       "text": "Dans une bande de voleurs coupeurs de gorges au service desquels vous faisiez fonction d'appât",
       "skill": "Baratin"
      },
      {
       "text": "Dans une bande de crève-la-faim brigandant sur les routes",
       "skill": "Bagarre"
      },
      {
       "text": "Dans une bande de pillards rôdant dans le sillage des armées",
       "skill": "Orientation"
      }
     ]
    },
    {
     "text": "Quelle était votre fonction ?",
     "options": [
      {
       "text": "Faire le guet",
       "skill": "Se cacher"
      },
      {
       "text": "La cambriole",
       "skill": "Crochetage"
      },
      {
       "text": "Le racolage",
       "skill": "Pose"
      },
      {
       "text": "L'espionnage & les reconnaissances",
       "skill": "Discrétion"
      },
      {
       "text": "Le chapardage",
       "skill": "Détrousser"
      },
      {
       "text": "Faire diversion auprès du chaland en proposant un spectacle",
       "skill": {
        "pick": 1,
        "from": [
         "Instrument de musique 1",
         "Instrument de musique 2"
        ]
       }
      }
     ]
    },
    {
     "text": "Quels étaient vos loisirs ?",
     "options": [
      {
       "text": "Festoyer à s'en faire crever la panse",
       "skill": "Dive bouteille"
      },
      {
       "text": "Culbuter dans les fossés avec des gaillards empressés",
       "skill": "Lutte"
      },
      {
       "text": "Jouer votre butin aux dés",
       "skill": "Jeux de dés"
      },
      {
       "text": "Danser à en perdre haleine",
       "skill": "Danse"
      },
      {
       "text": "Aguicher les ivrognes dans les tavernes jusqu'à provoquer des bagarres générales",
       "skill": "Pose"
      },
      {
       "text": "Commérer avec vos compagnes sur le dos des hommes de la bande",
       "skill": "Baratin"
      }
     ]
    },
    {
     "text": "Qui était votre meilleur ami ?",
     "options": [
      {
       "text": "Une naine contrefaite qui servait de souffre-douleur à la bande",
       "skill": "Commander"
      },
      {
       "text": "Une vieille rebouteuse spécialisée dans la vente d'onguents prétendument miraculeux",
       "skill": "Baratin"
      },
      {
       "text": "Une fille de bonne famille tombée dans la prostitution",
       "skill": "Étiquette"
      },
      {
       "text": "Une vieille maquerelle âpre au gain",
       "skill": "Marchandage"
      },
      {
       "text": "Une vieille faiseuse d'anges réputée pour être sorcière",
       "skill": "Médecine"
      },
      {
       "text": "Une jeune gueuse cleptomane",
       "skill": "Détrousser"
      }
     ]
    },
    {
     "text": "Comment viviez-vous votre religion ?",
     "options": [
      {
       "text": "Vous étiez catholique/protestante par éducation et conformisme, mais sans ferveur particulière",
       "skill": "Chant"
      },
      {
       "text": "La religion était le dernier de vos soucis",
       "skill": "Jeux de dés"
      },
      {
       "text": "Vous étiez une zélatrice fanatique de votre religion",
       "skill": "Bagarre"
      },
      {
       "text": "Vous donniez tous les signes extérieurs de la dévotion par pur opportunisme",
       "skill": "Mendier"
      },
      {
       "text": "Vous étiez pieux mais tolérante",
       "skill": "Perspicacité"
      },
      {
       "text": "Vous étiez toujours prête à embrasser la religion du plus fort - question de survie",
       "skill": "Discrétion"
      }
     ]
    },
    {
     "text": "Quelles étaient vos ambitions ?",
     "options": [
      {
       "text": "Devenir la maîtresse entretenue d'un bourgeois ou d'un gentilhomme",
       "skill": "Étiquette"
      },
      {
       "text": "Devenir une maquerelle",
       "skill": "Marchandage"
      },
      {
       "text": "Devenir chef de bande",
       "skill": "Stratégie"
      },
      {
       "text": "Devenir la reine de beauté de la truandaille",
       "skill": "Danse"
      },
      {
       "text": "Devenir une avorteuse",
       "skill": "Connaissance des simples"
      },
      {
       "text": "Devenir une espionne",
       "skill": "Se cacher"
      }
     ]
    },
    {
     "text": "Une mésaventure qui vous est arrivée à l'époque",
     "options": [
      {
       "text": "Vous avez été repérée alors que vous délestiez un bourgeois de sa bourse, et la foule a tenté de vous arrêter. Vous ne vous en êtes sortie (avec quelques bosses) qu'en jouant du couteau et des poings",
       "skill": "Bagarre"
      },
      {
       "text": "Un onguent miraculeux que vous aviez vendu à un artisan trop crédule l'a gravement intoxiqué. Recherchée par le guet préféré partir à la découverte de la ville voisine",
       "skill": "Parfumerie"
      },
      {
       "text": "Deux chefs de bande se sont étripés pour vos beaux yeux",
       "skill": "Pose"
      },
      {
       "text": "Vous avez attrapé la pelade à force de coucher avec n'importe qui. Heureusement, une vieille rebouteuse semble (pour l'instant) vous avoir guérie",
       "skill": "Médecine"
      },
      {
       "text": "Au cours d'une émeute, les marchands juifs de la ville ont été chassés, et, comme les autres, vous y avez été de votre pierre",
       "skill": "Lancer"
      },
      {
       "text": "Alors que vous aviez bon nombre de petits délits à votre actif, vous avez été poursuivie pour un vol que vous n'aviez pas commis. Votre sens de la justice en a été profondément choqué",
       "skill": "Droit"
      }
     ]
    },
    {
     "text": "Quel fut votre premier amour ?",
     "options": [
      {
       "text": "Un ancien lansquenet alcoolique, qui vous battait régulièrement",
       "skill": "Bagarre"
      },
      {
       "text": "Un ancien comédien reconverti dans le commerce des pou miraculeuses pour faire repousser cheveux et dents",
       "skill": "Baratin"
      },
      {
       "text": "Un docte étudiant maître és ivrognerie et spécialiste de la multiplication des certificats d'anoblissement",
       "skill": "Lire/Écrire"
      },
      {
       "text": "Un chevalier de fortune tenant sa cour au fond d'un tripot et percevant ses taxes sur diverses routes le pistolet au poing",
       "skill": "Escrime"
      },
      {
       "text": "Un moine plus ou moins défroqué mais toujours habile à obtenir de multiples aumônes pour les pauvres de son abbaye",
       "skill": "Mendier"
      },
      {
       "text": "Le chef tyrannique d'une bande crasseuse d'enfants mendiants",
       "skill": "Commander"
      }
     ]
    }
   ]
  }
 },
 "jobs": {
  "Apothicaire": {
   "stats": [
    "Sensibilité",
    "Entregent"
   ],
   "skills": [
    "Astrologie",
    "Comptabilité",
    "Connaissance des simples",
    "Lire/Écrire",
    "Latin",
    "Médecine",
    "Baratin",
    "Éloquence",
    "Marchandage"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Archer": {
   "stats": [
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Armurerie",
    "Intimidation",
    "Archerie",
    "Bagarre",
    "Forcer",
    "Dive bouteille",
    "Esquive",
    "Escrime",
    "Jeux de cartes"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5",
   "fanAddition": true
  },
  "Architecte": {
   "stats": [
    "Savoir",
    "Sensibilité"
   ],
   "skills": [
    "Architecture",
    "Arithmétique",
    "Artillerie",
    "Lire/Écrire",
    "Dessin",
    "Évaluation",
    "Sculpture",
    "Commander",
    "Escalade"
   ],
   "purseFactor": [
    3,
    1
   ],
   "purseLabel": "Multipliée par 3"
  },
  "Astrologue": {
   "stats": [
    "Savoir",
    "Entregent"
   ],
   "skills": [
    "Astrologie",
    "Alchimie",
    "Arithmétique",
    "Astronomie",
    "Cabale",
    "Chaldéen",
    "Hébreu",
    "Latin",
    "Lire/Écrire"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Avocat": {
   "stats": [
    "Savoir",
    "Entregent"
   ],
   "skills": [
    "Comptabilité",
    "Droit",
    "Latin",
    "Lire/Écrire",
    "Perspicacité",
    "Baratin",
    "Comédie",
    "Éloquence",
    "Pose"
   ],
   "purseFactor": [
    2,
    1
   ],
   "purseLabel": "Multipliée par 2"
  },
  "Barbier": {
   "stats": [
    "Entregent",
    "Adresse"
   ],
   "skills": [
    "Anatomie",
    "Connaissance des simples",
    "Médecine",
    "Parfumerie",
    "Maquillage",
    "Perspicacité",
    "Baratin",
    "Marchandage",
    "Chirurgie"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Batelier": {
   "stats": [
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Langue étrangère",
    "Navigation",
    "Orientation",
    "Bagarre",
    "Saut",
    "Canotage",
    "Menuiserie",
    "Natation",
    "Pêche"
   ],
   "purseFactor": [
    1,
    1
   ],
   "purseLabel": "Multipliée par 1"
  },
  "Berger": {
   "stats": [
    "Complexion",
    "Sensibilité"
   ],
   "skills": [
    "Astronomie",
    "Connaissance des simples",
    "Instrument de musique 1",
    "Orientation",
    "Dressage",
    "Bagarre",
    "Braconnage",
    "Se cacher",
    "Escalade"
   ],
   "purseFactor": [
    1,
    2
   ],
   "purseLabel": "Divisée par 2"
  },
  "Boutiquier": {
   "stats": [
    "Sensibilité",
    "Entregent"
   ],
   "skills": [
    "Comptabilité",
    "Lire/Écrire",
    "Évaluation",
    "Perspicacité",
    "Baratin",
    "Criée",
    "Marchandage",
    {
     "pick": 2,
     "from": [
      "Armurerie",
      "Intendance",
      "Langue étrangère",
      "Parfumerie",
      "Cuisine"
     ]
    }
   ],
   "purseFactor": [
    3,
    1
   ],
   "purseLabel": "Multipliée par 3"
  },
  "Chevalier": {
   "stats": [
    "Puissance",
    "Complexion"
   ],
   "skills": [
    "Héraldique",
    "Stratégie",
    "Tactique",
    "Commander",
    "Armes d'hast",
    "Arquebusade",
    "Équitation",
    "Esquive",
    "Escrime"
   ],
   "purseFactor": [
    1,
    1
   ],
   "purseLabel": "Multipliée par 1"
  },
  "Compagnon": {
   "stats": [
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Langue étrangère",
    "Évaluation",
    "Orientation",
    "Marchandage",
    "Bagarre",
    {
     "pick": 4,
     "from": [
      "Architecture",
      "Armurerie",
      "Imprimerie",
      "Lire/Écrire",
      "Lutherie",
      "Peinture",
      "Sculpture",
      "Forcer",
      "Forge",
      "Menuiserie",
      "Travail du cuir",
      "Verrerie",
      "Céramique",
      "Couture",
      "Ébénisterie",
      "Orfèvrerie"
     ]
    }
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Comédien": {
   "stats": [
    "Sensibilité",
    "Entregent"
   ],
   "skills": [
    "Littérature",
    "Maquillage",
    "Baratin",
    "Chant",
    "Comédie",
    "Danse",
    "Éloquence",
    "Pose",
    "Jongler"
   ],
   "purseFactor": [
    1,
    3
   ],
   "purseLabel": "Divisée par 3"
  },
  "Courtisan": {
   "stats": [
    "Adresse",
    "Entregent"
   ],
   "skills": [
    {
     "bySex": {
      "H": "Escrime",
      "F": "Maquillage"
     }
    },
    "Perspicacité",
    "Baratin",
    "Danse",
    "Étiquette",
    "Mendier",
    "Pose",
    "Jeux de dés",
    "Jeux de cartes"
   ],
   "purseFactor": [
    3,
    1
   ],
   "purseLabel": "Multipliée par 3"
  },
  "Dame": {
   "stats": [
    "Sensibilité",
    "Entregent"
   ],
   "skills": [
    "Lire/Écrire",
    "Instrument de musique 1",
    "Perspicacité",
    "Baratin",
    "Danse",
    "Étiquette",
    "Discrétion",
    "Pose",
    "Équitation"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Drôlesse": {
   "stats": [
    "Complexion",
    "Entregent"
   ],
   "skills": [
    "Maquillage",
    "Perspicacité",
    "Baratin",
    "Danse",
    "Marchandage",
    "Pose",
    "Bagarre",
    "Détrousser",
    "Se cacher"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Gentilhomme": {
   "stats": [
    "Puissance",
    "Entregent"
   ],
   "skills": [
    "Héraldique",
    "Intendance",
    "Vénerie",
    "Commander",
    "Danse",
    "Étiquette",
    "Arquebusade",
    "Escrime",
    "Équitation"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Greffier": {
   "stats": [
    "Savoir",
    "Entregent"
   ],
   "skills": [
    "Comptabilité",
    "Droit",
    "Latin",
    "Lire/Écrire",
    "Baratin",
    "Discrétion",
    "Intimidation",
    "Pose",
    "Calligraphie"
   ],
   "purseFactor": [
    2,
    1
   ],
   "purseLabel": "Multipliée par 2"
  },
  "Guérisseuse": {
   "stats": [
    "Savoir",
    "Sensibilité"
   ],
   "skills": [
    "Connaissance des simples",
    "Médecine",
    "Perspicacité",
    "Baratin",
    "Intimidation",
    "Braconnage",
    "Chirurgie",
    "Se cacher",
    "Filage"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Journalier": {
   "stats": [
    "Complexion",
    "Adresse"
   ],
   "skills": [
    {
     "bySex": {
      "H": "Menuiserie",
      "F": "Filage"
     }
    },
    "Orientation",
    "Discrétion",
    "Bagarre",
    "Braconnage",
    "Couture",
    "Se cacher",
    "Esquive",
    "Pêche"
   ],
   "purseFactor": [
    1,
    2
   ],
   "purseLabel": "Divisée par 2"
  },
  "Larron": {
   "stats": [
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Baratin",
    "Discrétion",
    "Intimidation",
    "Bagarre",
    "Forcer",
    "Lutte",
    "Crochetage",
    "Détrousser",
    "Se cacher"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Libraire": {
   "stats": [
    "Savoir",
    "Entregent"
   ],
   "skills": [
    "Comptabilité",
    "Latin",
    "Littérature",
    "Baratin",
    "Marchandage",
    "Imprimerie",
    "Lire/Écrire",
    "Éloquence",
    "Calligraphie"
   ],
   "purseFactor": [
    3,
    1
   ],
   "purseLabel": "Multipliée par 3"
  },
  "Magistrat": {
   "stats": [
    "Savoir",
    "Entregent"
   ],
   "skills": [
    "Comptabilité",
    "Droit",
    "Latin",
    "Lire/Écrire",
    "Perspicacité",
    "Commander",
    "Éloquence",
    "Intimidation",
    "Pose"
   ],
   "purseFactor": [
    3,
    1
   ],
   "purseLabel": "Multipliée par 3"
  },
  "Manouvrier": {
   "stats": [
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Bagarre",
    "Menuiserie",
    "Natation",
    "Braconnage",
    "Se cacher",
    "Escalade",
    "Esquive",
    "Jeux de dés",
    "Lancer"
   ],
   "purseFactor": [
    1,
    1
   ],
   "purseLabel": "Multipliée par 1"
  },
  "Mendiant": {
   "stats": [
    "Complexion",
    "Entregent"
   ],
   "skills": [
    "Baratin",
    "Discrétion",
    "Bagarre",
    "Dive bouteille",
    "Comédie",
    "Mendier",
    "Détrousser",
    "Esquive",
    "Se cacher"
   ],
   "purseFactor": [
    1,
    3
   ],
   "purseLabel": "Divisée par 3"
  },
  "Ministre": {
   "stats": [
    "Savoir",
    "Entregent"
   ],
   "skills": [
    "Grec ancien",
    "Hébreu",
    "Latin",
    "Lire/Écrire",
    "Théologie",
    "Chant",
    "Commander",
    "Éloquence",
    "Intimidation"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Moine": {
   "stats": [
    "Savoir",
    "Sensibilité"
   ],
   "skills": [
    "Connaissance des simples",
    "Latin",
    "Lire/Écrire",
    "Théologie",
    "Angéologie",
    "Enluminure",
    "Chant",
    "Discrétion",
    "Calligraphie"
   ],
   "purseFactor": [
    1,
    2
   ],
   "purseLabel": "Divisée par 2"
  },
  "Musicien": {
   "stats": [
    "Sensibilité",
    "Adresse"
   ],
   "skills": [
    "Italien",
    "Composition musicale",
    "Instrument de musique 1",
    "Instrument de musique 2",
    "Lutherie",
    "Chant",
    "Comédie",
    "Danse",
    "Pose"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Médecin": {
   "stats": [
    "Savoir",
    "Entregent"
   ],
   "skills": [
    "Alchimie",
    "Anatomie",
    "Connaissance des simples",
    "Grec ancien",
    "Latin",
    "Lire/Écrire",
    "Médecine",
    "Baratin",
    "Chirurgie"
   ],
   "purseFactor": [
    3,
    1
   ],
   "purseLabel": "Multipliée par 3"
  },
  "Nonne": {
   "stats": [
    "Sensibilité",
    "Entregent"
   ],
   "skills": [
    "Connaissance des simples",
    "Latin",
    "Lire/Écrire",
    "Médecine",
    "Théologie",
    "Angéologie",
    "Chant",
    "Discrétion",
    "Couture"
   ],
   "purseFactor": [
    1,
    2
   ],
   "purseLabel": "Divisée par 2"
  },
  "Parfumeur": {
   "stats": [
    "Sensibilité",
    "Entregent"
   ],
   "skills": [
    "Alchimie",
    "Connaissance des simples",
    "Parfumerie",
    "Maquillage",
    "Perspicacité",
    "Baratin",
    "Étiquette",
    "Discrétion",
    "Marchandage"
   ],
   "purseFactor": [
    2,
    1
   ],
   "purseLabel": "Multipliée par 2"
  },
  "Peintre": {
   "stats": [
    "Sensibilité",
    "Adresse"
   ],
   "skills": [
    "Anatomie",
    "Architecture",
    "Dessin",
    "Enluminure",
    "Peinture",
    "Enseigner",
    "Dive bouteille",
    "Calligraphie",
    "Jeux de cartes"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Philosophe": {
   "stats": [
    "Savoir",
    "Sensibilité"
   ],
   "skills": [
    "Droit",
    "Grec ancien",
    "Latin",
    "Lire/Écrire",
    "Philosophie",
    "Théologie",
    "Perspicacité",
    "Baratin",
    "Enseigner"
   ],
   "purseFactor": [
    1,
    1
   ],
   "purseLabel": "Multipliée par 1"
  },
  "Poète": {
   "stats": [
    "Sensibilité",
    "Entregent"
   ],
   "skills": [
    "Cosmographie",
    "Grec ancien",
    "Latin",
    "Lire/Écrire",
    "Littérature",
    "Perspicacité",
    "Baratin",
    "Éloquence",
    "Pose"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Précepteur": {
   "stats": [
    "Savoir",
    "Entregent"
   ],
   "skills": [
    "Arithmétique",
    "Cosmographie",
    "Grec ancien",
    "Lire/Écrire",
    "Latin",
    "Perspicacité",
    "Éloquence",
    "Enseigner",
    "Calligraphie"
   ],
   "purseFactor": [
    2,
    1
   ],
   "purseLabel": "Multipliée par 2"
  },
  "Prêtre": {
   "stats": [
    "Sensibilité",
    "Entregent"
   ],
   "skills": [
    "Droit",
    "Latin",
    "Lire/Écrire",
    "Théologie",
    "Perspicacité",
    "Chant",
    "Commander",
    "Éloquence",
    "Intimidation"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Pétardier": {
   "stats": [
    "Savoir",
    "Adresse"
   ],
   "skills": [
    "Architecture",
    "Armurerie",
    "Artillerie",
    "Bagarre",
    "Forcer",
    "Menuiserie",
    "Arquebusade",
    "Esquive",
    "Lancer"
   ],
   "purseFactor": [
    1,
    1
   ],
   "purseLabel": "Multipliée par 1"
  },
  "Ratier": {
   "stats": [
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Pistage",
    "Vénerie",
    "Dressage",
    "Bagarre",
    "Dive bouteille",
    "Braconnage",
    "Se cacher",
    "Jeux de dés",
    "Lancer"
   ],
   "purseFactor": [
    1,
    2
   ],
   "purseLabel": "Divisée par 2"
  },
  "Rebouteux": {
   "stats": [
    "Entregent",
    "Adresse"
   ],
   "skills": [
    "Connaissance des simples",
    "Médecine",
    "Parfumerie",
    "Perspicacité",
    "Baratin",
    "Intimidation",
    "Marchandage",
    "Pose",
    "Bagarre"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Sage-femme": {
   "stats": [
    "Entregent",
    "Adresse"
   ],
   "skills": [
    "Anatomie",
    "Connaissance des simples",
    "Médecine",
    "Cuisine",
    "Perspicacité",
    "Baratin",
    "Chirurgie",
    "Couture",
    "Filage"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Servante": {
   "stats": [
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Intendance",
    "Cuisine",
    "Perspicacité",
    "Baratin",
    "Discrétion",
    "Marchandage",
    "Couture",
    "Se cacher",
    "Filage"
   ],
   "purseFactor": [
    1,
    2
   ],
   "purseLabel": "Divisée par 2"
  },
  "Soudard": {
   "stats": [
    "Puissance",
    "Complexion"
   ],
   "skills": [
    "Armurerie",
    "Intimidation",
    "Armes d'hast",
    "Bagarre",
    "Forcer",
    "Dive bouteille",
    "Arquebusade",
    "Escrime",
    "Jeux de dés"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Spadassin": {
   "stats": [
    "Puissance",
    "Adresse"
   ],
   "skills": [
    "Armurerie",
    "Pistage",
    "Intimidation",
    "Bagarre",
    "Lutte",
    "Arquebusade",
    "Escrime",
    "Main gauche",
    "Se cacher"
   ],
   "purseFactor": [
    2,
    1
   ],
   "purseLabel": "Multipliée par 2"
  },
  "Théologien": {
   "stats": [
    "Savoir",
    "Sensibilité"
   ],
   "skills": [
    "Angéologie",
    "Hébreu",
    "Lire/Écrire",
    "Théologie",
    "Éloquence",
    "Grec ancien",
    "Latin",
    "Philosophie",
    "Enseigner"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Typographe": {
   "stats": [
    "Savoir",
    "Adresse"
   ],
   "skills": [
    "Imprimerie",
    "Lire/Écrire",
    "Latin",
    {
     "pick": 1,
     "from": [
      "Anatomie",
      "Cartographie",
      "Grec ancien"
     ]
    },
    "Dessin",
    "Enluminure",
    "Bagarre",
    "Menuiserie",
    "Calligraphie"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  },
  "Valet": {
   "stats": [
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Cuisine",
    "Perspicacité",
    "Baratin",
    "Discrétion",
    "Marchandage",
    "Bagarre",
    "Détrousser",
    "Se cacher",
    "Esquive"
   ],
   "purseFactor": [
    1,
    2
   ],
   "purseLabel": "Divisée par 2"
  },
  "Veneur": {
   "stats": [
    "Complexion",
    "Adresse"
   ],
   "skills": [
    "Fauconnerie",
    "Orientation",
    "Pistage",
    "Vénerie",
    "Dressage",
    "Armes d'hast",
    "Archerie",
    "Braconnage",
    "Se cacher"
   ],
   "purseFactor": [
    1,
    2
   ],
   "purseLabel": "Divisée par 2"
  },
  "Écrivain public": {
   "stats": [
    "Savoir",
    "Entregent"
   ],
   "skills": [
    "Droit",
    "Latin",
    "Lire/Écrire",
    "Littérature",
    "Perspicacité",
    "Éloquence",
    "Marchandage",
    "Calligraphie",
    "Jeux de cartes"
   ],
   "purseFactor": [
    3,
    2
   ],
   "purseLabel": "Multipliée par 1,5"
  }
 },
 "jobsAfter": {
  "Écuyer / Demoiselle de compagnie": [
   {
    "job": "Archer",
    "only": "H"
   },
   {
    "job": "Chevalier",
    "only": "H"
   },
   {
    "job": "Gentilhomme",
    "only": "H"
   },
   {
    "job": "Soudard",
    "only": "H"
   },
   {
    "job": "Pétardier",
    "only": "H"
   },
   {
    "job": "Valet",
    "only": "H"
   },
   {
    "job": "Musicien"
   },
   {
    "job": "Poète"
   },
   {
    "job": "Courtisan"
   },
   {
    "job": "Dame",
    "only": "F"
   }
  ],
  "Université": [
   {
    "job": "Médecin"
   },
   {
    "job": "Musicien"
   },
   {
    "job": "Philosophe"
   },
   {
    "job": "Poète"
   },
   {
    "job": "Théologien"
   },
   {
    "job": "Apothicaire"
   },
   {
    "job": "Astrologue"
   },
   {
    "job": "Avocat"
   },
   {
    "job": "Magistrat"
   },
   {
    "job": "Ministre"
   },
   {
    "job": "Précepteur"
   },
   {
    "job": "Libraire"
   },
   {
    "job": "Greffier"
   },
   {
    "job": "Larron"
   },
   {
    "job": "Écrivain public"
   }
  ],
  "Noviciat": [
   {
    "job": "Poète"
   },
   {
    "job": "Prêtre",
    "only": "H"
   },
   {
    "job": "Ministre",
    "only": "H"
   },
   {
    "job": "Moine",
    "only": "H"
   },
   {
    "job": "Précepteur",
    "only": "H"
   },
   {
    "job": "Musicien"
   },
   {
    "job": "Apothicaire"
   },
   {
    "job": "Greffier",
    "only": "H"
   },
   {
    "job": "Théologien",
    "only": "H"
   },
   {
    "job": "Écrivain public",
    "only": "H"
   },
   {
    "job": "Peintre",
    "only": "H"
   },
   {
    "job": "Nonne",
    "only": "F"
   },
   {
    "job": "Sage-femme",
    "only": "F"
   },
   {
    "job": "Rebouteux",
    "only": "F"
   },
   {
    "job": "Dame",
    "only": "F"
   }
  ],
  "Apprentissage": [
   {
    "job": "Archer",
    "only": "H"
   },
   {
    "job": "Architecte",
    "only": "H"
   },
   {
    "job": "Libraire",
    "only": "H"
   },
   {
    "job": "Parfumeur"
   },
   {
    "job": "Valet",
    "only": "H"
   },
   {
    "job": "Boutiquier"
   },
   {
    "job": "Larron",
    "only": "H"
   },
   {
    "job": "Soudard",
    "only": "H"
   },
   {
    "job": "Compagnon",
    "only": "H"
   },
   {
    "job": "Veneur",
    "only": "H"
   },
   {
    "job": "Comédien"
   },
   {
    "job": "Musicien"
   },
   {
    "job": "Journalier"
   },
   {
    "job": "Batelier",
    "only": "H"
   },
   {
    "job": "Typographe",
    "only": "H"
   },
   {
    "job": "Berger"
   },
   {
    "job": "Manouvrier",
    "only": "H"
   },
   {
    "job": "Barbier",
    "only": "H"
   },
   {
    "job": "Peintre"
   },
   {
    "job": "Ratier",
    "only": "H"
   },
   {
    "job": "Apothicaire"
   },
   {
    "job": "Rebouteux"
   },
   {
    "job": "Servante",
    "only": "F"
   },
   {
    "job": "Drôlesse",
    "only": "F"
   },
   {
    "job": "Sage-femme",
    "only": "F"
   },
   {
    "job": "Guérisseuse",
    "only": "F"
   }
  ],
  "Petite délinquance": [
   {
    "job": "Archer",
    "only": "H"
   },
   {
    "job": "Mendiant"
   },
   {
    "job": "Larron",
    "only": "H"
   },
   {
    "job": "Soudard",
    "only": "H"
   },
   {
    "job": "Spadassin",
    "only": "H"
   },
   {
    "job": "Ratier",
    "only": "H"
   },
   {
    "job": "Pétardier",
    "only": "H"
   },
   {
    "job": "Journalier"
   },
   {
    "job": "Batelier",
    "only": "H"
   },
   {
    "job": "Rebouteux"
   },
   {
    "job": "Berger"
   },
   {
    "job": "Manouvrier",
    "only": "H"
   },
   {
    "job": "Drôlesse",
    "only": "F"
   },
   {
    "job": "Courtisan",
    "only": "F"
   },
   {
    "job": "Guérisseuse",
    "only": "F"
   }
  ]
 }
};
