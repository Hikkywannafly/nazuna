import { sourceRegistry } from "@/provider/core";
import { ensureSourcesRegistered } from "@/provider/sources";
import { type NextRequest, NextResponse } from "next/server";

// Ensure sources are registered
ensureSourcesRegistered();

interface RouteParams {
  params: Promise<{
    source: string;
    action: string;
  }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  const { source: sourceId, action } = await params;
  const { searchParams } = new URL(request.url);

  const source = sourceRegistry.get(sourceId);
  if (!source) {
    return NextResponse.json(
      { error: `Source "${sourceId}" not found` },
      { status: 404 },
    );
  }

  try {
    switch (action) {
      case "search": {
        const query = searchParams.get("q");
        if (!query) {
          return NextResponse.json(
            { error: "Missing query parameter 'q'" },
            { status: 400 },
          );
        }
        const results = await source.search(query);
        return NextResponse.json({ data: results });
      }

      case "details": {
        const id = searchParams.get("id");
        if (!id) {
          return NextResponse.json(
            { error: "Missing query parameter 'id'" },
            { status: 400 },
          );
        }
        const manga = await source.getMangaDetails(id);
        return NextResponse.json({ data: manga });
      }

      case "chapters": {
        const mangaId = searchParams.get("id") || searchParams.get("name");
        if (!mangaId) {
          return NextResponse.json(
            { error: "Missing query parameter 'id' or 'name'" },
            { status: 400 },
          );
        }
        const chapters = await source.getChapterList(mangaId);
        return NextResponse.json({ data: chapters });
      }

      case "pages": {
        const chapterId = searchParams.get("id") || searchParams.get("name");
        if (!chapterId) {
          return NextResponse.json(
            { error: "Missing query parameter 'id'" },
            { status: 400 },
          );
        }
        const pages = await source.getPages(chapterId);
        return NextResponse.json({ data: pages });
      }

      case "info": {
        return NextResponse.json({
          data: {
            id: source.id,
            name: source.name,
            baseUrl: source.baseUrl,
            language: source.language,
            isNsfw: source.isNsfw,
          },
        });
      }

      default:
        return NextResponse.json(
          { error: `Unknown action "${action}"` },
          { status: 400 },
        );
    }
  } catch (error: any) {
    console.error(`[API] Error in ${sourceId}/${action}:`, error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 },
    );
  }
}
