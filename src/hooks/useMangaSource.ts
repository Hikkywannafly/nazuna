import { getCachedMapping, saveMapping } from "@/lib/mangaMapping";
import { generateTitleVariants } from "@/lib/titleMatcher";
import type { Media } from "@/types/anilist";
import type { UChapter, UManga, UPage } from "@/types/manga";
import useSWR from "swr";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch");
  const json = await res.json();
  return json.data;
};

interface UseMangaSourceOptions {
  enabled?: boolean;
  revalidateOnFocus?: boolean;
}

/**
 * Search manga from a specific source using Anilist data
 * Automatically handles title variants and caching
 */
export function useMangaFromSource(
  anilistData: Media | null,
  sourceId: string,
  options: UseMangaSourceOptions = {},
) {
  const { enabled = true, revalidateOnFocus = false } = options;

  const { data, error, isLoading, mutate } = useSWR(
    enabled && anilistData ? `manga:${sourceId}:${anilistData.id}` : null,
    async () => {
      if (!anilistData) return null;

      // 1. Check cached mapping first
      const cached = await getCachedMapping(anilistData.id, sourceId);
      if (cached) {
        // Fetch details using cached sourceId
        const detailsRes = await fetch(
          `/api/manga/${sourceId}/details?id=${encodeURIComponent(cached.sourceId)}`,
        );
        if (detailsRes.ok) {
          const json = await detailsRes.json();
          return json.data as UManga;
        }
      }

      // 2. Generate title variants for search
      const titleData = {
        title: {
          romaji: anilistData.title?.romaji ?? undefined,
          english: anilistData.title?.english ?? undefined,
          native: anilistData.title?.native ?? undefined,
          userPreferred: anilistData.title?.userPreferred ?? undefined,
        },
        synonyms: anilistData.synonyms as string[] | undefined,
        translations: anilistData.translations as
          | Array<{ vi?: string }>
          | undefined,
      };
      const variants = generateTitleVariants(titleData);

      // 3. Try searching with each variant
      for (const query of variants) {
        if (!query || query.length < 2) {
          // Skip invalid queries
        } else {
          try {
            const searchRes = await fetch(
              `/api/manga/${sourceId}/search?q=${encodeURIComponent(query)}`,
            );
            if (searchRes.ok) {
              const searchJson = await searchRes.json();
              const results = searchJson.data || [];

              if (results.length > 0) {
                const firstResult = results[0];

                // 4. Cache successful mapping
                await saveMapping({
                  anilistId: anilistData.id,
                  sourceName: sourceId,
                  sourceId: firstResult.id,
                  sourceSlug: firstResult.slug,
                  title: firstResult.title,
                  confidence: 0.8, // Auto-matched
                });

                // 5. Fetch full details
                const detailsRes = await fetch(
                  `/api/manga/${sourceId}/details?id=${encodeURIComponent(firstResult.slug || firstResult.id)}`,
                );
                if (detailsRes.ok) {
                  const detailsJson = await detailsRes.json();
                  return detailsJson.data as UManga;
                }
              }
            }
          } catch {
            // Continue to next variant on error
          }
        }
      }

      return null;
    },
    {
      revalidateOnFocus,
      dedupingInterval: 60000,
      errorRetryCount: 2,
    },
  );

  return {
    data: data || null,
    isLoading,
    error,
    refetch: mutate,
  };
}

/**
 * Get chapter list for a manga from a specific source
 */
export function useChapterList(
  sourceId: string,
  mangaId: string | null,
  options: UseMangaSourceOptions = {},
) {
  const { enabled = true, revalidateOnFocus = false } = options;

  const { data, error, isLoading, mutate } = useSWR<UChapter[]>(
    enabled && mangaId
      ? `/api/manga/${sourceId}/chapters?id=${encodeURIComponent(mangaId)}`
      : null,
    fetcher,
    {
      revalidateOnFocus,
      dedupingInterval: 60000,
    },
  );

  return {
    chapters: data || [],
    isLoading,
    error,
    refetch: mutate,
  };
}

/**
 * Get pages for a chapter from a specific source
 */
export function useChapterPages(
  sourceId: string,
  chapterId: string | null,
  options: UseMangaSourceOptions = {},
) {
  const { enabled = true, revalidateOnFocus = false } = options;

  const { data, error, isLoading, mutate } = useSWR<UPage[]>(
    enabled && chapterId
      ? `/api/manga/${sourceId}/pages?id=${encodeURIComponent(chapterId)}`
      : null,
    fetcher,
    {
      revalidateOnFocus,
      dedupingInterval: 300000, // 5 minutes
    },
  );

  return {
    pages: data || [],
    isLoading,
    error,
    refetch: mutate,
  };
}

/**
 * Get list of available sources
 */
export function useSourceList() {
  const { data, error, isLoading } = useSWR("/api/manga/sources", fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 300000,
  });

  return {
    sources: data || [],
    isLoading,
    error,
  };
}
