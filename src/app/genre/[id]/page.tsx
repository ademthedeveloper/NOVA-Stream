import { notFound } from "next/navigation";
import { discoverMovies, getMovieGenreList } from "@/lib/tmdb";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { SortFilter } from "@/components/ui/sort-filter";
import { InfiniteGrid } from "@/components/media/infinite-grid";

export const revalidate = 1800;

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sort?: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const genres = await getMovieGenreList();
  const name = genres.genres.find((g) => g.id === Number(id))?.name ?? "Genre";
  return {
    title: `${name} Movies`,
    description: `Browse the best ${name.toLowerCase()} movies, sorted and ready to stream.`,
  };
}

export default async function GenrePage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { sort = "popularity.desc" } = await searchParams;
  const genreId = Number(id);
  if (Number.isNaN(genreId)) notFound();

  const [genres, data] = await Promise.all([
    getMovieGenreList(),
    discoverMovies({ genre: genreId, sort }),
  ]);

  const genreName =
    genres.genres.find((g) => g.id === genreId)?.name ?? "Genre";

  return (
    <Container>
      <PageHeader title={`${genreName} Movies`} subtitle={`Hand-picked ${genreName.toLowerCase()} films, ranked by what's most popular right now.`}>
        <SortFilter type="movie" />
      </PageHeader>

      <InfiniteGrid
        key={`${id}-${sort}`}
        kind="genre"
        genre={id}
        sort={sort}
        initialItems={data.results}
        startPage={2}
      />
    </Container>
  );
}
