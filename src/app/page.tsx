import { discoverMovies, getHomeData, getLogos, getWatchProviders } from "@/lib/tmdb";
import { mergeLogos } from "@/lib/streaming";
import { getMediaType, uniqueRows } from "@/lib/utils";
import { Hero } from "@/components/media/hero";
import { MediaRow } from "@/components/media/media-row";
import { ContinueWatching } from "@/components/media/continue-watching";
import { HomeError } from "@/components/ui/state";
import { StreamingBar } from "@/components/streaming/streaming-bar";

// Refresh the homepage catalog every 30 minutes.
export const revalidate = 1800;

interface SearchParams {
  provider?: string;
}

export default async function HomePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { provider } = await searchParams;

  let data: Awaited<ReturnType<typeof getHomeData>> | null = null;
  try {
    data = await getHomeData();
  } catch {
    data = null;
  }

  if (!data) {
    return <HomeError message="We couldn't load the catalog right now. Please try again shortly." />;
  }

  const genreMap: Record<number, string> = {};
  for (const g of data.genres) genreMap[g.id] = g.name;

  const featured = data.trendingDay.filter((m) => m.backdrop_path && m.overview).slice(0, 6);

  // Fetch logo artwork for the cinematic hero titles.
  const logos: Record<number, string> = {};
  await Promise.all(
    featured.map(async (m) => {
      try {
        const img = await getLogos(getMediaType(m), m.id);
        const en = img.logos.find((l) => l.iso_639_1 === "en") ?? img.logos[0];
        if (en?.file_path) logos[m.id] = en.file_path;
      } catch {
        /* some titles have no logos — fine */
      }
    })
  );

  // Streaming providers (for the selector bar below the hero).
  const services = mergeLogos((await getWatchProviders("US")).results);
  const selected = services.find((s) => s.slug === provider);

  // ---- Provider-filtered homepage (prioritize one platform's titles) ----
  if (selected) {
    const [picks, topPicks, actionPicks, comedyPicks] = await Promise.all([
      discoverMovies({ provider: selected.id, sort: "popularity.desc" }),
      discoverMovies({ provider: selected.id, sort: "vote_average.desc" }),
      discoverMovies({ provider: selected.id, sort: "popularity.desc" }),
      discoverMovies({ provider: selected.id, sort: "primary_release_date.desc" }),
    ]);
    const rows = uniqueRows([
      { title: `On ${selected.name}`, items: picks.results },
      { title: `${selected.name} Top Rated`, items: topPicks.results },
      { title: `${selected.name} Action`, items: actionPicks.results },
      { title: `${selected.name} Latest`, items: comedyPicks.results },
    ]);
    return (
      <div className="pb-16">
        <Hero movies={featured} genreMap={genreMap} logos={logos} />
        <div className="relative z-10 -mt-10 space-y-10 md:-mt-16">
          <HomeProviderBar services={services} />
          <ContinueWatching />
          {rows.map((r) => (
            <MediaRow key={r.title} title={r.title} items={r.items} seeAllHref="/movies" />
          ))}
        </div>
      </div>
    );
  }

  // ---- Default homepage: curated, fully deduplicated rows ----
  const rows = uniqueRows([
    { title: "Trending Today", items: data.trendingDay },
    { title: "Top 10 This Week", items: data.trendingWeek.slice(0, 10) },
    { title: "Popular This Week", items: data.popular },
    { title: "Now Playing", items: data.nowPlaying },
    { title: "Top Rated", items: data.topRated },
    { title: "Coming Soon", items: data.upcoming },
    { title: "Popular Series", items: data.popularTV },
    { title: "Trending Series", items: data.trendingTV },
    { title: "Action & Adventure", items: data.action },
    { title: "Comedy", items: data.comedy },
    { title: "Sci-Fi", items: data.scifi },
    { title: "Animation", items: data.animation },
    { title: "Horror", items: data.horror },
    { title: "Drama", items: data.drama },
  ]);

  return (
    <div className="pb-16">
      <Hero movies={featured} genreMap={genreMap} logos={logos} />

      <div className="relative z-10 -mt-10 space-y-10 md:-mt-16">
        <HomeProviderBar services={services} />
        <ContinueWatching />
        {rows.map((r) => (
          <MediaRow
            key={r.title}
            title={r.title}
            items={r.items}
            ranked={r.title === "Top 10 This Week"}
            seeAllHref={
              r.title.includes("Series")
                ? "/tv"
                : r.title === "Top Rated"
                ? "/top-rated"
                : r.title === "Trending"
                ? "/trending"
                : "/movies"
            }
          />
        ))}
      </div>
    </div>
  );
}

/** Wrapper that gives the provider bar proper page padding on the homepage. */
function HomeProviderBar({
  services,
}: {
  services: ReturnType<typeof mergeLogos>;
}) {
  return (
    <section className="px-4 sm:px-6 lg:px-10">
      <h2 className="mb-3 flex items-center gap-3 text-lg font-bold tracking-tight sm:text-xl">
        <span className="h-5 w-1 rounded-full bg-accent" /> Streaming Services
      </h2>
      <StreamingBar services={services} />
    </section>
  );
}
