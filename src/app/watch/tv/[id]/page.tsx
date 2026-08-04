import { notFound } from "next/navigation";
import { getTVDetails, getSeasonDetails } from "@/lib/tmdb";
import { TVWatch } from "@/components/watch/tv-watch";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ s?: string; e?: string }>;
}

export default async function WatchTVPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const seasonNumber = Math.max(1, Number(sp.s) || 1);
  const episodeNumber = Math.max(1, Number(sp.e) || 1);

  const [tv, season] = await Promise.all([
    getTVDetails(Number(id)).catch(() => null),
    getSeasonDetails(Number(id), seasonNumber).catch(() => ({ episodes: [] })),
  ]);

  if (!tv || !tv.id) notFound();

  const recommendations = (tv.recommendations?.results ?? [])
    .filter((r) => r.poster_path)
    .slice(0, 20);
  const episodes = season.episodes ?? [];

  return (
    <TVWatch
      tv={tv}
      seasonNumber={seasonNumber}
      episodeNumber={episodeNumber}
      episodes={episodes}
      recommendations={recommendations}
    />
  );
}
