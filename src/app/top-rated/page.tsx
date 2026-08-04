import { getTopRatedMovies, getTopRatedTV } from "@/lib/tmdb";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { ToggleTabs } from "@/components/ui/toggle-tabs";
import { InfiniteGrid } from "@/components/media/infinite-grid";

export const revalidate = 1800;

interface SearchParams {
  type?: "movie" | "tv";
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { type = "movie" } = await searchParams;
  return {
    title: type === "tv" ? "Top Rated TV Shows" : "Top Rated Movies",
    description: "The highest-rated films and series of all time, according to the TMDb community.",
  };
}

export default async function TopRatedPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { type = "movie" } = await searchParams;
  const isTV = type === "tv";
  const data = isTV ? await getTopRatedTV() : await getTopRatedMovies();

  return (
    <Container>
      <PageHeader
        title="Top Rated"
        subtitle="Critically acclaimed titles that defined cinema and television. Sorted by audience ratings."
      >
        <ToggleTabs
          param="type"
          defaultValue="movie"
          options={[
            { value: "movie", label: "Movies" },
            { value: "tv", label: "TV Shows" },
          ]}
        />
      </PageHeader>

      <InfiniteGrid
        key={type}
        kind={isTV ? "top-rated-tv" : "top-rated-movies"}
        initialItems={data.results}
        startPage={2}
      />
    </Container>
  );
}
