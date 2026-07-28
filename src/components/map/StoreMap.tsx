import { Navigation } from 'lucide-react';
import { Pressable } from '@/components/motion/Pressable';
import { cn } from '@/lib/cn';

export interface MapPoint {
  id: string;
  x: number;
  y: number;
  emoji: string;
  /** Pastille sous l'épingle : prix, délai… */
  caption: string;
  dimmed?: boolean;
}

/**
 * Carte stylisée « maison » : pas de tuiles distantes, donc aucune dépendance
 * réseau ni clé d'API. Les positions sont exprimées en pourcentage, et les
 * couleurs suivent le thème comme le reste de l'interface.
 */
export function StoreMap({
  points,
  selectedId,
  onSelect,
  className,
}: {
  points: MapPoint[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn('relative overflow-hidden bg-brand-soft', className)}>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        aria-hidden="true"
      >
        <rect width="100" height="100" fill="var(--c-brand-soft)" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            key={`h${i}`}
            x="0"
            y={i * 11 + 4}
            width="100"
            height="4"
            fill="var(--c-surface)"
            opacity="0.78"
          />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <rect
            key={`v${i}`}
            x={i * 14 + 5}
            y="0"
            width="3"
            height="100"
            fill="var(--c-surface)"
            opacity="0.78"
          />
        ))}
        {/* Rivière et parcs, pour que la carte se lise d'un coup d'œil. */}
        <path
          d="M -5 72 C 20 62, 38 88, 58 74 S 92 58, 108 68 L 108 86 C 90 76, 70 98, 52 88 S 16 80, -5 90 Z"
          fill="var(--c-brand)"
          opacity="0.18"
        />
        <circle cx="20" cy="18" r="9" fill="var(--c-brand)" opacity="0.14" />
        <circle cx="84" cy="30" r="7" fill="var(--c-brand)" opacity="0.14" />
      </svg>

      {/* Position de l'utilisateur. */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="animate-breathe absolute inset-0 -m-3 rounded-pill bg-brand" />
        <span className="relative grid size-6 place-items-center rounded-pill bg-brand shadow-card ring-2 ring-[var(--c-surface)]">
          <Navigation className="size-3 fill-current text-on-brand" />
        </span>
      </div>

      {points.map((point) => {
        const active = point.id === selectedId;
        return (
          <Pressable
            key={point.id}
            onClick={() => onSelect(point.id)}
            aria-pressed={active}
            scale={0.92}
            className={cn(
              'absolute flex -translate-x-1/2 -translate-y-full flex-col items-center',
              point.dimmed && 'opacity-45',
            )}
            style={{
              left: `${point.x}%`,
              top: `${point.y}%`,
              zIndex: active ? 20 : 10,
            }}
          >
            <span
              className={cn(
                'grid size-10 place-items-center rounded-pill bg-surface text-lg shadow-card',
                'transition-[box-shadow,transform] duration-300',
                active && 'scale-110 shadow-lift ring-2 ring-brand',
              )}
            >
              {point.emoji}
            </span>
            <span
              className={cn(
                'mt-1 whitespace-nowrap rounded-pill px-2 py-0.5 text-micro font-bold shadow-card',
                'transition-colors duration-200',
                active ? 'bg-brand text-on-brand' : 'bg-surface text-label',
              )}
            >
              {point.caption}
            </span>
          </Pressable>
        );
      })}
    </div>
  );
}
