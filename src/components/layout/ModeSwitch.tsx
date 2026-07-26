import { Bike, Leaf } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { Mode } from '@/types';
import { cn } from '@/lib/cn';

const OPTIONS: { mode: Mode; label: string; icon: typeof Bike }[] = [
  { mode: 'delivery', label: 'Livraison', icon: Bike },
  { mode: 'rescue', label: 'Anti-gaspi', icon: Leaf },
];

/**
 * Bascule entre les deux moitiés de l'application. C'est la pièce centrale de
 * la fusion : un seul compte, un seul panier de navigation, deux univers.
 */
export function ModeSwitch({ onDark = false }: { onDark?: boolean }) {
  const mode = useAppStore((s) => s.mode);
  const setMode = useAppStore((s) => s.setMode);

  return (
    <div
      role="tablist"
      aria-label="Type de commande"
      className={cn(
        'flex w-full rounded-2xl p-1',
        onDark ? 'bg-white/20' : 'bg-ink-100',
      )}
    >
      {OPTIONS.map(({ mode: value, label, icon: Icon }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            role="tab"
            aria-selected={active}
            onClick={() => setMode(value)}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-extrabold transition-all',
              active
                ? 'bg-white text-brand-700 shadow-sm'
                : onDark
                  ? 'text-white/85'
                  : 'text-ink-500',
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
