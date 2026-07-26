import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Visuel de vignette : dégradé de marque + emoji, plutôt qu'une photo distante.
 * Garde l'app entièrement autonome (aucune ressource externe à charger).
 */
export function Cover({
  emoji,
  gradient,
  className,
  emojiClassName,
  children,
}: {
  emoji: string;
  gradient: string;
  className?: string;
  emojiClassName?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        'relative grid place-items-center overflow-hidden bg-linear-to-br',
        gradient,
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-25 mix-blend-overlay"
        style={{
          backgroundImage:
            'repeating-conic-gradient(from 0deg at 50% 45%, rgba(255,255,255,.55) 0deg 4deg, transparent 4deg 10deg)',
        }}
      />
      <span className={cn('relative drop-shadow-sm', emojiClassName ?? 'text-5xl')}>
        {emoji}
      </span>
      {children}
    </div>
  );
}
