import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getTVDetails, imageUrl } from "@/lib/tmdb";
import { SmartImage } from "@/components/ui/smart-image";
import { DetailActions } from "@/components/media/detail-actions";
import { CastRow } from "@/components/media/cast-row";
import { MediaRow } from "@/components/media/media-row";
import { SectionTitle, Fact, MetaBadge } from "@/components/media/detail-parts";
import { Container } from "@/components/layout/container";
import {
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
  const tv = await getTVDetails(Number(id)).catch(() => null);
  if (!tv) return { title: "Series not found" };
  return {
    title: tv.name,
    description: tv.overview,
    openGraph: {
      type: "video.tv_show",
      title: tv.name,
      description: tv.overview,
      images: tv.backdrop_path ? [imageUrl(tv.backdrop_path, "w1280")] : [],
    },
  };
}

export default async function TVDetailPage({ params }: PageProps) {
  const { id } = await params;
  const tv = await getTVDetails(Number(id)).catch(() => null);
  if (!tv || !tv.id) notFound();

  const trailerKey = pickTrailer(tv.videos);
  const creator = tv.created_by?.[0]?.name;
  const cast = tv.credits?.cast ?? [];
  const recommendations = (tv.recommendations?.results ?? []).slice(0, 20);
  const language =
    tv.spoken_languages?.[0]?.english_name ?? languageName(tv.original_language);
  const seasons = (tv.seasons ?? []).filter((s) => s.season_number > 0 && s.episode_count > 0);

  return (
    <div className="pb-16">
      {/* ---------- Backdrop hero ---------- */}
      <section className="relative">
        <div className="absolute inset-0 h-[78vh] min-h-[560px]">
          <SmartImage
            src={imageUrl(tv.backdrop_path, "original")}
            alt={tv.name ?? "Series backdrop"}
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
            <div className="hidden md:block">
              <div className="aspect-[2/3] w-full max-w-[280px] overflow-hidden rounded-2xl border border-line shadow-2xl">
                <SmartImage
                  src={imageUrl(tv.poster_path, "w500")}
                  alt={tv.name ?? "Poster"}
                  sizes="280px"
                  className="h-full w-full"
                />
              </div>
            </div>

            <div className="max-w-3xl">
              <p className="mb-2 text-sm font-medium text-accent">{tv.tagline}</p>
              <h1 className="text-balance text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                {tv.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                {tv.vote_average > 0 && (
                  <MetaBadge icon="star">{formatRating(tv.vote_average)} <span className="text-muted">/ 10</span></MetaBadge>
                )}
                {tv.first_air_date && <MetaBadge icon="calendar">{getYear(tv.first_air_date)}</MetaBadge>}
                {tv.number_of_seasons ? <MetaBadge icon="film">{tv.number_of_seasons} Seasons</MetaBadge> : null}
                {language && <MetaBadge icon="globe">{language}</MetaBadge>}
              </div>

              {tv.genres?.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {tv.genres.map((g) => (
                    <span key={g.id} className="rounded-full border border-line bg-card/40 px-3 py-1 text-xs font-medium text-muted backdrop-blur">
                      {g.name}
                    </span>
                  ))}
                </div>
              ) : null}

              <p className="mt-5 max-w-2xl text-pretty text-sm leading-relaxed text-muted line-clamp-5 sm:text-base">
                {tv.overview || "No overview available."}
              </p>

              {creator && (
                <p className="mt-4 text-sm text-muted">
                  Created by <span className="font-semibold text-foreground">{creator}</span>
                </p>
              )}

              <div className="mt-6">
                <DetailActions
                  id={tv.id}
                  type="tv"
                  title={tv.name ?? "Untitled"}
                  poster_path={tv.poster_path}
                  backdrop_path={tv.backdrop_path}
                  vote_average={tv.vote_average}
                  release_date={tv.first_air_date}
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
                {tv.overview || "No overview available for this series."}
              </p>
            </div>
            <div>
              <SectionTitle>Top Cast</SectionTitle>
              <CastRow cast={cast} />
            </div>

            {seasons.length > 0 && (
              <div>
                <SectionTitle>Seasons</SectionTitle>
                <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                  {seasons.map((s) => (
                    <Link
                      key={s.id}
                      href={`/watch/tv/${tv.id}?s=${s.season_number}&e=1`}
                      className="group w-[160px] shrink-0"
                    >
                      <div className="aspect-[2/3] overflow-hidden rounded-xl bg-card ring-1 ring-line transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-xl">
                        <SmartImage
                          src={imageUrl(s.poster_path ?? tv.poster_path, "w342")}
                          alt={s.name}
                          sizes="160px"
                          className="h-full w-full"
                          imgClassName="group-hover:scale-105"
                        />
                      </div>
                      <p className="mt-2 truncate text-sm font-semibold">{s.name}</p>
                      <p className="text-xs text-muted">{s.episode_count} episodes · {getYear(s.air_date)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 self-start">
            <Fact label="First Aired" value={formatDate(tv.first_air_date)} />
            <Fact label="Seasons" value={tv.number_of_seasons ?? "—"} />
            <Fact label="Episodes" value={tv.number_of_episodes ?? "—"} />
            <Fact label="Language" value={language} />
            <Fact label="Status" value={tv.status} />
            <Fact label="Rating" value={tv.vote_average ? `${formatRating(tv.vote_average)} / 10` : "—"} />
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
