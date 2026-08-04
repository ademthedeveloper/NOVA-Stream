import { NextResponse } from "next/server";
import { searchMulti } from "@/lib/tmdb";
import type { Media, MultiSearchResult } from "@/lib/types";

export const dynamic = "force-dynamic";

// Group multi-search results into tidy buckets for the UI.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";

  if (!query) {
    return NextResponse.json({ movies: [], tv: [], people: [] });
  }

  try {
    const data = await searchMulti(query);
    const movies: Media[] = [];
    const tv: Media[] = [];
    const people: MultiSearchResult[] = [];

    for (const item of data.results) {
      if (item.media_type === "movie") movies.push(item as Media);
      else if (item.media_type === "tv") tv.push(item as Media);
      else if (item.media_type === "person") people.push(item);
    }

    return NextResponse.json({
      movies: movies.slice(0, 8),
      tv: tv.slice(0, 8),
      people: people.slice(0, 6),
      total: data.total_results,
    });
  } catch {
    return NextResponse.json(
      { movies: [], tv: [], people: [], error: "Search temporarily unavailable" },
      { status: 200 }
    );
  }
}
