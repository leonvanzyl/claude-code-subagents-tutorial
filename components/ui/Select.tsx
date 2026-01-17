// components/ui/Select.tsx

'use client';

import React, {
  useState,
  useRef,
  useEffect,
  useId,
  useCallback,
  KeyboardEvent,
} from 'react';
import { cn } from '@/lib/utils';
import { ChevronDownIcon, CheckIcon } from '@heroicons/react/24/solid';
import type { ReactNode } from 'react';

export interface SelectOption<T extends string | number = string> {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  group?: string;
}

export interface SelectProps<T extends string | number = string> {
  options: SelectOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  error?: boolean;
  errorMessage?: string;
  label?: string;
  helperText?: string;
  required?: boolean;
  name?: string;
  className?: string;
  ariaLabel?: string;
}

const sizeClasses = {
  sm: {
    trigger: 'px-2 py-1.5 text-xs',
    option: 'px-2 py-1.5 text-xs',
    icon: 'w-3 h-3',
  },
  md: {
    trigger: 'px-3 py-2 text-sm',
    option: 'px-3 py-2 text-sm',
    icon: 'w-4 h-4',
  },
  lg: {
    trigger: 'px-4 py-3 text-base',
    option: 'px-4 py-3 text-base',
    icon: 'w-5 h-5',
  },
};

