import { lazy, Suspense, type ComponentType } from "react";
import { HashRouter, Navigate, Route, Routes, matchPath, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { OfflineBanner } from "./components/OfflineBanner";
import { TabBar } from "./components/TabBar";
import { CollectionScreen } from "./screens/CollectionScreen";
import { EventsScreen } from "./screens/EventsScreen";
import { GamesScreen } from "./screens/GamesScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { LoginScreen } from "./screens/LoginScreen";
import { PlayScreen } from "./screens/PlayScreen";
import { useNetworkStatus } from "./hooks/useNetworkStatus";
import { useOnline } from "./hooks/useOnline";
import { usePushRegistration } from "./hooks/usePushRegistration";
import { UnlockWatcher } from "./components/achievements/UnlockWatcher";
import { AuthProvider, useAuth } from "./store/auth";
// Les styles des écrans chargés à la demande restent ici, avant ceux de l'app :
// arrivés après elle, ils prendraient le pas sur `.screen` ou `.btn`.
import "./companion/utilities.css";
import "./companion/companion.css";
import "./play/play.css";
import "./play/limited/limited.css";
import "./play/swu/swu-table.css";
import "./styles.css";

/**
 * Un écran chargé à sa première ouverture. Seuls les onglets et la connexion
 * partent avec l'app : le reste (tables de jeu, éditeur de deck, tournois…)
 * n'a pas à être lu au démarrage. Les morceaux sont dans l'app, hors ligne
 * compris.
 */
function screen<K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) {
  return lazy(async () => ({ default: (await load())[name] }));
}

