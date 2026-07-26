import { Link } from 'react-router-dom';
import { Clock, Heart, Star } from 'lucide-react';
import type { Restaurant } from '@/types';
import { Cover } from '@/components/ui/Cover';
import { Badge } from '@/components/ui/Badge';
import { formatDistance, formatFee, formatRating } from '@/lib/format';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/cn';

export function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  const isFavorite = useAppStore((s) =>
    s.favoriteRestaurantIds.includes(restaurant.id),
  );
  const toggleFavorite = useAppStore((s) => s.toggleFavoriteRestaurant);

  return (
    <Link
      to={`/restaurant/${restaurant.id}`}
      className="block overflow-hidden rounded-card bg-white shadow-card transition-transform active:scale-[0.99]"
    >
      <div className="relative">
        <Cover
          emoji={restaurant.emoji}
          gradient={restaurant.gradient}
          className="h-32 w-full"
          emojiClassName="text-6xl"
        />
        {restaurant.promo && (
          <span className="absolute bottom-2 left-2 rounded-lg bg-gold-300 px-2 py-1 text-xs font-black text-ink-900">
            {restaurant.promo}
          </span>
        )}
        <button
          type="button"
          aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          aria-pressed={isFavorite}
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(restaurant.id);
          }}
          className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-white/90 backdrop-blur"
        >
          <Heart
            className={cn(
              'size-5',
              isFavorite ? 'fill-red-500 text-red-500' : 'text-ink-700',
            )}
          />
        </button>
      </div>

      <div className="space-y-1.5 p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-extrabold leading-tight">{restaurant.name}</h3>
          <span className="flex shrink-0 items-center gap-1 text-sm font-bold">
            <Star className="size-3.5 fill-gold-300 text-gold-300" />
            {formatRating(restaurant.rating)}
            <span className="font-medium text-ink-400">({restaurant.reviewCount})</span>
          </span>
        </div>

        <p className="truncate text-sm text-ink-500">
          {restaurant.cuisines.join(' · ')} · {'€'.repeat(restaurant.priceLevel)}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="flex items-center gap-1 font-bold text-ink-700">
            <Clock className="size-3.5 text-ink-400" />
            {restaurant.etaMinMinutes}-{restaurant.etaMaxMinutes} min
          </span>
          <span className="text-ink-500">{formatDistance(restaurant.distanceKm)}</span>
          <span
            className={cn(
              'font-bold',
              restaurant.deliveryFeeCents === 0 ? 'text-brand-600' : 'text-ink-500',
            )}
          >
            {formatFee(restaurant.deliveryFeeCents)}
          </span>
        </div>

        {restaurant.badges.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {restaurant.badges.map((badge) => (
              <Badge key={badge} tone={badge === 'Anti-gaspi' ? 'green' : 'neutral'}>
                {badge}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
