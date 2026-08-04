import { getTrending } from "@/lib/tmdb";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { ToggleTabs } from "@/components/ui/toggle-tabs";
import { InfiniteGrid } from "@/components/media/infinite-grid";

export const revalidate = 1800;

interface SearchParams {
  window?: "day" | "week";
}

export async function generateMetadata() {
  return {
    title: "Trending Now",
    description: "See what everyone's watching right now — the hottest movies and shows trending today and this week.",
  };
}

export default async function TrendingPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { window = "week" } = await searchParams;
  const data = await getTrending(window);

  return (
    <Container>
      <PageHeader
        title="Trending"
        subtitle="The titles everyone is talking about, ranked by real-time popularity."
      >
        <ToggleTabs
          param="window"
          defaultValue="week"
          options={[
            { value: "week", label: "This Week" },
            { value: "day", label: "Today" },
          ]}
        />
      </PageHeader>

      <InfiniteGrid
        key={window}
        kind="trending"
        window={window}
        initialItems={data.results}
        startPage={2}
      />
    </Container>
  );
}
