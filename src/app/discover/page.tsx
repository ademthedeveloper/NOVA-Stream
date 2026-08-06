import { discoverMovies, getMovieGenreList } from "@/lib/tmdb";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { SortFilter } from "@/components/ui/sort-filter";
import { InfiniteGrid } from "@/components/media/infinite-grid";

export const revalidate = 1800;

interface SearchParams {
  sort?: string;
  genre?: string;
}

export async function generateMetadata() {
  return {
    title: "Discover",
    description: "Explore the full NOVA catalog. Filter by genre and sort to find your next watch.",
  };
}

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { sort = "popularity.desc", genre } = await searchParams;
  const genreId = genre ? Number(genre) : undefined;

  const [genres, data] = await Promise.all([
    getMovieGenreList(),
    discoverMovies({ genre: genreId, sort }),
  ]);

  return (
    <Container>
      <PageHeader
        title="Discover"
        subtitle="Find your next obsession. Thousands of titles, filtered exactly how you like."
      >
        <SortFilter type="movie" genres={genres.genres} withGenre />
      </PageHeader>

      <InfiniteGrid
        key={`${genre ?? "all"}-${sort}`}
        kind="genre"
        genre={genre}
        sort={sort}
        initialItems={data.results}
        startPage={2}
      />
    </Container>
  );
}
