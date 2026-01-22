import { createClient } from "@/lib/supabase/client";
import type { MangaMapping } from "@/provider/core";

/**
 * Get cached mapping from database
 */
export async function getCachedMapping(
  anilistId: number,
  sourceName: string,
): Promise<MangaMapping | null> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("manga_mappings")
    .select("*")
    .eq("anilist_id", anilistId)
    .eq("source_name", sourceName)
    .maybeSingle();

  if (error || !data) return null;

  return {
    anilistId: data.anilist_id,
    sourceName: data.source_name,
    sourceId: data.source_id,
    sourceSlug: data.source_slug,
    title: data.title,
    confidence: data.confidence,
  };
}

/**
 * Get all cached mappings for an Anilist ID
 */
export async function getAllMappings(
  anilistId: number,
): Promise<MangaMapping[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("manga_mappings")
    .select("*")
    .eq("anilist_id", anilistId);

  if (error || !data) return [];

  return data.map((row: Record<string, unknown>) => ({
    anilistId: row.anilist_id as number,
    sourceName: row.source_name as string,
    sourceId: row.source_id as string,
    sourceSlug: row.source_slug as string | undefined,
    title: row.title as string | undefined,
    confidence: row.confidence as number,
  }));
}

/**
 * Save mapping to database (upsert)
 */
export async function saveMapping(mapping: MangaMapping): Promise<boolean> {
  const supabase = createClient();

  const { error } = await supabase.from("manga_mappings").upsert(
    {
      anilist_id: mapping.anilistId,
      source_name: mapping.sourceName,
      source_id: mapping.sourceId,
      source_slug: mapping.sourceSlug,
      title: mapping.title,
      confidence: mapping.confidence,
    },
    {
      onConflict: "anilist_id,source_name",
    },
  );

  return !error;
}

/**
 * Delete a mapping
 */
export async function deleteMapping(
  anilistId: number,
  sourceName: string,
): Promise<boolean> {
  const supabase = createClient();

  const { error } = await supabase
    .from("manga_mappings")
    .delete()
    .eq("anilist_id", anilistId)
    .eq("source_name", sourceName);

  return !error;
}

/**
 * Update mapping confidence (e.g., user confirmed)
 */
export async function confirmMapping(
  anilistId: number,
  sourceName: string,
): Promise<boolean> {
  const supabase = createClient();

  const { error } = await supabase
    .from("manga_mappings")
    .update({ confidence: 1.0 })
    .eq("anilist_id", anilistId)
    .eq("source_name", sourceName);

  return !error;
}
