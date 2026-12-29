import type { SVGProps } from "react";

/**
 * Jeu d'icônes vectorielles « Halo » (stroke, 24×24, currentColor),
 * remplaçant les emojis. Tracés issus du handoff Claude Design.
 */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 24, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={rest.strokeWidth ?? 1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function HomeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M9.5 20v-6h5v6" />
    </Icon>
  );
}

export function LayersIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 3 3 7.5l9 4.5 9-4.5L12 3Z" />
      <path d="M3 12.5 12 17l9-4.5" />
      <path d="M3 17 12 21.5 21 17" />
    </Icon>
  );
}

export function CalendarIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </Icon>
  );
}

export function GridIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
    </Icon>
  );
}

export function UsersIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M2.6 20c0-3.5 2.9-5.6 6.4-5.6s6.4 2.1 6.4 5.6" />
      <path d="M17 4.2a3 3 0 0 1 0 5.8" />
      <path d="M19.5 20c0-2.6-1-4.4-3-5.2" />
    </Icon>
  );
}

export function SearchIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </Icon>
  );
}

export function SettingsIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </Icon>
  );
}

export function BackIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m15 5-7 7 7 7" />
    </Icon>
  );
}

export function ChevronIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m9 5 7 7-7 7" />
    </Icon>
  );
}

export function BookIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
      <path d="M4 19V5" />
    </Icon>
  );
}

export function PinIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </Icon>
  );
}

export function HeartIcon({ filled, ...p }: IconProps & { filled?: boolean }) {
  return (
    <Icon {...p} fill={filled ? "currentColor" : "none"}>
      <path d="M12 21s-7.5-4.6-10-9.1C.3 8.4 2 5 5.3 5c2 0 3.3 1.1 4.1 2.4L12 10l2.6-2.6C15.4 6.1 16.7 5 18.7 5 22 5 23.7 8.4 22 11.9 19.5 16.4 12 21 12 21Z" />
    </Icon>
  );
}

export function UserPlusIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="9" cy="8" r="3.4" />
      <path d="M3 20c0-3.5 2.7-5.6 6-5.6 1.2 0 2.3.3 3.2.8" />
      <path d="M17 8v6M14 11h6" />
    </Icon>
  );
}

export function ExternalLinkIcon(p: IconProps) {
  return (
    <Icon {...p} size={p.size ?? 13} className={`external-link-icon ${p.className ?? ""}`}>
      <path d="M7 17 17 7M9 7h8v8" />
    </Icon>
  );
}

export function AlertTriangleIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </Icon>
  );
}

export function DeckCheckIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <path d="M8 3.5h8" />
      <path d="m8.5 12.5 2.2 2.2 4.3-4.3" />
    </Icon>
  );
}

export function LockIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="5" y="10" width="14" height="10" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </Icon>
  );
}

export function PlusIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}

export function MinusIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M5 12h14" />
    </Icon>
  );
}

export function TagIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M20.6 12.3 12.3 20.6a2 2 0 0 1-2.8 0l-6.1-6.1a2 2 0 0 1 0-2.8L11.7 3.4A2 2 0 0 1 13.1 2.8l6 .1a2 2 0 0 1 2 2l.1 6a2 2 0 0 1-.6 1.4Z" />
      <circle cx="15.5" cy="8.5" r="1.5" />
    </Icon>
  );
}

export function TrashIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 7h16" />
      <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
      <path d="M6 7l1 13.5A1.5 1.5 0 0 0 8.5 22h7a1.5 1.5 0 0 0 1.5-1.5L18 7" />
    </Icon>
  );
}

export function TrophyIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M8 4h8v5a4 4 0 0 1-8 0Z" />
      <path d="M8 5H5a3 3 0 0 0 3 5" />
      <path d="M16 5h3a3 3 0 0 1-3 5" />
      <path d="M12 13v3" />
      <path d="M9 20h6" />
      <path d="M10 16h4l.5 4h-5z" />
    </Icon>
  );
}

export function SwordsIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M7 17 19 5" />
      <path d="M5.5 15.5 8.5 18.5" />
      <path d="M7 17 5 19" />
      <circle cx="5" cy="19" r="1" />
      <path d="M17 17 5 5" />
      <path d="M18.5 15.5 15.5 18.5" />
      <path d="M17 17 19 19" />
      <circle cx="19" cy="19" r="1" />
    </Icon>
  );
}

