import { Minus, Plus, Trash2 } from 'lucide-react';
import { Pressable } from '@/components/motion/Pressable';
import { cn } from '@/lib/cn';

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Affiche une corbeille au lieu du « − » une fois le minimum atteint. */
  removable?: boolean;
  size?: 'sm' | 'md';
  label?: string;
}

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 20,
  removable = false,
  size = 'md',
  label = 'Quantité',
}: StepperProps) {
  const atMin = value <= min;
  const button = size === 'sm' ? 'size-7' : 'size-9';
  const icon = size === 'sm' ? 'size-3.5' : 'size-[1.05rem]';

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-pill bg-fill p-1',
        size === 'sm' ? 'text-subhead' : 'text-callout',
      )}
      role="group"
      aria-label={label}
    >
      <Pressable
        onClick={() => onChange(value - 1)}
        disabled={atMin && !removable}
        haptic={atMin && removable ? 'medium' : 'light'}
        aria-label={atMin && removable ? 'Retirer' : 'Diminuer la quantité'}
        className={cn(
          button,
          'grid place-items-center rounded-pill bg-surface shadow-sm',
          'disabled:opacity-35',
          atMin && removable ? 'text-danger' : 'text-label',
        )}
      >
        {atMin && removable ? <Trash2 className={icon} /> : <Minus className={icon} />}
      </Pressable>

      {/* La quantité rebondit à chaque changement : la valeur est « vue ». */}
      <span
        key={value}
        className="animate-pop min-w-6 text-center font-semibold tabular-nums"
        aria-live="polite"
      >
        {value}
      </span>

      <Pressable
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Augmenter la quantité"
        className={cn(
          button,
          'grid place-items-center rounded-pill bg-surface text-brand shadow-sm disabled:opacity-35',
        )}
      >
        <Plus className={icon} />
      </Pressable>
    </div>
  );
}
