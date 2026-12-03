import {
  Award, BookOpen, Box, Brush, Bug, Cake, Calendar, Code, Compass, Copy, Crown, Dices, Eye, Flag, Flame, Gamepad2,
  Gavel, Gem, Ghost, Gift, Hammer, Handshake, Heart, Languages, LayoutGrid, Layers, Library, Lightbulb, MapPin, Medal,
  MessageSquare, Package, Paintbrush, Rocket, Scale, Shield, Snowflake, Sparkles, Star, Sword, Swords, Trophy,
  UserCheck, Users, UsersRound, Wand, type LucideIcon,
} from "lucide-react";

/**
 * Les emblèmes qu'on peut dessiner au centre d'un écu, par nom — copie de
 * `components/achievements/emblems.ts` de joutes-app, à garder identique.
 *
 * Une liste fermée plutôt que tout lucide : le formulaire d'administration la
 * propose, et un nom inconnu en base retombe sur l'étoile au lieu de casser.
 */
export const EMBLEMS: Record<string, LucideIcon> = {
  award: Award, "book-open": BookOpen, box: Box, brush: Brush, bug: Bug, cake: Cake, calendar: Calendar, code: Code,
  compass: Compass, copy: Copy, crown: Crown, dices: Dices, eye: Eye, flag: Flag, flame: Flame, "gamepad-2": Gamepad2,
  gavel: Gavel, gem: Gem, ghost: Ghost, gift: Gift, hammer: Hammer, handshake: Handshake, heart: Heart, languages: Languages,
  "layout-grid": LayoutGrid, layers: Layers, library: Library, lightbulb: Lightbulb, "map-pin": MapPin, medal: Medal,
  "message-square": MessageSquare, package: Package, paintbrush: Paintbrush, rocket: Rocket, scale: Scale,
  shield: Shield, snowflake: Snowflake, sparkles: Sparkles, star: Star, sword: Sword, swords: Swords, trophy: Trophy,
  "user-check": UserCheck, users: Users, "users-round": UsersRound, wand: Wand,
};

export const EMBLEM_NAMES = Object.keys(EMBLEMS).sort();

export function emblemIcon(name: string | undefined): LucideIcon {
  return (name && EMBLEMS[name]) || Star;
}
