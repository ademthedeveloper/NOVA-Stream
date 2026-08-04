"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, XCircle, X } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";

const ICONS = {
  success: CheckCircle2,
  info: Info,
  error: XCircle,
};

const COLORS = {
  success: "text-emerald-400",
  info: "text-sky-400",
  error: "text-accent",
};

export function Toaster() {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-2.5">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type];
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 60, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="glass-strong pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-3 shadow-2xl"
            >
              <Icon className={`h-5 w-5 shrink-0 ${COLORS[toast.type]}`} />
              <p className="flex-1 text-sm font-medium text-foreground">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-muted transition-colors hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
