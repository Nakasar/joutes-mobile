# Joutes Mobile

Application mobile (et desktop) pour [Joutes](https://joutes.app) — plateforme compagnon pour les communautés de jeux de cartes à collectionner (collection, decks, actualités, quiz, scanner de cartes, événements, boutiques, ligues, amis, groupes de jeu, wishlists de cartes et de produits, listes de vente, prêts, fiches de personnages de jeu de rôle). Construite avec **Tauri 2** et **React** (TypeScript + Vite), elle consomme l'[API Joutes](https://api.joutes.app/api/docs) (OpenAPI 2.0.0).

## Fonctionnalités actuelles

- **Accueil** : ce qui bouge sur les jeux qu'on suit, en une requête (`GET /feed`, composée par le serveur avec les règles de l'accueil web) — puces des jeux suivis, directs en cours, sept prochains jours, fil à quatre sources (actualités, contenus de membres, decks, publications des réseaux d'un éditeur) plafonné pour qu'un éditeur bavard ne noie pas le reste, lieux suivis ou proches de la ville qu'on a dite, decks. Un visiteur lit tout, et on lui propose de dire où il joue
- **Actualités** : fil des news (bannières, jeux liés, likes), filtré sur les jeux suivis (`GET /news` accepte plusieurs `gameId`)
- **Recherche globale** : la loupe de l'accueil ouvre `/search` — jeux, cartes, lieux, événements, règles et politiques, cinq par groupe (`GET /search`), avec les dernières questions et les jeux en accès rapide
- **Jeux** : catalogue des jeux (Magic, Star Wars Unlimited, Riftbound…)
- **Galerie de cartes** : exploration du catalogue de cartes d'un jeu — recherche plein texte (Meilisearch), filtres par set et par type, pagination
- **Détail d'une carte** : image, coût/type/set, et ses **erratas, clarifications et rulings** (markdown rendu, traduction française affichée quand elle existe, votes, obsolescence)
- **Prix des cartes** : le prix de marché relevé par la plateforme (Cardmarket, édition anglaise) se lit sous la vignette d'une carte — galerie comme grille de collection — et sur sa fiche, où il porte sa date de relevé et renvoie à la fiche Cardmarket du tirage d'où il sort. C'est un prix « à partir de », celui du tirage le moins cher : une carte sans relevé n'affiche rien du tout, un tiret se lirait comme un prix nul. Les prix voyagent avec les cartes, y compris dans le document hors ligne — un jeu téléchargé montre donc les siens sans connexion, datés de son téléchargement
- **Valeur d'une collection** : l'écran « Collection » porte la valeur estimée de l'ensemble et celle de chaque jeu, la page d'un jeu la sienne, et la collection d'un groupe de jeu la sienne aussi — chacune avec son bouton « Recalculer ». C'est un relevé daté, calculé et enregistré par le serveur au moment où on le demande, et non un cours qui bouge tout seul : l'écran dit donc de quand il date, sur combien d'exemplaires cotés il repose, et signale que la collection a changé depuis
- **Contributions communautaires** : proposer un errata / une clarification / un ruling depuis la fiche d'une carte (ouvert à tout compte connecté), publier une politique pour un jeu (comptes portant `policies:update`), et voter 👍/👎 sur les erratas comme sur les politiques — revoter à l'identique retire le vote
- **Quizz** : liste des quizz d'un jeu et réponse aux questions (choix unique/multiple, texte, nombre) avec correction et retours par section, dans la langue de l'app quand le quizz y est traduit. La création et la traduction d'un quizz restent sur le web.
- **Foil et variantes d'impression** : une carte qui n'existe qu'en foil porte un voile irisé animé sur son illustration (galerie, fiche, collection, listes) et un badge « Foil » ; ses **variantes d'impression** (promo pack, pre-release, judge…) sont listées sur sa fiche et proposées au choix partout où un exemplaire est enregistré (collection, liste de souhaits), une variante imprimée en foil imposant le foil sur l'exemplaire
- **Événements** : les prochains événements en deux lectures — « Mes lieux » (ce que l'API croise pour un compte : lieux et jeux suivis, inscriptions, favoris) et « Autour de moi », pour qui a dit sa ville (`GET /geo/places`, rayon 1 à 150 km, mémorisée sur le téléphone : l'application ne lit pas le GPS). Un visiteur sans ville est invité à la dire plutôt que de lire une liste vide
- **Liste d'attente** : sur un évènement complet, la fiche propose de rejoindre la liste d'attente (`POST /events/{id}/waitlist`) et montre ensuite sa position. Quand une place se libère, la notification « Une place s'est libérée » (push et écran Notifications) ouvre la fiche, où l'on accepte la place ou la décline avant l'échéance (48 h par défaut, réglée par l'organisation). Quitter la file et décliner se confirment d'un second toucher : les deux font perdre sa place
- **Lieux** : l'annuaire, et la vitrine d'un lieu sur le modèle du site — état d'ouverture dans le hero, direct, annonces, événement à la une, prochains événements filtrés sur les jeux qu'on suit, informations pratiques (itinéraire par les coordonnées du lieu, distance depuis la ville dite, appel, courriel), agenda par mois ou en programme jour par jour avec ses inscriptions en tête, jeux avec le nombre d'événements à venir, à-propos avec photos, suivi
- **Jeux — fiche** : les réseaux de l'éditeur, son direct YouTube quand il diffuse (`GET /games/{id}/live`), ses publications rapatriées (`GET /games/{id}/social-posts`, derrière le fanion `socialFeed`), et le bouton Suivre (`PUT`/`DELETE /users/me/games/{id}`), repris sur les tuiles du catalogue
- **Couvertures** : les decks et les quizz montrent leur couverture (listes, cartes, fiche), et l'éditeur de deck la choisit parmi les cartes du deck
- **Tournois — portail joueur** : rejoindre par code ou QR (avec ou sans compte), en-tête permanent (ronde, minuteur, annonce de l'organisation), numéro de table, prolongation accordée par l'arbitrage, saisie du résultat en deux touches (raccourcis dérivés du best-of, saisie détaillée en repli), confirmation ou contestation, classement en direct ou figé ronde par ronde (OMW%), déroulé de la journée, parcours personnel et informations pratiques
- **Tournois — ligues et jeux de figurines** : sur une phase au rythme asynchrone, l'échéance de l'intervalle remplace le minuteur et la date de jeu remplace le numéro de table ; scénario de la ronde affiché avec ses consignes de composition ; statistiques secondaires du jeu (cartes de lutte, blessures, points de victoire…) saisies partie par partie et reprises en colonnes de départage au classement
- **Tournois — puzzles** : sur une phase de type puzzle, l'en-tête montre un chronomètre parti de 0 au lieu du minuteur, l'onglet du match cède la place au puzzle à résoudre, à la table attribuée par l'organisation (elle arrive aussi en notification) et au bouton « j'ai terminé » (quand le self-report est activé), et le classement se lit au temps, le plus rapide en tête
- **Tournois — formulaire d'inscription** : réponses au formulaire demandé par l'organisation (texte, nombre, choix, carte du jeu recherchée dans le catalogue, liste de deck analysée par le serveur), avec date limite, réponses tardives signalées et consultation en lecture seule une fois la saisie close
- **Parties hors tournoi** : dans l'onglet « Jouer », enregistrer une partie (jeu, date, amis à la table, invités sans compte, vainqueurs, scénario et notes) et consulter ses parties passées — listes d'armée du rapport de bataille comprises.
- **Table de jeu et instants** : la fiche d'une partie en rapport de bataille montre la table vue de dessus — décor, jetons à la couleur de chaque joueur, graduation tous les 10 cm — et la suite de ses **instants** (« début de partie », « fin du tour 2 »). Le créateur les édite : basculer d'un instant à l'autre, en ouvrir un nouveau (qui reprend l'état courant, une partie évolue, elle ne se redéploie pas), le renommer, y noter ce qui s'est passé — la charge décisive, l'objectif pris — le supprimer, poser une figurine tirée d'une liste d'armée, la traîner au doigt, la retirer. Les notes d'un instant s'affichent sous la table pour qui lit le rapport : les positions montrent où étaient les figurines, elles ne disent pas pourquoi. Tout est en centimètres : la `viewBox` **est** la table. Le décor, lui, se pose sur le web — il appartient à la table, pas à l'instant, et se met en place une fois pour toutes.
- **Scellé et draft** : depuis la page Jouer de Riftbound et de Star Wars: Unlimited, ouvrir des boosters (ou les drafter), construire un deck avec, puis jouer un match. Contre des IA, tout tourne sur l'appareil (moteur WebAssembly) et reprend à la réouverture ; en ligne, le serveur de parties ouvre les boosters et chacun ne reçoit que ses cartes.
- **Rejoindre par QR code ou par code** : un seul bouton de l'onglet « Jouer » ouvre un tournoi comme une partie. Le code le dit lui-même — neuf caractères pour un tournoi, vingt-quatre hexadécimaux pour une partie — et devant un QR code personne ne sait ce qu'il contient avant de l'avoir lu : la question n'est donc jamais posée d'avance.
- **Retrouver un tournoi ou une partie** : recherche par nom sur les tournois, filtres par jeu et par fenêtre de dates partagés entre les deux volets, pagination des deux listes. Les tournois en cours passent en tête, les terminés sont derrière une puce plutôt que dans la liste — ce qu'on ouvre l'application pour retrouver, c'est le tournoi de la journée.
- **Collection** : vue d'ensemble de la collection par jeu avec taux de complétion (connexion requise)
- **Produits — jeux de figurines** : les jeux qui ne se jouent pas avec des cartes (Star Wars: Shatterpoint…) exposent un catalogue de **produits** — boîtes, blisters, coffrets, dont certains en contiennent d'autres. Le catalogue se parcourt sans compte (recherche, gamme, type) ; connecté, chaque tuile porte la possession et la complétude de son contenu comptée en références (« 5/8 »), avec l'anneau ambre du « tu as déjà tout dedans » sur une boîte qu'on ne possède pas. La fiche d'un produit gère ses exemplaires : ajout d'une boîte avec son contenu (décochable, une boîte d'occasion arrive rarement complète) ou d'une figurine seule, état de peinture, sous blister, descellement, détachement d'une figurine de sa boîte, retrait annoncé quand il emporte du contenu. L'écran de collection liste ces jeux à part : ils n'ont ni cartes ni set maître, et la gamme de figurines y sert de jauge.
- **Prêts, souhaits et ventes des produits** : un exemplaire (carte ou produit) se prête à un ami ou un membre d'un groupe, ou à quelqu'un sans compte par son nom, avec sa date et un retour prévu ; il se rend ou se relance d'une touche, et l'écran « Mes prêts » (`/collection/loans`) réunit ce qu'on prête, ce qu'on emprunte, les demandes reçues et l'historique. Les fiches carte et produit montrent qui en a un parmi ses amis, les membres de ses groupes et les collections de groupe, et proposent de demander à l'emprunter. Une même liste de souhaits accepte cartes et produits (un livre peut se souhaiter « VF ou VO »), et un exemplaire de produit se met en vente comme une carte. Un PDF ne se prête ni ne se vend, un exemplaire prêté ne se vend pas.
- **Fiches de personnages** : « Mes personnages » (`/characters`, depuis la Collection) liste ses fiches de jeu de rôle avec leur jauge principale ; une fiche s'ouvre en **mode séance** (jauges en −5/−1/+1/+5, emplacements, compteurs, repos court et long) ou en **fiche** complète par onglets. Chaque touche s'applique tout de suite avec le même moteur que le site (`src/sheets/`, copie de `lib/sheets/` de joutes-app) puis part au serveur, qui la rejoue sur la dernière version. Une fiche se crée depuis un modèle ; l'éditeur de modèle et l'import IA restent sur le site. Toute valeur se modifie : la toucher (blessures d'une localisation, ligne d'équipement, compétence, texte, portrait…) ouvre son formulaire (`SheetEditor.tsx`), qui ne se ferme qu'une fois l'enregistrement confirmé. Sur Te Deum, le **mode expérience** (`ExperienceMode.tsx`) fait monter caractéristiques, compétences et Grâces en payant leur prix, et annule la dernière dépense. La fiche complète a deux présentations : la vue simple (portrait en vignette, qui s'agrandit d'une touche, et sections rangées selon la place) et, pour les modèles officiels, la **fiche du jeu**, habillée comme sur le site ; le choix est gardé sur l'appareil. L'habillage (`src/components/characters/paper-themes.css`) est une copie de `sheet-themes.css` de joutes-app, aux préfixes près : les deux se modifient ensemble.
- **Connexion** : par code OTP e-mail (Better Auth), session persistante ; les Réglages montrent l'avatar, le palier et les statuts que la session transporte
- **Navigation** : l'onglet ou la pastille choisis vivent dans l'URL (`useSearchParamState`) — revenir en arrière retrouve l'écran tel qu'on l'a quitté

