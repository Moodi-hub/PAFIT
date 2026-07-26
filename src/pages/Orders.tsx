import { useState } from 'react';
import { Bike, ChevronRight, Leaf, ShoppingBag } from 'lucide-react';
import { NavBar } from '@/components/layout/NavBar';
import { Badge } from '@/components/ui/Badge';
import { Pressable, PressableLink } from '@/components/motion/Pressable';
import { EmptyState } from '@/pages/Home';
import { useAppStore, useCartCount, useCartSubtotal } from '@/store/useAppStore';
import { getRestaurant } from '@/data/restaurants';
import { selection } from '@/lib/haptics';
import { stagger } from '@/lib/motion';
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

  const isCurrent = (order: (typeof orders)[number]) =>
    order.kind === 'delivery' ? order.status !== 'delivered' : order.status === 'reserved';

  const list = orders.filter((order) => (tab === 'current' ? isCurrent(order) : !isCurrent(order)));
  const cartRestaurant = cart.restaurantId ? getRestaurant(cart.restaurantId) : undefined;

  return (
    <div className="pb-tabbar">
      <NavBar title="Commandes" large />

      <div className="flex gap-2 px-4 pt-1">
        {(
          [
            ['current', 'En cours'],
            ['history', 'Historique'],
          ] as const
        ).map(([value, label]) => (
          <Pressable
            key={value}
            onClick={() => {
              selection();
              setTab(value);
            }}
            haptic={false}
            scale={0.95}
            aria-pressed={tab === value}
            className={cn(
              'rounded-pill px-3.5 py-2 text-subhead font-semibold transition-colors duration-200',
              tab === value ? 'bg-brand text-on-brand' : 'bg-fill text-label-2',
            )}
          >
            {label}
          </Pressable>
        ))}
      </div>

      <div className="space-y-3 px-4 pt-3">
        {tab === 'current' && cartRestaurant && cartCount > 0 && (
          <PressableLink
            to="/panier"
            scale={0.985}
            className="animate-rise flex items-center gap-3 rounded-card border border-dashed border-separator bg-surface p-3.5"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-pill bg-brand-soft">
              <ShoppingBag className="size-[1.15rem] text-brand" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-headline font-semibold">
                Panier · {cartRestaurant.name}
              </span>
              <span className="block text-subhead text-label-2">
                {cartCount} {pluralize(cartCount, 'article', 'articles')} ·{' '}
                {formatPrice(cartSubtotal)}
              </span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-label-3" />
          </PressableLink>
        )}

        {list.length === 0 ? (
          <EmptyState
            emoji={tab === 'current' ? '🍽️' : '🗂️'}
            title={tab === 'current' ? 'Rien en cours' : 'Pas encore d’historique'}
            hint="Vos livraisons et vos paniers apparaîtront ici."
          />
        ) : (
          list.map((order, index) => (
            <PressableLink
              key={order.id}
              to={
                order.kind === 'delivery'
                  ? `/suivi/${order.id}`
                  : `/reservation/${order.id}`
              }
              scale={0.985}
              className="animate-rise flex items-center gap-3 rounded-card bg-surface p-3.5 shadow-card"
              style={{ animationDelay: stagger(index) }}
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-[0.9rem] bg-fill text-2xl">
                {order.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  {order.kind === 'delivery' ? (
                    <Bike className="size-3.5 shrink-0 text-label-3" />
                  ) : (
                    <Leaf className="size-3.5 shrink-0 text-brand" />
                  )}
                  <span className="truncate text-headline font-semibold">
                    {order.kind === 'delivery' ? order.restaurantName : order.storeName}
                  </span>
                </span>
                <span className="block truncate text-subhead text-label-2">
                  {order.kind === 'delivery'
                    ? DELIVERY_STEPS.find((s) => s.key === order.status)?.label
                    : formatPickupWindow(
                        order.pickupStartHour,
                        order.pickupEndHour,
                        order.pickupDayOffset,
                      )}
                </span>
                <span className="mt-1.5 flex items-center gap-2">
                  {order.kind === 'rescue' && order.status === 'collected' && (
                    <Badge>Récupéré</Badge>
                  )}
                  <span className="text-subhead font-semibold tabular-nums">
                    {formatPrice(order.totalCents)}
                  </span>
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-label-3" />
            </PressableLink>
          ))
        )}
      </div>
    </div>
  );
}
