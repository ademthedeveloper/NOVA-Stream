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

/** Country → iptv-org playlist code + flag emoji. */
export interface LiveCountry {
  code: string;
  label: string;
  flag: string;
}

export const LIVE_COUNTRIES: LiveCountry[] = [
  { code: "global", label: "Global", flag: "🌍" },
  { code: "us", label: "USA", flag: "🇺🇸" },
  { code: "uk", label: "United Kingdom", flag: "🇬🇧" },
  { code: "tr", label: "Türkiye", flag: "🇹🇷" },
  { code: "de", label: "Germany", flag: "🇩🇪" },
  { code: "fr", label: "France", flag: "🇫🇷" },
  { code: "it", label: "Italy", flag: "🇮🇹" },
  { code: "es", label: "Spain", flag: "🇪🇸" },
  { code: "ca", label: "Canada", flag: "🇨🇦" },
  { code: "au", label: "Australia", flag: "🇦🇺" },
  { code: "jp", label: "Japan", flag: "🇯🇵" },
  { code: "kr", label: "South Korea", flag: "🇰🇷" },
  { code: "in", label: "India", flag: "🇮🇳" },
  { code: "br", label: "Brazil", flag: "🇧🇷" },
  { code: "sa", label: "Saudi Arabia", flag: "🇸🇦" },
  { code: "ae", label: "UAE", flag: "🇦🇪" },
];

/** Live categories mapped to iptv-org group-title keywords for filtering. */
export interface LiveCategory {
  id: string;
  label: string;
  /** Substrings matched (case-insensitive) against group-title. */
  keywords: string[];
}

export const LIVE_CATEGORIES: LiveCategory[] = [
  { id: "all", label: "All", keywords: [] },
  { id: "sports", label: "Sports", keywords: ["sport"] },
  { id: "news", label: "News", keywords: ["news"] },
  { id: "entertainment", label: "Entertainment", keywords: ["entertainment", "general", "series", "comedy"] },
  { id: "movies", label: "Movies", keywords: ["movie", "cinema", "classic"] },
  { id: "kids", label: "Kids", keywords: ["kids", "child", "animation", "cartoon"] },
  { id: "music", label: "Music", keywords: ["music"] },
  { id: "documentaries", label: "Documentaries", keywords: ["documentary", "education", "culture", "science"] },
  { id: "lifestyle", label: "Lifestyle", keywords: ["lifestyle", "outdoor", "cooking", "travel"] },
  { id: "religious", label: "Religious", keywords: ["religious", "faith", "islam", "christian"] },
  { id: "business", label: "Business", keywords: ["business", "finance", "legislative"] },
  { id: "weather", label: "Weather", keywords: ["weather"] },
];

/** Sports subcategories matched against channel names. */
export interface SportSub {
  id: string;
  label: string;
  keywords: string[];
}

export const SPORTS_SUBS: SportSub[] = [
  { id: "all", label: "All Sports", keywords: [] },
  { id: "football", label: "Football", keywords: ["football", "soccer", "futbol", "fútbol", "fc "] },
  { id: "f1", label: "Formula 1", keywords: ["f1", "formula"] },
  { id: "basketball", label: "Basketball", keywords: ["nba", "basket", "bball"] },
  { id: "nfl", label: "NFL", keywords: ["nfl", "gridiron"] },
  { id: "mlb", label: "MLB", keywords: ["mlb", "baseball"] },
  { id: "nhl", label: "NHL", keywords: ["nhl", "hockey"] },
  { id: "tennis", label: "Tennis", keywords: ["tennis", "atp", "wta"] },
  { id: "golf", label: "Golf", keywords: ["golf", "pga"] },
  { id: "cycling", label: "Cycling", keywords: ["cycl", "tour de"] },
  { id: "motorsports", label: "Motorsports", keywords: ["motor", "racing", "auto", "rally"] },
  { id: "ufc", label: "UFC / MMA", keywords: ["ufc", "mma", "fight"] },
  { id: "boxing", label: "Boxing", keywords: ["boxing", "boxe"] },
  { id: "wwe", label: "WWE", keywords: ["wwe", "wrestl", "raw", "smackdown"] },
  { id: "olympics", label: "Olympics", keywords: ["olymp", "ioc"] },
];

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
