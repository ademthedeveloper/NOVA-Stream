"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Option {
  value: string;
  label: string;
}

interface ToggleTabsProps {
  options: Option[];
  param: string;
  defaultValue: string;
}

/** Segmented control that persists its selection in a URL search param. */
export function ToggleTabs({ options, param, defaultValue }: ToggleTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = params.get(param) ?? defaultValue;

  const select = (value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value === defaultValue) next.delete(param);
    else next.set(param, value);
    next.delete("page");
    const qs = next.toString();
    router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  return (
    <div className="inline-flex gap-1 rounded-full border border-line bg-card/50 p-1">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => select(opt.value)}
          className={cn(
            "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
            current === opt.value ? "text-white" : "text-muted hover:text-white"
          )}
        >
          {current === opt.value && (
            <motion.span
              layoutId={`tab-${param}`}
              className="absolute inset-0 -z-10 rounded-full bg-accent"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          {opt.label}
        </button>
      ))}
    </div>
  );
}
