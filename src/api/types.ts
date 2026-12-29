import type { CampaignSessionItem } from "./campaigns";
import type { CardFilterFacet } from "../lib/search-syntax";

/**
 * Types des données échangées avec l'API Joutes (spec OpenAPI 2.0.0).
 * Vérifiés contre l'API réelle le 2026-07-19 — noter que `GET /games`
 * renvoie `_id` (et non `id` comme indiqué dans la spec).
 */

// Le contenu d'un deck et la forme d'une carte de deck sont définis avec les
// calculs qui les lisent, dans un module porté depuis joutes-app : les répéter
// ici en ferait deux définitions à tenir d'accord.
import type { DeckCards, DeckCardInfo } from "../lib/deck-contents";
import type { GameDeckBuilder } from "../lib/deck-zones";
import type { UserShowcaseSectionState } from "../lib/user-showcase";
import type { LairOpeningHours } from "../lib/lair-hours";
import type { LairSectionState } from "../lib/lair-sections";

export type { DeckCards, DeckCardInfo, LairOpeningHours, LairSectionState };

// ---- Auth (Better Auth) ----

export interface SessionUser {
  id: string;
  email?: string;
  name?: string;
  username?: string;
  displayName?: string;
  discriminator?: string;
  /** Le champ de Better Auth : pas celui à afficher. */
  image?: string;
  /**
   * L'image à montrer pour le compte — celle déposée sur le profil, sinon
   * celle du fournisseur d'identité. Dérivée à chaque lecture par le serveur.
   */
  avatar?: string;
  /** Le palier d'abonnement et les statuts, dérivés eux aussi. */
  badges?: UserBadges;
  [key: string]: unknown;
}

/** Réponse de GET /auth/get-session (null si non connecté). */
export interface Session {
  user: SessionUser;
  session: {
    id: string;
    expiresAt: string;
    [key: string]: unknown;
  };
}

// ---- Géographie ----

/** Une localité rendue par `GET /geo/places`. */
export interface Place {
  id: string;
  label: string;
  city: string | null;
  postalCode: string | null;
  latitude: number;
  longitude: number;
}

// ---- Accueil (GET /feed) ----

export type FeedEntryType = "news" | "content" | "deck" | "social";

interface FeedEntryBase {
  id: string;
  title: string;
  /** Qui publie : l'auteur d'une actualité, le compte d'un réseau, le créateur d'un deck. */
  source: string;
  gameId?: string;
  publishedAt: string;
  thumbnail?: string;
}

export interface FeedNewsEntry extends FeedEntryBase {
  type: "news";
}

export interface FeedContentEntry extends FeedEntryBase {
  type: "content";
  kind: "video" | "article" | "replay";
  authorId: string;
  summary?: string;
  /** La vidéo ou le replay ; un article n'en a pas, il se lit sur Joutes. */
  url?: string;
  duration?: string;
}

export interface FeedDeckEntry extends FeedEntryBase {
  type: "deck";
  framing: "top" | "center";
}

export interface FeedSocialEntry extends FeedEntryBase {
  type: "social";
  url: string;
  platform: SocialPlatform;
  kind: SocialPostKind;
  accountUrl: string;
  avatar?: string;
  duration?: string;
}

export type FeedEntry = FeedNewsEntry | FeedContentEntry | FeedDeckEntry | FeedSocialEntry;

export interface HomeLive {
  key: string;
  kind: "game" | "lair";
  id: string;
  title: string;
  source: string;
  url: string;
  thumbnail?: string;
  viewers?: number;
}

export interface HomeGames {
  source: "favorites" | "followed" | "defaults";
  games: { id: string; name: string; slug: string | null; icon?: string }[];
}

export interface HomeFeed {
  games: HomeGames;
  game: { id: string; name: string; slug: string | null } | null;
  position: { latitude: number; longitude: number; radiusKm: number; name?: string } | null;
  lives: HomeLive[];
  agenda: JoutesEvent[];
  /** Les séances de mes campagnes des sept prochains jours : absent d'un serveur plus ancien. */
  campaignSessions?: CampaignSessionItem[];
  /** « À ne pas manquer » : absent d'un serveur antérieur à la mise en avant. */
  highlights?: JoutesEvent[];
  feed: FeedEntry[];
  lairs: { source: "followed" | "nearby" | "none"; lairs: Lair[] };
  decks: { source: "mine" | "featured"; decks: Deck[] };
}

// ---- Recherche globale ----

export type SearchResultKind = "game" | "card" | "lair" | "event" | "policy" | "rule";

/** Un résultat de `GET /search` : `href` est celui du site, `kind`/`id` sont pour nous. */
export interface SearchResult {
  label: string;
  sublabel?: string;
  href: string;
  image?: string;
  kind: SearchResultKind;
  id: string;
  gameSlug?: string;
  doc?: "CR" | "TR";
}

export interface SearchResponse {
  games: SearchResult[];
  cards: SearchResult[];
  lairs: SearchResult[];
  events: SearchResult[];
  rules: SearchResult[];
}

// ---- Jeux ----

/** Clé de type de jeu (`lib/constants/game-types.ts` côté joutes-app). */
export type GameTypeKey = "TCG" | "BoardGame" | "VideoGame" | "Miniatures" | "Other";

export interface GameSummary {
  /** L'API renvoie `_id` sur GET /games. */
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  banner?: string;
  // `& {}` empêche TS de réduire l'union à `string` : les clés connues
  // gardent l'auto-complétion, tout en acceptant une valeur backend inconnue.
  type?: GameTypeKey | (string & {});
}

export interface Game extends GameSummary {
  longDescription?: string;
  color?: string;
  images?: {
    icon?: string;
    horizontal?: string;
    vertical?: string;
    banner?: string;
  };
  links?: Record<string, string>;
  gallery?: string[];
  metadata?: {
    publisher?: string;
    releaseDate?: string;
    players?: { min?: number; max?: number };
    playingTimeMinutes?: { min?: number; max?: number };
  };
  formats?: { name: string }[];
  /** Zones et plafonds du deck builder, réglés depuis l'administration du site. */
  deckBuilder?: GameDeckBuilder;
  stats?: { communityRating?: number; popularityScore?: number };
  /** Fonctionnalités activées pour ce jeu côté backend (toutes optionnelles/absentes = désactivées). */
  features?: {
    cards?: boolean;
    collection?: boolean;
    /** Catalogue de boîtes et de figurines : les jeux qui se jouent sans cartes. */
    products?: boolean;
    rules?: boolean;
    policies?: boolean;
    tournaments?: boolean;
    deckChecker?: boolean;
    decks?: boolean;
    news?: boolean;
    quizz?: boolean;
    /** Les publications de l'éditeur sont collectées : `GET /games/{id}/social-posts` répond. */
    socialFeed?: boolean;
    /** Le mode Jouer (moteur de Joutes) : Riftbound et Star Wars: Unlimited. */
    play?: boolean;
    /** La méta des decks de tournoi est ouverte : `GET /games/{id}/meta` répond. */
    meta?: boolean;
    /** Fiches de personnage du jeu (jeux de rôle) : « Ma table » et l'entrée Personnages. */
    characters?: boolean;
    /** Page de minuteurs du jeu (draft par phases, minuteur libre). */
    timers?: boolean;
    /** Campagnes des groupes de jeu sur ce jeu ; elles se consultent dans le groupe, sur le site. */
    campaigns?: boolean;
    /** Ressources de la librairie pour ce jeu (scénarios, aides de jeu, guides…). */
    library?: boolean;
  };
  /** Types de booster réglés dans l'administration ; absent = liste livrée. */
  boosterTypes?: { key: string; label?: string }[];
  /** Langues des cartes du jeu ; absent = langue libre. */
  languages?: string[];
  [key: string]: unknown;
}

/** Le direct de l'éditeur, quand il diffuse (`GET /games/{id}/live`). */
export interface GameLive {
  platform: "youtube";
  url: string;
  title?: string;
  startedAt: string;
  videoId: string;
  channelTitle?: string;
  channelUrl?: string;
  thumbnail?: string;
}

export type SocialPlatform = "bluesky" | "youtube" | "x" | "instagram";
export type SocialPostKind = "post" | "video" | "short";

export interface SocialAccount {
  handle: string;
  displayName?: string;
  avatar?: string;
  url: string;
}

/** Une publication rapatriée d'un réseau de l'éditeur (`GET /games/{id}/social-posts`). */
export interface GameSocialPost {
  id: string;
  gameId: string;
  platform: SocialPlatform;
  kind: SocialPostKind;
  url: string;
  account: SocialAccount;
  /** Texte brut, tronqué à la collecte. Jamais du HTML. */
  text?: string;
  thumbnail?: string;
  publishedAt: string;
  durationSeconds?: number;
}

export interface GameFollowState {
  gameId: string;
  following: boolean;
  gameIds: string[];
}

export interface GameFavoriteState {
  gameId: string;
  favorite: boolean;
  favoriteGameIds: string[];
}

// ---- Cartes ----

/**
 * Variante d'impression d'une carte : une même carte (même numéro de
 * collection) existe souvent en plusieurs tirages — normal, foil, promo pack,
 * pre-release, judge… Chaque variante peut avoir sa propre illustration ;
 * faute d'image, celle de la carte de base est utilisée.
 */
export interface CardPrinting {
  /** Identifiant stable au sein de la carte, dérivé du nom de la variante. */
  id: string;
  name: string;
  /** La variante est imprimée en foil. */
  foil?: boolean;
  image?: string;
}

/**
 * Place de marché d'où sort un relevé. La plateforme en lit plusieurs et
 * choisit carte par carte, selon la préférence du lecteur ; le client n'a qu'à
 * la nommer et à construire le bon lien.
 */
export type CardPriceSource = "cardnexus" | "cardmarket";

/**
 * Prix d'une carte sur le marché de l'occasion, relevé par l'API sur la place
 * de marché que porte `source`. C'est un prix « à partir de » — le tirage le
 * moins cher, édition anglaise — daté du relevé, pas une cotation.
 *
 * Une carte sans relevé n'a pas le champ du tout : l'absence de prix se lit à
 * ce vide, jamais à un zéro, qui se lirait comme une carte sans valeur.
 */
export interface MarketPrice {
  amount: number;
  /** Devise ISO 4217 (`EUR`). */
  currency: string;
  /**
   * Place de marché qui a relevé ce montant. `productId` ne veut rien dire
   * ailleurs que dans son catalogue à elle.
   */
  source: CardPriceSource;
  /** Date du relevé de la place de marché, pas celle de l'affichage. */
  updatedAt: string;
  /** Produit de la place de marché d'où vient le montant, pour y renvoyer. */
  productId?: number;
}

/**
 * Sens d'impression d'une carte. La quasi-totalité des cartes se lisent à la
 * verticale ; certaines — les champs de bataille de Riftbound — sont imprimées
 * dans le sens de la largeur. Une carte qui ne dit rien est en `portrait`.
 */
export type CardOrientation = "portrait" | "landscape";

/**
 * Carte du catalogue d'un jeu. Outre les champs communs ci-dessous, l'API
 * renvoie des attributs propres à chaque jeu (ex. `Domain`, `Set`, `face`
 * pour Riftbound) — accessibles via la signature d'index.
 */
export interface Card {
  id: string;
  name: string;
  subtitle?: string;
  type?: string;
  cost?: number;
  image?: string;
  /** Sens d'impression de la carte : une carte paysage s'affiche pivotée. */
  orientation?: CardOrientation;
  setCode?: string;
  collectorNumber?: string;
  lang?: string;
  text?: string;
  banned?: boolean;
  isToken?: boolean;
  /** La carte n'existe qu'en foil. */
  foil?: boolean;
  /** Tirages de la même carte, proposés au moment d'enregistrer un exemplaire. */
  printings?: CardPrinting[];
  /** Prix de marché de la carte, absent quand elle n'a pas de relevé. */
  marketPrice?: MarketPrice;
  [key: string]: unknown;
}

