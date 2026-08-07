import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPersonDetails, imageUrl } from "@/lib/tmdb";
import { SmartImage } from "@/components/ui/smart-image";
import { Container } from "@/components/layout/container";
import { MediaRow } from "@/components/media/media-row";
import { getMediaType, getTitle, getYear } from "@/lib/utils";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const person = await getPersonDetails(Number(id)).catch(() => null);
  if (!person) return { title: "Person not found" };
  return { title: person.name, description: person.biography?.slice(0, 160) ?? `Explore ${person.name}'s filmography.` };
}

export default async function PersonPage({ params }: PageProps) {
  const { id } = await params;
  const person = await getPersonDetails(Number(id)).catch(() => null);
  if (!person || !person.id) notFound();

  // Sort filmography by popularity.
  const knownFor = (person.combined_credits?.cast ?? [])
    .filter((m) => m.poster_path)
    .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
    .slice(0, 20);

  return (
    <Container className="pt-28">
      <div className="grid gap-8 md:grid-cols-[260px_1fr]">
        {/* Profile photo */}
        <div>
          <div className="aspect-[2/3] w-full max-w-[260px] overflow-hidden rounded-2xl border border-line shadow-2xl">
            <SmartImage
              src={imageUrl(person.profile_path, "w500")}
              alt={person.name}
              sizes="260px"
              className="h-full w-full"
            />
          </div>
        </div>

        {/* Info */}
        <div>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">{person.name}</h1>
          <p className="mt-1 text-sm font-medium text-accent">{person.known_for_department}</p>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
            {person.birthday && (
              <span>Born {new Date(person.birthday).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</span>
            )}
            {person.place_of_birth && <span>{person.place_of_birth}</span>}
          </div>

          {person.biography && (
            <p className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-muted line-clamp-6">
              {person.biography}
            </p>
          )}

          <div className="mt-5">
            <Link href="#" className="text-sm font-medium text-accent" onClick={(e) => e.preventDefault()}>
              {person.combined_credits?.cast?.length ?? 0} acting credits
            </Link>
          </div>
        </div>
      </div>

      {/* Filmography */}
      {knownFor.length > 0 && (
        <div className="mt-10">
          <MediaRow title="Known For" items={knownFor} />
        </div>
      )}
    </Container>
  );
}

import Link from "next/link";
