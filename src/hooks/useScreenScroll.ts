import { useEffect, type RefObject } from 'react';

/**
 * Suit le défilement de l'écran contenant l'élément et l'expose en CSS :
 *  - `--nav-progress` : avancement 0 → 1 sur `distance` pixels ;
 *  - `--scroll-y`     : défilement brut, en pixels (utile en parallaxe).
 *
 * On écrit des propriétés custom plutôt qu'un état React : l'élément se
 * transforme image par image sans provoquer un rendu à chaque pixel défilé —
 * c'est ce qui garde le défilement fluide sur mobile.
 */
export function useScreenScroll(ref: RefObject<HTMLElement | null>, distance = 44) {
  useEffect(() => {
    const element = ref.current;
    const scroller = element?.closest<HTMLElement>('[data-screen]');
    if (!element || !scroller) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const { scrollTop } = scroller;
      const progress = Math.min(1, Math.max(0, scrollTop / distance));
      element.style.setProperty('--nav-progress', progress.toFixed(3));
      element.style.setProperty('--scroll-y', scrollTop.toFixed(1));
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref, distance]);
}
