import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { listGames } from "../api/games";
import {
  acceptPlayGroupInvitation,
  listMyPlayGroupInvitations,
  listPlayGroups,
} from "../api/play-groups";
import { CreatePlayGroupSheet } from "../components/CreatePlayGroupSheet";
import {
  acceptFriendRequest,
  declineFriendRequest,
  listFriendRequests,
  listFriends,
} from "../api/social";
import type { FriendRequest, PlayGroup, PublicUser } from "../api/types";
import { AddFriendSheet } from "../components/AddFriendSheet";
import { GroupEscu } from "../components/GroupEscu";
import { LairsList } from "../components/LairsList";
import { Movement } from "../components/Movement";
import {
  CheckIcon,
  ChevronIcon,
  PinIcon,
  RepeatIcon,
  ScrollIcon,
  SwordsIcon,
  PlusIcon,
  UserPlusIcon,
  UsersIcon,
  XIcon,
} from "../components/icons";
import { StatusView } from "../components/StatusView";
import { useApi } from "../hooks/useApi";
import { useSearchParamState } from "../hooks/useSearchParamState";
import { colorFor, initialOf, initialsOf, tintStyle } from "../lib/game-visuals";
import { readPlayGroupAccent } from "../lib/play-group-theme";
import { userProfilePath } from "../lib/user-tag";
import { useAuth } from "../store/auth";

const TABS = ["amis", "groups", "lairs"] as const;
type Tab = (typeof TABS)[number];

function friendName(u: PublicUser, fallback: string): string {
  return u.displayName || u.username || fallback;
}
function friendTag(u: PublicUser): string {
  if (u.username) return `@${u.username}`;
  if (u.discriminator) return `#${u.discriminator}`;
  return "";
}

/**
 * L'entrée du registre, en tête de l'onglet Amis.
 *
 * C'est là qu'on va chercher les gens qu'on n'a pas encore, donc là qu'elle se
 * pose — plutôt que d'occuper une sixième place dans la barre du bas. Au-dessus
 * du portillon : le registre est public, et se le voir refuser serait absurde.
 */
function RegistryLink() {
  const { t } = useTranslation();
  return (
    <Link to="/players" className="list-row list-row--link">
      <span className="list-row__icon" style={{ background: "var(--chip)" }}>
        <UsersIcon size={18} />
      </span>
      <div className="list-row__body">
        <p className="list-row__title">{t("players.title")}</p>
        <p className="list-row__sub">{t("players.entrySub")}</p>
      </div>
      <span className="chevron">
        <ChevronIcon size={18} />
      </span>
    </Link>
  );
}

function AuthGate() {
  const { t } = useTranslation();
  return (
    <div className="card gate">
      <h2 className="gate__title">{t("common.loginRequiredTitle")}</h2>
      <p className="gate__text">{t("social.gateText")}</p>
      <Link to="/login" className="btn btn--grad btn--block">
        {t("common.signIn")}
      </Link>
    </div>
  );
}

/** Une demande d'ami reçue, avec de quoi l'accepter ou la refuser sur place. */
function FriendRequestRow({ request, onDone }: { request: FriendRequest; onDone: () => void }) {
  const { t } = useTranslation();
  const [pending, setPending] = useState<"accept" | "decline" | null>(null);
  const [error, setError] = useState(false);
  const requester = request.requester;
  const name = requester ? friendName(requester, t("social.friendDefault")) : t("social.friendDefault");

  function run(kind: "accept" | "decline") {
    if (pending) return;
    setPending(kind);
    setError(false);
    (kind === "accept" ? acceptFriendRequest(request.id) : declineFriendRequest(request.id))
      .then(onDone)
      .catch(() => setError(true))
      .finally(() => setPending(null));
  }

  return (
    <div className="friend-row friend-row--request">
      <div className="friend-row__avatar">
        {requester?.avatar ? (
          <img src={requester.avatar} alt="" className="avatar avatar--sm" loading="lazy" />
        ) : (
          <span className="avatar avatar--sm" style={tintStyle(colorFor(requester?.id ?? request.id))}>
            {initialOf(name)}
          </span>
        )}
      </div>
      <div className="friend-row__body">
        <p className="friend-row__name">{name}</p>
        <p className="friend-row__sub">
          {error ? t("social.requests.error") : requester ? friendTag(requester) : ""}
        </p>
      </div>
      <div className="friend-row__actions">
        <button
          type="button"
          className="icon-button icon-button--primary"
          onClick={() => run("accept")}
          disabled={pending !== null}
          aria-label={t("social.requests.accept", { name })}
        >
          <CheckIcon size={18} />
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => run("decline")}
          disabled={pending !== null}
          aria-label={t("social.requests.decline", { name })}
        >
          <XIcon size={18} />
        </button>
      </div>
    </div>
  );
}

