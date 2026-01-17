// components/ui/Badge.tsx

import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { XMarkIcon } from '@heroicons/react/24/solid';
import {
  FlagIcon,
  BriefcaseIcon,
  UserIcon,
  HeartIcon,
  BanknotesIcon,
  TagIcon,
} from '@heroicons/react/24/outline';
import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export type BadgeSize = 'sm' | 'md' | 'lg';

export type PriorityLevel = 'low' | 'medium' | 'high';

export type CategoryType =
  | 'work'
  | 'personal'
  | 'health'
  | 'finance'
  | 'other';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  showDot?: boolean;
  dotColor?: string;
  removable?: boolean;
  onRemove?: () => void;
  children: ReactNode;
}

export interface PriorityBadgeProps extends Omit<BadgeProps, 'variant' | 'children'> {
  priority: PriorityLevel;
  showIcon?: boolean;
}

export interface CategoryBadgeProps extends Omit<BadgeProps, 'variant' | 'children'> {
  category: CategoryType;
  label?: string;
  showIcon?: boolean;
}

const badgeVariants = cva(
  [
    'inline-flex items-center gap-1.5',
    'font-bold uppercase tracking-wide',
    'border-[2px] border-[--border-color]',
    'shadow-[2px_2px_0_0_var(--shadow-color)]',
  ],
  {
    variants: {
      variant: {
        default: 'bg-[--bg-light] text-[--text-primary]',
        primary: 'bg-[--primary] text-white',
        secondary: 'bg-[--secondary] text-[--text-primary]',
        success: 'bg-green-400 text-[--text-primary]',
        warning: 'bg-[--accent-yellow] text-[--text-primary]',
        danger: 'bg-[--danger] text-white',
        info: 'bg-[--accent-blue] text-[--text-primary]',
      },
      size: {
        sm: 'px-1.5 py-0.5 text-[10px]',
        md: 'px-2 py-1 text-xs',
        lg: 'px-3 py-1.5 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

const priorityConfig: Record<
  PriorityLevel,
  { variant: BadgeVariant; label: string; icon: typeof FlagIcon }
> = {
  low: { variant: 'info', label: 'Low', icon: FlagIcon },
  medium: { variant: 'warning', label: 'Medium', icon: FlagIcon },
  high: { variant: 'primary', label: 'High', icon: FlagIcon },
};

const categoryConfig: Record<
  CategoryType,
  { variant: BadgeVariant; label: string; icon: typeof TagIcon }
> = {
  work: { variant: 'primary', label: 'Work', icon: BriefcaseIcon },
  personal: { variant: 'secondary', label: 'Personal', icon: UserIcon },
  health: { variant: 'success', label: 'Health', icon: HeartIcon },
  finance: { variant: 'warning', label: 'Finance', icon: BanknotesIcon },
  other: { variant: 'default', label: 'Other', icon: TagIcon },
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'md',
  showDot = false,
  dotColor,
  removable = false,
  onRemove,
  children,
  className,
  ...props
}) => {
  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  const iconSizes = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
  };

  return (
    <span className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {showDot && (
        <span
          className={cn(
            'rounded-full flex-shrink-0',
            dotSizes[size],
            dotColor ? '' : 'bg-current'
          )}
          style={dotColor ? { backgroundColor: dotColor } : undefined}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
      {removable && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className={cn(
            'flex-shrink-0 hover:opacity-70 transition-opacity',
            'focus:outline-none focus-visible:ring-1 focus-visible:ring-current rounded-sm'
          )}
          aria-label={`Remove ${children}`}
        >
          <XMarkIcon className={iconSizes[size]} />
        </button>
      )}
    </span>
  );
};

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  showIcon = true,
  size = 'md',
  className,
  ...props
}) => {
  const config = priorityConfig[priority];
  const Icon = config.icon;

  const iconSizes = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
  };

  return (
    <Badge
      variant={config.variant}
      size={size}
      className={className}
      aria-label={`Priority: ${config.label}`}
      {...props}
    >
      {showIcon && <Icon className={cn(iconSizes[size], 'flex-shrink-0')} />}
      {config.label}
    </Badge>
  );
};

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  category,
  label,
  showIcon = true,
  size = 'md',
  className,
  ...props
}) => {
  const config = categoryConfig[category];
  const Icon = config.icon;
  const displayLabel = label || config.label;

  const iconSizes = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
  };

  return (
    <Badge
      variant={config.variant}
      size={size}
      className={className}
      aria-label={`Category: ${displayLabel}`}
      {...props}
    >
      {showIcon && <Icon className={cn(iconSizes[size], 'flex-shrink-0')} />}
      {displayLabel}
    </Badge>
  );
};

Badge.displayName = 'Badge';
PriorityBadge.displayName = 'PriorityBadge';
CategoryBadge.displayName = 'CategoryBadge';

export { badgeVariants };
