import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { CheckIcon, ChevronIcon, ExternalLinkIcon } from "./icons";

/**
 * La grammaire des écrans de réglages : des groupes titrés de lignes, chaque
 * ligne avec sa pastille d'icône, son titre, un sous-titre ou une valeur, et
 * ce qu'elle fait au toucher (chevron pour un écran, flèche sortante pour le
 * site, coche pour un choix, interrupteur).
 */

export type SettingsTone = "blue" | "teal" | "violet" | "orange" | "gold" | "slate" | "red";

export function SettingsGroup({
  title,
  footer,
  children,
}: {
  title?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="settings-group">
      {title && <h2 className="settings-group__title">{title}</h2>}
      <div className="settings-list">{children}</div>
      {footer && <p className="settings-group__footer">{footer}</p>}
    </section>
  );
}

type RowTarget =
  | { to: string; href?: never; onClick?: never }
  | { href: string; to?: never; onClick?: never }
  | { onClick: () => void; to?: never; href?: never }
  | { to?: never; href?: never; onClick?: never };

export type SettingsRowProps = RowTarget & {
  icon?: ReactNode;
  tone?: SettingsTone;
  title: ReactNode;
  subtitle?: ReactNode;
  value?: ReactNode;
  /** Remplace le chevron ou la flèche (interrupteur, pastille, bouton). */
  trailing?: ReactNode;
  /** Ligne de choix : coche quand elle est retenue. */
  selected?: boolean;
  danger?: boolean;
  disabled?: boolean;
  /** Ligne d'un choix exclusif : annoncée comme bouton radio. */
  radio?: boolean;
};

export function SettingsRow(props: SettingsRowProps) {
  const { icon, tone = "blue", title, subtitle, value, trailing, selected, danger, disabled, radio } = props;
  const end =
    trailing !== undefined
      ? trailing
      : radio ? (
      selected ? <CheckIcon size={18} className="settings-row__check" /> : null
    ) : props.href ? (
      <ExternalLinkIcon size={16} className="settings-row__end" />
    ) : props.to || props.onClick ? (
      <ChevronIcon size={16} className="settings-row__end" />
    ) : null;

  const body = (
    <>
      {icon && <span className={`settings-row__icon settings-row__icon--${tone}`}>{icon}</span>}
      <span className="settings-row__text">
        <span className="settings-row__title">{title}</span>
        {subtitle && <span className="settings-row__subtitle">{subtitle}</span>}
      </span>
      {value !== undefined && value !== null && <span className="settings-row__value">{value}</span>}
      {end}
    </>
  );
  const className = `settings-row${danger ? " settings-row--danger" : ""}`;

  if (props.to) {
    return (
      <Link to={props.to} className={className}>
        {body}
      </Link>
    );
  }
  if (props.href) {
    return (
      <a href={props.href} target="_blank" rel="noreferrer" className={className}>
        {body}
      </a>
    );
  }
  if (props.onClick) {
    return (
      <button
        type="button"
        className={className}
        onClick={props.onClick}
        disabled={disabled}
        role={radio ? "radio" : undefined}
        aria-checked={radio ? Boolean(selected) : undefined}
      >
        {body}
      </button>
    );
  }
  return <div className={className}>{body}</div>;
}

/** Interrupteur d'une ligne de réglage, enregistré dès qu'on le bascule. */
export function SettingsSwitch({
  title,
  subtitle,
  checked,
  disabled,
  onChange,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <label className={`settings-row settings-row--switch${disabled ? " settings-row--disabled" : ""}`}>
      <span className="settings-row__text">
        <span className="settings-row__title">{title}</span>
        {subtitle && <span className="settings-row__subtitle">{subtitle}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        className="switch"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
      />
    </label>
  );
}