export function Select<T extends string | number = string>({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  size = 'md',
  fullWidth = false,
  disabled = false,
  error = false,
  errorMessage,
  label,
  helperText,
  required = false,
  name,
  className,
  ariaLabel,
}: SelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);

  const selectId = useId();
  const labelId = `${selectId}-label`;
  const listboxId = `${selectId}-listbox`;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  const sizes = sizeClasses[size];

  const selectedOption = options.find((opt) => opt.value === value);

  const groupedOptions = options.reduce((acc, option) => {
    const group = option.group || '';
    if (!acc[group]) acc[group] = [];
    acc[group].push(option);
    return acc;
  }, {} as Record<string, SelectOption<T>[]>);

  const hasGroups = Object.keys(groupedOptions).some((g) => g !== '');

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && highlightedIndex >= 0 && listboxRef.current) {
      const highlightedEl = listboxRef.current.querySelector(
        `[data-index="${highlightedIndex}"]`
      );
      highlightedEl?.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isOpen]);

  const handleOpen = () => {
    if (disabled) return;
    setIsOpen(true);
    const selectedIndex = options.findIndex((opt) => opt.value === value);
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
  };

  const handleClose = () => {
    setIsOpen(false);
    setHighlightedIndex(-1);
    triggerRef.current?.focus();
  };

  const handleSelect = useCallback(
    (option: SelectOption<T>) => {
      if (option.disabled) return;
      onChange(option.value);
      handleClose();
    },
    [onChange]
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (isOpen && highlightedIndex >= 0) {
          handleSelect(options[highlightedIndex]);
        } else {
          handleOpen();
        }
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) {
          handleOpen();
        } else {
          setHighlightedIndex((prev) => {
            let next = prev + 1;
            while (next < options.length && options[next].disabled) next++;
            return next < options.length ? next : prev;
          });
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) {
          handleOpen();
        } else {
          setHighlightedIndex((prev) => {
            let next = prev - 1;
            while (next >= 0 && options[next].disabled) next--;
            return next >= 0 ? next : prev;
          });
        }
        break;
      case 'Home':
        e.preventDefault();
        if (isOpen) {
          const firstEnabled = options.findIndex((opt) => !opt.disabled);
          setHighlightedIndex(firstEnabled);
        }
        break;
      case 'End':
        e.preventDefault();
        if (isOpen) {
          for (let i = options.length - 1; i >= 0; i--) {
            if (!options[i].disabled) {
              setHighlightedIndex(i);
              break;
            }
          }
        }
        break;
      case 'Escape':
        e.preventDefault();
        handleClose();
        break;
      case 'Tab':
        if (isOpen) {
          handleClose();
        }
        break;
    }
  };

  const renderOption = (option: SelectOption<T>, index: number) => {
    const isSelected = option.value === value;
    const isHighlighted = index === highlightedIndex;

    return (
      <li
        key={`${option.value}`}
        role="option"
        aria-selected={isSelected}
        aria-disabled={option.disabled}
        data-index={index}
        className={cn(
          'flex items-center gap-2 cursor-pointer',
          'transition-colors duration-100',
          sizes.option,
          isHighlighted && 'bg-[--accent-yellow]',
          isSelected && !isHighlighted && 'bg-[--bg-light]',
          option.disabled && 'opacity-50 cursor-not-allowed'
        )}
        onClick={() => handleSelect(option)}
        onMouseEnter={() => !option.disabled && setHighlightedIndex(index)}
      >
        {option.icon && (
          <span className={cn('flex-shrink-0', sizes.icon)}>{option.icon}</span>
        )}
        <span className="flex-1 font-medium">{option.label}</span>
        {isSelected && (
          <CheckIcon className={cn('flex-shrink-0 text-[--primary]', sizes.icon)} />
        )}
      </li>
    );
  };

  return (
    <div
      ref={containerRef}
      className={cn('relative', fullWidth && 'w-full', className)}
    >
      {label && (
        <label
          id={labelId}
          htmlFor={selectId}
          className="block mb-1.5 font-bold uppercase text-xs tracking-wide text-[--text-primary]"
        >
          {label}
          {required && <span className="text-[--danger] ml-0.5">*</span>}
        </label>
      )}

      <button
        ref={triggerRef}
        id={selectId}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-labelledby={label ? labelId : undefined}
        aria-label={!label ? ariaLabel : undefined}
        aria-describedby={
          cn(
            error && errorMessage ? errorId : '',
            helperText ? helperId : ''
          ) || undefined
        }
        aria-invalid={error}
        aria-required={required}
        disabled={disabled}
        onClick={() => (isOpen ? handleClose() : handleOpen())}
        onKeyDown={handleKeyDown}
        className={cn(
          'flex items-center justify-between w-full',
          'font-medium text-left',
          'border-[3px] border-[--border-color] bg-white',
          'shadow-[4px_4px_0_0_var(--shadow-color)]',
          'transition-all duration-150',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[--primary] focus-visible:ring-offset-1',
          'hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0_0_var(--shadow-color)]',
          sizes.trigger,
          error && 'border-[--danger]',
          disabled && 'opacity-50 cursor-not-allowed bg-[--bg-light]'
        )}
      >
        <span className={cn('truncate', !selectedOption && 'text-[--text-secondary]')}>
          {selectedOption ? (
            <span className="flex items-center gap-2">
              {selectedOption.icon && (
                <span className={cn('flex-shrink-0', sizes.icon)}>
                  {selectedOption.icon}
                </span>
              )}
              {selectedOption.label}
            </span>
          ) : (
            placeholder
          )}
        </span>
        <ChevronDownIcon
          className={cn(
            'flex-shrink-0 transition-transform duration-200',
            sizes.icon,
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <ul
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={label ? labelId : undefined}
          aria-label={!label ? ariaLabel : undefined}
          className={cn(
            'absolute z-50 w-full mt-1',
            'bg-white border-[3px] border-[--border-color]',
            'shadow-[4px_4px_0_0_var(--shadow-color)]',
            'max-h-60 overflow-auto',
            'animate-in fade-in slide-in-from-top-2 duration-150'
          )}
        >
          {hasGroups ? (
            Object.entries(groupedOptions).map(([group, groupOptions]) => (
              <li key={group || 'ungrouped'} role="presentation">
                {group && (
                  <div
                    className="px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[--text-secondary] bg-[--bg-light] border-b-[2px] border-[--border-color]"
                    role="presentation"
                  >
                    {group}
                  </div>
                )}
                <ul role="group" aria-label={group || undefined}>
                  {groupOptions.map((option) =>
                    renderOption(option, options.indexOf(option))
                  )}
                </ul>
              </li>
            ))
          ) : (
            options.map((option, index) => renderOption(option, index))
          )}
        </ul>
      )}

      {helperText && !error && (
        <p id={helperId} className="mt-1 text-xs text-[--text-secondary]">
          {helperText}
        </p>
      )}

      {error && errorMessage && (
        <p id={errorId} className="mt-1 text-xs text-[--danger] font-medium">
          {errorMessage}
        </p>
      )}

      {name && (
        <input
          type="hidden"
          name={name}
          value={value !== null ? String(value) : ''}
        />
      )}
    </div>
  );
}

Select.displayName = 'Select';
