import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Visuel de vignette : dégradé de marque + emoji, plutôt qu'une photo
 * distante. L'app reste ainsi autonome (aucune ressource à charger) et les
 * cartes gardent une cohérence chromatique impossible avec des photos.
 */
export function Cover({
  emoji,
  gradient,
  className,
  emojiClassName,
  emojiStyle,
  children,
}: {
  emoji: string;
  gradient: string;
  className?: string;
  emojiClassName?: string;
  /** Permet de décaler l'emoji du reste de la vignette (mouvement secondaire). */
  emojiStyle?: CSSProperties;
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
      {/* Voile lumineux : donne du relief sans surcharger la vignette. */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 25% 12%, rgb(255 255 255 / 0.42), transparent 58%)',
        }}
      />
      <span
        className={cn('relative drop-shadow-sm', emojiClassName ?? 'text-5xl')}
        style={emojiStyle}
      >
        {emoji}
      </span>
      {children}
    </div>
  );
}
