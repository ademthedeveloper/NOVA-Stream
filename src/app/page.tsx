import { getHomeData } from "@/lib/tmdb";
import { Hero } from "@/components/media/hero";
import { MediaRow } from "@/components/media/media-row";
import { ContinueWatching } from "@/components/media/continue-watching";
import { HomeError } from "@/components/ui/state";

// Refresh the homepage catalog every 30 minutes.
export const revalidate = 1800;

export default async function HomePage() {
  let data: Awaited<ReturnType<typeof getHomeData>> | null = null;
  try {
    data = await getHomeData();
  } catch {
    data = null;
  }

  if (!data) {
    return (
      <HomeError message="We couldn't load the catalog right now. Please try again shortly." />
    );
  }

  const genreMap: Record<number, string> = {};
  for (const g of data.genres) genreMap[g.id] = g.name;

  const featured = data.trendingDay
    .filter((m) => m.backdrop_path && m.overview)
    .slice(0, 6);

  return (
    <div className="pb-16">
      <Hero movies={featured} genreMap={genreMap} />

      <div className="relative z-10 -mt-10 space-y-10 md:-mt-16">
        <ContinueWatching />

        <MediaRow title="Trending Today" items={data.trendingDay} seeAllHref="/trending" />
        <MediaRow
          title="Top 10 This Week"
          items={data.trendingWeek.slice(0, 10)}
          ranked
        />
        <MediaRow title="Popular Movies" items={data.popular} seeAllHref="/movies" />
        <MediaRow title="Now Playing" items={data.nowPlaying} seeAllHref="/movies" />
        <MediaRow title="Top Rated" items={data.topRated} seeAllHref="/top-rated" />
        <MediaRow title="Coming Soon" items={data.upcoming} seeAllHref="/movies" />
        <MediaRow title="Popular Series" items={data.popularTV} seeAllHref="/tv" />
        <MediaRow title="Trending Series" items={data.trendingTV} seeAllHref="/tv" />
        <MediaRow title="Action & Adventure" items={data.action} seeAllHref="/genre/28" />
        <MediaRow title="Comedy" items={data.comedy} seeAllHref="/genre/35" />
        <MediaRow title="Sci-Fi" items={data.scifi} seeAllHref="/genre/878" />
        <MediaRow title="Animation" items={data.animation} seeAllHref="/genre/16" />
        <MediaRow title="Horror" items={data.horror} seeAllHref="/genre/27" />
        <MediaRow title="Drama" items={data.drama} seeAllHref="/genre/18" />
      </div>
    </div>
  );
}
