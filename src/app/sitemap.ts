import type { MetadataRoute } from "next";
import { SITE, GENRE_LINKS, NAV_LINKS } from "@/lib/site";
import { getTrending } from "@/lib/tmdb";
import { getMediaType } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    ...NAV_LINKS.map((l) => ({
      url: `${SITE.url}${l.href === "/" ? "" : l.href}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: l.href === "/" ? 1 : 0.8,
    })),
    { url: `${SITE.url}/watchlist`, lastModified: now, changeFrequency: "weekly", priority: 0.4 },
    { url: `${SITE.url}/search`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    ...GENRE_LINKS.map((g) => ({
      url: `${SITE.url}${g.href}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
  ];

  // Surface the most popular titles for richer indexing.
  let dynamicEntries: MetadataRoute.Sitemap = [];
  try {
    const trending = await getTrending("week");
    dynamicEntries = trending.results.slice(0, 60).map((m) => ({
      url: `${SITE.url}/${getMediaType(m)}/${m.id}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch {
    dynamicEntries = [];
  }

  return [...staticEntries, ...dynamicEntries];
}