export function ScanIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 9V6a2 2 0 0 1 2-2h3" />
      <path d="M20 9V6a2 2 0 0 0-2-2h-3" />
      <path d="M4 15v3a2 2 0 0 0 2 2h3" />
      <path d="M20 15v3a2 2 0 0 1-2 2h-3" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
    </Icon>
  );
}

export function StarIcon({ filled, ...p }: IconProps & { filled?: boolean }) {
  return (
    <Icon {...p} fill={filled ? "currentColor" : "none"}>
      <path d="m12 3 2.6 5.9 6.4.6-4.8 4.3 1.4 6.3L12 16.9l-5.6 3.2 1.4-6.3-4.8-4.3 6.4-.6Z" />
    </Icon>
  );
}

export function ScrollIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M7 3h11a2 2 0 0 1 2 2v13.5a2.5 2.5 0 0 1-2.5 2.5H8" />
      <path d="M7 3a2.5 2.5 0 0 0-2.5 2.5v13A2.5 2.5 0 0 0 7 21" />
      <path d="M7 3v18" />
      <path d="M10 8h7M10 12h7" />
    </Icon>
  );
}

export function MegaphoneIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 10v4a1 1 0 0 0 1 1h3l8 4V5L8 9H5a1 1 0 0 0-1 1Z" />
      <path d="M8 15v5h3v-4" />
      <path d="M19 10a3 3 0 0 1 0 4" />
    </Icon>
  );
}

export function ArrowLeftRightIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m8 3-4 4 4 4" />
      <path d="M4 7h16" />
      <path d="m16 21 4-4-4-4" />
      <path d="M20 17H4" />
    </Icon>
  );
}

export function ThumbUpIcon({ filled, ...p }: IconProps & { filled?: boolean }) {
  return (
    <Icon {...p} fill={filled ? "currentColor" : "none"}>
      <path d="M7 10v10H4.5A1.5 1.5 0 0 1 3 18.5v-7A1.5 1.5 0 0 1 4.5 10Z" />
      <path d="M7 10l4.2-7a2.2 2.2 0 0 1 2 3.2L12 10h5.6a2 2 0 0 1 2 2.4l-1.3 6A2 2 0 0 1 16.3 20H7" />
    </Icon>
  );
}

export function ThumbDownIcon({ filled, ...p }: IconProps & { filled?: boolean }) {
  return (
    <Icon {...p} fill={filled ? "currentColor" : "none"}>
      <path d="M7 14V4H4.5A1.5 1.5 0 0 0 3 5.5v7A1.5 1.5 0 0 0 4.5 14Z" />
      <path d="M7 14l4.2 7a2.2 2.2 0 0 0 2-3.2L12 14h5.6a2 2 0 0 0 2-2.4l-1.3-6A2 2 0 0 0 16.3 4H7" />
    </Icon>
  );
}

export function QuizIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M9.3 9.2a2.7 2.7 0 1 1 3.4 2.6c-.6.2-1 .8-1 1.4v.4" />
      <path d="M11.7 17h.01" />
    </Icon>
  );
}

export function CheckIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m4.5 12.5 5 5 10-11" />
    </Icon>
  );
}

/** Deux flèches en boucle : recalculer, rafraîchir. */
export function RefreshIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M20 11a8 8 0 0 0-13.7-5.6L3 8.5" />
      <path d="M4 13a8 8 0 0 0 13.7 5.6L21 15.5" />
      <path d="M3 4v4.5h4.5M21 20v-4.5h-4.5" />
    </Icon>
  );
}

export function CrossIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m6 6 12 12M18 6 6 18" />
    </Icon>
  );
}

/** Boîte fermée : un produit qui en contient d'autres. */
export function BoxIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M21 8.5v7a2 2 0 0 1-1 1.7l-7 4a2 2 0 0 1-2 0l-7-4a2 2 0 0 1-1-1.7v-7a2 2 0 0 1 1-1.7l7-4a2 2 0 0 1 2 0l7 4a2 2 0 0 1 1 1.7Z" />
      <path d="m3.3 7.5 8.7 5 8.7-5" />
      <path d="M12 12.5V21" />
    </Icon>
  );
}

/** Figurine : un produit feuille, ce que le joueur collectionne vraiment. */
export function MiniatureIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="5" r="2.5" />
      <path d="M12 7.5v6" />
      <path d="m8 10 4-1.5 4 1.5" />
      <path d="m9.5 17.5 2.5-4 2.5 4" />
      <ellipse cx="12" cy="19.5" rx="6" ry="2" />
    </Icon>
  );
}

