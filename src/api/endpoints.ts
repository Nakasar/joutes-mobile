/**
 * Chemins des endpoints de l'API Joutes (spec OpenAPI 2.0.0,
 * https://api.joutes.app/api/docs), relatifs à `config.apiBaseUrl`.
 */
export const endpoints = {
  auth: {
    /** Better Auth — envoi d'un code OTP par e-mail. */
    sendOtp: "/auth/email-otp/send-verification-otp",
    /** Better Auth — connexion avec le code OTP reçu. */
    signInWithOtp: "/auth/sign-in/email-otp",
    /** Better Auth — échange du code affiché par la page /app-login du site. */
    verifyAppCode: "/auth/one-time-token/verify",
    signOut: "/auth/sign-out",
    getSession: "/auth/get-session",
  },
  games: {
    list: "/games",
    detail: (idOrSlug: string) => `/games/${idOrSlug}`,
    cards: (idOrSlug: string) => `/games/${idOrSlug}/cards`,
    card: (idOrSlug: string, cardId: string) =>
      `/games/${idOrSlug}/cards/${cardId}`,
    news: (idOrSlug: string) => `/games/${idOrSlug}/news`,
    sets: (idOrSlug: string) => `/games/${idOrSlug}/sets`,
    rules: (idOrSlug: string) => `/games/${idOrSlug}/rules`,
    deckChecker: (idOrSlug: string) => `/games/${idOrSlug}/deck-checker`,
    /** Deck check par photo (admins) : accès en GET, puis lecture et comparaison. */
    deckCheck: (idOrSlug: string) => `/games/${idOrSlug}/deck-check`,
    deckCheckReadList: (idOrSlug: string) => `/games/${idOrSlug}/deck-check/read-list`,
    deckCheckReadSpread: (idOrSlug: string) => `/games/${idOrSlug}/deck-check/read-spread`,
    deckCheckCompare: (idOrSlug: string) => `/games/${idOrSlug}/deck-check/compare`,
    exports: (idOrSlug: string) => `/games/${idOrSlug}/exports`,
    policies: (idOrSlug: string) => `/games/${idOrSlug}/policies`,
    policy: (idOrSlug: string, policyId: string) =>
      `/games/${idOrSlug}/policies/${policyId}`,
    policyVote: (idOrSlug: string, policyId: string) =>
      `/games/${idOrSlug}/policies/${policyId}/vote`,
    erratas: (idOrSlug: string) => `/games/${idOrSlug}/erratas`,
    errataVote: (idOrSlug: string, errataId: string) =>
      `/games/${idOrSlug}/erratas/${errataId}/vote`,
    quizzes: (idOrSlug: string) => `/games/${idOrSlug}/quizzes`,
    /** Le direct de l'éditeur, s'il diffuse : à part du catalogue, qui se garde longtemps. */
    live: (idOrSlug: string) => `/games/${idOrSlug}/live`,
    /** Les publications de l'éditeur sur ses réseaux (404 sans `features.socialFeed`). */
    socialPosts: (idOrSlug: string) => `/games/${idOrSlug}/social-posts`,
    /** Catalogue public des produits (boîtes, figurines…) — sans possession. */
    products: (idOrSlug: string) => `/games/${idOrSlug}/products`,
    /**
     * Cartes d'un deck résolues contre le catalogue du jeu : en GET par
     * identifiant (`?id=…&id=…`, 500 au plus), en POST par nom, pour appliquer
     * une liste collée.
     */
    deckCards: (idOrSlug: string) => `/games/${idOrSlug}/deck-cards`,
    /** Les cartes d'une extension, que le scanner d'un booster reconnaît en mémoire. */
    scannerSetCards: (idOrSlug: string) => `/games/${idOrSlug}/scanner/set-cards`,
    /** Identification d'une photo de carte par l'IA (permission `scanner:ai`). */
    scannerAiMatch: (idOrSlug: string) => `/games/${idOrSlug}/scanner/ai-match`,
    /** La méta du jeu : `period`, `legend`, `domain`, `source` (404 si fermée). */
    meta: (idOrSlug: string) => `/games/${idOrSlug}/meta`,
    metaTournament: (idOrSlug: string, date: string, slug: string) =>
      `/games/${idOrSlug}/meta/tournaments/${date}/${encodeURIComponent(slug)}`,
  },
  products: {
    /** Produits qui portent un code-barres (ISBN, EAN), tous jeux confondus. */
    byCode: (code: string) => `/products/by-code/${encodeURIComponent(code)}`,
  },
  /** Contributions au catalogue : proposer et suivre (la relecture reste sur le site). */
  contributions: {
    list: "/contributions",
    detail: (proposalId: string) => `/contributions/${proposalId}`,
    upload: "/contributions/upload",
  },
  /** Quiz du jour : une question de règles par jeu et par jour. */
  dailyQuiz: {
    today: (gameIdOrSlug: string) => `/games/${gameIdOrSlug}/daily-quiz`,
    archive: (gameIdOrSlug: string) => `/games/${gameIdOrSlug}/daily-quiz/archive`,
    question: (questionId: string) => `/daily-quiz/questions/${questionId}`,
    answer: (questionId: string) => `/daily-quiz/questions/${questionId}/answer`,
    confirm: (questionId: string) => `/daily-quiz/questions/${questionId}/confirm`,
    contest: (questionId: string) => `/daily-quiz/questions/${questionId}/contest`,
    subscriptions: "/daily-quiz/subscriptions",
    pending: "/daily-quiz/pending",
  },
  quizzes: {
    detail: (quizId: string) => `/quizzes/${quizId}`,
    scores: (quizId: string) => `/quizzes/${quizId}/scores`,
  },
  /** La recherche globale : cinq listes courtes pour une seule question. */
  search: "/search",
  /** L'accueil en une requête : jeux, directs, agenda, fil, lieux, decks. */
  feed: "/feed",
  news: {
    list: "/news",
    detail: (newsId: string) => `/news/${newsId}`,
    like: (newsId: string) => `/news/${newsId}/like`,
  },
  geo: {
    /** Villes et codes postaux, pour dire où l'on est sans GPS. */
    places: "/geo/places",
  },
  events: {
    list: "/events",
    detail: (eventId: string) => `/events/${eventId}`,
    favorite: (eventId: string) => `/events/${eventId}/favorite`,
    /** Liste d'attente : `POST` pour la rejoindre, `DELETE` pour la quitter. */
    /** Inscription : `POST` pour s'inscrire, `DELETE` pour se désinscrire. */
    registration: (eventId: string) => `/events/${eventId}/registration`,
    waitlist: (eventId: string) => `/events/${eventId}/waitlist`,
    waitlistAccept: (eventId: string) => `/events/${eventId}/waitlist/accept`,
    waitlistDecline: (eventId: string) => `/events/${eventId}/waitlist/decline`,
    /** Billet de la personne connectée : `GET` le lit (créé au premier appel), `POST` le régénère. */
    ticket: (eventId: string) => `/events/${eventId}/ticket`,
    /**
     * Accueil (organisation) : `GET` la liste de pointage, `POST { code }` ou
     * `POST { participantId, approve? }` pointe, `DELETE ?participantId=` annule.
     */
    checkIn: (eventId: string) => `/events/${eventId}/check-in`,
  },
  lairs: {
    list: "/lairs",
    detail: (lairId: string) => `/lairs/${lairId}`,
    /** Suivre / ne plus suivre : `PUT` et `DELETE` sur le même chemin. */
    follow: (lairId: string) => `/lairs/${lairId}/follow`,
    /** Ce qu'on reçoit d'un lieu suivi : `GET` et `PUT`. */
    notifications: (lairId: string) => `/lairs/${lairId}/notifications`,
  },
  friends: {
    /** `GET` la liste, `POST { username }` envoie une demande (pseudo#1234). */
    list: "/friends",
    requests: "/friends/requests",
    /** `POST` accepte la demande, `DELETE` la refuse. */
    request: (requestId: string) => `/friends/requests/${requestId}`,
    /** Mon code ami (`GET`), celui que montre mon QR. */
    code: "/friends/code",
    /** `POST { code }` : ajout immédiat par le code ami d'un autre joueur. */
    scan: "/friends/scan",
  },
  playGroups: {
    list: "/play-groups",
    detail: (playGroupId: string) => `/play-groups/${playGroupId}`,
    /** Le rôle d'armes : les groupes ouverts, et ceux qu'on suit déjà. */
    explore: "/play-groups/explore",
    showcase: (playGroupId: string) => `/play-groups/${playGroupId}/showcase`,
    /** Suivre / ne plus suivre : `PUT` et `DELETE` sur le même chemin. */
    follow: (playGroupId: string) => `/play-groups/${playGroupId}/follow`,
    sessions: (playGroupId: string) => `/play-groups/${playGroupId}/sessions`,
    session: (playGroupId: string, sessionId: string) =>
      `/play-groups/${playGroupId}/sessions/${sessionId}`,
    sessionVote: (playGroupId: string, sessionId: string) =>
      `/play-groups/${playGroupId}/sessions/${sessionId}/vote`,
    sessionConfirm: (playGroupId: string, sessionId: string) =>
      `/play-groups/${playGroupId}/sessions/${sessionId}/confirm`,
    sessionRsvp: (playGroupId: string, sessionId: string) =>
      `/play-groups/${playGroupId}/sessions/${sessionId}/rsvp`,
    announcements: (playGroupId: string) => `/play-groups/${playGroupId}/announcements`,
    announcement: (playGroupId: string, announcementId: string) =>
      `/play-groups/${playGroupId}/announcements/${announcementId}`,
    contents: (playGroupId: string) => `/play-groups/${playGroupId}/contents`,
    content: (playGroupId: string, contentId: string) =>
      `/play-groups/${playGroupId}/contents/${contentId}`,
    collection: {
      overview: (playGroupId: string) => `/play-groups/${playGroupId}/collection`,
      cards: (playGroupId: string) => `/play-groups/${playGroupId}/collection/cards`,
      card: (playGroupId: string, cardId: string) =>
        `/play-groups/${playGroupId}/collection/cards/${cardId}`,
      game: (playGroupId: string, gameSlug: string) =>
        `/play-groups/${playGroupId}/collection/games/${gameSlug}`,
      /** Recalcul de la valeur estimée de la collection commune (POST). */
      value: (playGroupId: string) => `/play-groups/${playGroupId}/collection/value`,
      gameValue: (playGroupId: string, gameSlug: string) =>
        `/play-groups/${playGroupId}/collection/games/${gameSlug}/value`,
    },
    wishlists: (playGroupId: string) => `/play-groups/${playGroupId}/wishlists`,
    sellList: (playGroupId: string) => `/play-groups/${playGroupId}/sell-list`,
    sellListItems: (playGroupId: string) =>
      `/play-groups/${playGroupId}/sell-list/items`,
    /** La bibliothèque de decks du groupe : lire, partager (POST), retirer (DELETE ?deckId=). */
    decks: (playGroupId: string) => `/play-groups/${playGroupId}/decks`,
    /** La timeline des tournois des membres, page par page (`avant=AAAA-MM`). */
    tournaments: (playGroupId: string) => `/play-groups/${playGroupId}/tournaments`,
    /** La méta du groupe : `jeu`, `ext` (extension ou `tout`), `membre`, `comparer=0`. */
    meta: (playGroupId: string) => `/play-groups/${playGroupId}/meta`,
    /** Inviter un joueur (POST `userIdentifier` : tag ou e-mail). */
    members: (playGroupId: string) => `/play-groups/${playGroupId}/members`,
    /** Changer le rôle (PATCH `role`) ou retirer (DELETE) un membre, par son id de compte. */
    member: (playGroupId: string, userId: string) =>
      `/play-groups/${playGroupId}/members/${encodeURIComponent(userId)}`,
    /** Téléverser l'emblème ou la bannière (POST multipart `file`). */
    images: (playGroupId: string) => `/play-groups/${playGroupId}/images`,
    /** Mes invitations en attente ; les accepter (POST sur l'invitation). */
    invitations: "/play-groups/invitations",
    invitation: (invitationId: string) =>
      `/play-groups/invitations/${encodeURIComponent(invitationId)}`,
  },
  /** La librairie de ressources partagées (scénarios maison, aides de jeu, guides…). */
  library: {
    resources: "/library/resources",
    resource: (resourceId: string) => `/library/resources/${encodeURIComponent(resourceId)}`,
    favorite: (resourceId: string) => `/library/resources/${encodeURIComponent(resourceId)}/favorite`,
    reviews: (resourceId: string) => `/library/resources/${encodeURIComponent(resourceId)}/reviews`,
    /** Le téléchargement passe par le site, qui vérifie l'accès et compte. */
    file: (resourceId: string, fileId: string) =>
      `/library/resources/${encodeURIComponent(resourceId)}/files/${encodeURIComponent(fileId)}`,
    collections: "/library/collections",
    collection: (collectionId: string) => `/library/collections/${encodeURIComponent(collectionId)}`,
  },
  decks: {
    list: "/decks",
    detail: (deckId: string) => `/decks/${deckId}`,
    /** « Copier chez moi » : la copie arrive toujours privée. */
    copy: (deckId: string) => `/decks/${deckId}/copy`,
    /** Déposer l'image de couverture (POST multipart `file`) ; un PATCH l'inscrit ensuite. */
    cover: (deckId: string) => `/decks/${deckId}/cover`,
    /** Résultats en tournoi liés au deck et lien d'achat CardNexus. */
    extras: (deckId: string) => `/decks/${deckId}/extras`,
    /**
     * Légendes réellement jouées par les decks publiés, avec leur nombre de
     * decks : la facette de la librairie sort de ce qui est publié, pas du
     * catalogue de cartes.
     */
    legends: "/decks/legends",
    /** Le fil de commentaires d'un deck dans un espace (`personal` ou `group:<id>`). */
    comments: (deckId: string) => `/decks/${deckId}/comments`,
  },
  collection: {
    overview: "/collection",
    cards: "/collection/cards",
    card: (cardId: string) => `/collection/cards/${cardId}`,
    game: (gameSlug: string) => `/collection/games/${gameSlug}`,
    /**
     * Recalcul de la valeur estimée (POST) : de toute la collection, ou d'un
     * seul jeu. Le serveur l'enregistre, elle ne bouge qu'à ce moment-là.
     */
    value: "/collection/value",
    gameValue: (gameSlug: string) => `/collection/games/${gameSlug}/value`,
    /** Exemplaires possédés par nom de carte, toutes impressions confondues (120 noms au plus). */
    ownership: (gameSlug: string) => `/collection/games/${gameSlug}/ownership`,
    /** Ajout d'une extension entière : liste des extensions (GET), aperçu ou ajout (POST). */
    quickAdd: (gameSlug: string) => `/collection/games/${gameSlug}/quick-add`,
    /** Import d'un fichier CSV (POST, `dryRun` pour vérifier sans écrire). */
    import: (gameSlug: string) => `/collection/games/${gameSlug}/import`,
    /** Export CSV (GET), au format et sur le contenu demandés. */
    export: (gameSlug: string) => `/collection/games/${gameSlug}/export`,
    /** Annulation d'un ajout groupé (DELETE). */
    batch: (batchId: string) => `/collection/batches/${batchId}`,
    /** Catalogue de produits d'un jeu, annoté de ce que l'appelant possède. */
    gameProducts: (gameSlug: string) => `/collection/games/${gameSlug}/products`,
    gameProduct: (gameSlug: string, productId: string) =>
      `/collection/games/${gameSlug}/products/${productId}`,
    /** Exemplaires de produits : ajout (le jeu passe en query, un id n'étant unique qu'au sein d'un jeu). */
    products: "/collection/products",
    productEntry: (entryId: string) => `/collection/products/${entryId}`,
    /** Boosters ouverts : liste (`?gameSlug=`) et création (POST). */
    boosters: "/collection/boosters",
    /** Un booster : lecture, `PATCH { type, note }`, suppression. */
    booster: (boosterId: string) => `/collection/boosters/${boosterId}`,
    /** Cartes d'un booster : ajout (POST), foil (`PATCH { entryId, foil }`), retrait (`DELETE ?entryId=`). */
    boosterCards: (boosterId: string) => `/collection/boosters/${boosterId}/cards`,
    /** Verser le booster dans la collection (POST) ou l'en retirer (DELETE). */
    boosterCollection: (boosterId: string) => `/collection/boosters/${boosterId}/collection`,
    /** Recalcul de la valeur du booster (POST). */
    boosterValue: (boosterId: string) => `/collection/boosters/${boosterId}/value`,
  },
  /** Prêts suivis des cartes et des produits, et demandes d'emprunt. */
  loans: {
    list: "/loans",
    detail: (loanId: string) => `/loans/${encodeURIComponent(loanId)}`,
    returnLoan: (loanId: string) => `/loans/${encodeURIComponent(loanId)}/return`,
    remind: (loanId: string) => `/loans/${encodeURIComponent(loanId)}/remind`,
    /** Rendre un exemplaire désigné par lui-même. */
    returnEntry: "/loans/return",
    /** Amis et membres de groupes à qui prêter (`?q=`, `?playGroupId=`). */
    borrowers: "/loans/borrowers",
    requests: "/loan-requests",
    request: (requestId: string) => `/loan-requests/${encodeURIComponent(requestId)}`,
  },
  /** Qui possède une carte ou un produit parmi ses amis et groupes. */
  socialOwnership: "/social-ownership",
  gameMatches: {
    /** Parties de l'utilisateur connecté (lecture) et enregistrement (écriture). */
    list: "/game-matches",
    detail: (matchId: string) => `/game-matches/${matchId}`,
    /** Table de jeu d'un rapport de bataille : écrite d'un bloc, par le créateur. */
    battleMap: (matchId: string) => `/game-matches/${matchId}/battle-map`,
    /** Rejoindre une partie sur invitation (QR code). En POST, la réponse est en JSON. */
    join: (matchId: string) => `/game-matches/${matchId}/join`,
  },
  wishlists: {
    mine: "/wishlists/mine",
    list: "/wishlists",
    detail: (wishlistId: string) => `/wishlists/${wishlistId}`,
    items: (wishlistId: string) => `/wishlists/${wishlistId}/items`,
    item: (wishlistId: string, itemId: string) =>
      `/wishlists/${wishlistId}/items/${itemId}`,
  },
  sellLists: {
    mine: "/sell-lists/mine",
    mineItems: "/sell-lists/mine/items",
    detail: (sellListId: string) => `/sell-lists/${sellListId}`,
    items: (sellListId: string) => `/sell-lists/${sellListId}/items`,
    item: (sellListId: string, itemId: string) =>
      `/sell-lists/${sellListId}/items/${itemId}`,
  },
  trades: {
    list: "/trades",
    create: "/trades",
    join: "/trades/join",
    cards: "/trades/cards",
    /**
     * Apparie une liste de cartes écrite en texte à des impressions réelles.
     * L'appariement se fait côté serveur : l'application n'a ni la collection
     * ni le catalogue, et les télécharger pour lire trente lignes coûterait
     * très cher une commodité.
     */
    resolveCards: "/trades/cards/resolve",
    detail: (tradeId: string) => `/trades/${tradeId}`,
    offer: (tradeId: string) => `/trades/${tradeId}/offer`,
    partner: (tradeId: string) => `/trades/${tradeId}/partner`,
    validate: (tradeId: string) => `/trades/${tradeId}/validate`,
  },
  users: {
    myGames: "/users/me/games",
    /** Suivre / ne plus suivre un jeu : `PUT` et `DELETE` sur le même chemin. */
    myGame: (idOrSlug: string) => `/users/me/games/${idOrSlug}`,
    myGameFavorite: (idOrSlug: string) => `/users/me/games/${idOrSlug}/favorite`,
    /** Permissions effectives du compte connecté (publication de policies…). */
    myPermissions: "/users/me/permissions",
    /** Supprimer le compte, pour de bon (DELETE, corps `{ confirm: true }`). */
    me: "/users/me",
    /** Le profil modifiable : pseudo, avatar, localité, notifications (GET, PATCH). */
    myProfile: "/users/me/profile",
    /** Dépôt d'une image du compte (POST multipart `file`, `kind=avatar`). */
    myUpload: "/users/me/upload",
    /** Le registre de la communauté : les comptes qui ont ouvert leur vitrine. */
    list: "/users",
    /** Le classement des succès, et le rang de l'appelant. */
    leaderboard: "/users/leaderboard",
    detail: (userTagOrId: string) =>
      `/users/${encodeURIComponent(userTagOrId)}`,
    wishlists: (userTagOrId: string) =>
      `/users/${encodeURIComponent(userTagOrId)}/wishlists`,
    sellList: (userTagOrId: string) =>
      `/users/${encodeURIComponent(userTagOrId)}/sell-list`,
    /**
     * Suivre, ou cesser de suivre. Deux verbes idempotents (`PUT` / `DELETE`)
     * plutôt qu'une bascule : deux envois partis d'un double toucher
     * laisseraient sinon l'abonnement dans l'état contraire à celui voulu.
     */
    follow: (userTagOrId: string) =>
      `/users/${encodeURIComponent(userTagOrId)}/follow`,
    /** Tous les succès, décrochés ou non — le profil ne porte que les premiers. */
    achievements: (userTagOrId: string) =>
      `/users/${encodeURIComponent(userTagOrId)}/achievements`,
    contents: (userTagOrId: string) =>
      `/users/${encodeURIComponent(userTagOrId)}/contents`,
  },
  achievements: {
    /** Les succès gagnés pas encore annoncés (GET), à marquer vus (POST `{ ids }`). */
    unseen: "/achievements/unseen",
    /** La vitrine du joueur connecté (PUT `{ ids }`). */
    showcase: "/achievements/showcase",
  },
  notifications: {
    list: "/notifications",
    unreadCount: "/notifications/unread-count",
    readAll: "/notifications/read-all",
    read: (notificationId: string) => `/notifications/${notificationId}/read`,
    hide: (notificationId: string) => `/notifications/${notificationId}/hide`,
    /** Enregistrement d'un appareil pour le push, et liste des siens. */
    devices: "/notifications/devices",
    device: (deviceId: string) => `/notifications/devices/${deviceId}`,
  },
  tournaments: {
    /** Rejoindre via le code public d'un tournoi (`Tournament.joinCode`). */
    join: "/tournaments/join",
    /** Tournois où l'utilisateur connecté est inscrit (compte, sans clé). */
    playing: "/tournaments/playing",
    /** Résout des clés de synchronisation d'invités (`tpsk_...`) en tournois. */
    sync: "/tournaments/sync",
    detail: (tournamentId: string) => `/tournaments/${tournamentId}`,
    /** État public diffusé aux joueurs : annonces + minuteur/chronomètre (sans auth). */
    live: (tournamentId: string) => `/tournaments/${tournamentId}/live`,
    standings: (tournamentId: string) => `/tournaments/${tournamentId}/standings`,
    /** Phases, rondes, matchs et classements figés — tout l'historique en une requête. */
    history: (tournamentId: string) => `/tournaments/${tournamentId}/history`,
    player: (tournamentId: string, playerId: string) =>
      `/tournaments/${tournamentId}/players/${playerId}`,
    /** Formulaire d'inscription et réponses d'un joueur (privées : lui et l'organisation). */
    playerForm: (tournamentId: string, playerId: string) =>
      `/tournaments/${tournamentId}/players/${playerId}/form`,
    phase: (tournamentId: string, phaseId: string) =>
      `/tournaments/${tournamentId}/phases/${phaseId}`,
    /** Temps relevés sur le puzzle d'une phase (lecture et self-report). */
    puzzleResults: (tournamentId: string, phaseId: string) =>
      `/tournaments/${tournamentId}/phases/${phaseId}/puzzle-results`,
    round: (tournamentId: string, roundId: string) =>
      `/tournaments/${tournamentId}/rounds/${roundId}`,
    match: (tournamentId: string, matchId: string) =>
      `/tournaments/${tournamentId}/matches/${matchId}`,
  },
  characters: {
    /** Mes personnages (`?archived=1`), ou les pré-tirés (`?pregens=1`). */
    list: "/characters",
    detail: (characterId: string) => `/characters/${encodeURIComponent(characterId)}`,
    /** Dépôt d'une image de fiche (portrait, champ « image »). */
    images: "/characters/images",
    /** Modèles de fiche proposés à la création. */
    templates: "/sheet-templates",
  },
  campaigns: {
    /** Mes campagnes (entre amis et de mes groupes) et mes invitations ; POST crée une campagne entre amis. */
    list: "/campaigns",
    detail: (campaignId: string) => `/campaigns/${encodeURIComponent(campaignId)}`,
    respond: (campaignId: string) => `/campaigns/${encodeURIComponent(campaignId)}/respond`,
    invitations: (campaignId: string) => `/campaigns/${encodeURIComponent(campaignId)}/invitations`,
    invitation: (campaignId: string, invitationId: string) => `/campaigns/${encodeURIComponent(campaignId)}/invitations/${encodeURIComponent(invitationId)}`,
    remind: (campaignId: string, invitationId: string) => `/campaigns/${encodeURIComponent(campaignId)}/invitations/${encodeURIComponent(invitationId)}/remind`,
    /** Un joueur de la campagne ; `me` pour la quitter. */
    member: (campaignId: string, userId: string) => `/campaigns/${encodeURIComponent(campaignId)}/members/${encodeURIComponent(userId)}`,
    link: (campaignId: string) => `/campaigns/${encodeURIComponent(campaignId)}/link`,
    closeSession: (campaignId: string) => `/campaigns/${encodeURIComponent(campaignId)}/close-session`,
    /** La prochaine séance : PUT la fixe ou la déplace, DELETE l'efface. */
    nextSession: (campaignId: string) => `/campaigns/${encodeURIComponent(campaignId)}/next-session`,
    /** Un lien d'invitation : GET le montre, POST y entre. */
    join: (token: string) => `/campaigns/join/${encodeURIComponent(token)}`,
  },
  journal: {
    /** Le carnet d'un personnage (`?characterId=`) ou le journal d'une campagne (`?campaignId=`) ; POST écrit une note. */
    list: "/journal",
    note: (noteId: string) => `/journal/${encodeURIComponent(noteId)}`,
    /** Ce qu'on peut ouvrir à côté d'une fiche : son carnet et les journaux des campagnes de mes groupes. */
    choices: "/journal/choices",
  },
} as const;
