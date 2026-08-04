import { AlertTriangle, SearchX, Compass } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

interface StateProps {
  title?: string;
  message?: string;
}

/** Full-page error fallback. */
export function ErrorState({
  title = "Something went wrong",
  message = "We hit an unexpected snag. Please try again in a moment.",
  action,
}: StateProps & { action?: React.ReactNode }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-6 pt-24 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex h-20 w-20 items-center justify-center rounded-2xl bg-card text-accent"
      >
        <AlertTriangle className="h-9 w-9" />
      </motion.div>
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">{message}</p>
      </div>
      {action ?? (
        <Link
          href="/"
          className="rounded-full bg-accent px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
        >
          Back to Home
        </Link>
      )}
    </div>
  );
}

/** Inline empty state for grids and lists. */
export function EmptyState({
  title = "Nothing here yet",
  message = "Items you add will appear in this space.",
  icon = "compass",
}: StateProps & { icon?: "compass" | "search" }) {
  const Icon = icon === "search" ? SearchX : Compass;
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-line bg-card/30 px-6 py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-card text-muted">
        <Icon className="h-7 w-7" />
      </div>
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mx-auto mt-1 max-w-xs text-sm text-muted">{message}</p>
      </div>
    </div>
  );
}

/** Lightweight alias for the home page. */
export const HomeError = ErrorState;
