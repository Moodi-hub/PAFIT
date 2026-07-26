import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'green' | 'gold' | 'neutral' | 'red' | 'white';

const TONES: Record<Tone, string> = {
  green: 'bg-brand-100 text-brand-800',
  gold: 'bg-gold-100 text-gold-600',
  neutral: 'bg-ink-100 text-ink-700',
  red: 'bg-red-100 text-red-700',
  white: 'bg-white/90 text-ink-900 backdrop-blur',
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
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
