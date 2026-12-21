import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { deleteMyAccount } from "../api/profile";
import { BackHeader } from "../components/BackHeader";
import { useAuth } from "../store/auth";

const SECTIONS = [
  ["erased", ["identity", "content", "messages", "events"]],
  ["kept", ["tournaments", "comments", "groups", "lairs"]],
  ["before", ["patreon", "export", "final"]],
] as const;

/**
 * Supprimer son compte sans quitter l'app, comme l'exigent l'App Store et
 * Google Play. Mêmes textes et même route que `/account/delete` sur le site ;
 * un mot à écrire tient lieu de confirmation, car rien ne se rattrape.
 */
export function DeleteAccountScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
      setError(t(err instanceof ApiError && err.status === 403 ? "deleteAccount.form.admin" : "deleteAccount.form.failed"));
      return;
    }
    // La session n'existe plus côté serveur : il reste à vider l'appareil.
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
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn--danger" disabled={!matches || pending}>
            {pending ? t("deleteAccount.form.pending") : t("deleteAccount.form.submit")}
          </button>
        </form>
      )}
    </div>
  );
}
