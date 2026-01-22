import { sourceRegistry } from "@/provider/core";
import { ensureSourcesRegistered } from "@/provider/sources";
import { NextResponse } from "next/server";

// Ensure sources are registered
ensureSourcesRegistered();

/**
 * GET /api/manga/sources
 * Returns list of all available sources
 */
export async function GET() {
  const sources = sourceRegistry.getSourceInfo();
  return NextResponse.json({ data: sources });
}
