import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { config } from "../config";
import { listMyContributions, type ContributorStanding } from "../api/contributions";
import { getUnreadCount } from "../api/notifications";
import { getMyProfile, type MyProfile } from "../api/profile";
import { BackHeader } from "../components/BackHeader";
import { CachedImage } from "../components/CachedImage";
import { formatSize } from "../components/OfflineSection";
import { SettingsGroup, SettingsRow } from "../components/SettingsList";
import {
  BellIcon,
  ChevronIcon,
  DownloadIcon,
  FlameIcon,
  GlobeIcon,
  InfoIcon,
  MoonIcon,
  StarIcon,
  UserIcon,
  UsersIcon,
} from "../components/icons";
import { LANGUAGE_LABELS, type Language } from "../i18n";
import { colorFor, tintStyle } from "../lib/game-visuals";
import { listMeta } from "../lib/offline-store";
import { useThemePreference } from "../lib/theme";
import { userProfilePath } from "../lib/user-tag";
import { useAuth } from "../store/auth";

/**
 * Réglages : l'identité du compte en tête (elle ouvre Mon compte), puis des
 * groupes de lignes — ce que fait le joueur, ce qui ne vaut que pour cette
 * app, l'aide — et la déconnexion tout en bas.
 *
 * Les chiffres des lignes (non lues, rang, données hors ligne) se chargent
 * sans retenir l'écran : une ligne sans son chiffre reste utilisable.
 */
export function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated, signOut } = useAuth();
  const [theme] = useThemePreference();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [unread, setUnread] = useState<number | null>(null);
  const [standing, setStanding] = useState<ContributorStanding | null>(null);
  const [offline, setOffline] = useState<{ count: number; size: number } | null>(null);

  useEffect(() => {
    listMeta()
      .then((all) => setOffline({ count: all.length, size: all.reduce((sum, m) => sum + m.size, 0) }))
      .catch(() => setOffline(null));
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    let alive = true;
    getMyProfile()
      .then((p) => alive && setProfile(p))
      .catch(() => undefined);
    getUnreadCount()
      .then((n) => alive && setUnread(n))
      .catch(() => undefined);
    listMyContributions()
      .then((page) => alive && page.standing && setStanding(page.standing))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [isAuthenticated]);

  const language = (i18n.resolvedLanguage ?? i18n.language) as Language;
  const name =
    profile?.displayName || user?.displayName || user?.name || user?.username || t("settings.connected");
  const discriminator = profile?.discriminator ?? user?.discriminator;
  const avatar = profile?.avatar ?? user?.avatar;
  const plan = user?.badges?.plan;
  const statuses = user?.badges?.statuses ?? [];

  return (
    <div className="screen settings-screen">
      <BackHeader title={t("settings.title")} />

      {isAuthenticated && user ? (
        <SettingsGroup>
          <Link to="/settings/profile" className="settings-identity">
            <CachedImage
              src={avatar}
              alt=""
              className="avatar settings-identity__avatar"
              fallback={
                <span className="avatar settings-identity__avatar" style={tintStyle(colorFor(user.id))}>
                  {name.slice(0, 1).toUpperCase()}
                </span>
              }
            />
            <span className="settings-identity__body">
              <span className="settings-identity__name">{name}</span>
              {discriminator && (
                <span className="settings-identity__tag">
                  {name}#{discriminator}
                </span>
              )}
              {(plan || statuses.length > 0) && (
                <span className="chip-set settings-identity__badges">
                  {plan && <span className="chip chip--grad">{t(`settings.plan.${plan}`, plan)}</span>}
                  {statuses.map((status) => (
                    <span key={status.id} className="chip">
                      {status.icon ? `${status.icon} ` : ""}
                      {status.name}
                    </span>
                  ))}
                </span>
              )}
            </span>
            <ChevronIcon size={16} className="settings-row__end" />
          </Link>
          <SettingsRow
            to={userProfilePath({ ...user, displayName: profile?.displayName ?? user.displayName, discriminator })}
            icon={<UserIcon size={16} />}
            title={t("profile.viewMineAction")}
          />
        </SettingsGroup>
      ) : (
        <SettingsGroup footer={t("settings.notConnected")}>
          <SettingsRow to="/login" icon={<UserIcon size={16} />} title={t("common.signIn")} />
        </SettingsGroup>
      )}

      <SettingsGroup title={t("settings.groups.activity")}>
        <SettingsRow
          to="/notifications"
          icon={<BellIcon size={16} />}
          tone="red"
          title={t("settings.receivedNotifications")}
          trailing={
            unread ? (
              <span className="settings-row__trail">
                <span className="settings-badge">{unread > 99 ? "99+" : unread}</span>
                <ChevronIcon size={16} className="settings-row__end" />
              </span>
            ) : undefined
          }
        />
        <SettingsRow to="/social" icon={<UsersIcon size={16} />} tone="violet" title={t("settings.social")} />
        {isAuthenticated && (
          <SettingsRow
            to="/settings/daily-quiz"
            icon={<FlameIcon size={16} />}
            tone="gold"
            title={t("dailyQuiz.settings.title")}
          />
        )}
        {isAuthenticated && (
          <SettingsRow
            to="/contributions"
            icon={<StarIcon size={16} />}
            tone="gold"
            title={t("contributions.mine.title")}
            subtitle={
              standing
                ? `${t(`contributions.ranks.${standing.rank}`)} · ${t("contributions.mine.reputation", { count: standing.reputation })}`
                : undefined
            }
          />
        )}
      </SettingsGroup>

      <SettingsGroup title={t("settings.groups.app")}>
        <SettingsRow
          to="/settings/language"
          icon={<GlobeIcon size={16} />}
          title={t("settings.language")}
          value={LANGUAGE_LABELS[language] ?? language}
        />
        <SettingsRow
          to="/settings/theme"
          icon={<MoonIcon size={16} />}
          tone="slate"
          title={t("settings.theme.title")}
          value={t(`settings.theme.${theme}`)}
        />
        <SettingsRow
          to="/settings/offline"
          icon={<DownloadIcon size={16} />}
          tone="teal"
          title={t("offline.title")}
          subtitle={
            offline && offline.count > 0
              ? t("settings.offlineSummary", { count: offline.count, size: formatSize(offline.size) })
              : t("settings.offlineNone")
          }
        />
      </SettingsGroup>

      <SettingsGroup title={t("settings.groups.help")}>
        <SettingsRow to="/settings/about" icon={<InfoIcon size={16} />} tone="slate" title={t("settings.about")} />
        <SettingsRow href={config.webUrl} icon={<GlobeIcon size={16} />} title={t("settings.openSite")} />
      </SettingsGroup>

      {isAuthenticated && (
        <SettingsGroup>
          <SettingsRow onClick={() => void signOut()} danger trailing={null} title={t("common.signOut")} />
        </SettingsGroup>
      )}

      <p className="settings-version">{t("settings.version", { version: __APP_VERSION__ })}</p>
    </div>
  );
}
