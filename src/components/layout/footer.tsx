import Link from "next/link";
import { Globe, AtSign, Camera, Play } from "lucide-react";
import { SITE, GENRE_LINKS } from "@/lib/site";

const COLUMNS = [
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Careers", href: "/about" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Cookie Policy", href: "/privacy" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Movies", href: "/movies" },
      { label: "TV Shows", href: "/tv" },
      { label: "Live Channels", href: "/live" },
      { label: "Trending", href: "/trending" },
    ],
  },
];

const SOCIALS = [
  { icon: Globe, href: "https://twitter.com", label: "Twitter" },
  { icon: AtSign, href: "https://instagram.com", label: "Instagram" },
  { icon: Play, href: "https://youtube.com", label: "YouTube" },
  { icon: Camera, href: "https://github.com", label: "GitHub" },
];

export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-line bg-secondary">
      <div className="mx-auto max-w-[1600px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-6">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-accent">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" aria-hidden>
                  <path d="M8 5.5v13l11-6.5z" />
                </svg>
              </span>
              <span className="text-xl font-black tracking-tight">
                {SITE.name}
                <span className="text-accent">.</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              {SITE.tagline} Stream the latest movies and series in a beautifully
              crafted experience.
            </p>
            <div className="mt-5 flex gap-2">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:border-accent hover:text-accent"
                >
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-foreground">
                {col.title}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Genres */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-foreground">
              Genres
            </h3>
            <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-1">
              {GENRE_LINKS.slice(0, 6).map((g) => (
                <li key={g.href}>
                  <Link
                    href={g.href}
                    className="text-sm text-muted transition-colors hover:text-white"
                  >
                    {g.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row">
          <p className="text-xs text-subtle">
            © {new Date().getFullYear()} {SITE.fullName}. All rights reserved.
          </p>
          <p className="text-xs text-subtle">
            Metadata &amp; artwork provided by{" "}
            <a
              href="https://www.themoviedb.org"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-muted underline-offset-2 transition-colors hover:text-white hover:underline"
            >
              TMDb
            </a>
            . Playback via Peachify, with VidAPI, VidFast &amp; 111Movies
            fallbacks. This product uses the TMDb API but is not endorsed or
            certified by TMDb.
          </p>
        </div>
      </div>
    </footer>
  );
}
