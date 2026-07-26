import { Link } from 'react-router-dom';
import { Bike, ChevronRight, QrCode } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { DELIVERY_STEPS, deliveryProgress } from '@/lib/time';
import { formatPickupWindow } from '@/lib/format';
import { useNow } from '@/hooks/useNow';

/**
 * Rappel persistant en haut de l'accueil : livraison en cours ou panier
 * réservé à retirer. C'est le point de jonction visible entre les deux modes.
 */
export function ActiveOrderBanner() {
  const orders = useAppStore((s) => s.orders);
  useNow(1000);

  const delivery = orders.find((o) => o.kind === 'delivery' && o.status !== 'delivered');
  const reservation = orders.find((o) => o.kind === 'rescue' && o.status === 'reserved');

  if (!delivery && !reservation) return null;

  return (
    <div className="space-y-2 px-4 pt-3">
      {delivery?.kind === 'delivery' && (
        <Link
          to={`/suivi/${delivery.id}`}
          className="flex items-center gap-3 rounded-card bg-brand-600 p-3 text-white shadow-card"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/20">
            <Bike className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-extrabold">
              {DELIVERY_STEPS.find((s) => s.key === delivery.status)?.label}
            </span>
            <span className="block truncate text-xs text-white/80">
              {delivery.restaurantName} · {delivery.courierName} arrive
            </span>
            <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/25">
              <span
                className="block h-full rounded-full bg-gold-300 transition-[width] duration-1000 ease-linear"
                style={{
                  width: `${deliveryProgress(delivery.placedAt, delivery.etaMs) * 100}%`,
                }}
              />
            </span>
          </span>
          <ChevronRight className="size-5 shrink-0" />
        </Link>
      )}

      {reservation?.kind === 'rescue' && (
        <Link
          to={`/reservation/${reservation.id}`}
          className="flex items-center gap-3 rounded-card border border-brand-200 bg-brand-50 p-3 shadow-card"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-xl">
            {reservation.emoji}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-extrabold text-brand-800">
              Panier réservé · code {reservation.pickupCode}
            </span>
            <span className="block truncate text-xs text-ink-500">
              {reservation.storeName} ·{' '}
              {formatPickupWindow(
                reservation.pickupStartHour,
                reservation.pickupEndHour,
                reservation.pickupDayOffset,
              )}
            </span>
          </span>
          <QrCode className="size-5 shrink-0 text-brand-700" />
        </Link>
      )}
    </div>
  );
}
