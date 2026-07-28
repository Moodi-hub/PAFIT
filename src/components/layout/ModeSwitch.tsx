import { Bike, Leaf } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { selection } from '@/lib/haptics';
import type { Mode } from '@/types';
import { cn } from '@/lib/cn';

const OPTIONS: { mode: Mode; label: string; icon: typeof Bike }[] = [
  { mode: 'delivery', label: 'Livraison', icon: Bike },
  { mode: 'rescue', label: 'Anti-gaspi', icon: Leaf },
];

/**
 * Contrôle segmenté iOS : le curseur glisse d'un segment à l'autre sur un
 * ressort. C'est la pièce centrale de la fusion — un seul compte, une seule
 * navigation, deux univers.
 */
export function ModeSwitch({ onGlass = false }: { onGlass?: boolean }) {
  const mode = useAppStore((s) => s.mode);
  const setMode = useAppStore((s) => s.setMode);
  const index = OPTIONS.findIndex((o) => o.mode === mode);

  return (
    <div
      role="tablist"
      aria-label="Type de commande"
      className={cn(
        'relative flex w-full rounded-pill p-1',
        onGlass ? 'bg-on-brand/22' : 'bg-fill',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-y-1 w-[calc(50%-0.25rem)] rounded-pill',
          onGlass ? 'bg-on-brand' : 'bg-surface',
        )}
        style={{
          left: `calc(0.25rem + ${index} * (50% - 0.25rem))`,
          // Le curseur part sur un ressort raide ; l'ombre le suit plus
          // lentement, ce qui lui donne un peu de poids.
          transition: 'left 380ms var(--ease-press), box-shadow 500ms var(--ease-out)',
          boxShadow: '0 1px 3px rgb(0 0 0 / 0.12)',
        }}
      />

      {OPTIONS.map(({ mode: value, label, icon: Icon }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              if (!active) {
                selection();
                setMode(value);
              }
            }}
            className={cn(
              'relative z-10 flex flex-1 touch-manipulation items-center justify-center gap-1.5',
              'rounded-pill py-2 text-subhead font-semibold transition-colors duration-200',
              active
                ? onGlass
                  ? 'text-brand-strong'
                  : 'text-label'
                : onGlass
                  ? 'text-on-brand/90'
                  : 'text-label-2',
            )}
          >
            <Icon className="size-4" strokeWidth={2.2} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