const CardDetailScreen = screen(() => import("./screens/CardDetailScreen"), "CardDetailScreen");
const CollectionGameScreen = screen(() => import("./screens/CollectionGameScreen"), "CollectionGameScreen");
const BoosterScreen = screen(() => import("./screens/BoosterScreen"), "BoosterScreen");
const BoostersScreen = screen(() => import("./screens/BoostersScreen"), "BoostersScreen");
const DeckCheckerScreen = screen(() => import("./screens/DeckCheckerScreen"), "DeckCheckerScreen");
const DeckCheckScreen = screen(() => import("./screens/DeckCheckScreen"), "DeckCheckScreen");
const DeckDetailScreen = screen(() => import("./screens/DeckDetailScreen"), "DeckDetailScreen");
const DeckEditScreen = screen(() => import("./screens/DeckEditScreen"), "DeckEditScreen");
const DeckLibraryScreen = screen(() => import("./screens/DeckLibraryScreen"), "DeckLibraryScreen");
const LibraryCollectionScreen = screen(() => import("./screens/LibraryCollectionScreen"), "LibraryCollectionScreen");
const LibraryResourceScreen = screen(() => import("./screens/LibraryResourceScreen"), "LibraryResourceScreen");
const LibraryScreen = screen(() => import("./screens/LibraryScreen"), "LibraryScreen");
const DecksScreen = screen(() => import("./screens/DecksScreen"), "DecksScreen");
const EventDetailScreen = screen(() => import("./screens/EventDetailScreen"), "EventDetailScreen");
const EventCheckInScreen = screen(() => import("./screens/EventCheckInScreen"), "EventCheckInScreen");
const EventTicketScreen = screen(() => import("./screens/EventTicketScreen"), "EventTicketScreen");
const GameCardsScreen = screen(() => import("./screens/GameCardsScreen"), "GameCardsScreen");
const GameProductsScreen = screen(() => import("./screens/GameProductsScreen"), "GameProductsScreen");
const GameQuizzesScreen = screen(() => import("./screens/GameQuizzesScreen"), "GameQuizzesScreen");
const GameMatchDetailScreen = screen(() => import("./screens/GameMatchDetailScreen"), "GameMatchDetailScreen");
const GameMetaScreen = screen(() => import("./screens/GameMetaScreen"), "GameMetaScreen");
const GameScreen = screen(() => import("./screens/GameScreen"), "GameScreen");
const GameSocialScreen = screen(() => import("./screens/GameSocialScreen"), "GameSocialScreen");
const LairDetailScreen = screen(() => import("./screens/LairDetailScreen"), "LairDetailScreen");
const LairsScreen = screen(() => import("./screens/LairsScreen"), "LairsScreen");
const MetaTournamentScreen = screen(() => import("./screens/MetaTournamentScreen"), "MetaTournamentScreen");
const CompanionScreen = screen(() => import("./screens/CompanionScreen"), "CompanionScreen");
const TimersScreen = screen(() => import("./screens/TimersScreen"), "TimersScreen");
const DeleteAccountScreen = screen(() => import("./screens/DeleteAccountScreen"), "DeleteAccountScreen");
const ProfileEditScreen = screen(() => import("./screens/ProfileEditScreen"), "ProfileEditScreen");
const MySellListScreen = screen(() => import("./screens/MySellListScreen"), "MySellListScreen");
const LoansScreen = screen(() => import("./screens/LoansScreen"), "LoansScreen");
const CampaignJoinScreen = screen(() => import("./screens/CampaignScreen"), "CampaignJoinScreen");
const CampaignScreen = screen(() => import("./screens/CampaignScreen"), "CampaignScreen");
const CampaignsScreen = screen(() => import("./screens/CampaignsScreen"), "CampaignsScreen");
const CharactersScreen = screen(() => import("./screens/CharactersScreen"), "CharactersScreen");
const VampireWizardScreen = screen(() => import("./screens/VampireWizardScreen"), "VampireWizardScreen");
const TeDeumWizardScreen = screen(() => import("./screens/TeDeumWizardScreen"), "TeDeumWizardScreen");
const CharacterScreen = screen(() => import("./screens/CharacterScreen"), "CharacterScreen");
const NewsDetailScreen = screen(() => import("./screens/NewsDetailScreen"), "NewsDetailScreen");
const NewsScreen = screen(() => import("./screens/NewsScreen"), "NewsScreen");
const PlayGroupDetailScreen = screen(() => import("./screens/PlayGroupDetailScreen"), "PlayGroupDetailScreen");
const PlayGroupSellListScreen = screen(() => import("./screens/PlayGroupSellListScreen"), "PlayGroupSellListScreen");
const PlayGroupShowcaseScreen = screen(() => import("./screens/PlayGroupShowcaseScreen"), "PlayGroupShowcaseScreen");
const PlayGroupsExploreScreen = screen(() => import("./screens/PlayGroupsExploreScreen"), "PlayGroupsExploreScreen");
const PlayGroupWishlistsScreen = screen(() => import("./screens/PlayGroupWishlistsScreen"), "PlayGroupWishlistsScreen");
const PlayersScreen = screen(() => import("./screens/PlayersScreen"), "PlayersScreen");
const PlayLobbyScreen = screen(() => import("./play/PlayLobbyScreen"), "PlayLobbyScreen");
const RemoteGameScreen = screen(() => import("./play/PlayGameScreens"), "RemoteGameScreen");
const SoloGameScreen = screen(() => import("./play/PlayGameScreens"), "SoloGameScreen");
const TableRoomScreen = screen(() => import("./play/PlayGameScreens"), "TableRoomScreen");
const LimitedGameScreen = screen(() => import("./play/limited/LimitedScreens"), "LimitedGameScreen");
const LimitedRoomScreen = screen(() => import("./play/limited/LimitedScreens"), "LimitedRoomScreen");
const LimitedSetupScreen = screen(() => import("./play/limited/LimitedScreens"), "LimitedSetupScreen");
const PoliciesListScreen = screen(() => import("./screens/PoliciesListScreen"), "PoliciesListScreen");
const PolicyDetailScreen = screen(() => import("./screens/PolicyDetailScreen"), "PolicyDetailScreen");
const QuizScreen = screen(() => import("./screens/QuizScreen"), "QuizScreen");
const RulesScreen = screen(() => import("./screens/RulesScreen"), "RulesScreen");
const SearchScreen = screen(() => import("./screens/SearchScreen"), "SearchScreen");
const SettingsScreen = screen(() => import("./screens/SettingsScreen"), "SettingsScreen");
const SettingsDailyQuizScreen = screen(() => import("./screens/SettingsDailyQuizScreen"), "SettingsDailyQuizScreen");
const DailyQuizQuestionScreen = screen(() => import("./screens/DailyQuizScreen"), "DailyQuizQuestionScreen");
const DailyQuizScreen = screen(() => import("./screens/DailyQuizScreen"), "DailyQuizScreen");
const DailyQuizArchiveScreen = screen(() => import("./screens/DailyQuizArchiveScreen"), "DailyQuizArchiveScreen");
const SettingsAboutScreen = screen(() => import("./screens/SettingsSubScreens"), "SettingsAboutScreen");
const SettingsLanguageScreen = screen(() => import("./screens/SettingsSubScreens"), "SettingsLanguageScreen");
const SettingsOfflineScreen = screen(() => import("./screens/SettingsSubScreens"), "SettingsOfflineScreen");
const SettingsThemeScreen = screen(() => import("./screens/SettingsSubScreens"), "SettingsThemeScreen");
const SocialScreen = screen(() => import("./screens/SocialScreen"), "SocialScreen");
const TournamentDetailScreen = screen(() => import("./screens/TournamentDetailScreen"), "TournamentDetailScreen");
const TournamentFormScreen = screen(() => import("./screens/TournamentFormScreen"), "TournamentFormScreen");
const TradeDetailScreen = screen(() => import("./screens/TradeDetailScreen"), "TradeDetailScreen");
const TradesScreen = screen(() => import("./screens/TradesScreen"), "TradesScreen");
const UserContentScreen = screen(() => import("./screens/UserContentScreen"), "UserContentScreen");
const UserProfileScreen = screen(() => import("./screens/UserProfileScreen"), "UserProfileScreen");
const WishlistDetailScreen = screen(() => import("./screens/WishlistDetailScreen"), "WishlistDetailScreen");
const WishlistsScreen = screen(() => import("./screens/WishlistsScreen"), "WishlistsScreen");
const NotificationsScreen = screen(() => import("./screens/NotificationsScreen"), "NotificationsScreen");
const MyContributionsScreen = screen(() => import("./screens/MyContributionsScreen"), "MyContributionsScreen");

