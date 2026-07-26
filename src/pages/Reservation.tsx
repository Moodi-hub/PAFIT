import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Check, Clock, Leaf, MapPin, Navigation } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PickupCode } from '@/components/rescue/PickupCode';
import { StoreMap } from '@/components/map/StoreMap';
import { getBag } from '@/data/bags';
import { useAppStore } from '@/store/useAppStore';
import { isCollectionOpen, pickupEndDate } from '@/lib/time';
import {
  formatCo2,
  formatDuration,
  formatPickupWindow,
  formatPrice,
} from '@/lib/format';
import { useNow } from '@/hooks/useNow';

export default function Reservation() {
  const { orderId = '' } = useParams();
  const navigate = useNavigate();
  const order = useAppStore((s) => s.orders.find((o) => o.id === orderId));
  const markCollected = useAppStore((s) => s.markCollected);
  const cancelReservation = useAppStore((s) => s.cancelReservation);
  const now = useNow(30_000);

  if (!order) return <Navigate to="/commandes" replace />;
  if (order.kind !== 'rescue') return <Navigate to={`/suivi/${order.id}`} replace />;

  const bag = getBag(order.bagId);
  const openNow = isCollectionOpen(order);
  const closesIn = pickupEndDate(order).getTime() - now;
  const collected = order.status === 'collected';

  return (
    <div className="pb-6">
      <PageHeader title={collected ? 'Panier récupéré' : 'Réservation confirmée'} />

      <section className="px-4 pt-4 text-center">
        <span className="animate-pop mx-auto grid size-14 place-items-center rounded-full bg-brand-600">
          <Check className="size-8 text-white" />
        </span>
        <h1 className="mt-3 text-xl font-black leading-tight">
          {collected ? 'Merci d’avoir sauvé ce panier !' : 'C’est réservé pour vous'}
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          {order.quantity > 1 ? `${order.quantity} paniers · ` : ''}
          {order.title} — {order.storeName}
        </p>
      </section>

      {!collected && (
        <section className="mx-4 mt-4 rounded-card border border-ink-100 bg-white p-4 text-center shadow-card">
          <p className="text-sm font-bold text-ink-500">
            Présentez ce code au commerçant
          </p>
          <div className="mx-auto mt-3 w-56">
            <PickupCode code={order.pickupCode} />
          </div>
          <p className="mt-3 text-2xl font-black tracking-[0.2em]">{order.pickupCode}</p>
          <div className="mt-3 flex items-center justify-center gap-2">
            {openNow ? (
              <Badge tone="green">Retrait ouvert · ferme dans {formatDuration(closesIn)}</Badge>
            ) : (
              <Badge tone="gold">Retrait à venir</Badge>
            )}
          </div>
        </section>
      )}

      <section className="mx-4 mt-4 space-y-3 rounded-card bg-ink-50 p-4">
        <InfoRow
          icon={Clock}
          label="Créneau de retrait"
          value={formatPickupWindow(
            order.pickupStartHour,
            order.pickupEndHour,
            order.pickupDayOffset,
          )}
        />
        <InfoRow icon={MapPin} label="Adresse" value={order.address} />
        <InfoRow
          icon={Leaf}
          label="Impact"
          value={`${formatCo2(order.co2SavedGrams)} de CO₂ évités · ${formatPrice(
            order.savedCents,
          )} économisés`}
        />
      </section>

      {bag && (
        <section className="px-4 pt-4">
          <StoreMap
            className="h-40 rounded-card"
            points={[
              {
                id: bag.id,
                x: bag.mapX,
                y: bag.mapY,
                emoji: bag.emoji,
                caption: order.pickupCode,
              },
            ]}
            selectedId={bag.id}
            onSelect={() => {}}
          />
        </section>
      )}

      <section className="mt-4 space-y-1 border-t border-ink-100 px-4 pt-4 text-sm">
        <div className="flex items-center justify-between text-ink-500">
          <span>
            {order.quantity} × panier surprise
          </span>
          <span className="font-bold tabular-nums text-ink-900">
            {formatPrice(order.unitPriceCents * order.quantity)}
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-ink-100 pt-2 text-base font-black">
          <span>Total payé</span>
          <span className="tabular-nums">{formatPrice(order.totalCents)}</span>
        </div>
      </section>

      <div className="space-y-2 px-4 pt-5">
        {!collected && (
          <>
            <Button size="lg" fullWidth onClick={() => markCollected(order.id)}>
              <Navigation className="size-5" />
              J’ai récupéré mon panier
            </Button>
            <Button
              size="lg"
              fullWidth
              variant="danger"
              onClick={() => {
                cancelReservation(order.id);
                navigate('/commandes', { replace: true });
              }}
            >
              Annuler la réservation
            </Button>
          </>
        )}
        <Button
          size="lg"
          fullWidth
          variant="secondary"
          onClick={() => navigate('/', { replace: true })}
        >
          Retour à l’accueil
        </Button>
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-5 shrink-0 text-brand-600" />
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-400">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}
