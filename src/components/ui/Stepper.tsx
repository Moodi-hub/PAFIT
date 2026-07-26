import { Minus, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/cn';

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Affiche une corbeille au lieu du « - » quand on atteint le minimum. */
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
  const btn =
    size === 'sm'
      ? 'size-7 rounded-lg'
      : 'size-9 rounded-xl';
  const icon = size === 'sm' ? 'size-3.5' : 'size-4';
  const atMin = value <= min;

  return (
    <div
      className="inline-flex items-center gap-1 rounded-2xl bg-ink-100 p-1"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={atMin && !removable}
        aria-label={atMin && removable ? 'Retirer' : 'Diminuer la quantité'}
        className={cn(
          btn,
          'grid place-items-center bg-white text-ink-700 shadow-sm transition-colors',
          'disabled:opacity-40',
          atMin && removable && 'text-red-600',
        )}
      >
        {atMin && removable ? <Trash2 className={icon} /> : <Minus className={icon} />}
      </button>
      <span
        className={cn(
          'min-w-6 text-center font-extrabold tabular-nums',
          size === 'sm' ? 'text-sm' : 'text-base',
        )}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Augmenter la quantité"
        className={cn(
          btn,
          'grid place-items-center bg-white text-brand-700 shadow-sm transition-colors disabled:opacity-40',
        )}
      >
        <Plus className={icon} />
      </button>
    </div>
  );
}
