import Link from "next/link";
import { searchMulti } from "@/lib/tmdb";
import { Container } from "@/components/layout/container";
import { MediaCard } from "@/components/media/media-card";
import { EmptyState } from "@/components/ui/state";
import { Search as SearchIcon } from "lucide-react";

export const revalidate = 600;

interface SearchParams {
  q?: string;
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { q } = await searchParams;
  return {
    title: q ? `Results for “${q}”` : "Search",
    description: `Search results for ${q ?? "movies and TV shows"} on NOVA Stream.`,
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  if (!query) {
    return (
      <Container>
        <EmptyState
          icon="search"
          title="Search NOVA Stream"
          message="Use the search bar above to find movies, TV shows, and people."
        />
      </Container>
    );
  }

  const data = await searchMulti(query);
  const results = data.results.filter(
    (r) => (r.media_type === "movie" || r.media_type === "tv") && r.poster_path
  );

  return (
    <Container>
      <div className="mb-8">
        <p className="flex items-center gap-2 text-sm text-muted">
          <SearchIcon className="h-4 w-4" /> Search results
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
          <span className="text-gradient">“{query}”</span>
        </h1>
        <p className="mt-2 text-sm text-muted">
          {results.length} {results.length === 1 ? "title" : "titles"} found
        </p>
      </div>

      {results.length === 0 ? (
        <EmptyState
          icon="search"
          title={`No results for “${query}”`}
          message="Try a different spelling, or browse our catalog instead."
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {results.map((media, i) => (
            <MediaCard key={`${media.id}-${i}`} media={media} index={i} />
          ))}
        </div>
      )}

      <div className="mt-10">
        <Link href="/" className="text-sm font-medium text-muted hover:text-white">
          ← Back to home
        </Link>
      </div>
    </Container>
  );
}
