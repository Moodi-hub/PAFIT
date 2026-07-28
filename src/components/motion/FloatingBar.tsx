import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useOverlayRoot } from './Overlay';
import { cn } from '@/lib/cn';

/**
 * Barre d'action flottante (panier, réservation), posée juste au-dessus de la
 * barre d'onglets.
 *
 * Elle est rendue dans le calque du shell plutôt que dans l'écran : elle ne
 * défile donc pas avec le contenu et reste correctement empilée pendant une
 * transition d'écran.
 */
export function FloatingBar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const root = useOverlayRoot();
  if (!root) return null;

  return createPortal(
    <div
      className={cn('animate-rise pointer-events-auto absolute inset-x-3 z-30', className)}
      style={{ bottom: 'calc(5.35rem + env(safe-area-inset-bottom))' }}
    >
      {children}
    </div>,
    root,
  );
}
