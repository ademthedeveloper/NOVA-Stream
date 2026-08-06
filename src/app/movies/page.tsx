import { discoverMovies, getMovieGenreList, getWatchProviders } from "@/lib/tmdb";
import { mergeLogos } from "@/lib/streaming";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { SortFilter } from "@/components/ui/sort-filter";
import { InfiniteGrid } from "@/components/media/infinite-grid";
import { StreamingBar } from "@/components/streaming/streaming-bar";

export const revalidate = 1800;

interface SearchParams {
  sort?: string;
  genre?: string;
  provider?: string;
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { provider } = await searchParams;
  return {
    title: provider ? `${provider} Movies` : "Browse Movies",
    description: "Stream thousands of movies. Filter by streaming service, genre, year, and more.",
  };
}

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { sort = "popularity.desc", genre, provider } = await searchParams;
  const genreId = genre ? Number(genre) : undefined;

  // Resolve selected streaming service → TMDb provider id.
  const services = mergeLogos((await getWatchProviders("US")).results);
  const selected = services.find((s) => s.slug === provider);
  const providerId = selected?.id;

  const [genres, data] = await Promise.all([
    getMovieGenreList(),
    discoverMovies({ genre: genreId, sort, provider: providerId }),
  ]);

  return (
    <Container>
      <PageHeader
        title={selected ? `${selected.name}` : "Movies"}
        subtitle={
          selected
            ? `Titles available to stream on ${selected.name}.`
            : "Dive into thousands of films — filter by streaming service, genre, and more."
        }
      />

      {/* Streaming service selector */}
      <div className="mb-7">
        <StreamingBar services={services} />
      </div>

      {/* Filters */}
      <div className="mb-8">
        <SortFilter type="movie" genres={genres.genres} withGenre />
      </div>

      <InfiniteGrid
        key={`${provider ?? "all"}-${genre ?? "all"}-${sort}`}
        kind="genre"
        genre={genre}
        sort={sort}
        lang={undefined}
        provider={providerId}
        initialItems={data.results}
        startPage={2}
      />
    </Container>
  );
}
