import { clsx, type ClassValue } from "clsx";

/** Joins conditional class names. Keeps call sites free of string concatenation. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
