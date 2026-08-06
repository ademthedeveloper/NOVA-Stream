// Small, dependency-free helpers shared across the app.

/** Concatenate class names, dropping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Convert a TMDb date (YYYY-MM-DD) into a 4-digit year. */
export function getYear(date?: string | null): string {
  if (!date) return "";
  return date.slice(0, 4);
}

/** Format a runtime (minutes) into "2h 14m". */
export function formatRuntime(minutes?: number): string {
  if (!minutes || minutes <= 0) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/** Human-friendly date, e.g. "Mar 8, 2024". */
export function formatDate(date?: string | null): string {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Compact currency, e.g. "$1.2B", "$340M". */
export function formatMoney(value?: number): string {
  if (!value || value <= 0) return "—";
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value}`;
}

/** Round a TMDb vote to a single decimal. */
export function formatRating(rating?: number): string {
  if (!rating) return "NR";
  return rating.toFixed(1);
}

/** Map a TMDb ISO code to a friendly language name. */
const LANGS: Record<string, string> = {
  en: "English",
  ja: "Japanese",
  ko: "Korean",
  fr: "French",
  es: "Spanish",
  de: "German",
  it: "Italian",
  hi: "Hindi",
  zh: "Chinese",
  ru: "Russian",
  pt: "Portuguese",
  th: "Thai",
  nl: "Dutch",
  ar: "Arabic",
  tr: "Turkish",
  pl: "Polish",
  sv: "Swedish",
};

export function languageName(code?: string): string {
  if (!code) return "—";
  return LANGS[code] ?? code.toUpperCase();
}

/** Title helper that works for both movies and TV. */
export function getTitle(m: { title?: string; name?: string }): string {
  return m.title ?? m.name ?? "Untitled";
}

/** Release date helper that works for both movies and TV. */
export function getDate(m: { release_date?: string; first_air_date?: string }): string {
  return m.release_date ?? m.first_air_date ?? "";
}

/** Truncate text to a maximum length with an ellipsis. */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, "") + "…";
}

/** Convert a 0–10 score into a 0–100 percentage for progress bars. */
export function scorePercent(rating: number): number {
  return Math.round((rating / 10) * 100);
}

/** Deterministic random index from an array length (for "Random" feature). */
export function randomIndex(length: number): number {
  return Math.floor(Math.random() * length);
}

/** Pick the best official YouTube trailer from a TMDb videos list. */
export function pickTrailer(
  videos?: { results: { key: string; site: string; type: string; official: boolean; name: string }[] }
): string | null {
  if (!videos?.results?.length) return null;
  const yt = videos.results.filter((v) => v.site === "YouTube");
  const officialTrailer = yt.find((v) => v.official && v.type === "Trailer");
  const anyTrailer = yt.find((v) => v.type === "Trailer");
  const anyTeaser = yt.find((v) => v.type === "Teaser");
  return (officialTrailer ?? anyTrailer ?? anyTeaser ?? yt[0])?.key ?? null;
}

/** Clean an IPTV channel name: drop resolution tags like "(1080p)". */
export function cleanChannelName(name: string): string {
  return (name || "")
    .replace(/\s*\(\s*\d{2,4}p[^)]*\)/gi, "")
    .replace(/\s*\[\s*\d{2,4}p[^\]]*\]/gi, "")
    .replace(/\s*\(.*?\)\s*$/gi, "")
    .trim();
}

/** Detect a quality badge from a channel name: 4K / FHD / HD. */
export function detectQuality(name: string): string {
  const n = (name || "").toLowerCase();
  if (/\b(2160|4k|uhd)\b/.test(n)) return "4K";
  if (/\b(1080|fhd)\b/.test(n)) return "FHD";
  if (/\b(720|hd)\b/.test(n)) return "HD";
  return "HD";
}

/** Remove items whose id already appeared in earlier rows (homepage dedup). */
export function uniqueRows<
  T extends { id: number },
  R extends { title: string; items: T[] }
>(rows: R[]): R[] {
  const seen = new Set<number>();
  return rows.map((row) => {
    const items = row.items.filter((it) => {
      if (seen.has(it.id)) return false;
      seen.add(it.id);
      return true;
    });
    return { ...row, items };
  });
}

/** Dedupe a single list by id (preserves first occurrence, stable order). */
export function dedupeById<T extends { id: number }>(items: T[]): T[] {
  const seen = new Set<number>();
  return items.filter((it) => (seen.has(it.id) ? false : (seen.add(it.id), true)));
}

/** Infer "movie" vs "tv" when the API omits `media_type`. */
export function getMediaType(
  m: { media_type?: string; title?: string; name?: string; first_air_date?: string; release_date?: string }
): "movie" | "tv" {
  if (m.media_type === "movie" || m.media_type === "tv") return m.media_type;
  if (m.first_air_date || m.name) return "tv";
  return "movie";
}

/** Debounce a function call. */
export function debounce<T extends (...args: never[]) => void>(fn: T, delay = 300) {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
