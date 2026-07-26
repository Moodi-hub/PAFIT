import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useOverlayRoot } from './Overlay';
import { impact } from '@/lib/haptics';

/** Course, en pixels, au-delà de laquelle le lâcher referme la feuille. */
const DISMISS_DISTANCE = 130;
/** Vitesse (px/ms) suffisante pour refermer sur un geste vif et court. */
const DISMISS_VELOCITY = 0.55;
/** En dessous, le geste est trop court pour être lu comme une intention. */
const FLICK_MIN_DISTANCE = 40;
const EXIT_MS = 280;

interface SheetProps {
  title?: string;
  onClose: () => void;
  children: ReactNode;
  /** Barre d'action ancrée en bas de la feuille. */
  footer?: ReactNode;
  /** Hauteur maximale, en fraction de la hauteur du shell. */
  maxHeight?: string;
}

/**
 * Feuille modale à la manière d'iOS : elle monte sur un ressort, se laisse
 * tirer vers le bas au doigt — avec résistance élastique si l'on tire vers le
 * haut — et se referme au lâcher si le geste est assez ample ou assez vif.
 */
export function Sheet({
  title,
  onClose,
  children,
  footer,
  maxHeight = '88%',
}: SheetProps) {
  const root = useOverlayRoot();
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exiting, setExiting] = useState(false);
  /*
   * L'animation d'entrée est en `fill: both` : tant qu'elle reste attachée,
   * son dernier keyframe l'emporte sur le `transform` inline et la feuille ne
   * suivrait pas le doigt. On la retire donc dès qu'elle est jouée.
   */
  const [entered, setEntered] = useState(false);

  const gesture = useRef<{ id: number; startY: number; startTime: number } | null>(null);
  const closeTimer = useRef<number | null>(null);

  const requestClose = useCallback(() => {
    if (exiting) return;
    setExiting(true);
    impact('soft');
    closeTimer.current = window.setTimeout(onClose, EXIT_MS);
  }, [exiting, onClose]);

  useEffect(() => {
    impact('soft');
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') requestClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [requestClose]);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (exiting) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = {
      id: event.pointerId,
      startY: event.clientY,
      startTime: performance.now(),
    };
    setDragging(true);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || active.id !== event.pointerId) return;
    const delta = event.clientY - active.startY;
    // Tirer vers le haut résiste : la feuille ne dépasse jamais sa butée.
    setDragY(delta < 0 ? delta * 0.22 : delta);
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || active.id !== event.pointerId) return;
    gesture.current = null;
    setDragging(false);

    const delta = event.clientY - active.startY;
    const velocity = delta / Math.max(1, performance.now() - active.startTime);

    if (
      delta > DISMISS_DISTANCE ||
      (delta > FLICK_MIN_DISTANCE && velocity > DISMISS_VELOCITY)
    ) {
      requestClose();
    } else {
      setDragY(0);
    }
  }

  if (!root) return null;

  const translate = exiting ? '100%' : `${Math.max(0, dragY)}px`;
  // Le voile s'éclaircit à mesure que la feuille descend : le geste est lu.
  const scrimOpacity = exiting ? 0 : Math.max(0, 1 - Math.max(0, dragY) / 420);

  return createPortal(
    <div
      data-sheet-open=""
      className="pointer-events-auto absolute inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Fermer"
        onClick={requestClose}
        className="absolute inset-0 bg-black/40"
        style={{
          opacity: scrimOpacity,
          transition: dragging ? 'none' : `opacity ${EXIT_MS}ms var(--ease-smooth)`,
          animation: exiting ? undefined : 'se-fade 260ms ease-out both',
        }}
      />

      {/*
        La feuille est opaque, comme sur iOS : le verre est réservé aux barres
        qui surplombent du contenu. Ici, la lisibilité prime.
      */}
      <div
        className="relative flex flex-col rounded-t-sheet bg-canvas"
        onAnimationEnd={(event) => {
          if (event.animationName === 'se-sheet-in') setEntered(true);
        }}
        style={{
          maxHeight,
          transform: `translate3d(0, ${translate}, 0)`,
          transition: dragging
            ? 'none'
            : `transform ${exiting ? EXIT_MS : 520}ms ${
                exiting ? 'var(--ease-exit)' : 'var(--ease-sheet)'
              }`,
          animation:
            entered || exiting ? undefined : 'se-sheet-in 520ms var(--ease-sheet) both',
        }}
      >
        {/* Zone de préhension : c'est elle qui porte le geste de fermeture. */}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="shrink-0 cursor-grab touch-none px-5 pb-2 pt-2.5 active:cursor-grabbing"
        >
          <div className="mx-auto h-1.5 w-9 rounded-full bg-label-3" />
          {title && (
            <h2
              className="animate-lag pt-2.5 text-center text-headline font-semibold"
              style={{ animationDelay: '110ms' }}
            >
              {title}
            </h2>
          )}
        </div>

        {/*
          Le contenu et la barre d'action ne montent pas avec la feuille : ils
          la suivent, à des retards différents. C'est ce décalage qui empêche
          la feuille de se lire comme un simple panneau qui coulisse.
        */}
        <div
          className="animate-lag min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4"
          style={{ animationDelay: '150ms' }}
        >
          {children}
        </div>

        {footer && (
          <div
            className="animate-lag shrink-0 border-t border-separator px-5 pt-3"
            style={{
              paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))',
              animationDelay: '210ms',
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    root,
  );
}
