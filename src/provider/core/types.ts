import type { UChapter, UManga, UPage } from "@/types/manga";

/**
 * Search result from a manga source
 */
export interface SourceSearchResult {
  id: string;
  slug?: string;
  title: string;
  altTitles: string[];
  coverUrl: string | null;
  similarity?: number; // Fuzzy match score (0-1)
}

/**
 * Core interface for all manga sources
 * Follows Kotatsu/Tachiyomi extension pattern
 */
export interface IMangaSource {
  // Source metadata
  readonly id: string; // 'cuutruyen', 'hangtruyen', 'truyenqq'
  readonly name: string; // Display name: 'Cứu Truyện'
  readonly baseUrl: string;
  readonly language: string;
  readonly isNsfw: boolean;

  /**
   * Search for manga by query
   */
  search(query: string, page?: number): Promise<SourceSearchResult[]>;

  /**
   * Search with multiple title variants (for better matching)
   * Returns the best match or null
   */
  searchWithAlternatives?(
    queries: string[],
  ): Promise<SourceSearchResult | null>;

  /**
   * Get full manga details including chapters
   */
  getMangaDetails(mangaId: string): Promise<UManga>;

  /**
   * Get chapter list for a manga
   */
  getChapterList(mangaId: string): Promise<UChapter[]>;

  /**
   * Get pages for a chapter
   */
  getPages(chapterId: string): Promise<UPage[]>;
}

/**
 * Source configuration stored in registry
 */
export interface SourceConfig {
  source: IMangaSource;
  priority: number; // Higher = preferred
  isActive: boolean;
}

/**
 * Mapping between Anilist and source manga IDs
 */
export interface MangaMapping {
  anilistId: number;
  sourceName: string;
  sourceId: string;
  sourceSlug?: string;
  title?: string;
  confidence: number; // 1.0 = manual/confirmed
}
