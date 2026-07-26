import { Heart, Star } from 'lucide-react';
import type { SurpriseBag } from '@/types';
import { Cover } from '@/components/ui/Cover';
import { PressableLink } from '@/components/motion/Pressable';
import { useAppStore, useBagStock } from '@/store/useAppStore';
import { impact } from '@/lib/haptics';
import { follow, stagger } from '@/lib/motion';
import { isCollectionOpen } from '@/lib/time';
import {
  discountPercent,
  formatDistance,
  formatPickupWindow,
  formatPrice,
  formatRating,
  pluralize,
} from '@/lib/format';
import { cn } from '@/lib/cn';

/**
 * Vignette de panier surprise. La remise et le stock sont posés sur l'image,
 * le prix barré/nouveau prix ferme la carte : c'est la seule hiérarchie qui
 * compte pour décider.
 */
export function BagCard({ bag, index = 0 }: { bag: SurpriseBag; index?: number }) {
  const stock = useBagStock(bag.id, bag.quantityLeft);
  const isFavorite = useAppStore((s) => s.favoriteBagIds.includes(bag.id));
  const toggleFavorite = useAppStore((s) => s.toggleFavoriteBag);

  const soldOut = stock <= 0;
  const openNow = isCollectionOpen(bag);

  return (
    <PressableLink
      to={`/panier-surprise/${bag.id}`}
      scale={0.985}
      className={cn(
        'animate-rise block overflow-hidden rounded-card bg-surface shadow-card',
        soldOut && 'opacity-55',
      )}
      style={{ animationDelay: stagger(index) }}
    >
      <div className="relative">
        <Cover
          emoji={bag.emoji}
          gradient={bag.gradient}
          className="h-32 w-full"
          emojiClassName="animate-pop text-[3.25rem]"
          emojiStyle={{ animationDelay: follow(index, 130, 45) }}
        />

        {/* La remise se pose après la vignette : c'est l'argument, il doit
            arriver en dernier pour attraper l'œil. */}
        <span
          className="animate-pop absolute left-2.5 top-2.5 rounded-pill bg-brand px-2.5 py-1 text-caption font-bold text-on-brand"
          style={{ animationDelay: follow(index, 200, 45) }}
        >
          −{discountPercent(bag.priceCents, bag.originalValueCents)} %
        </span>

        <button
          type="button"
          aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          aria-pressed={isFavorite}
          onClick={(event) => {
            event.preventDefault();
            impact(isFavorite ? 'light' : 'medium');
            toggleFavorite(bag.id);
          }}
          className="glass absolute right-2.5 top-2.5 grid size-9 place-items-center rounded-pill"
        >
          <Heart
            className={cn(
              'size-[1.15rem] transition-transform duration-300',
              isFavorite ? 'scale-110 fill-danger text-danger' : 'text-label',
            )}
          />
        </button>

        <span className="glass absolute bottom-2.5 left-2.5 rounded-pill px-2.5 py-1 text-caption font-semibold text-label">
          {soldOut
            ? 'Épuisé'
            : `${stock} ${pluralize(stock, 'panier restant', 'paniers restants')}`}
        </span>

        {openNow && !soldOut && (
          <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 rounded-pill bg-brand px-2.5 py-1 text-caption font-semibold text-on-brand">
            <span className="relative flex size-1.5">
              <span className="animate-breathe absolute inline-flex size-full rounded-full bg-current" />
              <span className="relative inline-flex size-1.5 rounded-full bg-current" />
            </span>
            À retirer
          </span>
        )}
      </div>

      <div
        className="animate-lag px-3.5 py-3"
        style={{ animationDelay: follow(index, 90, 45) }}
      >
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="min-w-0 truncate text-headline font-semibold">{bag.storeName}</h3>
          <span className="flex shrink-0 items-center gap-0.5 text-subhead font-semibold">
            <Star className="size-3.5 fill-gold text-gold" />
            {formatRating(bag.rating)}
          </span>
        </div>

        <div className="mt-0.5 flex items-end justify-between gap-3">
          <p className="min-w-0 text-subhead text-label-2">
            <span className="block truncate">
              {formatPickupWindow(
                bag.pickupStartHour,
                bag.pickupEndHour,
                bag.pickupDayOffset,
              )}
            </span>
            <span className="block truncate">{formatDistance(bag.distanceKm)}</span>
          </p>
          <p className="flex shrink-0 items-baseline gap-1.5">
            <span className="text-subhead text-label-3 line-through">
              {formatPrice(bag.originalValueCents)}
            </span>
            <span className="text-title3 font-bold text-brand">
              {formatPrice(bag.priceCents)}
            </span>
          </p>
        </div>
      </div>
    </PressableLink>
  );
}
