import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  Clock,
  Heart,
  Leaf,
  MapPin,
  ShieldCheck,
  Star,
  Store,
} from 'lucide-react';
import { getBag } from '@/data/bags';
import { Cover } from '@/components/ui/Cover';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Stepper } from '@/components/ui/Stepper';
import { StoreMap } from '@/components/map/StoreMap';
import { useAppStore, useBagStock } from '@/store/useAppStore';
import { isCollectionOpen } from '@/lib/time';
import {
  discountPercent,
  formatCo2,
  formatDistance,
  formatPickupWindow,
  formatPrice,
  formatRating,
  pluralize,
} from '@/lib/format';
import { cn } from '@/lib/cn';

export default function BagDetail() {
  const { bagId = '' } = useParams();
  const navigate = useNavigate();
  const bag = getBag(bagId);

  const reserveBag = useAppStore((s) => s.reserveBag);
  const toggleFavorite = useAppStore((s) => s.toggleFavoriteBag);
  const isFavorite = useAppStore((s) => s.favoriteBagIds.includes(bagId));
  const stock = useBagStock(bagId, bag?.quantityLeft ?? 0);

  const [quantity, setQuantity] = useState(1);

  if (!bag) return <Navigate to="/" replace />;

  const soldOut = stock <= 0;
  const openNow = isCollectionOpen(bag);
  const savedCents = (bag.originalValueCents - bag.priceCents) * quantity;

  function handleReserve() {
    const order = reserveBag(bag!, quantity);
    if (order) navigate(`/reservation/${order.id}`, { replace: true });
  }

  return (
    <div>
      <div className="relative">
        <Cover
          emoji={bag.emoji}
          gradient={bag.gradient}
          className="h-44 w-full"
          emojiClassName="text-7xl"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Retour"
            className="grid size-10 place-items-center rounded-full bg-white/90 backdrop-blur"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => toggleFavorite(bag.id)}
            aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            aria-pressed={isFavorite}
            className="grid size-10 place-items-center rounded-full bg-white/90 backdrop-blur"
          >
            <Heart className={cn('size-5', isFavorite && 'fill-red-500 text-red-500')} />
          </button>
        </div>
        <span className="absolute bottom-3 left-3 rounded-lg bg-brand-600 px-2.5 py-1 text-sm font-black text-white">
          -{discountPercent(bag.priceCents, bag.originalValueCents)} %
        </span>
      </div>

      <div className="space-y-2 px-4 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-black leading-tight">{bag.storeName}</h1>
            <p className="text-sm text-ink-500">
              {bag.storeKind} · {bag.title}
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-1 rounded-xl bg-ink-100 px-2 py-1 text-sm font-bold">
            <Star className="size-4 fill-gold-300 text-gold-300" />
            {formatRating(bag.rating)}
            <span className="font-medium text-ink-400">({bag.ratingCount})</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {soldOut ? (
            <Badge tone="red">Épuisé pour aujourd’hui</Badge>
          ) : (
            <Badge tone="green">
              {stock} {pluralize(stock, 'panier restant', 'paniers restants')}
            </Badge>
          )}
          {openNow && <Badge tone="gold">Retrait ouvert maintenant</Badge>}
          {bag.dietTags.map((tag) => (
            <Badge key={tag} tone="neutral">
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      <section className="mx-4 mt-4 rounded-card border border-brand-200 bg-brand-50 p-3.5">
        <p className="flex items-center gap-2 text-sm font-extrabold text-brand-800">
          <Clock className="size-4" />
          Créneau de retrait
        </p>
        <p className="mt-0.5 text-lg font-black">
          {formatPickupWindow(bag.pickupStartHour, bag.pickupEndHour, bag.pickupDayOffset)}
        </p>
        <p className="mt-1 text-sm text-ink-500">
          Présentez votre code en boutique pendant ce créneau. Pensez à apporter un sac.
        </p>
      </section>

      <section className="px-4 pt-5">
        <h2 className="font-extrabold">Ce que vous pourriez trouver</h2>
        <p className="mt-1 text-sm text-ink-500">{bag.description}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {bag.contentHints.map((hint) => (
            <span
              key={hint}
              className="rounded-full bg-ink-100 px-2.5 py-1 text-sm font-semibold text-ink-700"
            >
              {hint}
            </span>
          ))}
        </div>
        <p className="mt-2 flex items-start gap-1.5 text-xs text-ink-400">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
          Le contenu exact reste une surprise : il dépend des invendus du jour.
        </p>
      </section>

      <section className="px-4 pt-5">
        <h2 className="font-extrabold">Votre impact</h2>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <StatTile
            icon={Leaf}
            label="CO₂ évité"
            value={formatCo2(bag.co2SavedGrams * quantity)}
          />
          <StatTile
            icon={Store}
            label="Économie"
            value={formatPrice(savedCents)}
          />
        </div>
      </section>

      <section className="px-4 pt-5">
        <h2 className="font-extrabold">Où retirer</h2>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-500">
          <MapPin className="size-4" />
          {bag.address} · {formatDistance(bag.distanceKm)}
        </p>
        <StoreMap
          className="mt-2 h-44 rounded-card"
          points={[
            {
              id: bag.id,
              x: bag.mapX,
              y: bag.mapY,
              emoji: bag.emoji,
              caption: formatPrice(bag.priceCents),
            },
          ]}
          selectedId={bag.id}
          onSelect={() => {}}
        />
      </section>

      {/* Barre de réservation, collée au bas du défilement. */}
      <div className="sticky bottom-0 z-20 mt-5 border-t border-ink-100 bg-white/95 px-4 pb-3 pt-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="flex items-baseline gap-1.5">
              <span className="text-sm text-ink-400 line-through">
                {formatPrice(bag.originalValueCents * quantity)}
              </span>
              <span className="text-2xl font-black text-brand-700">
                {formatPrice(bag.priceCents * quantity)}
              </span>
            </p>
            <p className="text-xs font-bold text-brand-600">
              {formatPrice(savedCents)} économisés
            </p>
          </div>
          <Stepper
            value={quantity}
            onChange={setQuantity}
            min={1}
            max={Math.max(1, stock)}
          />
        </div>
        <Button
          size="lg"
          fullWidth
          className="mt-2.5"
          disabled={soldOut}
          onClick={handleReserve}
        >
          {soldOut ? 'Épuisé' : `Réserver ${quantity > 1 ? `${quantity} paniers` : 'ce panier'}`}
        </Button>
      </div>
    </div>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-ink-50 p-3">
      <Icon className="size-5 text-brand-600" />
      <p className="mt-1 text-lg font-black tabular-nums">{value}</p>
      <p className="text-xs font-bold text-ink-500">{label}</p>
    </div>
  );
}
