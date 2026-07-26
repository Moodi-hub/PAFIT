import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Bike, Check, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { NavBar } from '@/components/layout/NavBar';
import { Button } from '@/components/ui/Button';
import { Pressable } from '@/components/motion/Pressable';
import { FloatingBar } from '@/components/motion/FloatingBar';
import { useAppStore } from '@/store/useAppStore';
import { DELIVERY_STEPS, deliveryProgress } from '@/lib/time';
import { formatDuration, formatPrice } from '@/lib/format';
import { useNow } from '@/hooks/useNow';
import { cn } from '@/lib/cn';

export default function OrderTracking() {
  const { orderId = '' } = useParams();
  const navigate = useNavigate();
  const order = useAppStore((s) => s.orders.find((o) => o.id === orderId));
  const now = useNow(500);

  if (!order) return <Navigate to="/commandes" replace />;
  if (order.kind === 'rescue') return <Navigate to={`/reservation/${order.id}`} replace />;

  const progress = deliveryProgress(order.placedAt, order.etaMs, now);
  const remaining = Math.max(0, order.placedAt + order.etaMs - now);
  const delivered = progress >= 1;

  // Le livreur ne quitte le restaurant qu'à partir de l'étape « récupérée ».
  const from = { x: 26, y: 30 };
  const to = { x: 62, y: 68 };
  const leg = Math.max(0, (progress - 0.5) / 0.5);
  const courier = {
    x: from.x + (to.x - from.x) * leg,
    y: from.y + (to.y - from.y) * leg,
  };

  return (
    <div className="pb-tabbar">
      <NavBar title={delivered ? 'Commande livrée' : 'Suivi'} back />

      {/* Carte de suivi. */}
      <div className="relative -mt-[3.75rem] h-64 overflow-hidden bg-brand-soft">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <rect width="100" height="100" fill="var(--c-brand-soft)" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={`h${i}`}
              x="0"
              y={i * 13 + 5}
              width="100"
              height="3.4"
              fill="var(--c-surface)"
              opacity="0.8"
            />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <rect
              key={`v${i}`}
              x={i * 17 + 6}
              y="0"
              width="2.6"
              height="100"
              fill="var(--c-surface)"
              opacity="0.8"
            />
          ))}
          <line
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="var(--c-brand)"
            strokeWidth="1"
            strokeDasharray="2.5 2"
            strokeLinecap="round"
            opacity="0.65"
          />
        </svg>

        <Pin x={from.x} y={from.y}>
          <span className="grid size-9 place-items-center rounded-pill bg-surface text-lg shadow-card">
            {order.emoji}
          </span>
        </Pin>

        <Pin x={to.x} y={to.y}>
          <span className="relative grid size-9 place-items-center rounded-pill bg-brand shadow-card">
            <span className="animate-breathe absolute inset-0 rounded-pill bg-brand" />
            <MapPin className="relative size-4 text-on-brand" />
          </span>
        </Pin>

        {/*
          Le livreur : deux mouvements superposés. La progression le long du
          trajet, lissée entre deux relevés — en `linear`, chaque relevé se
          voit et il glisse comme un sprite. Et par-dessus, un balancement
          continu, indépendant, qui ne s'arrête jamais tout à fait.
        */}
        {!delivered && (
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${courier.x}%`,
              top: `${courier.y}%`,
              transition: 'left 900ms var(--ease-glide), top 900ms var(--ease-glide)',
            }}
          >
            <span className="animate-bob grid size-11 place-items-center rounded-pill bg-surface shadow-lift ring-2 ring-brand">
              <Bike className="size-5 text-brand" strokeWidth={2.2} />
            </span>
          </div>
        )}
      </div>

      {/* Estimation. */}
      <div className="relative -mt-5 rounded-t-[1.75rem] bg-canvas px-5 pt-5">
        {delivered ? (
          <div className="flex items-center gap-3.5">
            <span className="animate-pop grid size-12 shrink-0 place-items-center rounded-pill bg-brand">
              <Check className="size-7 text-on-brand" strokeWidth={2.6} />
            </span>
            <div>
              <p className="text-title2 font-bold">Bon appétit</p>
              <p className="text-subhead text-label-2">
                Livrée par {order.courierName}
              </p>
            </div>
          </div>
        ) : (
          <>
            <p className="text-subhead text-label-2">Arrivée estimée dans</p>
            <p className="text-large font-bold tabular-nums">
              {formatDuration(remaining)}
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-pill bg-fill">
              <div
                className="h-full rounded-pill bg-brand"
                style={{
                  width: `${progress * 100}%`,
                  // Lissage entre deux relevés d'horloge, sans donner
                  // l'impression que la barre accélère ou ralentit.
                  transition: 'width 700ms var(--ease-glide)',
                }}
              />
            </div>
          </>
        )}

        {/* Étapes. */}
        <ol className="pt-6">
          {DELIVERY_STEPS.map((step, index) => {
            const done = progress >= step.at;
            const isCurrent =
              done &&
              (index === DELIVERY_STEPS.length - 1 ||
                progress < DELIVERY_STEPS[index + 1].at);
            const last = index === DELIVERY_STEPS.length - 1;
            return (
              <li key={step.key} className="flex gap-3.5">
                <div className="flex flex-col items-center">
                  {/*
                    La pastille se remplit avant le trait qui la relie à la
                    suivante : l'étape est franchie, puis le chemin se trace.
                  */}
                  <span
                    className={cn(
                      'grid size-[1.35rem] shrink-0 place-items-center rounded-pill border-2',
                      done ? 'border-brand bg-brand' : 'border-separator bg-surface',
                    )}
                    style={{ transition: 'background-color 280ms var(--ease-out), border-color 280ms var(--ease-out)' }}
                  >
                    {done && (
                      <Check
                        className="animate-pop size-3 text-on-brand"
                        strokeWidth={3.2}
                      />
                    )}
                  </span>
                  {!last && (
                    <span
                      className={cn(
                        'w-0.5 flex-1',
                        progress >= DELIVERY_STEPS[index + 1].at
                          ? 'bg-brand'
                          : 'bg-separator',
                      )}
                      style={{
                        transition: 'background-color 520ms var(--ease-glide) 180ms',
                      }}
                    />
                  )}
                </div>
                <div className={last ? 'pb-0' : 'pb-5'}>
                  <p
                    className={cn(
                      'text-callout font-semibold leading-[1.35rem]',
                      done ? 'text-label' : 'text-label-3',
                    )}
                  >
                    {step.label}
                  </p>
                  {isCurrent && !delivered && (
                    <p className="text-subhead text-brand">En cours</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {/* Livreur. */}
        <div className="mt-5 flex items-center gap-3 rounded-card bg-surface p-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-pill bg-brand-soft text-headline font-bold text-brand">
            {order.courierName.charAt(0)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-headline font-semibold">{order.courierName}</p>
            <p className="flex items-center gap-1 text-subhead text-label-2">
              <Star className="size-3.5 fill-gold text-gold" />
              4,9 · {order.courierVehicle}
            </p>
          </div>
          <Pressable
            aria-label={`Envoyer un message à ${order.courierName}`}
            scale={0.9}
            className="grid size-10 place-items-center rounded-pill bg-fill text-label"
          >
            <MessageCircle className="size-[1.15rem]" />
          </Pressable>
          <Pressable
            aria-label={`Appeler ${order.courierName}`}
            scale={0.9}
            className="grid size-10 place-items-center rounded-pill bg-fill text-label"
          >
            <Phone className="size-[1.15rem]" />
          </Pressable>
        </div>

        {/* Détail. */}
        <div className="mt-4 space-y-2 rounded-card bg-surface p-4 text-subhead">
          <p className="text-headline font-semibold">{order.restaurantName}</p>
          {order.lines.map((line) => (
            <div key={line.lineId} className="flex items-start justify-between gap-3">
              <span className="text-label-2">
                {line.quantity} × {line.name}
              </span>
              <span className="shrink-0 font-medium tabular-nums">
                {formatPrice(line.unitPriceCents * line.quantity)}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-separator pt-2.5 text-headline font-bold">
            <span>Total payé</span>
            <span className="tabular-nums">{formatPrice(order.totalCents)}</span>
          </div>
        </div>
      </div>

      {delivered && (
        <FloatingBar>
          <Button
            size="lg"
            fullWidth
            className="shadow-lift"
            onClick={() => navigate(`/restaurant/${order.restaurantId}`)}
          >
            Commander à nouveau
          </Button>
        </FloatingBar>
      )}
    </div>
  );
}

function Pin({ x, y, children }: { x: number; y: number; children: React.ReactNode }) {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      {children}
    </div>
  );
}
