import { useCallback, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { impact, type ImpactStyle } from '@/lib/haptics';

interface UsePressOptions {
  /** Échelle atteinte pendant l'appui. 1 désactive l'effet. */
  scale?: number;
  /** Intensité du retour haptique au contact, `false` pour aucun. */
  haptic?: ImpactStyle | false;
  disabled?: boolean;
}

/**
 * Réaction tactile commune à tout ce qui est cliquable : l'élément s'enfonce
 * immédiatement sous le doigt, puis remonte sur un ressort. C'est ce décalage
 * — descente sèche, remontée élastique — qui donne la sensation « native ».
 */
export function usePress({
  scale = 0.97,
  haptic = 'light',
  disabled = false,
}: UsePressOptions = {}) {
  const [pressed, setPressed] = useState(false);
  const pointerId = useRef<number | null>(null);

  const release = useCallback(() => {
    pointerId.current = null;
    setPressed(false);
  }, []);

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (disabled || event.button !== 0) return;
      pointerId.current = event.pointerId;
      setPressed(true);
      if (haptic) impact(haptic);
    },
    [disabled, haptic],
  );

  const onPointerUp = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (pointerId.current !== event.pointerId) return;
      release();
    },
    [release],
  );

  const style: CSSProperties = {
    transform: pressed ? `scale(${scale})` : undefined,
    // L'opacité suit l'appui de plus près que l'échelle : deux propriétés,
    // deux durées. C'est ce petit écart qui rend le contact « matériel ».
    opacity: pressed ? 0.92 : undefined,
    // Descente sèche et immédiate, remontée sur ressort raide qui dépasse
    // légèrement la position d'origine avant de s'y poser.
    transition: pressed
      ? 'transform 90ms cubic-bezier(0.3, 0, 0.6, 1), opacity 70ms linear'
      : 'transform 400ms var(--ease-press), opacity 240ms var(--ease-out)',
  };

  return {
    pressed,
    pressProps: {
      onPointerDown,
      onPointerUp,
      onPointerCancel: release,
      onPointerLeave: release,
      style,
    },
  };
}
