import { discoverMovies } from "@/lib/tmdb";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { SortFilter } from "@/components/ui/sort-filter";
import { InfiniteGrid } from "@/components/media/infinite-grid";

export const revalidate = 1800;

interface SearchParams {
  sort?: string;
}

export async function generateMetadata() {
  return {
    title: "Anime",
    description: "Stream the best anime — from timeless classics to the latest seasons.",
  };
}

export default async function AnimePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { sort = "popularity.desc" } = await searchParams;
  // Animation (genre 16) with Japanese original language for authentic anime.
  const data = await discoverMovies({ genre: 16, sort, originalLanguage: "ja" });

  return (
    <Container>
      <PageHeader
        title="Anime"
        subtitle="Epic worlds, unforgettable characters and the finest Japanese animation."
      >
        <SortFilter type="movie" />
      </PageHeader>

      <InfiniteGrid
        key={sort}
        kind="genre"
        genre="16"
        lang="ja"
        sort={sort}
        initialItems={data.results}
        startPage={2}
      />
    </Container>
  );
}
