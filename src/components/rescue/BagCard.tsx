import { Link } from 'react-router-dom';
import { Clock, Heart, MapPin, Star } from 'lucide-react';
import type { SurpriseBag } from '@/types';
import { Cover } from '@/components/ui/Cover';
import { Badge } from '@/components/ui/Badge';
import {
  discountPercent,
  formatDistance,
  formatPickupWindow,
  formatPrice,
  formatRating,
  pluralize,
} from '@/lib/format';
import { isCollectionOpen, isLastChance } from '@/lib/time';
import { useAppStore, useBagStock } from '@/store/useAppStore';
import { cn } from '@/lib/cn';

export function BagCard({ bag }: { bag: SurpriseBag }) {
  const stock = useBagStock(bag.id, bag.quantityLeft);
  const isFavorite = useAppStore((s) => s.favoriteBagIds.includes(bag.id));
  const toggleFavorite = useAppStore((s) => s.toggleFavoriteBag);

  const soldOut = stock <= 0;
  const openNow = isCollectionOpen(bag);
  const lastChance = isLastChance(bag);

  return (
    <Link
      to={`/panier-surprise/${bag.id}`}
      className={cn(
        'block overflow-hidden rounded-card bg-white shadow-card transition-transform active:scale-[0.99]',
        soldOut && 'opacity-60',
      )}
    >
      <div className="relative">
        <Cover
          emoji={bag.emoji}
          gradient={bag.gradient}
          className="h-28 w-full"
          emojiClassName="text-5xl"
        />

        <span className="absolute left-2 top-2 rounded-lg bg-brand-600 px-2 py-1 text-xs font-black text-white">
          -{discountPercent(bag.priceCents, bag.originalValueCents)} %
        </span>

        <button
          type="button"
          aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          aria-pressed={isFavorite}
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(bag.id);
          }}
          className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-white/90 backdrop-blur"
        >
          <Heart
            className={cn('size-5', isFavorite ? 'fill-red-500 text-red-500' : 'text-ink-700')}
          />
        </button>

        <div className="absolute bottom-2 left-2 flex gap-1">
          {soldOut ? (
            <Badge tone="white">Épuisé</Badge>
          ) : (
            <>
              <Badge tone="white">
                {stock} {pluralize(stock, 'panier restant', 'paniers restants')}
              </Badge>
              {openNow && <Badge tone="green">À retirer maintenant</Badge>}
              {!openNow && lastChance && <Badge tone="gold">Dernière chance</Badge>}
            </>
          )}
        </div>
      </div>

      <div className="space-y-1.5 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-extrabold leading-tight">{bag.storeName}</h3>
            <p className="truncate text-sm text-ink-500">{bag.title}</p>
          </div>
          <span className="flex shrink-0 items-center gap-1 text-sm font-bold">
            <Star className="size-3.5 fill-gold-300 text-gold-300" />
            {formatRating(bag.rating)}
          </span>
        </div>

        <p className="flex items-center gap-1 text-sm text-ink-500">
          <Clock className="size-3.5" />
          {formatPickupWindow(bag.pickupStartHour, bag.pickupEndHour, bag.pickupDayOffset)}
        </p>

        <div className="flex items-end justify-between gap-2 pt-0.5">
          <span className="flex items-center gap-1 text-sm text-ink-500">
            <MapPin className="size-3.5" />
            {formatDistance(bag.distanceKm)}
          </span>
          <span className="flex items-baseline gap-1.5">
            <span className="text-sm text-ink-400 line-through">
              {formatPrice(bag.originalValueCents)}
            </span>
            <span className="text-lg font-black text-brand-700">
              {formatPrice(bag.priceCents)}
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
