// Sort options mapped to TMDb `sort_by` values, per media type.
// The date/title keys differ between movies and TV, hence two lists.

export interface SortOption {
  value: string;
  label: string;
}

export const SORT_OPTIONS: Record<"movie" | "tv", SortOption[]> = {
  movie: [
    { value: "popularity.desc", label: "Trending" },
    { value: "vote_average.desc", label: "Top Rated" },
    { value: "primary_release_date.desc", label: "Newest" },
    { value: "primary_release_date.asc", label: "Oldest" },
    { value: "title.asc", label: "A–Z" },
  ],
  tv: [
    { value: "popularity.desc", label: "Trending" },
    { value: "vote_average.desc", label: "Top Rated" },
    { value: "first_air_date.desc", label: "Newest" },
    { value: "first_air_date.asc", label: "Oldest" },
    { value: "name.asc", label: "A–Z" },
  ],
};
