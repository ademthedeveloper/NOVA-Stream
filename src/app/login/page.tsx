import type { Metadata } from "next";
import { getTrending, imageUrl } from "@/lib/tmdb";
import { LoginPage } from "@/components/auth/login-page";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to sync your watchlist, history, and favorites across every device.",
  openGraph: { title: "Sign In · NOVA", description: "Continue watching exactly where you left off." },
};

export default async function LoginRoute() {
  // Pick a random trending movie poster for the background.
  let backdrop = "";
  try {
    const data = await getTrending("week");
    const withBackdrop = data.results.filter((m) => m.backdrop_path);
    const pick = withBackdrop[Math.floor(Math.random() * Math.min(withBackdrop.length, 10))] ?? data.results[0];
    if (pick?.backdrop_path) backdrop = imageUrl(pick.backdrop_path, "original");
  } catch {
    backdrop = "";
  }
  return <LoginPage backdrop={backdrop} />;
}
