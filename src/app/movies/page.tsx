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

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { genre } = await searchParams;
  return {
    title: genre ? "Movies by Genre" : "Browse Movies",
    description: "Stream thousands of movies. Filter by genre, sort by rating, newest releases and more.",
  };
}

export default async function MoviesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { sort = "popularity.desc", genre } = await searchParams;
  const genreId = genre ? Number(genre) : undefined;

  const [genres, data] = await Promise.all([
    getMovieGenreList(),
    discoverMovies({ genre: genreId, sort }),
  ]);

  return (
    <Container>
      <PageHeader
        title="Movies"
        subtitle="Dive into thousands of films — from blockbusters to hidden gems. Filter and sort to find your next watch."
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
