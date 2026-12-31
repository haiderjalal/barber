import { cn } from "@/lib/utils";

interface RollTextProps {
  text: string;
  className?: string;
}

/**
 * Letters roll up and a copy rolls in from below on hover. Pure CSS, so it works in Server Components.
 * Place inside an element with the `group` class.
 */
export function RollText({ text, className }: RollTextProps) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={cn("inline-flex", className)}>
        {Array.from(text).map((character, index) => {
          const delay = `${index * 22}ms`;
          return (
            <span key={index} className="relative inline-block overflow-hidden whitespace-pre">
              <span
                className="inline-block transition-transform duration-300 ease-out group-hover:-translate-y-full"
                style={{ transitionDelay: delay }}
              >
                {character}
              </span>
              <span
                className="absolute inset-0 inline-block translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0"
                style={{ transitionDelay: delay }}
              >
                {character}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}
