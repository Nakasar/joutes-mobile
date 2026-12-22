import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { searchPlaces } from "../api/geo";
import {
  getMyProfile,
  updateMyProfile,
  uploadAvatar,
  type MyProfile,
  type MyProfilePatch,
  type NotificationSetting,
} from "../api/profile";
import type { Place } from "../api/types";
import { config } from "../config";
import { BackHeader } from "../components/BackHeader";
import { CachedImage } from "../components/CachedImage";
import { SettingsGroup, SettingsRow, SettingsSwitch } from "../components/SettingsList";
import { CaretIcon, CopyIcon, PinIcon, SearchIcon } from "../components/icons";
import { StatusView } from "../components/StatusView";
import { useApi } from "../hooks/useApi";
import { colorFor, tintStyle } from "../lib/game-visuals";
import { useAuth } from "../store/auth";

/**
 * « Mon compte » : ce que `/account` règle sur le site en pseudo, avatar,
 * localité et notifications, en lignes groupées comme Réglages. Ce qui reste
 * au site (abonnement, vitrine, connexions, préférence de prix) y a ses
 * propres lignes, qui ouvrent la bonne page.
 *
 * Chaque bloc s'enregistre seul : changer de ville n'envoie pas le pseudo.
 */
export function ProfileEditScreen() {
  const { t } = useTranslation();
  const { user, refresh } = useAuth();
  const loaded = useApi(() => getMyProfile(), []);
  const [profile, setProfile] = useState<MyProfile | null>(null);
  useEffect(() => {
    if (loaded.data) setProfile(loaded.data);
  }, [loaded.data]);

  /** Enregistre un bloc ; rend le message d'erreur, ou null. */
  async function save(patch: MyProfilePatch, refreshSession = false): Promise<string | null> {
    try {
      const next = await updateMyProfile(patch);
      setProfile(next);
      if (refreshSession) await refresh();
      return null;
    } catch (err: unknown) {
      return err instanceof Error ? err.message : t("common.error");
    }
  }

  const plan = user?.badges?.plan;

  return (
    <div className="screen settings-screen">
      <BackHeader title={t("profileEdit.title")} />
      <StatusView loading={loaded.loading && !profile} error={loaded.error} onRetry={loaded.reload} />
      {profile && (
        <>
          <AvatarBlock profile={profile} onSave={save} />
          <ProfileGroup profile={profile} email={user?.email} onSave={save} />
          <NotificationsGroup settings={profile.notifications} onSave={save} />
          {profile.privacy && <PrivacyGroup hidden={profile.privacy.hideCollection} onSave={save} />}
          <SettingsGroup title={t("profileEdit.onWeb")} footer={t("profileEdit.onWebHint")}>
            <SettingsRow
              href={`${config.webUrl}/account?tab=subscription`}
              title={t("profileEdit.web.subscription")}
              subtitle={plan ? t(`settings.plan.${plan}`, plan) : t("profileEdit.web.noPlan")}
            />
            <SettingsRow href={`${config.webUrl}/account?tab=showcase`} title={t("profileEdit.web.showcase")} />
            <SettingsRow
              href={`${config.webUrl}/account/security`}
              title={t("profileEdit.web.security")}
              subtitle={t("profileEdit.web.securityHint")}
            />
            <SettingsRow href={`${config.webUrl}/account`} title={t("profileEdit.web.price")} />
          </SettingsGroup>
          <SettingsGroup>
            <SettingsRow to="/settings/delete-account" danger title={t("deleteAccount.title")} />
          </SettingsGroup>
        </>
      )}
    </div>
  );
}

type Save = (patch: MyProfilePatch, refreshSession?: boolean) => Promise<string | null>;
type Message = { ok: boolean; text: string } | null;

