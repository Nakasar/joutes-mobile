import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getGame, getGameLive, listGameSocialPosts } from "../api/games";
import { getMyGames } from "../api/users";
import { CachedImage } from "../components/CachedImage";
import { FollowGameButton } from "../components/FollowGameButton";
import { GameLinks } from "../components/GameLinks";
import { GameLiveCard } from "../components/GameLiveCard";
import { SocialPostCard } from "../components/SocialPostCard";
import {
  AlarmIcon,
  AwardIcon,
  BackIcon,
  BookIcon,
  BoxIcon,
  CaretIcon,
  ChevronIcon,
  DeckCheckIcon,
  GridIcon,
  LayersIcon,
  QuizIcon,
  FlameIcon,
  ScanIcon,
  ScrollIcon,
  SwordsIcon,
  TrophyIcon,
  UserIcon,
} from "../components/icons";
import { isPlayGame } from "../api/play";
import { getDeckCheckAccess, isDeckCheckGame } from "../api/deck-check";
import { getMyCharacters } from "../api/characters";
import { CharacterRow } from "./CharactersScreen";
import { StatusView } from "../components/StatusView";
import { TimersEntry } from "../components/TimersEntry";
import { useApi } from "../hooks/useApi";
import { colorFor, initialOf, tintStyle } from "../lib/game-visuals";
import { useAuth } from "../store/auth";
import { isCompanionGame } from "../companion/state";
import { hasOwnTimers } from "../timers/presets";

interface FeatureLink {
  key: string;
  to: string;
  icon: ReactNode;
  label: string;
}

/** Au-delà, la description se déplie plutôt que de tenir la moitié de l'écran. */
const ABOUT_CLAMP_LINES = 3;

/**
 * Page d'accueil d'un jeu : liens vers ses fonctionnalités, limités à
 * celles à la fois activées côté backend (`game.features`) et supportées par
 * l'application mobile (les tournois par exemple n'ont pas d'écran dédié par
 * jeu ici, uniquement une inscription globale par code).
 *
 * **Les cartes passent devant.** Sept liens de même poids ne disaient pas par
 * où commencer ; le catalogue est ce qu'on vient chercher sur un jeu de cartes,
 * il prend la largeur, et le reste passe en grille.
 *
 * La couleur du jeu descend en variable CSS (`--game`) : le bandeau, les
 * pastilles et les tuiles la reprennent de là. Sans couleur enregistrée,
 * `colorFor` en dérive une du slug, comme partout ailleurs.
 */