function FriendsTab({ refreshKey }: { refreshKey: number }) {
  const { t } = useTranslation();
  const friends = useApi(() => listFriends(), [refreshKey]);
  const requests = useApi(() => listFriendRequests(), [refreshKey]);
  const reqCount = requests.data?.length ?? 0;

  function reloadAll() {
    requests.reload();
    friends.reload();
  }

  return (
    <>
      {reqCount > 0 && (
        <>
          <div className="request-banner">
            <span className="request-banner__count">{reqCount}</span>
            <div className="request-banner__body">
              <p className="request-banner__title">{t("social.requestsTitle")}</p>
              <p className="request-banner__sub">
                {t("social.requestsSub", { count: reqCount })}
              </p>
            </div>
          </div>
          {requests.data?.map((request) => (
            <FriendRequestRow key={request.id} request={request} onDone={reloadAll} />
          ))}
        </>
      )}

      <p className="section-label">
        {t("social.myFriends", { count: friends.data?.length ?? 0 })}
      </p>
      <StatusView
        loading={friends.loading}
        error={friends.error}
        onRetry={friends.reload}
        empty={
          friends.data && friends.data.length === 0
            ? t("social.friendsEmpty")
            : undefined
        }
      />
      {friends.data?.map((friend) => {
        const color = colorFor(friend.id);
        return (
          <Link
            key={friend.id}
            to={userProfilePath(friend)}
            className="friend-row"
          >
            <div className="friend-row__avatar">
              {friend.avatar ? (
                <img
                  src={friend.avatar}
                  alt=""
                  className="avatar avatar--sm"
                  loading="lazy"
                />
              ) : (
                <span className="avatar avatar--sm" style={tintStyle(color)}>
                  {initialOf(friendName(friend, t("social.friendDefault")))}
                </span>
              )}
            </div>
            <div className="friend-row__body">
              <p className="friend-row__name">
                {friendName(friend, t("social.friendDefault"))}
              </p>
              <p className="friend-row__sub">{friendTag(friend)}</p>
            </div>
            <span className="chevron">
              <ChevronIcon size={18} />
            </span>
          </Link>
        );
      })}
    </>
  );
}

/** Le serveur sert `memberCount` à tout le monde et `members` aux seuls
 *  membres : lire la liste seule rendait zéro dès qu'elle manquait. */
function membersCount(group: PlayGroup): number {
  return group.memberCount ?? group.members?.length ?? 0;
}

/**
 * Un groupe dont je suis membre, au rôle d'armes.
 *
 * Même entrée que sur l'exploration — écu, nom en héraldique, devise, rythme,
 * jeux, comptes — parce que c'est le même objet : un groupe se lit de la même
 * façon qu'on le découvre ou qu'on y soit déjà. Ce qui change tient à ce que
 * chaque route sert : l'exploration donne le dernier fait d'armes et le bouton
 * « Suivre », `GET /play-groups` donne mon rôle et me mène à l'Établi.
 *
 * `ExploreGroup` arrive aplati par le serveur ; `PlayGroup` est imbriqué et
 * tout-optionnel. D'où la lecture sous `options.theme`, les initiales dérivées
 * du nom, et les noms de jeux rapprochés depuis le catalogue — le groupe n'en
 * porte que les identifiants.
 */
