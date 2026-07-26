import { PageHeader } from '@/components/layout/PageHeader';
import { RestaurantCard } from '@/components/delivery/RestaurantCard';
import { BagCard } from '@/components/rescue/BagCard';
import { EmptyState } from '@/pages/Home';
import { RESTAURANTS } from '@/data/restaurants';
import { SURPRISE_BAGS } from '@/data/bags';
import { useAppStore } from '@/store/useAppStore';

export default function Favorites() {
  const favoriteRestaurantIds = useAppStore((s) => s.favoriteRestaurantIds);
  const favoriteBagIds = useAppStore((s) => s.favoriteBagIds);

  const restaurants = RESTAURANTS.filter((r) => favoriteRestaurantIds.includes(r.id));
  const bags = SURPRISE_BAGS.filter((b) => favoriteBagIds.includes(b.id));

  return (
    <div className="pb-6">
      <PageHeader title="Mes favoris" />

      {restaurants.length === 0 && bags.length === 0 ? (
        <div className="px-4 pt-6">
          <EmptyState
            emoji="💚"
            title="Aucun favori pour l’instant"
            hint="Touchez le cœur sur un restaurant ou un panier pour le retrouver ici."
          />
        </div>
      ) : (
        <>
          {restaurants.length > 0 && (
            <section className="space-y-3 px-4 pt-4">
              <h2 className="text-lg font-extrabold">Restaurants</h2>
              {restaurants.map((r) => (
                <RestaurantCard key={r.id} restaurant={r} />
              ))}
            </section>
          )}
          {bags.length > 0 && (
            <section className="space-y-3 px-4 pt-5">
              <h2 className="text-lg font-extrabold">Paniers anti-gaspi</h2>
              {bags.map((b) => (
                <BagCard key={b.id} bag={b} />
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