export function GameScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { gameSlug = "" } = useParams();
  const { data: game, loading, error, reload } = useApi(
    () => getGame(gameSlug),
    [gameSlug],
  );

  const [aboutOpen, setAboutOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const color = colorFor(gameSlug, game?.color);

  // Passer d'un jeu à l'autre garde le composant monté, et `useApi` garde la
  // fiche précédente le temps de charger la suivante. Tout ce qui se dérive
  // du jeu — le direct, les publications, le suivi — ne lit donc que la fiche
  // qui répond au slug de l'adresse, jamais celle d'avant : sonder les
  // publications de l'ancien jeu sur le nouveau rendrait un 404, et un
  // direct affiché sous le mauvais nom serait pire encore.
  const current = game && (game.slug === gameSlug || game._id === gameSlug) ? game : null;

  // Le suivi : ce que le compte dit, puis ce que le bouton vient de faire.
  const myGames = useApi(
    () => (isAuthenticated ? getMyGames() : Promise.resolve(null)),
    [isAuthenticated],
  );
  const [followOverride, setFollowOverride] = useState<boolean | null>(null);
  useEffect(() => {
    setFollowOverride(null);
  }, [gameSlug]);
  const following =
    followOverride ?? (current ? (myGames.data?.gameIds ?? []).includes(current._id) : false);

  // Le direct est périssable, la fiche ne l'est pas : deux lectures, la
  // seconde sans cache. Les publications ne se demandent qu'aux jeux dont
  // l'éditeur est suivi — les autres répondraient 404.
  const live = useApi(
    () => (current ? getGameLive(gameSlug) : Promise.resolve(null)),
    [current?._id],
  );
  const socialEnabled = Boolean(current?.features?.socialFeed);
  const posts = useApi(
    () => (socialEnabled ? listGameSocialPosts(gameSlug, 12) : Promise.resolve([])),
    [socialEnabled, gameSlug],
  );

  // « Ma table » : mes fiches de ce jeu, quand il ouvre les personnages.
  const charactersEnabled = Boolean(current?.features?.characters) && isAuthenticated;
  const characters = useApi(
    () => (charactersEnabled ? getMyCharacters() : Promise.resolve([])),
    [charactersEnabled],
  );
  const myCharacters = (characters.data ?? []).filter((character) => character.gameId === current?._id).slice(0, 3);

  // Le deck check par photo n'est proposé qu'à qui le site l'ouvre (admins) :
  // la question ne se pose qu'aux jeux qu'il sait contrôler.
  const deckCheckGame = isDeckCheckGame(gameSlug) && isAuthenticated;
  const deckCheck = useApi(
    () => (deckCheckGame ? getDeckCheckAccess(gameSlug) : Promise.resolve(null)),
    [deckCheckGame, gameSlug],
  );
  const canDeckCheck = deckCheck.data?.allowed === true;

  const features = useMemo<FeatureLink[]>(() => {
    // Le jeu n'est pas encore chargé : rien à proposer. Une fois chargé, les
    // quizz sont toujours listés — eux seuls n'ont pas de drapeau côté backend.
    if (!game) return [];
    const list: FeatureLink[] = [];
    if (game.features?.cards) {
      list.push({
        key: "cards",
        to: `/games/${gameSlug}/cards`,
        icon: <LayersIcon size={24} />,
        label: t("gameHub.cards"),
      });
    }
    if (game.features?.collection) {
      list.push({
        key: "collection",
        to: `/collection/${gameSlug}`,
        icon: <GridIcon size={21} />,
        label: t("gameHub.collection"),
      });
    }
    // Les fiches et la librairie du jeu : les écrans de l'app, filtrés sur lui.
    if (game.features?.characters) {
      list.push({
        key: "characters",
        to: `/characters?game=${game._id}`,
        icon: <UserIcon size={21} />,
        label: t("gameHub.characters"),
      });
    }
    if (game.features?.library) {
      list.push({
        key: "library",
        to: `/library?gameId=${game._id}`,
        icon: <BookIcon size={21} />,
        label: t("gameHub.library"),
      });
    }
    if (game.features?.rules) {
      list.push({
        key: "rules",
        to: `/games/${gameSlug}/rules`,
        icon: <BookIcon size={21} />,
        label: t("gameHub.rules"),
      });
    }
    if (game.features?.meta) {
      list.push({
        key: "meta",
        to: `/games/${gameSlug}/meta`,
        icon: <TrophyIcon size={21} />,
        label: t("gameHub.meta"),
      });
    }
    // Le compagnon de partie du site, entièrement local : rien à activer.
    if (isCompanionGame(gameSlug)) {
      list.push({
        key: "companion",
        to: `/games/${gameSlug}/companion`,
        icon: <AwardIcon size={21} />,
        label: t("gameHub.companion"),
      });
    }
    // Les minuteurs aussi sont locaux, mais le jeu choisit de les proposer.
    if (game.features?.timers) {
      list.push({
        key: "timers",
        to: `/games/${gameSlug}/timers`,
        icon: <AlarmIcon size={21} />,
        label: t("gameHub.timers"),
      });
    }
    if (game.features?.deckChecker) {
      list.push({
        key: "deckChecker",
        to: `/games/${gameSlug}/deck-checker`,
        icon: <DeckCheckIcon size={21} />,
        label: t("gameHub.deckChecker"),
      });
    }
    if (canDeckCheck) {
      list.push({
        key: "deckCheck",
        to: `/games/${gameSlug}/deck-check`,
        icon: <ScanIcon size={21} />,
        label: t("gameHub.deckCheck"),
      });
    }
    // Les jeux de figurines ne se collectionnent pas en cartes mais en
    // produits : boîtes, blisters, coffrets.
    if (game.features?.products) {
      list.push({
        key: "products",
        to: `/games/${gameSlug}/products`,
        icon: <BoxIcon size={21} />,
        label: t("gameHub.products"),
      });
    }
    // Jouer contre l'IA ou en ligne : le moteur de Joutes ne connaît que
    // Riftbound et Star Wars: Unlimited, et le jeu doit l'avoir activé.
    if (game.features?.play && isPlayGame(gameSlug)) {
      list.push({
        key: "play",
        to: `/play/${gameSlug}`,
        icon: <SwordsIcon size={21} />,
        label: t("gameHub.play"),
      });
    }
    if (game.features?.policies) {
      list.push({
        key: "policies",
        to: `/games/${gameSlug}/policies`,
        icon: <ScrollIcon size={21} />,
        label: t("gameHub.policies"),
      });
    }
    // Comme sur le web, chaque jeu a sa page de quizz, vide tant qu'aucun quizz
    // n'y est rattaché.
    // Le quiz du jour suit le drapeau « Quizz » du jeu : le serveur le refuse sans lui.
    if (game.features?.quizz) {
      list.push({
        key: "daily-quiz",
        to: `/games/${gameSlug}/daily-quiz`,
        icon: <FlameIcon size={21} />,
        label: t("gameHub.dailyQuiz"),
      });
    }
    list.push({
      key: "quizzes",
      to: `/games/${gameSlug}/quizzes`,
      icon: <QuizIcon size={21} />,
      label: t("gameHub.quizzes"),
    });
    return list;
  }, [game, gameSlug, t, canDeckCheck]);

  // Les cartes ouvrent le catalogue : c'est l'entrée principale quand elle
  // existe. Sinon la grille prend tout, plutôt que de promouvoir au hasard.
  const [main, rest] =
    features[0]?.key === "cards" ? [features[0], features.slice(1)] : [null, features];

  // La description est du texte libre : elle peut faire trois lignes comme
  // trente. Coupée, elle se déplie ; courte, le bouton ne s'affiche pas.
  const about = game?.description ?? "";
  const canExpand = about.length > 160 || about.includes("\n");

  return (
    <div className="screen" style={{ "--game": color } as CSSProperties}>
      {/*
       * La bannière du jeu, quand il en a une, sur toute la largeur de l'écran.
       * Sinon le lavis de sa couleur : la vitrine garde sa forme et son
       * identité plutôt que de laisser un vide là où d'autres jeux ont une
       * image. L'icône mord la bannière comme l'avatar d'un profil mord la
       * sienne — même geste, même repère.
       */}
      <div className="hero-bleed">
        {game?.banner ? (
          <CachedImage src={game.banner} alt="" className="hero-bleed__media" />
        ) : (
          <div className="hero-bleed__media hero-bleed__media--game" />
        )}
        <div className="hero-bleed__scrim" />
        <div className="hero-bleed__float">
          <button
            className="glass-btn glass-btn--icon"
            onClick={() => navigate(-1)}
            aria-label={t("common.back")}
          >
            <BackIcon size={20} />
          </button>
          {current && (
            <FollowGameButton
              gameIdOrSlug={current.slug ?? current._id}
              following={following}
              onChange={setFollowOverride}
              variant="glass"
            />
          )}
        </div>
      </div>

      {game && (
        <>
          <div className="game-hero__id">
            {game.icon ? (
              <CachedImage
                src={game.icon}
                alt=""
                className="game-hero__icon"
                loading="lazy"
              />
            ) : (
              <span className="game-hero__icon" style={tintStyle(color)}>
                {initialOf(game.name)}
              </span>
            )}
            <div className="game-hero__body">
              <h1 className="game-hero__name">{game.name}</h1>
            </div>
          </div>

          {game.type && (
            <div className="chip-row game-hero__chips">
              <span className="chip chip--game">
                {t(`games.type.${game.type}`, game.type)}
              </span>
            </div>
          )}

          <GameLinks links={game.links} />
          {current && <GameLiveCard live={live.data ?? null} gameName={current.name} />}
        </>
      )}

      <StatusView loading={loading} error={error} onRetry={reload} />
      {/* La fiche n'a jamais été lue et le réseau manque : ses minuteurs, eux, sont dans l'app. */}
      {error && !game && hasOwnTimers(gameSlug) && <TimersEntry gameSlug={gameSlug} />}

      {game && about && (
        <section className="card" style={{ marginTop: 16 }}>
          <p
            className={`game-about${canExpand && !aboutOpen ? " game-about--clamped" : ""}`}
            style={{ WebkitLineClamp: ABOUT_CLAMP_LINES }}
          >
            {about}
          </p>
          {canExpand && (
            <button className="game-about__more" onClick={() => setAboutOpen((v) => !v)}>
              {aboutOpen ? t("gameHub.readLess") : t("gameHub.readMore")}
              <CaretIcon
                size={14}
                style={aboutOpen ? { transform: "rotate(180deg)" } : undefined}
              />
            </button>
          )}
        </section>
      )}

      {charactersEnabled && (
        <section className="game-table">
          <div className="game-social__head">
            <p className="section-label">{t("gameHub.myTable")}</p>
            <Link to={`/characters?game=${current?._id}`} className="link-button">
              {t("gameHub.social.viewAll")}
            </Link>
          </div>
          {myCharacters.map((character) => (
            <CharacterRow key={character.id} character={character} />
          ))}
          {!characters.loading && myCharacters.length === 0 && (
            <p className="status muted">{t("gameHub.noCharacters")}</p>
          )}
          <Link to={`/characters?game=${current?._id}&new=1`} className="btn btn--grad btn--block">
            {t("gameHub.newCharacter")}
          </Link>
        </section>
      )}

      {game && features.length > 0 && (
        <>
          <p className="section-label">{t("gameHub.explore")}</p>

          {main && (
            <Link to={main.to} className="feature-main">
              <span className="feature-main__icon">{main.icon}</span>
              <div className="feature-main__body">
                <p className="feature-main__label">{main.label}</p>
                <p className="feature-main__sub">{t("gameHub.cardsSub")}</p>
              </div>
              <span className="chevron">
                <ChevronIcon size={20} />
              </span>
            </Link>
          )}

          <div className="feature-grid">
            {rest.map((feature) => (
              <Link key={feature.key} to={feature.to} className="feature-tile">
                <span className="feature-tile__icon">{feature.icon}</span>
                <span className="feature-tile__label">{feature.label}</span>
              </Link>
            ))}
          </div>
        </>
      )}

      {game && features.length === 0 && (
        <p className="status muted">{t("gameHub.empty")}</p>
      )}

      {/* « Sur les réseaux » : rien quand il n'y a rien — le cas courant. */}
      {socialEnabled && (posts.data?.length ?? 0) > 0 && (
        <section className="game-social">
          <div className="game-social__head">
            <p className="section-label">{t("gameHub.social.title")}</p>
            <Link to={`/games/${gameSlug}/social`} className="link-button">
              {t("gameHub.social.viewAll")}
            </Link>
          </div>
          <div className="social-grid">
            {posts.data?.slice(0, 6).map((post) => (
              <SocialPostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
