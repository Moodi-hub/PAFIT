import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Apple, Check, CreditCard, MapPin, Wallet } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { getRestaurant } from '@/data/restaurants';
import {
  ADDRESSES,
  SERVICE_FEE_CENTS,
  useAppStore,
  useCartSubtotal,
} from '@/store/useAppStore';
import { formatFee, formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';

const TIPS = [0, 100, 200, 300];

const PAYMENTS = [
  { id: 'card', label: 'Visa •••• 4242', icon: CreditCard },
  { id: 'applepay', label: 'Apple Pay', icon: Apple },
  { id: 'wallet', label: 'Cagnotte SaveEats · 12,40 €', icon: Wallet },
];

export default function Checkout() {
  const cart = useAppStore((s) => s.cart);
  const addressId = useAppStore((s) => s.addressId);
  const setAddressId = useAppStore((s) => s.setAddressId);
  const placeDeliveryOrder = useAppStore((s) => s.placeDeliveryOrder);
  const subtotal = useCartSubtotal();

  const [tipCents, setTipCents] = useState(100);
  const [paymentId, setPaymentId] = useState('card');
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  const restaurant = cart.restaurantId ? getRestaurant(cart.restaurantId) : undefined;

  // La commande vide le panier : on redirige vers le suivi avant que la garde
  // « panier vide » ci-dessous ne renvoie l'utilisateur en arrière.
  if (placedOrderId) return <Navigate to={`/suivi/${placedOrderId}`} replace />;
  if (!restaurant || cart.lines.length === 0) return <Navigate to="/panier" replace />;

  const total =
    subtotal + restaurant.deliveryFeeCents + SERVICE_FEE_CENTS + tipCents;

  function handleSubmit() {
    const order = placeDeliveryOrder(restaurant!, tipCents);
    setPlacedOrderId(order.id);
  }

  return (
    <div className="pb-6">
      <PageHeader title="Validation de la commande" />

      <section className="space-y-2 px-4 pt-4">
        <h2 className="font-extrabold">Adresse de livraison</h2>
        <div className="space-y-2">
          {ADDRESSES.map((address) => (
            <label
              key={address.id}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition-colors',
                addressId === address.id
                  ? 'border-brand-600 bg-brand-50'
                  : 'border-ink-200 bg-white',
              )}
            >
              <input
                type="radio"
                name="address"
                checked={addressId === address.id}
                onChange={() => setAddressId(address.id)}
                className="sr-only"
              />
              <MapPin
                className={cn(
                  'mt-0.5 size-5 shrink-0',
                  addressId === address.id ? 'text-brand-600' : 'text-ink-400',
                )}
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold">{address.label}</span>
                <span className="block text-sm text-ink-500">{address.line}</span>
                {address.details && (
                  <span className="block text-xs text-ink-400">{address.details}</span>
                )}
              </span>
              {addressId === address.id && (
                <Check className="size-5 shrink-0 text-brand-600" />
              )}
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-2 px-4 pt-5">
        <h2 className="font-extrabold">Pourboire du livreur</h2>
        <p className="text-sm text-ink-500">
          100 % du pourboire est reversé à votre livreur.
        </p>
        <div className="flex gap-2">
          {TIPS.map((tip) => (
            <button
              key={tip}
              type="button"
              onClick={() => setTipCents(tip)}
              className={cn(
                'flex-1 rounded-2xl py-2.5 text-sm font-extrabold transition-colors',
                tipCents === tip
                  ? 'bg-brand-600 text-white'
                  : 'bg-ink-100 text-ink-700',
              )}
            >
              {tip === 0 ? 'Aucun' : formatPrice(tip)}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2 px-4 pt-5">
        <h2 className="font-extrabold">Moyen de paiement</h2>
        <div className="space-y-2">
          {PAYMENTS.map(({ id, label, icon: Icon }) => (
            <label
              key={id}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition-colors',
                paymentId === id
                  ? 'border-brand-600 bg-brand-50'
                  : 'border-ink-200 bg-white',
              )}
            >
              <input
                type="radio"
                name="payment"
                checked={paymentId === id}
                onChange={() => setPaymentId(id)}
                className="sr-only"
              />
              <Icon
                className={cn(
                  'size-5',
                  paymentId === id ? 'text-brand-600' : 'text-ink-400',
                )}
              />
              <span className="flex-1 text-sm font-bold">{label}</span>
              {paymentId === id && <Check className="size-5 text-brand-600" />}
            </label>
          ))}
        </div>
      </section>

      <section className="mt-5 space-y-2 border-t border-ink-100 px-4 pt-4 text-sm">
        <h2 className="pb-1 font-extrabold text-ink-900">Récapitulatif</h2>
        {cart.lines.map((line) => (
          <div key={line.lineId} className="flex items-start justify-between gap-3">
            <span className="text-ink-500">
              {line.quantity} × {line.name}
            </span>
            <span className="shrink-0 font-bold tabular-nums">
              {formatPrice(line.unitPriceCents * line.quantity)}
            </span>
          </div>
        ))}
        <div className="mt-2 space-y-1 border-t border-ink-100 pt-2">
          <SummaryRow label="Sous-total" value={formatPrice(subtotal)} />
          <SummaryRow
            label="Frais de livraison"
            value={formatFee(restaurant.deliveryFeeCents)}
          />
          <SummaryRow label="Frais de service" value={formatPrice(SERVICE_FEE_CENTS)} />
          <SummaryRow label="Pourboire" value={formatPrice(tipCents)} />
        </div>
        <div className="flex items-center justify-between border-t border-ink-100 pt-3 text-base font-black">
          <span>Total</span>
          <span className="tabular-nums">{formatPrice(total)}</span>
        </div>
      </section>

      <div className="px-4 pt-5">
        <Button size="lg" fullWidth onClick={handleSubmit}>
          Payer {formatPrice(total)}
        </Button>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-ink-500">
      <span>{label}</span>
      <span className="font-bold tabular-nums text-ink-900">{value}</span>
    </div>
  );
}
