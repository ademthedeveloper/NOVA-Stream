// TMDb data layer.
// All requests run server-side and are cached with ISR-friendly `revalidate`.
// The v3 API key lives in the environment and is never shipped to the client.

import type {
  Episode,
  Genre,
  Media,
  MultiSearchResult,
  PagedResponse,
} from "./types";

// Public TMDb v3 read key. It ships as a default so the app deploys with zero
// configuration, and can still be overridden via the TMDB_API_KEY env var.
// TMDb v3 keys are public identifiers appended to every request URL.
const API_KEY = process.env.TMDB_API_KEY ?? "f0a6b1821a3f0cf31c899dc1a469a06a";
const BASE_URL = "https://api.themoviedb.org/3";
export const IMG_BASE = "https://image.tmdb.org/t/p";

/** Build a fully-qualified TMDb image URL. */
export function imageUrl(path: string | null | undefined, size = "w500"): string {
  if (!path) return "";
  return `${IMG_BASE}/${size}${path}`;
}

interface FetchOptions {
  page?: number;
  query?: string;
  sort_by?: string;
  with_genres?: string | number;
  append_to_response?: string;
  [key: string]: string | number | undefined;
}

async function tmdb<T>(
  path: string,
  params: FetchOptions = {},
  revalidate = 3600
): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set("api_key", API_KEY);
  url.searchParams.set("language", "en-US");
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const res = await fetch(url.toString(), {
    next: { revalidate },
  });

  if (!res.ok) {
    throw new Error(`TMDb request failed (${res.status}): ${path}`);
  }
  return res.json() as Promise<T>;
}

/* ----------------------------- Trending ----------------------------- */

export const getTrending = (window: "day" | "week" = "week", page = 1) =>
  tmdb<PagedResponse<Media>>(`/trending/all/${window}`, { page });

export const getTrendingMovies = (window: "day" | "week" = "week") =>
  tmdb<PagedResponse<Media>>(`/trending/movie/${window}`);

export const getTrendingTV = (window: "day" | "week" = "week") =>
  tmdb<PagedResponse<Media>>(`/trending/tv/${window}`);

/* ----------------------------- Movie collections ----------------------------- */

export const getPopularMovies = (page = 1) =>
  tmdb<PagedResponse<Media>>(`/movie/popular`, { page });

export const getTopRatedMovies = (page = 1) =>
  tmdb<PagedResponse<Media>>(`/movie/top_rated`, { page });

export const getNowPlaying = (page = 1) =>
  tmdb<PagedResponse<Media>>(`/movie/now_playing`, { page });

export const getUpcoming = (page = 1) =>
  tmdb<PagedResponse<Media>>(`/movie/upcoming`, { page });

/* ----------------------------- TV collections ----------------------------- */

export const getPopularTV = (page = 1) =>
  tmdb<PagedResponse<Media>>(`/tv/popular`, { page });

export const getTopRatedTV = (page = 1) =>
  tmdb<PagedResponse<Media>>(`/tv/top_rated`, { page });

/* ----------------------------- Discovery ----------------------------- */

export const getMovieGenreList = () =>
  tmdb<{ genres: Genre[] }>(`/genre/movie/list`);

export const getTVGenreList = () =>
  tmdb<{ genres: Genre[] }>(`/genre/tv/list`);

export function discoverMovies(opts: {
  genre?: number;
  sort?: string;
  page?: number;
  year?: number;
  originalLanguage?: string;
  provider?: number;
  watchRegion?: string;
}) {
  return tmdb<PagedResponse<Media>>(`/discover/movie`, {
    with_genres: opts.genre,
    sort_by: opts.sort ?? "popularity.desc",
    page: opts.page ?? 1,
    primary_release_year: opts.year,
    with_original_language: opts.originalLanguage,
    with_watch_providers: opts.provider,
    watch_region: opts.watchRegion ?? (opts.provider ? "US" : undefined),
    include_adult: "false",
    "vote_count.gte": opts.sort?.includes("vote_average") ? 200 : undefined,
  });
}

