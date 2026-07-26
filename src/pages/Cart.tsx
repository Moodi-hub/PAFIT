import { useNavigate } from 'react-router-dom';
import { NavBar } from '@/components/layout/NavBar';
import { Button } from '@/components/ui/Button';
import { Stepper } from '@/components/ui/Stepper';
import { Pressable, PressableLink } from '@/components/motion/Pressable';
import { FloatingBar } from '@/components/motion/FloatingBar';
import { EmptyState } from '@/pages/Home';
import { getRestaurant } from '@/data/restaurants';
import { SERVICE_FEE_CENTS, useAppStore, useCartSubtotal } from '@/store/useAppStore';
import { impact } from '@/lib/haptics';
import { formatFee, formatPrice } from '@/lib/format';

export default function Cart() {
  const navigate = useNavigate();
  const cart = useAppStore((s) => s.cart);
  const setLineQuantity = useAppStore((s) => s.setLineQuantity);
  const clearCart = useAppStore((s) => s.clearCart);
  const subtotal = useCartSubtotal();

  const restaurant = cart.restaurantId ? getRestaurant(cart.restaurantId) : undefined;

  if (!restaurant || cart.lines.length === 0) {
    return (
      <div className="pb-tabbar">
        <NavBar title="Panier" back />
        <div className="px-4 pt-6">
          <EmptyState
            emoji="🛍️"
            title="Votre panier est vide"
            hint="Ajoutez des plats, ou réservez un panier anti-gaspi."
          />
          <Button fullWidth size="lg" className="mt-4" onClick={() => navigate('/')}>
            Parcourir
          </Button>
        </div>
      </div>
    );
  }

  const belowMinimum = subtotal < restaurant.minOrderCents;
  const total = subtotal + restaurant.deliveryFeeCents + SERVICE_FEE_CENTS;

  return (
    <div className="pb-tabbar">
      <NavBar
        title="Panier"
        back
        trailing={
          <Pressable
            onClick={() => {
              impact('heavy');
              clearCart();
            }}
            scale={0.94}
            haptic={false}
            className="glass rounded-pill px-3 py-1.5 text-subhead font-semibold text-danger"
          >
            Vider
          </Pressable>
        }
      />

      <div className="space-y-4 px-4 pt-1">
        <PressableLink
          to={`/restaurant/${restaurant.id}`}
          scale={0.99}
          className="flex items-center gap-3 rounded-card bg-surface p-3.5 shadow-card"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-[0.9rem] bg-fill text-2xl">
            {restaurant.emoji}
          </span>
          <span>
            <span className="block text-headline font-semibold">{restaurant.name}</span>
            <span className="block text-subhead text-label-2">
              Livraison en {restaurant.etaMinMinutes}–{restaurant.etaMaxMinutes} min
            </span>
          </span>
        </PressableLink>

        <ul className="divide-y divide-separator overflow-hidden rounded-card bg-surface">
          {cart.lines.map((line) => (
            <li key={line.lineId} className="flex items-start gap-3 p-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-[0.9rem] bg-fill text-2xl">
                {line.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-headline font-semibold">{line.name}</p>
                {line.choiceLabels.length > 0 && (
                  <p className="text-subhead text-label-2">
                    {line.choiceLabels.join(' · ')}
                  </p>
                )}
                {line.note && (
                  <p className="text-subhead italic text-label-3">« {line.note} »</p>
                )}
                <div className="mt-2 flex items-center justify-between gap-2">
                  <Stepper
                    value={line.quantity}
                    onChange={(quantity) => setLineQuantity(line.lineId, quantity)}
                    min={1}
                    removable
                    size="sm"
                  />
                  <span className="text-callout font-semibold tabular-nums">
                    {formatPrice(line.unitPriceCents * line.quantity)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <PressableLink
          to={`/restaurant/${restaurant.id}`}
          scale={0.985}
          className="block rounded-card border border-dashed border-separator py-3 text-center text-subhead font-semibold text-brand"
        >
          Ajouter d’autres articles
        </PressableLink>

        <div className="space-y-2 rounded-card bg-surface p-4 text-subhead">
          <Row label="Sous-total" value={formatPrice(subtotal)} />
          <Row label="Livraison" value={formatFee(restaurant.deliveryFeeCents)} />
          <Row label="Frais de service" value={formatPrice(SERVICE_FEE_CENTS)} />
          <div className="flex items-center justify-between border-t border-separator pt-2.5 text-headline font-bold">
            <span>Total</span>
            <span className="tabular-nums">{formatPrice(total)}</span>
          </div>
        </div>

        {belowMinimum && (
          <p className="rounded-card bg-gold-soft px-3.5 py-2.5 text-center text-subhead font-medium text-gold-strong">
            Encore {formatPrice(restaurant.minOrderCents - subtotal)} pour atteindre le
            minimum de commande.
          </p>
        )}
      </div>

      <FloatingBar>
        <Button
          size="lg"
          fullWidth
          disabled={belowMinimum}
          className="shadow-lift"
          onClick={() => navigate('/commande')}
        >
          Commander · {formatPrice(total)}
        </Button>
      </FloatingBar>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-label-2">
      <span>{label}</span>
      <span className="font-medium tabular-nums text-label">{value}</span>
    </div>
  );
}
