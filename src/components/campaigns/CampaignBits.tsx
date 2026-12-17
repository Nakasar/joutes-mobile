import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { getMyCharacters, type CharacterSummary } from "../../api/characters";
import { listFriends } from "../../api/social";
import type { PublicUser } from "../../api/types";
import { colorFor, initialOf, tintStyle } from "../../lib/game-visuals";
import { CrossIcon } from "../icons";

/** Le rond d'un joueur : son avatar, ou son initiale teintée. */
export function MemberAvatar({ name, avatar, small }: { name: string; avatar?: string; small?: boolean }) {
  const size = small ? "avatar avatar--xs" : "avatar avatar--sm";
  return avatar ? (
    <img src={avatar} alt="" className={size} loading="lazy" />
  ) : (
    <span className={size} style={tintStyle(colorFor(name))}>
      {initialOf(name)}
    </span>
  );
}

/** Un joueur à inviter : un ami (son identifiant) ou un pseudo#1234 tapé. */
export interface Invitee {
  key: string;
  label: string;
  avatar?: string;
}

const TAG = /^[^#\s]{2,40}#\d{4}$/;
const friendLabel = (friend: PublicUser) => friend.displayName || friend.username || "?";

/** Choisir qui inviter : parmi ses amis, ou par pseudo#1234. */
export function InvitePicker({ value, onChange, max }: { value: Invitee[]; onChange: (next: Invitee[]) => void; max: number }) {
  const { t } = useTranslation();
  const [friends, setFriends] = useState<PublicUser[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    listFriends()
      .then((list) => {
        if (!cancelled) setFriends(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const full = value.length >= max;
  const needle = query.trim().toLowerCase();
  const typedTag = TAG.test(query.trim()) ? query.trim() : null;
  const matches = friends
    .filter((friend) => !value.some((item) => item.key === friend.id))
    .filter((friend) => !needle || `${friendLabel(friend)} ${friend.discriminator ?? ""}`.toLowerCase().includes(needle))
    .slice(0, 6);

  function add(item: Invitee) {
    if (full || value.some((other) => other.key === item.key)) return;
    onChange([...value, item]);
    setQuery("");
  }

  return (
    <div className="campaign-invite">
      {value.length > 0 && (
        <div className="chip-set">
          {value.map((item) => (
            <button key={item.key} type="button" className="chip chip--accent" onClick={() => onChange(value.filter((other) => other.key !== item.key))} aria-label={t("campaigns.invite.remove", { name: item.label })}>
              {item.label} <CrossIcon size={12} />
            </button>
          ))}
        </div>
      )}
      <label className="field">
        <span className="sr-only">{t("campaigns.invite.placeholder")}</span>
        <input value={query} disabled={full} placeholder={t("campaigns.invite.placeholder")} onChange={(event) => setQuery(event.currentTarget.value)} />
      </label>
      {full && <p className="muted">{t("campaigns.invite.full")}</p>}
      {!full && typedTag && (
        <button type="button" className="list-row list-row--link campaign-invite__row" onClick={() => add({ key: typedTag, label: typedTag })}>
          <MemberAvatar name={typedTag} small />
          <span className="list-row__body">
            <span className="list-row__title">{typedTag}</span>
            <span className="list-row__sub">{t("campaigns.invite.byTag")}</span>
          </span>
          <span className="chip">{t("campaigns.invite.add")}</span>
        </button>
      )}
      {!full &&
        matches.map((friend) => (
          <button key={friend.id} type="button" className="list-row list-row--link campaign-invite__row" onClick={() => add({ key: friend.id, label: friendLabel(friend), avatar: friend.avatar })}>
            <MemberAvatar name={friendLabel(friend)} avatar={friend.avatar} small />
            <span className="list-row__body">
              <span className="list-row__title">{friendLabel(friend)}</span>
              {friend.discriminator && <span className="list-row__sub">#{friend.discriminator}</span>}
            </span>
            <span className="chip">{t("campaigns.invite.add")}</span>
          </button>
        ))}
      {!needle && friends.length === 0 && <p className="muted">{t("campaigns.invite.noFriends")}</p>}
    </div>
  );
}

/**
 * La ligne d'un refus d'invitation : le serveur renvoie la clé envoyée (l'identifiant
 * d'un ami, ou le pseudo#1234 tapé) ; on montre le nom que le joueur a choisi.
 */
export function refusedLine(t: TFunction, invitees: Invitee[], refused: { identifier: string; reason: string }): string {
  return t("campaigns.invite.refused", { name: invitees.find((item) => item.key === refused.identifier)?.label ?? refused.identifier, reason: refused.reason });
}

/** « new » : créer un personnage ensuite ; « later » : rien pour l'instant ; sinon l'id d'une fiche. */
export type CharacterPick = string;

/** Choisir la fiche à poser : un de mes personnages (du jeu de la campagne), en créer un, ou plus tard. */
export function CharacterChoice({ gameId, campaignId, value, onChange }: { gameId?: string; campaignId: string; value: CharacterPick; onChange: (pick: CharacterPick) => void }) {
  const { t } = useTranslation();
  const [characters, setCharacters] = useState<CharacterSummary[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getMyCharacters()
      .then((list) => {
        if (cancelled) return;
        const kept = list.filter((character) => character.campaignId !== campaignId && (!gameId || !character.gameId || character.gameId === gameId));
        kept.sort((a, b) => Number(Boolean(a.campaignId)) - Number(Boolean(b.campaignId)));
        setCharacters(kept);
      })
      .catch(() => {
        if (cancelled) return;
        setCharacters([]);
        setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [campaignId, gameId]);

  const options = [
    ...(characters ?? []).map((character) => ({
      key: character.id,
      label: character.name || t("characters.unnamed"),
      hint: [character.subtitle, character.campaignName ? t("campaigns.characters.inCampaign", { name: character.campaignName }) : t("campaigns.characters.free")].filter(Boolean).join(" · "),
    })),
    { key: "new", label: t("campaigns.characters.new"), hint: "" },
    { key: "later", label: t("campaigns.characters.later"), hint: "" },
  ];

  return (
    <div role="radiogroup" aria-label={t("campaigns.characters.label")} className="campaign-choice">
      {characters === null && <p className="muted">{t("common.loading")}</p>}
      {failed && <p className="form-error">{t("campaigns.characters.loadFailed")}</p>}
      {options.map((option) => (
        <button key={option.key} type="button" role="radio" aria-checked={value === option.key} className={`campaign-choice__item${value === option.key ? " campaign-choice__item--active" : ""}`} onClick={() => onChange(option.key)}>
          <span className="list-row__title">{option.label}</span>
          {option.hint && <span className="list-row__sub">{option.hint}</span>}
        </button>
      ))}
    </div>
  );
}
