import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { remarkLiteralHeadings, remarkRichText } from "../lib/rich-text/remark";
import { isSafeUrl } from "../lib/safe-url";

/**
 * Prose écrite par un joueur : description d'un deck, section d'un guide.
 *
 * Distinct de `GameMarkdown`, qui rend du contenu de jeu **prétraité** — texte
 * de carte, errata — où les mots-clés et les noms de cartes ont été encodés en
 * pseudo-liens. Ici rien n'a été annoté : ce qui est écrit est ce qui s'affiche,
 * et un `card://` tapé à la main ne doit surtout pas devenir un lien.
 *
 * Les liens sortants s'ouvrent dans le navigateur du système, et seuls
 * `http(s)` passent : un `javascript:` collé dans une description ne doit pas
 * se retrouver dans un `href`.
 *
 * `headings={false}` pour un champ que l'éditeur compact du site remplit (et
 * qui était du texte brut) : un `# …` y reste du texte.
 */
export function UserMarkdown({ children, headings = true }: { children: string; headings?: boolean }) {
  return (
    <div className="user-markdown">
      <ReactMarkdown
        remarkPlugins={headings ? [remarkGfm, remarkRichText] : [remarkGfm, remarkLiteralHeadings, remarkRichText]}
        urlTransform={(url) => (isSafeUrl(url) ? url : "")}
        components={{
          // Seules les images de Joutes s'affichent : une image d'ailleurs ferait
          // charger une adresse tierce à chaque lecteur. Les autres restent un lien.
          img: ({ src, alt }) =>
            typeof src === "string" && isJoutesImage(src) ? (
              <img src={src} alt={alt ?? ""} loading="lazy" style={{ maxWidth: "100%" }} />
            ) : typeof src === "string" && src ? (
              <a href={src} target="_blank" rel="noopener noreferrer">
                {alt || src}
              </a>
            ) : null,
          a: ({ href, children: content }) =>
            href ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {content}
              </a>
            ) : (
              <>{content}</>
            ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

/** Le stockage d'images de Joutes (même règle que lib/media/blob-image-url.ts du site). */
function isJoutesImage(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "blob.vercel-storage.com" || url.hostname.endsWith(".public.blob.vercel-storage.com"));
  } catch {
    return false;
  }
}
