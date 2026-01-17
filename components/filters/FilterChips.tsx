// components/filters/FilterChips.tsx

'use client';

import React from 'react';
import { X } from 'lucide-react';
import type { FilterState, Category, Priority, FilterChip } from '@/types/filters';
import {
  getActiveFilterChips,
  getCategoryColor,
  getPriorityColor,
} from '@/lib/filter-utils';

interface FilterChipsProps {
  filters: FilterState;
  onRemoveCategory: (category: Category) => void;
  onRemovePriority: (priority: Priority) => void;
  onRemoveOverdue: () => void;
  className?: string;
}

export function FilterChips({
  filters,
  onRemoveCategory,
  onRemovePriority,
  onRemoveOverdue,
  className = '',
}: FilterChipsProps) {
  const chips = getActiveFilterChips(filters);

  if (chips.length === 0) {
    return null;
  }

  function handleRemove(chip: FilterChip) {
    switch (chip.type) {
      case 'category':
        onRemoveCategory(chip.value as Category);
        break;
      case 'priority':
        onRemovePriority(chip.value as Priority);
        break;
      case 'overdue':
        onRemoveOverdue();
        break;
    }
  }

  function getChipColor(chip: FilterChip): string | undefined {
    if (chip.type === 'category') {
      return getCategoryColor(chip.value as Category);
    }
    if (chip.type === 'priority') {
      return getPriorityColor(chip.value as Priority);
    }
    return undefined;
  }

  function getChipClassName(chip: FilterChip): string {
    const base = 'inline-flex items-center gap-2 px-3 py-1.5 border-2 border-black rounded-none font-medium text-sm transition-all animate-in fade-in slide-in-from-top-2 duration-200';

    if (chip.type === 'category') {
      return `${base} bg-blue-50 text-blue-900 shadow-[2px_2px_0px_0px_rgba(37,99,235,1)] hover:shadow-[3px_3px_0px_0px_rgba(37,99,235,1)] hover:translate-x-[-1px] hover:translate-y-[-1px]`;
    }

    if (chip.type === 'priority') {
      return `${base} bg-amber-50 text-amber-900 shadow-[2px_2px_0px_0px_rgba(217,119,6,1)] hover:shadow-[3px_3px_0px_0px_rgba(217,119,6,1)] hover:translate-x-[-1px] hover:translate-y-[-1px]`;
    }

    if (chip.type === 'overdue') {
      return `${base} bg-red-50 text-red-900 shadow-[2px_2px_0px_0px_rgba(220,38,38,1)] hover:shadow-[3px_3px_0px_0px_rgba(220,38,38,1)] hover:translate-x-[-1px] hover:translate-y-[-1px]`;
    }

    return base;
  }

  return (
    <div className={`flex flex-wrap gap-2 pt-1 ${className}`} role="list" aria-label="Active filters">
      {chips.map(chip => {
        const color = getChipColor(chip);

        return (
          <div
            key={chip.id}
            className={getChipClassName(chip)}
            role="listitem"
          >
            {color && (
              <span
                className="w-2 h-2 border border-black flex-shrink-0"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
            )}

            <span className="whitespace-nowrap">{chip.label}</span>

            <button
              type="button"
              className="flex items-center justify-center w-5 h-5 p-0 bg-black text-white border-none rounded-none hover:bg-gray-800 transition-colors"
              onClick={() => handleRemove(chip)}
              aria-label={`Remove ${chip.label} filter`}
            >
              <X size={12} strokeWidth={3} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
