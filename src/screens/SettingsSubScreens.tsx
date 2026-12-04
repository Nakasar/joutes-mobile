import { useTranslation } from "react-i18next";
import { config } from "../config";
import { BackHeader } from "../components/BackHeader";
import { OfflineSection } from "../components/OfflineSection";
import { SettingsGroup, SettingsRow } from "../components/SettingsList";
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES, type Language } from "../i18n";
import { THEME_PREFERENCES, useThemePreference } from "../lib/theme";

/** Réglages › Langue : un choix exclusif, appliqué au toucher. */
export function SettingsLanguageScreen() {
  const { t, i18n } = useTranslation();
  const active = (i18n.resolvedLanguage ?? i18n.language) as Language;
  return (
    <div className="screen settings-screen">
      <BackHeader title={t("settings.language")} />
      <div role="radiogroup" aria-label={t("settings.language")}>
        <SettingsGroup footer={t("settings.languageHint")}>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <SettingsRow
              key={lang}
              radio
              selected={lang === active}
              onClick={() => void i18n.changeLanguage(lang)}
              title={<span lang={lang}>{LANGUAGE_LABELS[lang]}</span>}
            />
          ))}
        </SettingsGroup>
      </div>
    </div>
  );
}

/** Réglages › Thème : celui du téléphone, clair ou sombre, pour cet appareil. */
export function SettingsThemeScreen() {
  const { t } = useTranslation();
  const [theme, setTheme] = useThemePreference();
  return (
    <div className="screen settings-screen">
      <BackHeader title={t("settings.theme.title")} />
      <div role="radiogroup" aria-label={t("settings.theme.title")}>
        <SettingsGroup footer={t("settings.theme.hint")}>
          {THEME_PREFERENCES.map((pref) => (
            <SettingsRow
              key={pref}
              radio
              selected={pref === theme}
              onClick={() => setTheme(pref)}
              title={t(`settings.theme.${pref}`)}
              subtitle={pref === "system" ? t("settings.theme.systemHint") : undefined}
            />
          ))}
        </SettingsGroup>
      </div>
    </div>
  );
}

/** Réglages › Données hors ligne : le téléchargement par jeu. */
export function SettingsOfflineScreen() {
  const { t } = useTranslation();
  return (
    <div className="screen settings-screen">
      <BackHeader title={t("offline.title")} />
      <OfflineSection />
    </div>
  );
}

/** Réglages › À propos : ce qu'est l'app, sa version et le serveur qu'elle lit. */
export function SettingsAboutScreen() {
  const { t } = useTranslation();
  return (
    <div className="screen settings-screen">
      <BackHeader title={t("settings.about")} />
      <div className="settings-about">
        <img src="/joutes-logo.png" alt="" className="settings-about__logo" />
        <p className="settings-about__name">Joutes</p>
        <p className="muted">{t("settings.aboutText")}</p>
      </div>
      <SettingsGroup>
        <SettingsRow title={t("settings.versionLabel")} value={__APP_VERSION__} />
        <SettingsRow title={t("settings.apiServer")} value={new URL(config.apiBaseUrl).host} />
        <SettingsRow href={config.webUrl} title={t("settings.openSite")} />
        <SettingsRow href={config.apiDocsUrl} title={t("settings.apiDocs")} />
      </SettingsGroup>
    </div>
  );
}
