// Central site configuration — brand, navigation, and metadata.
// Keeping this in one place avoids duplication and makes rebranding trivial.

export const SITE = {
  name: "NOVA",
  fullName: "NOVA Stream",
  tagline: "Cinematic streaming, redefined.",
  description:
    "Stream thousands of movies and TV shows in stunning quality. Discover trending titles, build your watchlist, and enjoy a premium viewing experience.",
  url: "https://nova-stream.example.com",
  twitter: "@novastream",
} as const;

export interface NavItem {
  label: string;
  href: string;
}

export const NAV_LINKS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Movies", href: "/movies" },
  { label: "TV Shows", href: "/tv" },
  { label: "Anime", href: "/anime" },
  { label: "Discover", href: "/discover" },
  { label: "My List", href: "/watchlist" },
];

export const GENRE_LINKS: NavItem[] = [
  { label: "Action", href: "/genre/28" },
  { label: "Adventure", href: "/genre/12" },
  { label: "Comedy", href: "/genre/35" },
  { label: "Drama", href: "/genre/18" },
  { label: "Fantasy", href: "/genre/14" },
  { label: "Horror", href: "/genre/27" },
  { label: "Animation", href: "/genre/16" },
  { label: "Crime", href: "/genre/80" },
  { label: "Mystery", href: "/genre/9648" },
  { label: "Thriller", href: "/genre/53" },
  { label: "Family", href: "/genre/10751" },
  { label: "Romance", href: "/genre/10749" },
];

export const LIVE_CATEGORIES = [
  "All",
  "Sports",
  "News",
  "Movies",
  "Kids",
  "Music",
  "Documentary",
] as const;

/**
 * Live IPTV playlists (iptv-org public sources) — fetched client-side and
 * streamed through the /api/stream HLS proxy. Every channel ships a tvg-logo.
 */
export interface LiveSource {
  id: string;
  label: string;
  url: string;
}

export const LIVE_SOURCES: LiveSource[] = [
  { id: "sports", label: "Sports", url: "https://iptv-org.github.io/iptv/categories/sports.m3u" },
  { id: "movies", label: "Movies", url: "https://iptv-org.github.io/iptv/categories/movies.m3u" },
  { id: "entertainment", label: "Entertainment", url: "https://iptv-org.github.io/iptv/categories/entertainment.m3u" },
  { id: "news", label: "News", url: "https://iptv-org.github.io/iptv/categories/news.m3u" },
  { id: "music", label: "Music", url: "https://iptv-org.github.io/iptv/categories/music.m3u" },
  { id: "kids", label: "Kids", url: "https://iptv-org.github.io/iptv/categories/kids.m3u" },
  { id: "documentary", label: "Documentary", url: "https://iptv-org.github.io/iptv/categories/documentary.m3u" },
];