## Architecture

```
src/
  api/            Couche d'accès à l'API Joutes
    client.ts     Client HTTP (base URL, erreurs, cookie de session)
    http.ts       Transport : plugin HTTP Tauri (natif, sans CORS) ou fetch navigateur
    endpoints.ts  Chemins des endpoints
    types.ts      Types alignés sur la spec OpenAPI 2.0.0
    auth.ts       Connexion OTP / session / déconnexion (Better Auth)
    games.ts, news.ts, events.ts, collection.ts, products.ts   Services par ressource
  store/
    auth.tsx      Contexte React : session, restauration au démarrage
  hooks/
    useApi.ts     Hook de chargement de données (loading / error / reload)
  screens/        Écrans (Accueil, Jeux, Événements, Collection, Réglages, Login)
  components/     Composants partagés (TabBar, StatusView)
  lib/            Logique pure et stockage local (dont `tournament-presets.ts`,
                  `printings.ts`, `products.ts`, `prices.ts` et `battle-map.ts`,
                  copies de joutes-app — table de presets, résolution des
                  variantes d'impression, tables des types de produits et des
                  états de peinture, mise en forme des prix et lien vers
                  Cardmarket, géométrie et bornes de la table de jeu : toute
                  modification doit être reportée dans les deux dépôts, le
                  serveur normalisant avec le même code à l'enregistrement)
  config.ts       Configuration (URL de l'API…)
src-tauri/        Projet Rust Tauri (plugins http + cookies, opener)
```

