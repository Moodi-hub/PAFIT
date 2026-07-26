import { useMemo } from 'react';
import { Car, Droplets, Leaf, PiggyBank } from 'lucide-react';
import { NavBar } from '@/components/layout/NavBar';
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
    () => orders.filter((order): order is RescueOrder => order.kind === 'rescue'),
    [orders],
  );

  // Équivalences usuelles de la communication anti-gaspi.
  const kmByCar = (impact.co2SavedGrams / 1000) * 5;
  const litersOfWater = impact.bagsSaved * 320;
  const progress = Math.min(1, impact.bagsSaved / GOAL_BAGS);

  return (
    <div className="pb-tabbar">
      <NavBar title="Mon impact" back />

      <div className="space-y-4 px-4 pt-1">
        <section className="specular overflow-hidden rounded-card bg-linear-to-br from-brand to-brand-strong px-5 py-7 text-center text-on-brand">
          <p className="relative text-title1 font-bold tabular-nums">
            {impact.bagsSaved}
          </p>
          <p className="relative text-subhead text-on-brand/80">
            {pluralize(impact.bagsSaved, 'panier sauvé', 'paniers sauvés')} du gaspillage
          </p>

          <div className="relative mx-auto mt-4 max-w-xs">
            <div className="h-1.5 overflow-hidden rounded-pill bg-on-brand/20">
              <div
                className="h-full rounded-pill bg-on-brand"
                style={{
                  width: `${progress * 100}%`,
                  transition: 'width var(--duration-smooth) var(--ease-smooth)',
                }}
              />
            </div>
            <p className="mt-2 text-caption text-on-brand/75">
              {impact.bagsSaved >= GOAL_BAGS
                ? 'Objectif atteint'
                : `Encore ${GOAL_BAGS - impact.bagsSaved} pour le badge Sauveteur`}
            </p>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <Tile icon={Leaf} value={formatCo2(impact.co2SavedGrams)} label="CO₂ évité" />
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
          <Tile icon={Droplets} value={`${litersOfWater} L`} label="d’eau préservés" />
        </section>

        <section>
          <h2 className="px-1 pb-2 text-headline font-semibold">Paniers sauvés</h2>
          {rescueOrders.length === 0 ? (
            <EmptyState
              emoji="🌱"
              title="Votre histoire commence ici"
              hint="Réservez un premier panier pour voir votre impact grandir."
            />
          ) : (
            <div className="divide-y divide-separator overflow-hidden rounded-card bg-surface">
              {rescueOrders.map((order) => (
                <div key={order.id} className="flex items-center gap-3 px-3.5 py-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[0.9rem] bg-fill text-xl">
                    {order.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-callout font-medium">{order.storeName}</p>
                    <p className="text-subhead text-label-2">
                      {formatCo2(order.co2SavedGrams)} de CO₂ ·{' '}
                      {formatPrice(order.savedCents)} économisés
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="px-2 pb-2 text-center text-caption text-label-3">
          Les équivalences sont des estimations moyennes, fournies à titre indicatif.
        </p>
      </div>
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
    <div className="rounded-card bg-surface p-4">
      <Icon className="size-[1.15rem] text-brand" />
      <p className="mt-2 text-title3 font-bold tabular-nums">{value}</p>
      <p className="text-caption text-label-2">{label}</p>
    </div>
  );
}
