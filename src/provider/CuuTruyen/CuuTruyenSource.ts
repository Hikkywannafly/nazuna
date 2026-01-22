import { sourceInfo } from "@/constants/sources";
import { findBestMatch } from "@/lib/titleMatcher";
import type { IMangaSource, SourceSearchResult } from "@/provider/core";
import type { UChapter, UManga, UPage } from "@/types/manga";
import { CuuTruyenParser } from "./CuuTruyenParser";

/**
 * CuuTruyen source implementing IMangaSource interface
 */
export class CuuTruyenSource implements IMangaSource {
  readonly id = "cuutruyen";
  readonly name = "Cứu Truyện";
  readonly baseUrl = "https://cuutruyen.net";
  readonly language = "vi";
  readonly isNsfw = false;

  private parser: CuuTruyenParser;

  constructor() {
    this.parser = new CuuTruyenParser({
      domain: [sourceInfo.cuutruyen.baseUrl],
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      pageSize: 20,
      source: sourceInfo.cuutruyen.name,
      locale: "vi",
    });
  }

  async search(query: string, _page = 1): Promise<SourceSearchResult[]> {
    try {
      const results = await this.parser.getChapterList(query);
      return results.map((item) => ({
        id: item.id,
        slug: item.url?.replace("/api/v2/mangas/", ""),
        title: item.title,
        altTitles: [],
        coverUrl: item.coverUrl || null,
      }));
    } catch {
      return [];
    }
  }

  async searchWithAlternatives(
    queries: string[],
  ): Promise<SourceSearchResult | null> {
    for (const query of queries) {
      if (!query || query.length < 2) continue;

      try {
        const results = await this.search(query);
        if (results.length > 0) {
          const bestMatch = findBestMatch(queries, results, 0.5);
          if (bestMatch) return bestMatch;
          // If no good fuzzy match, return first result
          return results[0];
        }
      } catch {}
    }
    return null;
  }

  async getMangaDetails(mangaId: string): Promise<UManga> {
    const url = `/api/v2/mangas/${mangaId}`;
    return this.parser.getDetails(url);
  }

  async getChapterList(mangaId: string): Promise<UChapter[]> {
    return this.parser.getChapterListByMangaId(mangaId);
  }

  async getPages(chapterId: string): Promise<UPage[]> {
    return this.parser.getPages(chapterId);
  }
}