function AvatarBlock({ profile, onSave }: { profile: MyProfile; onSave: Save }) {
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function pickAvatar(file: File | undefined) {
    if (!file) return;
    setSaving(true);
    setMessage(null);
    try {
      const url = await uploadAvatar(file);
      const error = await onSave({ profileImage: url }, true);
      setMessage(error ? { ok: false, text: error } : { ok: true, text: t("profileEdit.saved") });
    } catch (err: unknown) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : t("common.error") });
    } finally {
      setSaving(false);
    }
  }

  async function removeAvatar() {
    setSaving(true);
    setMessage(null);
    const error = await onSave({ profileImage: "" }, true);
    setSaving(false);
    setMessage(error ? { ok: false, text: error } : { ok: true, text: t("profileEdit.saved") });
  }

  const initial = (profile.displayName ?? "?").slice(0, 1).toUpperCase();

  return (
    <div className="account-avatar">
      <CachedImage
        src={profile.avatar}
        alt=""
        className="avatar account-avatar__image"
        fallback={
          <span className="avatar account-avatar__image" style={tintStyle(colorFor(profile.displayName ?? ""))}>
            {initial}
          </span>
        }
      />
      <div className="account-avatar__actions">
        <button type="button" className="link-button" disabled={saving} onClick={() => fileRef.current?.click()}>
          {saving ? t("profileEdit.uploading") : t("profileEdit.changeAvatar")}
        </button>
        {profile.profileImage && (
          <>
            <span aria-hidden="true">·</span>
            <button type="button" className="link-button" disabled={saving} onClick={() => void removeAvatar()}>
              {t("profileEdit.removeAvatar")}
            </button>
          </>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(e) => {
          void pickAvatar(e.currentTarget.files?.[0]);
          e.currentTarget.value = "";
        }}
      />
      {message && (
        <p className={message.ok ? "form-success" : "form-error"} role="status">
          {message.text}
        </p>
      )}
    </div>
  );
}

function ProfileGroup({ profile, email, onSave }: { profile: MyProfile; email?: string; onSave: Save }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState<"name" | "location" | null>(null);
  const [copied, setCopied] = useState(false);
  const tag = profile.discriminator ? `${profile.displayName ?? ""}#${profile.discriminator}` : null;
  const place = profile.location
    ? profile.location.label ??
      profile.location.city ??
      `${profile.location.latitude.toFixed(3)}, ${profile.location.longitude.toFixed(3)}`
    : null;

  async function copyTag() {
    if (!tag) return;
    try {
      await navigator.clipboard.writeText(tag);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* presse-papiers refusé : le tag reste lisible */
    }
  }

  const toggle = (which: "name" | "location") => setOpen((current) => (current === which ? null : which));

  return (
    <SettingsGroup title={t("profileEdit.profile")}>
      <SettingsRow
        onClick={() => toggle("name")}
        title={t("profileEdit.displayName")}
        value={profile.displayName}
        trailing={open === "name" ? <CaretIcon size={16} className="settings-row__end settings-row__end--open" /> : undefined}
      />
      {open === "name" && <NameEditor profile={profile} onSave={onSave} onDone={() => setOpen(null)} />}
      {tag && (
        <SettingsRow
          onClick={() => void copyTag()}
          title={t("profileEdit.tagLabel")}
          value={<span className="settings-row__mono">{copied ? t("profileEdit.copied") : tag}</span>}
          trailing={<CopyIcon size={16} className="settings-row__end" />}
        />
      )}
      <SettingsRow
        onClick={() => toggle("location")}
        title={t("profileEdit.location")}
        subtitle={place ?? t("profileEdit.noLocation")}
        trailing={open === "location" ? <CaretIcon size={16} className="settings-row__end settings-row__end--open" /> : undefined}
      />
      {open === "location" && <LocationEditor profile={profile} onSave={onSave} onDone={() => setOpen(null)} />}
      {email && <SettingsRow title={t("profileEdit.email")} value={email} />}
    </SettingsGroup>
  );
}