Points clés :

- **Appels API sans CORS** : dans l'app, les requêtes passent par le plugin HTTP de Tauri (couche native), avec une permission limitée à `joutes.app` et `*.joutes.app` (voir `src-tauri/capabilities/default.json`).
- **Authentification Better Auth** : connexion par OTP e-mail (`/auth/email-otp/send-verification-otp` puis `/auth/sign-in/email-otp`). Le cookie de session `better-auth.session_token` est géré et **persisté nativement** par le plugin HTTP (feature `cookies` de reqwest) — le JS n'y touche jamais. Au démarrage, `GET /auth/get-session` restaure l'état connecté.
- **Contenus publics sans compte** : news, jeux, événements, decks et lairs sont accessibles anonymement ; la collection et les fonctionnalités sociales demandent une session.
- **Réseau lent traité comme une coupure** (`lib/network-status.ts`) : passé 3 secondes sans réponse, l'app sert son contenu local s'il en a un et affiche le bandeau « hors connexion », **sans annuler la requête**. Quand celle-ci aboutit — ou qu'une requête redevient rapide, ou que l'appareil se reconnecte — la « génération » réseau change et `useApi` recharge en arrière-plan, sans état de chargement, pour remplacer l'affichage par les données fraîches. Tant que le réseau reste mauvais, le contenu local est servi d'emblée plutôt que d'imposer 3 secondes d'attente à chaque écran, et un seul rafraîchissement est déclenché par épisode dégradé (sinon chaque réponse tardive en relancerait une autre, indéfiniment).
- **URL de l'API surchargeable** : `VITE_JOUTES_API_URL` (défaut : `https://api.joutes.app/api`).
- **Marges de sécurité** (`--safe-top`, `--safe-bottom` dans `styles.css`) : à utiliser plutôt que `env(safe-area-inset-*)` en direct. iOS renseigne ses marges (encoche, barre gestuelle) ; **Android dessine sous la barre d'état — et, depuis Android 15, sous la barre de navigation — sans les déclarer** : `env()` y vaut zéro. La racine est marquée `is-android` par `markPlatform()` (`src/lib/platform.ts`), appelé au démarrage depuis `src/main.tsx` avant le premier rendu, et `watchSystemInsets()` demande ensuite au natif les vraies marges (commande Tauri `android_system_insets`, `src-tauri/src/lib.rs`, qui lit `View.getRootWindowInsets()` par JNI et les convertit en pixels CSS) pour les poser en `--android-inset-top` / `--android-inset-bottom`. Le plancher de 24 px sur la barre d'état reste en repli tant qu'elles ne sont pas arrivées ; la barre de navigation (48 px à trois boutons, une vingtaine en gestuel) n'a pas de plancher — il serait faux dans l'un des deux modes.