export interface CardsSearchResponse {
  cards: Card[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  /** Facettes disponibles pour filtrer. */
  setCodes?: string[];
  types?: string[];
  languages?: string[];
  /** Attributs filtrables du jeu, d'où la syntaxe de recherche tire son vocabulaire. */
  facets?: CardFilterFacet[];
}

export type ErrataType = "errata" | "clarification" | "ruling";

/** Sens d'un vote sur un contenu communautaire (errata, policy). */
export type VoteType = "positive" | "negative";

/** Décompte des votes d'un contenu, avec le vote de l'utilisateur connecté. */
export interface VoteTally {
  positive?: number;
  negative?: number;
  userVote?: VoteType;
}

export interface Errata {
  id: string;
  cardIds?: string[];
  type: ErrataType;
  /** Texte original (markdown). */
  details: string;
  originalLang?: string;
  translations?: { lang: string; details: string; updatedAt?: string }[];
  source?: string;
  errataDate?: string;
  contentUpdatedAt?: string;
  deprecatedAt?: string;
  votes?: VoteTally;
}

/** Corps d'un `POST /games/{idOrSlug}/erratas`. */
export interface CreateErrataInput {
  cardIds: string[];
  type: ErrataType;
  details: string;
  originalLang?: string;
  source?: string;
  /** Date de publication de l'errata par l'éditeur (ISO). Défaut : maintenant. */
  errataDate?: string;
}

/**
 * Politique / clarification d'organisation de tournoi propre à un jeu
 * (`GET /games/{idOrSlug}/policies`). Structure proche d'`Errata`, mais
 * titrée et non liée à des cartes.
 */
export interface Policy {
  id: string;
  title: string;
  /** Texte original (markdown). */
  content: string;
  originalLang?: string;
  translations?: { lang: string; title: string; content: string; updatedAt?: string }[];
  gameId: string;
  game?: { id?: string; name?: string; slug?: string };
  source?: string;
  contentUpdatedAt?: string;
  createdAt?: string;
  deprecatedAt?: string;
  votes?: VoteTally;
}

/** Corps d'un `POST /games/{idOrSlug}/policies`. */
export interface CreatePolicyInput {
  title: string;
  content: string;
  originalLang?: string;
  source?: string;
}

/** Permissions effectives du compte (`GET /users/me/permissions`). */
export interface MyPermissions {
  permissions: string[];
  isAdmin: boolean;
}

export interface CardDetail extends Card {
  game?: { id?: string; name?: string; slug?: string };
  erratas?: Errata[];
  /** Liens nom de carte → id, pour résoudre les références dans les erratas. */
  cardIdByName?: Record<string, string>;
}

export interface GameSet {
  setCode: string;
  name: string;
  maxCollectorNumber?: number;
  cardMaxNumber?: number;
}

// ---- Quizz ----

export type QuizQuestionType = "single" | "multiple" | "text" | "number";

export interface QuizQuestionOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  prompt: string;
  /** `single` et `multiple` uniquement. */
  options?: QuizQuestionOption[];
  /** `single` (exactement un id) et `multiple` (un ou plusieurs) uniquement. */
  correctOptionIds?: string[];
  /** `text` uniquement — comparé sans casse ni espaces de bord. */
  correctText?: string;
  /** `number` uniquement. */
  correctNumber?: number;
  correctFeedback?: string;
  incorrectFeedback?: string;
}

export interface QuizMarkdownBlock {
  id: string;
  type: "markdown";
  content: string;
}

export interface QuizFormBlock {
  id: string;
  type: "form";
  questions: QuizQuestion[];
  /** Le bloc se termine par un bouton qui corrige les questions jusqu'ici. */
  showSubmitButton: boolean;
}

export type QuizBlock = QuizMarkdownBlock | QuizFormBlock;

/**
 * Textes traduits d'un bloc, d'une question ou d'une proposition — les champs
 * repris sont ceux du nœud désigné.
 */
export interface QuizTranslationEntry {
  content?: string;
  prompt?: string;
  text?: string;
  correctText?: string;
  correctFeedback?: string;
  incorrectFeedback?: string;
}

export interface QuizTranslation {
  lang: string;
  title: string;
  /**
   * Traductions indexées par identifiant de bloc / question / proposition, et
   * non par position : réordonner le quizz ne déplace aucune traduction.
   */
  entries: Record<string, QuizTranslationEntry>;
  updatedAt?: string;
}

export interface Quiz {
  id: string;
  title: string;
  gameId?: string;
  game?: { id?: string; name?: string; slug?: string; icon?: string };
  /** Une carte du jeu choisie pour illustrer le quizz. */
  coverCardId?: string;
  /** Une image déposée par l'auteur ; prime sur la carte. */
  coverImageUrl?: string;
  /** L'adresse effectivement affichée — dérivée, ce que les listes lisent. */
  coverImage?: string;
  blocks: QuizBlock[];
  /** Langue dans laquelle le quizz a été écrit : sa « VO ». */
  originalLang: string;
  translations?: QuizTranslation[];
  authorId?: string;
  author?: { id?: string; displayName?: string; discriminator?: string };
  createdAt?: string;
  /** Dernière modification du contenu — les traductions n'y touchent pas. */
  updatedAt?: string;
  /**
   * Noms de cartes → identifiants, pour les mentions `[Nom de carte]` du
   * markdown annoté. Résolu par l'API sur l'ensemble du quizz, traductions
   * comprises : changer de langue ne demande pas un second appel.
   */
  cardIdByName?: Record<string, string>;
}

/**
 * Validation d'une section : le bloc dont le bouton a été pressé, et les
 * réponses données. Le score n'est pas transmis — le serveur recorrige.
 */
export interface QuizAnswerPayload {
  blockId: string;
  answers: Record<string, string | string[] | number>;
}

/** Score d'une section, tel que le serveur l'a compté. */
export interface QuizScore {
  correct: number;
  total: number;
}

