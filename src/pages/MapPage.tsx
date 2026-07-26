import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, Star } from 'lucide-react';
import { ModeSwitch } from '@/components/layout/ModeSwitch';
import { StoreMap, type MapPoint } from '@/components/map/StoreMap';
import { Badge } from '@/components/ui/Badge';
import { RESTAURANTS } from '@/data/restaurants';
import { SURPRISE_BAGS } from '@/data/bags';
import { useAppStore } from '@/store/useAppStore';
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
 * commerces où retirer un panier anti-gaspi.
 */
export default function MapPage() {
  const mode = useAppStore((s) => s.mode);
  const bagStock = useAppStore((s) => s.bagStock);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const points: MapPoint[] = useMemo(() => {
    if (mode === 'delivery') {
      return RESTAURANTS.map((r) => ({
        id: r.id,
        x: r.mapX,
        y: r.mapY,
        emoji: r.emoji,
        caption: `${r.etaMinMinutes} min`,
      }));
    }
    return SURPRISE_BAGS.map((b) => ({
      id: b.id,
      x: b.mapX,
      y: b.mapY,
      emoji: b.emoji,
      caption: formatPrice(b.priceCents),
      dimmed: (bagStock[b.id] ?? b.quantityLeft) <= 0,
    }));
  }, [mode, bagStock]);

  const selectedRestaurant = RESTAURANTS.find((r) => r.id === selectedId);
  const selectedBag = SURPRISE_BAGS.find((b) => b.id === selectedId);

  return (
    <div className="flex h-full flex-col">
      <header className="space-y-3 border-b border-ink-100 bg-white px-4 py-3">
        <h1 className="text-lg font-extrabold">Autour de moi</h1>
        <ModeSwitch />
      </header>

      <div className="relative min-h-0 flex-1">
        <StoreMap
          className="size-full"
          points={points}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        {!selectedId && (
          <p className="absolute inset-x-4 top-3 rounded-2xl bg-white/90 px-3 py-2 text-center text-sm font-bold text-ink-700 shadow-card backdrop-blur">
            {points.length}{' '}
            {mode === 'delivery'
              ? pluralize(points.length, 'restaurant livre ici', 'restaurants livrent ici')
              : pluralize(points.length, 'panier à sauver', 'paniers à sauver')}{' '}
            · touchez une épingle
          </p>
        )}

        {selectedRestaurant && mode === 'delivery' && (
          <Link
            to={`/restaurant/${selectedRestaurant.id}`}
            className="animate-slide-up absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-card bg-white p-3 shadow-float"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink-100 text-2xl">
              {selectedRestaurant.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-extrabold">
                {selectedRestaurant.name}
              </span>
              <span className="flex items-center gap-2 text-sm text-ink-500">
                <span className="flex items-center gap-1">
                  <Star className="size-3.5 fill-gold-300 text-gold-300" />
                  {formatRating(selectedRestaurant.rating)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5" />
                  {selectedRestaurant.etaMinMinutes}-{selectedRestaurant.etaMaxMinutes} min
                </span>
                <span>{formatDistance(selectedRestaurant.distanceKm)}</span>
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-ink-400" />
          </Link>
        )}

        {selectedBag && mode === 'rescue' && (
          <Link
            to={`/panier-surprise/${selectedBag.id}`}
            className="animate-slide-up absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-card bg-white p-3 shadow-float"
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink-100 text-2xl">
              {selectedBag.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-extrabold">
                {selectedBag.storeName}
              </span>
              <span className="block truncate text-sm text-ink-500">
                {formatPickupWindow(
                  selectedBag.pickupStartHour,
                  selectedBag.pickupEndHour,
                  selectedBag.pickupDayOffset,
                )}
              </span>
              <span className="mt-1 flex items-center gap-2">
                <Badge tone="green">
                  -{discountPercent(selectedBag.priceCents, selectedBag.originalValueCents)}{' '}
                  %
                </Badge>
                <span className="font-black text-brand-700">
                  {formatPrice(selectedBag.priceCents)}
                </span>
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-ink-400" />
          </Link>
        )}
      </div>
    </div>
  );
}
