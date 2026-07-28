import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { usePress } from '@/hooks/usePress';
import type { ImpactStyle } from '@/lib/haptics';
import { cn } from '@/lib/cn';

interface PressableOptions {
  scale?: number;
  haptic?: ImpactStyle | false;
  children: ReactNode;
  className?: string;
}

type PressableProps = PressableOptions &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>;

/** Bouton réactif au doigt : enfoncement immédiat, remontée sur ressort. */
export function Pressable({
  scale,
  haptic,
  className,
  children,
  disabled,
  ...props
}: PressableProps) {
  const { pressProps } = usePress({ scale, haptic, disabled });

  return (
    <button
      type="button"
      disabled={disabled}
      className={cn('touch-manipulation', className)}
      {...pressProps}
      {...props}
      style={{ ...pressProps.style, ...props.style }}
    >
      {children}
    </button>
  );
}

type PressableLinkProps = PressableOptions & Omit<LinkProps, 'children' | 'className'>;

/** Même réaction tactile, mais pour une navigation. */
export function PressableLink({
  scale,
  haptic,
  className,
  children,
  ...props
}: PressableLinkProps) {
  const { pressProps } = usePress({ scale, haptic });

  return (
    <Link
      className={cn('touch-manipulation', className)}
      {...pressProps}
      {...props}
      style={{ ...pressProps.style, ...props.style }}
    >
      {children}
    </Link>
  );
}
