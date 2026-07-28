import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Apple, Check, CreditCard, MapPin, Wallet } from 'lucide-react';
import { NavBar } from '@/components/layout/NavBar';
import { Button } from '@/components/ui/Button';
import { Pressable } from '@/components/motion/Pressable';
import { FloatingBar } from '@/components/motion/FloatingBar';
import { getRestaurant } from '@/data/restaurants';
import {
  ADDRESSES,
  SERVICE_FEE_CENTS,
  useAppStore,
  useCartSubtotal,
} from '@/store/useAppStore';
import { notify, selection } from '@/lib/haptics';
import { formatFee, formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';

const TIPS = [0, 100, 200, 300];

const PAYMENTS = [
  { id: 'applepay', label: 'Apple Pay', icon: Apple },
  { id: 'card', label: 'Visa •••• 4242', icon: CreditCard },
  { id: 'wallet', label: 'Cagnotte · 12,40 €', icon: Wallet },
];

export default function Checkout() {
  const cart = useAppStore((s) => s.cart);
  const addressId = useAppStore((s) => s.addressId);
  const setAddressId = useAppStore((s) => s.setAddressId);
  const placeDeliveryOrder = useAppStore((s) => s.placeDeliveryOrder);
  const subtotal = useCartSubtotal();

  const [tipCents, setTipCents] = useState(100);
  const [paymentId, setPaymentId] = useState('applepay');
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  const restaurant = cart.restaurantId ? getRestaurant(cart.restaurantId) : undefined;

  // Passer commande vide le panier : on redirige vers le suivi avant que la
  // garde « panier vide » ci-dessous ne renvoie l'utilisateur en arrière.
  if (placedOrderId) return <Navigate to={`/suivi/${placedOrderId}`} replace />;
  if (!restaurant || cart.lines.length === 0) return <Navigate to="/panier" replace />;

  const total = subtotal + restaurant.deliveryFeeCents + SERVICE_FEE_CENTS + tipCents;

  function handleSubmit() {
    const order = placeDeliveryOrder(restaurant!, tipCents);
    notify('success');
    setPlacedOrderId(order.id);
  }

  return (
    <div className="pb-tabbar">
      <NavBar title="Commande" back />

      <div className="space-y-6 px-4 pt-1">
        <Group title="Adresse de livraison">
          {ADDRESSES.map((address) => (
            <Choice
              key={address.id}
              selected={addressId === address.id}
              onSelect={() => {
                selection();
                setAddressId(address.id);
              }}
              icon={<MapPin className="size-[1.15rem]" />}
              title={address.label}
              subtitle={address.line}
            />
          ))}
        </Group>

        <section>
          <h2 className="px-1 pb-2 text-headline font-semibold">Pourboire du livreur</h2>
          <div className="flex gap-2">
            {TIPS.map((tip) => (
              <Pressable
                key={tip}
                onClick={() => {
                  selection();
                  setTipCents(tip);
                }}
                haptic={false}
                scale={0.94}
                aria-pressed={tipCents === tip}
                className={cn(
                  'flex-1 rounded-pill py-2.5 text-subhead font-semibold transition-colors duration-200',
                  tipCents === tip ? 'bg-brand text-on-brand' : 'bg-fill text-label-2',
                )}
              >
                {tip === 0 ? 'Aucun' : formatPrice(tip)}
              </Pressable>
            ))}
          </div>
          <p className="px-1 pt-1.5 text-caption text-label-3">
            Reversé intégralement à votre livreur.
          </p>
        </section>

        <Group title="Paiement">
          {PAYMENTS.map(({ id, label, icon: Icon }) => (
            <Choice
              key={id}
              selected={paymentId === id}
              onSelect={() => {
                selection();
                setPaymentId(id);
              }}
              icon={<Icon className="size-[1.15rem]" />}
              title={label}
            />
          ))}
        </Group>

        <section>
          <h2 className="px-1 pb-2 text-headline font-semibold">Récapitulatif</h2>
          <div className="space-y-2 rounded-card bg-surface p-4 text-subhead">
            {cart.lines.map((line) => (
              <div key={line.lineId} className="flex items-start justify-between gap-3">
                <span className="text-label-2">
                  {line.quantity} × {line.name}
                </span>
                <span className="shrink-0 font-medium tabular-nums">
                  {formatPrice(line.unitPriceCents * line.quantity)}
                </span>
              </div>
            ))}
            <div className="space-y-1.5 border-t border-separator pt-2.5">
              <SummaryRow label="Sous-total" value={formatPrice(subtotal)} />
              <SummaryRow
                label="Livraison"
                value={formatFee(restaurant.deliveryFeeCents)}
              />
              <SummaryRow
                label="Frais de service"
                value={formatPrice(SERVICE_FEE_CENTS)}
              />
              <SummaryRow label="Pourboire" value={formatPrice(tipCents)} />
            </div>
            <div className="flex items-center justify-between border-t border-separator pt-2.5 text-headline font-bold">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(total)}</span>
            </div>
          </div>
        </section>
      </div>

      <FloatingBar>
        <Button size="lg" fullWidth haptic={false} className="shadow-lift" onClick={handleSubmit}>
          Payer {formatPrice(total)}
        </Button>
      </FloatingBar>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="px-1 pb-2 text-headline font-semibold">{title}</h2>
      <div className="divide-y divide-separator overflow-hidden rounded-card bg-surface">
        {children}
      </div>
    </section>
  );
}

function Choice({
  selected,
  onSelect,
  icon,
  title,
  subtitle,
}: {
  selected: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <Pressable
      onClick={onSelect}
      haptic={false}
      scale={0.99}
      aria-pressed={selected}
      className="flex w-full items-center gap-3 px-3.5 py-3 text-left"
    >
      <span className={selected ? 'text-brand' : 'text-label-3'}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-callout font-medium">{title}</span>
        {subtitle && <span className="block text-subhead text-label-2">{subtitle}</span>}
      </span>
      <Check
        className="size-[1.15rem] shrink-0 text-brand transition-opacity duration-200"
        style={{ opacity: selected ? 1 : 0 }}
      />
    </Pressable>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-label-2">
      <span>{label}</span>
      <span className="font-medium tabular-nums text-label">{value}</span>
    </div>
  );
}