function NameEditor({ profile, onSave, onDone }: { profile: MyProfile; onSave: Save; onDone: () => void }) {
  const { t } = useTranslation();
  const [name, setName] = useState(profile.displayName ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function saveName() {
    setSaving(true);
    setError(null);
    const message = await onSave({ displayName: name.trim() }, true);
    setSaving(false);
    if (message) setError(message);
    else onDone();
  }

  return (
    <div className="settings-editor">
      <form
        className="group-invite"
        onSubmit={(e) => {
          e.preventDefault();
          void saveName();
        }}
      >
        <input
          value={name}
          maxLength={32}
          autoFocus
          aria-label={t("profileEdit.displayName")}
          onChange={(e) => setName(e.currentTarget.value)}
        />
        <button
          type="submit"
          className="btn btn--grad"
          disabled={saving || !name.trim() || name.trim() === profile.displayName}
        >
          {saving ? t("common.saving") : t("common.save")}
        </button>
      </form>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}

function LocationEditor({ profile, onSave, onDone }: { profile: MyProfile; onSave: Save; onDone: () => void }) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const id = ++requestId.current;
    const timer = setTimeout(() => {
      searchPlaces(q, i18n.resolvedLanguage ?? i18n.language)
        .then((places) => {
          if (id === requestId.current) setResults(places);
        })
        .catch(() => {
          if (id === requestId.current) setResults([]);
        });
    }, 300);
    return () => clearTimeout(timer);
  }, [query, i18n.resolvedLanguage, i18n.language]);

  async function choose(place: Place | null) {
    setSaving(true);
    setError(null);
    const message = await onSave({
      location: place
        ? {
            latitude: place.latitude,
            longitude: place.longitude,
            label: place.label,
            city: place.city ?? undefined,
            postalCode: place.postalCode ?? undefined,
          }
        : null,
    });
    setSaving(false);
    if (message) setError(message);
    else {
      setQuery("");
      setResults([]);
      onDone();
    }
  }

  return (
    <div className="settings-editor">
      <p className="settings-editor__hint">{t("profileEdit.locationHint")}</p>
      <label className="settings-search">
        <SearchIcon size={14} />
        <input
          type="search"
          value={query}
          autoFocus
          onChange={(e) => setQuery(e.currentTarget.value)}
          placeholder={t("profileEdit.locationPlaceholder")}
          aria-label={t("profileEdit.location")}
        />
      </label>
      {results.length > 0 && (
        <ul className="settings-search__list">
          {results.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                className="settings-search__item"
                disabled={saving}
                onClick={() => void choose(place)}
              >
                <PinIcon size={14} />
                <span className="settings-search__name">{place.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {profile.location && (
        <button type="button" className="link-button settings-editor__remove" disabled={saving} onClick={() => void choose(null)}>
          {t("profileEdit.removeLocation")}
        </button>
      )}
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}

function NotificationsGroup({ settings, onSave }: { settings: NotificationSetting[]; onSave: Save }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggle(setting: NotificationSetting) {
    const key = `${setting.channel}.${setting.type}`;
    setBusy(key);
    setError(null);
    const message = await onSave({
      notification: { channel: setting.channel, type: setting.type, enabled: !setting.enabled },
    });
    setBusy(null);
    if (message) setError(message);
  }

  return (
    <SettingsGroup title={t("profileEdit.notifications")}>
      {settings.map((setting) => {
        const key = `${setting.channel}.${setting.type}`;
        return (
          <SettingsSwitch
            key={key}
            title={t(`profileEdit.notif.${key}.title`)}
            subtitle={
              setting.available ? t(`profileEdit.notif.${key}.hint`) : t("profileEdit.notif.discordNotLinked")
            }
            checked={setting.enabled}
            disabled={!setting.available || busy !== null}
            onChange={() => void toggle(setting)}
          />
        );
      })}
      {error && <p className="form-error settings-list__error">{error}</p>}
    </SettingsGroup>
  );
}

/**
 * Cacher sa collection à ses amis et aux membres de ses groupes : le même
 * réglage que l'onglet Profil du site. Il agit tout de suite.
 */
function PrivacyGroup({ hidden, onSave }: { hidden: boolean; onSave: Save }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    const message = await onSave({ hideCollection: !hidden });
    setBusy(false);
    if (message) setError(message);
  }

  return (
    <SettingsGroup title={t("profileEdit.privacy.title")} footer={t("profileEdit.privacy.stillVisible")}>
      <SettingsSwitch
        title={t("profileEdit.privacy.hideCollection")}
        subtitle={hidden ? t("profileEdit.privacy.hiddenHint") : t("profileEdit.privacy.visibleHint")}
        checked={hidden}
        disabled={busy}
        onChange={() => void toggle()}
      />
      {error && <p className="form-error settings-list__error">{error}</p>}
    </SettingsGroup>
  );
}
