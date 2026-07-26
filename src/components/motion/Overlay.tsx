import { createContext, useContext } from 'react';

/**
 * Nœud d'accueil des calques flottants (feuilles, alertes) : ils sont rendus
 * au niveau du shell plutôt que dans l'écran courant, pour ne pas défiler
 * avec lui ni être rognés par une transition d'écran en cours.
 */
export const OverlayContext = createContext<HTMLElement | null>(null);

export function useOverlayRoot(): HTMLElement | null {
  return useContext(OverlayContext);
}
