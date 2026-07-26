import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Sparkles, TrendingUp } from 'lucide-react';
import { HomeHeader } from '@/components/layout/HomeHeader';
import { RestaurantCard } from '@/components/delivery/RestaurantCard';
import { BagCard } from '@/components/rescue/BagCard';
import { Cover } from '@/components/ui/Cover';
import { Badge } from '@/components/ui/Badge';
import { CATEGORIES, RESCUE_FILTERS } from '@/data/categories';
import { RESTAURANTS } from '@/data/restaurants';
import { SURPRISE_BAGS } from '@/data/bags';
import { useAppStore, useImpact } from '@/store/useAppStore';
import { isCollectionOpen } from '@/lib/time';
import { discountPercent, formatCo2, formatPrice, pluralize } from '@/lib/format';
import { cn } from '@/lib/cn';
import { ActiveOrderBanner } from '@/components/orders/ActiveOrderBanner';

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
    () => [...RESTAURANTS].sort((a, b) => a.etaMaxMinutes - b.etaMaxMinutes).slice(0, 4),
    [],
  );

  return (
    <div className="pb-6">
      <HomeHeader placeholder="Restaurant, plat, cuisine…" />
      <ActiveOrderBanner />

      <section className="pt-4">
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-1">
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
        </div>
      </section>

      <RescueTeaser />

      <section className="px-4 pt-5">
        <SectionTitle icon={TrendingUp} title="Livré en moins de 30 min" />
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 pt-3">
          {fastest.map((restaurant) => (
            <Link
              key={restaurant.id}
              to={`/restaurant/${restaurant.id}`}
              className="w-36 shrink-0 overflow-hidden rounded-2xl bg-white shadow-card"
            >
              <Cover
                emoji={restaurant.emoji}
                gradient={restaurant.gradient}
                className="h-20 w-full"
                emojiClassName="text-4xl"
              />
              <div className="p-2">
                <p className="truncate text-sm font-extrabold">{restaurant.name}</p>
                <p className="text-xs text-ink-500">
                  {restaurant.etaMinMinutes}-{restaurant.etaMaxMinutes} min
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3 px-4 pt-5">
        <SectionTitle
          icon={Sparkles}
          title={
            categoryId
              ? `${CATEGORIES.find((c) => c.id === categoryId)?.label ?? ''} près de vous`
              : 'Tous les restaurants'
          }
          subtitle={`${restaurants.length} ${pluralize(restaurants.length, 'adresse', 'adresses')}`}
        />
        {restaurants.length === 0 ? (
          <EmptyState
            emoji="🔍"
            title="Aucun restaurant dans cette catégorie"
            hint="Essayez une autre catégorie ou passez en mode anti-gaspi."
          />
        ) : (
          restaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))
        )}
      </section>
    </div>
  );
}

