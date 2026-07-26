import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, ChevronRight, Leaf, ShoppingBag } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/pages/Home';
import { useAppStore, useCartCount, useCartSubtotal } from '@/store/useAppStore';
import { getRestaurant } from '@/data/restaurants';
import { DELIVERY_STEPS } from '@/lib/time';
import { formatPickupWindow, formatPrice, pluralize } from '@/lib/format';
import { cn } from '@/lib/cn';

type Tab = 'current' | 'history';

export default function Orders() {
  const [tab, setTab] = useState<Tab>('current');
  const orders = useAppStore((s) => s.orders);
  const cart = useAppStore((s) => s.cart);
  const cartCount = useCartCount();
  const cartSubtotal = useCartSubtotal();

  const isCurrent = (o: (typeof orders)[number]) =>
    o.kind === 'delivery' ? o.status !== 'delivered' : o.status === 'reserved';

  const list = orders.filter((o) => (tab === 'current' ? isCurrent(o) : !isCurrent(o)));
  const cartRestaurant = cart.restaurantId ? getRestaurant(cart.restaurantId) : undefined;

  return (
    <div className="pb-6">
      <header className="sticky top-0 z-20 border-b border-ink-100 bg-white/95 px-4 pb-2 pt-4 backdrop-blur">
        <h1 className="text-2xl font-black">Commandes</h1>
        <div className="mt-3 flex gap-2">
          {(
            [
              ['current', 'En cours'],
              ['history', 'Historique'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              className={cn(
                'rounded-full px-3.5 py-2 text-sm font-extrabold transition-colors',
                tab === value ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-700',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {tab === 'current' && cartRestaurant && cartCount > 0 && (
        <section className="px-4 pt-4">
          <Link
            to="/panier"
            className="flex items-center gap-3 rounded-card border border-dashed border-brand-300 bg-brand-50 p-3"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white">
              <ShoppingBag className="size-5 text-brand-700" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold text-brand-800">
                Panier en cours · {cartRestaurant.name}
              </span>
              <span className="block text-xs text-ink-500">
                {cartCount} {pluralize(cartCount, 'article', 'articles')} ·{' '}
                {formatPrice(cartSubtotal)}
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-brand-700" />
          </Link>
        </section>
      )}

      <section className="space-y-3 px-4 pt-4">
        {list.length === 0 ? (
          <EmptyState
            emoji={tab === 'current' ? '🍽️' : '🗂️'}
            title={
              tab === 'current' ? 'Aucune commande en cours' : 'Pas encore d’historique'
            }
            hint="Vos livraisons et vos paniers anti-gaspi apparaîtront ici."
          />
        ) : (
          list.map((order) => (
            <Link
              key={order.id}
              to={order.kind === 'delivery' ? `/suivi/${order.id}` : `/reservation/${order.id}`}
              className="flex items-center gap-3 rounded-card bg-white p-3 shadow-card"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink-100 text-2xl">
                {order.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  {order.kind === 'delivery' ? (
                    <Bike className="size-3.5 text-ink-400" />
                  ) : (
                    <Leaf className="size-3.5 text-brand-600" />
                  )}
                  <span className="truncate font-extrabold">
                    {order.kind === 'delivery' ? order.restaurantName : order.storeName}
                  </span>
                </span>
                <span className="block truncate text-sm text-ink-500">
                  {order.kind === 'delivery'
                    ? DELIVERY_STEPS.find((s) => s.key === order.status)?.label
                    : formatPickupWindow(
                        order.pickupStartHour,
                        order.pickupEndHour,
                        order.pickupDayOffset,
                      )}
                </span>
                <span className="mt-1 flex items-center gap-2">
                  <Badge tone={order.kind === 'delivery' ? 'neutral' : 'green'}>
                    {order.kind === 'delivery' ? 'Livraison' : 'Anti-gaspi'}
                  </Badge>
                  {order.kind === 'rescue' && order.status === 'collected' && (
                    <Badge tone="neutral">Récupéré</Badge>
                  )}
                  <span className="text-sm font-black tabular-nums">
                    {formatPrice(order.totalCents)}
                  </span>
                </span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-ink-400" />
            </Link>
          ))
        )}
      </section>
    </div>
  );
}
