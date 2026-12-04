const MOTS = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"];

// "Quatre niveaux…" with 3 items -> "Trois niveaux…". Leaves the title alone
// if it doesn't start with a number (word or digits) or if count is out of range.
export function titreAvecNombre(titre: string, count: number): string {
  if (count < 2 || count >= MOTS.length) return titre;
  const match = titre.match(/^(\s*)(\p{L}+|\d+)(?=\s)/u);
  if (!match) return titre;
  const [, espace, mot] = match;
  const estChiffre = /^\d+$/.test(mot);
  if (!estChiffre && !MOTS.includes(mot.toLowerCase())) return titre;
  let nouveau = estChiffre ? String(count) : MOTS[count];
  if (!estChiffre && mot[0] === mot[0].toUpperCase()) nouveau = nouveau[0].toUpperCase() + nouveau.slice(1);
  if (!estChiffre && mot === mot.toUpperCase()) nouveau = nouveau.toUpperCase();
  return espace + nouveau + titre.slice(match[0].length);
}
