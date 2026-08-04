import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

/** Consistent inner-page header with a bold title and optional controls. */
export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
        <span className="text-gradient">{title}</span>
      </h1>
      {subtitle && <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">{subtitle}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
