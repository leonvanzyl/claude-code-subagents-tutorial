// components/ui/Toggle.tsx

'use client';

import React, { useId, useCallback, KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';
import {
  CalendarIcon,
  CalendarDaysIcon,
  TableCellsIcon,
} from '@heroicons/react/24/outline';
import type { ReactNode } from 'react';

export interface ToggleOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
}

export interface ToggleProps<T extends string> {
  options: ToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
  ariaLabel?: string;
}

export type ViewType = 'day' | 'week' | 'month';

export interface ViewToggleProps {
  value: ViewType;
  onChange: (value: ViewType) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: {
    container: 'p-0.5',
    button: 'px-2 py-1 text-xs gap-1',
    icon: 'w-3 h-3',
  },
  md: {
    container: 'p-1',
    button: 'px-3 py-1.5 text-sm gap-1.5',
    icon: 'w-4 h-4',
  },
  lg: {
    container: 'p-1.5',
    button: 'px-4 py-2 text-base gap-2',
    icon: 'w-5 h-5',
  },
};

export function Toggle<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  fullWidth = false,
  disabled = false,
  name,
  className,
  ariaLabel,
}: ToggleProps<T>) {
  const groupId = useId();
  const sizes = sizeClasses[size];

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const enabledOptions = options.filter((opt) => !opt.disabled);
      const currentIndex = enabledOptions.findIndex((opt) => opt.value === value);

      let newIndex: number | null = null;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          newIndex = (currentIndex + 1) % enabledOptions.length;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          newIndex = currentIndex - 1 < 0 ? enabledOptions.length - 1 : currentIndex - 1;
          break;
        case 'Home':
          e.preventDefault();
          newIndex = 0;
          break;
        case 'End':
          e.preventDefault();
          newIndex = enabledOptions.length - 1;
          break;
      }

      if (newIndex !== null) {
        onChange(enabledOptions[newIndex].value);
      }
    },
    [options, value, onChange]
  );

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel || 'Toggle selection'}
      className={cn(
        'inline-flex',
        'border-[3px] border-[--border-color] bg-[--bg-light]',
        'shadow-[4px_4px_0_0_var(--shadow-color)]',
        fullWidth && 'w-full',
        disabled && 'opacity-50 cursor-not-allowed',
        sizes.container,
        className
      )}
      onKeyDown={handleKeyDown}
    >
      {options.map((option) => {
        const isSelected = value === option.value;
        const isDisabled = disabled || option.disabled;
        const optionId = `${groupId}-${option.value}`;

        return (
          <button
            key={option.value}
            id={optionId}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={option.ariaLabel || option.label}
            tabIndex={isSelected ? 0 : -1}
            disabled={isDisabled}
            onClick={() => !isDisabled && onChange(option.value)}
            className={cn(
              'inline-flex items-center justify-center',
              'font-bold uppercase tracking-wide',
              'transition-all duration-150',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-[--primary] focus-visible:ring-offset-1',
              sizes.button,
              fullWidth && 'flex-1',
              isSelected
                ? [
                    'bg-[--primary] text-white',
                    'border-[2px] border-[--border-color]',
                    'shadow-[2px_2px_0_0_var(--shadow-color)]',
                  ]
                : [
                    'bg-transparent text-[--text-primary]',
                    'border-[2px] border-transparent',
                    'hover:bg-white hover:border-[--border-color]',
                  ],
              isDisabled && 'cursor-not-allowed opacity-50'
            )}
          >
            {option.icon && (
              <span className={cn('flex-shrink-0', sizes.icon)}>{option.icon}</span>
            )}
            <span>{option.label}</span>
          </button>
        );
      })}

      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
}

export const ViewToggle: React.FC<ViewToggleProps> = ({
  value,
  onChange,
  size = 'md',
  className,
}) => {
  const sizes = sizeClasses[size];

  const viewOptions: ToggleOption<ViewType>[] = [
    {
      value: 'day',
      label: 'Day',
      icon: <CalendarIcon className={sizes.icon} />,
      ariaLabel: 'View by day',
    },
    {
      value: 'week',
      label: 'Week',
      icon: <CalendarDaysIcon className={sizes.icon} />,
      ariaLabel: 'View by week',
    },
    {
      value: 'month',
      label: 'Month',
      icon: <TableCellsIcon className={sizes.icon} />,
      ariaLabel: 'View by month',
    },
  ];

  return (
    <Toggle
      options={viewOptions}
      value={value}
      onChange={onChange}
      size={size}
      className={className}
      ariaLabel="Select time view"
    />
  );
};

Toggle.displayName = 'Toggle';
ViewToggle.displayName = 'ViewToggle';
