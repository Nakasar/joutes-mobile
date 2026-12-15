import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { listGames } from "../api/games";
import {
  LIBRARY_SORTS,
  RESOURCE_KINDS,
  listLibraryCollections,
  searchLibrary,
  type LibraryResource,
  type LibrarySort,
  type ResourceKind,
} from "../api/library";
import { BackHeader } from "../components/BackHeader";
import { LibraryResourceRow } from "../components/LibraryResourceRow";
import { ChevronIcon, LayersIcon, SearchIcon, UsersIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { useApi } from "../hooks/useApi";
import { useSearchParamState } from "../hooks/useSearchParamState";
import { useAuth } from "../store/auth";

const PAGE_SIZE = 20;
const VIEWS = ["resources", "collections"] as const;
const ALL = "all";

/**
 * La librairie : les ressources partagées par la communauté (scénarios maison,
 * aides de jeu, guides…) et les collections thématiques. Les decks gardent
 * leur écran, atteint par un lien en tête.
 */
export function LibraryScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [view, setView] = useSearchParamState("vue", VIEWS, "resources");
  const sorts = LIBRARY_SORTS.filter((sort) => sort !== "favorites" || Boolean(user));
  const [sort, setSort] = useSearchParamState<LibrarySort>("sort", sorts, "popular");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  // `?gameId=` : ouverte depuis l'écran d'un jeu, la librairie part filtrée sur lui.
  const [initialParams] = useSearchParams();
  const [gameId, setGameId] = useState(() => initialParams.get("gameId") || ALL);
  const [kind, setKind] = useState<ResourceKind | typeof ALL>(ALL);
  const [page, setPage] = useState(1);
  const [resources, setResources] = useState<LibraryResource[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  const games = useApi(() => listGames(), []);
  const collections = useApi(
    () => (view === "collections" ? listLibraryCollections(search || undefined) : Promise.resolve(null)),
    [view, search],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // En changeant de vue, on repart de la première page : sans quoi la page en
  // cours serait ajoutée une seconde fois à la liste au retour sur « Ressources ».
  useEffect(() => {
    setPage(1);
    setResources([]);
  }, [view]);

  const requestId = useRef(0);
  useEffect(() => {
    if (view !== "resources") return;
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    searchLibrary({
      q: search || undefined,
      gameId: gameId === ALL ? undefined : gameId,
      kind: kind === ALL ? undefined : kind,
      sort,
      page,
      limit: PAGE_SIZE,
    })
      .then((data) => {
        if (id !== requestId.current) return;
        setResources((previous) => (page === 1 ? data.resources : [...previous, ...data.resources]));
        setTotalPages(data.totalPages || 1);
      })
      .catch((err: unknown) => {
        if (id !== requestId.current) return;
        setError(err instanceof Error ? err.message : t("common.error"));
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
  }, [view, search, gameId, kind, sort, page, retry, t]);

  return (
    <div className="screen">
      <BackHeader title={t("library.title")} />

      <Link to="/decks/library" className="list-row list-row--link" style={{ marginBottom: 12 }}>
        <span className="list-row__icon" style={{ background: "var(--chip)" }}>
          <LayersIcon size={20} style={{ color: "var(--primary)" }} />
        </span>
        <div className="list-row__body">
          <p className="list-row__title">{t("library.decks")}</p>
        </div>
        <span className="chevron">
          <ChevronIcon size={18} />
        </span>
      </Link>

      <div className="segmented" style={{ marginBottom: 12 }}>
        {VIEWS.map((key) => (
          <button
            key={key}
            className={`segmented__item${view === key ? " segmented__item--active" : ""}`}
            onClick={() => setView(key)}
          >
            {t(`library.views.${key}`)}
          </button>
        ))}
      </div>

      <div className="search-field" style={{ marginBottom: 12 }}>
        <SearchIcon size={18} />
        <input
          type="search"
          value={searchInput}
          placeholder={t("library.searchPlaceholder")}
          onChange={(e) => setSearchInput(e.currentTarget.value)}
        />
      </div>

      {view === "resources" ? (
        <>
          <div className="segmented" style={{ marginBottom: 12 }}>
            {sorts.map((key) => (
              <button
                key={key}
                className={`segmented__item${sort === key ? " segmented__item--active" : ""}`}
                onClick={() => {
                  setSort(key);
                  setPage(1);
                }}
              >
                {t(`library.sorts.${key}`)}
              </button>
            ))}
          </div>

          <div className="deck-facets">
            <label className="field">
              <span className="field__label">{t("library.kind")}</span>
              <select
                value={kind}
                onChange={(e) => {
                  setKind(e.currentTarget.value as ResourceKind | typeof ALL);
                  setPage(1);
                }}
              >
                <option value={ALL}>{t("library.allKinds")}</option>
                {RESOURCE_KINDS.map((value) => (
                  <option key={value} value={value}>
                    {t(`library.kinds.${value}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field__label">{t("decks.facets.game")}</span>
              <select
                value={gameId}
                onChange={(e) => {
                  setGameId(e.currentTarget.value);
                  setPage(1);
                }}
              >
                <option value={ALL}>{t("decks.facets.allGames")}</option>
                {(games.data ?? []).map((game) => (
                  <option key={game._id} value={game._id}>
                    {game.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {resources.map((resource) => (
            <LibraryResourceRow key={resource.id} resource={resource} />
          ))}

          <StatusView
            loading={loading}
            error={error}
            onRetry={() => setRetry((r) => r + 1)}
            empty={!loading && !error && resources.length === 0 ? t("library.empty") : undefined}
          />

          {!loading && !error && page < totalPages && (
            <button className="btn btn--grad load-more" onClick={() => setPage((p) => p + 1)}>
              {t("decks.loadMore")}
            </button>
          )}
        </>
      ) : (
        <>
          {(collections.data?.collections ?? []).map((collection) => (
            <Link key={collection.id} to={`/library/collections/${collection.id}`} className="list-row list-row--link">
              <span className="list-row__icon" style={{ background: "var(--chip)" }}>
                <UsersIcon size={20} style={{ color: "var(--primary)" }} />
              </span>
              <div className="list-row__body">
                <p className="list-row__title">{collection.title}</p>
                <p className="list-row__sub">
                  {[
                    collection.owner ? t("library.by", { name: collection.owner.name }) : null,
                    t("library.items", { count: collection.itemCount ?? collection.items.length }),
                    t("library.followers", { count: collection.followers }),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <span className="chevron">
                <ChevronIcon size={18} />
              </span>
            </Link>
          ))}
          <StatusView
            loading={collections.loading}
            error={collections.error}
            onRetry={collections.reload}
            empty={
              collections.data && collections.data.collections.length === 0
                ? t("library.emptyCollections")
                : undefined
            }
          />
        </>
      )}
    </div>
  );
}
