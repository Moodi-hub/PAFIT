import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { useAppStore } from '@/store/useAppStore';

/**
 * Cadre de l'application : format téléphone centré, contenu scrollable,
 * barre d'onglets fixe. Rafraîchit périodiquement le statut des livraisons
 * en cours pour animer le suivi de commande.
 */
export function AppShell() {
  const { pathname } = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const refreshOrderStatuses = useAppStore((s) => s.refreshOrderStatuses);

  useEffect(() => {
    refreshOrderStatuses();
    const id = window.setInterval(refreshOrderStatuses, 1000);
    return () => window.clearInterval(id);
  }, [refreshOrderStatuses]);

  // Chaque écran démarre en haut, comme une navigation native.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="h-dvh bg-ink-100 sm:grid sm:place-items-center sm:py-6">
      <div className="app-shell relative">
        <div
          ref={scrollRef}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <Outlet />
        </div>
        <BottomNav />
      </div>
    </div>
  );
}
