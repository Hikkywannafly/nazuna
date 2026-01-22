import { sourceInfo } from "@/constants/sources";
import type { IMangaSource, SourceSearchResult } from "@/provider/core";
import type { UChapter, UManga, UPage } from "@/types/manga";
import { HangTruyenParser } from "./HangTruyenParser";

/**
 * HangTruyen source implementing IMangaSource interface
 */
export class HangTruyenSource implements IMangaSource {
  readonly id = "hangtruyen";
  readonly name = "Hang Truyện";
  readonly baseUrl = "https://hangtruyen.org";
  readonly language = "vi";
  readonly isNsfw = false;

  private parser: HangTruyenParser;

  constructor() {
    this.parser = new HangTruyenParser({
      domain: ["hangtruyen.org"],
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
      pageSize: 20,
      source: sourceInfo.hangtruyen.name,
      locale: "vi",
    });
  }

  async search(query: string, _page = 1): Promise<SourceSearchResult[]> {
    try {
      const result = await this.parser.searchMangaID(query);
      if (!result) return [];

      return [
        {
          id: result.id,
          slug: result.sources?.[0]?.sourceId,
          title: result.title,
          altTitles: result.altTitles || [],
          coverUrl: result.coverUrl,
        },
      ];
    } catch {
      return [];
    }
  }

  async searchWithAlternatives(
    queries: string[],
  ): Promise<SourceSearchResult | null> {
    // HangTruyen supports viName as second parameter
    const viNames = queries.filter((q) =>
      /[\u00C0-\u024F\u1E00-\u1EFF]/.test(q),
    );
    const otherNames = queries.filter(
      (q) => !/[\u00C0-\u024F\u1E00-\u1EFF]/.test(q),
    );

    for (const query of [...otherNames, ...viNames]) {
      if (!query || query.length < 2) continue;

      try {
        // Try with Vietnamese name as fallback
        const viName = viNames.find((v) => v !== query);
        const result = await this.parser.searchMangaID(query, viName);

        if (result) {
          return {
            id: result.id,
            slug: result.sources?.[0]?.sourceId,
            title: result.title,
            altTitles: result.altTitles || [],
            coverUrl: result.coverUrl,
            similarity: 1,
          };
        }
      } catch {}
    }
    return null;
  }

  async getMangaDetails(mangaId: string): Promise<UManga> {
    return this.parser.getDetails(mangaId);
  }

  async getChapterList(mangaId: string): Promise<UChapter[]> {
    return this.parser.getChapterListByMangaId(mangaId);
  }

  async getPages(chapterId: string): Promise<UPage[]> {
    return this.parser.getPages(chapterId);
  }
}
