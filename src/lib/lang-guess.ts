/**
 * Devine la langue d'un texte court (fr, en, it, es, zh) à partir des mots-outils les plus fréquents.
 * Sert seulement à masquer le bouton « Traduire automatiquement » quand le texte est déjà dans la langue du visiteur :
 * en cas de doute, renvoie null (le bouton reste affiché).
 */
const STOPWORDS: Record<string, string[]> = {
  fr: ["le", "la", "les", "des", "du", "un", "une", "et", "est", "pour", "dans", "avec", "sur", "nous", "vous", "en", "au", "aux", "qui", "que", "de", "ce", "cette", "nos", "votre", "sont", "par", "pas", "ou"],
  en: ["the", "and", "of", "to", "in", "for", "with", "on", "we", "you", "is", "are", "our", "your", "a", "an", "from", "by", "this", "that", "it", "be", "as", "at", "or"],
  it: ["il", "lo", "gli", "della", "delle", "del", "di", "e", "è", "per", "con", "su", "noi", "una", "uno", "nel", "nella", "che", "sono", "la", "le", "dei", "al", "alla", "da"],
  es: ["el", "los", "las", "del", "de", "y", "es", "para", "con", "en", "nosotros", "una", "uno", "que", "son", "por", "su", "sus", "al", "la", "como", "más", "lo", "o", "se"],
};

export function guessLanguage(text: string | null | undefined): string | null {
  const t = (text ?? "").trim();
  if (t.length < 3) return null;
  const cjk = (t.match(/[㐀-鿿]/g) ?? []).length;
  if (cjk / t.replace(/\s/g, "").length > 0.2) return "zh";
  const words = t.toLowerCase().match(/[a-zà-ÿ']+/g) ?? [];
  if (words.length < 3) return null;
  const scores = Object.entries(STOPWORDS)
    .map(([lang, list]) => [lang, words.reduce((n, w) => n + (list.includes(w.replace(/^[ldcjnsm]'|^qu'/, "")) || list.includes(w) ? 1 : 0), 0)] as const)
    .sort((a, b) => b[1] - a[1]);
  const [best, second] = scores;
  if (!best || best[1] < 2 || best[1] < (second?.[1] ?? 0) * 1.5) return null;
  return best[0];
}
