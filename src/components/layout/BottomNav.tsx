import { NavLink } from 'react-router-dom';
import { Home, Map, Receipt, Search, ShoppingBag, User } from 'lucide-react';
import { useAppStore, useCartCount } from '@/store/useAppStore';
import { cn } from '@/lib/cn';

const TABS = [
  { to: '/', label: 'Accueil', icon: Home, end: true },
  { to: '/recherche', label: 'Recherche', icon: Search, end: false },
  { to: '/carte', label: 'Carte', icon: Map, end: false },
  { to: '/commandes', label: 'Commandes', icon: Receipt, end: false },
  { to: '/profil', label: 'Profil', icon: User, end: false },
];

export function BottomNav() {
  const cartCount = useCartCount();
  const mode = useAppStore((s) => s.mode);

  return (
    <nav className="safe-bottom relative z-30 border-t border-ink-100 bg-white/95 pt-1 backdrop-blur">
      <ul className="flex items-stretch">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-0.5 py-1.5 text-[10px] font-bold transition-colors',
                  isActive ? 'text-brand-600' : 'text-ink-400',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative">
                    <Icon
                      className="size-6"
                      strokeWidth={isActive ? 2.5 : 2}
                      aria-hidden="true"
                    />
                    {to === '/commandes' && cartCount > 0 && mode === 'delivery' && (
                      <span className="absolute -right-2 -top-1 grid size-4 place-items-center rounded-full bg-gold-300 text-[9px] font-black text-ink-900">
                        {cartCount}
                      </span>
                    )}
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Barre « Voir le panier ». Collée en bas du défilement (`sticky`) : elle reste
 * visible pendant la lecture du menu et se pose naturellement en fin de page.
 */
export function CartBar({
  label,
  total,
  onClick,
}: {
  label: string;
  total: string;
  onClick: () => void;
}) {
  return (
    <div className="sticky bottom-0 z-20 bg-linear-to-t from-white via-white/95 to-transparent px-3 pb-3 pt-4">
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center justify-between rounded-2xl bg-brand-600 px-4 py-3.5 text-white shadow-float transition-colors hover:bg-brand-700"
      >
        <span className="flex items-center gap-2 font-extrabold">
          <ShoppingBag className="size-5" />
          {label}
        </span>
        <span className="font-black tabular-nums">{total}</span>
      </button>
    </div>
  );
}
