import { HashRouter, Navigate, Route, Routes, matchPath, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { OfflineBanner } from "./components/OfflineBanner";
import { TabBar } from "./components/TabBar";
import { CardDetailScreen } from "./screens/CardDetailScreen";
import { CollectionGameScreen } from "./screens/CollectionGameScreen";
import { CollectionScreen } from "./screens/CollectionScreen";
import { BoosterScreen } from "./screens/BoosterScreen";
import { BoostersScreen } from "./screens/BoostersScreen";
import { DeckCheckerScreen } from "./screens/DeckCheckerScreen";
import { DeckCheckScreen } from "./screens/DeckCheckScreen";
import { DeckDetailScreen } from "./screens/DeckDetailScreen";
import { DeckEditScreen } from "./screens/DeckEditScreen";
import { DeckLibraryScreen } from "./screens/DeckLibraryScreen";
import { LibraryCollectionScreen } from "./screens/LibraryCollectionScreen";
import { LibraryResourceScreen } from "./screens/LibraryResourceScreen";
import { LibraryScreen } from "./screens/LibraryScreen";
import { DecksScreen } from "./screens/DecksScreen";
import { EventDetailScreen } from "./screens/EventDetailScreen";
import { EventCheckInScreen } from "./screens/EventCheckInScreen";
import { EventTicketScreen } from "./screens/EventTicketScreen";
import { EventsScreen } from "./screens/EventsScreen";
import { GameCardsScreen } from "./screens/GameCardsScreen";
import { GameProductsScreen } from "./screens/GameProductsScreen";
import { GameQuizzesScreen } from "./screens/GameQuizzesScreen";
import { GameMatchDetailScreen } from "./screens/GameMatchDetailScreen";
import { GameMetaScreen } from "./screens/GameMetaScreen";
import { GameScreen } from "./screens/GameScreen";
import { GameSocialScreen } from "./screens/GameSocialScreen";
import { GamesScreen } from "./screens/GamesScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { LairDetailScreen } from "./screens/LairDetailScreen";
import { LairsScreen } from "./screens/LairsScreen";
import { LoginScreen } from "./screens/LoginScreen";
import { MetaTournamentScreen } from "./screens/MetaTournamentScreen";
import { CompanionScreen } from "./screens/CompanionScreen";
import { DeleteAccountScreen } from "./screens/DeleteAccountScreen";
import { ProfileEditScreen } from "./screens/ProfileEditScreen";
import { MySellListScreen } from "./screens/MySellListScreen";
import { LoansScreen } from "./screens/LoansScreen";
import { CampaignJoinScreen, CampaignScreen } from "./screens/CampaignScreen";
import { CampaignsScreen } from "./screens/CampaignsScreen";
import { CharactersScreen } from "./screens/CharactersScreen";
import { TeDeumWizardScreen } from "./screens/TeDeumWizardScreen";
import { CharacterScreen } from "./screens/CharacterScreen";
import { NewsDetailScreen } from "./screens/NewsDetailScreen";
import { NewsScreen } from "./screens/NewsScreen";
import { PlayGroupDetailScreen } from "./screens/PlayGroupDetailScreen";
import { PlayGroupSellListScreen } from "./screens/PlayGroupSellListScreen";
import { PlayGroupShowcaseScreen } from "./screens/PlayGroupShowcaseScreen";
import { PlayGroupsExploreScreen } from "./screens/PlayGroupsExploreScreen";
import { PlayGroupWishlistsScreen } from "./screens/PlayGroupWishlistsScreen";
import { PlayersScreen } from "./screens/PlayersScreen";
import { PlayScreen } from "./screens/PlayScreen";
import { PlayLobbyScreen } from "./play/PlayLobbyScreen";
import { RemoteGameScreen, SoloGameScreen, TableRoomScreen } from "./play/PlayGameScreens";
import { LimitedGameScreen, LimitedRoomScreen, LimitedSetupScreen } from "./play/limited/LimitedScreens";
import { PoliciesListScreen } from "./screens/PoliciesListScreen";
import { PolicyDetailScreen } from "./screens/PolicyDetailScreen";
import { QuizScreen } from "./screens/QuizScreen";
import { RulesScreen } from "./screens/RulesScreen";
import { SearchScreen } from "./screens/SearchScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { SettingsDailyQuizScreen } from "./screens/SettingsDailyQuizScreen";
import { DailyQuizQuestionScreen, DailyQuizScreen } from "./screens/DailyQuizScreen";
import { DailyQuizArchiveScreen } from "./screens/DailyQuizArchiveScreen";
import {
  SettingsAboutScreen,
  SettingsLanguageScreen,
  SettingsOfflineScreen,
  SettingsThemeScreen,
} from "./screens/SettingsSubScreens";
import { SocialScreen } from "./screens/SocialScreen";
import { TournamentDetailScreen } from "./screens/TournamentDetailScreen";
import { TournamentFormScreen } from "./screens/TournamentFormScreen";
import { TradeDetailScreen } from "./screens/TradeDetailScreen";
import { TradesScreen } from "./screens/TradesScreen";
import { UserContentScreen } from "./screens/UserContentScreen";
import { UserProfileScreen } from "./screens/UserProfileScreen";
import { WishlistDetailScreen } from "./screens/WishlistDetailScreen";
import { WishlistsScreen } from "./screens/WishlistsScreen";
import { useNetworkStatus } from "./hooks/useNetworkStatus";
import { useOnline } from "./hooks/useOnline";
import { NotificationsScreen } from "./screens/NotificationsScreen";
import { MyContributionsScreen } from "./screens/MyContributionsScreen";
import { usePushRegistration } from "./hooks/usePushRegistration";
import { UnlockWatcher } from "./components/achievements/UnlockWatcher";
import { AuthProvider, useAuth } from "./store/auth";
import "./styles.css";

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
