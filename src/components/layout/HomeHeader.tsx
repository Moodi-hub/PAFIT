import { useRef } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { LogoMark } from '@/components/ui/Logo';
import { PressableLink } from '@/components/motion/Pressable';
import { ModeSwitch } from './ModeSwitch';
import { useScreenScroll } from '@/hooks/useScreenScroll';
import { ADDRESSES, useAppStore } from '@/store/useAppStore';

function greeting(hour = new Date().getHours()): string {
  if (hour < 6) return 'Bonne nuit';
  if (hour < 12) return 'Bonjour';
  if (hour < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

/**
 * En-tête d'accueil. Le grand titre se replie au défilement pendant que le
 * matériau de verre apparaît : la barre garde en permanence l'essentiel —
 * l'adresse, le mode, la recherche — sans occuper l'écran.
 */
export function HomeHeader({ placeholder }: { placeholder: string }) {
  const ref = useRef<HTMLElement>(null);
  useScreenScroll(ref, 56);

  const addressId = useAppStore((s) => s.addressId);
  const address = ADDRESSES.find((a) => a.id === addressId) ?? ADDRESSES[0];

  return (
    <>
      {/* Identité et adresse : défilent avec le contenu. */}
      <div
        className="px-4 pb-1"
        style={{ paddingTop: 'calc(0.75rem + env(safe-area-inset-top))' }}
      >
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-8 shrink-0" />
          <PressableLink
            to="/profil/adresses"
            scale={0.97}
            haptic="light"
            className="flex min-w-0 items-center gap-1 rounded-pill"
            aria-label="Changer d'adresse de livraison"
          >
            <span className="min-w-0">
              <span className="block text-micro font-semibold uppercase tracking-wide text-label-3">
                Livrer à
              </span>
              <span className="flex items-center gap-1 text-subhead font-semibold">
                <span className="truncate">{address.line}</span>
                <ChevronDown className="size-3.5 shrink-0 text-label-3" />
              </span>
            </span>
          </PressableLink>
        </div>

        <p className="pt-2.5 text-large font-bold">{greeting()}</p>
      </div>

      {/*
        Mode et recherche restent accessibles en permanence. Le bloc est
        collant à hauteur fixe : la mise en page ne bouge pas pendant le
        défilement, seul le matériau de verre se révèle.
      */}
      <header
        ref={ref}
        className="sticky top-0 z-30"
        style={{ ['--nav-progress' as string]: 0 }}
      >
        <div
          aria-hidden="true"
          className="glass absolute inset-0 rounded-none"
          style={{ opacity: 'var(--nav-progress)' }}
        />
        <div className="relative space-y-2.5 px-4 pb-2.5 pt-2">
          <ModeSwitch />
          <PressableLink
            to="/recherche"
            scale={0.985}
            haptic="light"
            className="flex items-center gap-2 rounded-pill bg-fill px-3.5 py-2.5 text-label-3"
          >
            <Search className="size-[1.15rem]" strokeWidth={2.2} />
            <span className="text-subhead">{placeholder}</span>
          </PressableLink>
        </div>
      </header>
    </>
  );
}
