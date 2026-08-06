// Curated streaming services (TMDb watch/providers).
// IDs are TMDb provider_id values; brand colors are public brand facts used
// purely for the card accent. Logos are filled at runtime from TMDb.

export interface StreamingService {
  id: number;
  slug: string;
  name: string;
  color: string; // brand accent
  emoji: string; // fallback glyph if no logo
  logoPath?: string | null;
}

// Ordered by the requested appearance.
export const STREAMING_SERVICES: StreamingService[] = [
  { id: 8, slug: "netflix", name: "Netflix", color: "#E50914", emoji: "N", logoPath: null },
  { id: 337, slug: "disney", name: "Disney+", color: "#113CCF", emoji: "D", logoPath: null },
  { id: 9, slug: "prime", name: "Prime Video", color: "#00A8E1", emoji: "P", logoPath: null },
  { id: 350, slug: "apple", name: "Apple TV+", color: "#FFFFFF", emoji: "", logoPath: null },
  { id: 15, slug: "hulu", name: "Hulu", color: "#1CE783", emoji: "h", logoPath: null },
  { id: 1899, slug: "max", name: "Max", color: "#002BE7", emoji: "M", logoPath: null },
  { id: 531, slug: "paramount", name: "Paramount+", color: "#0064FF", emoji: "P", logoPath: null },
  { id: 386, slug: "peacock", name: "Peacock", color: "#FFC107", emoji: "", logoPath: null },
  { id: 283, slug: "crunchyroll", name: "Crunchyroll", color: "#F47521", emoji: "C", logoPath: null },
  { id: 11, slug: "mubi", name: "MUBI", color: "#9CA3AF", emoji: "", logoPath: null },
  { id: 7, slug: "bbc", name: "BBC iPlayer", color: "#FFFFFF", emoji: "BBC", logoPath: null },
  { id: 526, slug: "amc", name: "AMC+", color: "#EBA02C", emoji: "A", logoPath: null },
  { id: 99, slug: "shudder", name: "Shudder", color: "#C8102E", emoji: "S", logoPath: null },
  { id: 192, slug: "youtube", name: "YouTube", color: "#FF0000", emoji: "▶", logoPath: null },
];

/** Merge live TMDb logo paths into the curated list. */
export function mergeLogos(
  fetched: { provider_id: number; logo_path: string | null }[]
): StreamingService[] {
  const byId = new Map(fetched.map((p) => [p.provider_id, p.logo_path]));
  return STREAMING_SERVICES.map((s) => ({
    ...s,
    logoPath: byId.get(s.id) ?? s.logoPath,
  }));
}
