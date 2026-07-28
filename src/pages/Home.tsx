import { useMemo, useState } from 'react';
import { ArrowRight, Leaf } from 'lucide-react';
import { HomeHeader } from '@/components/layout/HomeHeader';
import { RestaurantCard } from '@/components/delivery/RestaurantCard';
import { BagCard } from '@/components/rescue/BagCard';
import { Cover } from '@/components/ui/Cover';
import { Pressable, PressableLink } from '@/components/motion/Pressable';
import { ActiveOrderBanner } from '@/components/orders/ActiveOrderBanner';
import { CATEGORIES, RESCUE_FILTERS } from '@/data/categories';
import { RESTAURANTS } from '@/data/restaurants';
import { SURPRISE_BAGS } from '@/data/bags';
import { useAppStore, useImpact } from '@/store/useAppStore';
import { selection } from '@/lib/haptics';
import { stagger } from '@/lib/motion';
import { isCollectionOpen } from '@/lib/time';
import { discountPercent, formatCo2, formatPrice, pluralize } from '@/lib/format';
import { cn } from '@/lib/cn';

export default function Home() {
  const mode = useAppStore((s) => s.mode);
  return mode === 'delivery' ? <DeliveryHome /> : <RescueHome />;
}

/* ------------------------------------------------------------------ */
/* Fil « Livraison »                                                    */
/* ------------------------------------------------------------------ */

function DeliveryHome() {
  const [categoryId, setCategoryId] = useState<string | null>(null);

  const restaurants = useMemo(
    () =>
      categoryId
        ? RESTAURANTS.filter((r) => r.categoryIds.includes(categoryId))
        : RESTAURANTS,
    [categoryId],
  );

  const fastest = useMemo(
    () => [...RESTAURANTS].sort((a, b) => a.etaMaxMinutes - b.etaMaxMinutes).slice(0, 5),
    [],
  );

  return (
    <div className="pb-tabbar">
      <HomeHeader placeholder="Restaurant, plat, cuisine" />
      <ActiveOrderBanner />

      <Rail>
        <CategoryChip
          label="Tout"
          emoji="🍽️"
          active={categoryId === null}
          onClick={() => setCategoryId(null)}
        />
        {CATEGORIES.map((category) => (
          <CategoryChip
            key={category.id}
            label={category.label}
            emoji={category.emoji}
            active={categoryId === category.id}
            onClick={() =>
              setCategoryId((current) => (current === category.id ? null : category.id))
            }
          />
        ))}
      </Rail>

      <RescueTeaser />

      <Section title="Livré en moins de 30 min">
        <Rail>
          {fastest.map((restaurant, index) => (
            <PressableLink
              key={restaurant.id}
              to={`/restaurant/${restaurant.id}`}
              scale={0.97}
              className="animate-slide-in w-[8.5rem] shrink-0 overflow-hidden rounded-card bg-surface shadow-card"
              style={{ animationDelay: stagger(index, { step: 46 }) }}
            >
              <Cover
                emoji={restaurant.emoji}
                gradient={restaurant.gradient}
                className="h-[4.75rem] w-full"
                emojiClassName="text-4xl"
              />
              <div className="px-2.5 py-2">
                <p className="truncate text-subhead font-semibold">{restaurant.name}</p>
                <p className="text-caption text-label-2">
                  {restaurant.etaMinMinutes}–{restaurant.etaMaxMinutes} min
                </p>
              </div>
            </PressableLink>
          ))}
        </Rail>
      </Section>

      <Section
        title={
          categoryId
            ? (CATEGORIES.find((c) => c.id === categoryId)?.label ?? 'Restaurants')
            : 'Tous les restaurants'
        }
        aside={`${restaurants.length} ${pluralize(restaurants.length, 'adresse', 'adresses')}`}
      >
        <div className="space-y-3 px-4">
          {restaurants.length === 0 ? (
            <EmptyState
              emoji="🔍"
              title="Rien dans cette catégorie"
              hint="Essayez-en une autre, ou passez en anti-gaspi."
            />
          ) : (
            restaurants.map((restaurant, index) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} index={index} />
            ))
          )}
        </div>
      </Section>
    </div>
  );
}