/** Pinceau : l'avancement de peinture d'une collection de figurines. */
export function BrushIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M17.5 3.5a2.1 2.1 0 0 1 3 3L14 13l-3-3 6.5-6.5Z" />
      <path d="m11 10-1.5 1.5" />
      <path d="M8.5 12.5c1.4 0 2.5 1.1 2.5 2.5 0 2-1.5 3.5-4 3.5-1 0-2 .4-2.5 1 0-3 1-7 4-7Z" />
    </Icon>
  );
}

/** Maillon brisé : détacher une figurine de la boîte qui l'a apportée. */
export function UnlinkIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M9.5 14.5 7 17a3.5 3.5 0 0 1-5-5l2.5-2.5" />
      <path d="M14.5 9.5 17 7a3.5 3.5 0 0 1 5 5l-2.5 2.5" />
      <path d="M4 4l16 16" />
    </Icon>
  );
}

export function BellIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </Icon>
  );
}

/** Cloche barrée : aucune notification. */
export function BellOffIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5" />
      <path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      <path d="m2 2 20 20" />
    </Icon>
  );
}

/** Trois lignes de texte précédées de leurs puces : une liste écrite. */
export function TextListIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 7h.01M4 12h.01M4 17h.01" />
      <path d="M9 7h11M9 12h11M9 17h7" />
    </Icon>
  );
}

/** Un œil barré : ce que les autres ne voient pas — un groupe privé. */
export function EyeOffIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M10.7 5.1A9.8 9.8 0 0 1 12 5c5.5 0 9 6 9 6a15.5 15.5 0 0 1-2.9 3.6" />
      <path d="M6.5 7.1A15.6 15.6 0 0 0 3 11s3.5 6 9 6a9.6 9.6 0 0 0 4.2-.9" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="m3 3 18 18" />
    </Icon>
  );
}

/** Deux flèches qui bouclent : le rythme d'un groupe, ce qui revient. */
export function RepeatIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m17 2 4 4-4 4" />
      <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
      <path d="m7 22-4-4 4-4" />
      <path d="M21 13v1a4 4 0 0 1-4 4H3" />
    </Icon>
  );
}

/** Une horloge : le temps qui passe sans nouvelle du groupe. */
export function ClockIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </Icon>
  );
}

/** Un réveil : les minuteurs de table. */
export function AlarmIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="13" r="7.5" />
      <path d="M12 9v4l2.5 2" />
      <path d="M5 3.5 2.5 6M19 3.5 21.5 6" />
    </Icon>
  );
}

/** Un chevron vers le bas : une puce qui ouvre un choix, une section à déplier. */
export function CaretIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m6 9 6 6 6-6" />
    </Icon>
  );
}

/* ---- Marques : les réseaux d'un éditeur ---- */

export function GlobeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18" />
    </Icon>
  );
}

export function YoutubeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M2.5 12c0-2.6.3-4.2.6-5a2.5 2.5 0 0 1 1.8-1.7C6.5 5 9 5 12 5s5.5 0 7.1.3a2.5 2.5 0 0 1 1.8 1.7c.3.8.6 2.4.6 5s-.3 4.2-.6 5a2.5 2.5 0 0 1-1.8 1.7C17.5 19 15 19 12 19s-5.5 0-7.1-.3a2.5 2.5 0 0 1-1.8-1.7c-.3-.8-.6-2.4-.6-5Z" />
      <path d="M10 9.2v5.6l4.8-2.8L10 9.2Z" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function TwitchIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4.5 3h15v10.5l-4 4h-3.5l-2.5 2.5H8v-2.5H4.5V3Z" />
      <path d="M10 8v4M14.5 8v4" />
    </Icon>
  );
}

export function XIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 4l16 16M20 4L4 20" />
    </Icon>
  );
}

export function InstagramIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function TiktokIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M13.5 3v11.2a3.3 3.3 0 1 1-3.3-3.3" />
      <path d="M13.5 3c.4 2.6 2.1 4.2 4.7 4.5" />
    </Icon>
  );
}

