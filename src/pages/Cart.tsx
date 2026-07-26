import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Stepper } from '@/components/ui/Stepper';
import { EmptyState } from '@/pages/Home';
import { getRestaurant } from '@/data/restaurants';
import { SERVICE_FEE_CENTS, useAppStore, useCartSubtotal } from '@/store/useAppStore';
import { formatFee, formatPrice, pluralize } from '@/lib/format';

export default function Cart() {
  const navigate = useNavigate();
  const cart = useAppStore((s) => s.cart);
  const setLineQuantity = useAppStore((s) => s.setLineQuantity);
  const clearCart = useAppStore((s) => s.clearCart);
  const subtotal = useCartSubtotal();

  const restaurant = cart.restaurantId ? getRestaurant(cart.restaurantId) : undefined;

  if (!restaurant || cart.lines.length === 0) {
    return (
      <div>
        <PageHeader title="Panier" />
        <div className="px-4 py-8">
          <EmptyState
            emoji="🛍️"
            title="Votre panier est vide"
            hint="Ajoutez des plats depuis un restaurant, ou réservez un panier anti-gaspi."
          />
          <Button fullWidth size="lg" className="mt-4" onClick={() => navigate('/')}>
            Parcourir les restaurants
          </Button>
        </div>
      </div>
    );
  }

  const belowMinimum = subtotal < restaurant.minOrderCents;
  const total = subtotal + restaurant.deliveryFeeCents + SERVICE_FEE_CENTS;

  return (
    <div className="pb-4">
      <PageHeader
        title="Panier"
        action={
          <button
            type="button"
            onClick={clearCart}
            className="rounded-full px-3 py-1.5 text-sm font-bold text-red-600"
          >
            Vider
          </button>
        }
      />

      <Link
        to={`/restaurant/${restaurant.id}`}
        className="flex items-center gap-3 border-b border-ink-100 px-4 py-3"
      >
        <span className="grid size-11 place-items-center rounded-2xl bg-ink-100 text-2xl">
          {restaurant.emoji}
        </span>
        <span>
          <span className="block font-extrabold">{restaurant.name}</span>
          <span className="block text-sm text-ink-500">
            Livraison en {restaurant.etaMinMinutes}-{restaurant.etaMaxMinutes} min
          </span>
        </span>
      </Link>

      <ul className="divide-y divide-ink-100 px-4">
        {cart.lines.map((line) => (
          <li key={line.lineId} className="flex items-start gap-3 py-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ink-100 text-2xl">
              {line.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-extrabold leading-tight">{line.name}</p>
              {line.choiceLabels.length > 0 && (
                <p className="text-sm text-ink-500">{line.choiceLabels.join(' · ')}</p>
              )}
              {line.note && (
                <p className="text-sm italic text-ink-400">« {line.note} »</p>
              )}
              <div className="mt-2 flex items-center justify-between gap-2">
                <Stepper
                  value={line.quantity}
                  onChange={(q) => setLineQuantity(line.lineId, q)}
                  min={1}
                  removable
                  size="sm"
                />
                <span className="font-black tabular-nums">
                  {formatPrice(line.unitPriceCents * line.quantity)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Link
        to={`/restaurant/${restaurant.id}`}
        className="mx-4 mt-2 block rounded-2xl border border-dashed border-ink-200 py-3 text-center text-sm font-bold text-brand-700"
      >
        + Ajouter d’autres articles
      </Link>

      <section className="mt-4 space-y-2 border-t border-ink-100 px-4 pt-4 text-sm">
        <Row label="Sous-total" value={formatPrice(subtotal)} />
        <Row label="Frais de livraison" value={formatFee(restaurant.deliveryFeeCents)} />
        <Row label="Frais de service" value={formatPrice(SERVICE_FEE_CENTS)} />
        <div className="flex items-center justify-between border-t border-ink-100 pt-3 text-base font-black">
          <span>Total</span>
          <span className="tabular-nums">{formatPrice(total)}</span>
        </div>
      </section>

      <div className="px-4 pt-4">
        {belowMinimum && (
          <p className="mb-2 rounded-xl bg-gold-100 px-3 py-2 text-center text-sm font-bold text-gold-600">
            Encore {formatPrice(restaurant.minOrderCents - subtotal)} pour atteindre le
            minimum de commande
          </p>
        )}
        <Button
          size="lg"
          fullWidth
          disabled={belowMinimum}
          onClick={() => navigate('/commande')}
        >
          Commander · {formatPrice(total)}
        </Button>
        <p className="pt-2 text-center text-xs text-ink-400">
          {cart.lines.reduce((n, l) => n + l.quantity, 0)}{' '}
          {pluralize(
            cart.lines.reduce((n, l) => n + l.quantity, 0),
            'article',
            'articles',
          )}{' '}
          · paiement à l’étape suivante
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-ink-500">
      <span>{label}</span>
      <span className="font-bold tabular-nums text-ink-900">{value}</span>
    </div>
  );
}
