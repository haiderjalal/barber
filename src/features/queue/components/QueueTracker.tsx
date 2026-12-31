"use client";

import { motion } from "motion/react";
import { Bell, BellOff, Clock, Users } from "lucide-react";
import { useEffect, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { CornerBrackets } from "@/components/shared/CornerBrackets";
import { PopNumber } from "@/components/shared/PopNumber";
import { usePolling } from "@/hooks/usePolling";
import { saveLastBookingId } from "@/lib/pwa/lastBooking";
import { formatDisplayDate, formatTime12h } from "@/lib/time";
import { cn } from "@/lib/utils";

import { useQueueAlerts } from "../hooks/useQueueAlerts";
import type { QueueSnapshot } from "../queueRules";

import { CancelBookingButton } from "./CancelBookingButton";
import { BookingConfirmedMoment } from "./BookingConfirmedMoment";
import { QueueAlertToast } from "./QueueAlertToast";
import { QueueTrack } from "./QueueTrack";
import { StageBanner } from "./StageBanner";

const POLL_INTERVAL_MS = 4000;

interface QueueTrackerProps {
  initialSnapshot: QueueSnapshot;
  /** True only on the first load after booking, so the confirmation moment plays once. */
  justBooked: boolean;
}

export function QueueTracker({ initialSnapshot, justBooked }: QueueTrackerProps) {
  // Remember this ticket on the device so the "My ticket" tab can reopen it.
  useEffect(() => {
    saveLastBookingId(initialSnapshot.bookingId);
  }, [initialSnapshot.bookingId]);

  // Drop the one-time flag from the address bar so a refresh does not replay the moment.
  useEffect(() => {
    if (justBooked) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [justBooked]);

  const { data: snapshot, isStale } = usePolling<QueueSnapshot>(
    `/api/queue/${initialSnapshot.bookingId}`,
    initialSnapshot,
    POLL_INTERVAL_MS,
  );
  const { activeAlert, dismissAlert, permission, requestPermission } = useQueueAlerts(snapshot);
  const isWaiting = snapshot.status === "waiting";
  const isOpen = isWaiting || snapshot.status === "serving";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {justBooked ? <BookingConfirmedMoment /> : null}
      <TicketHeader snapshot={snapshot} isStale={isStale} />

      <StageBanner snapshot={snapshot} />

      <div className="grid gap-6 md:grid-cols-2">
        <NumberCard label="Your number" tone="gold">
          <PopNumber value={`#${snapshot.token}`} className="font-display text-7xl text-gold sm:text-8xl" />
        </NumberCard>
        <NumberCard label="Now serving" tone="neutral">
          <PopNumber
            value={snapshot.nowServingToken === null ? "—" : `#${snapshot.nowServingToken}`}
            className="font-display text-7xl text-cream sm:text-8xl"
          />
        </NumberCard>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile icon={<Users className="size-5" aria-hidden="true" />} label="People ahead" value={String(snapshot.peopleAhead)} />
        <StatTile
          icon={<Clock className="size-5" aria-hidden="true" />}
          label="Estimated wait"
          value={snapshot.peopleAhead === 0 ? "None" : `~${snapshot.estimatedWaitMinutes} min`}
        />
        <StatTile
          icon={<Bell className="size-5" aria-hidden="true" />}
          label="Booked slot"
          value={`${formatDisplayDate(snapshot.date)}, ${formatTime12h(snapshot.startTime)}`}
        />
      </div>

      <QueueTrack token={snapshot.token} queueAhead={snapshot.queueAhead} />

      {isOpen ? <NotificationsCard permission={permission} onEnable={requestPermission} /> : null}

      <div className="flex flex-col items-center gap-4 pt-2 text-center">
        <p className="text-xs text-muted">
          {snapshot.customerName}, {snapshot.serviceName}.
          {isOpen ? " Keep this page open to receive live updates." : null}
        </p>
        {isWaiting ? <CancelBookingButton bookingId={snapshot.bookingId} /> : null}
      </div>

      <QueueAlertToast alert={activeAlert} onDismiss={dismissAlert} />
    </div>
  );
}

function TicketHeader({ snapshot, isStale }: { snapshot: QueueSnapshot; isStale: boolean }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-gold">Your queue ticket</p>
        <h1 className="mt-2 font-display text-4xl text-cream sm:text-5xl">
          Hi, <span className="text-shine">{snapshot.customerName.split(" ")[0]}</span>
        </h1>
        <p className="mt-2 text-sm text-muted">
          Your barber: <span className="text-cream">{snapshot.barberName}</span>
        </p>
      </div>
      <p className="flex items-center gap-2 text-sm text-muted" aria-live="off">
        <span className="relative flex size-2.5">
          <span
            className={cn(
              "absolute inline-flex size-full rounded-full opacity-75",
              isStale ? "bg-danger" : "animate-ping bg-success",
            )}
          />
          <span className={cn("relative inline-flex size-2.5 rounded-full", isStale ? "bg-danger" : "bg-success")} />
        </span>
        {isStale ? "Reconnecting to the shop…" : "Live"}
      </p>
    </header>
  );
}

function NumberCard({ label, tone, children }: { label: string; tone: "gold" | "neutral"; children: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group relative overflow-hidden rounded-3xl border p-8 text-center",
        tone === "gold" ? "border-gold/40 bg-gold/5" : "border-line bg-surface",
      )}
    >
      {tone === "gold" ? <CornerBrackets /> : null}
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">{label}</p>
      <div className="mt-4 flex justify-center">{children}</div>
    </motion.section>
  );
}

function StatTile({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5">
      <span className="grid size-10 place-items-center rounded-xl bg-gold/10 text-gold">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
        <p className="truncate font-semibold text-cream">{value}</p>
      </div>
    </div>
  );
}

function NotificationsCard({
  permission,
  onEnable,
}: {
  permission: "default" | "granted" | "denied" | "unsupported";
  onEnable: () => Promise<void>;
}) {
  if (permission === "unsupported") {
    return null;
  }

  const isEnabled = permission === "granted";
  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 text-gold">{isEnabled ? <Bell className="size-5" /> : <BellOff className="size-5" />}</span>
        <div>
          <p className="font-semibold text-cream">{isEnabled ? "Alerts are on" : "Turn on alerts"}</p>
          <p className="text-sm text-muted">
            {permission === "denied"
              ? "Notifications are blocked in your browser. The on-screen alert will still appear."
              : "Get a notification when you're next, even if you switch tabs."}
          </p>
        </div>
      </div>
      {isEnabled || permission === "denied" ? null : (
        <Button variant="secondary" size="sm" onClick={() => void onEnable()}>
          Enable alerts
        </Button>
      )}
    </section>
  );
}
