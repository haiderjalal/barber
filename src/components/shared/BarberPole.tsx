import { cn } from "@/lib/utils";

/**
 * Decorative animated barber pole. Pass the size with className, for example "h-44 w-11".
 * Purely visual, so it is hidden from assistive tech.
 */
export function BarberPole({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-full border border-gold/30 bg-surface shadow-[0_0_60px_-12px_rgba(214,162,74,0.55)]",
        className,
      )}
    >
      <div className="barber-stripes absolute inset-0 animate-stripes" />
      <div className="absolute inset-0 bg-linear-to-r from-black/50 via-transparent to-white/10" />
    </div>
  );
}
