/**
 * Normalises text for forgiving search in Arabic and English:
 * strips Arabic diacritics/tatweel, unifies alef/ya/ta-marbuta forms,
 * Arabic-Indic digits, Latin accents and punctuation.
 */
export function normalizeSearch(s: string): string {
  return s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[̀-ͯ]/g, "") // Latin accents
    .replace(/[ً-ٰٟـ]/g, "") // Arabic diacritics + tatweel
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/['’‘`"]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** True when every word of the query appears somewhere in the haystack. */
export function matchesQuery(haystack: string, query: string): boolean {
  const words = normalizeSearch(query).split(" ").filter(Boolean);
  return words.every((w) => haystack.includes(w));
}
