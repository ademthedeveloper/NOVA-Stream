import { NextResponse } from "next/server";
import {
  discoverMovies,
  discoverTV,
  getPopularMovies,
  getTopRatedMovies,
  getNowPlaying,
  getUpcoming,
  getPopularTV,
  getTopRatedTV,
  getTrending,
  getTrendingMovies,
  getTrendingTV,
  validMedia,
} from "@/lib/tmdb";
import type { Media } from "@/lib/types";

export const dynamic = "force-dynamic";

// Generic server-side browse endpoint powering infinite scroll.
// Keeps the TMDb key server-side while letting the client paginate.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind") ?? "popular-movies";
  const genre = searchParams.get("genre");
  const sort = searchParams.get("sort") ?? "popularity.desc";
  const window = (searchParams.get("window") as "day" | "week") ?? "week";
  const lang = searchParams.get("lang") ?? "";
  const provider = searchParams.get("provider");
  const page = Math.min(Math.max(Number(searchParams.get("page") ?? 1), 1), 500);

  let results: Media[] = [];
  try {
    switch (kind) {
      case "popular-movies":
        results = (await getPopularMovies(page)).results;
        break;
      case "top-rated-movies":
        results = (await getTopRatedMovies(page)).results;
        break;
      case "now-playing":
        results = (await getNowPlaying(page)).results;
        break;
      case "upcoming":
        results = (await getUpcoming(page)).results;
        break;
      case "popular-tv":
        results = (await getPopularTV(page)).results;
        break;
      case "top-rated-tv":
        results = (await getTopRatedTV(page)).results;
        break;
      case "trending":
        results = (await getTrending(window, page)).results;
        break;
      case "trending-movies":
        results = (await getTrendingMovies(window)).results;
        break;
      case "trending-tv":
        results = (await getTrendingTV(window)).results;
        break;
      case "genre":
        results = (await discoverMovies({ genre: genre ? Number(genre) : undefined, sort, page })).results;
        break;
      case "genre-tv":
        results = (await discoverTV({ genre: genre ? Number(genre) : undefined, sort, page })).results;
        break;
      default:
        results = (await getPopularMovies(page)).results;
    }
    return NextResponse.json({ results: results.filter(validMedia), page });
  } catch {
    return NextResponse.json({ results: [], page, error: true }, { status: 200 });
  }
}
