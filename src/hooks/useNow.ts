import { useEffect, useState } from 'react';

/**
 * Horloge réactive : force un rendu à intervalle régulier pour animer les
 * comptes à rebours et les barres de progression.
 */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}
