import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom';

/** Racines d'onglet : passer de l'une à l'autre n'est pas une « poussée ». */
const TAB_ROOTS = new Set(['/', '/recherche', '/carte', '/commandes', '/profil']);

type Transition = 'push' | 'pop' | 'tab' | 'none';

/*
 * Durées et courbes asymétriques. Ce qui arrive prend son temps et
 * décélère ; ce qui part accélère et s'efface plus vite. Le calque qui
 * recule suit une courbe encore différente, sinon les deux plans avancent
 * du même pas et la navigation redevient un simple coulissement.
 */
const DURATIONS: Record<Transition, number> = {
  push: 460,
  pop: 340,
  tab: 240,
  none: 0,
};

const ENTER_EASING: Record<Transition, string> = {
  push: 'var(--ease-out)',
  pop: 'var(--ease-out)',
  tab: 'var(--ease-out)',
  none: 'linear',
};

const LEAVE_EASING: Record<Transition, string> = {
  push: 'var(--ease-glide)',
  pop: 'var(--ease-exit)',
  tab: 'var(--ease-exit)',
  none: 'linear',
};

interface Screen {
  key: string;
  pathname: string;
  element: ReactNode;
}

/** Position de défilement mémorisée par écran, restaurée au retour arrière. */
const scrollMemory = new Map<string, number>();

/**
 * Empile les écrans comme le fait un `UINavigationController` : chacun possède
 * son propre défilement, l'écran sortant reste affiché le temps de
 * l'animation, et revenir en arrière restaure la position de lecture.
 *
 * Qui passe devant dépend du sens : en avant c'est l'écran entrant qui
 * recouvre, en arrière c'est l'écran sortant qui se retire par-dessus.
 */
export function RouteTransition() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const outlet = useOutlet();

  const key = location.key;
  const [current, setCurrent] = useState<Screen>(() => ({
    key,
    pathname: location.pathname,
    element: outlet,
  }));
  const [leaving, setLeaving] = useState<Screen | null>(null);
  const [transition, setTransition] = useState<Transition>('none');

  // Le changement est détecté pendant le rendu : l'écran sortant est conservé
  // tel quel, le nouveau prend sa place dans la même passe.
  if (key !== current.key) {
    const isTabSwitch =
      TAB_ROOTS.has(location.pathname) && TAB_ROOTS.has(current.pathname);
    setLeaving(current);
    setTransition(isTabSwitch ? 'tab' : navigationType === 'POP' ? 'pop' : 'push');
    setCurrent({ key, pathname: location.pathname, element: outlet });
  }

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setLeaving(null), DURATIONS[transition]);
    return () => window.clearTimeout(timer);
  }, [leaving, transition]);

  const duration = DURATIONS[transition];
  const sliding = transition === 'push' || transition === 'pop';
  const leavingOnTop = transition === 'pop';

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden">
      {leaving && (
        <ScreenLayer
          key={leaving.key}
          screenKey={leaving.key}
          zIndex={leavingOnTop ? 20 : 0}
          duration={duration}
          easing={LEAVE_EASING[transition]}
          animation={
            transition === 'push'
              ? 'se-push-out'
              : transition === 'pop'
                ? 'se-pop-out'
                : 'se-tab-out'
          }
          inert
        >
          {leaving.element}
        </ScreenLayer>
      )}

      {/*
        Voile de profondeur, toujours entre les deux écrans. Il s'installe
        plus vite qu'il ne se retire : l'assombrissement doit accompagner le
        départ, l'éclaircissement doit laisser l'écran revenir seul.
      */}
      {leaving && sliding && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-black/20"
          style={{
            animation: `se-fade ${
              transition === 'push' ? duration * 0.7 : duration
            }ms var(--ease-out) both`,
            animationDirection: transition === 'pop' ? 'reverse' : 'normal',
          }}
        />
      )}

      <ScreenLayer
        key={current.key}
        screenKey={current.key}
        zIndex={leavingOnTop ? 0 : 20}
        duration={duration}
        easing={ENTER_EASING[transition]}
        animation={
          transition === 'push'
            ? 'se-push-in'
            : transition === 'pop'
              ? 'se-pop-in'
              : transition === 'tab'
                ? 'se-tab-in'
                : null
        }
      >
        {current.element}
      </ScreenLayer>
    </div>
  );
}

function ScreenLayer({
  screenKey,
  animation,
  duration,
  easing,
  zIndex,
  children,
  inert = false,
}: {
  screenKey: string;
  animation: string | null;
  duration: number;
  easing: string;
  zIndex: number;
  children: ReactNode;
  inert?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.scrollTop = scrollMemory.get(screenKey) ?? 0;
    return () => {
      scrollMemory.set(screenKey, element.scrollTop);
    };
  }, [screenKey]);

  return (
    <div
      ref={ref}
      // Repère pour les barres de navigation, qui écoutent ce défilement.
      data-screen=""
      // Retire l'écran sortant du focus clavier et des lecteurs d'écran.
      inert={inert || undefined}
      className="absolute inset-0 overflow-y-auto overscroll-contain bg-canvas"
      style={{
        zIndex,
        transformOrigin: 'center left',
        animation: animation ? `${animation} ${duration}ms ${easing} both` : undefined,
      }}
    >
      {children}
    </div>
  );
}
