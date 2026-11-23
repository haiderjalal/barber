import { CheckCircle2, Clock3, Scissors, UserX } from "lucide-react";

import type { StatusCounts } from "@/features/queue/queueRules";

interface StatsGridProps {
  counts: StatusCounts;
}

export function StatsGrid({ counts }: StatsGridProps) {
  const tiles = [
    { label: "Waiting", value: counts.waiting, icon: Clock3, tone: "text-gold" },
    { label: "Serving", value: counts.serving, icon: Scissors, tone: "text-success" },
    { label: "Completed", value: counts.completed, icon: CheckCircle2, tone: "text-cream" },
    { label: "No-shows", value: counts.no_show, icon: UserX, tone: "text-danger" },
  ] as const;

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {tiles.map((tile) => (
        <div key={tile.label} className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{tile.label}</dt>
            <tile.icon className={`size-4 ${tile.tone}`} aria-hidden="true" />
          </div>
          <dd className={`mt-3 font-display text-4xl tabular-nums ${tile.tone}`}>{tile.value}</dd>
        </div>
      ))}
    </dl>
  );
}
