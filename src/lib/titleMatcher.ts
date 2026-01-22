import type { SourceSearchResult } from "@/provider/core";

/**
 * Normalize title for matching
 * Removes special characters, normalizes spaces, lowercase
 */
export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
    .replace(/[^\w\s]/g, " ") // Replace special chars with space
    .replace(/\s+/g, " ") // Normalize multiple spaces
    .trim();
}

/**
 * Remove season/part markers from title
 * e.g., "One Piece Season 2" -> "One Piece"
 */
export function removeSeasonMarkers(title: string): string {
  return title
    .replace(/\s*(season|part|mùa|phần)\s*\d+/gi, "")
    .replace(/\s*(s|p)\d+$/i, "")
    .replace(/\s+\d+(st|nd|rd|th)\s+season/i, "")
    .replace(/\s+II+$/i, "")
    .replace(/\s+\d+$/g, "")
    .trim();
}

/**
 * Calculate Levenshtein distance between two strings
 */
function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1,
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

/**
 * Calculate similarity score between two strings (0-1)
 */
export function calculateSimilarity(str1: string, str2: string): number {
  const s1 = normalizeTitle(str1);
  const s2 = normalizeTitle(str2);

  if (s1 === s2) return 1;

  const maxLength = Math.max(s1.length, s2.length);
  if (maxLength === 0) return 1;

  const distance = levenshteinDistance(s1, s2);
  return 1 - distance / maxLength;
}

/**
 * Check if title contains query (partial match)
 */
export function containsMatch(title: string, query: string): boolean {
  const normalizedTitle = normalizeTitle(title);
  const normalizedQuery = normalizeTitle(query);
  return normalizedTitle.includes(normalizedQuery);
}

/**
 * Interface for Anilist media data used for title generation
 */
interface AnilistTitleData {
  title?: {
    romaji?: string;
    english?: string;
    native?: string;
    userPreferred?: string;
  };
  synonyms?: string[];
  translations?: Array<{ vi?: string }>;
}

/**
 * Generate all possible title variants from Anilist data
 */
export function generateTitleVariants(anilistData: AnilistTitleData): string[] {
  const variants = new Set<string>();

  // Main titles
  if (anilistData.title?.userPreferred) {
    variants.add(anilistData.title.userPreferred);
  }
  if (anilistData.title?.romaji) {
    variants.add(anilistData.title.romaji);
  }
  if (anilistData.title?.english) {
    variants.add(anilistData.title.english);
  }
  if (anilistData.title?.native) {
    variants.add(anilistData.title.native);
  }

  // Vietnamese translations from MangaDex
  anilistData.translations?.forEach((t) => {
    if (t.vi) variants.add(t.vi);
  });

  // Synonyms
  anilistData.synonyms?.forEach((s) => {
    if (s) variants.add(s);
  });

  // Also add versions without season markers
  const withoutSeasons: string[] = [];
  variants.forEach((title) => {
    const cleaned = removeSeasonMarkers(title);
    if (cleaned !== title && cleaned.length > 3) {
      withoutSeasons.push(cleaned);
    }
  });
  withoutSeasons.forEach((t) => variants.add(t));

  return Array.from(variants).filter(Boolean);
}

/**
 * Find the best match from search results for given queries
 */
export function findBestMatch(
  queries: string[],
  candidates: SourceSearchResult[],
  threshold = 0.6,
): SourceSearchResult | null {
  if (candidates.length === 0) return null;

  let bestMatch: SourceSearchResult | null = null;
  let bestScore = 0;

  for (const query of queries) {
    for (const candidate of candidates) {
      // Check main title
      const titleScore = calculateSimilarity(query, candidate.title);

      // Check alt titles
      let altScore = 0;
      for (const altTitle of candidate.altTitles || []) {
        const score = calculateSimilarity(query, altTitle);
        if (score > altScore) altScore = score;
      }

      const maxScore = Math.max(titleScore, altScore);

      if (maxScore > bestScore) {
        bestScore = maxScore;
        bestMatch = { ...candidate, similarity: maxScore };
      }

      // Perfect match, return immediately
      if (maxScore >= 0.95) {
        return { ...candidate, similarity: maxScore };
      }
    }
  }

  return bestScore >= threshold ? bestMatch : null;
}