function GroupRollEntry({ group, gameNames }: { group: PlayGroup; gameNames: string[] }) {
  const { t } = useTranslation();

  const accent = readPlayGroupAccent(group);
  const theme = group.options?.theme;
  const rhythm = group.options?.rhythm;
  const live = group.options?.lives?.[0];

  return (
    <article className="roll-entry play-group-theme" style={accent.style}>
      <GroupEscu
        initials={initialsOf(group.name)}
        logo={theme?.logo}
        accentColor={theme?.accentColor}
        live={Boolean(live)}
        liveLabel={t("social.explore.live")}
        size="lg"
      />

      <div className="roll-entry__body">
        <h3 className="roll-entry__name">
          <Link to={`/social/groups/${group.id}`}>{group.name}</Link>

          {/* Mon rôle plutôt que la visibilité : sur ce rôle-ci, tous les
              groupes sont les miens — ce qui les distingue est ce que j'y
              suis. Le sceau garde la forme de celui du privé. */}
          {group.role && (
            <span className="roll-entry__seal">
              {t(`social.groupDetail.role.${group.role}`)}
            </span>
          )}
        </h3>

        {theme?.tagline && <p className="roll-entry__tagline">{theme.tagline}</p>}

        {/* Le cri ne dit que le direct : `GET /play-groups` ne sert pas de
            dernier fait d'armes, et « pas de nouvelle depuis un moment » sur
            chacun de ses propres groupes serait un reproche, pas une
            information. Muet, la ligne disparaît. */}
        {live && (
          <p className="roll-entry__cry roll-entry__cry--live">
            <span className="live-dot" aria-hidden />
            {t("social.explore.entry.liveCryPlain", { streamer: live.streamer })}
          </p>
        )}

        {(rhythm?.label || rhythm?.defaultPlace?.label) && (
          <div className="roll-entry__meta">
            {rhythm?.label && (
              <span>
                <RepeatIcon size={13} />
                {rhythm.label}
              </span>
            )}
            {rhythm?.defaultPlace?.label && (
              <span>
                <PinIcon size={13} />
                {rhythm.defaultPlace.label}
              </span>
            )}
          </div>
        )}

        {gameNames.length > 0 && (
          <p className="roll-entry__games">{gameNames.slice(0, 3).join(" · ")}</p>
        )}
      </div>

      <div className="roll-entry__foot">
        <div className="roll-entry__tally">
          <span>
            <b>{membersCount(group)}</b>
            {t("social.explore.entry.members", { count: membersCount(group) })}
          </span>
          {typeof group.followerCount === "number" && (
            <span>
              <b>{group.followerCount}</b>
              {t("social.explore.entry.followers", { count: group.followerCount })}
            </span>
          )}
        </div>

        <div className="roll-entry__actions">
          {/* L'Établi, et non la vitrine : d'un groupe dont on est membre, on
              vient ouvrir ce qui s'y passe, pas la page qu'en voient les
              autres. */}
          <Link to={`/social/groups/${group.id}`} className="roll-btn roll-btn--bare">
            {t("social.explore.entry.enter")}
          </Link>
        </div>
      </div>
    </article>
  );
}

function GroupsTab() {
  const { t } = useTranslation();
  const groups = useApi(() => listPlayGroups());
  const invitations = useApi(() => listMyPlayGroupInvitations());
  const [creating, setCreating] = useState(false);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);

  async function accept(invitationId: string) {
    setAccepting(invitationId);
    setInviteError(null);
    try {
      await acceptPlayGroupInvitation(invitationId);
      invitations.reload();
      groups.reload();
    } catch (err: unknown) {
      setInviteError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setAccepting(null);
    }
  }
  const games = useApi(() => listGames());
  const gameName = useMemo(() => {
    const map = new Map<string, string>();
    for (const game of games.data ?? []) map.set(game._id, game.name);
    return map;
  }, [games.data]);

  return (
    <>
      {/* `.roll` porte l'or : `--or`, `--or-text` et `--or-faint` n'existent
          que dans ce scope, et sans lui les filets d'une entrée disparaissent
          — une variable indéfinie invalide la déclaration qui la lit. La porte
          y entre aussi : elle emprunte le même filet. */}
      <div className="roll">
        {/* L'onglet ne montre que ses propres groupes ; le rôle d'armes, où
            l'on en découvre d'autres, s'ouvre au-dessus. Sa porte n'est pas
            une entrée — pas d'écu, pas de comptes — mais elle est du même
            écran, et prend donc le filet et la petite capitale du rôle. */}
        <Link to="/social/groups/explore" className="roll-door">
          <SwordsIcon size={17} />
          <span className="roll-door__text">
            <span className="roll-door__title">{t("social.explore.title")}</span>
            <span className="roll-door__sub">{t("social.explore.entrySub")}</span>
          </span>
          <span className="roll-door__go" aria-hidden>
            <ChevronIcon size={16} />
          </span>
        </Link>
        {/* Les campagnes de jeu de rôle se jouent avec les mêmes gens : entre
            amis ou dans un groupe. Leur porte est donc ici, sous celle du rôle. */}
        <Link to="/campaigns" className="roll-door">
          <ScrollIcon size={17} />
          <span className="roll-door__text">
            <span className="roll-door__title">{t("campaigns.title")}</span>
            <span className="roll-door__sub">{t("campaigns.subtitle")}</span>
          </span>
          <span className="roll-door__go" aria-hidden>
            <ChevronIcon size={16} />
          </span>
        </Link>

        {(invitations.data?.length ?? 0) > 0 && (
          <section className="card group-invitations">
            <p className="section-label" style={{ marginTop: 0 }}>
              {t("groupManage.invitations.title", { count: invitations.data?.length ?? 0 })}
            </p>
            {invitations.data?.map((invitation) => (
              <div key={invitation.id} className="group-invitations__row">
                <span className="group-invitations__name">{invitation.playGroupName}</span>
                <button
                  type="button"
                  className="btn btn--grad"
                  disabled={accepting !== null}
                  onClick={() => void accept(invitation.id)}
                >
                  {accepting === invitation.id ? t("common.saving") : t("groupManage.invitations.accept")}
                </button>
              </div>
            ))}
            {inviteError && <p className="form-error">{inviteError}</p>}
          </section>
        )}

        <Movement
          section
          title={t("social.myGroups")}
          aside={groups.data ? String(groups.data.length) : undefined}
        />

        <StatusView
          loading={groups.loading}
          error={groups.error}
          onRetry={groups.reload}
          empty={
            groups.data && groups.data.length === 0
              ? t("social.groupsEmpty")
              : undefined
          }
        />

        {groups.data?.map((group) => (
          <GroupRollEntry
            key={group.id}
            group={group}
            gameNames={(group.enabledGameIds ?? [])
              .map((id) => gameName.get(id))
              .filter((name): name is string => Boolean(name))}
          />
        ))}

        <button
          type="button"
          className="btn btn--outline btn--block"
          style={{ marginTop: 12 }}
          onClick={() => setCreating(true)}
        >
          <PlusIcon size={16} />
          {t("groupManage.create.action")}
        </button>
      </div>
      {creating && <CreatePlayGroupSheet onClose={() => setCreating(false)} />}
    </>
  );
}

