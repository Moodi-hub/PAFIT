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
import { NavBar } from '@/components/layout/NavBar';
import { PressableLink, Pressable } from '@/components/motion/Pressable';
import { useAppStore, useImpact } from '@/store/useAppStore';
import { formatCo2, formatPrice, pluralize } from '@/lib/format';

const NAV_LINKS = [
  { to: '/profil/impact', label: 'Mon impact', icon: Leaf },
  { to: '/profil/favoris', label: 'Favoris', icon: Heart },
  { to: '/profil/adresses', label: 'Adresses', icon: MapPin },
];

const SETTINGS_LINKS = [
  { label: 'Moyens de paiement', icon: CreditCard },
  { label: 'Cagnotte SaveEats', icon: Wallet },
  { label: 'Notifications', icon: Bell },
  { label: 'Réglages', icon: Settings },
  { label: 'Aide', icon: HelpCircle },
];

export default function Profile() {
  const impact = useImpact();
  const favorites = useAppStore(
    (s) => s.favoriteRestaurantIds.length + s.favoriteBagIds.length,
  );

  return (
    <div className="pb-tabbar">
      <NavBar title="Profil" large />

      <div className="space-y-5 px-4 pt-1">
        <div className="flex items-center gap-3.5">
          <span className="grid size-14 shrink-0 place-items-center rounded-pill bg-brand-soft text-title2 font-bold text-brand">
            M
          </span>
          <div>
            <p className="text-title3 font-bold">Bonjour</p>
            <p className="text-subhead text-label-2">Membre depuis 2024</p>
          </div>
        </div>

        <PressableLink
          to="/profil/impact"
          scale={0.985}
          className="block rounded-card bg-brand-soft p-4"
        >
          <p className="text-caption font-semibold uppercase tracking-wide text-brand-strong">
            Votre impact
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <Stat value={String(impact.ordersCount)} label="commandes" />
            <Stat value={String(impact.bagsSaved)} label="paniers sauvés" />
            <Stat value={formatCo2(impact.co2SavedGrams)} label="CO₂ évité" />
          </div>
          <p className="mt-2.5 text-subhead text-label-2">
            {formatPrice(impact.moneySavedCents)} économisés grâce à{' '}
            {impact.bagsSaved}{' '}
            {pluralize(impact.bagsSaved, 'panier sauvé', 'paniers sauvés')}.
          </p>
        </PressableLink>

        <section className="divide-y divide-separator overflow-hidden rounded-card bg-surface">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <PressableLink
              key={to}
              to={to}
              scale={0.99}
              className="flex items-center gap-3 px-3.5 py-3.5"
            >
              <Icon className="size-[1.15rem] text-label-2" />
              <span className="flex-1 text-callout">{label}</span>
              {to === '/profil/favoris' && favorites > 0 && (
                <span className="text-subhead text-label-3">{favorites}</span>
              )}
              <ChevronRight className="size-4 text-label-3" />
            </PressableLink>
          ))}
        </section>

        <section className="divide-y divide-separator overflow-hidden rounded-card bg-surface">
          {SETTINGS_LINKS.map(({ label, icon: Icon }) => (
            <Pressable
              key={label}
              scale={0.99}
              className="flex w-full items-center gap-3 px-3.5 py-3.5 text-left"
            >
              <Icon className="size-[1.15rem] text-label-2" />
              <span className="flex-1 text-callout">{label}</span>
              <ChevronRight className="size-4 text-label-3" />
            </Pressable>
          ))}
        </section>

        <p className="pt-1 text-center text-caption text-label-3">
          SaveEats · démonstration produit
        </p>
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[1.1rem] bg-surface px-2 py-2.5 text-center">
      <p className="text-title3 font-bold tabular-nums">{value}</p>
      <p className="text-micro text-label-2">{label}</p>
    </div>
  );
}
