import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Check, Clock, Leaf, MapPin } from 'lucide-react';
import { NavBar } from '@/components/layout/NavBar';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PickupCode } from '@/components/rescue/PickupCode';
import { StoreMap } from '@/components/map/StoreMap';
import { getBag } from '@/data/bags';
import { useAppStore } from '@/store/useAppStore';
import { notify } from '@/lib/haptics';
import { isCollectionOpen, pickupEndDate } from '@/lib/time';
import { formatCo2, formatDuration, formatPickupWindow, formatPrice } from '@/lib/format';
import { useNow } from '@/hooks/useNow';

export default function Reservation() {
  const { orderId = '' } = useParams();
  const navigate = useNavigate();
  const order = useAppStore((s) => s.orders.find((o) => o.id === orderId));
  const markCollected = useAppStore((s) => s.markCollected);
  const cancelReservation = useAppStore((s) => s.cancelReservation);
  const now = useNow(30_000);

  if (!order) return <Navigate to="/commandes" replace />;
  if (order.kind === 'delivery') return <Navigate to={`/suivi/${order.id}`} replace />;

  const bag = getBag(order.bagId);
  const openNow = isCollectionOpen(order);
  const closesIn = pickupEndDate(order).getTime() - now;
  const collected = order.status === 'collected';

  return (
    <div className="pb-tabbar">
      <NavBar title={collected ? 'Panier récupéré' : 'Réservation'} back />

      <div className="space-y-4 px-4 pt-1">
        <section className="text-center">
          <span className="animate-pop mx-auto grid size-14 place-items-center rounded-pill bg-brand">
            <Check className="size-8 text-on-brand" strokeWidth={2.6} />
          </span>
          <h1 className="mt-3 text-title2 font-bold text-balance">
            {collected ? 'Merci d’avoir sauvé ce panier' : 'C’est réservé pour vous'}
          </h1>
          <p className="mt-1 text-subhead text-label-2">
            {order.quantity > 1 ? `${order.quantity} paniers · ` : ''}
            {order.title} — {order.storeName}
          </p>
        </section>

        {!collected && (
          <section className="animate-rise rounded-card bg-surface p-5 text-center shadow-card">
            <p className="text-subhead text-label-2">Présentez ce code au commerçant</p>
            <div className="mx-auto mt-3.5 w-52">
              <PickupCode code={order.pickupCode} />
            </div>
            <p className="mt-3.5 text-title2 font-bold tracking-[0.18em]">
              {order.pickupCode}
            </p>
            <div className="mt-2.5 flex justify-center">
              {openNow ? (
                <Badge tone="brand">Ferme dans {formatDuration(closesIn)}</Badge>
              ) : (
                <Badge tone="gold">Retrait à venir</Badge>
              )}
            </div>
          </section>
        )}

        <section className="divide-y divide-separator overflow-hidden rounded-card bg-surface">
          <InfoRow
            icon={Clock}
            label="Créneau"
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
            value={`${formatCo2(order.co2SavedGrams)} de CO₂ · ${formatPrice(
              order.savedCents,
            )} économisés`}
          />
        </section>

        {bag && (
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
        )}

        <section className="space-y-2 rounded-card bg-surface p-4 text-subhead">
          <div className="flex items-center justify-between text-label-2">
            <span>{order.quantity} × panier surprise</span>
            <span className="font-medium tabular-nums text-label">
              {formatPrice(order.unitPriceCents * order.quantity)}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-separator pt-2.5 text-headline font-bold">
            <span>Total payé</span>
            <span className="tabular-nums">{formatPrice(order.totalCents)}</span>
          </div>
        </section>

        <div className="space-y-2.5">
          {!collected && (
            <>
              <Button
                size="lg"
                fullWidth
                haptic={false}
                onClick={() => {
                  notify('success');
                  markCollected(order.id);
                }}
              >
                J’ai récupéré mon panier
              </Button>
              <Button
                size="lg"
                fullWidth
                variant="danger"
                haptic={false}
                onClick={() => {
                  notify('warning');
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
            variant="tinted"
            onClick={() => navigate('/', { replace: true })}
          >
            Retour à l’accueil
          </Button>
        </div>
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
    <div className="flex items-start gap-3 px-3.5 py-3">
      <Icon className="mt-0.5 size-[1.15rem] shrink-0 text-brand" />
      <div className="min-w-0">
        <p className="text-caption font-semibold uppercase tracking-wide text-label-3">
          {label}
        </p>
        <p className="text-callout">{value}</p>
      </div>
    </div>
  );
}