/** Réponse de `GET /games/{idOrSlug}/quizzes`. */
export interface PaginatedQuizzes {
  quizzes: Quiz[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ---- Règles ----

export type RuleDocument = "TR" | "CR";
export type RuleLang = "en" | "fr";

/**
 * Entrée d'un document de règles (titre / mot-clé / paragraphe). `markup`
 * utilise un petit format de pseudo-balises (`{{rule id="…"}}`,
 * `{{keyword id="…"}}`, `{{match}}…{{/match}}`), à parser côté client — jamais
 * du HTML. Voir `lib/rules-markup.ts`.
 */
export interface RuleEntry {
  id: string;
  content: string;
  markup: string;
  isTitle: boolean;
  isKeyword: boolean;
  depth: number;
  document: RuleDocument;
  /** Présents uniquement en mode recherche. */
  sectionId?: string;
  matched?: boolean;
}

// ---- News ----

export interface NewsGameRef {
  id: string;
  name: string;
  icon?: string;
  slug: string;
}

/**
 * D'où vient une actualité reprise d'un site extérieur — le site officiel d'un
 * jeu, le plus souvent. Renseignée à l'import côté web, elle est ici affichée
 * et liée, jamais modifiée.
 */
export interface NewsSource {
  name: string;
  url: string;
}

/** Une actualité dans une autre langue que celle où elle a été écrite. */
export interface NewsTranslation {
  lang: string;
  title?: string;
  summary?: string;
  content?: string;
  updatedAt?: string;
}

export interface News {
  id: string;
  title: string;
  summary?: string;
  content?: string;
  /** La langue dans laquelle l'actualité a été écrite : sa VO. */
  originalLang?: string;
  translations?: NewsTranslation[];
  banner?: string;
  source?: NewsSource;
  gameIds?: string[];
  games?: NewsGameRef[];
  tags?: string[];
  author?: { id: string; displayName?: string; discriminator?: string };
  likesCount?: number;
  userHasLiked?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface NewsListResponse {
  news: News[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  tags?: string[];
}

// ---- Événements ----

export type EventStatus = "available" | "sold-out" | "cancelled";
export type EventRegistrationStatus =
  | "NOT_REGISTERED"
  | "PRE_REGISTERED"
  | "REGISTERED"
  | "EXCLUDED";

export interface JoutesEvent {
  id: string;
  lairId?: string;
  name: string;
  description?: string;
  startDateTime: string;
  endDateTime?: string;
  gameName?: string;
  game?: { name?: string; icon?: string; banner?: string; slug?: string };
  url?: string;
  price?: number;
  status?: EventStatus;
  runningState?: "not-started" | "ongoing" | "completed";
  allowJoin?: boolean;
  preRegistration?: boolean;
  /** IDs des utilisateurs inscrits. Présent en liste comme au détail. */
  participants?: string[];
  /** Présent au détail et sur la liste des événements d'un compte connecté ; absent de la recherche géospatiale par lair. */
  participantRegistrations?: Record<string, EventRegistrationStatus>;
  registeredParticipantsCount?: number;
  maxParticipants?: number;
  /** IDs des utilisateurs ayant mis l'évènement en favori. Présent en liste comme au détail. */
  favoritedBy?: string[];
  lair?: { id?: string; name?: string; address?: string; [key: string]: unknown };
  /** Liste d'attente — au détail seulement. Taille de la file. */
  waitlistCount?: number;
  /** La file accepte-t-elle de nouveaux joueurs ? */
  waitlistOpen?: boolean;
  /** Reste-t-il une place libre sans personne en attente ? */
  canJoinDirectly?: boolean;
  /** Délai laissé pour accepter une place libérée, en heures. */
  waitlistResponseHours?: number;
  /** Place de la personne connectée dans la file, `null` si elle n'y est pas. */
  viewerWaitlist?: EventWaitlistStatus | null;
  /** La personne connectée peut-elle pointer à l'accueil (organisation, juge, lieu) ? */
  viewerCanCheckIn?: boolean;
  /** Mis en avant par le lieu (« Choix du lieu »). */
  featured?: boolean;
  /** Ses marques, calculées par le serveur pour la personne connectée. */
  highlights?: EventHighlights;
  [key: string]: unknown;
}

/** Un ami sur un événement : inscrit, ou qui l'a en favori. */
export interface HighlightFriend {
  id: string;
  displayName: string;
  avatar?: string;
  kind: "registered" | "interested";
}

/** Ce qui fait remarquer un événement (`lib/events/highlights.ts` côté joutes-app). */
export interface EventHighlights {
  popular: boolean;
  /** Inscrits et intéressés, chacun compté une fois. */
  interest: number;
  lairPick: boolean;
  friends: HighlightFriend[];
}

export interface EventWaitlistStatus {
  /** Rang dans la file, à partir de 1. */
  position: number;
  total: number;
  joinedAt: string;
  /** Présente quand une place libérée est réservée à cette personne. */
  offer?: { offeredAt: string; expiresAt: string };
}

export interface EventsListResponse {
  events: JoutesEvent[];
  /** Les séances de mes campagnes dans la même fenêtre (compte connecté, hors agenda d'un lieu). */
  campaignSessions?: CampaignSessionItem[];
}

// ---- Social (amis, groupes) ----

export interface PublicUser {
  id: string;
  username?: string;
  displayName?: string;
  discriminator?: string;
  avatar?: string;
}

export interface PublicUserGame {
  id: string;
  name: string;
  slug?: string;
  icon?: string;
}

export interface PublicUserLair {
  id: string;
  name: string;
  address?: string;
}

export interface PublicUserAchievement {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  points?: number;
  unlockedAt?: string;
}

/**
 * Profil public d'un utilisateur (`GET /users/{tag}`). `description`/`website`/
 * `socialLinks` sont toujours présents ; `games`/`lairs`/`achievements` ne sont
 * peuplés que si `isPublicProfile` est vrai (tableaux vides sinon).
 */
/**
 * Un badge dérivé du compte : son palier d'abonnement, et les succès marqués
 * comme statuts. Jamais stocké ni réglable — un statut n'ouvre aucun droit,
 * c'est ce qui le sépare d'un palier.
 */
export interface UserBadges {
  plan: string | null;
  statuses: { id: string; name: string; icon?: string }[];
}

/** Un lien sortant d'un profil, reconnu par son hôte. */
export interface UserLink {
  url: string;
  kind: string;
  host: string;
  label?: string;
}

/**
 * Un direct en cours, tel qu'il s'annonce sur ce profil. La liste des
 * destinations d'une chaîne liée *est* le réglage : une chaîne qui n'annonce
 * que sur un lieu n'apparaît pas ici.
 */
export interface StreamLinkLive {
  url: string;
  title?: string;
  startedAt: string;
}

/** Un succès du catalogue, et la date à laquelle ce joueur l'a décroché. */
export interface AchievementWithUnlockInfo {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  points?: number;
  /** Absent : le succès reste à atteindre. */
  unlockedAt?: string;
}

export interface UserAchievementsResponse {
  achievements: AchievementWithUnlockInfo[];
  unlocked: number;
  total: number;
  /** Renommée : la somme des points de chaque rang gagné. */
  points: number;
  /** Le tableau de la refonte ; absent d'un serveur plus ancien. */
  board?: AchievementBoard | null;
  /** Les trois succès mis en avant sur le profil. */
  showcase?: AchievementBoardEntry[];
  /** Le choix de vitrine du joueur lui-même (vide : les plus rares). */
  showcaseChoice?: string[];
}

/** Les rangs d'un succès, du plus modeste au plus rare. */
export type AchievementRank = "bronze" | "silver" | "gold" | "legendary";

export type AchievementFamily =
  | "collection"
  | "decks"
  | "play"
  | "events"
  | "community"
  | "hobby"
  | "contribution"
  | "joutes"
  | "season";

export interface AchievementBoardTier {
  rank: AchievementRank;
  /** Seuil d'un palier automatique ; absent pour un succès accordé par l'équipe. */
  threshold?: number;
  points: number;
  won: boolean;
  unlockedAt?: string;
  /** Part des comptes qui ont ce rang, entre 0 et 1. */
  rarity: number | null;
}

/**
 * Un succès tel que le site le calcule (`lib/achievements/board.ts` de
 * joutes-app) : le joueur lui-même y voit tout le catalogue, un visiteur
 * seulement ce qui est gagné.
 */
export interface AchievementBoardEntry {
  id: string;
  key?: string;
  /** Succès caché pas encore gagné : ni nom ni description. */
  secret: boolean;
  name: string;
  description: string;
  emblem?: string;
  icon?: string;
  iconImage?: string;
  family: AchievementFamily;
  color: string;
  mode: "auto" | "manual";
  metric?: string;
  unit?: string;
  repeatable: boolean;
  tiers: AchievementBoardTier[];
  topRank: AchievementRank | null;
  points: number;
  scopes: { scope: string; label: string; rank: AchievementRank; unlockedAt: string }[];
  progress: {
    value?: number;
    target: number;
    rank: AchievementRank;
    points: number;
    scopeLabel?: string;
  } | null;
  rarity: number | null;
  season?: { month: number; fromDay: number; toDay: number; endsAt?: string };
  retired: boolean;
  isStatus: boolean;
  firstUnlockedAt?: string;
  lastUnlockedAt?: string;
}

export interface AchievementBoard {
  entries: AchievementBoardEntry[];
  renown: number;
  unlocked: number;
  total: number;
  rankCounts: Record<AchievementRank, number>;
  /** Les succès les plus proches de leur prochain rang (joueur lui-même). */
  nearby: AchievementBoardEntry[];
}

/** Un succès gagné que le joueur n'a pas encore vu annoncer. */
export interface AchievementUnlockNotice {
  id: string;
  achievementId: string;
  name: string;
  description?: string;
  emblem?: string;
  icon?: string;
  iconImage?: string;
  family: AchievementFamily;
  color: string;
  rank: AchievementRank;
  /** Or ou légendaire : une célébration plutôt qu'un bandeau. */
  major: boolean;
  points: number;
  scopeLabel?: string;
  unlockedAt: string;
}

export type UserContentKind = "video" | "article" | "replay";

/** Ce qu'un joueur publie. Les brouillons ne sortent jamais de son compte. */
export interface UserContent {
  id: string;
  authorId: string;
  kind: UserContentKind;
  title: string;
  summary?: string;
  /** Markdown, articles seulement. */
  body?: string;
  /** Vidéos et replays seulement. */
  url?: string;
  thumbnail?: string;
  /** Affichée telle quelle : la plateforme ne l'interprète pas. */
  duration?: string;
  gameId?: string;
  publishedAt: string;
  updatedAt?: string;
}

export interface PublicUserProfile extends PublicUser {
  description: string | null;
  website: string | null;
  socialLinks: string[];
  isPublicProfile: boolean;
  /** Le « membre depuis ». */
  createdAt?: string;
  banner?: string;
  showcase?: {
    sections?: UserShowcaseSectionState[];
    links?: UserLink[];
    pinnedDeckId?: string;
    playStyles?: string[];
  };
  badges?: UserBadges;
  followersCount?: number;
  /** Faux sans session : l'API ne lit rien pour le dire. */
  isFollowing?: boolean;
  /** Profils publics seulement. */
  live?: StreamLinkLive | null;
  games: PublicUserGame[];
  lairs: PublicUserLair[];
  /** Décrochés seulement — le catalogue entier a sa propre route. */
  achievements: PublicUserAchievement[];
}

// ---- Registre de la communauté ----

/** Un compte public tel que le registre le liste. */
export interface RegistryUser {
  id: string;
  username: string;
  displayName?: string;
  discriminator?: string;
  avatar?: string;
  description?: string;
  /** N'apparaît que pour les comptes qui ont accepté de la montrer. */
  city?: string;
  games: string[];
  isPublicProfile: boolean;
  createdAt?: string;
}

export interface RegistryEntry {
  user: RegistryUser;
  badges: UserBadges;
  followers: number;
  isFollowing: boolean;
  isLive: boolean;
  games: GameSummary[];
}

export type RegistrySort = "active" | "followers" | "name";

export interface RegistryResponse {
  entries: RegistryEntry[];
  /** Comptes correspondant aux filtres, quel que soit `count`. */
  total: number;
  /** Faux au plafond, même si `total` est plus grand : il n'y a plus rien à charger. */
  hasMore: boolean;
  /** Le compteur réellement appliqué, après arrondi et plafonnement. */
  count: number;
}

export interface LeaderboardRow {
  userId: string;
  points: number;
  unlocked: number;
  user?: RegistryUser;
  badges?: UserBadges;
}

export interface LeaderboardResponse {
  rows: LeaderboardRow[];
  rank: { rank: number; points: number; unlocked: number; total: number } | null;
}

export interface FriendRequest {
  id: string;
  requester?: PublicUser;
  [key: string]: unknown;
}

export interface PlayGroupMember {
  userId?: string;
  role?: string;
  user?: PublicUser;
  [key: string]: unknown;
}

/** Un réseau ou un site du groupe. */
export interface PlayGroupLink {
  type:
    | "website"
    | "twitch"
    | "youtube"
    | "discord"
    | "instagram"
    | "facebook"
    | "x"
    | "other";
  url: string;
  label?: string;
}

/**
 * Le lieu d'une session.
 *
 * Un lieu Joutes hérite de sa fiche — adresse, horaires, itinéraire — et n'a
 * donc besoin que de son identifiant. Un lieu libre n'est qu'un nom.
 */
export interface PlayGroupPlace {
  kind: "joutes" | "free" | "member";
  lairId?: string;
  label?: string;
  detail?: string;
}

export interface PlayGroupRhythm {
  /** Libellé libre — « Tous les jeudis à 19h30 ». */
  label?: string;
  defaultPlace?: PlayGroupPlace;
}

/**
 * Une annonce du groupe.
 *
 * La portée décide de tout : `group` ne sort jamais de l'Établi, `public` est
 * reprise sur la vitrine.
 */
export interface PlayGroupAnnouncement {
  id: string;
  title: string;
  body?: string;
  scope: "group" | "public";
  authorId: string;
  publishedAt: string;
  updatedAt?: string;
}

export type PlayGroupContentKind = "video" | "article" | "replay";

export interface PlayGroupContent {
  id: string;
  kind: PlayGroupContentKind;
  title: string;
  summary?: string;
  /** Markdown — les articles seulement. */
  body?: string;
  url?: string;
  thumbnail?: string;
  duration?: string;
  gameId?: string;
  authorId: string;
  publishedAt: string;
  updatedAt?: string;
}

/** Le direct d'un membre, tel que la vitrine et le rôle d'armes le servent. */
export interface PlayGroupLive {
  id: string;
  title?: string;
  streamer: string;
  gameName?: string | null;
  viewers?: number | null;
  startedAt: string;
  channelUrl: string;
  platform: "twitch" | "youtube";
}

export interface PlayGroupOptions {
  theme?: {
    logo?: string;
    banner?: string;
    accentColor?: string;
    /** La phrase sous le nom, sur la vitrine. */
    tagline?: string;
  };
  links?: PlayGroupLink[];
  rhythm?: PlayGroupRhythm;
  announcements?: PlayGroupAnnouncement[];
  contents?: PlayGroupContent[];
  lives?: PlayGroupLive[];
}

export interface PlayGroup {
  id: string;
  name: string;
  description?: string;
  ownerId?: string;
  /** Absent vaut `public`. */
  visibility?: "public" | "private";
  enabledGameIds?: string[] | null;
  options?: PlayGroupOptions;
  /** Présents pour un membre seulement. */
  members?: PlayGroupMember[];
  memberCount?: number;
  followerCount?: number;
  isMember?: boolean;
  role?: "owner" | "admin" | "member";
  createdAt?: string;
  updatedAt?: string;
}

export type PlayGroupSessionStatus = "poll" | "confirmed" | "cancelled";

export type PlayGroupRsvpAnswer = "yes" | "maybe" | "no";

export interface PlayGroupSessionSlot {
  id: string;
  startsAt: string;
  voterIds: string[];
}

export interface PlayGroupRsvp {
  userId: string;
  answer: PlayGroupRsvpAnswer;
  respondedAt: string;
}

/**
 * Une session, sondage ou date ferme.
 *
 * Les deux sont le même objet : un sondage tranché *devient* la session, sans
 * changer d'identité ni perdre les disponibilités déjà exprimées. `slots` et
 * `pollClosesAt` n'existent que tant que `status` vaut `poll` ; `startsAt` une
 * fois confirmée.
 */
export interface PlayGroupSession {
  id: string;
  playGroupId: string;
  title: string;
  gameId?: string;
  status: PlayGroupSessionStatus;
  place?: PlayGroupPlace;
  startsAt?: string;
  endsAt?: string;
  slots?: PlayGroupSessionSlot[];
  pollClosesAt?: string;
  rsvps: PlayGroupRsvp[];
  eventId?: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

/** La vitrine publique d'un groupe. */
export interface PlayGroupShowcase {
  group: PlayGroup & {
    theme?: PlayGroupOptions["theme"];
    links?: PlayGroupLink[];
    rhythm?: PlayGroupRhythm;
  };
  /** Faux pour un groupe privé : sa vitrine s'ouvre, mais ne s'indexe pas. */
  indexable: boolean;
  followerCount: number;
  isFollowing: boolean;
  isMember: boolean;
  games: { id: string; name: string; icon?: string }[];
  /** Portée publique uniquement. */
  announcements: PlayGroupAnnouncement[];
  contents: PlayGroupContent[];
  /** Les publications publiques des membres, à leur nom propre. */
  memberContents: UserContent[];
  lives: PlayGroupLive[];
}

/** Une ligne du rôle d'armes. */
export interface ExploreGroup {
  id: string;
  name: string;
  initials: string;
  visibility: "public" | "private";
  tagline?: string | null;
  accentColor?: string | null;
  logo?: string | null;
  rhythmLabel?: string | null;
  place?: PlayGroupPlace | null;
  placeCoordinates?: { longitude: number; latitude: number } | null;
  gameNames: string[];
  memberCount: number;
  followerCount: number;
  publishedCount: number;
  lives: PlayGroupLive[];
  lastDeed?: {
    kind: "content" | "session" | "announcement";
    at: string;
    label?: string | null;
  } | null;
  createdAt: string;
  activityRank: number;
  isFollowing?: boolean;
}

export interface ExploreResponse {
  groups: ExploreGroup[];
  total: number;
  hasMore: boolean;
  count: number;
  /** L'ordre réellement appliqué : « proches » sans point retombe sur « vifs ». */
  order: "vifs" | "proches" | "neufs";
  lives: PlayGroupLive[];
  posts: PlayGroupContent[];
}

// ---- Lairs (boutiques / lieux) ----

/** Un réseau ou un site du lieu. */
export interface LairLink {
  type:
    | "website"
    | "instagram"
    | "facebook"
    | "discord"
    | "twitch"
    | "youtube"
    | "x"
    | "other";
  url: string;
  /** Libellé affiché à la place de l'URL — « @antretemps », « Discord du lieu »… */
  label?: string;
}

/** Une annonce publiée par le lieu. */
export interface LairNewsItem {
  id: string;
  title: string;
  /** Résumé affiché sur la carte ; le corps complet vit dans `content`. */
  summary?: string;
  /** Markdown. */
  content?: string;
  /** Catégorie libre du lieu — « Promotion », « Nouveauté »… */
  category?: string;
  banner?: string;
  publishedAt: string;
  /** Une seule annonce épinglée est mise en tête ; les autres suivent par date. */
  pinned?: boolean;
  link?: string;
  linkLabel?: string;
}

/** Le direct en cours du lieu. */
export interface LairLiveStream {
  url: string;
  title?: string;
  startedAt?: string;
  viewers?: number;
}

/** Un membre de l'équipe du lieu. */
export interface LairOrganizer {
  name: string;
  role?: string;
  avatar?: string;
}

export interface LairAbout {
  /** Markdown. */
  description?: string;
  /** Badge de type de lieu affiché sous le titre. */
  category?: string;
  amenities?: string[];
  photos?: string[];
  videoUrl?: string;
  transit?: string;
  parking?: string;
  organizers?: LairOrganizer[];
  /** Le rythme habituel du lieu : « Vendredi soir » → « Riftbound ». */
  rhythm?: { label: string; value: string }[];
}

export type LairCalendarMode = "CALENDAR" | "AGENDA" | "CONFERENCE";

export interface LairOptions {
  calendar?: { mode?: LairCalendarMode };
  theme?: { logo?: string; accentColor?: string; tintSurfaces?: boolean };
  sections?: LairSectionState[];
  live?: LairLiveStream | null;
  news?: LairNewsItem[];
  /** L'événement mis en avant dans le bloc « À la une ». */
  featuredEventId?: string;
  links?: LairLink[];
  contact?: { phone?: string; email?: string };
  openingHours?: LairOpeningHours[];
  about?: LairAbout;
}

export interface Lair {
  id: string;
  name: string;
  banner?: string;
  games?: string[];
  owners?: string[];
  address?: string;
  website?: string;
  isPrivate?: boolean;
  location?: { type: "Point"; coordinates: [number, number] };
  options?: LairOptions;
}

/** La fiche complète : le lieu, plus ce qui ne vit pas sur son document. */
export interface LairDetail extends Lair {
  /** Un booléen seul — le motif d'un accès offert ne sort jamais de l'administration. */
  isPro?: boolean;
  followersCount?: number;
  isFollowing?: boolean;
  /** Ce que l'appelant reçoit du lieu. `null` s'il ne le suit pas. */
  notificationPreference?: LairNotificationPreference | null;
}

/**
 * Les types de notification qu'un lieu envoie à ceux qui le suivent. Même
 * liste que `LAIR_NOTIFICATION_CATEGORIES` côté serveur : un type inconnu du
 * serveur y est écarté sans erreur.
 */
export const LAIR_NOTIFICATION_CATEGORIES = ["announcements", "live"] as const;
export type LairNotificationCategory = (typeof LAIR_NOTIFICATION_CATEGORIES)[number];

export const LAIR_NOTIFICATION_LEVELS = ["all", "custom", "none"] as const;
export type LairNotificationLevel = (typeof LAIR_NOTIFICATION_LEVELS)[number];

/**
 * Ce qu'un abonné reçoit d'un lieu : tout (le niveau d'un lieu qu'on vient de
 * suivre), les types cochés, ou rien.
 */
export type LairNotificationPreference =
  | { level: "all" }
  | { level: "none" }
  | { level: "custom"; categories: LairNotificationCategory[] };

export interface LairsListResponse {
  lairs: Lair[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ---- Decks ----

/**
 * Qui voit le deck.
 *
 * `unlisted` est l'état intermédiaire : le deck s'ouvre par son lien, mais
 * n'apparaît ni dans la librairie publique ni dans les moteurs de recherche.
 * C'est ce qu'attend un joueur qui partage une liste à son groupe sans la
 * publier au monde entier.
 */
export type DeckVisibility = "private" | "unlisted" | "public";

export const DECK_VISIBILITIES: DeckVisibility[] = ["private", "unlisted", "public"];

export type DeckMatchupRating = "favorable" | "even" | "unfavorable";

export interface DeckGuideSection {
  title: string;
  body: string;
}

export interface DeckMatchup {
  name: string;
  rating: DeckMatchupRating;
}

export interface Deck {
  id: string;
  playerId?: string;
  gameId?: string;
  name: string;
  url?: string;
  description?: string;
  /**
   * Liste de cartes en texte libre, telle qu'elle existait avant l'éditeur.
   * Conservée : elle porte encore les decks des jeux sans catalogue de cartes,
   * et reste ce que l'on colle dans un client de jeu.
   */
  decklist?: string;
  /** Contenu structuré, zone par zone (cf. `lib/deck-contents.ts`). */
  cards?: DeckCards;
  guide?: DeckGuideSection[];
  matchups?: DeckMatchup[];
  /** Aide-mémoire de l'auteur : l'API ne le sert jamais à un autre que lui. */
  notes?: string;
  /** Format de jeu visé (« Standard OGN »), tel que déclaré par la fiche du jeu. */
  format?: string;
  /** Carte qui donne son identité au deck (la légende, à Riftbound). */
  legendCardId?: string;
  /** Son nom au moment de l'enregistrement, pour l'afficher sans relire le catalogue. */
  legendName?: string;
  /** Une carte du deck choisie pour l'illustrer ; la légende n'est que le repli. */
  coverCardId?: string;
  /** Une image déposée par l'auteur ; prime sur `coverCardId`. */
  coverImageUrl?: string;
  /** L'adresse effectivement affichée — dérivée, réécrite à chaque enregistrement. */
  coverImage?: string;
  /** Domaines couverts par les cartes du deck. Valeur dérivée, recalculée par le serveur. */
  domains?: string[];
  visibility?: DeckVisibility;
  creatorName?: string;
  favoritedBy?: string[];
  favoritesCount?: number;
  views?: number;
  version?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface DecksListResponse {
  decks: Deck[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Une légende jouée par des decks publiés, et combien en jouent. */
export interface DeckLegendFacet {
  cardId: string;
  name: string;
  count: number;
}

/** Corps d'un `POST /decks`, et — partiel — d'un `PATCH /decks/{id}`. */
export interface DeckInput {
  name: string;
  gameId: string;
  url?: string;
  description?: string;
  decklist?: string;
  cards?: DeckCards;
  guide?: DeckGuideSection[];
  matchups?: DeckMatchup[];
  notes?: string;
  format?: string;
  legendCardId?: string;
  /** La carte qui illustre le deck ; `""` retire le choix. */
  coverCardId?: string;
  /** Image déposée par `POST /decks/{id}/cover` ; la chaîne vide la retire. */
  coverImageUrl?: string;
  visibility?: DeckVisibility;
  /**
   * La `version` que le client croyait à jour, sur un `PATCH`.
   *
   * Elle arme la concurrence optimiste : le serveur refuse d'écrire par-dessus
   * un enregistrement qu'on n'a pas vu et rend `409` avec l'état frais. Sans
   * elle, l'écriture reste « le dernier gagne ».
   */
  expectedVersion?: number;
}

// ---- Export hors ligne ----

/** Réponse de GET /games/{slug}/exports : pointeur vers le document complet. */
export interface GameExportInfo {
  url: string;
  /** Taille du document en octets. */
  size: number;
  generatedAt: string;
}

/** Entrée brute d'un document de règles dans l'export ({id, content}). */
export interface RawRuleEntry {
  id: string;
  content: string;
}

/**
 * Document d'export complet d'un jeu (téléchargé depuis `GameExportInfo.url`).
 *
 * Les cartes y sont brutes : c'est `offline-adapters` qui les normalise. Une
 * carte cotée porte son `marketPrice`, relevé à la génération du document —
 * comme ses erratas, un prix hors ligne date du téléchargement.
 */
export interface GameExport {
  /**
   * L'identité du jeu, et depuis décembre 2026 sa fiche : type, description,
   * couleur, icône, bannière, liens et fonctionnalités activées.
   */
  game: { id?: string } & Partial<Pick<Game, "slug" | "name" | "type" | "description" | "color" | "icon" | "banner" | "links" | "features">>;
  generatedAt: string;
  cards: Record<string, unknown>[];
  erratas: Errata[];
  policies?: Policy[];
  rules: {
    en?: { cr?: RawRuleEntry[]; tr?: RawRuleEntry[] };
    fr?: { cr?: RawRuleEntry[]; tr?: RawRuleEntry[] };
  };
}

/** Métadonnées locales d'un export téléchargé. */
export interface OfflineMeta {
  slug: string;
  name: string;
  /** Taille du document en octets. */
  size: number;
  /** Date de génération côté serveur. */
  generatedAt: string;
  /** Date de téléchargement local. */
  downloadedAt: string;
  /** La fiche du jeu portée par l'export ; absente d'un export d'avant décembre 2026. */
  game?: Game;
}

// ---- Vérificateur de deck (Riftbound) ----

export interface DeckListCard {
  name: string;
  quantity: number;
  cardId?: string;
  image?: string;
  banned?: boolean;
  /** false si l'entrée n'a pas pu être associée à une carte connue. */
  recognized?: boolean;
  erratas?: Errata[];
}

export interface DeckList {
  champions: DeckListCard[];
  legends: DeckListCard[];
  maindeck: DeckListCard[];
  sideboard: DeckListCard[];
  battlefields: DeckListCard[];
  runes: DeckListCard[];
}

export interface DeckCheckResponse {
  deck: DeckList;
  /** Lien Piltover Archive normalisé, si disponible. */
  link?: string;
  /** Code de deck Piltover, si disponible. */
  code?: string;
}

// ---- Collection ----

export interface SetCompletion {
  setCode: string;
  masterOwned: number;
  masterTotal: number;
  gameOwned: number;
  gameTotal: number;
}

/**
 * Valeur estimée d'une collection — celle d'un jeu, ou de tout le compte.
 *
 * Calculée à la demande et enregistrée par le serveur : elle ne bouge qu'au
 * recalcul, ce qui la rend comparable d'un mois à l'autre. `pricedCopies` dit
 * sur combien d'exemplaires elle repose : un total porté par deux cents cartes
 * sur mille ne se lit pas comme le prix de la collection.
 */
export interface CollectionValue {
  amount: number;
  /** Devise ISO 4217 (`EUR`). */
  currency: string;
  /** Exemplaires possédés au moment du calcul. */
  copies: number;
  /** Ceux qui portaient un prix, et ont donc compté. */
  pricedCopies: number;
  computedAt: string;
}

/** Valeur de toute la collection : la somme de celles des jeux. */
export interface CollectionValueTotal extends CollectionValue {
  /** Jeux dont une valeur entre dans ce total ; sa date est la plus ancienne des leurs. */
  games: number;
}

export interface GameCollectionStats {
  gameId: string;
  name: string;
  slug: string;
  icon?: string;
  color?: string;
  type?: string;
  copies: number;
  masterOwned: number;
  masterTotal: number;
  gameOwned: number;
  gameTotal: number;
  sets?: SetCompletion[];
  /** Dernière valeur estimée du jeu, absente tant qu'elle n'a jamais été calculée. */
  value?: CollectionValue;
}

export interface CollectionOverview {
  totalCopies: number;
  masterOwned: number;
  masterTotal: number;
  gameOwned: number;
  gameTotal: number;
  gamesWithItems: number;
  games: (GameCollectionStats | null)[];
  /**
   * Avancement sur les jeux qui ont un catalogue de produits (jeux de
   * figurines). Liste distincte de `games` — et non un champ de plus sur
   * `GameCollectionStats` — parce que tous les champs de celui-ci parlent de
   * cartes : un jeu de figurines n'a ni set maître ni exemplaires de cartes.
   * `totalCopies` garde donc son sens (les cartes) ; les produits ont leurs
   * propres totaux.
   */
  productGames?: ProductCollectionStats[];
  totalProductCopies?: number;
  productsOwned?: number;
  productsTotal?: number;
  /**
   * Valeur estimée de toute la collection, datée du plus ancien des calculs par
   * jeu. Absente tant qu'aucun jeu n'a été estimé. Les produits n'y entrent
   * pas : une figurine n'a pas de relevé de prix.
   */
  value?: CollectionValueTotal;
}

/** Une carte du catalogue d'un jeu, annotée avec la quantité possédée par le propriétaire consulté. */
export interface CollectionItem {
  id: string;
  name: string;
  setCode: string;
  collectorNumber: string;
  image: string;
  type?: string;
  /** Sens d'impression de la carte : une carte paysage s'affiche pivotée. */
  orientation?: CardOrientation;
  /** La carte n'existe qu'en foil. */
  foil?: boolean;
  /** Variantes d'impression, proposées au moment d'ajouter un exemplaire. */
  printings?: CardPrinting[];
  quantity: number;
  /** Nombre d'autres éditions de cette même carte (ex. alt arts) possédées à au moins un exemplaire. */
  variantsOwned: number;
  /** Prix de marché de la carte, absent quand elle n'a pas de relevé. */
  marketPrice?: MarketPrice;
}

/** Réponse paginée de GET /collection/games/{slug} (ou son équivalent play-group). */
export interface GameCollectionResult {
  items: CollectionItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  setCodes: string[];
  types: string[];
  stats: GameCollectionStats | null;
  game: { id: string; name: string; slug: string };
}

/** Payload d'ajout d'un exemplaire à une collection (POST /collection/cards). */
export interface CollectionCardInput {
  cardId: string;
  name: string;
  setCode: string;
  collectorNumber: string;
  image: string;
  foil?: boolean;
  /** Variante d'impression choisie ; absente = version de base de la carte. */
  printingId?: string;
  printingName?: string;
}

/** Copie possédée d'une carte du catalogue (`GET /collection/cards/{cardId}`). */
export interface CollectionCardEntry {
  id: string;
  foil?: boolean;
  /** Variante d'impression de cet exemplaire ; absente = version de base. */
  printingId?: string;
  printingName?: string;
  language?: "FR" | "EN" | "ZH" | "IT" | "JA" | "KO";
  condition?: "Damaged" | "Played" | "Good" | "Near Mint" | "Mint";
  grade?: number;
  obtainedAt?: string;
  acquisitionPrice?: number;
  acquisitionCurrency?: string;
  borrowedBy?: string;
  /** Prêt suivi en cours ; absent pour un ancien « prêté à » en texte libre. */
  loan?: Pick<Loan, "id" | "borrowerName" | "borrowerUserId" | "lentAt" | "dueAt" | "note">;
  /** Présent si cette copie est déjà en vente. */
  forSale?: {
    itemId: string;
    sellListId: string;
    price?: number;
    currency?: string;
    note?: string;
  };
}

export interface OwnedCopiesResponse {
  quantity: number;
  cards: CollectionCardEntry[];
}

// ---- Produits (jeux de figurines) ----

/**
 * Type d'un produit. Ce n'est **qu'une facette d'affichage et de filtre** : ce
 * qui décide qu'un produit en contient d'autres, c'est son `contents`, jamais
 * son type. Sinon une boîte dont le contenu n'est pas encore saisi passerait
 * pour un conteneur vide, et un blister de trois figurines pour une figurine.
 */
export type ProductKind =
  | "box"
  | "unit"
  | "starter"
  | "bundle"
  | "accessory"
  | "book"
  | "other";

/**
 * État de peinture d'un exemplaire : une échelle **ordonnée**, du non monté au
 * socle terminé. Une figurine progresse de façon monotone — contrairement à une
 * carte, qui se dégrade.
 */
export type PaintState =
  | "unassembled"
  | "assembled"
  | "primed"
  | "partial"
  | "painted"
  | "based";

/** Une ligne du contenu d'un produit, telle que le catalogue la porte. */
export interface ProductContent {
  productId: string;
  quantity: number;
}

/**
 * Complétude comptée en **références**, pas en unités : une boîte de huit
 * figurines dont deux sont jumelles se lit « 7/7 ».
 */
export interface ContentCompletion {
  owned: number;
  total: number;
  complete: boolean;
}

/**
 * Un produit du catalogue. `quantity` et `content` viennent de la route de
 * collection ; ils sont absents de la route publique, qui ne connaît aucun
 * propriétaire.
 */
export interface ProductCollectionItem {
  id: string;
  name: string;
  kind: ProductKind;
  setCode?: string;
  /** Édition du jeu à laquelle le produit appartient, quand la gamme en a. */
  edition?: string;
  image?: string;
  contents?: ProductContent[];
  quantity?: number;
  content?: ContentCompletion;
}

export interface ProductSetCompletion {
  setCode: string;
  productsOwned: number;
  productsTotal: number;
  unitsOwned: number;
  unitsTotal: number;
}

export interface ProductCollectionStats {
  gameId: string;
  name: string;
  slug?: string;
  icon?: string;
  color?: string;
  type?: string;
  /**
   * Édition sur laquelle portent ces nombres — celle en cours du jeu, sauf
   * demande contraire. Absente : tout le catalogue, éditions confondues. Une
   * complétion qui ne compte qu'une partie du catalogue doit dire laquelle.
   */
  edition?: string;
  /** Exemplaires possédés, tous produits confondus. */
  copies: number;
  productsOwned: number;
  productsTotal: number;
  /** Produits sans contenu — les figurines, ce que le joueur collectionne vraiment. */
  unitsOwned: number;
  unitsTotal: number;
  paintedCopies: number;
  /** Exemplaires de produits feuilles : le dénominateur de la peinture. */
  paintableCopies: number;
  sets?: ProductSetCompletion[];
  /** Figurines ou livres, selon le type du jeu. */
  profile?: ProductProfile;
  /** Complétion en titres d'une gamme de jeu de rôle : VF et VO comptent une fois. */
  books?: {
    titlesOwned: number;
    titlesTotal: number;
    coreOwned: number;
    coreTotal: number;
  };
}

/** Réponse paginée du catalogue de produits d'un jeu (route publique ou de collection). */
export interface ProductCollectionResult {
  items: ProductCollectionItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  setCodes: string[];
  /**
   * Éditions présentes au catalogue, triées par libellé en ordre alphabétique
   * inverse. Vide **ou absent** = ce jeu n'a pas d'éditions ; le champ manque
   * aux réponses d'une version antérieure de l'API.
   */
  editions?: string[];
  /** Absent sur la route publique. */
  stats?: ProductCollectionStats | null;
  game?: { id: string; name: string; slug?: string };
  /** Figurines ou livres, selon le type du jeu : décide des tuiles et des filtres. */
  profile?: ProductProfile;
}

/** Une ligne du contenu, résolue contre le catalogue et annotée de la possession. */
export interface ProductContentLine extends ProductContent {
  name: string;
  image?: string;
  kind: ProductKind;
  /** Exemplaires possédés, toutes provenances confondues. */
  owned: number;
}

/** Un exemplaire physique possédé. Deux boîtes identiques sont deux exemplaires. */
/** Format d'un livre de jeu de rôle. */
export type BookFormat = "print" | "pdf" | "printAndPdf";
/** État d'un livre papier, du meilleur au moins bon. */
export type BookCondition = "new" | "veryGood" | "good" | "worn";

/** Ce qu'on collectionne dans un jeu : figurines, ou livres pour un jeu de rôle. */
export type ProductProfile = "miniatures" | "books";

export interface ProductEntry {
  id: string;
  paintState?: PaintState;
  /** Livre : papier (défaut), PDF ou les deux. */
  format?: BookFormat;
  /** Livre papier : son état. */
  condition?: BookCondition;
  /** Livre prêté : à qui. */
  borrowedBy?: string;
  /** Prêt suivi en cours ; absent pour un ancien « prêté à » en texte libre. */
  loan?: Pick<Loan, "id" | "borrowerName" | "borrowerUserId" | "lentAt" | "dueAt" | "note">;
  /** Présent si cet exemplaire est en vente. */
  forSale?: { itemId: string; sellListId: string; price?: number; currency?: string; note?: string };
  sealed?: boolean;
  obtainedAt?: string;
  acquisitionPrice?: number;
  acquisitionCurrency?: string;
  note?: string;
  /** Exemplaire de conteneur d'où celui-ci est sorti, s'il en vient d'un. */
  fromProductEntryId?: string;
  /** Contenu encore rattaché à **cet** exemplaire. Présent sur les conteneurs. */
  box?: ContentCompletion;
  /** Ce que le retrait de cet exemplaire emporterait avec lui. */
  attachedCopies: number;
}

export interface ProductDetail {
  /** Figurines ou livres, selon le type du jeu : décide des champs d'un exemplaire. */
  profile?: ProductProfile;
  /** Attributs du catalogue (`language`, `work` : le titre commun à la VF et à la VO…). */
  attributes?: Record<string, unknown>;
  id: string;
  name: string;
  kind: ProductKind;
  setCode?: string;
  image?: string;
  contents: ProductContentLine[];
  /** Complétude du contenu dans toute la collection, quelle qu'en soit la provenance. */
  content: ContentCompletion;
  quantity: number;
  entries: ProductEntry[];
  /** Les produits dont le contenu cite celui-ci. */
  containers: {
    id: string;
    name: string;
    image?: string;
    kind: ProductKind;
    owned: number;
  }[];
}

/**
 * Ajout d'un exemplaire (POST /collection/products). Seul l'identifiant du
 * produit est envoyé : nom, image, type et gamme sont relus du catalogue côté
 * serveur.
 */
export interface CollectionProductInput {
  productId: string;
  /** Livre de jeu de rôle : papier (défaut), PDF ou les deux. Ignoré pour une figurine. */
  format?: BookFormat;
  /** Livre papier : son état. */
  condition?: BookCondition;
  /** Verser aussi le contenu (défaut `true`). Sans effet sur un produit feuille. */
  addContents?: boolean;
  /** Sous-ensemble du contenu à verser : une boîte d'occasion arrive rarement complète. */
  contents?: string[];
  paintState?: PaintState;
  sealed?: boolean;
  obtainedAt?: string;
  acquisitionPrice?: number;
  acquisitionCurrency?: string;
  note?: string;
}

export interface AddProductResult {
  entryId: string;
  addedContents: number;
  /** Références du contenu absentes du catalogue, ignorées mais rapportées. */
  missing: string[];
}

/** Modification d'un exemplaire. `null` efface le champ ; `detach` est à sens unique. */
export interface CollectionProductPatch {
  paintState?: PaintState | null;
  format?: BookFormat | null;
  condition?: BookCondition | null;
  sealed?: boolean;
  obtainedAt?: string | null;
  acquisitionPrice?: number | null;
  acquisitionCurrency?: string | null;
  note?: string | null;
  /** Sortir cet exemplaire de la boîte qui l'a apporté : il survivra à son retrait. */
  detach?: true;
}

// ---- Listes de souhaits / listes de vente ----

/** Les deux types de propriétaire possibles pour une liste (perso ou groupe). */
export type ListOwnerType = "user" | "playGroup";
export type WishlistVisibility = "private" | "unlisted" | "public";

export interface Wishlist {
  id: string;
  name: string;
  description?: string;
  ownerType: ListOwnerType;
  ownerId: string;
  visibility: WishlistVisibility;
  itemsCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface WishlistItem {
  id: string;
  wishlistId: string;
  /** Absent sur les souhaits d'avant les produits : ce sont des cartes. */
  itemType?: "card" | "product";
  /** Vide pour un produit. */
  cardId: string;
  /** Produit souhaité (identifiant au catalogue du jeu). */
  productId?: string;
  /** Langue du produit choisi (`FR`, `EN`). */
  language?: string;
  /** Le titre suffit : VF ou VO, peu importe. */
  anyLanguage?: boolean;
  /** Chez les amis et groupes du lecteur : propriétaires, et combien pourraient prêter. */
  circle?: { owners: number; available: number };
  gameId?: string;
  gameName?: string;
  gameSlug?: string;
  name: string;
  setCode?: string;
  collectorNumber?: string;
  image?: string;
  type?: string;
  /** Sens d'impression de la carte : une carte paysage s'affiche pivotée. */
  orientation?: CardOrientation;
  /** Variante d'impression souhaitée ; absente = version de base de la carte. */
  printingId?: string;
  printingName?: string;
  foil?: boolean;
  quantity: number;
  note?: string;
  addedByUserId?: string;
  createdAt?: string;
  /** Uniquement sur l'endpoint de liste : quantité possédée par le viewer courant. */
  ownedQuantity?: number;
}

/** Réponse de `GET /wishlists/mine` : listes perso + listes de chaque play-group. */
export interface WishlistsMineResponse {
  personal: Wishlist[];
  groups: {
    group: { id: string; name: string };
    wishlists: Wishlist[];
  }[];
}

export interface WishlistItemsResponse {
  items: WishlistItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SellList {
  id: string;
  ownerType: ListOwnerType;
  ownerId: string;
  description?: string;
  itemsCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SellListItem {
  id: string;
  sellListId: string;
  collectionEntryId: string;
  /** Absent sur les annonces d'avant les produits : ce sont des cartes. */
  itemType?: "card" | "product";
  productId?: string;
  /** Livre : format et état de l'exemplaire en vente. */
  format?: string;
  bookCondition?: string;
  sealed?: boolean;
  /** Vide pour un produit. */
  cardId: string;
  gameId?: string;
  gameName?: string;
  gameSlug?: string;
  name: string;
  setCode?: string;
  collectorNumber?: string;
  image?: string;
  type?: string;
  /** Sens d'impression de la carte : une carte paysage s'affiche pivotée. */
  orientation?: CardOrientation;
  foil?: boolean;
  /** Variante d'impression de l'exemplaire mis en vente. */
  printingId?: string;
  printingName?: string;
  language?: string;
  condition?: string;
  grade?: number;
  price?: number;
  currency?: string;
  note?: string;
  addedByUserId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SellListItemsResponse {
  items: SellListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ---- Échanges ----

/** Impression proposable à l'échange (collection ou catalogue, tous jeux confondus). */
export interface TradeCard {
  /** Clé stable d'une impression : `name|setCode|collectorNumber`. */
  key: string;
  /** Id catalogue (`cards.id`). Absent pour de rares entrées de collection historiques. */
  cardId?: string;
  name: string;
  setCode: string;
  collectorNumber: string;
  image: string;
  type?: string;
  /** Sens d'impression de la carte : une carte paysage s'affiche pivotée. */
  orientation?: CardOrientation;
  gameId?: string;
  gameName?: string;
  gameSlug?: string;
  /** Nombre d'exemplaires de cette impression possédés par l'utilisateur. */
  owned: number;
}

export type TradeCardScope = "collection" | "catalog";

export interface TradeCardSearchResult {
  items: TradeCard[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  /** Vrai quand la recherche catalogue a été ignorée faute d'un terme assez long. */
  needsQuery: boolean;
}

export interface TradeGame {
  id: string;
  name: string;
  slug?: string;
}

/** Carte figée dans une offre : le snapshot est résolu côté serveur, jamais fourni par le client. */
export interface TradeCardSnapshot {
  cardId?: string;
  name: string;
  setCode: string;
  collectorNumber: string;
  image: string;
  /** Sens d'impression de la carte : une carte paysage s'affiche pivotée. */
  orientation?: CardOrientation;
  gameId?: string;
  gameName?: string;
  quantity: number;
}

export type TradeSideId = "a" | "b";

export interface TradeSide {
  id: TradeSideId;
  /** `null` tant que la face n'est pas occupée par un compte (échange libre). */
  user: PublicUser | null;
  cards: TradeCardSnapshot[];
  validatedAt: string | null;
}

export type TradeStatus = "open" | "completed" | "cancelled";

export interface Trade {
  id: string;
  code: string;
  status: TradeStatus;
  revision: number;
  sides: TradeSide[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
}

export interface TradeOwnedCardInput {
  name: string;
  setCode: string;
  collectorNumber: string;
  quantity: number;
}

export interface TradeCatalogCardInput {
  cardId: string;
  quantity: number;
}

export type TradeOfferUpdateInput =
  | { target: "mine"; cards: TradeOwnedCardInput[] }
  | { target: "counterparty"; cards: TradeCatalogCardInput[] };

/**
 * Désignation d'une carte lue dans une liste écrite en texte : le nom, et ce
 * qui la précise quand la ligne le dit (cf. `lib/trade-text.ts`).
 */
export interface TradeCardDesignation {
  name: string;
  setCode?: string;
  collectorNumber?: string;
}

/**
 * Réponse de l'appariement d'une liste : **même longueur et même ordre** que
 * les désignations envoyées, `null` marquant celles qu'aucune carte ne
 * satisfait. C'est l'index qui relie une carte à sa ligne.
 */
export interface TradeCardResolveResponse {
  matches: (TradeCard | null)[];
}

/** Code d'erreur renvoyé par les opérations d'échange (voir `ApiError.body.error`). */
export type TradeError =
  | "not-found"
  | "forbidden"
  | "closed"
  | "conflict"
  | "empty"
  | "side-taken"
  | "already-participant"
  | "self-trade"
  | "insufficient-copies"
  | "unknown-cards"
  | "user-not-found";

// ---- Tournois ----

export type TournamentStatus = "draft" | "in-progress" | "completed";
/**
 * Type d'une phase. `time-race` : course contre la montre, personne n'affronte
 * personne — tous les joueurs affrontent la même épreuve en même temps, un
 * chronomètre parti de 0 remplace le minuteur, et le classement se fait au
 * temps mis pour terminer. Nom volontairement générique : le puzzle est le
 * premier usage, pas le seul format chronométré possible.
 */
export type TournamentPhaseType =
  | "freeform"
  | "swiss"
  | "elimination"
  | "bracket"
  | "time-race";
export type TournamentPhaseStatus = "not-started" | "in-progress" | "completed";
export type TournamentPlayerStatus = "registered" | "pre-registered" | "dropped";
export type TournamentMatchStatus = "pending" | "in-progress" | "completed" | "disputed";
export type TournamentResultMode = "points" | "selection";
export type TournamentAnnouncementLevel = "info" | "urgent";
/**
 * Rythme des rondes d'une phase. En `asynchronous` (ligue), chaque ronde est un
 * intervalle de plusieurs jours : les joueurs planifient eux-mêmes leur partie,
 * il n'y a ni minuteur ni numéro de table.
 */
export type TournamentPhasePacing = "live" | "asynchronous";
/**
 * Comment un match s'est conclu. `forfeit` : un joueur l'emporte sans jouer et
 * est crédité comme s'il avait eu un bye. `double-loss` : intervalle expiré
 * sans partie, les deux joueurs perdent — `winnerIds` est vide comme pour un
 * match nul, seul ce champ les distingue.
 */
export type TournamentMatchResolution = "played" | "forfeit" | "double-loss";

/** Scénario (ou mission) joué pendant une ronde. */
export interface TournamentScenario {
  id: string;
  name: string;
  /** Consignes du scénario, contraintes de composition comprises. */
  description?: string;
}

export interface TournamentTimer {
  durationSeconds: number;
  /** Présent uniquement pendant que le minuteur tourne. */
  endsAt?: string;
  running: boolean;
  /** Temps restant figé, présent uniquement en pause (permet la reprise). */
  remainingSeconds?: number;
}

/**
 * Chronomètre des phases puzzle. Il part de 0 et monte : `startedAt` n'est
 * présent que pendant qu'il tourne, `elapsedSeconds` fige le temps écoulé en
 * pause. Il vit à côté du minuteur, qu'il ne remplace qu'à l'affichage.
 */
export interface TournamentStopwatch {
  running: boolean;
  startedAt?: string;
  elapsedSeconds?: number;
}

export interface Tournament {
  id: string;
  name: string;
  eventId?: string;
  gameId?: string;
  status: TournamentStatus;
  currentPhaseId?: string;
  /** Code public à 9 caractères (A-Z0-9) : rejoindre via `/t/{joinCode}/join`. */
  joinCode?: string;
  timer?: TournamentTimer | null;
  stopwatch?: TournamentStopwatch | null;
  settings: {
    allowSelfReporting: boolean;
    requireConfirmation: boolean;
    preRegistration: boolean;
    /** Numéro de la première table de la salle (les suivantes s'enchaînent). */
    firstTableNumber?: number;
  };
  /** Informations pratiques, pré-remplies depuis l'événement lié puis autonomes. */
  location?: string;
  startsAt?: string;
  /** Nombre de places. Absent = pas de limite affichée. */
  capacity?: number;
  /** Formulaire d'inscription personnalisé. Absent = aucun formulaire. */
  registrationForm?: TournamentForm;
  createdAt: string;
}

export interface TournamentPlayer {
  id: string;
  tournamentId: string;
  userId?: string;
  displayName: string;
  discriminator?: string;
  seed?: number;
  /** Table fixe conservée pendant tout le tournoi, quand l'organisation en assigne une. */
  fixedTableNumber?: number;
  status: TournamentPlayerStatus;
  /**
   * Pointage à l'arrivée : instant auquel l'organisation a constaté la
   * présence physique du joueur. Indépendant de `status`, qui porte
   * l'inscription. Absent = pas encore pointé.
   */
  checkedInAt?: string;
  /** Liste de deck déclarée, saisie et vérifiée par l'organisation. */
  decklist?: TournamentDecklist;
  /**
   * Clé de synchronisation d'un joueur invité (`tpsk_...`). Absente pour un
   * joueur lié à un compte, ou lorsque le viewer n'est ni ce joueur invité ni
   * un organisateur.
   */
  syncKey?: string;
}

/** Liste de deck d'un joueur : texte libre, plus l'état de vérification arbitrale. */
export interface TournamentDecklist {
  content: string;
  checked: boolean;
  checkedBy?: string;
  checkedAt?: string;
  updatedAt: string;
}

// ---- Formulaire d'inscription ----

/**
 * Types de champs du formulaire. Les cinq premiers sont les formats habituels ;
 * `decklist` et `card` sont adossés au jeu du tournoi (analyse de liste de deck
 * côté serveur, recherche dans les cartes).
 */
export type TournamentFormFieldType =
  | "text"
  | "long-text"
  | "number"
  | "single-choice"
  | "multiple-choice"
  | "decklist"
  | "card";

export interface TournamentFormField {
  /** Identifiant stable : les réponses y sont rattachées, il ne change jamais. */
  id: string;
  type: TournamentFormFieldType;
  label: string;
  /** Consigne affichée sous le libellé (format attendu, précisions…). */
  description?: string;
  required: boolean;
  /** Choix proposés, pour `single-choice` et `multiple-choice` uniquement. */
  options?: string[];
}

export interface TournamentForm {
  fields: TournamentFormField[];
  /** false = réponses figées côté joueur ; l'organisation reste libre de les corriger. */
  playerEditable: boolean;
  /** Instant après lequel les réponses des joueurs ne sont plus acceptées. */
  closesAt?: string;
  /** Réponses encore acceptées après la fermeture, mais signalées comme tardives. */
  lateSubmissions: boolean;
}

/**
 * Carte choisie dans un champ `card`. Nom et visuel sont recopiés au moment du
 * choix : la réponse reste lisible même si la carte quitte l'index de recherche.
 */
export interface TournamentFormCard {
  cardId: string;
  name: string;
  image?: string;
  /** Sens d'impression de la carte : une carte paysage s'affiche pivotée. */
  orientation?: CardOrientation;
  setCode?: string;
  collectorNumber?: string;
}

export interface TournamentDecklistCard {
  name: string;
  quantity: number;
  cardId?: string;
  image?: string;
  /** Sens d'impression de la carte : un champ de bataille s'affiche pivoté. */
  orientation?: CardOrientation;
  /** Carte absente de la base du jeu : nom mal orthographié, ou carte inconnue. */
  recognized?: boolean;
  banned?: boolean;
}

/** Liste de deck analysée. Les sections gardent le nom que le jeu leur donne. */
export interface TournamentParsedDecklist {
  sections: { key: string; cards: TournamentDecklistCard[] }[];
  totalCards: number;
  unrecognizedCards: number;
  bannedCards: number;
}

/** Réponse à un champ `decklist`. L'analyse est faite par le serveur, jamais par le client. */
export interface TournamentFormDecklistAnswer {
  /**
   * Contenu retenu : une liste écrite est conservée telle quelle, un lien ou un
   * code est remplacé par les cartes récupérées (sauf échec de récupération).
   */
  input: string;
  parsed?: TournamentParsedDecklist;
  /** Analyse tentée mais échouée (lien mort, code invalide…). */
  parseError?: string;
  parsedAt?: string;
}

/**
 * Réponse à un champ : un seul champ de valeur est renseigné selon le type du
 * champ, `choices` servant aux deux types de choix (un seul élément pour un
 * choix unique).
 */
export interface TournamentFormAnswer {
  fieldId: string;
  text?: string;
  number?: number;
  choices?: string[];
  card?: TournamentFormCard;
  decklist?: TournamentFormDecklistAnswer;
  updatedAt: string;
  /** Réponse donnée après la fermeture, acceptée au titre des réponses tardives. */
  late?: boolean;
}

/** Ce qu'un joueur envoie : la saisie brute, l'analyse restant au serveur. */
export interface TournamentFormAnswerInput {
  fieldId: string;
  text?: string;
  number?: number;
  choices?: string[];
  card?: TournamentFormCard;
  decklist?: string;
}

/**
 * Réponse de `GET`/`PUT /tournaments/{id}/players/{playerId}/form` : le
 * formulaire, les réponses du joueur, et ce que le client ne peut pas déduire
 * seul (droit de modifier, fenêtre de retard, jeu du tournoi).
 */
export interface TournamentPlayerForm {
  form: TournamentForm | null;
  answers: TournamentFormAnswer[];
  /** Le viewer peut enregistrer des réponses (saisie ouverte, ou organisation). */
  canEdit: boolean;
  /** La saisie normale est close : ce qui est enregistré sera marqué tardif. */
  lateWindow: boolean;
  closesAt: string | null;
  /** Slug du jeu du tournoi, pour la recherche de cartes. `null` = pas de jeu lié. */
  gameSlug: string | null;
  /** Le jeu sait analyser une liste de deck (lien, code ou liste écrite). */
  decklistSupported: boolean;
}

export interface TournamentPhase {
  id: string;
  tournamentId: string;
  name: string;
  type: TournamentPhaseType;
  bestOf: number;
  resultMode: TournamentResultMode;
  /** Rythme des rondes. Absent sur les phases antérieures = `live`. */
  pacing?: TournamentPhasePacing;
  /** Durée d'un intervalle, en heures. Utile seulement en `asynchronous`. */
  intervalHours?: number;
  /**
   * Preset de statistiques du jeu appliqué à la phase (cf.
   * `src/lib/tournament-presets.ts`). Absent = aucune statistique relevée.
   */
  statsPresetKey?: string;
  /**
   * La phase exige la saisie des statistiques pour rapporter un résultat : sans
   * elles, l'API refuse le rapport. Absent sur les phases antérieures = non.
   */
  requireMatchStats?: boolean;
  /** Pool de scénarios attribués aux rondes dans l'ordre. */
  scenarios?: TournamentScenario[];
  /** Nombre de rondes prévues, quand l'organisation l'a annoncé. */
  plannedRounds?: number;
  /** Nombre de joueurs qualifiés à l'entrée de la phase (top cut). Absent = tous. */
  topCut?: number;
  order: number;
  status: TournamentPhaseStatus;
}

export interface TournamentDetail extends Tournament {
  phases: TournamentPhase[];
  players: TournamentPlayer[];
}

export interface TournamentRound {
  id: string;
  tournamentId: string;
  phaseId: string;
  /** Les numéros repartent à 1 à chaque phase : ils n'ordonnent pas le tournoi entier. */
  number: number;
  status: "in-progress" | "completed";
  /**
   * Classement de la phase figé à l'issue de la ronde. Absent tant que
   * l'organisation ne l'a pas validé — un classement figé et un classement en
   * direct ne se lisent pas pareil.
   */
  standings?: TournamentRoundStanding[];
  standingsValidatedAt?: string;
  /** Ouverture de l'intervalle (ronde asynchrone uniquement). */
  opensAt?: string;
  /** Échéance avant laquelle la partie doit être jouée et rapportée. */
  deadlineAt?: string;
  /** Scénario joué pendant la ronde, quand la phase en propose un. */
  scenario?: TournamentScenario;
  completedAt?: string;
}

/** Une ligne du classement figé d'une ronde (même forme que le classement courant). */
export type TournamentRoundStanding = TournamentStanding;

export interface TournamentPhaseDetail extends TournamentPhase {
  rounds: TournamentRound[];
}

export interface TournamentMatchPlayer {
  playerId: string;
  score: number;
}

export interface TournamentGameResult {
  winnerId?: string | null;
  points?: Record<string, number>;
  /**
   * Statistiques secondaires de la partie : joueur → clé de statistique du
   * preset → valeur. Elles ne désignent pas le vainqueur, elles départagent le
   * classement.
   */
  stats?: Record<string, Record<string, number>>;
}

export interface TournamentMatch {
  id: string;
  tournamentId: string;
  phaseId: string;
  roundId: string;
  players: TournamentMatchPlayer[];
  games: TournamentGameResult[];
  winnerIds: string[];
  /** Comment le match s'est conclu. Absent = `played`. */
  resolution?: TournamentMatchResolution;
  /** Position dans l'arbre d'élimination (phases `bracket`). */
  bracketPosition?: string;
  /** Table où se joue le match. Absent pour un BYE. */
  tableNumber?: number;
  /**
   * Prolongation accordée par l'arbitrage à cette table, en secondes, qui
   * s'ajoute au minuteur de la ronde pour ce match seul. 0 ou absent = aucune.
   */
  extensionSeconds?: number;
  status: TournamentMatchStatus;
  reportedBy?: string;
  confirmedBy?: string;
}

export interface TournamentRoundDetail extends TournamentRound {
  matches: TournamentMatch[];
}

/** Une ronde et ses matchs dans `GET /tournaments/{id}/history`. */
export interface TournamentHistoryRound {
  round: TournamentRound;
  matches: TournamentMatch[];
}

/** Une phase et ses rondes dans `GET /tournaments/{id}/history`. */
export interface TournamentHistoryPhase {
  phase: TournamentPhase;
  rounds: TournamentHistoryRound[];
}

/**
 * Historique complet du tournoi : phases ordonnées, rondes, matchs et
 * classement figé de chaque ronde. Une seule requête là où il en fallait une
 * par ronde.
 */
export interface TournamentHistory {
  phases: TournamentHistoryPhase[];
  players: TournamentPlayer[];
}

export interface TournamentStanding {
  playerId: string;
  displayName: string;
  discriminator?: string;
  userId?: string;
  playerStatus: TournamentPlayerStatus;
  wins: number;
  losses: number;
  draws: number;
  matchPoints: number;
  gamesWon: number;
  gamesLost: number;
  gamesDiff: number;
  opponentMatchWinPercentage?: number;
  /** Cumul des statistiques du preset, par clé. Absent hors preset. */
  stats?: Record<string, number>;
  /**
   * Temps de résolution du puzzle, en secondes. Absent hors phase puzzle, ou
   * tant que le joueur n'a pas terminé. Le plus petit temps passe devant.
   */
  puzzleTimeSeconds?: number;
}

/** Réponse de `POST /tournaments/join`. */
export interface TournamentJoinResult {
  tournamentId: string;
  alreadyJoined: boolean;
  player: TournamentPlayer;
}

/** Une entrée de `GET /tournaments/playing` (compte connecté, sans clé). */
export interface TournamentPlayingEntry {
  tournament: Tournament;
  player: TournamentPlayer;
}

/** Réponse paginée de `GET /tournaments/playing`, quand une page est demandée. */
export interface TournamentPlayingPage {
  tournaments: TournamentPlayingEntry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Une entrée de `POST /tournaments/sync`, pour une clé de joueur invité. */
export interface TournamentSyncEntry {
  key: string;
  tournament: { id: string; name: string; status: TournamentStatus; createdAt: string };
  player: { id: string; displayName: string; status: TournamentPlayerStatus };
}

/** Annonce publique diffusée aux joueurs via `GET /tournaments/{id}/live`. */
export interface TournamentAnnouncementPublic {
  id: string;
  message: string;
  level: TournamentAnnouncementLevel;
  createdAt: string;
}

/** État public d'un tournoi, interrogé en polling (sans auth). */
export interface TournamentLiveState {
  name: string;
  /** Panneau demandé par l'organisation pour l'écran de salle. */
  display?: "timer" | "announcements" | "standings" | "matches";
  /** Numéro de la ronde en cours, quand le panneau demandé le fait calculer. */
  roundNumber?: number | null;
  announcements: TournamentAnnouncementPublic[];
  timer: TournamentTimer | null;
  /** Chronomètre de la salle : il remplace le minuteur en phase puzzle. */
  stopwatch?: TournamentStopwatch | null;
  /** Type de la phase en cours : dit laquelle des deux horloges afficher. */
  phaseType?: TournamentPhaseType | null;
  /**
   * Tables attribuées aux joueurs de la phase puzzle en cours. Absent ou null
   * hors phase puzzle. Voyage avec l'état live pour qu'un joueur voie sa table
   * apparaître sans recharger, au moment où l'organisation la distribue.
   */
  puzzleSeats?: { playerId: string; tableNumber: number }[] | null;
  serverNow: string;
}

/** Temps relevé pour un joueur sur le puzzle d'une phase. */
export interface TournamentPuzzleResult {
  id: string;
  tournamentId: string;
  phaseId: string;
  playerId: string;
  durationSeconds: number;
  /** Rapporté par le joueur lui-même plutôt que par l'organisation. */
  selfReported: boolean;
  reportedBy: string;
  createdAt: string;
  updatedAt?: string;
}

// ---- Parties de jeu (hors tournoi) ----

/**
 * Un participant d'une partie. `isGuest` marque quelqu'un **sans compte** :
 * son `id` est local à la partie (`guest_…`), il n'appartient à personne et
 * n'ouvre aucun droit dessus.
 */
export interface GameMatchPlayer {
  id: string;
  username: string;
  displayName?: string;
  discriminator?: string;
  isGuest?: boolean;
  isWinner: boolean;
}

/** Une ligne de liste d'armée, telle que le rapport l'archive. */
export interface BattleReportArmyUnit {
  productId?: string;
  name: string;
  image?: string;
  quantity: number;
}

export interface BattleReportArmy {
  name?: string;
  units: BattleReportArmyUnit[];
}

/** Formes de décor posables sur la table. Volontairement peu nombreuses : on
 * note une position approximative, pas un plan d'architecte. */
export type BattleMapShape = "circle" | "rectangle" | "triangle";

/**
 * Une pièce de décor. Tout est en centimètres, `x`/`y` désignant le **centre** —
 * c'est ce qu'on déplace au doigt, et ce qui reste juste quand la pièce change
 * de taille.
 */
export interface BattleMapTerrain {
  id: string;
  shape: BattleMapShape;
  name?: string;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Un jeton d'unité : toujours rond, à la couleur de son joueur, rattaché à une
 * ligne de sa liste d'armée. Le nom et l'image y sont recopiés — un rapport est
 * une archive, il survit à la disparition du produit.
 */
export interface BattleMapUnitToken {
  id: string;
  playerId: string;
  unitName: string;
  productId?: string;
  image?: string;
  x: number;
  y: number;
  /** Diamètre du socle, en centimètres. */
  diameter: number;
}

/** Un état de la table à un moment de la partie. */
export interface BattleMapSnapshot {
  id: string;
  label: string;
  /**
   * Ce qui s'est passé à cet instant, raconté par celui qui tient le rapport.
   * Les positions montrent où étaient les unités, elles ne disent pas pourquoi.
   */
  notes?: string;
  units: BattleMapUnitToken[];
}

/**
 * La table vue de dessus. Le décor appartient à la table, les unités à
 * l'instant : un décor ne bouge pas de la partie, et le recopier dans chaque
 * instant obligerait à le corriger partout.
 */
export interface BattleMap {
  /** Dimensions du plateau, en centimètres. */
  table: { width: number; height: number };
  terrain: BattleMapTerrain[];
  snapshots: BattleMapSnapshot[];
  playerColors?: Record<string, string>;
}

/**
 * Volet « rapport de bataille » d'une partie : listes d'armée par participant,
 * scénario, notes libres et table de jeu vue de dessus avec ses instants.
 */
export interface BattleReport {
  scenario?: string;
  notes?: string;
  armies?: Record<string, BattleReportArmy>;
  map?: BattleMap;
}

/**
 * Une partie telle qu'elle est listée. `battleReport` présent — même vide —
 * signale une partie saisie en rapport de bataille ; seul le scénario y est
 * repris, les listes d'armée n'étant servies que sur la fiche.
 */
export interface GameMatchSummary {
  id: string;
  playedAt: string;
  createdBy: string;
  game: { id: string; name: string; slug: string | null } | null;
  lair: { id: string; name: string } | null;
  players: GameMatchPlayer[];
  winnerIds: string[];
  battleReport?: { scenario?: string };
}

export interface GameMatchDetail extends Omit<GameMatchSummary, "battleReport"> {
  battleReport?: BattleReport;
}

/**
 * Création d'une partie. L'appelant en est joueur sans avoir à se citer dans
 * `playerIds`. L'identifiant d'un invité peut être omis — le serveur le
 * fabrique — mais le fournir permet de le désigner vainqueur avant que la
 * partie existe.
 */
/** Réponse paginée de `GET /game-matches`. */
export interface GameMatchListResult {
  matches: GameMatchSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GameMatchCreateInput {
  gameId: string;
  playedAt?: string;
  lairId?: string;
  playerIds?: string[];
  guests?: { id?: string; name: string }[];
  winnerIds?: string[];
  battleReport?: { scenario?: string; notes?: string };
}

/**
 * Une notification Joutes, telle que `GET /notifications` la rend.
 *
 * `type` dit qui elle vise — un utilisateur, un lieu, un événement — et non de
 * quoi elle parle : il n'existe pas de catégorie métier côté serveur. `link`
 * est un chemin du **site**, à traduire en route de l'application par
 * `toMobileRoute` avant d'y mener.
 */
export interface JoutesNotification {
  id: string;
  type: "user" | "lair" | "event";
  title: string;
  description: string;
  createdAt: string;
  link: string | null;
  read: boolean;
  lair?: { id: string; name: string } | null;
  event?: { id: string; name: string } | null;
}

export interface NotificationsPage {
  notifications: JoutesNotification[];
  total: number;
  unreadCount: number;
  page: number;
  limit: number;
}

/**
 * Un appareil enregistré. Le jeton complet ne quitte jamais le serveur : seuls
 * ses huit derniers caractères permettent de reconnaître un téléphone.
 */
export interface PushDeviceSummary {
  id: string;
  platform: "ios" | "android";
  tokenPreview: string;
  /** Renvoyé tel que l'application l'avait fourni : elle y reconnaît le sien. */
  installationId: string;
  appVersion?: string;
  state: "active" | "revoked";
  createdAt: string;
  lastSeenAt: string;
}

/** Une extension proposée à l'ajout rapide (`GET /collection/games/{slug}/quick-add`). */
export interface QuickAddSet {
  setCode: string;
  name?: string;
  /** Tirages distincts, variantes comprises. */
  masterTotal: number;
  /** Cartes distinctes par nom. */
  gameTotal: number;
  rarities: string[];
}

export interface QuickAddRequest {
  setCode: string;
  copies: number;
  /** `add` : N de plus à chaque carte ; `fill` : compléter jusqu'à N. */
  mode: "add" | "fill";
  /** `game` : une version par carte ; `master` : toutes les variantes. */
  scope: "game" | "master";
  rarities?: string[];
  language?: string;
  foil: boolean;
}

export interface QuickAddResult {
  copies: number;
  cards: number;
  unchanged: number;
  batchId?: string;
}

/** Ligne d'un import qui demande une décision, ou qui sera ignorée. */
export interface ImportIssue {
  line: number;
  label?: string;
  message: string;
  /** Exemplaires que la ligne ajouterait une fois sa carte choisie. */
  quantity?: number;
  candidates?: Array<{
    id: string;
    name: string;
    setCode: string;
    collectorNumber: string;
    rarity?: string;
  }>;
}

export interface ImportPreview {
  rows: number;
  copies: number;
  issues: ImportIssue[];
  /** Exemplaires actuels du jeu : ce qu'un remplacement retirerait. */
  currentCopies: number;
}

export interface ImportResult {
  added: number;
  rows: number;
  removed: number;
  issues: ImportIssue[];
  batchId?: string;
}

/* ------------------------------------------------------------------ */
/* Groupe de jeu : decks partagés, tournois des membres, méta          */
/* ------------------------------------------------------------------ */

/** Un deck de la bibliothèque d'un groupe : le lien, et le résumé du deck (sans cartes). */
export interface PlayGroupDeck {
  playGroupId: string;
  deckId: string;
  gameId: string;
  ownerId: string;
  addedBy: string;
  addedAt: string;
  pinnedAt?: string;
  pinNote?: string;
  deck: Deck;
  /** L'appelant peut le retirer : son auteur, ou un admin du groupe. */
  canRemove: boolean;
}

export interface PlayGroupDecksAddOutcome {
  /** Decks réellement ajoutés : ceux déjà présents ne comptent pas. */
  added: number;
  refused?: { deckId: string; reason: string }[];
}

export type TournamentResultSource = "joutes" | "locator" | "declared";

export interface TournamentRecord {
  wins: number;
  losses: number;
  draws: number;
}

/** Le résultat d'un membre à un tournoi, quelle qu'en soit la source. */
export interface TournamentResult {
  id: string;
  userId: string;
  gameId?: string;
  source: TournamentResultSource;
  name: string;
  date: string;
  place?: string;
  playerCount?: number;
  placement?: number;
  topCut?: number;
  record?: TournamentRecord;
  deckId?: string;
  legendCardId?: string;
  legendName?: string;
  domains: string[];
  visibility: "groups" | "public";
}

export interface GroupTimelineTournament {
  key: string;
  name: string;
  date: string;
  gameId?: string;
  place?: string;
  playerCount?: number;
  source: TournamentResultSource;
  results: TournamentResult[];
}

export interface GroupTournamentsResponse {
  months: { month: string; tournaments: GroupTimelineTournament[] }[];
  /** Le mois à passer en `avant` pour la page suivante, s'il en reste. */
  nextBefore?: string;
  participations: number;
  tournaments: number;
  since?: string;
  palmares: { userId: string; wins: number; topEights: number; tournaments: number }[];
  upcoming: {
    tournamentId: string;
    name: string;
    date: string;
    gameId?: string;
    place?: string;
    userIds: string[];
  }[];
}

export interface MatchRecord {
  wins: number;
  losses: number;
  draws: number;
}

export interface GroupMetaLegend extends MatchRecord {
  key: string;
  name: string;
  cardId?: string;
  image?: string;
  domains: string[];
  decks: number;
  share: number;
  topCuts: number;
  matches: number;
  /** De 0 à 1, à partir de 10 matchs seulement. */
  rate?: number;
  userIds: string[];
  /** Part dans la méta du jeu sur la même période, quand on compare. */
  metaShare?: number;
}

export interface GroupMetaMember extends MatchRecord {
  userId: string;
  tournaments: number;
  topEights: number;
  best?: number;
  matches: number;
  rate?: number;
  legends: string[];
  last?: { name: string; date: string; placement?: number };
}

export interface GroupMetaOpponent extends MatchRecord {
  legend: string;
  cardId?: string;
  matches: number;
  rate?: number;
}

export interface SetPeriod {
  setCode: string;
  name: string;
  from: string;
  to?: string;
}

export interface GroupMetaGame {
  id: string;
  name: string;
  slug?: string;
  icon?: string;
}

export interface GroupMetaResponse {
  games: { game: GroupMetaGame; count: number; hasMeta: boolean }[];
  game?: GroupMetaGame;
  hasMeta: boolean;
  compared: boolean;
  periods: SetPeriod[];
  period?: SetPeriod;
  memberIds: string[];
  meta: {
    totals: MatchRecord & {
      participations: number;
      tournaments: number;
      members: number;
      topEights: number;
      matches: number;
      rate?: number;
      latest?: string;
    };
    legends: GroupMetaLegend[];
    domains: { domain: string; decks: number; share: number; metaShare?: number }[];
    members: GroupMetaMember[];
    overview: { topPair?: { domains: [string, string]; share: number } };
  };
  matchups: {
    known: number;
    counted: number;
    opponents: GroupMetaOpponent[];
  };
  withCards: number;
  cards: Record<string, { id: string; name: string; image?: string; domains?: string[] }>;
}

/** Un commentaire de deck : une racine porte ses réponses (un seul niveau). */
export interface DeckComment {
  id: string;
  authorId: string;
  /** Vide pour une racine supprimée, gardée pour ses réponses. */
  body: string;
  cards: { id: string; name: string; removed?: boolean }[];
  deckVersion: number;
  createdAt: string;
  editedAt?: string;
  resolvedAt?: string;
  resolvedVersion?: number;
  deleted?: boolean;
  permissions: { canEdit: boolean; canDelete: boolean; canResolve: boolean };
  replies?: DeckComment[];
}

export interface DeckCommentsResponse {
  deckId: string;
  space: string;
  deckVersion: number;
  /** La visite précédente de l'appelant, absente la première fois. */
  lastReadAt?: string;
  authors: Record<string, { name: string; avatar?: string }>;
  comments: DeckComment[];
}

/** Un résultat en tournoi lié à un deck, tel que la fiche le montre. */
export interface DeckResultView {
  id: string;
  source: string;
  name: string;
  date: string;
  visibility?: string;
  placement?: number;
  playerCount?: number;
  topCut?: number;
  deckVersion?: number;
  record?: string;
  /** Chemin du portail joueur d'un tournoi Joutes, pour l'auteur du résultat. */
  tournamentHref?: string;
}

/** Le lien d'achat CardNexus d'un deck : absent quand aucune carte n'y est vendue. */
export interface DeckCardnexusOrder {
  url?: string;
  matched: number;
  total: number;
}

export interface DeckExtras {
  results: DeckResultView[];
  cardnexusOrder: DeckCardnexusOrder | null;
}

/** Un produit trouvé par son code-barres, avec le jeu où il se range. */
export interface ProductByBarcode {
  id: string;
  name: string;
  kind: ProductKind;
  image?: string;
  setCode?: string;
  language?: string;
  category?: string;
  game: { id: string; slug: string; name: string };
  profile: ProductProfile;
  /** Exemplaires possédés, quand la recherche est faite connecté. */
  owned?: number;
}

/** Réponse de `/products/by-code/:code`. */
export interface BarcodeLookup {
  /** Le code normalisé (UPC-A → EAN-13, ISBN-10 → ISBN-13). */
  code: string;
  attribute: "isbn" | "ean";
  products: ProductByBarcode[];
  canCreate: boolean;
}

// ---- Prêts et « chez mes amis » ----

export type LoanItemType = "card" | "product";

/** Un prêt suivi (`GET /loans`). */
export interface Loan {
  id: string;
  ownerType: "user" | "playGroup";
  ownerId: string;
  ownerName?: string;
  itemType: LoanItemType;
  entryId: string;
  /** `cardId` d'une carte, `productId` d'un produit. */
  itemId: string;
  gameId: string;
  gameSlug?: string;
  name: string;
  image?: string;
  /** « Papier · Très bon », « OGN-202 · Foil »… */
  detail?: string;
  borrowerUserId?: string;
  borrowerName: string;
  lentAt: string;
  /** `YYYY-MM-DD` ; absent = sans date. */
  dueAt?: string;
  returnedAt?: string;
  note?: string;
  remind: boolean;
  /** Ancien « prêté à » en texte libre : ni date ni historique. */
  legacy?: boolean;
  createdAt: string;
}

export interface LoanRequest {
  id: string;
  requesterId: string;
  requesterName?: string;
  ownerId: string;
  ownerName?: string;
  itemType: LoanItemType;
  itemId: string;
  gameId: string;
  gameSlug?: string;
  name: string;
  image?: string;
  wantedUntil?: string;
  message?: string;
  status: "pending" | "accepted" | "declined" | "cancelled";
  createdAt: string;
}

export interface LoansOverview {
  lent: Loan[];
  borrowed: Loan[];
  incoming: LoanRequest[];
  outgoing: LoanRequest[];
  history: Loan[];
}

/** Quelqu'un à qui prêter : un ami, ou un membre d'un de ses groupes. */
export interface LoanBorrower {
  id: string;
  name: string;
  avatar?: string;
  relation: "friend" | "member";
  groups: string[];
}

/** Qui possède une carte ou un produit dans le cercle du joueur (`GET /social-ownership`). */
export interface SocialOwner {
  kind: "user" | "playGroup";
  id: string;
  name: string;
  avatar?: string;
  relation?: "friend" | "member";
  groups?: string[];
  copies: number;
  available: number;
  lentTo?: string;
  forSale?: { sellListId: string; price?: number; currency?: string };
  /** Ce qu'on lui demanderait : son produit, peut-être dans une autre langue du titre. */
  itemId?: string;
  languages?: string[];
  requested?: boolean;
}
