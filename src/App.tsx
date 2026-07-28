import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import Home from '@/pages/Home';
import Search from '@/pages/Search';
import MapPage from '@/pages/MapPage';
import Orders from '@/pages/Orders';
import Profile from '@/pages/Profile';
import RestaurantDetail from '@/pages/RestaurantDetail';
import BagDetail from '@/pages/BagDetail';
import Cart from '@/pages/Cart';
import Checkout from '@/pages/Checkout';
import OrderTracking from '@/pages/OrderTracking';
import Reservation from '@/pages/Reservation';
import Favorites from '@/pages/Favorites';
import Addresses from '@/pages/Addresses';
import Impact from '@/pages/Impact';
import NotFound from '@/pages/NotFound';

/**
 * Routage par hash (`#/panier`) plutôt que par chemin : l'app fonctionne ainsi
 * telle quelle en fichier unique, ouverte depuis n'importe quel hébergement
 * statique — ou même en local — sans réécriture d'URL côté serveur.
 */
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          {/* Onglets principaux */}
          <Route index element={<Home />} />
          <Route path="recherche" element={<Search />} />
          <Route path="carte" element={<MapPage />} />
          <Route path="commandes" element={<Orders />} />
          <Route path="profil" element={<Profile />} />

          {/* Livraison */}
          <Route path="restaurant/:restaurantId" element={<RestaurantDetail />} />
          <Route path="panier" element={<Cart />} />
          <Route path="commande" element={<Checkout />} />
          <Route path="suivi/:orderId" element={<OrderTracking />} />

          {/* Anti-gaspi */}
          <Route path="panier-surprise/:bagId" element={<BagDetail />} />
          <Route path="reservation/:orderId" element={<Reservation />} />

          {/* Compte */}
          <Route path="profil/favoris" element={<Favorites />} />
          <Route path="profil/adresses" element={<Addresses />} />
          <Route path="profil/impact" element={<Impact />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
