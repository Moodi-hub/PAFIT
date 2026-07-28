import { NavLink, useLocation } from 'react-router-dom';
import { Home, Map, Receipt, Search, User } from 'lucide-react';
import { useCartCount } from '@/store/useAppStore';
import { selection } from '@/lib/haptics';
import { cn } from '@/lib/cn';

const TABS = [
  { to: '/', label: 'Accueil', icon: Home },
  { to: '/recherche', label: 'Recherche', icon: Search },
  { to: '/carte', label: 'Carte', icon: Map },
  { to: '/commandes', label: 'Commandes', icon: Receipt },
  { to: '/profil', label: 'Profil', icon: User },
];

/**
 * Barre d'onglets flottante en verre. Le curseur ne saute pas d'un onglet à
 * l'autre : il glisse sur un ressort, ce qui relie visuellement les deux
 * positions et rend la barre vivante à chaque changement.
 */
export function TabBar() {
  const { pathname } = useLocation();
  const cartCount = useCartCount();

  const activeIndex = TABS.reduce(
    (found, tab, index) =>
      tab.to === '/'
        ? pathname === '/'
          ? index
          : found
        : pathname.startsWith(tab.to)
          ? index
          : found,
    -1,
  );

  return (
    <nav
      className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-4"
      style={{ paddingBottom: 'calc(0.625rem + env(safe-area-inset-bottom))' }}
      aria-label="Navigation principale"
    >
      <ul className="glass specular pointer-events-auto relative flex rounded-pill p-1.5">
        {/*
          Curseur glissant. Ressort raide qui dépasse légèrement sa cible,
          et opacité réglée bien plus vite que la position : les deux
          propriétés ne progressent pas du même pas.
        */}
        {activeIndex >= 0 && (
          <li
            aria-hidden="true"
            className="absolute inset-y-1.5 rounded-pill bg-brand-soft"
            style={{
              width: `calc((100% - 0.75rem) / ${TABS.length})`,
              left: `calc(0.375rem + ${activeIndex} * (100% - 0.75rem) / ${TABS.length})`,
              transition: 'left 420ms var(--ease-press), opacity 160ms var(--ease-out)',
            }}
          />
        )}

        {TABS.map(({ to, label, icon: Icon }, index) => {
          const active = index === activeIndex;
          return (
            <li key={to} className="relative flex-1">
              <NavLink
                to={to}
                end={to === '/'}
                onClick={() => {
                  if (!active) selection();
                }}
                aria-label={label}
                className={cn(
                  'flex touch-manipulation flex-col items-center gap-0.5 rounded-pill py-1.5',
                  'transition-colors duration-200',
                  active ? 'text-brand' : 'text-label-3',
                )}
              >
                {/*
                  L'icône devance le libellé : elle rebondit tout de suite,
                  le texte se règle après. Les faire bouger ensemble annule
                  la sensation de sélection.
                */}
                <span className="relative">
                  <Icon
                    className="size-6"
                    strokeWidth={active ? 2.4 : 1.9}
                    aria-hidden="true"
                    style={{
                      transform: active
                        ? 'scale(1.08) translateY(-1px)'
                        : 'scale(1) translateY(0)',
                      transition: 'transform 520ms var(--ease-bouncy)',
                    }}
                  />
                  {to === '/commandes' && cartCount > 0 && (
                    <span
                      key={cartCount}
                      className="animate-pop absolute -right-2.5 -top-1 grid min-w-4 place-items-center rounded-pill bg-brand px-1 text-micro font-bold text-on-brand"
                    >
                      {cartCount}
                    </span>
                  )}
                </span>
                <span
                  className="text-micro font-semibold"
                  style={{
                    opacity: active ? 1 : 0.7,
                    transform: active ? 'translateY(0)' : 'translateY(1px)',
                    transition:
                      'opacity 260ms var(--ease-out) 90ms, transform 300ms var(--ease-out) 90ms',
                  }}
                >
                  {label}
                </span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
