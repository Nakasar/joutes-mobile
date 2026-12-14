import { useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getLibraryCollection } from "../api/library";
import { BackHeader } from "../components/BackHeader";
import { LibraryResourceRow } from "../components/LibraryResourceRow";
import { BoxIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { useApi } from "../hooks/useApi";
import { UserMarkdown } from "../components/UserMarkdown";

/** Une collection thématique : ressources et produits, dans l'ordre choisi, avec leurs notes. */
export function LibraryCollectionScreen() {
  const { t } = useTranslation();
  const { collectionId = "" } = useParams();
  // Une collection « par lien » s'ouvre avec la clé de son adresse de partage.
  const shareKey = useSearchParams()[0].get("k") ?? undefined;
  const { data, loading, error, reload } = useApi(() => getLibraryCollection(collectionId, shareKey), [collectionId, shareKey]);
  const collection = data?.collection;

  return (
    <div className="screen">
      <BackHeader title={collection?.title ?? t("library.views.collections")} />
      {collection ? (
        <>
          <p className="muted" style={{ marginBottom: 8 }}>
            {[
              collection.owner ? t("library.by", { name: collection.owner.name }) : null,
              t("library.followers", { count: collection.followers }),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {collection.description && <div style={{ marginBottom: 12 }}><UserMarkdown headings={false}>{collection.description}</UserMarkdown></div>}
          {(collection.entries ?? []).map((entry, index) => (
            <div key={index} style={{ marginBottom: 8 }}>
              {entry.type === "resource" && entry.resource ? (
                <LibraryResourceRow resource={entry.resource} />
              ) : entry.product ? (
                <div className="list-row">
                  <span className="list-row__icon" style={{ background: "var(--chip)" }}>
                    <BoxIcon size={20} style={{ color: "var(--primary)" }} />
                  </span>
                  <div className="list-row__body">
                    <p className="list-row__title">{entry.product.name}</p>
                    <p className="list-row__sub">{entry.product.gameName ?? ""}</p>
                  </div>
                </div>
              ) : null}
              {entry.note && <p className="muted" style={{ margin: "4px 12px" }}>{entry.note}</p>}
            </div>
          ))}
          {(collection.entries ?? []).length === 0 && <p className="status muted">{t("library.emptyCollection")}</p>}
        </>
      ) : (
        <StatusView loading={loading} error={error} onRetry={reload} />
      )}
    </div>
  );
}
