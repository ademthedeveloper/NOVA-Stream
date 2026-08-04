import { discoverTV, getTVGenreList } from "@/lib/tmdb";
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
    title: "Browse TV Shows",
    description: "Stream the latest TV series and timeless classics. Filter by genre and sort to your taste.",
  };
}

export default async function TVPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { sort = "popularity.desc", genre } = await searchParams;
  const genreId = genre ? Number(genre) : undefined;

  const [genres, data] = await Promise.all([
    getTVGenreList(),
    discoverTV({ genre: genreId, sort }),
  ]);

  return (
    <Container>
      <PageHeader
        title="TV Shows"
        subtitle="Binge-worthy series across every genre. Curated from the most popular and acclaimed shows on TMDb."
      >
        <SortFilter type="tv" genres={genres.genres} withGenre />
      </PageHeader>

      <InfiniteGrid
        key={`${genre ?? "all"}-${sort}`}
        kind="genre-tv"
        genre={genre}
        sort={sort}
        initialItems={data.results}
        startPage={2}
      />
    </Container>
  );
}
