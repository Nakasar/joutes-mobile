import type { Game, GameExport } from "../api/types";

/**
 * La fiche d'un jeu telle que son export la porte, au format de l'API.
 *
 * `null` pour un document d'avant décembre 2026, qui ne donne que le nom : une
 * fiche sans fonctionnalités se lirait comme un jeu qui n'en a aucune.
 */
export function gameFromExport({ game }: Pick<GameExport, "game">): Game | null {
  if (!game?.id || !game.slug || !game.name || !game.features) return null;
  return {
    _id: game.id,
    slug: game.slug,
    name: game.name,
    type: game.type,
    description: game.description,
    color: game.color,
    icon: game.icon,
    banner: game.banner,
    links: game.links,
    features: game.features,
  };
}
