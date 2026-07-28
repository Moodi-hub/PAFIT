import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'brand' | 'gold' | 'neutral' | 'danger' | 'glass' | 'solid';

const TONES: Record<Tone, string> = {
  brand: 'bg-brand-soft text-brand-strong',
  gold: 'bg-gold-soft text-gold-strong',
  neutral: 'bg-fill text-label-2',
  danger: 'bg-danger-soft text-danger',
  glass: 'glass text-label',
  solid: 'bg-brand text-on-brand',
};

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-pill px-2 py-[3px] text-caption font-semibold',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
