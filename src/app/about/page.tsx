import { StaticShell, SH } from "@/components/layout/static-shell";
import { SITE } from "@/lib/site";

export const metadata = {
  title: "About",
  description: `Learn about ${SITE.fullName} — our mission to deliver a cinematic streaming experience.`,
};

export default function AboutPage() {
  return (
    <StaticShell title={`About ${SITE.name}`} subtitle="Cinematic streaming, redefined.">
      <p>
        {SITE.fullName} is a premium streaming experience crafted for people who love
        film and television. We bring together a vast catalog of movies and series into
        one elegant, fast, and beautifully designed place to watch.
      </p>

      <SH>Our mission</SH>
      <p>
        We believe discovering something great to watch should feel effortless and
        exciting — not like work. Every part of {SITE.name}, from the hero banner to the
        smallest hover animation, is designed to make browsing a pleasure.
      </p>

      <SH>What you get</SH>
      <ul className="list-disc space-y-1 pl-5">
        <li>A curated, constantly-refreshed catalog of trending and top-rated titles.</li>
        <li>Beautiful detail pages with cast, trailers, and recommendations.</li>
        <li>A personal watchlist and favorites, saved right on your device.</li>
        <li>Continue watching so you always pick up where you left off.</li>
        <li>Lightning-fast navigation with a command palette (Ctrl/⌘ + K).</li>
      </ul>

      <SH>The fine print</SH>
      <p>
        Metadata and artwork are provided by{" "}
        <a
          href="https://www.themoviedb.org"
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground underline underline-offset-2"
        >
          TMDb
        </a>
        . This product uses the TMDb API but is not endorsed or certified by TMDb.
        Playback is delivered through third-party streaming sources.
      </p>
    </StaticShell>
  );
}
