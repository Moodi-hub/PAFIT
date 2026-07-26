import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { usePress } from '@/hooks/usePress';
import type { ImpactStyle } from '@/lib/haptics';
import { cn } from '@/lib/cn';

type Variant = 'filled' | 'tinted' | 'plain' | 'gold' | 'danger' | 'glass';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
  filled: 'bg-brand text-on-brand',
  tinted: 'bg-brand-soft text-brand-strong',
  plain: 'text-brand',
  gold: 'bg-gold text-[#2a1c00]',
  danger: 'bg-danger-soft text-danger',
  glass: 'glass text-label',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-subhead rounded-pill',
  md: 'h-11 px-4 text-callout rounded-pill',
  lg: 'h-[3.25rem] px-5 text-headline rounded-pill',
};

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  haptic?: ImpactStyle | false;
  children: ReactNode;
}

export function Button({
  variant = 'filled',
  size = 'md',
  fullWidth,
  haptic = 'medium',
  className,
  children,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const { pressProps } = usePress({ scale: 0.96, haptic, disabled });

  return (
    <button
      type="button"
      disabled={disabled}
      className={cn(
        'inline-flex touch-manipulation items-center justify-center gap-2 font-semibold',
        'disabled:pointer-events-none disabled:opacity-40',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...pressProps}
      {...props}
      style={{ ...pressProps.style, ...style }}
    >
      {children}
    </button>
  );
}
