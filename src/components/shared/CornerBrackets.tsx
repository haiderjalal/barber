import { cn } from "@/lib/utils";

/** Viewfinder-style corner brackets that tighten inward on hover. Place inside a `group` with `relative`. */
export function CornerBrackets({ className }: { className?: string }) {
  const corner = "absolute size-4 border-gold/70 transition-transform duration-500 ease-out group-hover:scale-110";
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute inset-3", className)}>
      <span className={cn(corner, "left-0 top-0 border-l-2 border-t-2 rounded-tl-md")} />
      <span className={cn(corner, "right-0 top-0 border-r-2 border-t-2 rounded-tr-md")} />
      <span className={cn(corner, "bottom-0 left-0 border-b-2 border-l-2 rounded-bl-md")} />
      <span className={cn(corner, "bottom-0 right-0 border-b-2 border-r-2 rounded-br-md")} />
    </span>
  );
}
