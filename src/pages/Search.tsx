import { useMemo, useState } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { ModeSwitch } from '@/components/layout/ModeSwitch';
import { RestaurantCard } from '@/components/delivery/RestaurantCard';
import { BagCard } from '@/components/rescue/BagCard';
import { EmptyState } from '@/pages/Home';
import { RESTAURANTS } from '@/data/restaurants';
import { SURPRISE_BAGS } from '@/data/bags';
import { useAppStore } from '@/store/useAppStore';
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
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();

  const restaurants = useMemo(() => {
    if (!normalized) return [];
    return RESTAURANTS.filter((r) =>
      [
        r.name,
        ...r.cuisines,
        ...r.badges,
        r.promo ?? '',
        ...r.menu.flatMap((s) => s.items.map((i) => i.name)),
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalized),
    );
  }, [normalized]);

  const bags = useMemo(() => {
    if (!normalized) return [];
    return SURPRISE_BAGS.filter((b) =>
      [b.storeName, b.storeKind, b.title, b.description, ...b.contentHints, ...b.dietTags]
        .join(' ')
        .toLowerCase()
        .includes(normalized),
    );
  }, [normalized]);

  const results = mode === 'delivery' ? restaurants.length : bags.length;

  return (
    <div className="pb-6">
      <header className="sticky top-0 z-20 space-y-3 border-b border-ink-100 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-2 rounded-2xl bg-ink-100 px-3">
          <SearchIcon className="size-5 shrink-0 text-ink-400" />
          <input
            type="search"
            value={query}
            autoFocus
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === 'delivery'
                ? 'Restaurant, plat, cuisine…'
                : 'Commerce, type de panier…'
            }
            className="h-11 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-ink-400"
            aria-label="Rechercher"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Effacer la recherche"
              className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-ink-500"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <ModeSwitch />
      </header>

      {!normalized ? (
        <section className="px-4 pt-5">
          <h2 className="font-extrabold">Suggestions</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setQuery(suggestion)}
                className="rounded-full bg-ink-100 px-3 py-2 text-sm font-bold text-ink-700"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <section className="space-y-3 px-4 pt-4">
          <p className="text-sm font-bold text-ink-400">
            {results} {pluralize(results, 'résultat', 'résultats')} pour « {query} »
          </p>

          {results === 0 ? (
            <EmptyState
              emoji="🤔"
              title="Aucun résultat"
              hint={
                mode === 'delivery'
                  ? 'Essayez un autre terme, ou basculez en mode anti-gaspi.'
                  : 'Essayez un autre terme, ou basculez en mode livraison.'
              }
            />
          ) : mode === 'delivery' ? (
            restaurants.map((r) => <RestaurantCard key={r.id} restaurant={r} />)
          ) : (
            bags.map((b) => <BagCard key={b.id} bag={b} />)
          )}

          {/* Passerelle vers l'autre univers quand il a, lui aussi, des réponses. */}
          {mode === 'delivery' && bags.length > 0 && (
            <CrossHint
              text={`${bags.length} ${pluralize(
                bags.length,
                'panier anti-gaspi correspond',
                'paniers anti-gaspi correspondent',
              )} aussi à votre recherche`}
            />
          )}
          {mode === 'rescue' && restaurants.length > 0 && (
            <CrossHint
              text={`${restaurants.length} ${pluralize(
                restaurants.length,
                'restaurant livre',
                'restaurants livrent',
              )} aussi ce que vous cherchez`}
            />
          )}
        </section>
      )}
    </div>
  );
}

function CrossHint({ text }: { text: string }) {
  const setMode = useAppStore((s) => s.setMode);
  const mode = useAppStore((s) => s.mode);

  return (
    <button
      type="button"
      onClick={() => setMode(mode === 'delivery' ? 'rescue' : 'delivery')}
      className="w-full rounded-card border border-dashed border-brand-300 bg-brand-50 px-4 py-3 text-left text-sm font-bold text-brand-800"
    >
      {text} → toucher pour basculer
    </button>
  );
}
