import type { BookingStatus } from "@/features/booking/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<BookingStatus, { label: string; className: string }> = {
  waiting: { label: "Waiting", className: "border-gold/40 bg-gold/10 text-gold" },
  serving: { label: "Serving", className: "border-success/50 bg-success/15 text-success" },
  completed: { label: "Completed", className: "border-line bg-white/5 text-muted" },
  no_show: { label: "No-show", className: "border-danger/40 bg-danger/10 text-danger" },
  cancelled: { label: "Cancelled", className: "border-line bg-white/5 text-muted" },
};

export function getStatusLabel(status: BookingStatus): string {
  return STATUS_STYLES[status].label;
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        STATUS_STYLES[status].className,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full bg-current", status === "serving" && "animate-pulse")} />
      {STATUS_STYLES[status].label}
    </span>
  );
}