Particularités de l'API constatées (testées contre la production le 2026-07-19, connexion OTP réelle incluse) :

- `GET /games` renvoie les identifiants dans `_id` (la spec indique `id`) ; le détail d'un jeu est accessible par id **ou** par slug.
- Le cookie de session s'appelle `__Secure-better-auth.session_token` (préfixe `__Secure-`, la spec mentionne `better-auth.session_token`).
- Les écritures authentifiées (ex. `POST /auth/sign-out`) exigent un en-tête `Origin` de confiance, sinon 403 `INVALID_ORIGIN`. `https://www.joutes.app` est accepté ; `https://joutes.app`, `https://api.joutes.app` et `tauri://localhost` sont rejetés. Le client l'envoie donc explicitement dans l'app (voir `src/api/client.ts`).

## Prérequis

- [Node.js](https://nodejs.org) ≥ 20 et npm
- [Rust](https://rustup.rs) (stable)
- Selon la cible : [prérequis Tauri](https://tauri.app/start/prerequisites/) pour Linux/macOS/Windows, Android Studio + NDK pour Android, Xcode 27 pour iOS

Planchers des systèmes visés, déclarés dans `src-tauri/tauri.conf.json` :

| Plateforme | Minimum | Réglage |
| --- | --- | --- |
| iOS / iPadOS | 16.0 | `bundle.iOS.minimumSystemVersion` |
| Android | API 24 (7.0) | `bundle.android.minSdkVersion` (défaut Tauri) |

Le projet Xcode n'est pas versionné : il est régénéré par `tauri ios init` à
partir de cette configuration, et c'est donc elle qui fait foi.

## Développement

```bash
npm install

# Desktop (fenêtre au format mobile)
npm run tauri dev

# Android (nécessite Android Studio / SDK / NDK)
npm run tauri android init   # une seule fois, génère src-tauri/gen/android
npm run tauri android dev

# iOS (nécessite Xcode, sur macOS)
npm run tauri ios init       # une seule fois, génère src-tauri/gen/apple
bash scripts/patch-ios-plugins.sh   # avant un build de production avec Xcode 27
npm run tauri ios dev
```

Le frontend seul peut aussi être lancé dans un navigateur avec `npm run dev` (les appels API utilisent alors `fetch` avec `credentials: "include"` et sont soumis au CORS du serveur).

## Build

```bash
npm run tauri build            # desktop
npm run tauri android build    # APK / AAB
npm run tauri ios build        # IPA
```

## CI/CD (GitHub Actions)

- **`ci.yml`** — sur chaque push/PR : typecheck TypeScript + build du frontend.
- **`mobile-build.yml`** — sur tag `v*` ou déclenchement manuel :
  - **Android** (Ubuntu) : `tauri android init` puis build **APK + AAB** (arm64). Non signés par défaut ; signés si les secrets sont présents.
  - **iOS / iPadOS** (macOS, Xcode 27) : `tauri ios init` puis build **IPA** signé (export `app-store-connect`) si les secrets Apple sont présents ; sinon build non signé (`CODE_SIGNING_ALLOWED=NO`) pour valider la compilation, empaqueté en `.ipa` d'artefact.
  - Sur un tag, les artefacts signés sont attachés à la release GitHub.

Secrets à configurer dans le dépôt pour la signature :

| Plateforme | Secret | Contenu |
|---|---|---|
| Android | `ANDROID_KEYSTORE` | keystore `.jks` encodé en base64 |
| Android | `ANDROID_KEYSTORE_PASSWORD` | mot de passe du keystore |
| Android | `ANDROID_KEY_ALIAS` | alias de la clé |
| Android | `ANDROID_KEY_PASSWORD` | mot de passe de la clé |
| iOS | `ASC_KEY_ID` | Key ID de la clé App Store Connect |
| iOS | `ASC_ISSUER_ID` | Issuer ID de la clé App Store Connect |
| iOS | `ASC_API_KEY` | fichier `.p8` de la clé App Store Connect, en base64 |
| iOS | `APPLE_DEVELOPMENT_TEAM` | identifiant d'équipe Apple (ex. `ABCDE12345`) |
| Android | `GOOGLE_SERVICES_JSON` | `google-services.json` du projet Firebase, en base64 |

L'IPA App Store nécessite un profil de provisionnement de distribution correspondant à l'identifiant `app.joutes.mobile` ; avec la clé App Store Connect, `xcodebuild` le résout ou le crée lui-même (`-allowProvisioningUpdates`).

## Notifications push

L'application enregistre son jeton auprès de l'API dès que la session est
établie, et le retire à la déconnexion — **avant** de fermer la session, sans
quoi la requête part sans cookie et le téléphone continue de recevoir les
notifications du compte quitté.

**Une notification poussée n'est pas affichée par le système quand
l'application est au premier plan** : Android la remet à l'application au lieu
de la montrer. C'est la situation d'un joueur qui attend son appariement,
l'écran du tournoi ouvert — l'alerte n'arrivait alors que dans l'historique.
`presentPush` (`src/lib/push.ts`) la réaffiche donc en notification locale, sur
le canal `joutes-alerts` que `ensurePushChannel` crée au démarrage. Ce canal est
aussi celui que le serveur nomme dans chaque message et que le manifeste déclare
par défaut : les trois chaînes doivent coïncider, faute de quoi Android retombe
sur le canal « Divers » de Firebase, sans bandeau ni son.

**L'écouteur des touchers de notification passe par notre propre commande**
`set_push_click_listener_active` (`src-tauri/src/lib.rs`), et non par l'aide
`onNotificationClicked` du plugin. Celle-ci annonce l'écouteur au natif par une
commande Tauri qui n'est pas `async` : Tauri exécute ces commandes-là sur le fil
principal, où elle attend la réponse de Swift — laquelle commence par remettre
au JavaScript le toucher gardé depuis le lancement, par un `Channel` dont
l'envoi attend ce même fil principal. Les deux s'attendent et l'application iOS
gèle peu après le démarrage, précisément quand elle a été ouverte *depuis* une
notification. Notre commande dit la même chose au natif, mais en `async` :
l'attente quitte le fil principal, qui reste libre de délivrer le toucher.

Le projet natif n'étant pas versionné (`src-tauri/gen/` est recréé à chaque
construction), la configuration Firebase et l'entitlement APNs sont rejoués
après l'`init` par `scripts/setup-android-push.sh` et `scripts/setup-ios-push.sh`,
sur le modèle de l'étape qui réapplique l'icône.

Deux choses ne peuvent pas être automatisées et se font une fois pour toutes :
la capacité **Push Notifications** sur l'App ID `app.joutes.mobile` dans le
portail Apple Developer, et la clé APNs `.p8` — **distincte** de la clé App
Store Connect ci-dessus, ce sont deux `.p8` de nature différente. Le reste est
documenté dans `docs/PUSH_NOTIFICATIONS.md` du dépôt `joutes-app`.
