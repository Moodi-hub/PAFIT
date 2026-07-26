import { useEffect, useState } from 'react';
import { RouteTransition } from '@/components/motion/RouteTransition';
import { OverlayContext } from '@/components/motion/Overlay';
import { TabBar } from './TabBar';
import { useAppStore } from '@/store/useAppStore';

/**
 * Cadre de l'application : format téléphone, scène de navigation, barre
 * d'onglets flottante et calque d'accueil des feuilles modales.
 *
 * Rafraîchit aussi le statut des livraisons en cours, ce qui fait avancer
 * seul le suivi de commande.
 */
export function AppShell() {
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const refreshOrderStatuses = useAppStore((s) => s.refreshOrderStatuses);

  useEffect(() => {
    refreshOrderStatuses();
    const id = window.setInterval(refreshOrderStatuses, 1000);
    return () => window.clearInterval(id);
  }, [refreshOrderStatuses]);

  return (
    <OverlayContext value={overlay}>
      <div className="h-dvh bg-canvas sm:grid sm:place-items-center sm:bg-black/5 sm:py-6">
        <div className="app-shell">
          {/*
            La scène recule et s'arrondit quand une feuille est ouverte — le
            même effet de profondeur qu'une présentation modale iOS. Piloté en
            CSS via `:has()`, donc sans état partagé entre la feuille et le shell.
          */}
          <div className="app-stage flex min-h-0 flex-1 flex-col overflow-hidden">
            <RouteTransition />
          </div>

          <TabBar />

          <div
            ref={setOverlay}
            className="pointer-events-none absolute inset-0 z-40"
            aria-live="polite"
          />
        </div>
      </div>
    </OverlayContext>
  );
}
