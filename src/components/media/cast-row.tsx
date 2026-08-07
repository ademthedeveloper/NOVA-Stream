import Link from "next/link";
import { SmartImage } from "@/components/ui/smart-image";
import { imageUrl } from "@/lib/tmdb";
import type { CastMember } from "@/lib/types";

/** Horizontal, scrollable cast list with clickable profile photos. */
export function CastRow({ cast }: { cast: CastMember[] }) {
  if (!cast?.length) {
    return <p className="text-sm text-muted">Cast information unavailable.</p>;
  }
  const list = cast.slice(0, 20);
  return (
    <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {list.map((person) => (
        <Link
          key={`${person.id}-${person.order}`}
          href={`/person/${person.id}`}
          className="group/cast w-[120px] shrink-0 text-center"
        >
          <div className="mx-auto aspect-square w-[120px] overflow-hidden rounded-full bg-card ring-1 ring-line transition-all duration-300 group-hover/cast:ring-2 group-hover/cast:ring-accent">
            <SmartImage
              src={imageUrl(person.profile_path, "w185")}
              alt={person.name}
              sizes="120px"
              className="h-full w-full"
              imgClassName="object-top transition-transform duration-300 group-hover/cast:scale-105"
            />
          </div>
          <p className="mt-2 truncate text-sm font-semibold transition-colors group-hover/cast:text-accent">{person.name}</p>
          <p className="truncate text-xs text-muted">{person.character}</p>
        </Link>
      ))}
    </div>
  );
}
