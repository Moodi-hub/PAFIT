import { cn } from '@/lib/cn';

/** Marque SaveEats : pastille « coche + sac » reprise du logo. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={cn('size-9', className)} aria-hidden="true">
      <defs>
        <radialGradient id="se-mark-bg" cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor="#5CC24A" />
          <stop offset="55%" stopColor="#3CAC38" />
          <stop offset="100%" stopColor="#2A8C2A" />
        </radialGradient>
      </defs>
      <rect width="512" height="512" rx="128" fill="url(#se-mark-bg)" />
      <g transform="translate(300 130)">
        <path d="M14 30 L104 30 L120 62 L0 62 Z" fill="#FFD12E" />
        <path d="M0 66 L120 66 L106 158 L14 158 Z" fill="#FFD12E" />
      </g>
      <circle cx="230" cy="240" r="118" fill="none" stroke="#FFFFFF" strokeWidth="30" />
      <path
        d="M172 242 L216 288 L298 194"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="34"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Logo complet : pastille + mot-symbole « SaveEats ». */
export function Logo({
  className,
  onDark = false,
}: {
  className?: string;
  onDark?: boolean;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark />
      <span className="text-xl font-black tracking-tight">
        <span className={onDark ? 'text-white' : 'text-brand-700'}>Save</span>
        <span className="text-gold-300">Eats</span>
      </span>
    </span>
  );
}
