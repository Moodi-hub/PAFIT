type ClassValue = string | number | false | null | undefined;

/** Concaténation conditionnelle de classes, sans dépendance externe. */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ');
}
