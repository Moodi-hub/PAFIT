import { useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Clock, Heart, Leaf, MapPin, PiggyBank, Star } from 'lucide-react';
import { getBag } from '@/data/bags';
import { Cover } from '@/components/ui/Cover';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Stepper } from '@/components/ui/Stepper';
import { Pressable } from '@/components/motion/Pressable';
import { FloatingBar } from '@/components/motion/FloatingBar';
import { StoreMap } from '@/components/map/StoreMap';
import { useScreenScroll } from '@/hooks/useScreenScroll';
import { useAppStore, useBagStock } from '@/store/useAppStore';
import { impact, notify } from '@/lib/haptics';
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

const HERO_HEIGHT = 210;

export default function BagDetail() {
  const { bagId = '' } = useParams();
  const navigate = useNavigate();
  const bag = getBag(bagId);

  const screenRef = useRef<HTMLDivElement>(null);
  useScreenScroll(screenRef, HERO_HEIGHT - 76);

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
    if (!order) return;
    notify('success');
    navigate(`/reservation/${order.id}`, { replace: true });
  }

  return (
    <div ref={screenRef} className="pb-tabbar" style={{ ['--scroll-y' as string]: 0 }}>
      {/* Bandeau en parallaxe, posé en calque de fond (voir RestaurantDetail). */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 overflow-hidden"
        style={{ height: HERO_HEIGHT }}
      >
        <div
          className="absolute inset-0"
          style={{ transform: 'translate3d(0, calc(var(--scroll-y) * 0.45px), 0)' }}
        >
          <Cover
            emoji={bag.emoji}
            gradient={bag.gradient}
            className="size-full"
            emojiClassName="text-7xl"
          />
        </div>
      </div>

      <header
        className="pointer-events-none sticky top-0 z-30"
        style={{ height: 'calc(3.25rem + env(safe-area-inset-top))' }}
      >
        <div
          aria-hidden="true"
          className="glass absolute inset-0 rounded-none"
          style={{ opacity: 'var(--nav-progress)' }}
        />
        <div
          className="relative flex items-center gap-2 px-3"
          style={{ paddingTop: 'calc(0.5rem + env(safe-area-inset-top))' }}
        >
          <Pressable
            onClick={() => navigate(-1)}
            aria-label="Retour"
            scale={0.9}
            className="glass pointer-events-auto grid size-9 shrink-0 place-items-center rounded-pill text-label"
          >
            <ChevronLeft className="size-5" strokeWidth={2.4} />
          </Pressable>

          <p
            className="min-w-0 flex-1 truncate text-center text-headline font-semibold"
            style={{ opacity: 'var(--nav-progress)' }}
          >
            {bag.storeName}
          </p>

          <Pressable
            onClick={() => {
              impact(isFavorite ? 'light' : 'medium');
              toggleFavorite(bag.id);
            }}
            aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            aria-pressed={isFavorite}
            scale={0.9}
            haptic={false}
            className="glass pointer-events-auto grid size-9 shrink-0 place-items-center rounded-pill"
          >
            <Heart
              className={cn(
                'size-[1.15rem] transition-transform duration-300',
                isFavorite ? 'scale-110 fill-danger text-danger' : 'text-label',
              )}
            />
          </Pressable>
        </div>
      </header>

      <div
        className="relative space-y-5 rounded-t-[1.75rem] bg-canvas pt-5"
        style={{
          marginTop: `calc(${HERO_HEIGHT - 24}px - 3.25rem - env(safe-area-inset-top))`,
        }}
      >
        <div className="px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-title1 font-bold text-balance">{bag.storeName}</h1>
              <p className="mt-0.5 text-subhead text-label-2">
                {bag.storeKind} · {bag.title}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-1 rounded-pill bg-fill px-2.5 py-1 text-subhead font-semibold">
              <Star className="size-3.5 fill-gold text-gold" />
              {formatRating(bag.rating)}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge tone="solid">
              −{discountPercent(bag.priceCents, bag.originalValueCents)} %
            </Badge>
            {soldOut ? (
              <Badge tone="danger">Épuisé aujourd’hui</Badge>
            ) : (
              <Badge tone="brand">
                {stock} {pluralize(stock, 'panier restant', 'paniers restants')}
              </Badge>
            )}
            {openNow && <Badge tone="gold">Retrait ouvert</Badge>}
            {bag.dietTags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
        </div>

        <section className="mx-4 rounded-card bg-brand-soft px-4 py-3.5">
          <p className="flex items-center gap-2 text-caption font-semibold uppercase tracking-wide text-brand-strong">
            <Clock className="size-3.5" />
            Créneau de retrait
          </p>
          <p className="mt-0.5 text-title3 font-bold">
            {formatPickupWindow(bag.pickupStartHour, bag.pickupEndHour, bag.pickupDayOffset)}
          </p>
          <p className="mt-1 text-subhead text-label-2">
            Présentez votre code en boutique. Pensez à apporter un sac.
          </p>
        </section>

        <section className="px-5">
          <h2 className="text-headline font-semibold">Ce que vous pourriez trouver</h2>
          <p className="mt-1 text-subhead text-label-2">{bag.description}</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {bag.contentHints.map((hint) => (
              <span
                key={hint}
                className="rounded-pill bg-fill px-3 py-1.5 text-subhead text-label-2"
              >
                {hint}
              </span>
            ))}
          </div>
          <p className="mt-2.5 text-caption text-label-3">
            Le contenu exact reste une surprise : il dépend des invendus du jour.
          </p>
        </section>

        <section className="grid grid-cols-2 gap-3 px-4">
          <Tile
            icon={Leaf}
            value={formatCo2(bag.co2SavedGrams * quantity)}
            label="CO₂ évité"
          />
          <Tile icon={PiggyBank} value={formatPrice(savedCents)} label="économisés" />
        </section>

        <section className="px-4">
          <h2 className="px-1 text-headline font-semibold">Où retirer</h2>
          <p className="flex items-center gap-1.5 px-1 pb-2 pt-0.5 text-subhead text-label-2">
            <MapPin className="size-3.5" />
            {bag.address} · {formatDistance(bag.distanceKm)}
          </p>
          <StoreMap
            className="h-44 rounded-card"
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
      </div>

      <FloatingBar>
        <div className="glass specular rounded-[1.75rem] p-3">
          <div className="flex items-center justify-between gap-3 px-1 pb-2.5">
            <div>
              <p className="flex items-baseline gap-1.5">
                <span className="text-subhead text-label-3 line-through">
                  {formatPrice(bag.originalValueCents * quantity)}
                </span>
                <span className="text-title2 font-bold text-brand">
                  {formatPrice(bag.priceCents * quantity)}
                </span>
              </p>
              <p className="text-caption font-medium text-label-2">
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
            haptic={false}
            disabled={soldOut}
            onClick={handleReserve}
          >
            {soldOut
              ? 'Épuisé'
              : quantity > 1
                ? `Réserver ${quantity} paniers`
                : 'Réserver ce panier'}
          </Button>
        </div>
      </FloatingBar>
    </div>
  );
}

function Tile({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-card bg-surface p-3.5">
      <Icon className="size-[1.15rem] text-brand" />
      <p className="mt-1.5 text-title3 font-bold tabular-nums">{value}</p>
      <p className="text-caption text-label-2">{label}</p>
    </div>
  );
}
