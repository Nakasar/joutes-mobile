import { createElement, useId, type ReactNode } from "react";
import type { AchievementRank } from "../../api/types";
import { emblemIcon } from "./emblems";

/**
 * La médaille d'un succès, la même que sur le site
 * (`components/achievements/Medal.tsx` de joutes-app) : un écu à la couleur de
 * sa famille, cerclé du métal de son rang, avec son emblème au centre.
 *
 * - `rank: null` : pas encore gagné, l'écu est gris ;
 * - `secret` : un succès caché pas encore gagné, un point d'interrogation ;
 * - une image importée (`iconImage`) remplace l'emblème, puis l'emoji d'avant
 *   la refonte (`icon`), puis le pictogramme (`emblem`).
 *
 * Dégradés et découpe portent des ids propres à chaque médaille (`useId`) :
 * partagés, `url(#…)` viserait la première médaille du document, et WebKit
 * perd le dessin quand celle-là est masquée ou démontée.
 */

const METAL: Record<AchievementRank | "none", [string, string, string]> = {
  bronze: ["#f0c08e", "#b06d36", "#6e3f1a"],
  silver: ["#ffffff", "#b9c3ce", "#6d7a88"],
  gold: ["#fff1a8", "#e3b23c", "#8f6410"],
  legendary: ["#c9f6ff", "#3cc6ef", "#7b5cf0"],
  none: ["#7b8590", "#59626c", "#3a4048"],
};

const SHIELD = "M32 3 6 12v20c0 18 12 31 26 37 14-6 26-19 26-37V12z";
const INNER = "M32 10 12 17v15c0 13 8.5 23 20 28.5 11.5-5.5 20-15.5 20-28.5V17z";

export function Medal({
  rank,
  color,
  emblem,
  iconImage,
  icon,
  secret = false,
  size = 58,
  title,
  className,
}: {
  rank: AchievementRank | null;
  color: string;
  emblem?: string;
  iconImage?: string;
  icon?: string;
  secret?: boolean;
  /** Largeur en pixels ; la hauteur suit (écu 64 × 72). */
  size?: number;
  title?: string;
  className?: string;
}) {
  const locked = rank === null;
  const metal = METAL[rank ?? "none"];
  const field = locked ? "#2b3138" : color;
  const uid = useId().replace(/:/g, "");
  const gradient = `medal-metal-${uid}`;
  const shine = `medal-shine-${uid}`;
  const inner = `medal-inner-${uid}`;
  const ink = locked ? "#8a939d" : "#ffffff";

  let center: ReactNode;
  if (secret) {
    center = (
      <text
        x="32"
        y="45"
        textAnchor="middle"
        fontSize="26"
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
        fill="#c9d1d9"
      >
        ?
      </text>
    );
  } else if (iconImage) {
    center = (
      <image
        href={iconImage}
        x="12"
        y="10"
        width="40"
        height="50"
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${inner})`}
        opacity={locked ? 0.45 : 1}
      />
    );
  } else if (icon && !emblem) {
    center = (
      <text x="32" y="43" textAnchor="middle" fontSize="22" opacity={locked ? 0.45 : 1}>
        {icon}
      </text>
    );
  } else {
    center = createElement(emblemIcon(emblem), {
      x: 19,
      y: 21,
      width: 26,
      height: 26,
      color: ink,
      strokeWidth: 1.9,
      "aria-hidden": true,
    });
  }

  return (
    <svg
      viewBox="0 0 64 72"
      width={size}
      height={Math.round((size * 72) / 64)}
      className={`medal${className ? ` ${className}` : ""}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={metal[0]} />
          <stop offset=".5" stopColor={metal[1]} />
          <stop offset="1" stopColor={metal[2]} />
        </linearGradient>
        <radialGradient id={shine} cx=".5" cy=".3" r=".7">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".22" />
          <stop offset="1" stopColor="#000000" stopOpacity=".18" />
        </radialGradient>
        <clipPath id={inner}>
          <path d={INNER} />
        </clipPath>
      </defs>
      <path d={SHIELD} fill={field} />
      <path d={SHIELD} fill={`url(#${shine})`} />
      <path
        d="M32 9 12 16v16c0 14 9 24 20 29"
        fill="none"
        stroke="#fff"
        strokeOpacity=".12"
        strokeWidth="2"
      />
      <path
        d={SHIELD}
        fill="none"
        stroke={`url(#${gradient})`}
        strokeWidth={rank === "legendary" ? 5.5 : 4.5}
        strokeLinejoin="round"
      />
      {rank === "legendary" && (
        <g fill={metal[0]}>
          <path d="M32 0l2 4-2 2-2-2z" />
          <circle cx="7" cy="12" r="1.6" />
          <circle cx="57" cy="12" r="1.6" />
        </g>
      )}
      {center}
    </svg>
  );
}
