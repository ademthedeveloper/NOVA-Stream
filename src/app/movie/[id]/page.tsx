import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getMovieDetails, imageUrl } from "@/lib/tmdb";
import { SmartImage } from "@/components/ui/smart-image";
import { DetailActions } from "@/components/media/detail-actions";
import { CastRow } from "@/components/media/cast-row";
import { MediaRow } from "@/components/media/media-row";
import { SectionTitle, Fact, MetaBadge } from "@/components/media/detail-parts";
import { Container } from "@/components/layout/container";
import {
  formatRuntime,
  formatMoney,
  formatDate,
  formatRating,
  languageName,
  pickTrailer,
  getYear,
} from "@/lib/utils";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const movie = await getMovieDetails(Number(id)).catch(() => null);
  if (!movie) return { title: "Movie not found" };
  return {
    title: movie.title,
    description: movie.overview,
    openGraph: {
      type: "video.movie",
      title: movie.title,
      description: movie.overview,
      images: movie.backdrop_path ? [imageUrl(movie.backdrop_path, "w1280")] : [],
    },
  };
}

export default async function MovieDetailPage({ params }: PageProps) {
  const { id } = await params;
  const movie = await getMovieDetails(Number(id)).catch(() => null);
  if (!movie || !movie.id) notFound();

  const trailerKey = pickTrailer(movie.videos);
  const director = movie.credits?.crew.find((c) => c.job === "Director")?.name;
  const cast = movie.credits?.cast ?? [];
  const recommendations = (movie.recommendations?.results ?? []).slice(0, 20);
  const language = movie.spoken_languages?.[0]?.english_name ?? languageName(movie.original_language);

  return (
    <div className="pb-16">
      {/* ---------- Backdrop hero ---------- */}
      <section className="relative">
        <div className="absolute inset-0 h-[78vh] min-h-[560px]">
          <SmartImage
            src={imageUrl(movie.backdrop_path, "original")}
            alt={movie.title ?? "Movie backdrop"}
            sizes="100vw"
            priority
            className="h-full w-full"
            imgClassName="object-center"
          />
          <div className="absolute inset-0 hero-fade-left" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-[1400px] px-4 pb-10 pt-32 sm:px-6 lg:px-10 lg:pt-40">
          <div className="grid gap-8 md:grid-cols-[280px_1fr]">
            {/* Poster */}
            <div className="hidden md:block">
              <div className="aspect-[2/3] w-full max-w-[280px] overflow-hidden rounded-2xl border border-line shadow-2xl">
                <SmartImage
                  src={imageUrl(movie.poster_path, "w500")}
                  alt={movie.title ?? "Poster"}
                  sizes="280px"
                  className="h-full w-full"
                />
              </div>
            </div>

            {/* Info */}
            <div className="max-w-3xl">
              <p className="mb-2 text-sm font-medium text-accent">{movie.tagline}</p>
              <h1 className="text-balance text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                {movie.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                {movie.vote_average > 0 && (
                  <MetaBadge icon="star">{formatRating(movie.vote_average)} <span className="text-muted">/ 10</span></MetaBadge>
                )}
                {movie.release_date && <MetaBadge icon="calendar">{getYear(movie.release_date)}</MetaBadge>}
                {movie.runtime ? <MetaBadge icon="clock">{formatRuntime(movie.runtime)}</MetaBadge> : null}
                {language && <MetaBadge icon="globe">{language}</MetaBadge>}
                {movie.status && <MetaBadge icon="film">{movie.status}</MetaBadge>}
              </div>

              {movie.genres?.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {movie.genres.map((g) => (
                    <span key={g.id} className="rounded-full border border-line bg-card/40 px-3 py-1 text-xs font-medium text-muted backdrop-blur">
                      {g.name}
                    </span>
                  ))}
                </div>
              ) : null}

              <p className="mt-5 max-w-2xl text-pretty text-sm leading-relaxed text-muted line-clamp-5 sm:text-base">
                {movie.overview || "No overview available."}
              </p>

              {director && (
                <p className="mt-4 text-sm text-muted">
                  Directed by <span className="font-semibold text-foreground">{director}</span>
                </p>
              )}

              <div className="mt-6">
                <DetailActions
                  id={movie.id}
                  type="movie"
                  title={movie.title ?? "Untitled"}
                  poster_path={movie.poster_path}
                  backdrop_path={movie.backdrop_path}
                  vote_average={movie.vote_average}
                  release_date={movie.release_date}
                  trailerKey={trailerKey}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Body ---------- */}
      <Container>
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="space-y-10 lg:col-span-2">
            <div>
              <SectionTitle>Overview</SectionTitle>
              <p className="max-w-2xl text-pretty leading-relaxed text-muted">
                {movie.overview || "No overview available for this title."}
              </p>
            </div>
            <div>
              <SectionTitle>Top Cast</SectionTitle>
              <CastRow cast={cast} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 self-start">
            <Fact label="Release Date" value={formatDate(movie.release_date)} />
            <Fact label="Runtime" value={formatRuntime(movie.runtime) || "—"} />
            <Fact label="Budget" value={formatMoney(movie.budget)} />
            <Fact label="Revenue" value={formatMoney(movie.revenue)} />
            <Fact label="Language" value={language} />
            <Fact label="Status" value={movie.status} />
            {director && <Fact label="Director" value={director} />}
          </div>
        </div>
      </Container>

      {recommendations.length > 0 && (
        <div className="mt-12">
          <MediaRow title="More Like This" items={recommendations} />
        </div>
      )}
    </div>
  );
}
