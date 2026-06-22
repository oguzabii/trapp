/**
 * Minimal class-name joiner. Keeps the dependency surface small — we don't
 * pull in clsx / tailwind-merge for a foundation this size.
 */
export type ClassValue = string | false | null | undefined;

export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}