export function BlueskyIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 10.5C10.8 7.8 8.5 4.6 6 3.6 4.4 3 3.5 4 3.5 5.6c0 2.6 1 6.3 4.5 7.2-2 .3-3.3 1.5-2.6 3.3.8 2 4 2.5 6.6-1.3 2.6 3.8 5.8 3.3 6.6 1.3.7-1.8-.6-3-2.6-3.3 3.5-.9 4.5-4.6 4.5-7.2 0-1.6-.9-2.6-2.5-2C15.5 4.6 13.2 7.8 12 10.5Z" />
    </Icon>
  );
}

export function FacebookIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M14.5 21v-7h2.5l.5-3h-3V9.2c0-.9.3-1.5 1.6-1.5H17.5V5.1A19 19 0 0 0 15.3 5c-2.3 0-3.8 1.4-3.8 3.9V11H9v3h2.5v7" />
    </Icon>
  );
}

export function DiscordIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M8.5 5.5C6.6 5.8 5.5 6.3 5 6.6 3.4 9.3 2.8 12.2 3 15.3c1.8 1.4 3.5 2.1 5 2.3l1-1.7c-.9-.3-1.7-.7-2.4-1.2 2.9 1.3 7.9 1.3 10.8 0-.7.5-1.5.9-2.4 1.2l1 1.7c1.5-.2 3.2-.9 5-2.3.2-3.1-.4-6-2-8.7-.5-.3-1.6-.8-3.5-1.1l-.5 1a13 13 0 0 0-6 0l-.5-1Z" />
      <circle cx="9.2" cy="12.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="12.5" r="1" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function RedditIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <ellipse cx="12" cy="14" rx="7.5" ry="5" />
      <circle cx="18.5" cy="8.5" r="1.5" />
      <path d="M12 9c0-2.5 1.5-4 3.5-4 1 0 1.5.5 2 1" />
      <circle cx="9.3" cy="13.3" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="14.7" cy="13.3" r="0.9" fill="currentColor" stroke="none" />
      <path d="M9.5 16c1.5 1 3.5 1 5 0" />
    </Icon>
  );
}

export function PlayIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M7 5v14l11-7-7-4.5L7 5Z" />
    </Icon>
  );
}

export function AwardIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526" />
      <circle cx="12" cy="8" r="6" />
    </Icon>
  );
}

export function FlameIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </Icon>
  );
}

/** Flèche qui entre dans un plateau : importer un fichier. */
export function UploadIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 15V3" />
      <path d="m7 8 5-5 5 5" />
      <path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
    </Icon>
  );
}

/** Flèche qui sort vers un plateau : exporter, télécharger. */
export function DownloadIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
    </Icon>
  );
}

export function MoreIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="5" cy="12" r="1.4" fill="currentColor" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
      <circle cx="19" cy="12" r="1.4" fill="currentColor" />
    </Icon>
  );
}

export function ImageIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
    </Icon>
  );
}

export function ShareIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
    </Icon>
  );
}

export function PencilIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </Icon>
  );
}

export function EyeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </Icon>
  );
}

export function SparklesIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2" />
    </Icon>
  );
}

export function ListIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </Icon>
  );
}

export function CopyIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </Icon>
  );
}

/** Lampe torche : l'éclairage de la caméra pendant un scan. */
export function FlashlightIcon({ filled, ...p }: IconProps & { filled?: boolean }) {
  return (
    <Icon {...p}>
      <path d="M8 2h8v4l-2 3v13h-4V9L8 6z" fill={filled ? "currentColor" : "none"} />
      <path d="M8 6h8" />
      <path d="M12 13v2" />
    </Icon>
  );
}

export function MoonIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </Icon>
  );
}

export function InfoIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6" />
      <path d="M12 7.5v.01" />
    </Icon>
  );
}

export function UserIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </Icon>
  );
}

/** Main qui tend : prêter un exemplaire. */
export function HandIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14" />
      <path d="m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9" />
      <path d="m2 13 6 6" />
    </Icon>
  );
}

/** Flèche qui revient : un exemplaire rendu. */
export function UndoIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </Icon>
  );
}

/** Soleil : un repos court. */
export function SunIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </Icon>
  );
}

export function MaximizeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </Icon>
  );
}

export function MinimizeIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
    </Icon>
  );
}

export function PanelLeftIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
    </Icon>
  );
}

export function TrendingUpIcon(p: IconProps) {
  return (
    <Icon {...p}>
      <path d="m3 17 6-6 4 4 8-8M15 7h6v6" />
    </Icon>
  );
}
