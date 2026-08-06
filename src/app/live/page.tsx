import { Container } from "@/components/layout/container";
import { LiveTVGrid } from "@/components/live/live-tv-grid";

export const metadata = {
  title: "Live Channels",
  description: "Stream live sports, movies, news and more — free TV channels with logos.",
};

export default function LivePage() {
  return (
    <Container>
      <div className="mb-6">
        <div className="flex items-center gap-2 text-accent">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
          </span>
          <span className="text-sm font-bold uppercase tracking-wider">Live Now</span>
        </div>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
          <span className="text-gradient">Live Channels</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
          Tune into live TV channels from the Dulo IPTV playlist. Search, filter
          by category, and stream instantly.
        </p>
      </div>

      <LiveTVGrid />
    </Container>
  );
}
