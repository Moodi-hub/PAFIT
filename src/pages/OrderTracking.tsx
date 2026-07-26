import { Navigate, Link, useParams } from 'react-router-dom';
import { Bike, Check, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { useAppStore } from '@/store/useAppStore';
import { getRestaurant } from '@/data/restaurants';
import { DELIVERY_STEPS, deliveryProgress } from '@/lib/time';
import { formatDuration, formatPrice } from '@/lib/format';
import { useNow } from '@/hooks/useNow';
import { cn } from '@/lib/cn';

export default function OrderTracking() {
  const { orderId = '' } = useParams();
  const order = useAppStore((s) => s.orders.find((o) => o.id === orderId));
  const now = useNow(500);

  if (!order) return <Navigate to="/commandes" replace />;
  if (order.kind !== 'delivery') {
    return <Navigate to={`/reservation/${order.id}`} replace />;
  }

  const restaurant = getRestaurant(order.restaurantId);
  const progress = deliveryProgress(order.placedAt, order.etaMs, now);
  const remainingMs = Math.max(0, order.placedAt + order.etaMs - now);
  const delivered = progress >= 1;

  // Le livreur part du restaurant et rejoint la position de l'utilisateur.
  const from = { x: restaurant?.mapX ?? 30, y: restaurant?.mapY ?? 30 };
  const to = { x: 50, y: 50 };
  // Il ne quitte le restaurant qu'à partir de l'étape « récupérée ».
  const legProgress = Math.max(0, (progress - 0.5) / 0.5);
  const courier = {
    x: from.x + (to.x - from.x) * legProgress,
    y: from.y + (to.y - from.y) * legProgress,
  };

  return (
    <div className="pb-6">
      <PageHeader title={delivered ? 'Commande livrée' : 'Suivi de commande'} />

      {/* Carte de suivi. */}
      <div className="relative h-56 overflow-hidden bg-brand-50">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <rect width="100" height="100" fill="#eef4ea" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={`h${i}`}
              x="0"
              y={i * 13 + 5}
              width="100"
              height="4"
              fill="#fff"
              opacity="0.9"
            />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <rect
              key={`v${i}`}
              x={i * 17 + 6}
              y="0"
              width="3"
              height="100"
              fill="#fff"
              opacity="0.9"
            />
          ))}
          <line
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="#2A8C2A"
            strokeWidth="1.2"
            strokeDasharray="3 2"
            opacity="0.7"
          />
        </svg>

        {/* Restaurant */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${from.x}%`, top: `${from.y}%` }}
        >
          <span className="grid size-9 place-items-center rounded-full border-2 border-white bg-white text-lg shadow-md">
            {order.emoji}
          </span>
        </div>

        {/* Destination */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${to.x}%`, top: `${to.y}%` }}
        >
          <span className="grid size-9 place-items-center rounded-full border-2 border-white bg-brand-600 shadow-md">
            <MapPin className="size-4 text-white" />
          </span>
        </div>

        {/* Livreur */}
        {!delivered && (
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-linear"
            style={{ left: `${courier.x}%`, top: `${courier.y}%` }}
          >
            <span className="grid size-10 place-items-center rounded-full border-2 border-brand-600 bg-white shadow-md">
              <Bike className="size-5 text-brand-700" />
            </span>
          </div>
        )}
      </div>

      {/* Bandeau d'estimation. */}
      <div className="border-b border-ink-100 px-4 py-4">
        {delivered ? (
          <div className="flex items-center gap-3">
            <span className="animate-pop grid size-12 place-items-center rounded-full bg-brand-600">
              <Check className="size-7 text-white" />
            </span>
            <div>
              <p className="text-xl font-black">Bon appétit !</p>
              <p className="text-sm text-ink-500">
                Livrée par {order.courierName} à {order.address}
              </p>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm font-bold text-ink-500">Arrivée estimée dans</p>
            <p className="text-3xl font-black tabular-nums">
              {formatDuration(remainingMs)}
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-100">
              <div
                className="h-full rounded-full bg-brand-600 transition-[width] duration-500 ease-linear"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </>
        )}
      </div>

      {/* Étapes. */}
      <ol className="space-y-0 px-4 py-4">
        {DELIVERY_STEPS.map((step, index) => {
          const done = progress >= step.at;
          const current =
            done &&
            (index === DELIVERY_STEPS.length - 1 ||
              progress < DELIVERY_STEPS[index + 1].at);
          return (
            <li key={step.key} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors',
                    done
                      ? 'border-brand-600 bg-brand-600'
                      : 'border-ink-200 bg-white',
                  )}
                >
                  {done && <Check className="size-3.5 text-white" />}
                </span>
                {index < DELIVERY_STEPS.length - 1 && (
                  <span
                    className={cn(
                      'w-0.5 flex-1',
                      progress >= DELIVERY_STEPS[index + 1].at
                        ? 'bg-brand-600'
                        : 'bg-ink-200',
                    )}
                  />
                )}
              </div>
              <div className={cn('pb-5', index === DELIVERY_STEPS.length - 1 && 'pb-0')}>
                <p
                  className={cn(
                    'font-extrabold leading-6',
                    done ? 'text-ink-900' : 'text-ink-400',
                  )}
                >
                  {step.label}
                </p>
                {current && !delivered && (
                  <p className="text-sm text-ink-500">En cours…</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Livreur. */}
      <section className="mx-4 flex items-center gap-3 rounded-card bg-ink-50 p-3">
        <span className="grid size-12 place-items-center rounded-full bg-brand-100 text-xl font-black text-brand-700">
          {order.courierName.charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-extrabold">{order.courierName}</p>
          <p className="flex items-center gap-1 text-sm text-ink-500">
            <Star className="size-3.5 fill-gold-300 text-gold-300" />
            4,9 · {order.courierVehicle}
          </p>
        </div>
        <button
          type="button"
          aria-label="Envoyer un message au livreur"
          className="grid size-10 place-items-center rounded-full bg-white text-ink-700 shadow-sm"
        >
          <MessageCircle className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Appeler le livreur"
          className="grid size-10 place-items-center rounded-full bg-white text-ink-700 shadow-sm"
        >
          <Phone className="size-5" />
        </button>
      </section>

      {/* Détail. */}
      <section className="mt-4 space-y-2 border-t border-ink-100 px-4 pt-4 text-sm">
        <h2 className="font-extrabold text-ink-900">
          {order.restaurantName} · {order.lines.length} article
          {order.lines.length > 1 ? 's' : ''}
        </h2>
        {order.lines.map((line) => (
          <div key={line.lineId} className="flex items-start justify-between gap-3">
            <span className="text-ink-500">
              {line.quantity} × {line.name}
            </span>
            <span className="shrink-0 font-bold tabular-nums">
              {formatPrice(line.unitPriceCents * line.quantity)}
            </span>
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-ink-100 pt-3 text-base font-black">
          <span>Total payé</span>
          <span className="tabular-nums">{formatPrice(order.totalCents)}</span>
        </div>
      </section>

      {delivered && (
        <div className="px-4 pt-5">
          <Link
            to={`/restaurant/${order.restaurantId}`}
            className="flex h-14 w-full items-center justify-center rounded-2xl bg-brand-600 font-bold text-white"
          >
            Commander à nouveau
          </Link>
        </div>
      )}
    </div>
  );
}
