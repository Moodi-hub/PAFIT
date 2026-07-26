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
    // Descente immédiate, remontée sur ressort : deux courbes distinctes.
    transition: pressed
      ? 'transform 110ms cubic-bezier(0.2, 0, 0.4, 1)'
      : 'transform var(--duration-snappy) var(--ease-snappy)',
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
