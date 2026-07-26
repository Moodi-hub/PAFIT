import { Link } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  CreditCard,
  Heart,
  HelpCircle,
  Leaf,
  MapPin,
  Settings,
  Wallet,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { ADDRESSES, useAppStore, useImpact } from '@/store/useAppStore';
import { formatCo2, formatPrice, pluralize } from '@/lib/format';

const LINKS = [
  { to: '/profil/impact', label: 'Mon impact anti-gaspi', icon: Leaf },
  { to: '/profil/favoris', label: 'Mes favoris', icon: Heart },
  { to: '/profil/adresses', label: 'Mes adresses', icon: MapPin },
];

const STATIC_LINKS = [
  { label: 'Moyens de paiement', icon: CreditCard },
  { label: 'Cagnotte SaveEats', icon: Wallet },
  { label: 'Notifications', icon: Bell },
  { label: 'Paramètres', icon: Settings },
  { label: 'Aide', icon: HelpCircle },
];

export default function Profile() {
  const impact = useImpact();
  const favorites = useAppStore(
    (s) => s.favoriteRestaurantIds.length + s.favoriteBagIds.length,
  );

  return (
    <div className="pb-6">
      <header className="bg-linear-to-b from-brand-600 to-brand-500 px-4 pb-6 pt-5 text-white">
        <Logo onDark />
        <div className="mt-4 flex items-center gap-3">
          <span className="grid size-14 place-items-center rounded-full bg-white/20 text-2xl font-black">
            M
          </span>
          <div>
            <p className="text-xl font-black">Bonjour 👋</p>
            <p className="text-sm text-white/80">Membre SaveEats depuis 2024</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <MiniStat value={String(impact.ordersCount)} label="commandes" />
          <MiniStat value={String(impact.bagsSaved)} label="paniers sauvés" />
          <MiniStat value={formatCo2(impact.co2SavedGrams)} label="CO₂ évité" />
        </div>
      </header>

      <section className="px-4 pt-4">
        <Link
          to="/profil/impact"
          className="flex items-center justify-between rounded-card bg-brand-50 p-3.5"
        >
          <span>
            <span className="block text-sm font-extrabold text-brand-800">
              {formatPrice(impact.moneySavedCents)} économisés
            </span>
            <span className="block text-xs text-ink-500">
              grâce à {impact.bagsSaved}{' '}
              {pluralize(impact.bagsSaved, 'panier sauvé', 'paniers sauvés')}
            </span>
          </span>
          <ChevronRight className="size-5 text-brand-700" />
        </Link>
      </section>

      <section className="mt-4 divide-y divide-ink-100 px-4">
        {LINKS.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="flex items-center gap-3 py-3.5">
            <Icon className="size-5 text-ink-500" />
            <span className="flex-1 font-bold">{label}</span>
            {to === '/profil/favoris' && favorites > 0 && (
              <span className="rounded-full bg-ink-100 px-2 py-0.5 text-xs font-black">
                {favorites}
              </span>
            )}
            {to === '/profil/adresses' && (
              <span className="text-sm text-ink-400">{ADDRESSES.length}</span>
            )}
            <ChevronRight className="size-5 text-ink-300" />
          </Link>
        ))}
        {STATIC_LINKS.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            className="flex w-full items-center gap-3 py-3.5 text-left"
          >
            <Icon className="size-5 text-ink-500" />
            <span className="flex-1 font-bold">{label}</span>
            <ChevronRight className="size-5 text-ink-300" />
          </button>
        ))}
      </section>

      <p className="px-4 pt-6 text-center text-xs text-ink-400">
        SaveEats · démonstration produit — livraison &amp; anti-gaspi réunis
      </p>
    </div>
  );
}

function MiniStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/15 px-2 py-2 backdrop-blur">
      <p className="text-lg font-black tabular-nums">{value}</p>
      <p className="text-[11px] font-bold text-white/80">{label}</p>
    </div>
  );
}
