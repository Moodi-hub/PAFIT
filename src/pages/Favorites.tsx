import { NavBar } from '@/components/layout/NavBar';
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
    <div className="pb-tabbar">
      <NavBar title="Favoris" back />

      <div className="space-y-5 px-4 pt-1">
        {restaurants.length === 0 && bags.length === 0 ? (
          <EmptyState
            emoji="💚"
            title="Aucun favori"
            hint="Touchez le cœur sur un restaurant ou un panier pour le retrouver ici."
          />
        ) : (
          <>
            {restaurants.length > 0 && (
              <section className="space-y-3">
                <h2 className="px-1 text-headline font-semibold">Restaurants</h2>
                {restaurants.map((restaurant, index) => (
                  <RestaurantCard
                    key={restaurant.id}
                    restaurant={restaurant}
                    index={index}
                  />
                ))}
              </section>
            )}
            {bags.length > 0 && (
              <section className="space-y-3">
                <h2 className="px-1 text-headline font-semibold">Paniers anti-gaspi</h2>
                {bags.map((bag, index) => (
                  <BagCard key={bag.id} bag={bag} index={index} />
                ))}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