/** Passerelle vers l'autre univers, posée au milieu du fil livraison. */
function RescueTeaser() {
  const setMode = useAppStore((s) => s.setMode);
  const bags = SURPRISE_BAGS.filter((b) => b.quantityLeft > 0).slice(0, 3);

  return (
    <section className="px-4 pt-4">
      <div className="specular overflow-hidden rounded-card bg-linear-to-br from-brand to-brand-strong p-4 text-on-brand shadow-card">
        <div className="relative z-10">
          <p className="flex items-center gap-1.5 text-caption font-bold uppercase tracking-wide text-on-brand/70">
            <Leaf className="size-3.5" />
            Anti-gaspi
          </p>
          <h2 className="mt-1.5 text-title3 font-bold leading-tight text-balance">
            Sauvez un panier près de chez vous
          </h2>
          <p className="mt-1 text-subhead text-on-brand/75">
            Jusqu’à −70 % sur les invendus du jour.
          </p>

          <div className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
            {bags.map((bag) => (
              <PressableLink
                key={bag.id}
                to={`/panier-surprise/${bag.id}`}
                onClick={() => setMode('rescue')}
                scale={0.96}
                className="flex w-[9.5rem] shrink-0 items-center gap-2 rounded-pill bg-on-brand/15 p-1.5 pr-3 backdrop-blur"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-pill bg-on-brand/90 text-base">
                  {bag.emoji}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-caption font-semibold">
                    {bag.storeName}
                  </span>
                  <span className="block text-subhead font-bold">
                    {formatPrice(bag.priceCents)}
                  </span>
                </span>
              </PressableLink>
            ))}
          </div>

          <Pressable
            onClick={() => setMode('rescue')}
            haptic="medium"
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-pill bg-on-brand py-2.5 text-subhead font-bold text-brand"
          >
            Voir tous les paniers
            <ArrowRight className="size-4" />
          </Pressable>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Fil « Anti-gaspi »                                                   */
/* ------------------------------------------------------------------ */

function RescueHome() {
  const [filterId, setFilterId] = useState<string>('all');
  const impactStats = useImpact();
  const bagStock = useAppStore((s) => s.bagStock);

  const bags = useMemo(() => {
    const withStock = SURPRISE_BAGS.map((bag) => ({
      bag,
      stock: bagStock[bag.id] ?? bag.quantityLeft,
    }));

    return withStock
      .filter(({ bag }) => {
        if (filterId === 'all') return true;
        if (filterId === 'now') return isCollectionOpen(bag);
        return bag.storeKind === filterId;
      })
      // Les paniers épuisés restent visibles, mais en fin de liste.
      .sort((a, b) => {
        if ((a.stock > 0) !== (b.stock > 0)) return a.stock > 0 ? -1 : 1;
        return a.bag.distanceKm - b.bag.distanceKm;
      })
      .map(({ bag }) => bag);
  }, [filterId, bagStock]);

  const openNow = SURPRISE_BAGS.filter(
    (b) => isCollectionOpen(b) && (bagStock[b.id] ?? b.quantityLeft) > 0,
  );

  return (
    <div className="pb-tabbar">
      <HomeHeader placeholder="Boulangerie, supermarché, restaurant" />
      <ActiveOrderBanner />

      <section className="px-4 pt-1">
        <PressableLink
          to="/profil/impact"
          scale={0.985}
          className="animate-rise flex items-center justify-between gap-3 rounded-card bg-brand-soft px-4 py-3"
        >
          <span>
            <span className="block text-subhead font-semibold text-brand-strong">
              {impactStats.bagsSaved}{' '}
              {pluralize(impactStats.bagsSaved, 'panier sauvé', 'paniers sauvés')}
            </span>
            <span className="block text-caption text-label-2">
              {formatCo2(impactStats.co2SavedGrams)} de CO₂ ·{' '}
              {formatPrice(impactStats.moneySavedCents)} économisés
            </span>
          </span>
          <ArrowRight className="size-4 shrink-0 text-brand" />
        </PressableLink>
      </section>

      <Rail>
        {RESCUE_FILTERS.map((filter) => (
          <Pressable
            key={filter.id}
            onClick={() => {
              selection();
              setFilterId(filter.id);
            }}
            haptic={false}
            scale={0.95}
            aria-pressed={filterId === filter.id}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-pill px-3.5 py-2 text-subhead font-semibold',
              'transition-colors duration-200',
              filterId === filter.id
                ? 'bg-brand text-on-brand'
                : 'bg-fill text-label-2',
            )}
          >
            <span aria-hidden="true">{filter.emoji}</span>
            {filter.label}
          </Pressable>
        ))}
      </Rail>

      {openNow.length > 0 && filterId === 'all' && (
        <Section title="À sauver tout de suite" aside="Retrait ouvert">
          <Rail>
            {openNow.map((bag, index) => (
              <PressableLink
                key={bag.id}
                to={`/panier-surprise/${bag.id}`}
                scale={0.97}
                className="animate-slide-in w-[10.5rem] shrink-0 overflow-hidden rounded-card bg-surface shadow-card"
                style={{ animationDelay: stagger(index, { step: 46 }) }}
              >
                <div className="relative">
                  <Cover
                    emoji={bag.emoji}
                    gradient={bag.gradient}
                    className="h-[4.75rem] w-full"
                    emojiClassName="text-4xl"
                  />
                  <span className="absolute left-2 top-2 rounded-pill bg-brand px-2 py-0.5 text-micro font-bold text-on-brand">
                    −{discountPercent(bag.priceCents, bag.originalValueCents)} %
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 px-2.5 py-2">
                  <p className="min-w-0 truncate text-subhead font-semibold">
                    {bag.storeName}
                  </p>
                  <p className="shrink-0 text-subhead font-bold text-brand">
                    {formatPrice(bag.priceCents)}
                  </p>
                </div>
              </PressableLink>
            ))}
          </Rail>
        </Section>
      )}

      <Section
        title="Paniers près de vous"
        aside={`${bags.length} ${pluralize(bags.length, 'commerce', 'commerces')}`}
      >
        <div className="space-y-3 px-4">
          {bags.length === 0 ? (
            <EmptyState
              emoji="🌙"
              title="Rien sur ce filtre"
              hint="Les commerçants publient leurs invendus en fin de journée."
            />
          ) : (
            bags.map((bag, index) => <BagCard key={bag.id} bag={bag} index={index} />)
          )}
        </div>
      </Section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Éléments partagés                                                    */
/* ------------------------------------------------------------------ */

/** Bande horizontale débordant volontairement des marges de l'écran. */
function Rail({ children }: { children: React.ReactNode }) {
  return (
    <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-4 pb-1 pt-3.5">
      {children}
    </div>
  );
}

export function Section({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="pt-5">
      <div className="flex items-baseline justify-between gap-3 px-4">
        <h2 className="min-w-0 text-title3 font-bold">{title}</h2>
        {aside && (
          <span className="shrink-0 whitespace-nowrap text-caption font-medium text-label-3">
            {aside}
          </span>
        )}
      </div>
      <div className="pt-1">{children}</div>
    </section>
  );
}

function CategoryChip({
  label,
  emoji,
  active,
  onClick,
}: {
  label: string;
  emoji: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <Pressable
      onClick={() => {
        selection();
        onClick();
      }}
      haptic={false}
      scale={0.93}
      aria-pressed={active}
      className="flex w-[3.75rem] shrink-0 flex-col items-center gap-1"
    >
      <span
        className={cn(
          'grid size-[3.25rem] place-items-center rounded-[1.15rem] text-2xl',
          'transition-colors duration-200',
          active ? 'bg-brand-soft ring-2 ring-brand' : 'bg-fill',
        )}
      >
        {emoji}
      </span>
      <span
        className={cn(
          'text-center text-micro font-semibold leading-tight',
          active ? 'text-brand' : 'text-label-2',
        )}
      >
        {label}
      </span>
    </Pressable>
  );
}

export function EmptyState({
  emoji,
  title,
  hint,
}: {
  emoji: string;
  title: string;
  hint?: string;
}) {
  return (
    <div className="animate-rise rounded-card bg-fill px-4 py-12 text-center">
      <p className="text-4xl">{emoji}</p>
      <p className="mt-2.5 text-headline font-semibold">{title}</p>
      {hint && (
        <p className="mx-auto mt-1 max-w-[30ch] text-subhead text-label-2">{hint}</p>
      )}
    </div>
  );
}
