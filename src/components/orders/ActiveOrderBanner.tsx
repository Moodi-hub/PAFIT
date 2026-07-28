import { Bike, ChevronRight, QrCode } from 'lucide-react';
import { PressableLink } from '@/components/motion/Pressable';
import { useAppStore } from '@/store/useAppStore';
import { DELIVERY_STEPS, deliveryProgress } from '@/lib/time';
import { formatDuration, formatPickupWindow } from '@/lib/format';
import { useNow } from '@/hooks/useNow';

/**
 * Rappel permanent en haut de l'accueil, dans l'esprit d'une activité en
 * direct : une livraison qui avance, un panier réservé à retirer. C'est le
 * point de jonction visible entre les deux moitiés de l'application.
 */
export function ActiveOrderBanner() {
  const orders = useAppStore((s) => s.orders);
  const now = useNow(1000);

  const delivery = orders.find((o) => o.kind === 'delivery' && o.status !== 'delivered');
  const reservation = orders.find((o) => o.kind === 'rescue' && o.status === 'reserved');

  if (!delivery && !reservation) return null;

  return (
    <div className="space-y-2.5 px-4 pt-1">
      {delivery?.kind === 'delivery' &&
        (() => {
          const progress = deliveryProgress(delivery.placedAt, delivery.etaMs, now);
          const remaining = Math.max(0, delivery.placedAt + delivery.etaMs - now);
          return (
            <PressableLink
              to={`/suivi/${delivery.id}`}
              scale={0.985}
              className="animate-rise block overflow-hidden rounded-card bg-brand p-3.5 text-on-brand shadow-card"
            >
              <div className="flex items-center gap-3">
                <span className="relative grid size-10 shrink-0 place-items-center rounded-pill bg-on-brand/15">
                  <span className="animate-breathe absolute inset-0 rounded-pill bg-on-brand/30" />
                  <Bike className="relative size-5" strokeWidth={2.2} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-headline font-semibold">
                    {DELIVERY_STEPS.find((s) => s.key === delivery.status)?.label}
                  </span>
                  <span className="block truncate text-subhead opacity-80">
                    {delivery.restaurantName} · {delivery.courierName}
                  </span>
                </span>

                <span className="shrink-0 text-right">
                  <span className="block text-title3 font-bold tabular-nums">
                    {formatDuration(remaining)}
                  </span>
                  <span className="block text-micro opacity-75">restantes</span>
                </span>
              </div>

              <span className="mt-3 block h-1 overflow-hidden rounded-pill bg-on-brand/20">
                <span
                  className="block h-full rounded-pill bg-on-brand"
                  style={{
                    width: `${progress * 100}%`,
                    // Lissage entre deux relevés, sans à-coups visibles.
                    transition: 'width 1200ms var(--ease-glide)',
                  }}
                />
              </span>
            </PressableLink>
          );
        })()}

      {reservation?.kind === 'rescue' && (
        <PressableLink
          to={`/reservation/${reservation.id}`}
          scale={0.985}
          className="animate-rise flex items-center gap-3 rounded-card bg-surface p-3.5 shadow-card"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-pill bg-brand-soft text-xl">
            {reservation.emoji}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-headline font-semibold">
              Panier réservé · {reservation.pickupCode}
            </span>
            <span className="block truncate text-subhead text-label-2">
              {reservation.storeName} ·{' '}
              {formatPickupWindow(
                reservation.pickupStartHour,
                reservation.pickupEndHour,
                reservation.pickupDayOffset,
              )}
            </span>
          </span>
          <QrCode className="size-5 shrink-0 text-brand" />
          <ChevronRight className="size-4 shrink-0 text-label-3" />
        </PressableLink>
      )}
    </div>
  );
}
