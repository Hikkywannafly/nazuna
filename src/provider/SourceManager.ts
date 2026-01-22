import { sourceRegistry } from "@/provider/core";
import { ensureSourcesRegistered } from "@/provider/sources";
import type { UChapter, UPage } from "@/types/manga";

// Ensure sources are registered
ensureSourcesRegistered();

/**
 * Fetch chapter pages from a source
 * @deprecated Use useChapterPages hook instead
 */
export async function fetchChapterPages(
  source: string,
  chapterId: string,
): Promise<UPage[]> {
  const mangaSource = sourceRegistry.get(source);
  if (mangaSource) {
    return mangaSource.getPages(chapterId);
  }

  // Fallback to old API routes for backward compatibility
  const sourceMap: Record<string, string> = {
    source1: "/api/cuutruyen/chapter",
    source2: "/api/truyenqq/chapter",
    source3: "/api/hangtruyen/chapter",
  };

  const apiUrl = sourceMap[source];
  if (!apiUrl) return [];

  const res = await fetch(`${apiUrl}?name=${encodeURIComponent(chapterId)}`);
  if (!res.ok) return [];

  const json = await res.json();
  return json.data || [];
}

/**
 * Fetch chapter list from a source
 * @deprecated Use useChapterList hook instead
 */
export async function fetchChapterList(
  source: string,
  mangaId: string,
): Promise<UChapter[]> {
  const mangaSource = sourceRegistry.get(source);
  if (mangaSource) {
    return mangaSource.getChapterList(mangaId);
  }

  // Fallback to old API routes for backward compatibility
  const sourceMap: Record<string, string> = {
    source1: "/api/cuutruyen/chapters",
    source2: "/api/truyenqq/chapters",
    source3: "/api/hangtruyen/chapters",
  };

  const apiUrl = sourceMap[source];
  if (!apiUrl) return [];

  const res = await fetch(`${apiUrl}?name=${encodeURIComponent(mangaId)}`);
  if (!res.ok) return [];

  const json = await res.json();
  return json.data || [];
}
