const euro = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
});

/** 1250 => « 12,50 € ». */
export function formatPrice(cents: number): string {
  return euro.format(cents / 100);
}

/** Affiche « Offerts » plutôt que « 0,00 € » pour les frais nuls. */
export function formatFee(cents: number): string {
  return cents === 0 ? 'Offerts' : formatPrice(cents);
}

export function formatDistance(km: number): string {
  return km < 1
    ? `${Math.round(km * 1000)} m`
    : `${km.toFixed(1).replace('.', ',')} km`;
}

/** 18.5 => « 18:30 ». */
export function formatHour(hour: number): string {
  const h = Math.floor(hour);
  const m = Math.round((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatPickupWindow(
  startHour: number,
  endHour: number,
  dayOffset: 0 | 1,
): string {
  const day = dayOffset === 0 ? "Aujourd'hui" : 'Demain';
  return `${day} ${formatHour(startHour)} - ${formatHour(endHour)}`;
}

/** Pourcentage de remise entier, arrondi au plus proche. */
export function discountPercent(
  priceCents: number,
  originalCents: number,
): number {
  if (originalCents <= 0) return 0;
  return Math.round((1 - priceCents / originalCents) * 100);
}

export function formatCo2(grams: number): string {
  return grams >= 1000
    ? `${(grams / 1000).toFixed(1).replace('.', ',')} kg`
    : `${Math.round(grams)} g`;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1).replace('.', ',');
}

/** « 2 min », « 1 h 05 » — utilisé par les comptes à rebours. */
export function formatDuration(ms: number): string {
  const totalMinutes = Math.max(0, Math.round(ms / 60000));
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours} h ${String(minutes).padStart(2, '0')}`;
}

export function pluralize(count: number, singular: string, plural: string) {
  return count > 1 ? plural : singular;
}
