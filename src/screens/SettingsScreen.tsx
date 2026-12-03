import { Link } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import { config } from "../config";
import { BackHeader } from "../components/BackHeader";
import { CachedImage } from "../components/CachedImage";
import { OfflineSection } from "../components/OfflineSection";
import {
  LANGUAGE_LABELS,
  SUPPORTED_LANGUAGES,
  type Language,
} from "../i18n";
import { colorFor, tintStyle } from "../lib/game-visuals";
import { userLabel, userProfilePath } from "../lib/user-tag";
import { useAuth } from "../store/auth";

function LanguageSection() {
  const { t, i18n } = useTranslation();
  const active = (i18n.resolvedLanguage ?? i18n.language) as Language;

  return (
    <section className="card">
      <h2 className="card__title">{t("settings.language")}</h2>
      <div className="lang-options">
        {SUPPORTED_LANGUAGES.map((lang) => (
          <button
            key={lang}
            className={`lang-option${lang === active ? " lang-option--active" : ""}`}
            onClick={() => void i18n.changeLanguage(lang)}
            aria-pressed={lang === active}
          >
            {LANGUAGE_LABELS[lang]}
          </button>
        ))}
      </div>
    </section>
  );
}

export function SettingsScreen() {
  const { t } = useTranslation();
  const { user, isAuthenticated, signOut } = useAuth();

  return (
    <div className="screen">
      <BackHeader title={t("settings.title")} />
      <section className="card">
        <h2 className="card__title">{t("settings.account")}</h2>
        {isAuthenticated ? (
          <>
            <div className="settings-head">
              <CachedImage
                src={user?.avatar}
                alt=""
                className="avatar avatar--lg"
                fallback={
                  <span className="avatar avatar--lg" style={tintStyle(colorFor(user?.id ?? ""))}>
                    {(user?.displayName ?? user?.name ?? user?.username ?? "?").slice(0, 1).toUpperCase()}
                  </span>
                }
              />
              <div className="settings-head__body">
                <p className="settings-head__name">
                  {user ? userLabel(user) : t("settings.connected")}
                </p>
                {user?.email && <p className="muted">{user.email}</p>}
                {(user?.badges?.plan || (user?.badges?.statuses?.length ?? 0) > 0) && (
                  <div className="chip-set settings-head__badges">
                    {user?.badges?.plan && (
                      <span className="chip chip--grad">
                        {t(`settings.plan.${user.badges.plan}`, user.badges.plan)}
                      </span>
                    )}
                    {user?.badges?.statuses?.map((status) => (
                      <span key={status.id} className="chip">
                        {status.icon ? `${status.icon} ` : ""}
                        {status.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {user && (
              <Link
                to={userProfilePath(user)}
                className="btn btn--outline btn--block"
                style={{ marginTop: 12 }}
              >
                {t("profile.viewMineAction")}
              </Link>
            )}
            <Link to="/settings/profile" className="btn btn--outline btn--block" style={{ marginTop: 8 }}>
              {t("profileEdit.open")}
            </Link>
            <button
              className="btn btn--danger"
              style={{ marginTop: 12 }}
              onClick={() => void signOut()}
            >
              {t("common.signOut")}
            </button>
          </>
        ) : (
          <>
            <p className="muted" style={{ marginBottom: 12 }}>
              {t("settings.notConnected")}
            </p>
            <Link to="/login" className="btn btn--grad btn--block">
              {t("common.signIn")}
            </Link>
          </>
        )}
      </section>
      <section className="card">
        <h2 className="card__title">{t("settings.socialTitle")}</h2>
        <p className="muted" style={{ marginBottom: 12 }}>{t("settings.socialText")}</p>
        <Link to="/social" className="btn btn--outline btn--block">
          {t("settings.socialAction")}
        </Link>
      </section>
      {isAuthenticated && (
        <section className="card">
          <h2 className="card__title">{t("contributions.mine.title")}</h2>
          <p className="muted" style={{ marginBottom: 12 }}>{t("contributions.settingsText")}</p>
          <Link to="/contributions" className="btn btn--outline btn--block">
            {t("contributions.settingsAction")}
          </Link>
        </section>
      )}
      <section className="card">
        <h2 className="card__title">{t("notifications.title")}</h2>
        <p className="muted" style={{ marginBottom: 12 }}>{t("notifications.settingsText")}</p>
        <Link to="/notifications" className="btn btn--outline btn--block">
          {t("notifications.settingsAction")}
        </Link>
      </section>
      <LanguageSection />
      <OfflineSection />
      <section className="card">
        <h2 className="card__title">{t("settings.about")}</h2>
        <p>
          <Trans
            i18nKey="settings.aboutText"
            components={{ link: <a href={config.webUrl} /> }}
          />
        </p>
        <p className="muted">{t("settings.apiLabel", { url: config.apiBaseUrl })}</p>
      </section>
    </div>
  );
}
