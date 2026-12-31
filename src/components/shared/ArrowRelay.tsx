import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

/** Arrow that exits to the right while a second one slides in from the left on hover. Use inside a `group`. */
export function ArrowRelay({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("relative grid size-4 shrink-0 overflow-hidden", className)}>
      <ArrowRight className="col-start-1 row-start-1 size-4 transition-transform duration-300 ease-out group-hover:translate-x-full" />
      <ArrowRight className="col-start-1 row-start-1 size-4 -translate-x-full transition-transform duration-300 ease-out group-hover:translate-x-0" />
    </span>
  );
}
