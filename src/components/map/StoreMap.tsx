import { Navigation } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface MapPoint {
  id: string;
  x: number;
  y: number;
  emoji: string;
  /** Pastille affichée sous l'épingle (prix, délai…). */
  caption: string;
  dimmed?: boolean;
}

/**
 * Carte stylisée « maison » : pas de tuiles distantes, donc aucune dépendance
 * réseau ni clé d'API. Les positions sont exprimées en pourcentage.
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
    <div className={cn('relative overflow-hidden bg-brand-50', className)}>
      {/* Fond : parcelles, avenues et rivière. */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        aria-hidden="true"
      >
        <rect width="100" height="100" fill="#eef4ea" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            key={`h${i}`}
            x="0"
            y={i * 11 + 4}
            width="100"
            height="4.5"
            fill="#ffffff"
            opacity="0.85"
          />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <rect
            key={`v${i}`}
            x={i * 14 + 5}
            y="0"
            width="3.5"
            height="100"
            fill="#ffffff"
            opacity="0.85"
          />
        ))}
        <path
          d="M -5 72 C 20 62, 38 88, 58 74 S 92 58, 108 68 L 108 84 C 90 74, 70 96, 52 86 S 16 78, -5 88 Z"
          fill="#bcd9ef"
          opacity="0.9"
        />
        <circle cx="20" cy="18" r="9" fill="#cfe6c2" />
        <circle cx="84" cy="30" r="7" fill="#cfe6c2" />
      </svg>

      {/* Position de l'utilisateur. */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: '50%', top: '50%' }}
      >
        <span className="absolute inset-0 -m-4 animate-ping rounded-full bg-brand-400/30" />
        <span className="relative grid size-6 place-items-center rounded-full border-2 border-white bg-brand-600 shadow-md">
          <Navigation className="size-3 fill-white text-white" />
        </span>
      </div>

      {points.map((point) => {
        const active = point.id === selectedId;
        return (
          <button
            key={point.id}
            type="button"
            onClick={() => onSelect(point.id)}
            aria-pressed={active}
            className={cn(
              'absolute flex -translate-x-1/2 -translate-y-full flex-col items-center transition-transform',
              active ? 'z-20 scale-110' : 'z-10',
              point.dimmed && 'opacity-50',
            )}
            style={{ left: `${point.x}%`, top: `${point.y}%` }}
          >
            <span
              className={cn(
                'grid size-10 place-items-center rounded-full border-2 text-lg shadow-md',
                active ? 'border-brand-600 bg-white' : 'border-white bg-white',
              )}
            >
              {point.emoji}
            </span>
            <span
              className={cn(
                'mt-0.5 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-black shadow-sm',
                active ? 'bg-brand-600 text-white' : 'bg-white text-ink-900',
              )}
            >
              {point.caption}
            </span>
          </button>
        );
      })}
    </div>
  );
}
