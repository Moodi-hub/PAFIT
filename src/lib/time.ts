import type { SurpriseBag } from '@/types';

/** Heure courante exprimée en heures décimales (ex. 14 h 45 => 14.75). */
export function currentHour(now = new Date()): number {
  return now.getHours() + now.getMinutes() / 60;
}

/** Date/heure absolue de la fin du créneau de retrait. */
export function pickupEndDate(
  bag: Pick<SurpriseBag, 'pickupEndHour' | 'pickupDayOffset'>,
  now = new Date(),
): Date {
  const date = new Date(now);
  date.setDate(date.getDate() + bag.pickupDayOffset);
  date.setHours(Math.floor(bag.pickupEndHour), 0, 0, 0);
  date.setMinutes(Math.round((bag.pickupEndHour % 1) * 60));
  return date;
}

/** Le créneau de retrait est-il ouvert en ce moment ? */
export function isCollectionOpen(
  bag: Pick<SurpriseBag, 'pickupStartHour' | 'pickupEndHour' | 'pickupDayOffset'>,
  now = new Date(),
): boolean {
  if (bag.pickupDayOffset !== 0) return false;
  const h = currentHour(now);
  return h >= bag.pickupStartHour && h < bag.pickupEndHour;
}

/**
 * Un panier « bientôt fini » : créneau du jour se terminant dans moins de 2 h.
 * Sert au bandeau « Dernière chance » sur le fil anti-gaspi.
 */
export function isLastChance(
  bag: Pick<SurpriseBag, 'pickupStartHour' | 'pickupEndHour' | 'pickupDayOffset'>,
  now = new Date(),
): boolean {
  if (bag.pickupDayOffset !== 0) return false;
  const remaining = bag.pickupEndHour - currentHour(now);
  return remaining > 0 && remaining <= 2;
}

/** Étapes de la livraison, exprimées en fraction du trajet total. */
export const DELIVERY_STEPS = [
  { key: 'confirmed', label: 'Commande confirmée', at: 0 },
  { key: 'preparing', label: 'En préparation', at: 0.15 },
  { key: 'picked_up', label: 'Récupérée par le livreur', at: 0.5 },
  { key: 'on_the_way', label: 'En route vers vous', at: 0.68 },
  { key: 'delivered', label: 'Livrée', at: 1 },
] as const;

export type DeliveryStepKey = (typeof DELIVERY_STEPS)[number]['key'];

/** Progression 0 → 1 d'une commande en fonction du temps écoulé. */
export function deliveryProgress(placedAt: number, etaMs: number, now = Date.now()) {
  if (etaMs <= 0) return 1;
  return Math.min(1, Math.max(0, (now - placedAt) / etaMs));
}

export function deliveryStepFromProgress(progress: number): DeliveryStepKey {
  let current: DeliveryStepKey = 'confirmed';
  for (const step of DELIVERY_STEPS) {
    if (progress >= step.at) current = step.key;
  }
  return current;
}

/** Code de retrait lisible, du type « 4B7-902 ». */
export function generatePickupCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = (n: number) =>
    Array.from(
      { length: n },
      () => alphabet[Math.floor(Math.random() * alphabet.length)],
    ).join('');
  return `${pick(3)}-${pick(3)}`;
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