function Shell() {
  const { ready } = useAuth();
  const { t } = useTranslation();
  // Enregistre l'appareil une fois la session établie, et fait suivre le
  // toucher d'une notification jusqu'à l'écran concerné.
  usePushRegistration();
  const online = useOnline();
  const { degraded } = useNetworkStatus();
  // Hors connexion au sens de l'app : appareil déconnecté, ou réseau si lent
  // qu'on a préféré servir le contenu local plutôt que de le faire attendre.
  const offline = !online || degraded;
  // L'éditeur de deck prend tout l'écran : sa barre d'action (« Ajouter des
  // cartes », « Enregistrer ») tient la place de la barre d'onglets.
  const location = useLocation();
  // La table de jeu aussi prend tout l'écran (partie contre l'IA, en ligne,
  // sur un serveur) ; la salle d'attente d'une table garde la barre.
  const immersive =
    matchPath("/decks/:deckId/edit", location.pathname) !== null ||
    matchPath("/play/:gameSlug/solo", location.pathname) !== null ||
    matchPath("/play/:gameSlug/remote", location.pathname) !== null ||
    matchPath("/play/:gameSlug/tables/:tableId", location.pathname) !== null ||
    // Un scellé ou un draft tient sa propre barre d'action au bas de l'écran.
    matchPath("/play/:gameSlug/limited", location.pathname) !== null ||
    matchPath("/play/:gameSlug/limited/events/:eventId", location.pathname) !== null ||
    matchPath("/play/:gameSlug/limited/new", location.pathname) !== null ||
    // Une fiche de personnage en plein écran, pour la séance.
    (matchPath("/characters/:characterId", location.pathname) !== null && new URLSearchParams(location.search).get("view") === "fullscreen");

  if (!ready) {
    return (
      <div className="screen screen--centered">
        <p className="muted">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <Routes>
      {/* Écran de connexion plein écran, sans barre d'onglets. */}
      <Route path="/login" element={<LoginScreen />} />
      <Route
        path="*"
        element={
          <div className={`app-shell${offline ? " app-shell--banner" : ""}`}>
            {offline && (
              <OfflineBanner reason={online ? "unreachable" : "disconnected"} />
            )}
            <main className="app-shell__content">
              <Suspense
                fallback={
                  <div className="screen screen--centered">
                    <p className="muted">{t("common.loading")}</p>
                  </div>
                }
              >
              <Routes>
                <Route path="/" element={<HomeScreen />} />
                <Route path="/news" element={<NewsScreen />} />
                <Route path="/news/:newsId" element={<NewsDetailScreen />} />
                <Route path="/games" element={<GamesScreen />} />
                <Route path="/games/:gameSlug" element={<GameScreen />} />
                <Route
                  path="/games/:gameSlug/cards"
                  element={<GameCardsScreen />}
                />
                <Route
                  path="/games/:gameSlug/cards/:cardId"
                  element={<CardDetailScreen />}
                />
                <Route
                  path="/games/:gameSlug/rules"
                  element={<RulesScreen />}
                />
                <Route
                  path="/games/:gameSlug/deck-checker"
                  element={<DeckCheckerScreen />}
                />
                <Route
                  path="/games/:gameSlug/deck-check"
                  element={<DeckCheckScreen />}
                />
                <Route
                  path="/games/:gameSlug/policies"
                  element={<PoliciesListScreen />}
                />
                <Route
                  path="/games/:gameSlug/policies/:policyId"
                  element={<PolicyDetailScreen />}
                />
                <Route
                  path="/games/:gameSlug/products"
                  element={<GameProductsScreen />}
                />
                <Route
                  path="/games/:gameSlug/quizzes"
                  element={<GameQuizzesScreen />}
                />
                <Route path="/games/:gameSlug/daily-quiz" element={<DailyQuizScreen />} />
                <Route path="/games/:gameSlug/daily-quiz/archives" element={<DailyQuizArchiveScreen />} />
                <Route path="/games/:gameSlug/daily-quiz/:questionId" element={<DailyQuizQuestionScreen />} />
                <Route path="/games/:gameSlug/social" element={<GameSocialScreen />} />
                <Route path="/games/:gameSlug/meta" element={<GameMetaScreen />} />
                <Route path="/games/:gameSlug/companion" element={<CompanionScreen />} />
                <Route path="/games/:gameSlug/timers" element={<TimersScreen />} />
                {/* L'ancien suivi de partie est devenu le compagnon : la partie en cours est reprise. */}
                <Route path="/games/riftbound/tracker" element={<Navigate to="/games/riftbound/companion" replace />} />
                <Route
                  path="/games/:gameSlug/meta/tournaments/:date/:slug"
                  element={<MetaTournamentScreen />}
                />
                <Route
                  path="/games/:gameSlug/quizzes/:quizId"
                  element={<QuizScreen />}
                />
                <Route path="/events" element={<EventsScreen />} />
                <Route path="/events/:eventId" element={<EventDetailScreen />} />
                <Route path="/events/:eventId/ticket" element={<EventTicketScreen />} />
                <Route path="/events/:eventId/check-in" element={<EventCheckInScreen />} />
                <Route path="/collection" element={<CollectionScreen />} />
                <Route path="/collection/loans" element={<LoansScreen />} />
                <Route path="/characters" element={<CharactersScreen />} />
                <Route path="/campaigns" element={<CampaignsScreen />} />
                <Route path="/campaigns/join/:token" element={<CampaignJoinScreen />} />
                <Route path="/campaigns/:campaignId" element={<CampaignScreen />} />
                <Route path="/characters/wizard/vampire" element={<VampireWizardScreen />} />
                <Route path="/characters/wizard/te-deum" element={<TeDeumWizardScreen />} />
                <Route path="/characters/:characterId" element={<CharacterScreen />} />
                <Route
                  path="/collection/:gameSlug"
                  element={<CollectionGameScreen />}
                />
                {/* Même écran que `/games/:gameSlug/products` : le catalogue
                    d'un jeu de figurines *est* sa collection, annotée de ce
                    qu'on possède. Les deux chemins existent parce que les deux
                    lectures existent — explorer un jeu, ou suivre sa gamme. */}
                <Route
                  path="/collection/:gameSlug/boosters"
                  element={<BoostersScreen />}
                />
                <Route
                  path="/collection/:gameSlug/boosters/:boosterId"
                  element={<BoosterScreen />}
                />
                <Route
                  path="/collection/:gameSlug/products"
                  element={<GameProductsScreen />}
                />
                {/* La librairie se lit sans compte ; « mes decks » pose sa
                    propre porte de connexion. L'ordre compte : `/decks/library`
                    doit précéder `/decks/:deckId`, sinon « library » serait lu
                    comme un identifiant de deck. */}
                <Route path="/decks" element={<DecksScreen />} />
                <Route path="/decks/library" element={<DeckLibraryScreen />} />
                <Route path="/library" element={<LibraryScreen />} />
                <Route path="/library/collections/:collectionId" element={<LibraryCollectionScreen />} />
                <Route path="/library/:resourceId" element={<LibraryResourceScreen />} />
                <Route path="/decks/:deckId" element={<DeckDetailScreen />} />
                <Route path="/decks/:deckId/edit" element={<DeckEditScreen />} />
                <Route path="/wishlists" element={<WishlistsScreen />} />
                <Route
                  path="/wishlists/:wishlistId"
                  element={<WishlistDetailScreen />}
                />
                <Route path="/sell-lists/mine" element={<MySellListScreen />} />
                <Route path="/trades" element={<TradesScreen />} />
                <Route path="/trades/:tradeId" element={<TradeDetailScreen />} />
                <Route path="/play" element={<PlayScreen />} />
                <Route path="/play/:gameSlug" element={<PlayLobbyScreen />} />
                <Route path="/play/:gameSlug/solo" element={<SoloGameScreen />} />
                <Route path="/play/:gameSlug/remote" element={<RemoteGameScreen />} />
                <Route path="/play/:gameSlug/tables/:tableId" element={<TableRoomScreen />} />
                <Route path="/play/:gameSlug/limited" element={<LimitedGameScreen />} />
                <Route path="/play/:gameSlug/limited/new" element={<LimitedSetupScreen />} />
                <Route path="/play/:gameSlug/limited/events/:eventId" element={<LimitedRoomScreen />} />
                <Route
                  path="/game-matches/:matchId"
                  element={<GameMatchDetailScreen />}
                />
                {/* L'onglet s'appelait « Tournois » et vivait à cette adresse :
                    les liens déjà posés ailleurs dans l'app y mènent encore. */}
                <Route path="/tournaments" element={<Navigate to="/play" replace />} />
                <Route
                  path="/tournaments/:tournamentId"
                  element={<TournamentDetailScreen />}
                />
                <Route
                  path="/tournaments/:tournamentId/form"
                  element={<TournamentFormScreen />}
                />
                <Route path="/social" element={<SocialScreen />} />
                {/* L'ordre compte : `explore` doit précéder `:groupId`,
                    sinon il serait lu comme un identifiant de groupe. */}
                <Route
                  path="/social/groups/explore"
                  element={<PlayGroupsExploreScreen />}
                />
                <Route
                  path="/social/groups/:groupId/showcase"
                  element={<PlayGroupShowcaseScreen />}
                />
                <Route
                  path="/social/groups/:groupId"
                  element={<PlayGroupDetailScreen />}
                />
                <Route
                  path="/social/groups/:groupId/collection/:gameSlug"
                  element={<CollectionGameScreen />}
                />
                <Route
                  path="/social/groups/:groupId/wishlists"
                  element={<PlayGroupWishlistsScreen />}
                />
                <Route
                  path="/social/groups/:groupId/sell-list"
                  element={<PlayGroupSellListScreen />}
                />
                <Route path="/players" element={<PlayersScreen />} />
                <Route path="/lairs" element={<LairsScreen />} />
                <Route path="/lairs/:lairId" element={<LairDetailScreen />} />
                <Route path="/users/:userTag" element={<UserProfileScreen />} />
                <Route
                  path="/users/:userTag/contents/:contentId"
                  element={<UserContentScreen />}
                />
                <Route path="/search" element={<SearchScreen />} />
                <Route path="/contributions" element={<MyContributionsScreen />} />
                <Route path="/notifications" element={<NotificationsScreen />} />
                <Route path="/settings" element={<SettingsScreen />} />
                <Route path="/settings/profile" element={<ProfileEditScreen />} />
                <Route path="/settings/delete-account" element={<DeleteAccountScreen />} />
                <Route path="/settings/language" element={<SettingsLanguageScreen />} />
                <Route path="/settings/theme" element={<SettingsThemeScreen />} />
                <Route path="/settings/offline" element={<SettingsOfflineScreen />} />
                <Route path="/settings/about" element={<SettingsAboutScreen />} />
                <Route path="/settings/daily-quiz" element={<SettingsDailyQuizScreen />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </Suspense>
            </main>
            {!immersive && <TabBar />}
            {/* Pas d'annonce de succès par-dessus une partie en cours : elle
                attend le retour à un écran ordinaire. Le composant reste
                monté, pour ne rien perdre de ce qu'il a déjà reçu. */}
            <UnlockWatcher paused={immersive} />
          </div>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </AuthProvider>
  );
}

export default App;
