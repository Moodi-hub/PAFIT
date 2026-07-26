import { Link } from 'react-router-dom';
import { ChevronDown, Search } from 'lucide-react';
import { LogoMark } from '@/components/ui/Logo';
import { ModeSwitch } from './ModeSwitch';
import { ADDRESSES, useAppStore } from '@/store/useAppStore';

/** En-tête d'accueil : marque, adresse de livraison, bascule de mode, recherche. */
export function HomeHeader({ placeholder }: { placeholder: string }) {
  const addressId = useAppStore((s) => s.addressId);
  const address = ADDRESSES.find((a) => a.id === addressId) ?? ADDRESSES[0];

  return (
    <header className="sticky top-0 z-20 space-y-3 bg-linear-to-b from-brand-600 to-brand-500 px-4 pb-4 pt-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <LogoMark className="size-8 shrink-0" />
          <Link
            to="/profil/adresses"
            className="min-w-0 text-left text-white"
            aria-label="Changer d'adresse"
          >
            <span className="block text-[11px] font-bold uppercase tracking-wide text-white/75">
              {address.label}
            </span>
            <span className="flex items-center gap-1 text-sm font-extrabold">
              <span className="truncate">{address.line}</span>
              <ChevronDown className="size-4 shrink-0" />
            </span>
          </Link>
        </div>
      </div>

      <ModeSwitch onDark />

      <Link
        to="/recherche"
        className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-3 text-ink-400 shadow-sm"
      >
        <Search className="size-5" />
        <span className="text-sm font-semibold">{placeholder}</span>
      </Link>
    </header>
  );
}