/**
 * L'annuaire, servi ici même.
 *
 * L'onglet ouvrait sur un lien vers `/lairs`, suivi d'une liste amputée : une
 * trentaine de lieux, sans recherche, sans filtre, sans le partage ouvert /
 * fermé. On y cherchait une boutique et il fallait d'abord comprendre qu'il
 * fallait cliquer ailleurs pour chercher. C'est le même écran, il est donc
 * rendu tel quel.
 *
 * Ce qui se perd au passage : `listLairs()` était mis en cache sous
 * `social:lairs` et rouvrait l'onglet hors ligne, là où `searchLairs()` de
 * l'annuaire n'a pas de cache. C'est le prix de l'écran unique, et il se
 * rembourse en donnant un cache à la recherche plutôt qu'en gardant deux vues.
 */
function LairsTab() {
  return <LairsList />;
}

export function SocialScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useSearchParamState<Tab>("tab", TABS, "amis");
  const [adding, setAdding] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="screen">
      <div className="screen-head">
        <div className="screen-head__titles">
          <h1 className="screen-title">{t("social.title")}</h1>
        </div>
        <div className="head-actions">
          <button
            className="icon-button icon-button--primary"
            aria-label={t("social.addFriend")}
            onClick={() => (isAuthenticated ? setAdding(true) : navigate("/players"))}
          >
            <UserPlusIcon size={20} />
          </button>
        </div>
      </div>

      <div className="segmented" style={{ marginBottom: 16 }}>
        <button
          className={`segmented__item${tab === "amis" ? " segmented__item--active" : ""}`}
          onClick={() => setTab("amis")}
        >
          {t("social.tabFriends")}
        </button>
        <button
          className={`segmented__item${tab === "groups" ? " segmented__item--active" : ""}`}
          onClick={() => setTab("groups")}
        >
          {t("social.tabGroups")}
        </button>
        <button
          className={`segmented__item${tab === "lairs" ? " segmented__item--active" : ""}`}
          onClick={() => setTab("lairs")}
        >
          {t("social.tabLairs")}
        </button>
      </div>

      {tab === "amis" && <RegistryLink />}
      {tab === "amis" && (isAuthenticated ? <FriendsTab refreshKey={refreshKey} /> : <AuthGate />)}
      {tab === "groups" && (isAuthenticated ? <GroupsTab /> : <AuthGate />)}
      {tab === "lairs" && <LairsTab />}

      {adding && (
        <AddFriendSheet
          onClose={() => setAdding(false)}
          onAdded={() => {
            setTab("amis");
            setRefreshKey((key) => key + 1);
          }}
        />
      )}
    </div>
  );
}
