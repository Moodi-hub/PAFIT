import { useMemo, useState } from 'react';
import { ChevronRight, Clock, Star } from 'lucide-react';
import { ModeSwitch } from '@/components/layout/ModeSwitch';
import { StoreMap, type MapPoint } from '@/components/map/StoreMap';
import { PressableLink } from '@/components/motion/Pressable';
import { Badge } from '@/components/ui/Badge';
import { RESTAURANTS } from '@/data/restaurants';
import { SURPRISE_BAGS } from '@/data/bags';
import { useAppStore } from '@/store/useAppStore';
import { selection } from '@/lib/haptics';
import {
  discountPercent,
  formatDistance,
  formatPickupWindow,
  formatPrice,
  formatRating,
  pluralize,
} from '@/lib/format';

/**
 * Vue carte commune aux deux modes : les restaurants qui livrent, ou les
 * commerces où retirer un panier. La carte occupe tout l'écran ; la fiche du
 * lieu sélectionné remonte par-dessus.
 */
export default function MapPage() {
  const mode = useAppStore((s) => s.mode);
  const bagStock = useAppStore((s) => s.bagStock);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const points: MapPoint[] = useMemo(() => {
    if (mode === 'delivery') {
      return RESTAURANTS.map((restaurant) => ({
        id: restaurant.id,
        x: restaurant.mapX,
        y: restaurant.mapY,
        emoji: restaurant.emoji,
        caption: `${restaurant.etaMinMinutes} min`,
      }));
    }
    return SURPRISE_BAGS.map((bag) => ({
      id: bag.id,
      x: bag.mapX,
      y: bag.mapY,
      emoji: bag.emoji,
      caption: formatPrice(bag.priceCents),
      dimmed: (bagStock[bag.id] ?? bag.quantityLeft) <= 0,
    }));
  }, [mode, bagStock]);

  const restaurant = RESTAURANTS.find((r) => r.id === selectedId);
  const bag = SURPRISE_BAGS.find((b) => b.id === selectedId);

  return (
    <div className="flex h-full flex-col">
      <header
        className="glass relative z-20 rounded-none px-4 pb-3"
        style={{ paddingTop: 'calc(0.75rem + env(safe-area-inset-top))' }}
      >
        <h1 className="pb-2.5 text-title2 font-bold">Autour de moi</h1>
        <ModeSwitch />
      </header>

      <div className="relative min-h-0 flex-1">
        <StoreMap
          className="size-full"
          points={points}
          selectedId={selectedId}
          onSelect={(id) => {
            selection();
            setSelectedId(id);
          }}
        />

        {!selectedId && (
          <p className="glass absolute inset-x-4 top-3 rounded-pill px-3.5 py-2 text-center text-subhead font-medium text-label-2">
            {points.length}{' '}
            {mode === 'delivery'
              ? pluralize(points.length, 'restaurant ici', 'restaurants ici')
              : pluralize(points.length, 'panier à sauver', 'paniers à sauver')}
          </p>
        )}

        {restaurant && mode === 'delivery' && (
          <PressableLink
            key={restaurant.id}
            to={`/restaurant/${restaurant.id}`}
            scale={0.985}
            className="animate-rise absolute inset-x-3 z-30 flex items-center gap-3 rounded-card bg-surface p-3 shadow-lift"
            style={{ bottom: 'calc(5.35rem + env(safe-area-inset-bottom))' }}
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-[0.9rem] bg-fill text-2xl">
              {restaurant.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-headline font-semibold">
                {restaurant.name}
              </span>
              <span className="flex items-center gap-2 text-subhead text-label-2">
                <span className="flex items-center gap-1">
                  <Star className="size-3.5 fill-gold text-gold" />
                  {formatRating(restaurant.rating)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5" />
                  {restaurant.etaMinMinutes}–{restaurant.etaMaxMinutes} min
                </span>
                <span>{formatDistance(restaurant.distanceKm)}</span>
              </span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-label-3" />
          </PressableLink>
        )}

        {bag && mode === 'rescue' && (
          <PressableLink
            key={bag.id}
            to={`/panier-surprise/${bag.id}`}
            scale={0.985}
            className="animate-rise absolute inset-x-3 z-30 flex items-center gap-3 rounded-card bg-surface p-3 shadow-lift"
            style={{ bottom: 'calc(5.35rem + env(safe-area-inset-bottom))' }}
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-[0.9rem] bg-fill text-2xl">
              {bag.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-headline font-semibold">
                {bag.storeName}
              </span>
              <span className="block truncate text-subhead text-label-2">
                {formatPickupWindow(
                  bag.pickupStartHour,
                  bag.pickupEndHour,
                  bag.pickupDayOffset,
                )}
              </span>
              <span className="mt-1 flex items-center gap-2">
                <Badge tone="brand">
                  −{discountPercent(bag.priceCents, bag.originalValueCents)} %
                </Badge>
                <span className="text-subhead font-bold text-brand">
                  {formatPrice(bag.priceCents)}
                </span>
              </span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-label-3" />
          </PressableLink>
        )}
      </div>
    </div>
  );
}
