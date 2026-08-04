// Shared domain types for TMDb responses.
// Movies and TV shows are normalised into a single `Media` shape so the UI
// layer never has to branch between them.

export type MediaType = "movie" | "tv";

export interface Genre {
  id: number;
  name: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  published_at?: string;
}

export interface Season {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  air_date: string | null;
  poster_path: string | null;
  overview: string;
}

export interface Episode {
  id: number;
  name: string;
  episode_number: number;
  season_number: number;
  overview: string;
  still_path: string | null;
  air_date: string | null;
  runtime: number | null;
  vote_average: number;
}

export interface ProductionCompany {
  id: number;
  name: string;
  logo_path: string | null;
}

export interface SpokenLanguage {
  english_name: string;
  iso_639_1: string;
  name: string;
}

export interface Media {
  id: number;
  // Movies use `title`/`release_date`, TV uses `name`/`first_air_date`.
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids?: number[];
  genres?: Genre[];
  media_type?: MediaType | "person";
  original_language?: string;
  // Movie details
  runtime?: number;
  budget?: number;
  revenue?: number;
  tagline?: string;
  status?: string;
  homepage?: string;
  imdb_id?: string;
  // TV details
  number_of_seasons?: number;
  number_of_episodes?: number;
  episode_run_time?: number[];
  seasons?: Season[];
  created_by?: { id: number; name: string; profile_path: string | null }[];
  // Shared nested resources
  spoken_languages?: SpokenLanguage[];
  production_companies?: ProductionCompany[];
  credits?: { cast: CastMember[]; crew: CrewMember[] };
  videos?: { results: Video[] };
  recommendations?: { results: Media[] };
  similar?: { results: Media[] };
  images?: { logos: { file_path: string }[] };
  content_ratings?: { results: { iso_3166_1: string; rating: string }[] };
  release_dates?: { results: { iso_3166_1: string; release_date: string }[] };
}

export interface PagedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface MultiSearchResult extends Media {
  known_for?: Media[];
  profile_path?: string | null;
}
