import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Clock, Heart, Info, MapPin, Recycle, Star } from 'lucide-react';
import { getRestaurant } from '@/data/restaurants';
import type { MenuItem } from '@/types';
import { Cover } from '@/components/ui/Cover';
import { Badge } from '@/components/ui/Badge';
import { CartBar } from '@/components/layout/BottomNav';
import { ItemSheet } from '@/components/delivery/ItemSheet';
import { useAppStore, useCartCount, useCartSubtotal } from '@/store/useAppStore';
import {
  formatDistance,
  formatPrice,
  formatRating,
  pluralize,
} from '@/lib/format';
import { cn } from '@/lib/cn';

export default function RestaurantDetail() {
  const { restaurantId = '' } = useParams();
  const navigate = useNavigate();
  const restaurant = getRestaurant(restaurantId);

  const [openItem, setOpenItem] = useState<MenuItem | null>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const cartRestaurantId = useAppStore((s) => s.cart.restaurantId);
  const cartCount = useCartCount();
  const subtotal = useCartSubtotal();
  const isFavorite = useAppStore((s) => s.favoriteRestaurantIds.includes(restaurantId));
  const toggleFavorite = useAppStore((s) => s.toggleFavoriteRestaurant);

  const sections = restaurant?.menu ?? [];
  const currentSection = activeSection ?? sections[0]?.id ?? null;

  const rescuedCount = useMemo(
    () =>
      sections.reduce(
        (n, section) => n + section.items.filter((i) => i.rescued).length,
        0,
      ),
    [sections],
  );

  if (!restaurant) return <Navigate to="/" replace />;

  const showCartBar = cartCount > 0 && cartRestaurantId === restaurant.id;

  return (
    <div className={cn(!showCartBar && 'pb-4')}>
      <div className="relative">
        <Cover
          emoji={restaurant.emoji}
          gradient={restaurant.gradient}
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
            onClick={() => toggleFavorite(restaurant.id)}
            aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            aria-pressed={isFavorite}
            className="grid size-10 place-items-center rounded-full bg-white/90 backdrop-blur"
          >
            <Heart
              className={cn('size-5', isFavorite && 'fill-red-500 text-red-500')}
            />
          </button>
        </div>
      </div>

      <div className="space-y-2 px-4 pt-4">
        <h1 className="text-2xl font-black leading-tight">{restaurant.name}</h1>
        <p className="text-sm text-ink-500">
          {restaurant.cuisines.join(' · ')} · {'€'.repeat(restaurant.priceLevel)}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="flex items-center gap-1 font-bold">
            <Star className="size-4 fill-gold-300 text-gold-300" />
            {formatRating(restaurant.rating)}
            <span className="font-medium text-ink-400">
              ({restaurant.reviewCount} avis)
            </span>
          </span>
          <span className="flex items-center gap-1 text-ink-500">
            <Clock className="size-4" />
            {restaurant.etaMinMinutes}-{restaurant.etaMaxMinutes} min
          </span>
          <span className="flex items-center gap-1 text-ink-500">
            <MapPin className="size-4" />
            {formatDistance(restaurant.distanceKm)}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          <Badge tone={restaurant.deliveryFeeCents === 0 ? 'green' : 'neutral'}>
            {restaurant.deliveryFeeCents === 0
              ? 'Livraison offerte'
              : `Livraison ${formatPrice(restaurant.deliveryFeeCents)}`}
          </Badge>
          <Badge tone="neutral">Minimum {formatPrice(restaurant.minOrderCents)}</Badge>
          <Badge tone="neutral">Ouvert jusqu’à {restaurant.openUntil}</Badge>
          {restaurant.badges.map((b) => (
            <Badge key={b} tone="neutral">
              {b}
            </Badge>
          ))}
        </div>

        {restaurant.promo && (
          <div className="flex items-center gap-2 rounded-2xl bg-gold-100 px-3 py-2.5 text-sm font-bold text-gold-600">
            <Info className="size-4 shrink-0" />
            {restaurant.promo}
          </div>
        )}

        {rescuedCount > 0 && (
          <div className="flex items-center gap-2 rounded-2xl bg-brand-50 px-3 py-2.5 text-sm font-bold text-brand-800">
            <Recycle className="size-4 shrink-0" />
            {rescuedCount}{' '}
            {pluralize(rescuedCount, 'article anti-gaspi', 'articles anti-gaspi')} à prix
            réduit dans ce menu
          </div>
        )}
      </div>

      {/* Navigation par rubrique du menu. */}
      <nav className="no-scrollbar sticky top-0 z-20 mt-4 flex gap-2 overflow-x-auto border-b border-ink-100 bg-white/95 px-4 py-2.5 backdrop-blur">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            onClick={() => setActiveSection(section.id)}
            className={cn(
              'shrink-0 rounded-full px-3 py-1.5 text-sm font-bold transition-colors',
              currentSection === section.id
                ? 'bg-brand-600 text-white'
                : 'bg-ink-100 text-ink-700',
            )}
          >
            {section.name}
          </a>
        ))}
      </nav>

      <div className="divide-y divide-ink-100">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-14 px-4 py-4">
            <h2 className="mb-2 text-lg font-extrabold">{section.name}</h2>
            <ul className="divide-y divide-ink-100">
              {section.items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenItem(item)}
                    className="flex w-full items-start gap-3 py-3 text-left"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="font-extrabold">{item.name}</span>
                        {item.popular && <Badge tone="gold">Populaire</Badge>}
                        {item.rescued && <Badge tone="green">Anti-gaspi</Badge>}
                      </span>
                      <span className="mt-0.5 block text-sm leading-snug text-ink-500">
                        {item.description}
                      </span>
                      <span className="mt-1 block font-black text-ink-900">
                        {formatPrice(item.priceCents)}
                      </span>
                    </span>
                    <Cover
                      emoji={item.emoji}
                      gradient={restaurant.gradient}
                      className="size-20 shrink-0 rounded-2xl"
                      emojiClassName="text-3xl"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {showCartBar && (
        <CartBar
          label={`${cartCount} ${pluralize(cartCount, 'article', 'articles')}`}
          total={formatPrice(subtotal)}
          onClick={() => navigate('/panier')}
        />
      )}

      <ItemSheet
        item={openItem}
        restaurant={restaurant}
        onClose={() => setOpenItem(null)}
      />
    </div>
  );
}
