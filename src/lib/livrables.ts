import { decodeEntities, texteMinimalHtml } from "./utils.ts";

const sansBalises = (html: string) => html.replace(/<[^>]*>/g, "");

// Splits the "LIVRABLES : a • b" paragraph off a definition, one item per bullet.
export function livrablesDe(definition: string): { texte: string; livrables: string[] } {
  const html = texteMinimalHtml(definition);
  const debut = /^\s*livrables\s*:/i;
  const paragraphe = html
    .match(/<p[^>]*>[\s\S]*?<\/p>/gi)
    ?.find((p) => debut.test(decodeEntities(sansBalises(p))));
  if (!paragraphe) return { texte: html, livrables: [] };
  const livrables = sansBalises(paragraphe)
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(debut, "")
    .split(/•|&bull;|&#8226;/)
    .map((item) => item.trim())
    .filter(Boolean);
  return { texte: html.replace(paragraphe, ""), livrables };
}
