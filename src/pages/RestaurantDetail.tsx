import { useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Heart, ShoppingBag, Star } from 'lucide-react';
import { getRestaurant } from '@/data/restaurants';
import type { MenuItem } from '@/types';
import { Cover } from '@/components/ui/Cover';
import { Badge } from '@/components/ui/Badge';
import { Pressable } from '@/components/motion/Pressable';
import { FloatingBar } from '@/components/motion/FloatingBar';
import { ItemSheet } from '@/components/delivery/ItemSheet';
import { useScreenScroll } from '@/hooks/useScreenScroll';
import { useAppStore, useCartCount, useCartSubtotal } from '@/store/useAppStore';
import { impact } from '@/lib/haptics';
import { formatDistance, formatPrice, formatRating, pluralize } from '@/lib/format';
import { cn } from '@/lib/cn';

const HERO_HEIGHT = 220;

export default function RestaurantDetail() {
  const { restaurantId = '' } = useParams();
  const navigate = useNavigate();
  const restaurant = getRestaurant(restaurantId);

  const headerRef = useRef<HTMLDivElement>(null);
  useScreenScroll(headerRef, HERO_HEIGHT - 76);

  const [openItem, setOpenItem] = useState<MenuItem | null>(null);

  const cartRestaurantId = useAppStore((s) => s.cart.restaurantId);
  const cartCount = useCartCount();
  const subtotal = useCartSubtotal();
  const isFavorite = useAppStore((s) => s.favoriteRestaurantIds.includes(restaurantId));
  const toggleFavorite = useAppStore((s) => s.toggleFavoriteRestaurant);

  if (!restaurant) return <Navigate to="/" replace />;

  const showCart = cartCount > 0 && cartRestaurantId === restaurant.id;

  return (
    <div ref={headerRef} className="pb-tabbar" style={{ ['--scroll-y' as string]: 0 }}>
      {/*
        Bandeau en parallaxe : posé en calque de fond, pas dans le flux. Le
        décaler par une marge négative déplacerait tout ce qui suit — la fiche
        prend simplement une marge haute équivalente.
      */}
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
            emoji={restaurant.emoji}
            gradient={restaurant.gradient}
            className="size-full"
            emojiClassName="text-7xl"
          />
        </div>
      </div>

      {/* Barre translucide qui se révèle quand le bandeau a défilé. */}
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
            {restaurant.name}
          </p>

          <Pressable
            onClick={() => {
              impact(isFavorite ? 'light' : 'medium');
              toggleFavorite(restaurant.id);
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

      {/* Fiche : posée sur le bandeau, comme une feuille qui le recouvre. */}
      <div
        className="relative rounded-t-[1.75rem] bg-canvas pt-5"
        style={{
          marginTop: `calc(${HERO_HEIGHT - 24}px - 3.25rem - env(safe-area-inset-top))`,
        }}
      >
        <div className="px-5">
          <h1 className="text-title1 font-bold text-balance">{restaurant.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-subhead text-label-2">
            <span className="flex items-center gap-1 font-semibold text-label">
              <Star className="size-3.5 fill-gold text-gold" />
              {formatRating(restaurant.rating)}
            </span>
            <span>({restaurant.reviewCount} avis)</span>
            <span aria-hidden="true">·</span>
            <span>{restaurant.cuisines.join(', ')}</span>
          </p>
          <p className="mt-1.5 text-subhead text-label-2">
            {restaurant.etaMinMinutes}–{restaurant.etaMaxMinutes} min ·{' '}
            {formatDistance(restaurant.distanceKm)} ·{' '}
            {restaurant.deliveryFeeCents === 0 ? (
              <span className="font-semibold text-brand">Livraison offerte</span>
            ) : (
              `Livraison ${formatPrice(restaurant.deliveryFeeCents)}`
            )}
          </p>

          {restaurant.promo && (
            <p className="mt-3 rounded-card bg-gold-soft px-3.5 py-2.5 text-subhead font-semibold text-gold-strong">
              {restaurant.promo}
            </p>
          )}
        </div>

        {/* Menu : une liste par rubrique, sans navigation intermédiaire. */}
        <div className="mt-5 space-y-6">
          {restaurant.menu.map((section) => (
            <section key={section.id}>
              <h2 className="px-5 pb-2 text-title3 font-bold">{section.name}</h2>
              <ul className="mx-4 divide-y divide-separator overflow-hidden rounded-card bg-surface">
                {section.items.map((item) => (
                  <li key={item.id}>
                    <Pressable
                      onClick={() => setOpenItem(item)}
                      scale={0.985}
                      className="flex w-full items-center gap-3 p-3 text-left"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                          <span className="text-headline font-semibold">{item.name}</span>
                          {item.popular && <Badge tone="gold">Populaire</Badge>}
                          {item.rescued && <Badge tone="brand">Anti-gaspi</Badge>}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-subhead text-label-2">
                          {item.description}
                        </span>
                        <span className="mt-1.5 block text-callout font-semibold">
                          {formatPrice(item.priceCents)}
                        </span>
                      </span>
                      <Cover
                        emoji={item.emoji}
                        gradient={restaurant.gradient}
                        className="size-[4.5rem] shrink-0 rounded-[1.1rem]"
                        emojiClassName="text-3xl"
                      />
                    </Pressable>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {showCart && (
        <FloatingBar>
          <Pressable
            onClick={() => navigate('/panier')}
            haptic="medium"
            scale={0.975}
            className="flex w-full items-center justify-between rounded-pill bg-brand px-5 py-3.5 text-on-brand shadow-lift"
          >
            <span className="flex items-center gap-2 text-headline font-semibold">
              <ShoppingBag className="size-[1.15rem]" strokeWidth={2.2} />
              Voir le panier
            </span>
            <span className="flex items-center gap-2 text-headline font-bold tabular-nums">
              <span className="rounded-pill bg-on-brand/20 px-2 py-0.5 text-subhead">
                {cartCount} {pluralize(cartCount, 'article', 'articles')}
              </span>
              {formatPrice(subtotal)}
            </span>
          </Pressable>
        </FloatingBar>
      )}

      {openItem && (
        <ItemSheet
          item={openItem}
          restaurant={restaurant}
          onClose={() => setOpenItem(null)}
        />
      )}
    </div>
  );
}
