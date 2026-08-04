import { SmartImage } from "@/components/ui/smart-image";
import { imageUrl } from "@/lib/tmdb";
import type { CastMember } from "@/lib/types";

/** Horizontal, scrollable cast list with profile photos. */
export function CastRow({ cast }: { cast: CastMember[] }) {
  if (!cast?.length) {
    return <p className="text-sm text-muted">Cast information unavailable.</p>;
  }
  const list = cast.slice(0, 20);
  return (
    <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {list.map((person) => (
        <div key={`${person.id}-${person.order}`} className="w-[120px] shrink-0 text-center">
          <div className="mx-auto aspect-square w-[120px] overflow-hidden rounded-full bg-card ring-1 ring-line">
            <SmartImage
              src={imageUrl(person.profile_path, "w185")}
              alt={person.name}
              sizes="120px"
              className="h-full w-full"
              imgClassName="object-top"
            />
          </div>
          <p className="mt-2 truncate text-sm font-semibold">{person.name}</p>
          <p className="truncate text-xs text-muted">{person.character}</p>
        </div>
      ))}
    </div>
  );
}
