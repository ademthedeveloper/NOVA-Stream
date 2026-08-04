import { notFound } from "next/navigation";
import { getMovieDetails, getTrending } from "@/lib/tmdb";
import { MovieWatch } from "@/components/watch/movie-watch";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function WatchMoviePage({ params }: PageProps) {
  const { id } = await params;
  const [movie, trendingData] = await Promise.all([
    getMovieDetails(Number(id)).catch(() => null),
    getTrending("week").catch(() => ({ results: [] })),
  ]);

  if (!movie || !movie.id) notFound();

  const recommendations = (movie.recommendations?.results ?? [])
    .filter((r) => r.poster_path)
    .slice(0, 20);
  const similar = (movie.similar?.results ?? [])
    .filter((r) => r.poster_path)
    .slice(0, 20);
  const trending = (trendingData.results ?? [])
    .filter((r) => r.poster_path)
    .slice(0, 20);

  return (
    <MovieWatch
      movie={movie}
      recommendations={recommendations}
      similar={similar}
      trending={trending}
    />
  );
}
