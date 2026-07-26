import { useMemo, useRef, useState } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { ModeSwitch } from '@/components/layout/ModeSwitch';
import { RestaurantCard } from '@/components/delivery/RestaurantCard';
import { BagCard } from '@/components/rescue/BagCard';
import { Pressable } from '@/components/motion/Pressable';
import { EmptyState } from '@/pages/Home';
import { useScreenScroll } from '@/hooks/useScreenScroll';
import { RESTAURANTS } from '@/data/restaurants';
import { SURPRISE_BAGS } from '@/data/bags';
import { useAppStore } from '@/store/useAppStore';
import { selection } from '@/lib/haptics';
import { pluralize } from '@/lib/format';

const SUGGESTIONS = [
  'Burger',
  'Pizza',
  'Sushi',
  'Boulangerie',
  'Végétarien',
  'Panier surprise',
  'Livraison offerte',
];

/** Recherche unifiée : interroge le catalogue du mode actif. */
export default function Search() {
  const mode = useAppStore((s) => s.mode);
  const setMode = useAppStore((s) => s.setMode);
  const headerRef = useRef<HTMLElement>(null);
  useScreenScroll(headerRef, 20);

  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();

  const restaurants = useMemo(() => {
    if (!normalized) return [];
    return RESTAURANTS.filter((restaurant) =>
      [
        restaurant.name,
        ...restaurant.cuisines,
        ...restaurant.badges,
        restaurant.promo ?? '',
        ...restaurant.menu.flatMap((section) => section.items.map((item) => item.name)),
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalized),
    );
  }, [normalized]);

  const bags = useMemo(() => {
    if (!normalized) return [];
    return SURPRISE_BAGS.filter((bag) =>
      [bag.storeName, bag.storeKind, bag.title, bag.description, ...bag.contentHints, ...bag.dietTags]
        .join(' ')
        .toLowerCase()
        .includes(normalized),
    );
  }, [normalized]);

  const results = mode === 'delivery' ? restaurants.length : bags.length;
  const otherCount = mode === 'delivery' ? bags.length : restaurants.length;

  return (
    <div className="pb-tabbar">
      <header
        ref={headerRef}
        className="sticky top-0 z-30"
        style={{ ['--nav-progress' as string]: 0 }}
      >
        <div
          aria-hidden="true"
          className="glass absolute inset-0 rounded-none"
          style={{ opacity: 'var(--nav-progress)' }}
        />
        <div
          className="relative space-y-2.5 px-4 pb-2.5"
          style={{ paddingTop: 'calc(0.75rem + env(safe-area-inset-top))' }}
        >
          <div className="flex items-center gap-2 rounded-pill bg-fill px-3.5">
            <SearchIcon className="size-[1.15rem] shrink-0 text-label-3" strokeWidth={2.2} />
            <input
              type="search"
              value={query}
              autoFocus
              onChange={(event) => setQuery(event.target.value)}
              placeholder={
                mode === 'delivery' ? 'Restaurant, plat, cuisine' : 'Commerce, panier'
              }
              className="h-11 flex-1 bg-transparent text-callout outline-none placeholder:text-label-3"
              aria-label="Rechercher"
            />
            {query && (
              <Pressable
                onClick={() => setQuery('')}
                aria-label="Effacer la recherche"
                scale={0.88}
                className="grid size-6 shrink-0 place-items-center rounded-pill bg-label-3/40 text-surface"
              >
                <X className="size-3.5" strokeWidth={3} />
              </Pressable>
            )}
          </div>
          <ModeSwitch />
        </div>
      </header>

      {!normalized ? (
        <section className="px-4 pt-4">
          <h2 className="px-1 pb-2.5 text-headline font-semibold">Suggestions</h2>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <Pressable
                key={suggestion}
                onClick={() => setQuery(suggestion)}
                scale={0.94}
                className="rounded-pill bg-fill px-3.5 py-2 text-subhead font-medium text-label-2"
              >
                {suggestion}
              </Pressable>
            ))}
          </div>
        </section>
      ) : (
        <section className="space-y-3 px-4 pt-3">
          <p className="px-1 text-subhead text-label-3">
            {results} {pluralize(results, 'résultat', 'résultats')}
          </p>

          {results === 0 ? (
            <EmptyState emoji="🤔" title="Aucun résultat" hint="Essayez un autre terme." />
          ) : mode === 'delivery' ? (
            restaurants.map((restaurant, index) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} index={index} />
            ))
          ) : (
            bags.map((bag, index) => <BagCard key={bag.id} bag={bag} index={index} />)
          )}

          {/* Passerelle : l'autre univers répond aussi à cette recherche. */}
          {otherCount > 0 && (
            <Pressable
              onClick={() => {
                selection();
                setMode(mode === 'delivery' ? 'rescue' : 'delivery');
              }}
              haptic={false}
              scale={0.985}
              className="w-full rounded-card bg-brand-soft px-4 py-3 text-left text-subhead font-medium text-brand-strong"
            >
              {otherCount}{' '}
              {mode === 'delivery'
                ? pluralize(otherCount, 'panier anti-gaspi correspond', 'paniers anti-gaspi correspondent')
                : pluralize(otherCount, 'restaurant livre', 'restaurants livrent')}{' '}
              aussi — basculer
            </Pressable>
          )}
        </section>
      )}
    </div>
  );
}
