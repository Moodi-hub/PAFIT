import { useMemo } from 'react';
import { Car, Droplets, Leaf, PiggyBank, ShoppingBasket } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/pages/Home';
import { useAppStore, useImpact } from '@/store/useAppStore';
import { formatCo2, formatPrice, pluralize } from '@/lib/format';
import type { RescueOrder } from '@/types';

/** Objectif symbolique : au-delà, la barre reste pleine. */
const GOAL_BAGS = 10;

export default function Impact() {
  const impact = useImpact();
  // Le sélecteur renvoie le tableau tel quel : filtrer à l'intérieur créerait
  // une nouvelle référence à chaque rendu, ce que `useSyncExternalStore` rejette.
  const orders = useAppStore((s) => s.orders);
  const rescueOrders = useMemo(
    () => orders.filter((o): o is RescueOrder => o.kind === 'rescue'),
    [orders],
  );

  // Équivalences usuelles de la communication anti-gaspi.
  const kmByCar = (impact.co2SavedGrams / 1000) * 5;
  const litersOfWater = impact.bagsSaved * 320;
  const progress = Math.min(1, impact.bagsSaved / GOAL_BAGS);

  return (
    <div className="pb-6">
      <PageHeader title="Mon impact" />

      <section className="bg-linear-to-br from-brand-600 to-brand-800 px-4 py-6 text-center text-white">
        <p className="text-6xl">🌍</p>
        <p className="mt-2 text-4xl font-black tabular-nums">{impact.bagsSaved}</p>
        <p className="text-sm font-bold text-white/85">
          {pluralize(impact.bagsSaved, 'panier sauvé', 'paniers sauvés')} du gaspillage
        </p>

        <div className="mx-auto mt-4 max-w-xs">
          <div className="h-2 overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-gold-300 transition-[width] duration-500"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs font-bold text-white/80">
            {impact.bagsSaved >= GOAL_BAGS
              ? 'Objectif atteint — bravo !'
              : `Encore ${GOAL_BAGS - impact.bagsSaved} pour débloquer le badge « Sauveteur »`}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 px-4 pt-4">
        <Tile
          icon={Leaf}
          value={formatCo2(impact.co2SavedGrams)}
          label="CO₂ évité"
        />
        <Tile
          icon={PiggyBank}
          value={formatPrice(impact.moneySavedCents)}
          label="économisés"
        />
        <Tile
          icon={Car}
          value={`${kmByCar.toFixed(1).replace('.', ',')} km`}
          label="en voiture évités"
        />
        <Tile
          icon={Droplets}
          value={`${litersOfWater} L`}
          label="d’eau préservés"
        />
      </section>

      <section className="px-4 pt-6">
        <h2 className="flex items-center gap-1.5 text-lg font-extrabold">
          <ShoppingBasket className="size-4.5 text-brand-600" />
          Paniers sauvés
        </h2>
        <div className="mt-3 space-y-2">
          {rescueOrders.length === 0 ? (
            <EmptyState
              emoji="🌱"
              title="Votre histoire commence ici"
              hint="Réservez un premier panier anti-gaspi pour voir votre impact grandir."
            />
          ) : (
            rescueOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center gap-3 rounded-card bg-white p-3 shadow-card"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ink-100 text-xl">
                  {order.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold">{order.storeName}</p>
                  <p className="text-sm text-ink-500">
                    {formatCo2(order.co2SavedGrams)} de CO₂ ·{' '}
                    {formatPrice(order.savedCents)} économisés
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <p className="px-4 pt-6 text-center text-xs text-ink-400">
        Les équivalences (CO₂, eau, kilomètres) sont des estimations moyennes fournies à
        titre indicatif.
      </p>
    </div>
  );
}

function Tile({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-card bg-ink-50 p-3.5">
      <Icon className="size-5 text-brand-600" />
      <p className="mt-1.5 text-xl font-black tabular-nums">{value}</p>
      <p className="text-xs font-bold text-ink-500">{label}</p>
    </div>
  );
}
