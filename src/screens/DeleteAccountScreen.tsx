import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { deleteMyAccount } from "../api/profile";
import { BackHeader } from "../components/BackHeader";
import { forgetPerson } from "../lib/forget-person";
import { useAuth } from "../store/auth";

const SECTIONS = [
  ["erased", ["identity", "content", "messages", "events"]],
  ["kept", ["tournaments", "comments", "groups", "lairs"]],
  ["before", ["patreon", "tournaments", "export", "final"]],
] as const;

/**
 * Supprimer son compte sans quitter l'app, comme l'exigent l'App Store et
 * Google Play. Mêmes textes et même route que `/account/delete` sur le site ;
 * un mot à écrire tient lieu de confirmation, car rien ne se rattrape.
 */
export function DeleteAccountScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { ready, user, signOut } = useAuth();
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Une coupure ou une panne du serveur ne dit pas si la suppression a abouti.
  const [uncertain, setUncertain] = useState(false);
  const word = t("deleteAccount.form.word");
  const matches = typed.trim().toUpperCase() === word;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!matches || pending) return;
    setPending(true);
    setError(null);
    try {
      await deleteMyAccount();
    } catch (err: unknown) {
      setPending(false);
      const status = err instanceof ApiError ? err.status : 0;
      if (status === 403) setError(t("deleteAccount.form.admin"));
      else if (status === 401) setError(t(uncertain ? "deleteAccount.form.maybeDone" : "deleteAccount.form.expired"));
      else {
        setUncertain(true);
        setError(t("deleteAccount.form.failed"));
      }
      return;
    }
    // La session n'existe plus côté serveur : il reste à vider l'appareil.
    forgetPerson();
    await signOut();
    navigate("/", { replace: true });
  }

  return (
    <div className="screen settings-screen">
      <BackHeader title={t("deleteAccount.title")} />
      <p className="delete-account__intro">{t("deleteAccount.intro")}</p>
      {SECTIONS.map(([section, items]) => (
        <section key={section} className="delete-account__section">
          <h2>{t(`deleteAccount.${section}.title`)}</h2>
          <ul>
            {items.map((item) => (
              <li key={item}>{t(`deleteAccount.${section}.${item}`)}</li>
            ))}
          </ul>
        </section>
      ))}
      {/* Hors du formulaire : une session expirée le retire, et l'explication doit rester. */}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {ready && !user && (
        <div className="delete-account__form">
          {!error && <p>{t("deleteAccount.signedOut")}</p>}
          <Link to="/login" className="btn btn--grad btn--block">
            {t("deleteAccount.signIn")}
          </Link>
        </div>
      )}
      {user && (
        <form className="delete-account__form" onSubmit={(event) => void submit(event)}>
          {user.email && <p>{t("deleteAccount.form.account", { email: user.email })}</p>}
          <label htmlFor="delete-account-confirm">{t("deleteAccount.form.label", { word })}</label>
          <input
            id="delete-account-confirm"
            value={typed}
            autoComplete="off"
            autoCapitalize="characters"
            disabled={pending}
            onChange={(event) => setTyped(event.currentTarget.value)}
          />
          <button type="submit" className="btn btn--danger" disabled={!matches || pending}>
            {pending ? t("deleteAccount.form.pending") : t("deleteAccount.form.submit")}
          </button>
        </form>
      )}
    </div>
  );
}
