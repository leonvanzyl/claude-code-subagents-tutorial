// components/ui/IconButton.tsx

'use client';

import React, { forwardRef, useState } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type IconButtonVariant = 'default' | 'primary' | 'secondary' | 'danger' | 'ghost';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  isLoading?: boolean;
  rounded?: boolean;
  showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';
}

const iconButtonVariants = cva(
  [
    'inline-flex items-center justify-center',
    'border-[3px] border-[--border-color]',
    'shadow-[3px_3px_0_0_var(--shadow-color)]',
    'transition-all duration-150',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none',
    'hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_0_var(--shadow-color)]',
    'active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
  ],
  {
    variants: {
      variant: {
        default: [
          'bg-white text-[--text-primary]',
          'hover:bg-[--bg-light]',
          'focus-visible:ring-[--border-color]',
        ],
        primary: [
          'bg-[--primary] text-white',
          'hover:bg-[--primary-hover]',
          'focus-visible:ring-[--primary]',
        ],
        secondary: [
          'bg-[--secondary] text-[--text-primary]',
          'hover:bg-[--secondary-hover]',
          'focus-visible:ring-[--secondary]',
        ],
        danger: [
          'bg-[--danger] text-white',
          'hover:bg-[--danger-hover]',
          'focus-visible:ring-[--danger]',
        ],
        ghost: [
          'bg-transparent text-[--text-primary]',
          'border-transparent shadow-none',
          'hover:bg-[--bg-light] hover:border-[--border-color] hover:shadow-[2px_2px_0_0_var(--shadow-color)]',
          'hover:translate-x-0 hover:translate-y-0',
          'active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
          'focus-visible:ring-[--border-color]',
        ],
      },
      size: {
        sm: 'w-7 h-7',
        md: 'w-9 h-9',
        lg: 'w-11 h-11',
      },
      rounded: {
        true: 'rounded-full',
        false: 'rounded-none',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
      rounded: false,
    },
  }
);

const iconSizes = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

const tooltipPositions = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

const LoadingSpinner: React.FC<{ size: IconButtonSize }> = ({ size }) => (
  <svg
    className={cn('animate-spin', iconSizes[size])}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

const Tooltip: React.FC<{
  label: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  visible: boolean;
}> = ({ label, position, visible }) => {
  if (!visible) return null;

  return (
    <div
      role="tooltip"
      className={cn(
        'absolute z-50 px-2 py-1',
        'text-xs font-bold uppercase tracking-wide',
        'bg-[--bg-dark] text-white',
        'border-[2px] border-[--border-color]',
        'shadow-[2px_2px_0_0_var(--shadow-color)]',
        'whitespace-nowrap',
        'animate-in fade-in zoom-in-95 duration-150',
        tooltipPositions[position]
      )}
    >
      {label}
    </div>
  );
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      label,
      variant = 'default',
      size = 'md',
      isLoading = false,
      rounded = false,
      showTooltip = true,
      tooltipPosition = 'top',
      className,
      disabled,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const [isTooltipVisible, setIsTooltipVisible] = useState(false);
    const isDisabled = disabled || isLoading;

    const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (showTooltip && !isDisabled) setIsTooltipVisible(true);
      onMouseEnter?.(e);
    };

    const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      setIsTooltipVisible(false);
      onMouseLeave?.(e);
    };

    const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
      if (showTooltip && !isDisabled) setIsTooltipVisible(true);
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLButtonElement>) => {
      setIsTooltipVisible(false);
      onBlur?.(e);
    };

    return (
      <div className="relative inline-flex">
        <button
          ref={ref}
          type="button"
          className={cn(iconButtonVariants({ variant, size, rounded }), className)}
          disabled={isDisabled}
          aria-label={label}
          aria-busy={isLoading}
          aria-disabled={isDisabled}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        >
          {isLoading ? (
            <LoadingSpinner size={size} />
          ) : (
            <span className={iconSizes[size]}>{icon}</span>
          )}
        </button>

        {showTooltip && (
          <Tooltip
            label={label}
            position={tooltipPosition}
            visible={isTooltipVisible}
          />
        )}
      </div>
    );
  }
);

IconButton.displayName = 'IconButton';

export { iconButtonVariants };
