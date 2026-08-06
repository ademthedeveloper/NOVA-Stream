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
  { label: "Live Channels", href: "/live" },
  { label: "Trending", href: "/trending" },
  { label: "Top Rated", href: "/top-rated" },
  { label: "Genres", href: "/genres" },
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

/** Live IPTV playlist (M3U) — fetched client-side and parsed with hls.js. */
export const LIVE_M3U_URL =
  "https://raw.githubusercontent.com/BuddyChewChew/dulo-tv-epg/main/dulo.m3u";
