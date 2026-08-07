import { getTrending, imageUrl } from "@/lib/tmdb";
import { getLogos } from "@/lib/tmdb";
import { getMediaType, pickTrailer } from "@/lib/utils";
import { Container } from "@/components/layout/container";
import { ShortsFeed } from "@/components/media/shorts-feed";
import { PageHeader } from "@/components/layout/page-header";

export const revalidate = 1800;

export async function generateMetadata() {
  return {
    title: "Shorts",
    description: "Bite-sized trailers, clips, and sneak peeks from the world of cinema.",
  };
}

interface ShortItem {
  id: number;
  type: "movie" | "tv";
  title: string;
  poster: string;
  backdrop: string;
  trailerKey: string | null;
  rating: number;
  overview: string;
}

export default async function ShortsPage() {
  // Fetch trending content with trailers for the shorts feed.
  let items: ShortItem[] = [];
  try {
    const [trendingDay, trendingWeek] = await Promise.all([
      getTrending("day"),
      getTrending("week"),
    ]);

    // Combine + dedupe, prioritising titles that have backdrops.
    const seen = new Set<number>();
    const combined = [...trendingDay.results, ...trendingWeek.results].filter((m) => {
      if (seen.has(m.id) || !m.backdrop_path) return false;
      seen.add(m.id);
      return true;
    });

    // Fetch details (for trailers) on the top 12.
    const top = combined.slice(0, 12);
    items = await Promise.all(
      top.map(async (m): Promise<ShortItem> => {
        let trailerKey: string | null = null;
        try {
          const type = getMediaType(m);
          // Fetch details for the trailer.
          const details = type === "movie"
            ? await import("@/lib/tmdb").then((x) => x.getMovieDetails(m.id))
            : await import("@/lib/tmdb").then((x) => x.getTVDetails(m.id));
          trailerKey = pickTrailer(details.videos);
        } catch {
          trailerKey = null;
        }
        return {
          id: m.id,
          type: getMediaType(m),
          title: m.title ?? m.name ?? "Untitled",
          poster: imageUrl(m.poster_path, "w500") ?? "",
          backdrop: imageUrl(m.backdrop_path, "w780") ?? "",
          trailerKey,
          rating: m.vote_average ?? 0,
          overview: m.overview ?? "",
        };
      })
    );
  } catch {
    items = [];
  }

  return (
    <Container>
      <PageHeader
        title="Shorts"
        subtitle="Swipe through trailers, clips, and sneak peeks from trending movies and shows."
      />
      {items.length > 0 ? (
        <ShortsFeed items={items} />
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-card/30 py-20 text-center">
          <p className="font-semibold text-muted">No shorts available right now.</p>
          <p className="text-sm text-subtle">Please try again later.</p>
        </div>
      )}
    </Container>
  );
}