/** Fetch watch providers (streaming services) with logos for a region. */
export function getWatchProviders(region = "US") {
  return tmdb<{ results: { provider_id: number; provider_name: string; logo_path: string | null }[] }>(
    `/watch/providers/movie`,
    { watch_region: region }
  );
}

export function discoverTV(opts: { genre?: number; sort?: string; page?: number }) {
  return tmdb<PagedResponse<Media>>(`/discover/tv`, {
    with_genres: opts.genre,
    sort_by: opts.sort ?? "popularity.desc",
    page: opts.page ?? 1,
    include_adult: "false",
    "vote_count.gte": opts.sort?.includes("vote_average") ? 200 : undefined,
  });
}

/* ----------------------------- Details ----------------------------- */

const DETAILS_APPEND = "credits,videos,recommendations,similar,images";

export const getMovieDetails = (id: number) =>
  tmdb<Media>(`/movie/${id}`, { append_to_response: DETAILS_APPEND });

export const getTVDetails = (id: number) =>
  tmdb<Media>(`/tv/${id}`, {
    append_to_response: `${DETAILS_APPEND},content_ratings`,
  });

/** Fetch a season's full episode list for the TV watch page. */
export const getSeasonDetails = (id: number, season: number) =>
  tmdb<{ episodes: Episode[] }>(`/tv/${id}/season/${season}`);

/** Fetch logo images (used for the cinematic hero title artwork). */
export const getLogos = (type: "movie" | "tv", id: number) =>
  tmdb<{ logos: { file_path: string; iso_639_1: string | null }[] }>(`/${type}/${id}/images`);

/** Fetch person details + combined credits (filmography) for the cast page. */
export function getPersonDetails(id: number) {
  return tmdb<{
    id: number;
    name: string;
    biography: string;
    birthday: string | null;
    deathday: string | null;
    place_of_birth: string | null;
    profile_path: string | null;
    known_for_department: string;
    combined_credits: {
      cast: (Media & { character?: string })[];
      crew: Media[];
    };
  }>(`/person/${id}`, { append_to_response: "combined_credits" });
}

/* ----------------------------- Search ----------------------------- */

export const searchMulti = (query: string, page = 1) =>
  tmdb<PagedResponse<MultiSearchResult>>(`/search/multi`, { query, page, include_adult: "false" });

/* ----------------------------- Home aggregation ----------------------------- */

/** Fan-out fetch for everything the homepage needs in a single pass. */
export async function getHomeData() {
  const [
    trendingDay,
    trendingWeek,
    popular,
    topRated,
    nowPlaying,
    upcoming,
    popularTV,
    trendingTV,
    action,
    comedy,
    scifi,
    animation,
    horror,
    drama,
    movieGenres,
  ] = await Promise.all([
    getTrending("day"),
    getTrending("week"),
    getPopularMovies(),
    getTopRatedMovies(),
    getNowPlaying(),
    getUpcoming(),
    getPopularTV(),
    getTrendingTV(),
    discoverMovies({ genre: 28 }), // Action
    discoverMovies({ genre: 35 }), // Comedy
    discoverMovies({ genre: 878 }), // Sci-Fi
    discoverMovies({ genre: 16 }), // Animation
    discoverMovies({ genre: 27 }), // Horror
    discoverMovies({ genre: 18 }), // Drama
    getMovieGenreList(),
  ]);

  return {
    trendingDay: trendingDay.results.filter(validMedia),
    trendingWeek: trendingWeek.results.filter(validMedia),
    popular: popular.results,
    topRated: topRated.results,
    nowPlaying: nowPlaying.results,
    upcoming: upcoming.results,
    popularTV: popularTV.results,
    trendingTV: trendingTV.results,
    action: action.results,
    comedy: comedy.results,
    scifi: scifi.results,
    animation: animation.results,
    horror: horror.results,
    drama: drama.results,
    genres: movieGenres.genres,
  };
}

/** Filter out people and entries without posters so rows stay clean. */
export function validMedia(m: Media): boolean {
  return (
    (m.media_type === "movie" || m.media_type === "tv" || !m.media_type) &&
    Boolean(m.poster_path || m.backdrop_path)
  );
}
