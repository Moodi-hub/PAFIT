import { Heart, Star } from 'lucide-react';
import type { Restaurant } from '@/types';
import { Cover } from '@/components/ui/Cover';
import { PressableLink } from '@/components/motion/Pressable';
import { useAppStore } from '@/store/useAppStore';
import { impact } from '@/lib/haptics';
import { follow, stagger } from '@/lib/motion';
import { formatDistance, formatRating } from '@/lib/format';
import { cn } from '@/lib/cn';

/**
 * Vignette de restaurant. Trois informations seulement — note, délai,
 * distance — plus l'offre s'il y en a une : le reste appartient à la fiche.
 */
export function RestaurantCard({
  restaurant,
  index = 0,
}: {
  restaurant: Restaurant;
  index?: number;
}) {
  const isFavorite = useAppStore((s) => s.favoriteRestaurantIds.includes(restaurant.id));
  const toggleFavorite = useAppStore((s) => s.toggleFavoriteRestaurant);

  return (
    <PressableLink
      to={`/restaurant/${restaurant.id}`}
      scale={0.985}
      className="animate-rise block overflow-hidden rounded-card bg-surface shadow-card"
      style={{ animationDelay: stagger(index) }}
    >
      <div className="relative">
        {/*
          L'emoji arrive après sa vignette, et d'un peu plus loin : ce
          décalage interne donne de la profondeur à la carte au lieu d'un
          bloc qui monte d'une pièce.
        */}
        <Cover
          emoji={restaurant.emoji}
          gradient={restaurant.gradient}
          className="h-36 w-full"
          emojiClassName="animate-pop text-6xl"
          emojiStyle={{ animationDelay: follow(index, 130, 45) }}
        />

        {restaurant.promo && (
          <span className="glass absolute bottom-2.5 left-2.5 rounded-pill px-2.5 py-1 text-caption font-semibold text-label">
            {restaurant.promo}
          </span>
        )}

        <button
          type="button"
          aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          aria-pressed={isFavorite}
          onClick={(event) => {
            event.preventDefault();
            impact(isFavorite ? 'light' : 'medium');
            toggleFavorite(restaurant.id);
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
      </div>

      <div
        className="animate-lag px-3.5 py-3"
        style={{ animationDelay: follow(index, 90, 45) }}
      >
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="min-w-0 truncate text-headline font-semibold">
            {restaurant.name}
          </h3>
          <span className="flex shrink-0 items-center gap-0.5 text-subhead font-semibold">
            <Star className="size-3.5 fill-gold text-gold" />
            {formatRating(restaurant.rating)}
          </span>
        </div>

        <p className="mt-0.5 text-subhead text-label-2">
          {restaurant.etaMinMinutes}–{restaurant.etaMaxMinutes} min ·{' '}
          {formatDistance(restaurant.distanceKm)}
          {restaurant.deliveryFeeCents === 0 && (
            <span className="text-brand"> · Livraison offerte</span>
          )}
        </p>
      </div>
    </PressableLink>
  );
}
