import Link from "next/link";
import { getMovieGenreList } from "@/lib/tmdb";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { ArrowUpRight } from "lucide-react";

// Subtle, classy gradients — one per card, cycled.
const GRADIENTS = [
  "from-rose-500/20 to-rose-900/5",
  "from-amber-500/20 to-amber-900/5",
  "from-emerald-500/20 to-emerald-900/5",
  "from-sky-500/20 to-sky-900/5",
  "from-violet-500/20 to-violet-900/5",
  "from-fuchsia-500/20 to-fuchsia-900/5",
  "from-cyan-500/20 to-cyan-900/5",
  "from-orange-500/20 to-orange-900/5",
  "from-indigo-500/20 to-indigo-900/5",
  "from-teal-500/20 to-teal-900/5",
  "from-red-500/20 to-red-900/5",
  "from-lime-500/20 to-lime-900/5",
];

export const revalidate = 3600;

export async function generateMetadata() {
  return {
    title: "Browse Genres",
    description: "Explore movies by genre — action, comedy, drama, horror, sci-fi and many more.",
  };
}

export default async function GenresPage() {
  const { genres } = await getMovieGenreList();

  return (
    <Container>
      <PageHeader
        title="Genres"
        subtitle="Pick a mood. Every genre opens its own curated world of films to explore."
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {genres.map((genre, i) => (
          <Link
            key={genre.id}
            href={`/genre/${genre.id}`}
            className={`group relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-2xl border border-line bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]} p-5 transition-all duration-500 hover:-translate-y-1.5 hover:border-white/20 hover:shadow-[0_24px_50px_-12px_rgba(0,0,0,0.7)]`}
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Genre
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-background/40 text-muted backdrop-blur transition-all duration-300 group-hover:bg-accent group-hover:text-white">
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
              </span>
            </div>
            <h3 className="text-2xl font-black tracking-tight text-white">
              {genre.name}
            </h3>
            {/* Decorative blurred orb */}
            <div className="pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-white/5 blur-2xl transition-transform duration-700 group-hover:scale-150" />
          </Link>
        ))}
      </div>
    </Container>
  );
}
