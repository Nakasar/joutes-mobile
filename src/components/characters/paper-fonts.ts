import { useEffect } from "react";
import type { SheetTheme } from "../../sheets/template";

/** Les polices de chaque habillage, demandées seulement quand on l'ouvre (hors ligne : Georgia et consorts). */
const FONTS: Partial<Record<SheetTheme, string>> = {
  starwars: "family=Rajdhani:wght@500;600;700",
  dnd: "family=Cinzel:wght@600;700&family=EB+Garamond:wght@400;600;700",
  cthulhu: "family=Special+Elite&family=Courier+Prime:wght@400;700",
  onering: "family=Uncial+Antiqua&family=Alegreya:ital,wght@0,400;0,600;0,700;1,400&family=Alegreya+SC:wght@500;700",
  septmer: "family=EB+Garamond:wght@400;600;700&family=Alegreya+Sans+SC:wght@700;800",
  tedeum: "family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC",
  vampire: "family=Bodoni+Moda:ital,wght@0,500;0,600;1,500&family=Cabin:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600",
  alien: "family=Share+Tech+Mono&family=Montserrat:wght@500;600;700",
  l5r: "family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Fira+Sans+Condensed:wght@500;600",
};

export function usePaperFonts(theme: SheetTheme) {
  useEffect(() => {
    const id = `sheet-fonts-${theme}`;
    if (!FONTS[theme] || document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${FONTS[theme]}&display=swap`;
    document.head.append(link);
  }, [theme]);
}
