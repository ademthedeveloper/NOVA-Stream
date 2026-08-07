import type { Metadata } from "next";
import { LoginPage } from "@/components/auth/login-page";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to sync your watchlist, history, and favorites across every device.",
  openGraph: { title: "Sign In · NOVA", description: "Continue watching exactly where you left off." },
};

export default function LoginRoute() {
  return <LoginPage />;
}
