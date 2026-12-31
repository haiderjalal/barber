"use client";

import { AnimatePresence, motion } from "motion/react";
import { BellRing, X } from "lucide-react";
import { useEffect } from "react";

import { ALERT_COPY } from "../hooks/useQueueAlerts";

const AUTO_DISMISS_MS = 9000;

interface QueueAlertToastProps {
  alert: keyof typeof ALERT_COPY | null;
  onDismiss: () => void;
}

/** On-screen alert. Stays visible even when sound or system notifications are blocked. */
export function QueueAlertToast({ alert, onDismiss }: QueueAlertToastProps) {
  useEffect(() => {
    if (!alert) {
      return;
    }
    const timer = window.setTimeout(onDismiss, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [alert, onDismiss]);

  return (
    <AnimatePresence>
      {alert ? (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
          className="fixed inset-x-4 bottom-24 z-50 md:bottom-6 mx-auto flex max-w-md items-center gap-4 rounded-2xl border border-gold/60 bg-surface-raised/95 p-5 shadow-2xl shadow-gold/20 backdrop-blur-xl"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold text-ink">
            <BellRing className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg text-cream">{ALERT_COPY[alert].title}</p>
            <p className="text-sm text-muted">{ALERT_COPY[alert].body}</p>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss alert"
            className="rounded-full p-2 text-muted transition-colors hover:bg-white/5 hover:text-cream"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
