import type { ReactNode } from "react";
import { Container } from "./container";

/** Shared layout for static content pages (about, legal, contact). */
export function StaticShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <Container className="max-w-3xl">
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
        <span className="text-gradient">{title}</span>
      </h1>
      {subtitle && <p className="mt-3 text-sm text-muted sm:text-base">{subtitle}</p>}
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted">{children}</div>
    </Container>
  );
}

export function SH({ children }: { children: ReactNode }) {
  return <h2 className="mt-8 text-lg font-bold text-foreground">{children}</h2>;
}
