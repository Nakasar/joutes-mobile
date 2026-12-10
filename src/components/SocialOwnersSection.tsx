import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  getSocialOwnership,
  requestLoan,
  type OwnershipTarget,
} from "../api/loans";
import type { SocialOwner } from "../api/types";
import { PersonAvatar } from "./LendSheet";
import { UsersIcon } from "./icons";

function formatPrice(owner: SocialOwner): string | null {
  if (owner.forSale?.price === undefined) return null;
  return `${owner.forSale.price} ${owner.forSale.currency ?? "EUR"}`;
}

/**
 * « Chez mes amis et groupes » : qui possède cette carte ou ce produit parmi
 * ses amis, les membres de ses groupes et les collections de groupe, et ce
 * qu'on peut faire — demander à emprunter, voir une annonce. Rien ne
 * s'affiche quand personne n'en a.
 */
export function SocialOwnersSection(props: { target: OwnershipTarget; gameSlug: string }) {
  // Une autre carte ou un autre produit repart d'un état vierge : ni les
  // propriétaires ni le « Demande envoyée » du précédent ne restent affichés.
  return <SocialOwners key={JSON.stringify(props.target)} {...props} />;
}

function SocialOwners({
  target,
  gameSlug,
}: {
  target: OwnershipTarget;
  gameSlug: string;
}) {
  const { t } = useTranslation();
  const [owners, setOwners] = useState<SocialOwner[] | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [until, setUntil] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  const key = JSON.stringify(target);
  const load = useCallback(() => {
    let cancelled = false;
    getSocialOwnership(target)
      .then((data) => {
        if (!cancelled) setOwners(data.owners);
      })
      .catch(() => {
        if (!cancelled) setOwners([]);
      });
    return () => {
      cancelled = true;
    };
    // `target` est relu par sa forme sérialisée : un objet recréé à chaque
    // rendu du parent ne relance pas la requête.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => load(), [load]);

  if (!owners || owners.length === 0) return null;

  const saleLabel = (owner: SocialOwner) => {
    const price = formatPrice(owner);
    return price ? t("loans.forSalePrice", { price }) : t("loans.forSale");
  };
  const copies = owners.reduce((sum, owner) => sum + owner.copies, 0);
  const fallbackItemId = target.itemType === "card" ? target.cardId : target.productId;

  function send(owner: SocialOwner) {
    setSending(true);
    setError(null);
    requestLoan({
      ownerId: owner.id,
      itemType: target.itemType,
      itemId: owner.itemId ?? fallbackItemId,
      gameSlug,
      ...(until ? { wantedUntil: until } : {}),
      ...(message.trim() ? { message: message.trim() } : {}),
    })
      .then(() => {
        setSent(owner.name);
        setAsking(null);
        setUntil("");
        setMessage("");
        load();
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : t("loans.errors.request"));
      })
      .finally(() => setSending(false));
  }

  return (
    <section className="product-section">
      <h3 className="product-section__title">
        <UsersIcon size={16} /> {t("loans.socialTitle")}{" "}
        <span className="muted">
          {t("loans.copies", { count: copies })}
          {target.itemType === "product" && target.anyLanguage
            ? ` · ${t("loans.anyLanguage")}`
            : ""}
        </span>
      </h3>
      {sent && <p className="muted">{t("loans.requestSent", { name: sent })}</p>}
      {owners.map((owner) => (
        <div key={`${owner.kind}:${owner.id}`}>
          <div className="list-row" style={{ flexWrap: "wrap" }}>
            {owner.kind === "user" ? (
              <PersonAvatar id={owner.id} name={owner.name} avatar={owner.avatar} />
            ) : (
              <span className="list-row__icon" style={{ background: "var(--chip)" }}>
                <UsersIcon size={16} />
              </span>
            )}
            <div className="list-row__body">
              <p className="list-row__title">
                {owner.name}
                <span className="muted">
                  {" · "}
                  {owner.kind === "playGroup"
                    ? t("loans.groupCollection")
                    : owner.relation === "friend"
                      ? t("loans.friend")
                      : t("loans.memberOf", { groups: (owner.groups ?? []).join(", ") })}
                </span>
              </p>
              <p className="list-row__sub">
                {[
                  owner.languages?.join(" + "),
                  t("loans.copies", { count: owner.copies }),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <div className="copy-badges">
                {owner.available > 0 ? (
                  <span className="chip chip--accent">{t("loans.available")}</span>
                ) : owner.lentTo ? (
                  <span className="chip">{t("loans.lentToShort", { name: owner.lentTo })}</span>
                ) : null}
                {owner.forSale &&
                  (owner.kind === "playGroup" ? (
                    <Link to={`/social/groups/${owner.id}/sell-list`} className="chip">
                      {saleLabel(owner)}
                    </Link>
                  ) : (
                    <span className="chip">{saleLabel(owner)}</span>
                  ))}
              </div>
            </div>
            {owner.kind === "user" && owner.available > 0 && (
              <div className="list-row__actions">
                {owner.requested ? (
                  <span className="chip">{t("loans.requested")}</span>
                ) : (
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => {
                      // Chaque formulaire de demande part vide, sans l'erreur d'un autre.
                      setAsking((current) => (current === owner.id ? null : owner.id));
                      setError(null);
                      setUntil("");
                      setMessage("");
                    }}
                  >
                    {t("loans.askToBorrow")}
                  </button>
                )}
              </div>
            )}
          </div>
          {asking === owner.id && (
            <div className="product-form">
              <label className="field">
                <span className="field__label">{t("loans.wantedUntil")}</span>
                <input type="date" value={until} onChange={(e) => setUntil(e.currentTarget.value)} />
              </label>
              <label className="field">
                <span className="field__label">{t("loans.message")}</span>
                <input
                  type="text"
                  value={message}
                  maxLength={300}
                  placeholder={t("loans.messagePlaceholder")}
                  onChange={(e) => setMessage(e.currentTarget.value)}
                />
              </label>
              {error && <p className="form-error">{error}</p>}
              <button
                type="button"
                className="btn btn--grad btn--block"
                disabled={sending}
                onClick={() => send(owner)}
              >
                {sending ? t("common.saving") : t("loans.sendRequest")}
              </button>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