/** Passerelle entre les deux univers, directement dans le fil livraison. */
function RescueTeaser() {
  const setMode = useAppStore((s) => s.setMode);
  const bags = SURPRISE_BAGS.filter((b) => b.quantityLeft > 0).slice(0, 3);

  return (
    <section className="mt-5 px-4">
      <div className="rounded-card bg-linear-to-br from-brand-600 to-brand-800 p-4 text-white shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-black uppercase tracking-wide text-gold-300">
              <Leaf className="size-4" />
              Anti-gaspi
            </p>
            <h2 className="mt-1 text-lg font-extrabold leading-tight">
              Sauvez un panier surprise près de chez vous
            </h2>
            <p className="mt-1 text-sm text-white/80">
              Jusqu’à -70 % sur les invendus du jour, à retirer en boutique.
            </p>
          </div>
          <span className="text-3xl">🌍</span>
        </div>

        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          {bags.map((bag) => (
            <Link
              key={bag.id}
              to={`/panier-surprise/${bag.id}`}
              onClick={() => setMode('rescue')}
              className="flex w-40 shrink-0 items-center gap-2 rounded-2xl bg-white/12 p-2 backdrop-blur"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/90 text-xl">
                {bag.emoji}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-extrabold">{bag.storeName}</span>
                <span className="block text-sm font-black text-gold-300">
                  {formatPrice(bag.priceCents)}
                </span>
              </span>
            </Link>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setMode('rescue')}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gold-300 py-2.5 text-sm font-black text-ink-900"
        >
          Voir tous les paniers
          <ArrowRight className="size-4" />
        </button>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Fil « Anti-gaspi »                                                   */
/* ------------------------------------------------------------------ */

function RescueHome() {
  const [filterId, setFilterId] = useState<string>('all');
  const impact = useImpact();
  const bagStock = useAppStore((s) => s.bagStock);

  const bags = useMemo(() => {
    const withStock = SURPRISE_BAGS.map((bag) => ({
      bag,
      stock: bagStock[bag.id] ?? bag.quantityLeft,
    }));

    const filtered = withStock.filter(({ bag }) => {
      if (filterId === 'all') return true;
      if (filterId === 'now') return isCollectionOpen(bag);
      return bag.storeKind === filterId;
    });

    // Les paniers épuisés restent visibles, mais en bas de liste.
    return filtered
      .sort((a, b) => {
        if ((a.stock > 0) !== (b.stock > 0)) return a.stock > 0 ? -1 : 1;
        return a.bag.distanceKm - b.bag.distanceKm;
      })
      .map(({ bag }) => bag);
  }, [filterId, bagStock]);

  const lastChance = SURPRISE_BAGS.filter(
    (b) => isCollectionOpen(b) && (bagStock[b.id] ?? b.quantityLeft) > 0,
  );

  return (
    <div className="pb-6">
      <HomeHeader placeholder="Boulangerie, supermarché, restaurant…" />
      <ActiveOrderBanner />

      <section className="px-4 pt-4">
        <Link
          to="/profil/impact"
          className="flex items-center justify-between rounded-card bg-brand-50 p-3.5 shadow-card"
        >
          <div>
            <p className="text-sm font-extrabold text-brand-800">Votre impact</p>
            <p className="text-xs text-ink-500">
              {impact.bagsSaved} {pluralize(impact.bagsSaved, 'panier sauvé', 'paniers sauvés')} ·{' '}
              {formatCo2(impact.co2SavedGrams)} de CO₂ évités
            </p>
          </div>
          <span className="flex items-center gap-1 text-sm font-black text-brand-700">
            {formatPrice(impact.moneySavedCents)} économisés
            <ArrowRight className="size-4" />
          </span>
        </Link>
      </section>

      <section className="pt-4">
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-1">
          {RESCUE_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setFilterId(filter.id)}
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold transition-colors',
                filterId === filter.id
                  ? 'bg-brand-600 text-white'
                  : 'bg-ink-100 text-ink-700',
              )}
            >
              <span aria-hidden="true">{filter.emoji}</span>
              {filter.label}
            </button>
          ))}
        </div>
      </section>

      {lastChance.length > 0 && filterId === 'all' && (
        <section className="px-4 pt-5">
          <SectionTitle
            icon={Leaf}
            title="À sauver tout de suite"
            subtitle="Créneau de retrait ouvert"
          />
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 pt-3">
            {lastChance.map((bag) => (
              <Link
                key={bag.id}
                to={`/panier-surprise/${bag.id}`}
                className="w-44 shrink-0 overflow-hidden rounded-2xl bg-white shadow-card"
              >
                <Cover
                  emoji={bag.emoji}
                  gradient={bag.gradient}
                  className="h-20 w-full"
                  emojiClassName="text-4xl"
                />
                <div className="space-y-1 p-2">
                  <p className="truncate text-sm font-extrabold">{bag.storeName}</p>
                  <div className="flex items-center justify-between">
                    <Badge tone="green">
                      -{discountPercent(bag.priceCents, bag.originalValueCents)} %
                    </Badge>
                    <span className="text-sm font-black text-brand-700">
                      {formatPrice(bag.priceCents)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3 px-4 pt-5">
        <SectionTitle
          icon={Sparkles}
          title="Paniers surprise près de vous"
          subtitle={`${bags.length} ${pluralize(bags.length, 'commerce', 'commerces')}`}
        />
        {bags.length === 0 ? (
          <EmptyState
            emoji="🌙"
            title="Aucun panier sur ce filtre"
            hint="Revenez un peu plus tard : les commerçants publient leurs invendus en fin de journée."
          />
        ) : (
          bags.map((bag) => <BagCard key={bag.id} bag={bag} />)
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Éléments partagés                                                    */
/* ------------------------------------------------------------------ */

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
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="flex w-16 shrink-0 flex-col items-center gap-1"
    >
      <span
        className={cn(
          'grid size-14 place-items-center rounded-2xl text-2xl transition-colors',
          active ? 'bg-brand-600 ring-2 ring-brand-600 ring-offset-2' : 'bg-ink-100',
        )}
      >
        {emoji}
      </span>
      <span
        className={cn(
          'text-center text-[11px] font-bold leading-tight',
          active ? 'text-brand-700' : 'text-ink-500',
        )}
      >
        {label}
      </span>
    </button>
  );
}

export function SectionTitle({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="flex min-w-0 items-baseline gap-1.5 text-lg font-extrabold">
        <Icon className="size-4.5 shrink-0 translate-y-0.5 text-brand-600" />
        <span className="min-w-0">{title}</span>
      </h2>
      {subtitle && (
        <span className="shrink-0 whitespace-nowrap text-xs font-bold text-ink-400">
          {subtitle}
        </span>
      )}
    </div>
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
    <div className="rounded-card bg-ink-50 px-4 py-10 text-center">
      <p className="text-4xl">{emoji}</p>
      <p className="mt-2 font-extrabold">{title}</p>
      {hint && <p className="mx-auto mt-1 max-w-[32ch] text-sm text-ink-500">{hint}</p>}
    </div>
  );
}
