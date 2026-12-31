import { useId, type ComponentProps } from "react";

import { cn } from "@/lib/utils";

interface TextFieldProps extends ComponentProps<"input"> {
  label: string;
  error?: string;
  hint?: string;
}

/** Labelled input with an accessible error message. Works with react-hook-form's register(). */
export function TextField({ id, label, error, hint, className, ...props }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;
  const description = error ?? hint;

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-medium text-cream">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={description ? descriptionId : undefined}
        className={cn(
          "h-12 w-full rounded-xl border bg-surface-raised px-4 text-cream outline-none transition duration-200",
          "placeholder:text-muted/60 focus:border-gold focus:ring-4 focus:ring-gold/15",
          error ? "border-danger/70" : "border-line",
          className,
        )}
        {...props}
      />
      {description ? (
        <p
          id={descriptionId}
          role={error ? "alert" : undefined}
          className={cn("text-sm", error ? "animate-shake text-danger" : "text-muted")}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
